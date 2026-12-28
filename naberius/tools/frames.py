"""Asks gamescope, which shows the game, how long the game's last frames took."""
import array
import os
import select
import socket
import struct
import time


class Frames:
    def __init__(self):
        name = os.environ.get("GAMESCOPE_WAYLAND_DISPLAY", "gamescope-0")
        self.s = socket.socket(socket.AF_UNIX)
        self.s.connect(os.path.join(os.environ["XDG_RUNTIME_DIR"], name))
        self.buf, self.control, self.app, self.times = b"", 0, 0, []
        self.asked, self.done = 4, False                # the last object: 4 is the control below
        self._send(1, 1, struct.pack("<I", 2))          # wl_display.get_registry as object 2
        self._send(1, 0, struct.pack("<I", 3))          # wl_display.sync as object 3
        end = time.monotonic() + 3
        while not self.control and time.monotonic() < end:
            self._read(0.3)
        if not self.control:
            raise OSError("this gamescope can't tell the frame rate")

    def _send(self, obj, op, body=b""):
        self.s.sendall(struct.pack("<IHH", obj, op, 8 + len(body)) + body)

    def _read(self, wait):
        if not select.select([self.s], [], [], wait)[0]:
            return False
        data, extra, _, _ = self.s.recvmsg(65536, 256)
        for level, kind, fds in extra:
            if level == socket.SOL_SOCKET and kind == socket.SCM_RIGHTS:
                for fd in array.array("i", fds[: len(fds) - len(fds) % 4]):
                    os.close(fd)
        if not data:
            raise OSError("gamescope is gone")
        self.buf += data
        while len(self.buf) >= 8:
            obj, op, size = struct.unpack_from("<IHH", self.buf)
            if len(self.buf) < size:
                break
            self._event(obj, op, self.buf[8:size])
            self.buf = self.buf[size:]
        return True

    def _event(self, obj, op, body):
        if obj == 2 and op == 0:                        # wl_registry.global
            name, n = struct.unpack_from("<II", body)
            face = body[8:8 + n - 1].decode()
            version = struct.unpack_from("<I", body, 8 + (n + 3) // 4 * 4)[0]
            if face == "gamescope_control" and version >= 6:
                text = face.encode() + b"\0"
                self._send(2, 0, struct.pack("<II", name, len(text)) + text + b"\0" * (-len(text) % 4) + struct.pack("<II", 6, 4))
                self.control = 4
        elif self.control and obj == self.control and op == 3:      # app_performance_stats
            app, lo, hi = struct.unpack("<III", body)
            if app == self.app:
                self.times.append((time.monotonic(), (hi << 32 | lo) / 1e6))
        elif obj == self.asked and op == 0:             # wl_callback.done
            self.done = True
        elif obj == 1 and op == 0:                      # wl_display.error
            raise OSError("gamescope: " + body[12:].decode(errors="replace"))

    def ask(self, app):
        self.app = app
        self._send(self.control, 6, struct.pack("<I", app))

    def limit(self, frames, outside):
        """The most frames for one screen, the Go's own or one outside, even while the other one shows the picture. Comes back when it is done."""
        self._send(self.control, 1, struct.pack("<II", frames, 2 if outside else 3))        # set_app_target_refresh_cycle, as gamescope's own command does it
        self.asked += 1; self.done = False
        self._send(1, 0, struct.pack("<I", self.asked))     # wl_display.sync
        end = time.monotonic() + 3
        while not self.done:
            if time.monotonic() > end:
                raise OSError("gamescope doesn't answer")
            self._read(0.3)

    def during(self, app, seconds):
        """The frame times in ms over the next seconds."""
        self.times, end = [], time.monotonic() + seconds
        self.ask(app)
        while (left := end - time.monotonic()) > 0:
            self._read(min(left, 0.25))
        return [t for _, t in self.times]
