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
t = show.Turning(.2, 1.5, -1.4); assert t.of(.1) == 0 and all(abs(t.of(t.push(v)) - v) < 1e-6 for v in (-1.3, -.2, .1, .9)) and t.push(.5) < 0 < t.push(-.5)
