"""Steady beat with a pretend gamescope: that it lets go of the game quickly."""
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
                   ("gamescopectl", '[ -e $T/broken ] && { echo "no answer" >&2; exit 1; }; echo "$2" > $T/limit-$(cat $T/outside)')):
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
                time.sleep(1 / 48); send(4, 3, struct.pack("<III", struct.unpack("<I", body)[0], 10 ** 9 // 48, 0))
            elif (obj, op) == (4, 1):
                frames, flags = struct.unpack("<II", body); put(f"limit-{0 if flags & 1 else 1}", frames)


def serve():
    while True:
        s, _ = door.accept()
        threading.Thread(target=lambda s=s: talk(s), daemon=True).start()


door = socket.socket(socket.AF_UNIX); door.bind(T + "/gamescope-0"); door.listen()
threading.Thread(target=serve, daemon=True).start()
bad = 0


def expect(what, ok, more=""):
    global bad
    if not ok:
        bad = 1; print(f"WRONG: {what} {more}")


# Stopping in the middle of a look
put("hz", 60); put("outside", 1)
p = subprocess.Popen([sys.executable, "-I", __file__, "hold", str(os.getpid())], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
for _ in range(100):
    if os.path.exists(T + "/state/naberius/steady-before"):
        break
    time.sleep(.05)
time.sleep(.3); began = time.monotonic(); p.stdin.close(); said = p.stdout.read(); p.wait(10)
expect("stopped while it looks: ends at once", time.monotonic() - began < .8, f"after {time.monotonic() - began:.1f} s")
expect("and says so", json.loads(said.splitlines()[-1]) == {"state": "off"}, said)
fast = tool().fast


def stop():
    raise fast.Over


try:
    fast.scheduler_runs(stop); expect("stopped while the scheduler starts: doesn't wait for it", False)
except fast.Over:
    pass
sys.exit(bad)
