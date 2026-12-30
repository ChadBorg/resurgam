"""Tries the mother box helper with pretend networks: at home, away, asleep and far away."""
import importlib.machinery, importlib.util, json, os, shutil, socket, stat, subprocess, sys, tempfile, time
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../tools/nab-box")
loader = importlib.machinery.SourceFileLoader("box", path); box = importlib.util.module_from_spec(importlib.util.spec_from_loader("box", loader)); loader.exec_module(box)
server = socket.create_server(("127.0.0.1", 0)); port = server.getsockname()[1]; bad = 0
def link(peers):
    f = tempfile.NamedTemporaryFile("w", suffix=".sh", delete=False); f.write("#!/bin/sh\ncat <<'X'\n" + json.dumps({"Peer": {str(i): p for i, p in enumerate(peers)}}) + "\nX\n"); f.close(); os.chmod(f.name, stat.S_IRWXU); box.TAILSCALE = f.name
def want(name, got, right):
    global bad; ok = got == right; bad += not ok; print("ok   " if ok else "WRONG", name, "" if ok else got)
pc = lambda *at: {"name": "Some-PC", "port": port, "mac": b"123456", "at": list(at)}
peer = lambda **k: {"HostName": "some-pc", "OS": "windows", "Online": True, "TailscaleIPs": ["127.0.0.1", "fd7a::1"], **k}
dead = "192.0.2.55"
link([peer()]); want("at home, the near way wins", box.find(pc("127.0.0.1")), ("home", None))
want("away", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(Online=False)]); want("away, PC asleep", box.find(pc(dead)), (None, None))
link([peer(HostName="renamed", DNSName="other.x.ts.net.")]); want("another name, the only Windows PC", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(HostName="a"), peer(HostName="b")]); want("two unknown Windows PCs: no guessing", box.find(pc(dead)), (None, None))
link([peer(HostName="a"), peer(DNSName="some-pc.x.ts.net.")]); want("two PCs, the right name wins", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(HostName="thor", OS="android")]); want("only the Thor is there", box.find(pc(dead)), (None, None))
box.TAILSCALE = "/nowhere"; want("no Tailscale", box.find(pc(dead)), (None, None))
want("not my network", box.home(pc(dead)), False)
link([peer()]); real, box.home, tries = box.answers, lambda b: True, []
box.answers = lambda at, port, patience: tries.append(patience) or (at == "127.0.0.1" or patience >= 2)
want("a hiccup at home stays home", box.find(pc(dead)), ("home", None))
box.answers = lambda at, port, patience: at.endswith(".local") and time.sleep(9)       # looking up the name of a PC that is off
for at_home in (True, False):
    box.home = lambda b: at_home; begun = time.monotonic(); got = box.find(pc(dead, "Some-PC.local"))
    want(f"no long wait for its name, {'at home' if at_home else 'away'}", (got, time.monotonic() - begun < 3.5), ((None, None), True))
# Away: how long the way is, asked in the same steps as the Thor does (Road.java), and whether the line costs data. One slow answer alone says nothing
def way(*ms, costs="4"):
    left = list(ms); gaps = []; asked = []
    def knock(at, port, patience): asked.append((at, port)); time.sleep((left[0] if left[0] else 0) / 1000); return left.pop(0) is not None
    box.answers = knock; box.sleep = gaps.append; box.metered = lambda: costs in ("1", "3"); got = box.road("127.0.0.1", 7); return got, len(asked), set(gaps)
want("a short way", way(3), ("", 1, set())); want("it dozed, or hasn't found the short way yet", way(80, 60, 4), ("", 3, {.2})); want("a long way", way(*[31] * 5), (box.FAR, 5, {.2}))
want("nobody opens: not known, so nothing special", way(None), ("", 1, set())); want("a line that costs data: not even asked", way(3, costs="1"), (box.COSTS, 0, set())); want("one that probably does", way(3, costs="3"), (box.COSTS, 0, set()))
box.answers = real; box.sleep = time.sleep; java = open(os.path.join(here, "../legion/app/java/org/resurgam/legion/Road.java")).read()
want("the same steps as the Thor", all(w in java for w in (f"LONG = {box.LONG}, KNOCKS = {box.KNOCKS}, APART = {int(box.APART * 1000)};", f'COSTS = "{box.COSTS}", FAR = "{box.FAR}"')), True)
box.check()

# The whole way with pretend programs, on this machine only: the PC is a port here that nobody listens on until it is awake.
T = tempfile.mkdtemp(); os.mkdir(T + "/run"); shut = socket.socket(); shut.bind(("127.0.0.1", 0)); port = shut.getsockname()[1]
with open(T + "/conf", "w") as f: f.write(f"1\\hostname=127.0.0.1\n1\\localaddress=127.0.0.1\n1\\localport={port}\n1\\srvcert=BEGIN CERTIFICATE\n")
for name, does in {"gdbus": f'[ -e {T}/alone ] && exit 1; echo "${{@: -1}}" >> {T}/said', "notify-send": f'echo "note: ${{@: -1}}" >> {T}/said', "pgrep": f"cat {T}/runs 2>/dev/null", "steam": f'echo "steam $*" >> {T}/did',
                   "flatpak": f'case "$1" in info) [ ! -e {T}/gone ] ;; *) echo "$*" >> {T}/did; [ ! -e {T}/gone ] ;; esac'}.items():
    with open(f"{T}/{name}", "w") as f: f.write("#!/bin/bash\n" + does + "\n")
    os.chmod(f"{T}/{name}", 0o755)
env = {**{k: v for k, v in os.environ.items() if not k.startswith(("GAMESCOPE", "XDG_", "DISPLAY", "WAYLAND"))}, "PATH": T + ":/usr/bin:/bin", "HOME": T, "XDG_RUNTIME_DIR": T + "/run", "NABERIUS_MOONLIGHT": T + "/conf", "NABERIUS_TAILSCALE": "/nowhere", "NABERIUS_BOX_WAIT": "30", "NABERIUS_RUN": "/nowhere"}
start = lambda *a, path=path, **more: subprocess.Popen([sys.executable, "-I", "-c", """import importlib.machinery, importlib.util, sys
l = importlib.machinery.SourceFileLoader("box", sys.argv[1]); box = importlib.util.module_from_spec(importlib.util.spec_from_loader("box", l)); l.exec_module(box)
box.home = lambda b: True; box.SILENT = 1; sys.argv = sys.argv[1:]; sys.exit(box.main())""", path, *a], env={**env, **more}, stdout=subprocess.PIPE, text=True)
def ask(*a): p = start(*a); return p.communicate(timeout=20)[0].strip()
def told(name):
    try:
        with open(f"{T}/{name}") as f: got = f.read().strip()
        os.remove(f"{T}/{name}"); return got
    except OSError: return ""
def runs(what):
    with open(T + "/runs", "w") as f: f.write(what)
for what, word in (("", "asleep"), ("7 moonlight stream Some-PC Desktop\n", "here"), ("7 moonlight\n", "open"), ("7 /app/bin/moonlight list Some-PC\n", "asleep"), ("7 moonlight\n8 moonlight stream Some-PC Desktop\n", "here")):
    runs(what); want("status: " + (what.strip() or "nothing runs"), (ask("status"), ask("held")), (word, "" if word == "asleep" else word))
runs(""); first = start(); time.sleep(1)
want("asleep: he says so at once", told("said"), "The mother box is asleep. I'm waking it up. That can take a minute.")
want("somebody waits for it", (ask("status"), ask("held")), ("waking", "waking"))
ask(); want("asked again, nothing starts twice", told("said"), "I'm still waking the mother box up. One moment.")
ask("leave"); want("changed your mind", (first.wait(5) != 0, ask("status"), told("did")), (True, "asleep", ""))
open(T + "/run/naberius-box-told", "w").close(); first = start(); time.sleep(1); want("Naberius said it already", (told("said"), ask("status")), ("", "waking")); ask("leave"); first.wait(5); os.remove(T + "/run/naberius-box-told")
first = start("play", "Some", "Game"); time.sleep(.6); shut.listen(); want("it wakes up", (first.wait(10), told("did")), (0, "run --command=moonlight com.moonlight_stream.Moonlight stream 127.0.0.1 Some Game"))
# Away from home the PC is asked for less, and for less still when the way is long. At home his own settings count
def away(ms, costs=False):
    p = subprocess.Popen([sys.executable, "-I", "-c", """import importlib.machinery, importlib.util, sys, time
l = importlib.machinery.SourceFileLoader("box", sys.argv[1]); box = importlib.util.module_from_spec(importlib.util.spec_from_loader("box", l)); l.exec_module(box)
box.find = lambda b: ("away", "100.64.0.9"); box.SILENT = 1; ms, costs = float(sys.argv[2]), sys.argv[3] == "1"; box.answers = lambda at, port, patience: time.sleep(ms / 1000) or True; box.metered = lambda: costs; sys.argv = ["nab-box"]; sys.exit(box.main())""", path, str(ms), str(int(costs))], env=env)
    p.wait(20); return told("did").partition("Desktop ")[2], told("said")
told("said"); want("away, a good way", away(2), ("--resolution 1920x1200 --fps 60 --bitrate 15000", ""))
want("away, a long way", away(40), ("--resolution 1920x1200 --fps 60 --bitrate 8900", "The way home is long, so the picture is a little plainer."))
want("away, on a hotspot that costs", away(2, True), ("--resolution 1920x1200 --fps 60 --bitrate 8900", "This line costs data, so the picture is a little plainer."))
# Game Mode only shows what Steam started, so the entry is made when there is none
os.mkdir(T + "/go"); shutil.copy(path, T + "/go/nab-box")
for tells, right in (("17179869184", ("", "steam steam://rungameid/17179869184")), ("Steam isn't answering.", ("Steam isn't answering.", ""))):
    with open(T + "/go/nab-play", "w") as f: f.write(f'#!/bin/bash\n[ "$1" = --tile ] && echo "{tells}"\n')
    os.chmod(T + "/go/nab-play", 0o755); told("did"); told("said")
    subprocess.run([T + "/go/nab-box", "go"], env={**env, "GAMESCOPE_WAYLAND_DISPLAY": "gamescope-0"}, timeout=20); time.sleep(.3); want("Game Mode without an entry: " + tells, (told("said"), told("did")), right)
told("said"); open(T + "/gone", "w").close(); ask(); want("Moonlight is gone, and he says so", "isn't installed" in told("said"), True)
open(T + "/alone", "w").close(); ask(); want("without Naberius it is a plain message", told("said").startswith("note: Moonlight isn't"), True)

# Our curtain in front, Moonlight's pages nowhere: what it writes is read, and becomes plain words. The curtain, Legion and Moonlight are pretend ones.
for name in ("gone", "alone", "runs"):
    if os.path.exists(f"{T}/{name}"): os.remove(f"{T}/{name}")
with open(T + "/go/legion-glass", "w") as f: f.write(f"""#!/usr/bin/python3 -I
import json, os, select, sys, time
log = lambda w: open("{T}/curtain", "a").write(w + "\\n")
while True:
    if select.select([0], [], [], .05)[0]:
        line = b""
        while not line.endswith(b"\\n"):
            c = os.read(0, 1)
            if not c: log("closed"); sys.exit(0)
            line += c
        said = json.loads(line)
        for k, v in said.items(): log(k + ": " + v)
        if "ask" in said: print(json.dumps({{"yes": os.path.exists("{T}/yes")}}), flush=True)
        if b'"over"' in line: sys.exit(0)
    if os.path.exists("{T}/escape"): os.remove("{T}/escape"); log("left"); sys.exit(3)
""")
with open(T + "/go/legion.py", "w") as f: f.write(f"""import os, select, sys
open("{T}/sign", "a").write(" ".join(sys.argv[1:]) + "\\n")
while not select.select([0], [], [], .05)[0]:
    if os.path.exists("{T}/shut"): os.remove("{T}/shut"); print("Your PC closed its screen."); sys.exit(4)
open("{T}/sign", "a").write("over\\n")
""")
with open(T + "/flatpak", "w") as f: f.write(f"""#!/bin/bash
[ "$1" = info ] && exit 0
n=$(cat {T}/times 2>/dev/null || echo 0); echo $((n + 1)) > {T}/times; echo "${{QT_QPA_PLATFORM:-seen}}" >> {T}/did; . {T}/moon
""")
os.chmod(T + "/go/legion-glass", 0o755)
ready = 'echo "00:00:01 - SDL Info (0): Launch response: x"; echo "00:00:02 - SDL Info (0): Received first video packet"'
def way(moon, during=lambda: None, *a):
    for n in ("did", "said", "curtain", "sign", "times"): told(n)
    with open(T + "/moon", "w") as f: f.write(moon + "\n")
    p = start(*a, path=T + "/go/nab-box", DISPLAY=":none"); during(); code = p.wait(20); time.sleep(.2); return code, told("did").split(), told("curtain").split("\n")[1:], told("said")
opens = "curtain: The way to the mother box opens."
want("the picture comes, the curtain goes, leaving ends it", way(ready + "; sleep 1; exit 0"), (0, ["offscreen"], ["closed"], ""))
want("the PC knows for that long", told("sign").split("\n"), ["sight sign", "over"])
want("a game that isn't there any more", way('echo "00:00:10 - Qt Critical: Failed to find application Some Game"; sleep 20', lambda: None, "play", "Some Game"), (1, ["offscreen"], ["over: The mother box doesn't offer Some Game any more."], ""))
want("the PC says no", way('echo "00:00:03 - Qt Critical: Host returned error: Out of luck (Error 503)"; sleep 20'), (1, ["offscreen"], ["over: The mother box couldn't start its desktop: Out of luck."], ""))
want("it doesn't know this Go any more", way('echo "00:00:03 - Qt Critical: Computer X has not been paired. Please"; sleep 20')[2], ["over: The mother box doesn't know this Go any more. Open Moonlight and connect them again."])
want("the line breaks once", way(f'if [ $n = 0 ]; then {ready}; sleep .6; echo "00:00:09 - Qt Critical: Connection terminated"; sleep 20; else {ready}; sleep .6; fi'), (0, ["offscreen"] * 2, ["closed", "curtain: The line broke. Trying once more.", "closed"], ""))
want("it breaks every time", way(ready + '; sleep .6; echo "00:00:09 - Qt Critical: Connection terminated"; sleep 20'), (1, ["offscreen"] * 3, ["closed", "curtain: The line broke. Trying once more."] * 2 + ["closed"], "The line to the mother box broke off."))
want("left while it opens", way("sleep 20", lambda: (time.sleep(1), open(T + "/escape", "w").close())), (0, ["offscreen"], ["left"], ""))
want("the PC closes its screen in the middle", way(ready + "; sleep 20", lambda: (time.sleep(1.5), open(T + "/shut", "w").close())), (1, ["offscreen"], ["closed"], "Your PC closed its screen."))
# Something is open there already. Moonlight asks on its own page then, so that page has to be seen
import http.server, threading
class Door(http.server.BaseHTTPRequestHandler):
    def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(b"<root><currentgame>7</currentgame></root>")
    def log_message(self, *a): pass
shut.close(); door = http.server.ThreadingHTTPServer(("127.0.0.1", port), Door); threading.Thread(target=door.serve_forever, daemon=True).start()
asks = ["ask: Something else is open on the mother box. Close it there? What isn't saved is lost.", "yes: Close it", "no: Leave it"]
silent = '[[ $* == *" quit "* ]] && { echo quit >> ' + T + '/did; exit 0; }; [ $n = 0 ] && sleep 20; ' + ready + '; sleep .6'
want("something else is open there, and stays open", way(silent), (0, ["offscreen"], asks + ["closed"], ""))
open(T + "/yes", "w").close(); want("or is closed there first", way(silent), (0, ["offscreen", "offscreen", "quit", "offscreen"], asks + ["words: Closing it there.", "words: The way to the mother box opens.", "closed"], ""))
os.remove(T + "/go/legion-glass"); want("without a curtain Moonlight asks it itself", way("[ $QT_QPA_PLATFORM ] && sleep 20; exit 0")[:2], (0, ["offscreen", "seen"]))
door.shutdown()

# The Thor's screen instead. The window is Legion's; here it only has to start, be told apart, and end properly
with open(T + "/go/legion.py", "w") as f: f.write(f"""import os, sys, time
open("{T}/sign", "a").write(" ".join(sys.argv[1:]) + "\\n")
if os.path.exists("{T}/fails"): print("One moment.\\nYour Thor isn't linked with the mother box yet."); sys.exit(1)
try: time.sleep(20)
except KeyboardInterrupt: open("{T}/sign", "a").write("over\\n")
""")
go = T + "/go/nab-box"
for n in ("did", "said", "sign"): told(n)
def there(*a, **more): p = start(*a, path=go, **more); time.sleep(.8); return p
def asks_(*a, **more): p = start(*a, path=go, **more); out = p.communicate(timeout=20)[0].strip(); time.sleep(.3); return out
p = there("thor"); want("the Thor's screen is here", (asks_("status"), asks_("held"), told("sign")), ("thor", "thor", "sight thor"))
asks_(); want("not both at once", told("said"), "You are on your Thor. Leave it first, then try again.")
asks_("go", "thor"); want("nor twice", told("said"), "You are on another device already. Leave it first, then ask again.")
asks_("leave"); want("leaving it", (p.wait(5), told("sign"), waits := asks_("status") != "thor"), (0, "over", True))
open(T + "/fails", "w").close(); asks_("thor"); want("what the window can't say, he says", told("said"), "Your Thor isn't linked with the mother box yet."); os.remove(T + "/fails"); told("sign")
with open(T + "/go/nab-play", "w") as f: f.write('#!/bin/bash\n[ "$1" = --tile ] && echo 17179869184\n')
asks_("go", "thor", GAMESCOPE_WAYLAND_DISPLAY="gamescope-0"); want("in Game Mode Steam starts it", told("did"), "steam steam://rungameid/17179869184")
p = there(); want("and the tile knows that the Thor is meant", (told("sign"), asks_("status")), ("sight thor", "thor")); asks_("leave"); p.wait(5); told("sign")
open(T + "/run/naberius-box-thor", "w").close(); os.utime(T + "/run/naberius-box-thor", (1, 1)); p = there(); want("an old note doesn't count, nor does one count twice", ("thor" in told("sign"), os.path.exists(T + "/run/naberius-box-thor")), (False, False)); p.terminate(); p.wait(5)

# What Naberius makes of it, with a pretend helper that says how things are
os.makedirs(T + "/his/bin"); os.makedirs(T + "/his/tools"); shutil.copy(sys.argv[1], T + "/his/bin/naberius")
for name in ("nab-cool", "nab-play", "nab-box"):
    with open(f"{T}/his/tools/{name}", "w") as f: f.write(f'#!/bin/bash\ncase "$1" in status) [ -n "$IS" ] || sleep 9; echo "$IS" ;; go|leave) echo "$*" >> {T}/did ;; esac\n')
    os.chmod(f"{T}/his/tools/{name}", 0o755)
told("did")
def order(what, now, job="box", **more):
    said = subprocess.run([T + "/his/bin/naberius", "--check-order", "desktop", job, what], env={**env, "IS": now, **more}, capture_output=True, text=True, timeout=20).stdout.strip(); time.sleep(.3); return said, told("did")
want("the look takes too long: he tries anyway", order("on", ""), ("Connecting to the mother box. That can take a moment.", "go"))
want("asleep", order("on", "asleep"), ("The mother box is asleep. I'm waking it up. That can take a minute.", "go told"))
want("asked twice", order("on", "waking"), ("I'm still waking it up. That can take a minute.", ""))
want("never mind", order("off", "waking"), ("Fine, I'm not waiting for it any more.", "leave"))
want("only the window", order("on", "open"), ("Moonlight is open already. Pick your PC there, or close it and ask me again.", ""))
want("and away with it", order("off", "open"), ("Leaving the mother box. It keeps running.", "leave"))
want("the Thor, without Legion", order("on", "ready", "thor")[1], "")
os.makedirs(T + "/.local/state/naberius/legion"); open(T + "/.local/state/naberius/legion/settings.json", "w").write("{}")
want("the Thor", order("on", "ready", "thor"), ("Reaching for your Thor. If it asks something, touch yes on it.", "go thor"))
want("the PC may be asleep for him, Legion wakes it", order("on", "asleep", "thor")[1], "go thor")
want("the mother box is on the screen", order("on", "here", "thor"), ("The mother box has the screen. Leave it first, then ask again.", ""))
want("already there", order("on", "thor", "thor"), ("You are already on your Thor.", ""))
want("the other way round", order("on", "thor"), ("You are on your Thor right now. Leave it first, then ask again.", ""))
want("leave the Thor", order("off", "thor", "thor"), ("Leaving your Thor. It keeps running.", "leave"))
want("nothing to leave", order("off", "ready", "thor"), ("We aren't on your Thor.", ""))
shutil.rmtree(T); sys.exit(bad)
