"""What comes back from Claude never turns into anything but known buttons, and your touch is always told from his own presses."""
import collections, importlib.machinery, importlib.util, os, struct, sys, time
here = os.path.dirname(os.path.realpath(__file__)); sys.dont_write_bytecode = True
s = importlib.util.spec_from_loader("p", importlib.machinery.SourceFileLoader("p", f"{here}/../tools/nab-possess")); p = importlib.util.module_from_spec(s); s.loader.exec_module(p)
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
