#!/usr/bin/python3 -I
"""A pretend screen and a pretend window for the line in tools/legion_sight.py, for the tests and for trying the real ends one at a time. Only this computer.

    sight_rig.py eye                        what legion-eye does, with a made picture: takes its job from standard input as one line of JSON
    sight_rig.py glass [seconds]            opens a port and prints {"port", "id", "key"} for a source to call. Then measures what comes
    sight_rig.py call <port> <id> <key>     a made screen that calls that port

NABERIUS_RIG=film: the made picture is a real H.264 film (ffmpeg) with a running clock in it; a file: that film; else only numbers. NABERIUS_RIG_LOG: a file for what the eye was told to press.
NABERIUS_RIG_PLACE: a file with what is different about the shape. When it changes in the middle of a look, the eye says its shape again.
                   {"where": "gone"}: no screen at all, as between Game Mode and the desktop. {"deaf": true}: it hears no wish for the other one. {"beats": true}: each sign of life goes into the log, too.
"""
import contextlib
import importlib.util
import json
import os
import queue
import re
import secrets
import signal
import socket
import struct
import subprocess
import sys
import threading
import time

here = os.path.dirname(os.path.realpath(__file__))
made = importlib.util.spec_from_file_location("legion_sight", os.path.join(here, "../tools/legion_sight.py"))
S = importlib.util.module_from_spec(made); made.loader.exec_module(S)
now, open_ = lambda: time.monotonic_ns() // 1000, open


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
        if now() - looked > 50000 and (looked := now()) and said != (more := place()) and more.get("where") != "gone":          # then it dies with what it showed, and says nothing more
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
                    if place().get("beats") and os.environ.get("NABERIUS_RIG_LOG"):
                        with open(os.environ["NABERIUS_RIG_LOG"], "a") as f:
                            f.write("19\n")
                elif kind == S.SEEN:
                    acked[0] = struct.unpack(">Q", data)[0]
                    if lag is not None:
                        lag.append((now() - acked[0]) / 1000)
                elif kind == S.BYE:
                    break
                elif kind == S.WISH and (to := json.loads(bytes(data)).get("to")):          # Game Mode or the desktop, please: the service does that
                    place().get("deaf") or tell(to=to, sure=json.loads(bytes(data)).get("sure") is True)
                elif at := os.environ.get("NABERIUS_RIG_LOG"):
                    with open(at, "a") as f:
                        f.write(f"{kind} {bytes(data).hex()}\n")
        except (OSError, ValueError, struct.error):
            pass
        over.set()
    threading.Thread(target=listen, daemon=True).start()
    skipped = whole = 0; wait_key = False
    try:
        for key_, when, data in (pictures or (tape(rig) if os.path.isfile(rig := os.environ.get("NABERIUS_RIG", "")) else film if rig == "film" else numbers))(int(os.environ.get("NABERIUS_RIG_FPS", 60)), over):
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


def put_where():
    with contextlib.suppress(KeyError, OSError, ValueError), open(os.environ["NABERIUS_RIG_PLACE"]) as f:
        return json.load(f).get("where", "desktop")
    return "desktop"


def eye():
    job = json.loads(sys.stdin.readline())
    if "world" in job:                          # only asked which screen this Go shows
        return print(os.environ.get("NABERIUS_RIG_WORLD") or json.dumps({} if (at := put_where()) == "gone" else {"world": "wayland-1", "game": at == "game"}))
    tell = lambda **what: print(json.dumps(what), flush=True)
    if put_where() == "gone":                   # between Game Mode and the desktop there is nothing to be seen
        return tell(state="over", why="broken")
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


def ways(top, place, how="", takes=1.5, open=(), locked=False, to=""):
    """What changes a pretend Go between Game Mode and the desktop, and the bus that knows the desktop's windows: programs in top/ways, for its PATH and NABERIUS_CHANGER. place: what NABERIUS_RIG_PLACE says.
    how: "" it changes and takes so many seconds, "refuses", "nothing" comes of it, "gone": it never comes back, "old": it can't. open: the programs on the desktop. to: a file that gets the word, and a real world beside this one does it. Gives what was asked of it since the last time."""
    at = f"{top}/ways"; os.makedirs(at, exist_ok=True)
    with open_(f"{at}/new", "w") as f:
        json.dump({"how": how, "takes": takes, "open": list(open), "locked": locked, "place": place, "to": to}, f)
    os.replace(f"{at}/new", f"{at}/how")
    for n in ("changer", "gdbus", "busctl"):
        with open_(f"{at}/{n}", "w") as f:
            f.write(f"#!/bin/sh\nexec {sys.executable} -I '{os.path.abspath(__file__)}' {n} '{at}' \"$@\"\n")
        os.chmod(f"{at}/{n}", 0o700)
    if how == "old":
        os.unlink(f"{at}/changer")
    did = ""
    with contextlib.suppress(OSError), open_(f"{at}/did") as f:
        did = " ".join(f.read().split())
    open_(f"{at}/did", "w").close()
    return did


def changer(at, word):
    with open_(f"{at}/how") as f:
        how = json.load(f)
    with open_(f"{at}/did", "a") as f:
        f.write(word + "\n")
    def put(where):
        with open_(how["place"] + ".new", "w") as f:
            json.dump({"where": where}, f)
        os.replace(how["place"] + ".new", how["place"])
    if how["to"]:
        with open_(how["to"], "w") as f:
            f.write(word)
        return
    if how["how"] in ("refuses", "nothing"):
        sys.exit(how["how"] == "refuses")
    to = {"switch-to-game-mode": "game", "switch-to-desktop-mode": "desktop"}[word]; put("gone")
    for p in filter(str.isdigit, os.listdir("/proc")):          # the session ends, and nobody is asked
        with contextlib.suppress(OSError):
            with open_(f"/proc/{p}/cmdline", "rb") as f:
                c = f.read().split(b"\0")
            if b"eye" in c and os.path.abspath(__file__).encode() in c:
                os.kill(int(p), signal.SIGKILL)
    if how["how"] != "gone":
        time.sleep(how["takes"]); put(to)


def bus(at, who, *what):
    with open_(f"{at}/how") as f:
        how = json.load(f)
    if who == "gdbus":
        print("(true,)" if how["locked"] else "(false,)")
    elif "Match" in what:
        print(json.dumps({"data": [[[f"0_{{{n}}}", "a title", "", 100, 1.0, {}] for n in how["open"]]]}))
    else:
        print(json.dumps({"data": [{"resourceClass": {"data": what[-1][1:-1]}, "desktopFile": {"data": ""}, "skipTaskbar": {"data": False}}]}))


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
    elif what == "changer":
        changer(*sys.argv[2:4])
    elif what in ("gdbus", "busctl"):
        bus(sys.argv[2], what, *sys.argv[3:])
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
