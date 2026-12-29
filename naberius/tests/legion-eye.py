"""Which screen legion-eye would show, with pretend desktops: legion-eye.py <legion-eye>. Names prove nothing, only who answers counts."""
import ctypes, json, os, shutil, socket, subprocess, sys, tempfile, time
T = tempfile.mkdtemp(); bad = 0; run = []


def lives(name, called, below=None):
    """Somebody who answers at that name. below: started by a program that is called so."""
    code = "import ctypes, os, socket, sys, time\nn = ctypes.CDLL(None).prctl\n"
    code += f"n(15, {below!r}.encode())\nif os.fork(): os.wait(); sys.exit()\n" if below else ""
    code += f"n(15, {called!r}.encode()); s = socket.socket(socket.AF_UNIX); s.bind({T + '/' + name!r}); s.listen(); print('there', flush=True); time.sleep(60)"
    p = subprocess.Popen([sys.executable, "-I", "-c", code], stdout=subprocess.PIPE, text=True, start_new_session=True); p.stdout.readline(); run.append(p)


def dead(name):
    s = socket.socket(socket.AF_UNIX); s.bind(f"{T}/{name}"); s.listen(); s.close(); open(f"{T}/{name}.lock", "w").close()


def want(name, right, **env):
    global bad
    r = subprocess.run([sys.argv[1]], input='{"world": "?"}\n', capture_output=True, text=True, timeout=10, env={"PATH": "/usr/bin:/bin", "XDG_RUNTIME_DIR": T, **env})
    got = json.loads(r.stdout or "{}"); ok = (got.get("world"), got.get("game")) == right; bad += not ok; print("ok   " if ok else "WRONG", name, "" if ok else r.stdout + r.stderr)
    for p in run:
        os.killpg(p.pid, 9); p.wait()
    del run[:]
    for n in os.listdir(T):
        os.unlink(f"{T}/{n}")


try:
    dead("gamescope-0"); dead("wayland-0"); lives("wayland-1", "kwin_wayland"); want("the desktop is called wayland-1, beside it two that ended", ("wayland-1", False))
    lives("wayland-0", "kwin_wayland_wrapper"); want("the usual desktop", ("wayland-0", False))
    dead("wayland-1"); lives("gamescope-0", "gamescope-wl"); want("Game Mode, and the service still remembers the desktop", ("gamescope-0", True), WAYLAND_DISPLAY="wayland-1")
    dead("gamescope-0"); lives("gamescope-1", "gamescope-wl"); open(f"{T}/gamescope-1-ei", "w").close(); want("Game Mode the second time", ("gamescope-1", True))
    lives("wayland-0", "kwin_wayland"); lives("gamescope-0", "gamescope-wl"); want("a game's own gamescope on the desktop", ("wayland-0", False), GAMESCOPE_WAYLAND_DISPLAY="gamescope-0")
    lives("gamescope-0", "gamescope-wl"); lives("wayland-0", "kwin_wayland", below="gamescope-wl"); want("a desktop in a window of Game Mode", ("gamescope-0", True))
    lives("wayland-0", "somebody"); want("something else that only has the name", ("", False))
    want("nothing at all, as in the middle of the change", ("", False))
finally:
    shutil.rmtree(T)
sys.exit(bad)
