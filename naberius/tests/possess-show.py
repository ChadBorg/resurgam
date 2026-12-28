#!/usr/bin/python3 -I
"""Shows him a walk once and lets him repeat it from a slightly different spot, without any mind:
possess-show.py <world> <folder> <pressed.json> [seconds]. Compares with just pressing the same buttons again."""
import importlib.machinery, importlib.util, json, math, os, runpy, sys, threading, time
here = os.path.dirname(os.path.realpath(__file__)); world, folder, script = sys.argv[1:4]; longest = float(sys.argv[4]) if len(sys.argv) > 4 else 20; sys.argv = [sys.argv[0], world, "1", folder, "x"]
os.environ["TAG"] = os.environ.get("TAG", "") + "-repeat"
g = runpy.run_path(f"{here}/possess.py", run_name="steps"); tell, out = g["tell"], g["out"]
s = importlib.util.spec_from_loader("show", importlib.machinery.SourceFileLoader("show", f"{here}/../tools/nab-show")); show = importlib.util.module_from_spec(s); s.loader.exec_module(show)
hands, eyes = g["Hands"](), g["Eyes"]()
# the recorded presses, without the pauses for thinking
raw, moves, t = json.load(open(script)), [], 0.0; before = raw[0][0]; held, sticks = set(), {"left": (0, 0), "right": (0, 0)}
for at, kind, *w in raw:
    gap = at - before; before = at; t += gap if held or any(map(any, sticks.values())) else min(gap, .35)
    if t > longest: break
    if kind == "set": (held.add if w[1] else held.discard)(w[0])
    else: sticks[w[0]] = (w[1], w[2])
    moves.append((t, kind, *w))
state = [0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
def play(note=False):
    t0 = time.monotonic()
    for at, kind, *w in [*moves, (t + .1, "stick", "left", 0, 0), (t + .1, "stick", "right", 0, 0)]:
        time.sleep(max(0, t0 + at - time.monotonic())); getattr(hands, kind)(*w)
        if kind == "stick": i = 3 if w[0] == "left" else 5; state[i], state[i + 1] = w[1], w[2]
        elif w[0] in show.NAMES: b = 1 << show.NAMES.index(w[0]); state[0] = state[0] | b if w[1] else state[0] & ~b
        else: state[1 if w[0] == "LT" else 2] = float(w[1])
class Watcher(show.Watcher):
    def read(self): time.sleep(.004); return tuple(state)
trail = []                                  # where he really was, and which way he looked: (time, x, y, angle)
def trace(stop, now):
    while not stop.wait(.03): r = tell("truth"); trail.append((now(), *r["at"], r["angle"]))
def traced(now, run):
    trail.clear(); stop = threading.Event(); h = threading.Thread(target=trace, args=(stop, now)); h.start()
    try: return run()
    finally: stop.set(); h.join()
tell("new", 0, 0); time.sleep(.5); w = Watcher(hands, eyes, f"{out}/take"); th = threading.Thread(target=w.watch); th.start(); time.sleep(1); traced(time.monotonic, play); shown = list(trail); time.sleep(.6); goal = tell("truth"); w.end.set(); th.join(); looks0 = w.looks[0]; take = w.keep("test")
zero = w.looks[0] - take["looks"][0]; shown = [(a - zero, *b) for a, *b in shown]        # in the time of the run
print(f"shown: {take['seconds']} s, {len(take['events'])} changes, {len(take['looks'])} pictures, {os.path.getsize(out + '/take/looks.raw') // 1024} KB, ends at {goal['at']} facing {goal['angle']}")
take["varies"] = []; turn_of = lambda a, b: (a - b + 180) % 360 - 180; far = lambda a: (math.dist(a["at"], goal["at"]), abs(turn_of(a["angle"], goal["angle"])))
starts = [tuple(map(float, v.split(","))) for v in os.environ.get("STARTS", "0,0 25,3 -20,-5 30,7").split()]
for f, turn in starts:
    tell("new", f, turn); time.sleep(.6); play(); time.sleep(.5); a = far(tell("truth"))
    tell("new", f, turn); time.sleep(.6); r = show.Repeat(f"{out}/take", take, hands, eyes, g["Clock"](), front=lambda: "1"); note = "";
    r.try_out(); time.sleep(.3)
    if f == starts[0][0]: print("he learned: late", r.late, "turning", r.turns[0] and vars(r.turns[0]))
    now = lambda: (round(r.tau, 2), round(r.seen.fit, 2) if r.seen else 0, round(r.off[0], 3), round(r.error[0], 3), round(r.lead, 2)); t0 = time.monotonic()
    try: traced(now, r.once)
    except show.Lost as e: note = f"LOST ({e}) at {r.tau:.1f} s"
    took = time.monotonic() - t0; time.sleep(.5); b = far(tell("truth")); line, due = [], 0
    for (tau, fit, off, error, lead), x, y, angle in list(trail):
        s0 = min(shown, key=lambda q: abs(q[0] - tau))
        if tau >= due: due = tau + .5; line.append(f"{tau:5.1f}  fit {fit:5.2f}  off {off:+.3f}  view {error:+.3f}  lead {lead:+.2f} | really {turn_of(angle, s0[3]):+6.1f} degrees, {math.dist((x, y), s0[1:3]):4.0f} units away")
    print(f"start {f:+.0f} units, {turn:+.0f} degrees: same presses end {a[0]:.0f} units and {a[1]:.0f} degrees off, he ends {b[0]:.0f} and {b[1]:.0f} off after {took:.0f} s {note}", flush=True)
    if "V" in os.environ: print("\n".join(line), flush=True)
g["s"].close(); g["box"].terminate()
