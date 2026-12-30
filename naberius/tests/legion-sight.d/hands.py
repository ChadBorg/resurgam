#!/usr/bin/python3 -I
"""The Go looks at the Thor, which takes no controller: what the sticks and buttons become over there. The real legion-glass with a controller that only exists inside it, and a pretend Thor. hands.py PROGRAM"""
import json, os, secrets, socket, struct, subprocess, sys, tempfile, threading, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import sight_rig as R
top = tempfile.mkdtemp(); log, pipe = top + "/pressed", top + "/hands"; os.mkfifo(pipe); open(log, "w").close(); bad = 0
os.environ.update(NABERIUS_RIG_LOG=log)
p = subprocess.Popen([sys.argv[1]], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env={**os.environ, "HANDS": pipe, "SDL_VIDEODRIVER": "offscreen", "SDL_RENDER_DRIVER": "software", "SDL_AUDIODRIVER": "dummy", "SDL_JOYSTICK_ALLOW_BACKGROUND_EVENTS": "1"})
say = lambda **w: (p.stdin.write(json.dumps(w) + "\n"), p.stdin.flush())
hands = open(pipe, "w", buffering=1); axis = lambda n, v: hands.write(f"axis {n} {int(v * 32767)}\n"); button = lambda n, on: hands.write(f"button {n} {int(on)}\n")
A, B, X, Y, SELECT, START, LB, RB, LX, LY, RX, RY, LT, RT = 0, 1, 2, 3, 4, 6, 9, 10, 0, 1, 2, 3, 4, 5

def want(what, ok, got=""):
    global bad; bad += not ok; print("ok   " if ok else "WRONG", what, "" if ok else got)

def heard(do, wait=.25):
    """What arrives on the Thor: (0 down, 1 moves, 2 up, finger, x, y from 0 to 1) and ("key", number)."""
    had = os.path.getsize(log); do(); time.sleep(wait); out = []
    with open(log) as f:
        f.seek(had)
        for l in f:
            kind, data = l.split(); data = bytes.fromhex(data)
            for i in range(0, len(data) - 5, 6) if kind == "17" else (): w, n, x, y = struct.unpack(">BBHH", data[i:i + 6]); out.append((w, n, x / 65535, y / 65535))
            if kind == "20": out.append(("key", *struct.unpack(">HB", data)))
            if kind == "16": out.append("a controller")
    return out

def held(*what, seconds=.3):
    def do():
        for f, n, v in what: f(n, v)
        time.sleep(seconds)
        for f, n, v in what: f(n, -1 if n in (LT, RT) and f is axis else 0)
    return do

say(listen="127.0.0.1", see="your Thor"); port = json.loads(p.stdout.readline())["port"]; id_, key = secrets.token_hex(16), secrets.token_bytes(32); say(id=id_, key=key.hex(), words="Say yes on your Thor.")
s = socket.create_connection(("127.0.0.1", port)); threading.Thread(target=R.seen, args=(s, id_, key), kwargs={"shape": {"where": "top", "w": 1920, "h": 1080, "steer": ["touch", "text", "keys"]}}, daemon=True).start(); time.sleep(1.5); button(B, 0); time.sleep(.5)
kinds = lambda got: [g[0] if g[0] != "key" else g for g in got if g[0] != 1]
at = lambda: next(g for g in heard(held((button, B, 1), seconds=.1)) if g[0] == 0)[2:]
got = heard(held((button, B, 1))); want("B is a finger: down, and up again", kinds(got) == [0, 2] and abs(got[0][2] - .5) < .01, got)
got = heard(held((axis, RX, 1), seconds=.4)); want("the right stick alone touches nothing", got == [], got)
x, y = at(); want(f"but the eye has gone to the right: {x:.2f}, {y:.2f}", .7 < x < .95 and abs(y - .5) < .01, (x, y))
heard(held((axis, RX, -1), (button, RB, 1), seconds=.4)); z = at()[0]; want(f"with RB held slowly: {x - z:.3f}", .03 < x - z < .14, z)
heard(held((axis, RX, -.4), seconds=.4)); w = at()[0]; want(f"pushed a little: {z - w:.3f}", .004 < z - w < .06, w)
heard(held((axis, RX, .1), seconds=.4)); want("and the middle is quiet", abs(at()[0] - w) < .001)
def drag():
    axis(RT, 1); time.sleep(.1); axis(RX, -1); time.sleep(.3); axis(RX, 0); button(B, 1); time.sleep(.05); axis(RT, -1); time.sleep(.1); button(B, 0)
got = heard(drag); want("RT held pulls something along, and B may take over", kinds(got) == [0, 2] and got[0][2] - got[-1][2] > .1, got)
for name, how in (("X", (button, X, 1)), ("LT", (axis, LT, 1))): got = heard(held(how)); want(name + " goes back", got == [("key", 158, 1), ("key", 158, 0)], got)
got = heard(held((button, A, 1))); want("A touches, too", kinds(got) == [0, 2], got)
got = heard(held((button, START, 1))); want("START: home", got == [("key", 172, 1), ("key", 172, 0)], got)
got = heard(held((button, Y, 1))); want("Y: what is open", got == [("key", 580, 1), ("key", 580, 0)], got)
up, down = heard(held((axis, LY, -1), seconds=.2)), heard(held((axis, LY, 1), seconds=.2)); want("the left stick pulls the page: up shows what is above, down what is below", up[0][3] < up[-1][3] and down[0][3] > down[-1][3] and {g[1] for g in up + down} == {9}, (up, down))
got = heard(held((axis, LX, 1), (axis, RX, 0), seconds=.3)); want("sideways it does nothing", got == [], got)
hands.close(); p.stdin.close(); p.wait(5); print("The Thor's screen on the Go, by the controller:", "all checks passed." if not bad else f"{bad} WRONG"); sys.exit(bool(bad))
