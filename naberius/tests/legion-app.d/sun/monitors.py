#!/usr/bin/python3 -I
"""What Windows says on the real PC: the monitors, where the pointer is, and what holds it. /tmp/monitors changes the answer: "old", "held", "stuck", "game", "film": something fills the screen that isn't a game."""
import json, os, re, subprocess
at = "/tmp/monitors"; how = open(at).read().strip() if os.path.exists(at) else ""
if how == "old":
    raise SystemExit(1)
said = lambda *what: subprocess.run(what, env={**os.environ, "DISPLAY": ":7"}, capture_output=True, text=True).stdout
all_ = [[int(x), int(y), int(x) + int(w), int(y) + int(h), 2 - int(n)] for w, h, x, y, n in re.findall(r"(\d+)/\d+x(\d+)/\d+\+(\d+)\+(\d+)  DUMMY(\d)", said("xrandr", "--listmonitors"))][::-1]         # not in Apollo's order: nobody promises that. DUMMY0 is DISPLAY2
x, y = map(int, re.match(r"x:(\d+) y:(\d+)", said("xdotool", "getmouselocation")).groups())
print(json.dumps([all_, [5, 5] if how == "stuck" else [x, y], all_[-1][:4] if how == "held" else [0, 0, 9999, 9999], how in ("game", "film"), how == "game"]))
