#!/usr/bin/python3 -I
"""Show him once, all of it, with the real Claude: somebody goes into a crypt, wins a fight, comes back and rests at the inn, and
Naberius does it again as often as told. Each time the monster is another one and loading takes another while.
possess-grind.py <folder with lib/> <seed> <what you say, such as three times>"""
import importlib.machinery, importlib.util, json, os, runpy, sys, threading, time
here = os.path.dirname(os.path.realpath(__file__)); folder, seed, said = sys.argv[1:4]; sys.argv = [sys.argv[0], "grind:" + seed, "1", folder, "x"]
g = runpy.run_path(f"{here}/possess.py", run_name="steps"); tell, out = g["tell"], g["out"]
s = importlib.util.spec_from_loader("show", importlib.machinery.SourceFileLoader("show", f"{here}/../tools/nab-show")); show = importlib.util.module_from_spec(s); s.loader.exec_module(show)
hands, eyes = g["Hands"](), g["Eyes"](); state = [0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]; begun = time.monotonic(); note = lambda *w: print(f"{time.monotonic() - begun:6.1f}", *w, flush=True)
class Watcher(show.Watcher):
    def read(self): time.sleep(.004); return tuple(state)
def press(b): bit = 1 << show.NAMES.index(b); state[0] |= bit; hands.set(b, True); time.sleep(.09); state[0] &= ~bit; hands.set(b, False); time.sleep(.35)
def pick(n):
    while (c := tell("truth")["cursor"]) != n: press("DOWN" if c < n else "UP")
    press("A")
w = Watcher(hands, eyes, f"{out}/take"); th = threading.Thread(target=w.watch); th.start(); time.sleep(1); pick(0)
while (t := tell("truth"))["runs"] < 1 or t["where"] != "town":          # this is how a person plays it
    if t["where"] == "load": time.sleep(.1)
    elif t["text"]: press("A")
    elif t["menu"] == "main": pick(1)
    elif t["hp"] < 45: pick(2)
    else: pick(0 if t["weak"] == "fire" else 1)
time.sleep(.6); pick(1); time.sleep(.8); press("A"); press("UP"); time.sleep(.8); w.end.set(); th.join(); take = w.keep("Oakmoor (a small unknown game)"); t = tell("truth"); note("shown:", take["seconds"], "s,", len(take["events"]), "changes, now", t["gold"], "gold,", t["runs"], "run")
note("understood:", json.dumps(show.understand(f"{out}/take", take) or {k: take[k] for k in ("title", "what", "gain", "closed", "varies", "careful")}, ensure_ascii=False))
show.tell = lambda **k: note("he says:", k)
class Clock(show.Time):
    def __init__(self): super().__init__(1)
    def stop(self): pass
    def go(self): pass
with open(f"{out}/log.jsonl", "w") as log: r = show.Repeat(f"{out}/take", take, hands, eyes, Clock(), front=lambda: "1", log=log); end = r.run(said, show.how_often(said))
note("END:", end); t = tell("truth"); note("TRUTH:", {k: t[k] for k in ("gold", "runs", "rests", "hp", "done")}, "helped", r.helped, "times"); g["s"].close(); g["box"].terminate()
