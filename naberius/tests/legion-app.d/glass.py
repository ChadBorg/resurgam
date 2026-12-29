"""The Go's window for a screen that isn't its own, without a window: what legion-glass does, for world.py. Tells what came in FOLDER/glass, does what stands in FOLDER/do."""
import importlib.util, json, os, struct, sys, threading, time

FOLDER, RIG = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location("rig", RIG); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
json.loads(sys.stdin.readline())
g = R.Glass(); print(json.dumps({"port": g.port, "can": {"codecs": ["h264"], "w": 1920, "h": 1200, "fps": 60}}), flush=True)
o = json.loads(sys.stdin.readline())
if o.get("over"):
    sys.exit(0)
g.id, g.key, said, slow, done, LOCK = o["id"], bytes.fromhex(o["key"]), [], [0], 0, threading.Lock()


def tell(**more):
    with LOCK:
        with open(FOLDER + "/glass.new", "w") as f:
            json.dump({**g.result(), "shape": g.shape, "words": g.words, "said": said, **more}, f)
        os.replace(FOLDER + "/glass.new", FOLDER + "/glass")


def follow():
    for line in sys.stdin:
        said.append(json.loads(line))
        if "over" in said[-1]:
            tell(over=said[-1]["over"]); os._exit(0)
        tell()


threading.Thread(target=follow, daemon=True).start()
try:
    g.let_in(60)
    while True:
        g.look(.2, slow[0]); tell(sounds=getattr(g, "sounds", 0))
        orders = open(FOLDER + "/do").read().splitlines() if os.path.exists(FOLDER + "/do") else []
        for line in orders[done:]:
            w = json.loads(line)
            if "slow" in w:
                slow[0] = w["slow"]
            if "behind" in w:
                g.behind = w["behind"]
            if "kind" in w:
                g.say(w["kind"], bytes.fromhex(w["hex"]))
        done = len(orders)
except (OSError, ValueError) as e:
    time.sleep(.5); tell(broke=type(e).__name__)
