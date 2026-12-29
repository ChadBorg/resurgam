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
box.answers = real; box.check()

# The whole way with pretend programs, on this machine only: the PC is a port here that nobody listens on until it is awake.
T = tempfile.mkdtemp(); os.mkdir(T + "/run"); shut = socket.socket(); shut.bind(("127.0.0.1", 0)); port = shut.getsockname()[1]
with open(T + "/conf", "w") as f: f.write(f"1\\hostname=127.0.0.1\n1\\localaddress=127.0.0.1\n1\\localport={port}\n1\\srvcert=BEGIN CERTIFICATE\n")
for name, does in {"gdbus": f'[ -e {T}/alone ] && exit 1; echo "${{@: -1}}" >> {T}/said', "notify-send": f'echo "note: ${{@: -1}}" >> {T}/said', "pgrep": f"cat {T}/runs 2>/dev/null", "steam": f'echo "steam $*" >> {T}/did',
                   "flatpak": f'case "$1" in info) [ ! -e {T}/gone ] ;; *) echo "$*" >> {T}/did; [ ! -e {T}/gone ] ;; esac'}.items():
    with open(f"{T}/{name}", "w") as f: f.write("#!/bin/bash\n" + does + "\n")
    os.chmod(f"{T}/{name}", 0o755)
env = {**{k: v for k, v in os.environ.items() if not k.startswith("GAMESCOPE")}, "PATH": T + ":/usr/bin:/bin", "HOME": T, "XDG_RUNTIME_DIR": T + "/run", "NABERIUS_MOONLIGHT": T + "/conf", "NABERIUS_TAILSCALE": "/nowhere", "NABERIUS_BOX_WAIT": "30", "NABERIUS_RUN": "/nowhere"}
start = lambda *a: subprocess.Popen([sys.executable, "-I", "-c", """import importlib.machinery, importlib.util, sys
l = importlib.machinery.SourceFileLoader("box", sys.argv[1]); box = importlib.util.module_from_spec(importlib.util.spec_from_loader("box", l)); l.exec_module(box)
box.home = lambda b: True; sys.argv = sys.argv[1:]; sys.exit(box.main())""", path, *a], env=env, stdout=subprocess.PIPE, text=True)
def ask(*a): p = start(*a); return p.communicate(timeout=20)[0].strip()
def told(name):
    try:
        with open(f"{T}/{name}") as f: got = f.read().strip()
        os.remove(f"{T}/{name}"); return got
    except OSError: return ""
def runs(what):
    with open(T + "/runs", "w") as f: f.write(what)
for what, word in (("", "asleep"), ("7 moonlight stream Some-PC Desktop\n", "here"), ("7 moonlight\n", "open"), ("7 /app/bin/moonlight list Some-PC\n", "asleep"), ("7 moonlight\n8 moonlight stream Some-PC Desktop\n", "here")):
    runs(what); want("status: " + (what.strip() or "nothing runs"), ask("status"), word)
runs(""); first = start(); time.sleep(1)
want("asleep: he says so at once", told("said"), "The mother box is asleep. I'm waking it up. That can take a minute.")
want("somebody waits for it", ask("status"), "waking")
ask(); want("asked again, nothing starts twice", told("said"), "I'm still waking the mother box up. One moment.")
ask("leave"); want("changed your mind", (first.wait(5) != 0, ask("status"), told("did")), (True, "asleep", ""))
open(T + "/run/naberius-box-told", "w").close(); first = start(); time.sleep(1); want("Naberius said it already", (told("said"), ask("status")), ("", "waking")); ask("leave"); first.wait(5); os.remove(T + "/run/naberius-box-told")
first = start("play", "Some", "Game"); time.sleep(.6); shut.listen(); want("it wakes up", (first.wait(10), told("did")), (0, "run --command=moonlight com.moonlight_stream.Moonlight stream 127.0.0.1 Some Game"))
# Game Mode only shows what Steam started, so the entry is made when there is none
os.mkdir(T + "/go"); shutil.copy(path, T + "/go/nab-box")
for tells, right in (("17179869184", ("", "steam steam://rungameid/17179869184")), ("Steam isn't answering.", ("Steam isn't answering.", ""))):
    with open(T + "/go/nab-play", "w") as f: f.write(f'#!/bin/bash\n[ "$1" = --tile ] && echo "{tells}"\n')
    os.chmod(T + "/go/nab-play", 0o755); told("did"); told("said")
    subprocess.run([T + "/go/nab-box", "go"], env={**env, "GAMESCOPE_WAYLAND_DISPLAY": "gamescope-0"}, timeout=20); time.sleep(.3); want("Game Mode without an entry: " + tells, (told("said"), told("did")), right)
told("said"); open(T + "/gone", "w").close(); ask(); want("Moonlight is gone, and he says so", "isn't installed" in told("said"), True)
open(T + "/alone", "w").close(); ask(); want("without Naberius it is a plain message", told("said").startswith("note: Moonlight isn't"), True)

# What Naberius makes of it, with a pretend helper that says how things are
os.makedirs(T + "/his/bin"); os.makedirs(T + "/his/tools"); shutil.copy(sys.argv[1], T + "/his/bin/naberius")
for name in ("nab-cool", "nab-play", "nab-box"):
    with open(f"{T}/his/tools/{name}", "w") as f: f.write(f'#!/bin/bash\ncase "$1" in status) [ -n "$IS" ] || sleep 9; echo "$IS" ;; go|leave) echo "$*" >> {T}/did ;; esac\n')
    os.chmod(f"{T}/his/tools/{name}", 0o755)
told("did")
def order(what, now):
    said = subprocess.run([T + "/his/bin/naberius", "--check-order", "desktop", "box", what], env={**env, "IS": now}, capture_output=True, text=True, timeout=20).stdout.strip(); time.sleep(.3); return said, told("did")
want("the look takes too long: he tries anyway", order("on", ""), ("Connecting to the mother box. That can take a moment.", "go"))
want("asleep", order("on", "asleep"), ("The mother box is asleep. I'm waking it up. That can take a minute.", "go told"))
want("asked twice", order("on", "waking"), ("I'm still waking it up. That can take a minute.", ""))
want("never mind", order("off", "waking"), ("Fine, I'm not waiting for it any more.", "leave"))
want("only the window", order("on", "open"), ("Moonlight is open already. Pick your PC there, or close it and ask me again.", ""))
want("and away with it", order("off", "open"), ("Leaving the mother box. It keeps running.", "leave"))
shutil.rmtree(T); sys.exit(bad)
