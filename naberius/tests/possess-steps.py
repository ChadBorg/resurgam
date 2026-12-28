#!/usr/bin/python3 -I
"""Tries the moves that follow what they see, without any mind: possess-steps.py <world> <folder>. Prints how each went and what a full look costs."""
import json, math, os, runpy, sys, time
here = os.path.dirname(os.path.realpath(__file__)); world, folder = sys.argv[1:3]; sys.argv = [sys.argv[0], world, "1", folder, "x"]; os.environ["TAG"] = os.environ.get("TAG", "") + "-steps"
g = runpy.run_path(f"{here}/possess.py", run_name="steps"); p, tell = g["p"], g["tell"]
hands, eyes = g["Hands"](), g["Eyes"](); body = p.Body(eyes, hands); good = tries = 0
trace = []; seek = eyes.quick.seek
def watched(piece, size, now, w, h, at, reach):
    r = seek(piece, size, now, w, h, at, reach); trace.append((round(time.monotonic() - t0, 2), [round(v) for v in at], r[1:], round(r[0], 2))); return r
eyes.quick.seek = watched
if world == "desk":                             # for a miss: every push, where the cursor really was, and what he saw move
    see, push = eyes.quick.changes, hands.stick
    def changes(*a): r = see(*a); trace.append(("sees", [c[:3] for c in r[:3]])); return r
    def stick(which, x, y): trace.append(("push", round(x, 2), round(y, 2), [round(v * .375) for v in tell("truth")["at"]])); push(which, x, y)
    eyes.quick.changes, hands.stick = changes, stick
t0 = time.monotonic(); [eyes.look() for _ in range(20)]; print(f"a look takes {(time.monotonic() - t0) * 50:.0f} ms")
if world == "desk":
    for x, y in [(.2, .7), (.72, .3), (.85, .52), (.44, .32), (.1, .1), (.71, .56)]:
        t0 = time.monotonic(); trace.clear(); a = tell("truth")["at"]; r = body.follow("left", (a[0] / 1280 + .004, a[1] / 720 + .005), (x, y), 5); time.sleep(.2); b = tell("truth")["at"]
        ok = abs(b[0] - x * 1280) < 22 and abs(b[1] - y * 720) < 16; good += ok; tries += 1
        print(f"bring to {x * 1280:.0f} {y * 720:.0f}: {r}, {time.monotonic() - t0:.1f} s, now {b} {'ok' if ok else 'BAD'} speed {[round(v, 2) for v in body.speed['left']]}")
        if not ok: print("   ", *trace[:60], sep="\n    ")
else:
  for x, y in [(.2, .42), (.8, .42), (.35, .45), (.65, .4), (.12, .42), (.9, .45)]:
    t0 = time.monotonic(); trace.clear(); a = tell("truth")["angle"]; r = body.follow("turn", (x, y), (.5, .5), 3.5); time.sleep(.15); turned = (a - tell("truth")["angle"] + 180) % 360 - 180
    want = math.degrees(math.atan((x - .5) * 2 * 4 / 3)); ok = abs(turned - want) < 5; good += ok; tries += 1       # Doom's 90 degrees are meant for a 4:3 screen
    print(f"turn_to {x}: {r}, {time.monotonic() - t0:.1f} s, turned {turned:.1f} of {want:.1f} {'ok' if ok else 'BAD'} speed {[round(v, 2) for v in body.speed['turn']]} least {[round(v, 2) for v in body.least['turn']]}")
    if not ok: print("   ", trace[:14])
print(f"{good}/{tries}")
tell("stop"); time.sleep(.3)                    # a picture that stands still, such as while a game loads, must not hold him up
for m in ({"walk_to": [.6, .45], "ms": 1500}, {"turn_to": [.7, .45]}, {"bring": [.5, .5], "to": [.7, .3], "stick": "left"}, {"stick": "left", "to": [0, 1], "ms": 1500, "until": "blocked"}, {"wait": 1000, "until": "change"}):
    t0 = time.monotonic(); r = body.do(p.moves({"do": [m]})[0]); took = time.monotonic() - t0; print(f"standing still, {next(iter(m))}: {r}, {took:.1f} s", "ok" if took < 6 else "BAD")
g["s"].close(); g["box"].terminate()
