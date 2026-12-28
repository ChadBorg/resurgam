#!/usr/bin/python3 -I
"""Show him once, in a pretend game with its own clock, so it goes faster than life and the same every time:
possess-walks.py <E1M1 | E1M2 ...> <folder with lib/> <seed> [seconds] [starts]. Somebody strolls through the level, he watches,
and then does it again from places that aren't quite the same. Beside it, what comes of just pressing the same buttons."""
import importlib.machinery, importlib.util, json, math, os, random, socket, struct, subprocess, shutil, sys, types
here = os.path.dirname(os.path.realpath(__file__)); level, folder, seed = sys.argv[1], os.path.realpath(sys.argv[2]), int(sys.argv[3]); long = float(sys.argv[4]) if len(sys.argv) > 4 else 20.0
starts = [tuple(map(float, v.split(","))) for v in (sys.argv[5] if len(sys.argv) > 5 else "0,0,0 24,3,0 -16,-5,8 10,7,-12").split()]
tag = f"walk-{level}-{seed}"; out = f"{folder}/{tag}"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out); os.environ["NABERIUS_KEPT"] = out; sys.path.insert(0, f"{here}/../tools"); import spirit
s = importlib.util.spec_from_loader("show", importlib.machinery.SourceFileLoader("show", f"{here}/../tools/nab-show")); show = importlib.util.module_from_spec(s); s.loader.exec_module(show)
shutil.copy(f"{here}/possess-worlds.py", f"{out}/worlds.py")
box = subprocess.Popen(["podman", "run", "--rm", "--name", tag, "--network", "none", "--cpus", "2", "-e", "STEP=1", "-e", "EMPTY=1", "-e", "LAG=" + os.environ.get("LAG", "3"), "--security-opt", "label=disable", "-v", f"{folder}:/w", "docker.io/library/python:3.12-slim", "python", f"/w/{tag}/worlds.py", "doom:" + level, f"/w/{tag}/s"], stdout=subprocess.PIPE, text=True)
if box.stdout.readline().strip() != "ready": sys.exit("the pretend game didn't start")
c = socket.socket(socket.AF_UNIX); os.chdir(out); c.connect("s"); f = c.makefile("rwb")
def tell(*w): f.write((" ".join(map(str, w)) + "\n").encode()); f.flush(); return json.loads(f.readline())
dice = random.Random(seed)
class Clock:                                # time as he knows it
    def __init__(self): self.t, self.due, self.each = 100.0, 100.0, lambda: None
    def monotonic(self): return self.t
    def sleep(self, d):
        end = self.t + d
        while self.due <= end: self.t = self.due; self.due += 1 / 35; self.truth = tell("tick"); self.each()
        self.t = end
    def __getattr__(self, n): return getattr(real, n)
import time as real; clock = Clock(); spirit.time = show.time = clock
class Hands(spirit.Hands):
    def open(self): pass
    def set(self, b, down): tell("set", b, int(down))
    def stick(self, which, x, y): tell("stick", which, x, y)
    def pull(self, t, v): tell("set", t, int(v > .3))
    def rest(self, seconds):
        clock.sleep(seconds + dice.choice((0, 0, .001, .002, .004)) + (.03 if dice.random() < .002 else 0)); return False
class Eyes(spirit.Eyes):
    def open(self): pass
    def grab(self): f.write(b"look\n"); f.flush(); n, w, h = struct.unpack("<III", f.read(12)); return f.read(n), w, w, h
hands, eyes = Hands(), Eyes()
class Repeat(show.Repeat):                  # what runs beside the presses in life happens in between here
    next = 0.0
    def compare(self): pass
class Fake(types.SimpleNamespace): pass
# somebody walks
events, looks, trail = [], [], []; tell("new"); clock.sleep(.5); t0 = clock.t; film = open(f"{out}/looks.raw", "wb"); state, due = (0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0), t0; events.append((0.0, *state))
where = lambda: (clock.t, *clock.truth["at"], clock.truth["angle"])
while clock.t - t0 < long:
    if clock.t >= due: small = show.Small(eyes.quick, eyes.look()); film.write(small.d); looks.append(small.t - t0); due += show.EVERY
    if clock.t - t0 > .4:
        b = tell("walk", seed); new = (b["A"] * 1, 0.0, 0.0, *b["left"], *b["right"])
        if new != state:
            events.append((clock.t - t0, *new)); tell("set", show.NAMES[0], b["A"]); tell("stick", "left", *b["left"]); tell("stick", "right", *b["right"]); state = new
    trail.append(where()); clock.sleep(1 / 35)
film.close(); trail = [(a - t0, *b) for a, *b in trail]; assert show.NAMES[0] == "A"
take = {"game": "test", "when": 0, "seconds": round(clock.t - t0, 2), "size": (small.w, small.h), "title": "a walk", "odd": [], "events": events, "looks": looks, "big": [], "varies": [], "read": True}; show.save(out, take)
way = sum(math.dist(a[1:3], b[1:3]) for a, b in zip(trail, trail[1:])); turn_of = lambda a, b: (a - b + 180) % 360 - 180; at = lambda t: trail[max(0, min(len(trail) - 1, round((t - trail[0][0]) * 35)))]
print(f"{level} {seed}: {way:.0f} units in {take['seconds']} s, {len(events)} changes")
KNOCK = float(os.environ.get("KNOCK", "0")); knocks = random.Random(seed + 1)
def knocked(each, begun):                   # now and then something pushes him aside and turns him a little
    due = [begun + 1.5 + knocks.random() * 2]
    def f():
        if KNOCK and clock.t >= due[0]: due[0] += 2 + knocks.random() * 2; tell("knock", knocks.choice((-1, 1)) * KNOCK * 3, knocks.choice((-1, 1)) * KNOCK)
        each()
    return f
def blind():
    begun, seen = clock.t, []; clock.each = knocked(lambda: seen.append((clock.t - begun, clock.t - begun, *where()[1:], "")), begun); last = events[0]
    for e in [*events[1:], (take["seconds"],) + (0,) * 7]:
        clock.sleep(max(0, e[0] - (clock.t - begun))); tell("set", "A", e[1]); tell("stick", "left", *e[4:6]); tell("stick", "right", *e[6:8])
    return seen
tried = None
def repeat():
    global tried
    r = Repeat(out, take, hands, eyes, None, front=lambda: "1"); tried or r.try_out(); tried = tried or (r.late, r.turns, r.least); r.know(*tried); clock.sleep(.3); seen, begun = [], clock.t; r.next = clock.t; note = ""
    def each():
        seen.append((clock.t - begun, r.tau, *where()[1:], f"fit {r.seen.fit if r.seen else 0:5.2f} off {r.off[0]:+.3f} view {r.error[0]:+.3f} lead {r.lead:+.2f}{' stuck' if r.seen and r.seen.stuck else ''}{' blind' if r.blind > show.LOST else ''}"))
        if clock.t >= r.next and r.past and len(r.past) > 1: r.next = clock.t + .06; r.seen = r.reading(r.blind > show.LOST)
    clock.each = knocked(each, begun)
    try: r.once()
    except show.Lost as e: note = f"LOST ({e}) at {r.tau:.1f}"
    return seen, note, r
def sum_up(seen):
    away = [math.dist(q[2:4], at(q[1])[1:3]) for q in seen]; path = [min(math.dist(q[2:4], p[1:3]) for p in trail) for q in seen]
    return f"ends {math.dist(seen[-1][2:4], trail[-1][1:3]):5.0f} away, beside the path {sum(path) / len(path):4.0f} on average and {max(path):4.0f} at most"
for k, (ahead, turn, side) in enumerate(starts):
    lines = []
    for how in ("same presses", "Naberius"):
        clock.each = lambda: None
        for b in ("left", "right"): tell("stick", b, 0, 0)
        tell("set", "A", 0); tell("new", ahead, turn, side); clock.sleep(.6 + dice.random() * .03)
        if how == "Naberius": seen, note, r = repeat()
        else: seen, note = blind(), ""
        lines.append(f"  {how:12} {sum_up(seen)} {note}")
    if k == 0: print("  turning:", r.turns[0] and {a: round(b, 2) for a, b in vars(r.turns[0]).items()}, "late", r.late, "least", r.least[0])
    print(f" start {ahead:+.0f} {turn:+.0f} degrees {side:+.0f}:\n" + "\n".join(lines), flush=True)
    if os.environ.get("V") == str(k):
        due = 0
        for _, tau, x, y, a, what in seen:
            if tau >= due: due = tau + .5; p = at(tau); print(f"   {tau:5.1f} {what} | really {turn_of(a, p[3]):+6.1f} degrees, {math.dist((x, y), p[1:3]):4.0f} away, {min(math.dist((x, y), q[1:3]) for q in trail):4.0f} from the path")
c.close(); box.terminate()
