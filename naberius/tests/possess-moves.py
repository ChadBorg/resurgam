"""What comes back from Claude never turns into anything but known buttons, and your touch is always told from his own presses."""
import os, struct, sys, time
here = os.path.dirname(os.path.realpath(__file__)); sys.dont_write_bytecode = True
sys.path.insert(0, f"{here}/../tools"); import spirit as p
do = lambda *m: p.moves({"do": list(m)})
assert p.moves({}) == p.moves({"do": None}) == p.moves({"do": "A"}) == do({"press": "GUIDE"}, {"press": "HOME"}, {"walk_to": "door"}, {"turn_to": [None, 1]}, {"wait": "x"}, 5, {"stick": "middle", "to": [1, 1]}) == []
m = do({"press": "a", "times": 99, "ms": 99999}); assert m[0]["what"] == "A" and m[0]["times"] * m[0]["ms"] < 10000
m = do({"stick": "left", "to": [9, -9], "ms": 1e9}, {"press": "X", "with": ["RT", "GUIDE"]}); assert m[0]["to"] == (1.0, -1.0) and m[0]["ms"] == 8000 and m[1]["with"] == ["RT"]
assert p.understood('Sure! {"do":[],"state":"go"} so') == {"do": [], "state": "go"} and p.understood("no") == p.understood("[1]") == p.understood('{"do": [}') == {}
assert p.ONLINE.search("Helldivers 2") and not p.ONLINE.search("Hades II")
OurHands = p.Hands
class Hands(p.Hands):
    def open(self): pass
    def send(self, *a): pass
def report(buttons=(), left=(0, 0), right=(0, 0)):
    r = bytearray(64); r[0], r[2] = 1, 9
    for b in buttons: r[p.BITS[b][0]] |= 1 << p.BITS[b][1]
    struct.pack_into("<4h", r, 48, *(int(v * 32767) for v in (*left, *right))); return bytes(r)
h = Hands(); h.set("A", True); h.stick("left", 0, 1); time.sleep(.35)
assert not h.foreign(report(["A"], (0, 1))) and h.foreign(report(["A", "B"], (0, 1))) and h.foreign(report(["A"], (0, -.9))) and h.foreign(report(["A"], (0, 1), (.6, 0)))
h.release(); assert not h.foreign(report(["A"], (0, 1))); time.sleep(.35); assert all(h.foreign(report([b])) for b in p.BITS) and not h.foreign(report((), (.2, .1)))
# In FPS mode the right half of the Go is a mouse, beside the controller. A tremble isn't you, a real move or a click is.
import tempfile, threading
sys.path.insert(0, here); from plug import plug
for events, yours in ((((2, 0, 3), (2, 1, -4)), False), (((2, 0, 70), (2, 1, 60)), True), (((1, 272, 1),), True)):
    with tempfile.TemporaryDirectory() as top:
        mouse = plug(top, "event2", (272, 273), (0, 1)); p.INPUT, p.DEVICES = top + "/input", top + "/dev"
        h = Hands(); h.fd, quiet = os.pipe(); os.set_blocking(h.fd, False)
        t = threading.Thread(target=h.guard, daemon=True); t.start(); time.sleep(.1)
        os.write(mouse, b"".join(p.KEY.pack(0, 0, *e) for e in events)); assert h.touched.wait(.3) == yours, events
        h.touched.set(); t.join(1); os.close(mouse)
# You play from another device: what legion-eye plugs in are your hands, too. What Steam makes out of them isn't looked at a second time.
for name, events, yours in (("Legion pad", ((1, 305, 1),), True), ("Legion pad", ((3, 0, 3000),), False), ("Legion pad", ((3, 0, -30000),), True), ("Legion pad", ((3, 17, -1),), True), ("Legion touch", ((3, 57, 4), (1, 330, 1)), True), ("Microsoft X-Box 360 pad 0", ((1, 305, 1),), False)):
    with tempfile.TemporaryDirectory() as top:
        far = plug(top, "event3", (330,) if "touch" in name else (304, 305), vendor="4c47", bus="0006", where="devices/virtual/input/input7"); p.INPUT, p.DEVICES = top + "/input", top + "/dev"
        with open(top + "/input/event3/device/name", "w") as f: f.write(name + "\n")
        h = Hands(); h.fd, quiet = os.pipe(); os.set_blocking(h.fd, False)
        t = threading.Thread(target=h.guard, daemon=True); t.start(); time.sleep(.1)
        os.write(far, b"".join(p.KEY.pack(0, 0, *e) for e in events)); assert h.touched.wait(.3) == yours, (name, events)
        h.touched.set(); t.join(1); os.close(far)
# While he repeats what you showed him, the sticks move all the time and the reports come a little late: none of that is you.
import collections, importlib.machinery, importlib.util, random
random.seed(3); h = Hands(); sent = collections.deque(); end = time.monotonic() + 1.5; strange = 0
while (now := time.monotonic()) < end:
    a, b = [(random.uniform(-1, 1), random.uniform(-1, 1)) for _ in range(2)]; down = random.random() < .1; h.stick("left", *a); h.stick("right", *b); h.set("A", down); h.pull("RT", random.random() if down else 0)
    sent.append((now, report(["A"] if down else [], a, b)))
    while len(sent) > 1 and sent[1][0] < now - .045: sent.popleft()
    strange += h.foreign(sent[0][1]); time.sleep(.012)
assert strange == 0 and h.foreign(report(["B"])) and h.foreign(report(["L3"]))
s = importlib.util.spec_from_loader("show", importlib.machinery.SourceFileLoader("show", f"{here}/../tools/nab-show")); show = importlib.util.module_from_spec(s); s.loader.exec_module(show)
for words, n in {"ten times": 10, "do it again": 1, "twenty five times please": 25, "Do that 40 times.": 40, "until I have 500 gold": None, "all night": None, "twice": 2, "a couple of times": 2, "one hundred times": 100, "yes": 1}.items(): assert show.how_often(words) == n, words
for words, n in {"do the level 2 run 10 times": 10, "do it a hundred and fifty times": 150, "do it 1000 times": 1000, "do it a thousand times": 1000, "two hundred and five times": 205, "do the world 1 run five more times": 5,
                 "do the level 2 run again": 1, "do run three twice": 2, "ten": 10, "make it 25 please": 25, "a dozen times": 12, "two dozen runs": 24, "one more run": 1, "do the wave 3 run four more times": 4, "do it for two hours": None, "do it five times, that's for an hour": 5}.items():
    assert show.how_often(words) == n, f"{words}: {show.how_often(words)}"
for words, s in {"do it for two hours": 7200, "for half an hour": 1800, "keep going for an hour and a half": 5400, "for the next 45 minutes": 2700, "do this for me for two and a half hours": 9000, "ten times": None, "for me": None}.items():
    assert show.how_long(words) == s, f"{words}: {show.how_long(words)}"
t = show.Turning(.2, 1.5, -1.4); assert t.of(.1) == 0 and all(abs(t.of(t.push(v)) - v) < 1e-6 for v in (-1.3, -.2, .1, .9)) and t.push(.5) < 0 < t.push(-.5)
# With both controllers off the Go there is nothing he could tell your touch by. He says so, and can still let go of everything.
import types
for shown, right in (("Microsoft X-Box One Elite 2 pad", "Clip one back on"), ("a keyboard", "Try again in a moment")):
    with tempfile.TemporaryDirectory() as top:
        os.makedirs(top + "/raw"); os.makedirs(top + "/shown/input5"); p.RAW, p.SHOWN = top + "/raw", top + "/shown"
        with open(top + "/shown/input5/name", "w") as f: f.write(shown + "\n")
        os.environ.pop("NABERIUS_PAD", None); os.environ.pop("NABERIUS_DRY", None); let_go = []
        gio = types.SimpleNamespace(BusType=types.SimpleNamespace(SYSTEM=0), bus_get_sync=lambda *a: types.SimpleNamespace(call_sync=lambda *a: let_go.append(a[4][1][0])))
        sys.modules["gi"] = types.SimpleNamespace(require_version=lambda *a: None); sys.modules["gi.repository"] = types.SimpleNamespace(Gio=gio, GLib=types.SimpleNamespace(Variant=lambda kind, v: (kind, v)))
        try: OurHands(); said = "found one"
        except OSError as e: said = getattr(e, "say", "nothing")
        assert right in said, said
        OurHands(watch=False).release(); assert "Gamepad:Button:South" in let_go and "Gamepad:Axis:LeftStick" in let_go
