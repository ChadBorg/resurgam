"""Steady beat with a pretend gamescope: that it lets go of the game quickly, on every screen it held, and doesn't forget when that fails."""
import contextlib
import importlib.machinery
import importlib.util
import json
import os
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import time

sys.dont_write_bytecode = True
TOOLS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools")


def tool():
    loader = importlib.machinery.SourceFileLoader("steady", TOOLS + "/nab-steady")
    m = importlib.util.module_from_spec(importlib.util.spec_from_loader("steady", loader))
    loader.exec_module(m)
    return m


if sys.argv[1:2] == ["hold"]:               # the tool itself, for the pretend game only
    st = tool()
    st.cool.playing = lambda: (7, int(sys.argv[2]))
    look, quick = st.fast.Go.look, float(sys.argv[3])
    st.fast.Go.look = lambda self, seconds: look(self, seconds / quick)
    st.main()
    sys.exit()

tmp = tempfile.TemporaryDirectory(); T = tmp.name
os.environ.update(XDG_RUNTIME_DIR=T, XDG_STATE_HOME=T + "/state", GAMESCOPE_WAYLAND_DISPLAY="gamescope-0", PATH=T + "/bin:" + os.environ["PATH"])


def put(name, what):
    with open(f"{T}/{name}.new", "w") as f:
        f.write(str(what))
    os.replace(f"{T}/{name}.new", f"{T}/{name}")


def got(name):
    with open(f"{T}/{name}") as f:
        return int(f.read())


# gamescope keeps one limit for the Go's own screen (limit-0) and one for a screen outside (limit-1). Its command only reaches the one that shows the picture.
os.mkdir(T + "/bin")
for name, text in (("xprop", 'echo "GAMESCOPE_DISPLAY_REFRESH_RATE_FEEDBACK(CARDINAL) = $(cat $T/hz)"; echo "GAMESCOPE_DISPLAY_IS_EXTERNAL(CARDINAL) = $(cat $T/outside)"'),
                   ("gamescopectl", '[ -e $T/broken ] && { echo "no answer" >&2; exit 1; }; echo "$2" > $T/asked.$$; mv $T/asked.$$ $T/limit-$(cat $T/outside)')):
    with open(f"{T}/bin/{name}", "w") as f:
        f.write(f"#!/bin/sh\nT={T}\n{text}\n")
    os.chmod(f"{T}/bin/{name}", 0o755)


def talk(s):
    """What gamescope answers: which doors it has, how long the last frames took, and that it is done with what was asked."""
    send = lambda obj, op, body: s.sendall(struct.pack("<IHH", obj, op, 8 + len(body)) + body)
    buf = b""
    while data := s.recv(4096):
        buf += data
        while len(buf) >= 8 and len(buf) >= (size := struct.unpack_from("<IHH", buf)[2]):
            obj, op, _ = struct.unpack_from("<IHH", buf); body, buf = buf[8:size], buf[size:]
            if (obj, op) == (1, 1):
                face = b"gamescope_control\0"
                send(2, 0, struct.pack("<II", 1, len(face)) + face + b"\0" * (-len(face) % 4) + struct.pack("<I", 7))
            elif (obj, op) == (1, 0):
                send(struct.unpack("<I", body)[0], 0, struct.pack("<I", 0))
            elif (obj, op) == (4, 6):
                time.sleep(1 / 36); send(4, 3, struct.pack("<III", struct.unpack("<I", body)[0], 10 ** 9 // 36, 0))
            elif (obj, op) == (4, 1):
                frames, flags = struct.unpack("<II", body); put(f"limit-{0 if flags & 1 else 1}", frames)


def listen(s):
    with contextlib.suppress(OSError):      # hung up in the middle of an answer
        talk(s)


def serve():
    while True:
        s, _ = door.accept()
        threading.Thread(target=listen, args=(s,), daemon=True).start()


door = socket.socket(socket.AF_UNIX); door.bind(T + "/gamescope-0"); door.listen()
threading.Thread(target=serve, daemon=True).start()
bad = 0


def expect(what, ok, more=""):
    global bad
    if not ok:
        bad = 1; print(f"WRONG: {what} {more}")


NOTE = T + "/state/naberius/steady-before"


def start(quick=1):
    return subprocess.Popen([sys.executable, "-I", __file__, "hold", str(os.getpid()), str(quick)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)


def until(true, seconds=8):
    end = time.monotonic() + seconds
    while not true() and time.monotonic() < end:
        time.sleep(.05)
    return true()


def limits():
    return got("limit-0"), got("limit-1")


# Stopping in the middle of a look
put("hz", 60); put("outside", 1); put("limit-0", 0); put("limit-1", 0)
p = start(); until(lambda: os.path.exists(NOTE)); time.sleep(.3); began = time.monotonic(); p.stdin.close(); said = p.stdout.read(); p.wait(10)
expect("stopped while it looks: ends at once", time.monotonic() - began < .8, f"after {time.monotonic() - began:.1f} s")
expect("and says so", json.loads(said.splitlines()[-1]) == {"state": "off"}, said)
fast = tool().fast


def stop():
    raise fast.Over


try:
    fast.scheduler_runs(stop); expect("stopped while the scheduler starts: doesn't wait for it", False)
except fast.Over:
    pass

# Held on the TV, then the TV is unplugged. The Go's own screen is as fast, so only its name says that it is another one.
p = start(8); expect("holds the TV", until(lambda: limits() == (0, 30)), limits())
put("outside", 0); expect("holds the Go's own screen instead, and the TV is free", until(lambda: limits() == (30, 999)), limits())
p.stdin.close(); p.wait(10); expect("nothing is held at the end", limits() == (60, 999), limits()); expect("and nothing noted", not os.path.exists(NOTE))

# The TV comes back faster than it was: what it had as no limit must not be one now
put("outside", 1); p = start(8); until(lambda: limits()[1] == 30); p.stdin.close(); p.wait(10); expect("no limit for a TV that gets faster", limits()[1] >= 144, limits())

# Full speed compares things, however long that takes: the scheduler alone may need two minutes. Without one that runs, an old mark means nothing.
st = tool(); st.cool.playing = lambda: (7, os.getpid()); go = st.Go(); fast = st.fast
expect("no full speed", not go.trying())
running = fast.alone(0); fast.write({"boost": 1}); fast.comparing(True); os.utime(fast.SAVED, (1, 1)); now = time.time
time.time = lambda: now() + 140
expect("still comparing after two minutes", go.trying())
time.time = now; fast.comparing(False); expect("full speed is on, and has decided", not go.trying())
fast.comparing(True); running.close(); expect("a mark left by a crash", not go.trying()); fast.comparing(False); os.remove(fast.SAVED); st.put_back()

# gamescope doesn't answer when it should let go: that stays written down until it does, or until that Game Mode is gone
st = tool(); st.cool.playing = lambda: (7, os.getpid())
go = st.Go(); go.hold(30); put("broken", "")
expect("can't let go", st.put_back() is False and os.path.exists(NOTE) and limits()[1] == 30)
threading.Timer(.7, lambda: os.remove(T + "/broken")).start()
expect("tries again", st.put_back(5) is True and not os.path.exists(NOTE) and limits()[1] == 999, limits())
go = st.Go(); go.hold(30); os.rename(T + "/gamescope-0", T + "/before"); open(T + "/gamescope-0", "w").close()
expect("another Game Mode has no limit", st.put_back() is True and not os.path.exists(NOTE) and limits()[1] == 30, limits())
sys.exit(bad)
