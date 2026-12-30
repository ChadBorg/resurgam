#!/usr/bin/python3 -I
"""A pretend screen and a pretend window for the line in tools/legion_sight.py, for the tests and for trying the real ends one at a time. Only this computer.

    sight_rig.py eye                        what legion-eye does, with a made picture: takes its job from standard input as one line of JSON
    sight_rig.py glass [seconds]            opens a port and prints {"port", "id", "key"} for a source to call. Then measures what comes
    sight_rig.py call <port> <id> <key>     a made screen that calls that port

NABERIUS_RIG=film: the made picture is a real H.264 film (ffmpeg) with a running clock in it; a file: that film; else only numbers. NABERIUS_RIG_LOG: a file for what the eye was told to press.
NABERIUS_RIG_PLACE: a file with what is different about the shape. When it changes in the middle of a look, the eye says its shape again.
"""
import importlib.util
import json
import os
import queue
import re
import secrets
import socket
import struct
import subprocess
import sys
import threading
import time

here = os.path.dirname(os.path.realpath(__file__))
made = importlib.util.spec_from_file_location("legion_sight", os.path.join(here, "../tools/legion_sight.py"))
S = importlib.util.module_from_spec(made); made.loader.exec_module(S)
now = lambda: time.monotonic_ns() // 1000


def numbers(fps, over):
    """Pictures nobody can see: a big one now and then, small ones between them."""
    n = 0; begun = time.monotonic()
    while not over.is_set():
        key = n % 120 == 0
        yield key, now(), struct.pack(">I", n) + bytes(60000 if key else 9000)
        n += 1
        over.wait(max(0, begun + n / fps - time.monotonic()))


def film(fps, over, size="1280x720"):
    """A real film, one picture at a time, as it is made."""
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-re", "-f", "lavfi", "-i", f"testsrc2=size={size}:rate={fps}", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-profile:v", "main", "-g", "120", "-b:v", "8M",
                          "-bsf:v", "dump_extra=freq=keyframe,h264_metadata=aud=insert", "-f", "h264", "-"], stdout=subprocess.PIPE, stdin=subprocess.DEVNULL)
    left, mark = b"", b"\0\0\0\1\x09"
    try:
        while not over.is_set() and (block := os.read(p.stdout.fileno(), 1 << 20)):
            left += block
            while (at := left.find(mark, 5)) > 0:                # each picture begins with this mark; the next one says that this one is whole
                one, left = left[:at], left[at:]
                yield b"\0\0\1\x65" in one or b"\0\0\1\x67" in one, now(), one
    finally:
        p.kill(); p.wait()


def single(job):
    """What a Claude gets: a few single pictures."""
    def play(_, over):
        for n in range(job["count"]):
            if over.wait(.3 if not n else job["every"]):
                return
            yield True, now(), S.png(4, 2, bytes([n, 0, 255, 0]) * 8)
        over.wait(.5)
    return play


def tape(at):
    """A film out of a file, over and over: where there is no ffmpeg."""
    with open(at, "rb") as f:
        parts = f.read().split(b"\0\0\0\1\x09")[1:]
    def play(fps, over):
        begun, n = time.monotonic(), 0
        while not over.is_set():
            one = b"\0\0\0\1\x09" + parts[n % len(parts)]; n += 1
            yield b"\0\0\1\x67" in one, now(), one
            over.wait(max(0, begun + n / fps - time.monotonic()))
    return play


PLAYS, WORDS = {}, []


def seen(sock, id_, key, tell=lambda **_: None, by="", pictures=None, lag=None, shape=None):
    """The end that is seen, as every source has to do it."""
    try:
        S.greet(sock, id_, key)
    except (OSError, ValueError):
        sock.close()
        raise
    lock, over, acked, sent = threading.Lock(), threading.Event(), [0], [0]
    def say(kind, data=b"", flags=0, when=0):
        with lock:
            sock.sendall(S.record(kind, data, flags, when))
    WORDS.append(lambda x: say(S.WORD, json.dumps(x).encode()))
    def place():
        try:
            with open(os.environ["NABERIUS_RIG_PLACE"]) as f:
                return {**json.load(f), **PLAYS}
        except (KeyError, OSError, ValueError):
            return {**PLAYS}
    said, looked = None, 0
    def shapes():                               # what the legion-eye says of itself, and what the service tells it: a game runs on the desktop
        nonlocal said, looked
        if now() - looked > 50000 and (looked := now()) and said != (more := place()):
            said = more; say(S.SHAPE, json.dumps({"codec": "h264", "w": 1280, "h": 720, "fps": 60, "turn": 0, "sound": False, "steer": ["pad", "touch", "mouse", "keys", "text"], "where": "desktop", **(shape or json.loads(os.environ.get("NABERIUS_RIG_SHAPE", "{}"))), **said}).encode())
    shapes()
    tell(state="on", game=said.get("where") == "game")
    def listen():
        try:
            sock.settimeout(S.QUIET)
            while True:
                kind, _, _, data = S.hear(sock, S.WANTED)
                if kind == S.PING:
                    say(S.ECHO, data)
                elif kind == S.SEEN:
                    acked[0] = struct.unpack(">Q", data)[0]
                    if lag is not None:
                        lag.append((now() - acked[0]) / 1000)
                elif kind == S.BYE:
                    break
                elif kind == S.WISH and (to := json.loads(bytes(data)).get("to")):          # Game Mode or the desktop, please: the service does that
                    tell(to=to, sure=json.loads(bytes(data)).get("sure") is True)
                elif at := os.environ.get("NABERIUS_RIG_LOG"):
                    with open(at, "a") as f:
                        f.write(f"{kind} {bytes(data).hex()}\n")
        except (OSError, ValueError, struct.error):
            pass
        over.set()
    threading.Thread(target=listen, daemon=True).start()
    skipped = whole = 0; wait_key = False
    try:
        for key_, when, data in (pictures or (tape(rig) if os.path.isfile(rig := os.environ.get("NABERIUS_RIG", "")) else film if rig == "film" else numbers))(60, over):
            if over.is_set():
                break
            shapes()
            if sent[0] and sent[0] - acked[0] > 150000 and when - sent[0] < 1000000 or wait_key and not key_:        # too much under way: left out until the next key picture
                skipped += 1; wait_key = True; continue
            wait_key = False; whole += 1
            say(S.PICTURE, data, int(key_), when); sent[0] = when
    except OSError:
        pass
    over.set()
    with lock:
        sock.close()
    return whole, skipped


def eye():
    job = json.loads(sys.stdin.readline())
    if "world" in job:                          # only asked which screen this Go shows
        return print(os.environ.get("NABERIUS_RIG_WORLD", '{"world": "wayland-1", "game": false}'))
    tell = lambda **what: print(json.dumps(what), flush=True)
    try:
        sock = socket.create_connection((job["host"], job["port"]), 5); sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        if job["door"]:
            door(sock, job)
    except (OSError, ValueError):
        return tell(state="over", why="unreached")
    if job.get("modes"):
        PLAYS["modes"] = True
    def told():                                 # until the service is gone, or wants an end
        for x in sys.stdin:
            PLAYS.update(what) if "state" not in (what := json.loads(x)) else WORDS[-1](what)
        sock.shutdown(socket.SHUT_RDWR)
    threading.Thread(target=told, daemon=True).start()
    try:
        note({k: v for k, v in job.items() if k not in ("key", "id", "port")}, "NABERIUS_RIG_JOBS")
        if job.get("claude"):
            seen(sock, job["id"], bytes.fromhex(job["key"]), tell, job["by"], single(job), shape={"codec": "png", "w": 4, "h": 2, "steer": []})
            return tell(state="over", why="done")
        whole, skipped = seen(sock, job["id"], bytes.fromhex(job["key"]), tell, job["by"])
        tell(tally={"asked": "1920x1080, 60 a second", "got": "h264 1280x720", "s": 2, "on": 1.9, "came": whole, "gave": whole + skipped, "left": skipped, "seen": whole, "bytes": 9000 * whole, "first": 100, "avg": 5, "most": 9})
        tell(state="over", why="left")
    except (OSError, ValueError):
        tell(state="over", why="broken")


def door(sock, job):
    """The PC listens where it always does, so there it goes through its usual door."""
    sock.settimeout(25)
    sock.sendall(f"GET {job['door']} HTTP/1.1\r\nHost: {job['host']}:{job['port']}\r\nConnection: Upgrade\r\nUpgrade: legion-sight\r\n\r\n".encode())
    first = S.one_line(sock, 2000)
    while S.one_line(sock, 2000).strip():
        pass
    if " 101 " not in first:
        raise S.Broken("closed")


class Glass:
    """The end that looks: opens a port, lets in the one who can prove itself, and measures."""
    def __init__(self, id_=None, key=None):
        self.ear = socket.create_server(("127.0.0.1", 0)); self.port = self.ear.getsockname()[1]
        self.id, self.key, self.sock, self.strangers = id_ or secrets.token_hex(16), key, None, 0
        self.lag, self.count, self.gaps, self.shape, self.words, self.last, self.trips, self.lock = [], 0, [], None, [], 0, [], threading.Lock()

    def let_in(self, patience=60):
        self.ear.settimeout(patience)
        while self.strangers < 5:
            sock, _ = self.ear.accept()
            try:
                S.welcome(sock, self.id, self.key)
                self.sock = sock; self.ear.close()
                sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
                return sock
            except (OSError, ValueError):
                self.strangers += 1; sock.close()
        raise S.Broken("too many strangers")

    def say(self, kind, data=b""):
        with self.lock:
            self.sock.sendall(S.record(kind, data))

    def look(self, seconds, slow=0, keep=None):
        """Watches for so long. slow: what this end needs for each picture."""
        end, over = time.monotonic() + seconds, threading.Event()
        self.sock.settimeout(S.QUIET)
        def ping():
            while not over.is_set():
                try:
                    self.say(S.PING, struct.pack(">Q", now()))
                except OSError:
                    return
                over.wait(.5)
        threading.Thread(target=ping, daemon=True).start()
        try:
            self.watch(end, slow, keep)
        finally:
            over.set()
        return self

    def watch(self, end, slow, keep):
        while time.monotonic() < end:
            kind, flags, when, data = S.hear(self.sock, S.SENT)
            if kind == S.PICTURE:
                t = now()
                if slow:
                    time.sleep(slow)
                self.lag.append((now() - when) / 1000); self.count += 1
                if self.last:
                    self.gaps.append((t - self.last) / 1000)
                self.last = t
                back, self.back = getattr(self, "back", when), when         # "behind": a decoder that gives a picture out only when the next one comes
                self.say(S.SEEN, struct.pack(">Q", back if getattr(self, "behind", False) else when))
                if keep:
                    keep(flags, when, data)
            elif kind == S.SHAPE:
                self.shape = json.loads(bytes(data))
            elif kind == S.WORD:
                self.words.append(json.loads(bytes(data)))
            elif kind == S.ECHO:
                self.trips.append((now() - struct.unpack(">Q", data)[0]) / 1000)

    def result(self):
        lag, gaps = sorted(self.lag) or [0], sorted(self.gaps) or [0]
        at = lambda row, q: row[min(len(row) - 1, int(q * len(row)))]
        return {"pictures": self.count, "a second": round(1000 * len(self.gaps) / max(1, sum(self.gaps)), 1), "lag": round(at(lag, .5), 1), "lag of the slow ones": round(at(lag, .95), 1), "longest gap": round(gaps[-1], 1), "there and back": round(sorted(self.trips)[len(self.trips) // 2], 2) if self.trips else None}


def note(what, where="NABERIUS_RIG_LOG"):
    if at := os.environ.get(where):
        with open(at, "a") as f:
            f.write(json.dumps(what) + "\n")


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    if what == "eye":
        eye()
    elif what == "glass":
        g = Glass(key=secrets.token_bytes(32)); print(json.dumps({"port": g.port, "id": g.id, "key": g.key.hex()}), flush=True)
        g.let_in()
        try:
            g.look(float(sys.argv[2]) if len(sys.argv) > 2 else 10)
        except OSError:
            pass
        print(json.dumps({"shape": g.shape, "words": g.words, **g.result()}))
    elif what == "window":                          # legion-glass, pretending: told what to do on its standard input
        listen = json.loads(sys.stdin.readline()); told = queue.Queue(); threading.Thread(target=lambda: ([told.put(json.loads(l)) for l in sys.stdin], os._exit(0)), daemon=True).start()
        for _ in range(3):
            g = Glass(); print(json.dumps({"port": g.port, "can": {"codecs": ["h264"], "w": 1920, "h": 1200, "fps": 60}}), flush=True)
            while "key" not in (m := told.get()):
                note(m)
                if "over" in m:
                    sys.exit(0)
            g.id, g.key = m["id"], bytes.fromhex(m["key"])
            while not g.sock:
                try:
                    g.let_in(.2)
                except TimeoutError:
                    while not told.empty():
                        note(m := told.get())
                        if "over" in m:
                            sys.exit(0)
            note({"in": listen["see"]})
            try:
                g.look(60)
            except OSError:
                print(json.dumps({"tally": {"asked": "1920x1200, 60 a second", "got": "h264 1280x720", "s": 1, "on": 1, "came": g.count, "seen": g.count, "bytes": 9000}}), flush=True)
                note({"broke": g.count > 0})
    elif what == "call" and len(sys.argv) > 4:
        s = socket.create_connection(("127.0.0.1", int(sys.argv[2])), 5); s.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        print(json.dumps(dict(zip(("sent", "left out"), seen(s, sys.argv[3], bytes.fromhex(sys.argv[4]))))))
    else:
        print(__doc__.strip()); sys.exit(1)
