"""The real legion.py with a pretend Go that shows a film, for page.js. One command a line on standard input, one answer a line."""
import json, os, sys
sys.path.insert(0, "/n/tests"); sys.argv[1:] = ["none"]
from legion_rig import *
import contextlib, secrets, signal
import sight_rig as R
GO = f"{top}/eye"; shape, pressed = f"{top}/shape", f"{top}/pressed"; put(shape, "{}")
place, game = f"{top}/place", []; R.ways(top, place); os.environ.update(NABERIUS_RIG_PLACE=place, NABERIUS_CHANGER=f"{top}/ways/changer", PATH=f"{top}/ways:{os.environ['PATH']}"); L.running_game = lambda: "".join(game)
# 20 pictures a second: this browser has no graphics chip, and on a busy computer more than it can draw piles up in it until nothing moves any more
put(GO, f"#!/bin/sh\nNABERIUS_RIG_FPS=20 NABERIUS_RIG=/film NABERIUS_RIG_LOG={pressed} NABERIUS_RIG_SHAPE=\"$(cat {shape})\" exec python3 -I /n/tests/sight_rig.py eye\n"); os.chmod(GO, 0o700); os.environ["NABERIUS_EYE"] = GO
w = World("page", "go"); me = w.boxed(); id_ = ""; out = os.fdopen(os.dup(1), "w"); sys.stdout = sys.stderr
until(lambda: w.box.sights.able.get("go"))
def eyes(what):
    for p in filter(str.isdigit, os.listdir("/proc")):
        with contextlib.suppress(OSError):
            if b"sight_rig.py\0eye" in open(f"/proc/{p}/cmdline", "rb").read():
                os.kill(int(p), what)


for line in sys.stdin:
    what, _, more = line.strip().partition(" "); r = None
    if what == "ask":
        put(shape, more or "{}"); id_ = secrets.token_hex(16); r = {"page": me.ask("POST", "/sight", {"id": id_, "see": "go"})["page"], "port": w.port}
    elif what == "state":
        r = me.ask("GET", f"/sight/{id_}")
    elif what == "pressed":
        with contextlib.suppress(OSError):  # taken away as a whole: what is written in this very moment stands in the next one
            os.replace(pressed, pressed + ".got")
            time.sleep(.02)
        r = (get(pressed + ".got") or b"").decode().split("\n")[:-1]; put(pressed + ".got", "")
    elif what == "ways":                    # what happens when the Go changes between Game Mode and the desktop, as sight_rig.ways() has it
        r = R.ways(top, place, **json.loads(more or "{}"))
    elif what == "place":
        put(place, more or "{}")
    elif what == "game":
        game[:] = [more] if more else []
    elif what == "cut":
        eyes(signal.SIGKILL)
    elif what == "hold":                    # the line gets thin for so long
        eyes(signal.SIGSTOP); time.sleep(float(more)); eyes(signal.SIGCONT)
    elif what == "close":
        at = f"{w.at}/go/state/settings.json"; L.keep(at, {**L.read(at, {}), "sight": False} if more != "again" else {k: v for k, v in L.read(at, {}).items() if k != "sight"}); w.heads["go"].poke()
    print(json.dumps(r), file=out, flush=True)
w.close()
