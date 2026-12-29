"""What Naberius needs to play a game himself: eyes, hands, stopping time, a mind and notes. Used by nab-possess and nab-show."""
import base64
import collections
import contextlib
import ctypes
import glob
import importlib.machinery
import importlib.util
import json
import os
import re
import select
import signal
import struct
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.realpath(__file__))
RUN = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "naberius-look")
KEPT = os.environ.get("NABERIUS_KEPT") or os.path.expanduser("~/.local/state/naberius/possess")
STOPPED = f"{RUN}/stopped"
TURN = f"{os.path.dirname(RUN)}/legion-eye/turn"
RAW, SHOWN = "/sys/class/hidraw", "/sys/devices/virtual/input"
MODEL = os.environ.get("NABERIUS_POSSESS_MODEL", "opus")
LATE = .1                                       # seconds from a press until the picture shows it
WIDE = 480                                      # how wide the small picture is that his moves follow
BUTTONS = {"A": "South", "B": "East", "X": "West", "Y": "North", "LB": "LeftBumper", "RB": "RightBumper", "L3": "LeftStick", "R3": "RightStick",
           "UP": "DPadUp", "DOWN": "DPadDown", "LEFT": "DPadLeft", "RIGHT": "DPadRight", "START": "Start", "SELECT": "Select"}
TRIGGERS = {"LT": "LeftTrigger", "RT": "RightTrigger"}
STICKS = {"left": "LeftStick", "right": "RightStick"}
# Where each button sits in what the Go's controller reports: (byte, bit)
BITS = {"A": (8, 7), "X": (8, 6), "B": (8, 5), "Y": (8, 4), "LB": (8, 3), "RB": (8, 2), "LT": (8, 1), "RT": (8, 0),
        "UP": (9, 0), "RIGHT": (9, 1), "LEFT": (9, 2), "DOWN": (9, 3), "SELECT": (9, 4), "START": (9, 6), "L3": (10, 6), "R3": (11, 2)}
OTHERS = {9: 0x20 | 0x80, 10: 0x01, 13: 0x06, 14: 0x04}         # Steam, the back buttons and the quick menu: never his
ONLINE = re.compile(r"(?i)^(warframe|tom clancy|rainbow six|call of duty|arc raiders|helldivers|black desert|path of exile|apex|counter-strike|dota|pubg|fortnite|destiny|overwatch|valorant|rust$|dead by daylight|lost ark|new world|fall guys|rocket league|marvel rivals|the finals|deadlock|halo|battlefield|escape from|hunt:|straftat|chained together|the outlast trials|peak$)")


def tell(**what):
    try:
        print(json.dumps(what), flush=True)
    except OSError:                             # nobody is listening any more
        pass


# ------------------------------------------------------------------ the eyes
class Quick:
    """The part of seeing that has to be quick, from src/eye.cpp."""
    def __init__(self):
        for at in (f"{HERE}/libnabeye.so", f"{HERE}/../build/libnabeye.so"):
            if os.path.exists(at):
                self.lib = ctypes.CDLL(at); break
        else:
            raise OSError("libnabeye.so is missing")
        self.lib.nab_differ.restype = self.lib.nab_seek.restype = self.lib.nab_turn.restype = ctypes.c_float

    def shrink(self, data, row, w, h, ow, oh):
        out = ctypes.create_string_buffer(ow * oh * 3 // 2)
        self.lib.nab_shrink(data, row, w, h, out, ow, oh)
        return out.raw

    def differ(self, a, b):
        """How much of two small pictures is different, from 0 to 1."""
        return self.lib.nab_differ(a, b, min(len(a), len(b)) * 2 // 3, 14)

    def changes(self, a, b, w, h, limit=18):
        """Where two pictures differ: [(points, x, y, left, top, right, bottom)], the biggest first."""
        out = (ctypes.c_int * 70)()
        n = self.lib.nab_changes(a, b, w, h, limit, 6, out, 10)
        return [tuple(out[7 * i:7 * i + 7]) for i in range(n)]

    def seek(self, piece, size, now, w, h, at, reach):
        x, y = ctypes.c_int(), ctypes.c_int()
        fit = self.lib.nab_seek(piece, *size, now, w, h, round(at[0]), round(at[1]), *reach, ctypes.byref(x), ctypes.byref(y))
        return fit, x.value, y.value

    def turn(self, then, now, w, h, guess, reach, zoom=0.0, bend=2.0):
        """How far the view turned between two pictures: (how well that fits, sideways, down, how much larger it became)."""
        x, y, z = ctypes.c_float(), ctypes.c_float(), ctypes.c_float()
        fit = self.lib.nab_turn(then, now, w, h, round(guess[0]), round(guess[1]), reach, 0, ctypes.c_float(zoom), ctypes.c_float(bend), ctypes.byref(x), ctypes.byref(y), ctypes.byref(z), None)
        return fit, x.value, y.value, z.value

    def turns(self, then, now, w, h, reach, upright=False, bend=2.0):
        """How well each third point sideways (or up and down) would fit, from -reach to reach."""
        row = (ctypes.c_float * (2 * (reach // 3) + 1))(); unused = [ctypes.byref(ctypes.c_float()) for _ in range(3)]
        self.lib.nab_turn(then, now, w, h, 0, 0, reach, int(upright), ctypes.c_float(0), ctypes.c_float(bend), *unused, row)
        return list(row)


class Shot:
    """One picture of the game: the full one, and a small one to follow things in."""
    def __init__(self, quick, data, row, w, h):
        self.data, self.row, self.w, self.h, self.t = data, row, w, h, time.monotonic()
        self.sw, self.sh = WIDE, round(WIDE * h / w / 2) * 2
        self.small = quick.shrink(data, row, w, h, self.sw, self.sh)

    def jpeg(self, part=None, wide=1536):
        """For the mind to look at, all of it or a part."""
        x, y, w, h = 0, 0, self.w, self.h
        if part:
            x, y = int(part[0] * w) & ~1, int(part[1] * h) & ~1
            w, h = max(64, min(w - x, int(part[2] * w))) & ~1, max(64, min(h - y, int(part[3] * h))) & ~1
        return encode(self.data, self.row, self.h, 1, f"crop={w}:{h}:{x}:{y},scale='if({1 if part else 0},{wide},min({wide},iw))':-2:in_color_matrix=bt709")


def encode(data, w, h, frames, how):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "nv12", "-s", f"{w}x{h}", "-i", "-", "-vf", how, "-frames:v", "1", "-q:v", "3", "-f", "mjpeg", "-"], input=data, capture_output=True)
    if r.returncode or not r.stdout:
        raise OSError("ffmpeg: " + r.stderr.decode(errors="replace")[:200])
    return r.stdout


class Eyes:
    def __init__(self):
        self.quick, self.lock, self.last = Quick(), threading.Lock(), None
        self.open()

    def open(self):
        from frames import Frames

        class Eye(Frames):
            taken, wanted = False, b""

            def _event(self, obj, op, body):
                if self.control and obj == self.control and op == 2:            # everybody hears of every picture, also of Steam's
                    self.taken = self.taken or self.wanted in body
                else:
                    super()._event(obj, op, body)
        os.makedirs(RUN, mode=0o700, exist_ok=True)
        self.eye, self.path = Eye(), f"{RUN}/possess-{os.getpid()}.nv12.bin"

    def grab(self):
        """The game alone, without his own emblem: (data, row, w, h)."""
        try:
            os.unlink(self.path)
        except FileNotFoundError:
            pass
        text, e = self.path.encode() + b"\0", self.eye
        with contextlib.suppress(OSError):              # somebody looks from afar (legion-eye): it leaves this one picture to him
            os.utime(TURN); time.sleep(.02)
        e.taken, e.wanted = False, text
        e._send(e.control, 2, struct.pack("<I", len(text)) + text + b"\0" * (-len(text) % 4) + struct.pack("<II", 1, 0))
        end = time.monotonic() + 2
        while not e.taken and time.monotonic() < end:
            e._read(.2)
        with open(self.path, "rb") as f:
            d = f.read()
        os.unlink(self.path)
        for w, h in ((2560, 1600), (2560, 1440), (3840, 2160), (1920, 1200), (1920, 1080), (1280, 800), (1280, 720), (1600, 1000), (1600, 900), (1680, 1050), (1440, 900), (2560, 1080), (3440, 1440)):
            if (row := w + 255 & ~255) * h * 3 // 2 == len(d):
                return d, row, w, h
        raise OSError(f"a picture of unknown size, {len(d)}")

    def look(self):
        with self.lock:
            for left in (4, 3, 2, 1, 0):                # when something else takes a picture at the same moment, one of the two gets none
                try:
                    self.last = Shot(self.quick, *self.grab()); return self.last
                except (OSError, struct.error):
                    if not left:
                        raise
                    time.sleep(.04)


class Film:
    """Small pictures of how a move goes, for the mind to see afterwards. Also notices when the game is no longer in front."""
    def __init__(self, eyes, hands, front, app):
        self.eyes, self.hands, self.front, self.app, self.shots, self.end = eyes, hands, front, app, [], threading.Event()

    def __enter__(self):
        self.t = threading.Thread(target=self.run, daemon=True); self.t.start(); return self

    def __exit__(self, *_):
        self.end.set(); self.t.join(3)

    def run(self):
        begun = time.monotonic()
        while not self.end.wait(.28):
            if time.monotonic() - begun > 40:           # no move takes this long: something hangs, so better let go
                self.hands.touched.set(); return
            try:
                last = self.eyes.last
                self.shots.append(last if last and time.monotonic() - last.t < .15 else self.eyes.look())
                self.shots[-1].data = b""               # only the small one is needed
                if self.front() != self.app:
                    self.hands.gone.set(); self.hands.touched.set()
            except (OSError, struct.error):
                return

    def strip(self, now):
        """At most six of them side by side, or nothing if nothing much moved."""
        s = self.shots
        if len(s) < 2 or max(self.eyes.quick.differ(a.small, now.small) for a in s) < .02:
            return None
        if len(s) > 6:
            s = [s[round(i * (len(s) - 1) / 5)] for i in range(6)]
        across = 2 if len(s) in (2, 4) else 3
        return encode(b"".join(a.small for a in s), s[0].sw, s[0].sh, len(s), f"tile={across}x{-(-len(s) // across)}:padding=6:color=white,scale=iw:ih:in_color_matrix=bt709")


# ------------------------------------------------------------------ the hands
INPUT, DEVICES, KEY = "/sys/class/input", "/dev/input", struct.Struct("llHHi")


class Beside:
    """What is plugged in beside the Go's own controller: another one over Bluetooth, mice and keyboards. In FPS mode the right half of the Go is a mouse.
    What Steam and the controller's service made up themselves is left out, there every press comes a second time."""
    def __init__(self):
        self.seen, self.fds = {}, {}

    @staticmethod
    def afar(e):
        """What legion-eye plugged in: the hands of whoever plays from another device. Those are the owner's as well."""
        with contextlib.suppress(OSError), open(f"{INPUT}/{e}/device/name") as f:
            return f.read().strip() in ("Legion pad", "Legion touch", "Legion pointer", "Legion mouse", "Legion keyboard")
        return False

    def look(self):
        """Opens what is new."""
        there = {e for e in os.listdir(INPUT) if e.startswith("event") and ("/devices/virtual/input/" not in os.path.realpath(f"{INPUT}/{e}") or self.afar(e))}
        self.seen = {e: fd for e, fd in self.seen.items() if fd is not None or e in there}
        for e in there - self.seen.keys():
            try:
                def bits(name):
                    with open(f"{INPUT}/{e}/device/{name}") as f:
                        words = f.read().split()[::-1]
                    return lambda n: len(words) > n // 64 and int(words[n // 64], 16) >> n % 64 & 1
                keys, moves = bits("capabilities/key"), bits("capabilities/rel")
                with open(f"{INPUT}/{e}/device/id/vendor") as f:
                    ours = f.read().strip() == "28de"           # the Go shows itself as a Deck, and that has a mouse and a keyboard too
                with open(f"{INPUT}/{e}/device/id/bustype") as f:
                    plugged = f.read().strip() in ("0003", "0005")      # the volume buttons sit on a built-in keyboard
                loose = plugged and not ours and (keys(272) and moves(0) or keys(30) and keys(28))
                its = ours and "/vhci_hcd" in os.path.realpath(f"{INPUT}/{e}")         # the Go's own controller itself. His own presses come out of it
                if keys(304) and not its or loose or self.afar(e):      # an A button, a mouse button, or letters
                    fd = self.seen[e] = os.open(f"{DEVICES}/{e}", os.O_RDONLY | os.O_NONBLOCK | os.O_CLOEXEC)
                    self.fds[fd] = e
                else:
                    self.seen[e] = None
            except (OSError, ValueError):
                pass                                            # not ready yet

    def drop(self, fd):
        self.seen.pop(self.fds.pop(fd), None); os.close(fd)

    def read(self, fd):
        """(kind, code, value) of everything that happened there."""
        try:
            data = os.read(fd, 4096 // KEY.size * KEY.size)
        except BlockingIOError:
            return []
        except OSError:
            data = b""
        if not data:                                            # unplugged
            self.drop(fd)
        return [x[2:] for x in KEY.iter_unpack(data[:len(data) // KEY.size * KEY.size])]


class NoPad(OSError):
    """There is no controller he could watch, so he couldn't tell when you take over."""
    def __init__(self):
        super().__init__("no controller to watch")
        off = False
        for n in glob.glob(f"{SHOWN}/input*/name"):
            with contextlib.suppress(OSError), open(n) as f:
                off = off or "Elite" in f.read()            # what the Go shows while both are off, see arms.cpp
        self.say = "Not while both controllers are off the Go, I can't tell when you take over then. Clip one back on and ask me again." if off else "I can't find the controller. Try again in a moment."


class Hands:
    """Presses the Go's own controller, and notices when somebody else does."""
    def __init__(self, watch=True):
        self.watch = watch                      # only to let go of everything he needs nothing to watch
        self.held, self.push, self.lock = {}, {s: collections.deque([(0.0, 0.0, 0.0)], 40) for s in STICKS}, threading.Lock()       # when each was last held, and the latest pushes
        self.touched, self.gone = threading.Event(), threading.Event()
        self.open()

    def open(self):
        import gi
        gi.require_version("Gio", "2.0")
        from gi.repository import Gio, GLib
        self.glib, self.bus, self.fd = GLib, Gio.bus_get_sync(Gio.BusType.SYSTEM), self.find() if self.watch else None

    def find(self):
        if pad := os.environ.get("NABERIUS_PAD"):               # a pretend one, for tests
            return os.open(pad, os.O_RDWR | os.O_NONBLOCK | os.O_CLOEXEC)
        for n in sorted(os.listdir(RAW)):
            try:
                with open(f"{RAW}/{n}/device/uevent") as f:
                    what = f.read()
                if "HID_ID=0003:000028DE:" in what and not ("HID_PHYS=usb-" in what and "/input2" not in what):
                    return os.open("/dev/" + n, os.O_RDONLY | os.O_NONBLOCK | os.O_CLOEXEC)
            except OSError:
                continue
        raise NoPad

    def send(self, name, kind, value):
        if "NABERIUS_DRY" in os.environ:        # for testing: everything but the pressing
            return
        self.bus.call_sync("org.shadowblip.InputPlumber", "/org/shadowblip/InputPlumber/CompositeDevice0", "org.shadowblip.Input.CompositeDevice", "SendEvent",
                           self.glib.Variant("(sv)", (name, self.glib.Variant(kind, value))), None, 0, 700, None)

    def set(self, button, down):
        with self.lock:
            self.held[button] = float("inf") if down else time.monotonic()
        if button in TRIGGERS:
            self.send("Gamepad:Trigger:" + TRIGGERS[button], "d", 1.0 if down else 0.0)
        else:
            self.send("Gamepad:Button:" + BUTTONS[button], "b", down)

    def pull(self, trigger, v):
        """A trigger, part of the way."""
        with self.lock:
            self.held[trigger] = float("inf") if v > .02 else time.monotonic()
        self.send("Gamepad:Trigger:" + TRIGGERS[trigger], "d", float(v))

    def stick(self, which, x, y):
        with self.lock:
            self.push[which].append((time.monotonic(), x, y))
        self.send("Gamepad:Axis:" + STICKS[which], "ad", [float(x), float(-y)])

    def lately(self, which, since):
        """How much a stick was pushed since then: push times seconds, both ways."""
        with self.lock:
            p = list(self.push[which])
        ends = [q[0] for q in p[1:]] + [time.monotonic()]
        spans = [max(0.0, end - max(since, q[0])) for q, end in zip(p, ends)]
        return [sum(s * q[i] for s, q in zip(spans, p)) for i in (1, 2)]

    def release(self):
        """Lets go of everything, also of what an earlier run may have left behind."""
        for f in [lambda b=b: self.set(b, False) for b in (*BUTTONS, *TRIGGERS)] + [lambda s=s: self.stick(s, 0, 0) for s in STICKS]:
            for _ in range(3):
                try:
                    f(); break
                except Exception:               # whatever it is, the next button must still be let go
                    time.sleep(.05)

    def foreign(self, r):
        """Whether this report shows something he isn't doing himself. His own presses take a moment to show up and to go."""
        if any(r[i] & mask for i, mask in OTHERS.items()):
            return True
        since = time.monotonic() - .3
        with self.lock:
            if any(r[i] >> bit & 1 and self.held.get(b, 0) < since for b, (i, bit) in BITS.items()):
                return True
            for which, at in (("left", 48), ("right", 52)):
                x, y = (v / 32767 for v in struct.unpack_from("<2h", r, at))
                p = self.push[which]
                late = [q for i, q in enumerate(p) if q[0] >= since or i == len(p) - 1 or p[i + 1][0] >= since]     # also the one that was still held then
                if x * x + y * y > .16 and all(abs(x - a) > .35 or abs(y - b) > .35 for _, a, b in late):
                    return True
        return False

    def guard(self):
        """Runs beside everything else, for every report of the controller, and for what is beside it."""
        strange, beside, looked, moved = 0, Beside(), 0, 0
        while not self.touched.is_set():
            if (now := time.monotonic()) - looked > .5:
                beside.look(); looked, moved = now, 0
            for fd in select.select(list(beside.fds), [], [], 0)[0]:
                for kind, code, value in beside.read(fd):
                    moved += abs(value) if kind == 2 and code < 2 else 0        # a mouse that only lies there trembles a little
                    stick = kind == 3 and (code in (16, 17) and value or abs(value) > 12000) and beside.afar(beside.fds.get(fd))
                    if kind == 1 and value == 1 or moved > 80 or stick:
                        self.touched.set()
            try:
                r = os.read(self.fd, 64)
            except BlockingIOError:
                time.sleep(.005); continue
            except OSError:
                self.touched.set(); return                  # the controller changed: better to stop
            if len(r) >= 56 and r[0] == 1 and r[2] == 9:
                strange = strange + 1 if self.foreign(r) else 0
                if strange >= 3:
                    self.touched.set()

    def rest(self, seconds):
        """Waits, but not a moment longer than you leave the controller alone."""
        return self.touched.wait(max(0, seconds))


class Body:
    """Moves that follow what they see. Each gives a few words about how it went, or nothing if you took over."""
    def __init__(self, eyes, hands):
        self.eyes, self.hands = eyes, hands
        # How far a full push moves things across the picture in a second, in picture widths, and the least push that does anything.
        # A guess at first; he finds out while he moves, also when a game turns the other way round.
        self.speed = {"turn": [-1.0, 1.0], "left": [.5, -.5], "right": [.5, -.5]}
        self.least = {"turn": [.3, .3], "left": [.35, .35], "right": [.3, .3]}
        self.sure = {k: [0, 0] for k in self.speed}                 # how often a speed was confirmed
        self.never = {}                         # how often a stick did nothing at all one way

    def single_out(self, how, what, goal):
        """Nudges a cursor or a small character and sees what moved: that is it, without what lies behind it. Gives its size, its place and the picture without it, or words."""
        q, hands, start = self.eyes.quick, self.hands, None
        shot = self.eyes.look(); w, h = shot.sw, shot.sh; start = (what[0] * w, what[1] * h)
        way = (goal[0] * w - start[0], start[1] - goal[1] * h); far = max(1.0, (way[0] ** 2 + way[1] ** 2) ** .5); way = (way[0] / far, way[1] / far)
        for push, ms in ((.6, .14), (.7, .16), (.9, .25)):              # from the same first picture, until it is clear of where it was
            hands.stick(how, way[0] * push, way[1] * push); stop = hands.rest(ms); hands.stick(how, 0, 0)
            if stop or hands.rest(.2):
                return None
            new = self.eyes.look()
            if q.differ(shot.small, new.small) > .25:
                return "the whole view moves with that stick, so use turn_to or walk_to instead"
            found = [c for c in q.changes(shot.small, new.small, w, h) if c[5] - c[3] < w / 5 and c[6] - c[4] < h / 3]
            # Where it was is near the start; where it is now lies from there in the direction of the push, and is about as big.
            was = min(found, key=lambda c: abs(c[1] - start[0]) + abs(c[2] - start[1]), default=None)
            if not was or abs(was[1] - start[0]) + abs(was[2] - start[1]) > 40:
                continue
            ahead = [c for c in found if c is not was and (c[1] - was[1]) * way[0] - (c[2] - was[2]) * way[1] > 4 and .35 < c[0] / was[0] < 2.8]
            if ahead:
                now = min(ahead, key=lambda c: abs((c[1] - was[1]) * way[1] + (c[2] - was[2]) * way[0]) + abs(c[0] - was[0]) / 4)
                left, top, right, bottom = max(0, now[3] - 1), max(0, now[4] - 1), min(w - 1, now[5] + 1), min(h - 1, now[6] + 1)
                size = (right - left + 1, bottom - top + 1)
                tip = [max(was[3 + i], min(was[5 + i], start[i])) - was[1 + i] for i in (0, 1)]         # the point of it that should arrive, seen from its middle
                at = [left + size[0] // 2, top + size[1] // 2]
                behind = bytearray(shot.small)                  # the picture without it
                for j in range(max(0, was[4] - 5), min(h, was[6] + 6)):
                    a, b = j * w + max(0, was[3] - 5), j * w + min(w, was[5] + 6); behind[a:b] = new.small[a:b]
                return size, at, [now[1 + i] + tip[i] - at[i] for i in (0, 1)], behind, (now[0], now[1] - at[0], now[2] - at[1])
        return "nothing there moved when I pushed the stick"

    def follow(self, how, what, goal, seconds, walk=None):
        """Pushes a stick until what is at one place of the picture is at another, or keeps it there while walking."""
        q, hands, stick, speed, least = self.eyes.quick, self.hands, "right" if how == "turn" else how, self.speed[how], self.least[how]
        single, size, near_enough = None, (40, 40), .014
        if how != "turn":
            single = self.single_out(how, what, goal)
            if not isinstance(single, tuple):
                return single
            near_enough = .006
        shot = self.eyes.look(); w, h = shot.sw, shot.sh

        def cut(at, of=None, size=size):
            left, top = (min(max(0, round(at[i]) - size[i] // 2), (w, h)[i] - size[i]) for i in (0, 1)); small = (of or shot).small
            return b"".join(small[(top + j) * w + left:(top + j) * w + left + size[0]] for j in range(size[1])), [left + size[0] // 2, top + size[1] // 2]

        def clear(p):                                   # how much there is to hold on to: edges both ways
            across = sum(abs(p[i] - p[i + 3]) for i in range(0, len(p) - 3, 3)); down = sum(abs(p[i] - p[i + 3 * size[0]]) for i in range(0, len(p) - 3 * size[0], 3))
            return min(across, 3 * down)
        if single:
            size, at, tip, behind, (points, dx, dy) = single
            aim = [goal[0] * w - tip[0], goal[1] * h - tip[1]]
        else:
            # A place next to it does as well when it is easier to recognise; what matters is where the first one ends up.
            start = [what[0] * w, what[1] * h]
            near = [cut([start[0] + i * 14, start[1] + j * 10]) for i, j in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1))]
            marks = [clear(n[0]) for n in near]; k = marks.index(max(marks)) if marks[0] < .6 * max(marks) else 0
            piece, at = near[k]
            aim = [goal[i] * (w, h)[i] + (at[i] - start[i] if not walk else 0) for i in (0, 1)]
        begun, fresh, lost, still, push, quiet, best, better, slow = shot.t, shot.t, 0, 0.0, [0.0, 0.0], 0, 9.0, shot.t, 1.0
        since, begin, dumb = [shot.t + .14] * 2, list(at), [self.never.get((how, 0), 0) > 1, bool(walk) or self.never.get((how, 1), 0) > 1]      # dumb: this way the stick does nothing here
        if walk:
            hands.stick("left", 0, walk)
        try:
            while True:
                # What he sees is a tenth of a second old. What he pushed since then is still to come, so it counts as done.
                coming = [0, 0] if walk else [speed[i] * v for i, v in enumerate(hands.lately(stick, shot.t - LATE))]
                off = [0 if dumb[i] else (aim[i] - at[i]) / w - coming[i] for i in (0, 1)]
                far = max(map(abs, off))
                if far < best - .005:
                    best, better = far, shot.t
                elif not walk and shot.t - better > 1.8:
                    if abs(off[0]) < .02:
                        self.never[how, 1] = self.never.get((how, 1), 0) + 1
                        return f"reached sideways, but up and down it is still {far:.2f} away"
                    return f"got no closer, still {far:.2f} away"
                if lost >= (4 if single else 2):        # gone too fast: hold still and look around for it
                    push = [0.0, 0.0]; hands.stick(stick, 0, 0)
                elif not walk and far < near_enough:
                    if any(push):
                        push = [0.0, 0.0]; hands.stick(stick, 0, 0); quiet = 0
                    quiet += 1
                    if quiet >= 4:
                        return "nothing moved" if all(dumb) else "reached" + (", but only sideways; up and down did nothing" if dumb[1] and abs(aim[1] - at[1]) > .05 * w else "")
                else:
                    want, most = [], min(.85 * slow, .3 + 1.8 * (shot.t - begun))       # gently at first, so it isn't lost at once
                    for i in (0, 1):
                        if abs(off[i]) < (.03 if walk else near_enough * .7):
                            want.append(0.0); continue
                        p = off[i] / (speed[i] * .28)
                        want.append(max(-max(most, least[i]), min(max(most, least[i]), p if abs(p) > least[i] else least[i] * (1 if p > 0 else -1))))
                    for i in (0, 1):
                        if (want[i] > 0) - (want[i] < 0) != (push[i] > 0) - (push[i] < 0):
                            since[i], begin[i] = time.monotonic() + .14, at[i]          # a new direction: measure once the old one has died down
                    push = want; hands.stick(stick, *push)
                    if not walk and far < .035 and max(map(abs, push)) <= max(least) + .01:         # nearly there: a tap instead of a push
                        if hands.rest(max(.03, min(.12, far / (max(map(abs, speed)) * max(least))))):
                            return None
                        push = [0.0, 0.0]; hands.stick(stick, 0, 0); hands.rest(.12)
                if hands.rest(.012):
                    return None
                old, shot = shot, self.eyes.look(); dt = shot.t - old.t
                guess = [at[i] + speed[i] * push[i] * dt * w * .7 for i in (0, 1)]
                if how == "turn":                       # the whole view moves: from one picture to the next by a big piece, then exactly by the one he remembers
                    if q.differ(old.small, shot.small) > 0:
                        fresh = shot.t
                    elif shot.t - fresh < .1:
                        continue                        # the game hasn't drawn a new picture yet
                    big, mid = cut(at, old, (72, 56))
                    fit, x, y = q.seek(big, (72, 56), shot.small, w, h, [guess[i] + mid[i] - at[i] for i in (0, 1)], (90, 40))
                    if fit >= .5:
                        x, y = x - mid[0] + at[0], y - mid[1] + at[1]
                        sure, x2, y2 = q.seek(piece, size, shot.small, w, h, (x, y), (9, 6))
                        if sure > .7:
                            fit, x, y = sure, x2, y2
                        else:
                            fit = .8                    # it changed too much to know it again: remember it anew
                else:                                   # only this one moves: it is where the picture differs from the one without it
                    fit, reach = 0.0, 240 if lost >= 4 else 30 + 1.4 * w * max(map(abs, speed)) * dt         # as far as it can have come since
                    x, y = guess if lost < 4 else at    # for a moment he goes by how fast it was, such as over something just as bright
                    away = lambda c: abs(c[1] - dx - guess[0]) + abs(c[2] - dy - guess[1])
                    for limit in (18, 10):
                        found = q.changes(bytes(behind), shot.small, w, h, limit)
                        c = min((c for c in found if .4 < c[0] / points < 2.4), key=away, default=None)
                        if c and away(c) < reach:
                            fit, x, y = 1.0 if limit == 18 else .95, c[1] - dx, c[2] - dy; break
                    else:                               # something lights up around it: it is still in there
                        if lost < 4 and any(c[0] / points >= 2.4 and c[3] - 4 < guess[0] + dx < c[5] + 4 and c[4] - 4 < guess[1] + dy < c[6] + 4 for c in found):
                            fit = .94
                    around = bytearray(shot.small)      # what else changes belongs to the background from now on
                    for j in range(max(0, int(y) - size[1] - 6), min(h, int(y) + size[1] + 7)):
                        a, b = j * w + max(0, int(x) - size[0] - 6), j * w + min(w, int(x) + size[0] + 7); around[a:b] = behind[a:b]
                    if fit == 1.0:                      # only when he is sure, or it would take the thing itself for background
                        behind = around
                if fit < (.62 if lost else .5):
                    lost += 1
                    if single and lost < 4:
                        at = [x, y]
                    if lost >= (18 if single else 9):
                        return f"lost sight of it after {shot.t - begun:.1f} s"
                else:
                    if lost:
                        slow = max(.4, slow * .6); since, begin, better = [shot.t] * 2, [x, y], shot.t
                    lost = 0; at = [x, y]
                    if .7 < fit < .93 and not single:
                        piece, at = cut(at)             # it looks a little different from here: remember it like this
                for i in (0, 1):                        # what the push really does
                    if shot.t < since[i] or lost:
                        begin[i] = at[i]; continue
                    if (took := shot.t - since[i]) < .2 or abs(push[i]) < .1:
                        continue
                    went, sure = (at[i] - begin[i]) / w, self.sure[how]
                    if abs(went) > .010:
                        v = went / took / push[i]
                        if v * speed[i] > 0:
                            speed[i] = max(.08, min(6, abs(speed[i] * .5 + v * .5))) * (1 if v > 0 else -1); sure[i] = min(3, sure[i] + 1)
                        elif not walk and abs(went) > .02:
                            sure[i] -= 1
                            if sure[i] < 0:
                                speed[i], sure[i] = -speed[i], 0        # this game turns the other way round
                    elif not walk and abs(off[i]) > .02:
                        if least[i] > .6:
                            dumb[i] = True; least[i] = .3; self.never[how, i] = self.never.get((how, i), 0) + 1
                        least[i] = min(.7, least[i] + .1)
                    since[i], begin[i] = shot.t, at[i]
                if walk:
                    still = still + dt if q.differ(old.small, shot.small) < .015 else 0.0
                    if still > .45:
                        return f"walked {shot.t - begun - still:.1f} s, then nothing moved any more"
                if shot.t - begun > seconds:
                    return f"walked {seconds:.1f} s" if walk else f"time was up, still {far:.2f} away"
        finally:
            hands.stick(stick, 0, 0)
            if walk:
                hands.stick("left", 0, 0)

    def wait(self, seconds, until):
        q, first, begun, calm = self.eyes.quick, None, time.monotonic(), 0
        if not until:
            return None if self.hands.rest(seconds) else "waited"
        old = first = self.eyes.look()
        while (gone := time.monotonic() - begun) < seconds:
            if self.hands.rest(.05):
                return None
            new = self.eyes.look()
            if until == "change" and q.differ(first.small, new.small) > .12:
                return f"something changed after {gone:.1f} s"
            calm = calm + 1 if q.differ(old.small, new.small) < .01 else 0; old = new
            if until == "still" and calm >= 4:
                return f"settled after {gone:.1f} s"
        return f"{seconds:.1f} s went by without that"

    def do(self, m):
        """One move. The buttons in "with" are held for as long as it takes."""
        kind, hands = m["kind"], self.hands
        for b in m["with"]:
            hands.set(b, True)
        try:
            if kind == "press":
                for _ in range(m["times"]):
                    hands.set(m["what"], True); stop = hands.rest(m["ms"] / 1000); hands.set(m["what"], False)
                    if stop or hands.rest(.13):
                        return None
                return "pressed"
            if kind == "stick":
                hands.stick(m["what"], *m["to"])
                try:
                    begun, still, old = time.monotonic(), 0.0, None
                    while (left := begun + m["ms"] / 1000 - time.monotonic()) > 0:
                        if hands.rest(min(left, .08) if m["until"] else left):
                            return None
                        if m["until"]:
                            new = self.eyes.look()
                            still = still + new.t - old.t if old and self.eyes.quick.differ(old.small, new.small) < .015 else 0.0; old = new
                            if still > .4:
                                return f"stopped moving after {new.t - begun - still:.1f} s"
                    return "pushed"
                finally:
                    hands.stick(m["what"], 0, 0)
            if kind == "wait":
                return self.wait(m["ms"] / 1000, m["until"])
            if kind == "turn_to":
                return self.follow("turn", m["at"], (.5, .5), m["ms"] / 1000)
            if kind == "walk_to":
                return self.follow("turn", m["at"], (.5, .5), m["ms"] / 1000, walk=1.0)
            return self.follow(m["what"], m["at"], m["to"], m["ms"] / 1000)
        finally:
            for b in m["with"]:
                hands.set(b, False)


def moves(a):
    """Only what is known and sensible, whatever was asked for."""
    out, total = [], 0

    def pair(v, low):
        x, y = v
        return max(low, min(1.0, float(x))), max(low, min(1.0, float(y)))
    for m in (a.get("do") or [])[:8] if isinstance(a.get("do"), list) else []:
        if not isinstance(m, dict):
            continue
        try:
            held = m.get("with") or []
            held = [b for w in ([held] if isinstance(held, str) else held)[:3] if (b := str(w).upper()) in BITS]
            ms, until = int(m.get("ms") or 0), m.get("until")
            if (b := str(m.get("press", "")).upper()) in BITS:
                n = max(1, min(10, int(m.get("times") or 1)))
                d = {"kind": "press", "what": b, "ms": max(40, min(4000, ms or 90)), "times": n}
                n = d["times"] = min(n, max(1, 9000 // (d["ms"] + 130))); total += n * (d["ms"] + 130)
            elif "walk_to" in m:
                d = {"kind": "walk_to", "at": pair(m["walk_to"], 0.0), "ms": max(300, min(8000, ms or 2500))}; total += d["ms"]
            elif "turn_to" in m:
                d = {"kind": "turn_to", "at": pair(m["turn_to"], 0.0), "ms": max(500, min(5000, ms or 3500))}; total += 1000
            elif "bring" in m:
                d = {"kind": "bring", "what": m["stick"] if m.get("stick") in STICKS else "left", "at": pair(m["bring"], 0.0), "to": pair(m["to"], 0.0), "ms": max(500, min(8000, ms or 5000))}; total += 1500
            elif m.get("stick") in STICKS:
                d = {"kind": "stick", "what": m["stick"], "to": pair(m["to"], -1.0), "ms": max(60, min(8000, ms or 400)), "until": until if until == "blocked" else None}; total += d["ms"]
            elif "wait" in m:
                d = {"kind": "wait", "ms": max(50, min(8000, int(m["wait"] or ms))), "until": until if until in ("change", "still") else None}; total += d["ms"]
            else:
                continue
            out.append({"with": [], "until": None, **d, **({"with": held} if d["kind"] != "wait" else {})})
        except (TypeError, ValueError, KeyError):
            continue
        if total > 14000:
            break
    return out


# ------------------------------------------------------------------ stopping time
class Time:
    """Lets the game stand still while he thinks, by pausing the program that runs it."""
    def __init__(self, pid=None):
        self.pid, self.stopped = pid, False

    @staticmethod
    def born(pid):
        try:
            with open(f"/proc/{pid}/stat") as f:
                return f.read().rsplit(")", 1)[1].split()[19]
        except (OSError, IndexError):
            return None

    @classmethod
    def of(cls, exe):
        """The biggest program with that name."""
        found = []
        for p in filter(str.isdigit, os.listdir("/proc")):
            try:
                with open(f"/proc/{p}/cmdline", "rb") as f:
                    first = f.read().split(b"\0")[0].decode("utf-8", "replace").replace("\\", "/")
                if exe in (first.rsplit("/", 1)[-1], os.path.basename(os.readlink(f"/proc/{p}/exe"))):
                    with open(f"/proc/{p}/statm") as f:
                        found.append((int(f.read().split()[1]), int(p)))
            except OSError:
                continue
        return cls(max(found)[1] if found else None)

    def stop(self):
        if self.stopped or not self.pid:
            return
        with open(STOPPED, "w") as f:           # so it can be put right if this program dies
            f.write(f"{self.pid} {self.born(self.pid)}")
        os.kill(self.pid, signal.SIGSTOP); self.stopped = True

    def go(self):
        if self.stopped:
            self.stopped = False
            try:
                os.kill(self.pid, signal.SIGCONT)
                os.unlink(STOPPED)
            except OSError:
                pass

    @classmethod
    def mend(cls):
        try:
            with open(STOPPED) as f:
                pid, born = f.read().split()
            if born == cls.born(pid):
                os.kill(int(pid), signal.SIGCONT)
            os.unlink(STOPPED)
        except (OSError, ValueError):
            pass


# ------------------------------------------------------------------ the mind
class Tired(RuntimeError):
    """The Claude plan is used up for now."""
    say = "Your Claude plan needs a rest, so I let go. Try again later."


class SignedOut(Tired):
    say = "I'm signed out of Claude, so I let go. Go to the desktop and click Naberius in the app menu to sign in again."

    def __init__(self, *why):
        super().__init__(*why)
        folder = os.path.join(os.environ.get("XDG_DATA_HOME") or os.path.expanduser("~/.local/share"), "naberius"); os.makedirs(folder, exist_ok=True)
        open(f"{folder}/signed-out", "w").close()       # so the click opens the sign-in, see Brain::signedOut


class Offline(Tired):
    say = "I can't reach Claude any more, so I let go. Check the Wi-Fi, then ask me again."


class Mind:
    def __init__(self, who, effort, tools=""):
        env = {k: v for k, v in os.environ.items() if not k.startswith("CLAUDE") or k == "CLAUDE_CONFIG_DIR"}
        exe = os.path.expanduser("~/.local/bin/claude")
        self.p = subprocess.Popen([exe if os.access(exe, os.X_OK) else "claude", "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--strict-mcp-config", "--setting-sources", "",
                                   "--tools", tools, *(["--allowedTools", tools] if tools else []), "--no-session-persistence", "--model", MODEL, "--effort", effort, "--system-prompt", who],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, env=env, cwd="/")
        self.turns = 0

    def stop(self):
        self.p.kill(); self.p.wait()

    def ask(self, *parts):
        """Pictures and words in, words out."""
        self.turns += 1
        content = [{"type": "text", "text": p} if isinstance(p, str) else {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": base64.b64encode(p).decode()}} for p in parts if p]
        try:
            self.p.stdin.write(json.dumps({"type": "user", "message": {"role": "user", "content": content}}) + "\n"); self.p.stdin.flush()
        except OSError:
            raise RuntimeError("Claude isn't there")
        for line in self.p.stdout:
            o = json.loads(line)
            if o.get("subtype") == "api_retry" and o.get("error_status") is None and o.get("attempt", 0) >= 6:       # half a minute. A short gap is no reason to end
                raise Offline("no internet")
            if o.get("type") == "result":
                text = o.get("result") or ""
                if o.get("is_error"):
                    if re.search(r"(?i)\blog ?in\b|\bsign(ed)?[ -]in\b|authenticat|\boauth\b", text):
                        raise SignedOut(text[:160])
                    raise Tired(text[:160]) if re.search(r"(?i)\blimit\b", text) else RuntimeError(text[:160])
                return text
        raise RuntimeError("Claude stopped answering")


def understood(text):
    """The first JSON object in an answer."""
    at = text.find("{")
    try:
        a = json.JSONDecoder().raw_decode(text[at:])[0] if at >= 0 else {}
    except ValueError:
        a = {}
    return a if isinstance(a, dict) else {}


class Notes:
    """What he knows about a game: what he read, what he found out himself, and how far he got last time."""
    def __init__(self, game):
        self.path = f"{KEPT}/{re.sub(r'[^a-z0-9]+', '-', game.lower()).strip('-')[:60] or 'game'}.json"
        self.d = {"guides": {}, "learned": [], "last": None}
        try:
            with open(self.path) as f:
                self.d.update(json.load(f))
        except (OSError, ValueError):
            pass

    def save(self):
        os.makedirs(KEPT, mode=0o700, exist_ok=True)
        with open(self.path + ".new", "w") as f:
            json.dump(self.d, f, indent=1, ensure_ascii=False)
        os.replace(self.path + ".new", self.path)

    def learn(self, fact):
        fact = " ".join(str(fact or "").split())[:220]
        if len(fact) > 8 and fact.lower() not in (x.lower() for x in self.d["learned"]):
            self.d["learned"] = (self.d["learned"] + [fact])[-40:]; self.save()

    def words(self, wish):
        out, last = [], self.d["last"]
        if g := self.d["guides"].get(wish) or next(iter(reversed(list(self.d["guides"].values()))), None):
            out.append("What you read about the game before (it may be wrong; the screen is right):\n" + g)
        if self.d["learned"]:
            out.append("What you found out yourself:\n- " + "\n- ".join(self.d["learned"]))
        if last and time.time() - last["when"] < 6 * 3600:
            out.append(f"Your last possession here ended {round((time.time() - last['when']) / 60)} minutes ago. They wanted: {last['wish']}. How it stood: {last['stood']}")
        return "\n\n".join(out)


class Later:
    """Something that is worked out beside the game."""
    def __init__(self, work):
        self.box, self.wrong = None, None
        self.t = threading.Thread(target=self.run, args=(work,), daemon=True); self.t.start()

    def run(self, work):
        try:
            self.box = work()
        except Exception as e:
            self.wrong = e

    def wait(self, hands, seconds):
        """The answer, or nothing if you took over or it took too long."""
        end = time.monotonic() + seconds
        while self.t.is_alive() and time.monotonic() < end:
            if hands.touched.is_set():
                return None
            self.t.join(.03)
        if self.wrong:
            raise self.wrong
        return self.box

    def hope(self, hands, seconds):
        """The same for something he can do without: only an empty Claude plan matters."""
        try:
            return self.wait(hands, seconds)
        except Tired:
            raise
        except Exception as e:
            print(repr(e), file=sys.stderr)


def in_front():
    """The number of the app Game Mode shows, so a menu or another game never gets his presses."""
    try:
        r = subprocess.run(["xprop", "-root", "GAMESCOPE_FOCUSED_APP"], capture_output=True, text=True, timeout=2, env=dict(os.environ, DISPLAY=os.environ.get("NABERIUS_X", ":0")))
        return r.stdout.rsplit("=", 1)[-1].strip() if "=" in r.stdout else None
    except (OSError, subprocess.TimeoutExpired):
        return None


def streams():
    """Whether another device is on the screen. Moonlight shows the PC, or its window is open to do so: from there the same program goes on
    to show it. Legion's own window shows the Thor, and no Claude may see or steer that one."""
    for p in filter(str.isdigit, os.listdir("/proc")):
        try:
            with open(f"/proc/{p}/cmdline", "rb") as f:
                a = f.read().lower().split(b"\0")
            if a[0].rsplit(b"/", 1)[-1] == b"legion-glass" or a[0].rsplit(b"/", 1)[-1].startswith(b"moonlight") and not {b"list", b"pair", b"quit"} & set(a[1:2]):
                return True
        except OSError:
            continue
    return False


def load(name):
    """One of his other tools, as a module."""
    spec = importlib.util.spec_from_loader(name.replace("-", "_"), importlib.machinery.SourceFileLoader(name.replace("-", "_"), f"{HERE}/{name}"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def guarded(game):
    """Why he must keep his hands off this game, or nothing; and the program that runs it."""
    if ONLINE.search(game):
        return f"Not in {game}. Other people play there, and that could get you banned.", None
    _, exe, guard = load("nab-smooth").game()
    if guard:
        return f"Not in {game}. It guards against cheating, and that could get you banned.", None
    if streams():
        return "Not over the stream. I can only hold games that run on this Go.", None
    if m := re.search(r" \(in ([\w.-]+)\)$", game):           # an emulator
        exe = m[1]
    return None, exe
