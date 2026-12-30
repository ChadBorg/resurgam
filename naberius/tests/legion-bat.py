"""There is only one Naberius, as the owner sees it on the Go's desktop: he leaves when he's called elsewhere, comes when he's needed here, and is never nowhere.
The whole Naberius of the desktop without a screen, and a pretend nab-legion. Usage: legion-bat.py <naberius> [folder for pictures]. In a container only: he'd listen to a controller."""
import json, os, shutil, stat, subprocess, sys, tempfile, time
bat, bad = os.path.abspath(sys.argv[1]), 0; keep_ = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else None
real = os.path.join(os.path.dirname(os.path.realpath(__file__)), "../tools"); tmp = tempfile.mkdtemp(prefix="legion-bat-"); legion = f"{tmp}/home/.local/state/naberius/legion"
FAKE = '''#!%s -I
import json, os, sys
with open(os.environ["PRETEND"] + "/calls", "a") as f: f.write(json.dumps(sys.argv[1:]) + "\\n")
if sys.argv[1] == "news": print('{"open": 0, "news": []}')
''' % sys.executable
def put(path, text, run=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + ".new", "w") as f: f.write(text)
    os.replace(path + ".new", path)
    if run: os.chmod(path, stat.S_IRWXU)
put(f"{tmp}/tools/nab-legion", FAKE, True); put(f"{tmp}/home/.local/bin/claude", "#!/bin/sh\nexec /usr/bin/sleep 60\n", True); put(f"{tmp}/home/.local/share/naberius/voice/small.en.bin", "x"); put(f"{tmp}/nothing/bash", "#!/bin/sh\nexit 0\n", True); put(f"{tmp}/calls", "")
for f in ("nab", "nab-cool", "naberius-game.md", "naberius.md", "naberius-legion.md"): shutil.copy(f"{real}/{f}", f"{tmp}/tools/{f}")
os.makedirs(f"{tmp}/bin"); shutil.copy(bat, f"{tmp}/bin/naberius"); os.makedirs(f"{tmp}/run", 0o700); os.makedirs(f"{tmp}/pictures"); os.makedirs(legion); put(f"{legion}/settings.json", "{}")
put(f"{tmp}/screen.json", json.dumps({"synchronousWindowSystemEvents": False, "windowFrameMargins": False, "screens": [{"name": "Pretend", "x": 0, "y": 0, "width": 1280, "height": 800, "logicalDpi": 96, "logicalBaseDpi": 96, "dpr": 1}]}))
bus = subprocess.Popen(["dbus-daemon", "--session", "--nofork", "--print-address", f"--address=unix:path={tmp}/bus"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); at = bus.stdout.readline().strip().split(",")[0]
env = {"HOME": f"{tmp}/home", "PATH": f"{tmp}/nothing", "XDG_RUNTIME_DIR": f"{tmp}/run", "DBUS_SESSION_BUS_ADDRESS": at, "DBUS_SYSTEM_BUS_ADDRESS": at, "NABERIUS_RUN": f"{tmp}/run", "NABERIUS_ARMS": "none", "NABERIUS_PLAYING": "", "PRETEND": tmp, "LANG": "C.UTF-8", "NABERIUS_PICTURES": f"{tmp}/pictures",
       "QT_QPA_PLATFORM": f"offscreen:configfile={tmp}/screen.json", "QT_QUICK_BACKEND": "software", "QT_LOGGING_RULES": "qt.qpa.*=false", "QT_FORCE_STDERR_LOGGING": "1", **{k: v for k, v in os.environ.items() if k in ("LD_LIBRARY_PATH", "QML_IMPORT_PATH", "DISPLAY", "XAUTHORITY", "LIBGL_ALWAYS_SOFTWARE")}}
if env.get("DISPLAY"): env["QT_QPA_PLATFORM"] = "xcb"; del env["QT_QUICK_BACKEND"]       # with a pretend X server one sees him, too
def wrong(*what):
    global bad; bad = 1; print("WRONG:", *what, flush=True)
def want(name, ok):
    if not ok: wrong(name)
    elif "-v" in sys.argv: print("ok   ", name, flush=True)
def until(what, seconds):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if what(): return True
        time.sleep(.05)
    return False
def here():
    """Whether he's on the screen: his picture is taken twice a second as long as he is."""
    return any(e.name.endswith(" Naberius.png") and time.time() - e.stat().st_mtime < 1.3 for e in os.scandir(f"{tmp}/pictures"))
def talks(): return any(not e.name.endswith(" Naberius.png") and time.time() - e.stat().st_mtime < 1.3 for e in os.scandir(f"{tmp}/pictures"))
def calls(): return [json.loads(l) for l in open(f"{tmp}/calls").read().split("\n")[:-1]]          # read in one go, and what stands behind the last end of a line is still being written
def told(at, *tears): put(f"{legion}/one.json", json.dumps({"at": at, "tears": [{"id": f"{time.time_ns()}", "from": a, "to": b, "ms": round(time.time() * 1000 + 350)} for a, b in tears]}))
def bus_call(method, *a): return subprocess.run(["gdbus", "call", "--session", "--dest", "org.resurgam.Naberius", "--object-path", "/Naberius", "--method", f"org.resurgam.Naberius.{method}", *a], env=dict(env, PATH=os.environ["PATH"]), capture_output=True, text=True)
line = None
def service(on):
    """The other end of the pipe that nab-legion's service holds."""
    global line
    if on and line is None:
        if not os.path.exists(f"{legion}/poke"): os.mkfifo(f"{legion}/poke")
        line = os.open(f"{legion}/poke", os.O_RDWR | os.O_NONBLOCK)
    elif not on and line is not None: os.close(line); line = None
def begin(**more):
    him = subprocess.Popen([f"{tmp}/bin/naberius", "--screen", "Pretend"], env={**env, **more}, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True); want("he started, and he's here", until(here, 15)); return him
def end(him):
    him.terminate(); err = him.communicate(timeout=10)[1]
    for l in err.splitlines():
        if (".qml" in l or l.startswith("qml:")) and "layershell" not in l: wrong("QML:", l)
him = None
try:
    # ---- he goes, and he's never nowhere
    service(True); told(""); him = begin(NABERIUS_PATIENCE="900"); time.sleep(2); want("nobody has him: he stays", here())
    told("thor"); t = time.monotonic(); want("he's called on the Thor: he leaves", until(lambda: not here(), 9)); want("through the door, not at once", time.monotonic() - t > 2.5)
    time.sleep(6); want("and stays away", not here()); told(""); want("nobody has him any more: he's back", until(here, 3))
    time.sleep(4); told("box"); want("away again, on the PC", until(lambda: not here(), 14)); service(False); want("the service is gone without a word: he's here", until(here, 8)); time.sleep(6); want("and stays, whatever the file says", here())
    service(True); told("window"); want("into Legion's window on this Go", until(lambda: not here(), 14)); os.unlink(f"{legion}/one.json"); want("the file is gone: he's here", until(here, 8)); time.sleep(4)
    # ---- called here while he's there
    told("thor"); want("away", until(lambda: not here(), 14)); put(f"{tmp}/calls", ""); bus_call("call"); want("called here: here at once", until(here, 1.6)); want("and the others hear it", until(lambda: ["he", "here"] in calls(), 3)); want("he listens or says why not", until(talks, 3))
    told("thor"); time.sleep(1); want("the PC hasn't heard it yet: he doesn't run off", here()); told("go"); time.sleep(5); want("he's here", here())
    # ---- something is carried
    end(him); put(f"{tmp}/calls", ""); told(""); him = begin(NABERIUS_PATIENCE="900"); time.sleep(1.5)
    told("", ("go", "thor")); want("something goes to the Thor: he takes it through the door", until(lambda: not here(), 6)); want("and comes back", until(here, 5)); time.sleep(4)
    told("thor"); want("away", until(lambda: not here(), 14)); told("thor", ("box", "thor")); time.sleep(2); want("a tear between two others isn't ours", not here())
    told("thor", ("thor", "go")); want("something comes from the Thor: he comes out with it", until(here, 2)); want("and says so", until(talks, 6)); want("then he's off again", until(lambda: not here(), 25)); want("nobody took him from the Thor for that", ["he", "here"] not in calls())
    put(f"{legion}/one.json", json.dumps({"at": "thor", "tears": [{"id": "old", "from": "thor", "to": "go", "ms": time.time() * 1000 - 5000}]})); time.sleep(2); want("an old tear isn't shown", not here()); end(him)
    # ---- while a game runs nothing of it is to be seen
    told(""); him = begin(NABERIUS_PATIENCE="900", NABERIUS_PLAYING="Some Game"); told("thor"); time.sleep(8); want("a game runs: he doesn't open a door", here()); told("thor", ("go", "thor")); time.sleep(4); want("nor for a file", here()); end(him)
    # ---- nobody needs him here: the others may have him
    put(f"{tmp}/calls", ""); told("go"); him = begin(NABERIUS_PATIENCE="3"); want("he goes to sleep, and lets go", until(lambda: ["he"] in calls(), 25)); told(""); want("they drag him off, as always", until(lambda: not here(), 25)); time.sleep(6); want("and he stays away", not here()); told("", ("thor", "go")); want("something comes for the Go: he brings it", until(here, 2)); end(him); him = None
finally:
    if him and him.poll() is None: end(him)
    bus.kill(); bus.wait()
    if keep_: shutil.copytree(f"{tmp}/pictures", keep_, dirs_exist_ok=True)
    shutil.rmtree(tmp, ignore_errors=True)
if not bad: print("Legion: he comes and goes on the desktop, and is never nowhere.")
sys.exit(bad)
