"""What he opens for you runs on its own, not inside his memory limit. With pretend commands, nothing is really opened."""
import os
import subprocess
import sys
import tempfile

TOOL = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools", "nab-open")
bad = 0
with tempfile.TemporaryDirectory() as T:
    for d in ("bin", "home/Green Owl", "home/.local/share/Steam/steamapps", "share/applications"):
        os.makedirs(f"{T}/{d}")
    for name in ("systemd-run", "steam", "xdg-open", "pretend-app"):
        with open(f"{T}/bin/{name}", "w") as f:
            f.write(f'#!/bin/sh\necho "{name} $*" >> {T}/log\n')
        os.chmod(f"{T}/bin/{name}", 0o755)
    with open(f"{T}/home/.local/share/Steam/steamapps/appmanifest_77.acf", "w") as f:
        f.write('"appid"  "77"\n"name"  "Blue Heron"\n')
    with open(f"{T}/share/applications/org.pretend.App.desktop", "w") as f:
        f.write("[Desktop Entry]\nType=Application\nName=Red Fox\nExec=pretend-app %U\n")
    env = {**os.environ, "HOME": T + "/home", "PATH": T + "/bin:" + os.environ["PATH"], "XDG_DATA_DIRS": T + "/share", "XDG_DATA_HOME": T + "/home/.local/share", "WAYLAND_DISPLAY": "wayland-7"}
    for said, does in (("Blue Heron", "steam steam://rungameid/77"), ("the red fox app", f"gio launch {T}/share/applications/org.pretend.App.desktop"),
                       ("Green Owl", f"xdg-open {T}/home/Green Owl"), ("~/Green Owl", f"xdg-open {T}/home/Green Owl")):
        open(T + "/log", "w").close()
        r = subprocess.run([TOOL, said], env=env, capture_output=True, text=True, timeout=20)
        with open(T + "/log") as f:
            log = f.read().strip()
        if not (r.returncode == 0 and log.startswith("systemd-run --user") and "ExitType=cgroup" in log and "--setenv=WAYLAND_DISPLAY" in log and log.endswith(" -- " + does)):
            bad = 1; print(f"WRONG: open {said}: {log!r} {r.stderr.strip()[-200:]}")
sys.exit(bad)
