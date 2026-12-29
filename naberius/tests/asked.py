"""What he answers when two things don't go together, with pretend helpers and a pretend game."""
import os
import shutil
import subprocess
import sys
import tempfile

bad = 0
with tempfile.TemporaryDirectory() as T:
    os.makedirs(T + "/bin"); os.makedirs(T + "/tools"); shutil.copy(sys.argv[1], T + "/bin/naberius")
    waits = "while read -r _; do :; done"               # they end when he lets go of them
    for name, does in {"nab-cool": f'''echo '{{"state":"Cool"}}'; {waits}; sleep 3''', "nab-fast": f'''echo '{{"state":"Fast"}}'; {waits}''', "nab-steady": f'''echo '{{"state":"Even"}}'; {waits}''', "nab-play": "true", "nab-two": f'''echo '{{"state":"on"}}'; {waits}''',
                       "nab-freeze": f'''[ "$1" = --thaw ] || {{ echo '{{"state":"frozen"}}'; {waits}; echo '{{"state":"off"}}'; }}''', "nab-possess": '''echo "possess $*" >> "$HOME/did"''', "nab-show": '''[ "$1" = list ] && echo one || echo "show $*" >> "$HOME/did"'''}.items():
        with open(f"{T}/tools/{name}", "w") as f:
            f.write("#!/bin/bash\n" + does + "\n")
        os.chmod(f"{T}/tools/{name}", 0o755)
    env = {**os.environ, "HOME": T, "NABERIUS_PLAYING": "Some Game", "NABERIUS_RUN": "/nowhere", "XDG_STATE_HOME": T, "DBUS_SESSION_BUS_ADDRESS": "unix:path=/nowhere", "DBUS_SYSTEM_BUS_ADDRESS": "unix:path=/nowhere"}

    def want(name, orders, *parts):
        """The answer to the last one has all of these in it. Whatever starts with "did" was really started, "not" that it wasn't."""
        global bad
        try:
            os.remove(T + "/did")
        except OSError:
            pass
        out = subprocess.run([T + "/bin/naberius", "--check-order", "game", *orders.replace(",", "").split()], env=env, capture_output=True, text=True, timeout=30).stdout.strip().split("\n")
        out = [line for line in out if not line.startswith("by himself")]
        did = open(T + "/did").read() if os.path.exists(T + "/did") else ""
        for p in parts:
            if (p[4:] in did + out[-1]) if p.startswith("not ") else (p[4:] not in did) if p.startswith("did ") else p not in out[-1]:
                bad = 1; print(f"WRONG: {name}: {out[-1]!r} / {did!r}, not {p!r}")

    # What he calls an entry of the library that Steam knows no name for
    for what, name in ("/usr/libexec/naberius/nab-box play Silent Hill F", "Silent Hill F (from the mother box)"), ("/usr/libexec/naberius/nab-box", "the mother box"), ("/usr/bin/flatpak run com.moonlight_stream.Moonlight", "Moonlight"), \
            ("/usr/bin/flatpak run --branch=stable --command=sm64 io.github.some.Game --x", "Game"), ("/home/x/Games/Red.Fox.exe", "Red.Fox"), ("/x/Proton_11/proton waitforexitandrun /x/Games/Fox.exe -w", "Fox"), ("", "a game"):
        got = subprocess.run([T + "/bin/naberius", "--check-entry", *what.split(" ")], env=env, capture_output=True, text=True).stdout.strip()
        if got != name:
            bad = 1; print(f"WRONG: {what} is called {got!r}")
    for what in ("possess on", "show on", "show again"):
        want("the game stands still: " + what, "freeze on, " + what, "stands still", "button", "not possess play", "not show")
    want("cool tune ends the other two, and says so", "fast on, steady on, cool on", "Full speed and steady are off for that. On it.")
    want("it needs a while to put things back", "cool on, cool off, cool status", "Cool tune is off.")
    want("and is wanted again meanwhile", "cool on, cool off, cool on", "still putting the last one back")
    want("one of them", "steady on, cool on", "Steady is off for that. On it.")
    want("and the other way round", "cool on, fast on", "Cool tune is off for that. On it.")
    want("those two get along", "fast on, steady on", "On it.", "not off for that")
    for words in ("cool_tune", "full_speed", "steady"):          # on the desktop he says where that works, instead of leaving it to Claude
        out = subprocess.run([T + "/bin/naberius", "--check-order", "desk", "say", words], env=env, capture_output=True, text=True, timeout=30).stdout
        if "Game Mode" not in out:
            bad = 1; print(f"WRONG: {words} on the desktop: {out!r}")
    want("nothing stands still", "possess on", "Give me that", "did possess play Some Game")
sys.exit(bad)
