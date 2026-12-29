"""His small jobs, on the desktop and in Game Mode, with a pretend Steam and pretend screens. What he says must be what happened."""
import importlib.machinery
import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile

TOOLS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools")
bad = 0
with tempfile.TemporaryDirectory() as T:
    os.makedirs(f"{T}/bin"); os.makedirs(f"{T}/tools")
    shutil.copy(f"{TOOLS}/nab", f"{T}/tools/nab")
    # Steam: keeps the light in a file, and "deaf" doesn't do what it is told
    with open(f"{T}/tools/steamtalk.py", "w") as f:
        f.write(f"""import os, re
def run(js, wait=8):
    if os.environ["STEAM"] == "gone":
        raise OSError("Steam is still starting")
    want = re.search(r"SetBrightness\\(([\\d.]+)\\)", js)
    if want and os.environ["STEAM"] == "well":
        open("{T}/steam", "w").write(want[1])
    return float(open("{T}/steam").read())
""")
    fake = {"xprop": 'echo "GAMESCOPE_DISPLAY_REFRESH_RATE_FEEDBACK(CARDINAL) = $HZ"; echo "GAMESCOPE_DISPLAY_IS_EXTERNAL(CARDINAL) = $TV"',
            # the desktop's tool says "all went well" to anything
            "kscreen-doctor": f'''echo "$*" >> {T}/calls
[ -n "$KWIN" ] || {{ echo crashed >> {T}/calls; exit 134; }}
case "$1" in -j) echo '{{"outputs":[{{"name":"eDP-1","enabled":true,"priority":1,"brightness":'"$(cat {T}/desk)"'}}]}}' ;; output.eDP-1.brightness.*) [ "$KWIN" = deaf ] || awk "BEGIN{{print ${{1##*.}}/100}}" > {T}/desk ;; esac''',
            "wpctl": f"""case "$1" in set-mute) echo "$3" > {T}/mute ;; get-volume) echo "Volume: 0.50$(grep -qx 1 {T}/mute && echo ' [MUTED]')" ;; esac""",
            "df": "echo a; echo 1 2", "free": "echo Mem: 1 2", "ps": "echo"}
    for name, does in fake.items():
        with open(f"{T}/bin/{name}", "w") as f:
            f.write("#!/bin/bash\n" + does + "\n")
        os.chmod(f"{T}/bin/{name}", 0o755)

    def nab(*what, **around):
        for f, v in (("steam", "0.8"), ("desk", "0.8"), ("calls", "")):
            with open(f"{T}/{f}", "w") as o:
                o.write(v)
        env = {k: v for k, v in os.environ.items() if k not in ("GAMESCOPE_WAYLAND_DISPLAY",)} | {"PATH": T + "/bin:" + os.environ["PATH"], "HOME": T, "STEAM": "well", "HZ": "144", "TV": "0", "KWIN": ""} | around
        r = subprocess.run([f"{T}/tools/nab", *what], env=env, capture_output=True, text=True, timeout=20)
        with open(f"{T}/steam") as a, open(f"{T}/desk") as b, open(f"{T}/calls") as c:
            return r.returncode, r.stdout.strip(), float(a.read()), float(b.read()), c.read()

    def want(name, got, right):
        global bad
        if got != right:
            bad = 1; print(f"WRONG: {name}: {got!r} instead of {right!r}")

    game = {"GAMESCOPE_WAYLAND_DISPLAY": "gamescope-0"}
    code, said, steam, desk, calls = nab("brightness", "50", **game)
    want("in Game Mode it goes through Steam", (code, said, steam, calls), (0, "Brightness is 50%.", 0.5, ""))
    want("never quite dark", nab("brightness", "0", **game)[1:3], ("Brightness is 5%.", 0.05))
    code, said, steam, *_ = nab("brightness", "50", TV="1", **game)
    want("a TV has its own", (code, steam, "remote" in said), (1, 0.8, True))
    for how in ("deaf", "gone"):
        code, said, steam, *_ = nab("brightness", "50", STEAM=how, **game)
        want(f"Steam is {how}: he says that it didn't work", (code, steam, "is 50" in said, len(said) > 10), (1, 0.8, False, True))
    code, said, steam, desk, _ = nab("brightness", "50", KWIN="well")
    want("on the desktop", (code, said, steam, desk), (0, "Brightness is 50%.", 0.8, 0.5))
    for how in ("deaf", ""):
        code, said, *_ = nab("brightness", "50", KWIN=how)
        want("the desktop didn't do it, and he says so", (code, "is 50" in said, len(said) > 10), (1, False, True))
    for around, line in (({**game, "TV": "1", "HZ": "60"}, "Screen TV, 60 Hz"), (game, "Screen the Go's own, 144 Hz"), ({"KWIN": "well"}, "Screen eDP-1")):
        code, said, _, _, calls = nab("status", **around)
        want("the screen in his status", (line in said.split("\n"), "crashed" in calls), (True, False))
    for what, muted in (("up", False), ("50", False), ("unmute", False), ("down", True), ("mute", True)):          # "louder" on a muted TV has to be heard, like on its remote
        with open(f"{T}/mute", "w") as o:
            o.write("1\n")
        want("muted, then volume " + what, "MUTED" in nab("volume", what)[1], muted)
    # and what "set this up" goes by
    sys.dont_write_bytecode = True
    loader = importlib.machinery.SourceFileLoader("tune", f"{TOOLS}/nab-tune"); tune = importlib.util.module_from_spec(importlib.util.spec_from_loader("tune", loader)); loader.exec_module(tune)
    os.environ |= {"PATH": T + "/bin:" + os.environ["PATH"], "HZ": "60", "TV": "1", "KWIN": "", **game}; open(f"{T}/calls", "w").close()
    with_it = tune.speed()
    want("the screen's speed for a game's settings", (with_it, os.path.getsize(f"{T}/calls")), ("60 Hz", 0))
sys.exit(bad)
