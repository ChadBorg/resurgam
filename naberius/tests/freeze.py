"""Holding a game still: a pretend game that counts, frozen, let go, closed while frozen, and after a crash. And the games it must leave alone."""
import importlib.machinery
import importlib.util
import json
import os
import select
import signal
import subprocess
import sys
import tempfile
import time

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.realpath(__file__))
TOOL = os.path.join(HERE, "..", "tools", "nab-freeze")
if sys.argv[1:2] != ["hold"]:               # that one shares the folder of the test that started it
    tmp = tempfile.TemporaryDirectory()
    os.environ.update(XDG_STATE_HOME=tmp.name + "/state", NABERIUS_STEAM=tmp.name + "/steam")


def tool():
    loader = importlib.machinery.SourceFileLoader("nab_freeze", TOOL)
    m = importlib.util.module_from_spec(importlib.util.spec_from_loader("nab_freeze", loader))
    loader.exec_module(m)
    m.bus = lambda *a: None                 # the real controller is none of its business here
    return m


f = tool()
if sys.argv[1:2] == ["hold"]:               # the tool itself, for the pretend game only
    f.running = lambda: (int(sys.argv[2]), "1")
    if sys.argv[3:] != ["stream"]:
        f.streams = lambda: False           # whatever really runs here
    f.main()
    sys.exit()

COUNT = "import sys, time, subprocess\nif len(sys.argv) < 3: subprocess.Popen([sys.executable, '-c', open(sys.argv[1] + '/count.py').read(), sys.argv[1], 'child'])\nn = 0\nwhile True:\n    n += 1; open(sys.argv[1] + ('/child' if len(sys.argv) > 2 else '/game'), 'w').write(str(n)); time.sleep(.01)"
with open(tmp.name + "/count.py", "w") as c:
    c.write(COUNT)
START = f"import subprocess, sys; sys.exit(subprocess.run([sys.executable, '-c', open({tmp.name + '/count.py'!r}).read(), {tmp.name!r}]).returncode)"


def read(name):
    for _ in range(50):
        try:
            with open(f"{tmp.name}/{name}") as g:
                return int(g.read())
        except (OSError, ValueError):
            time.sleep(0.01)
    raise SystemExit(f"{name} never started")


def moves():
    before = read("game"), read("child")
    time.sleep(0.25)
    return read("game") > before[0], read("child") > before[1]


def line(p, wait=4):
    return json.loads(p.stdout.readline() or "{}") if select.select([p.stdout], [], [], wait)[0] else None


def hold():
    p = subprocess.Popen([sys.executable, "-I", __file__, "hold", str(game.pid)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, start_new_session=True)
    assert line(p) == {"state": "frozen"}, "it was not frozen"
    assert moves() == (False, False), "something still runs"
    return p


game = subprocess.Popen([sys.executable, "-c", START], start_new_session=True)
try:
    time.sleep(0.4)
    assert moves() == (True, True), "the pretend game doesn't run"

    p = hold()
    p.stdin.close()
    assert line(p) == {"state": "off"} and p.wait(3) == 0 and moves() == (True, True), "it didn't go on"

    p = hold()
    p.terminate()
    assert line(p) == {"state": "off"} and p.wait(3) == 0 and moves() == (True, True), "it didn't go on when told to stop"

    p = hold()
    p.kill()
    p.wait()
    assert moves() == (False, False)
    subprocess.run([TOOL, "--thaw"], check=True, timeout=10)
    assert moves() == (True, True) and not os.path.exists(f.SAVED), "it stayed frozen after a crash"

    # Moonlight shows a game that runs on the PC. Stopping the picture wouldn't stop that one.
    moon = subprocess.Popen(["moonlight", "-c", "import time; time.sleep(20)", "stream"], executable=sys.executable)
    p = subprocess.Popen([sys.executable, "-I", __file__, "hold", str(game.pid), "stream"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, start_new_session=True)
    said = line(p)
    p.stdin.close(); p.wait(5); moon.kill(); moon.wait()
    assert "stream" in said.get("say", ""), f"it stopped the picture of a game on the PC: {said}"

    p = hold()
    for pid in f.family(game.pid):
        os.kill(pid, signal.SIGTERM)        # closed while it is frozen
    assert line(p) == {"state": "off"} and p.wait(3) == 0, "it didn't see that the game is being closed"
    assert game.wait(5) != 0, "the game couldn't close"
finally:
    if game.poll() is None:
        for pid in f.family(game.pid) + [game.pid]:
            os.kill(pid, signal.SIGKILL)

# A number that belongs to another program by now is left alone.
other = subprocess.Popen(["sleep", "20"])
f.send(signal.SIGKILL, [[other.pid, "1"]])
assert other.poll() is None
other.kill()
other.wait()


def install(app, name, files):
    os.makedirs(f"{tmp.name}/steam/steamapps/common/{name}", exist_ok=True)
    with open(f"{tmp.name}/steam/steamapps/appmanifest_{app}.acf", "w") as g:
        g.write(f'"AppState"\n{{\n\t"appid"\t\t"{app}"\n\t"name"\t\t"{name}"\n\t"installdir"\t\t"{name}"\n}}\n')
    for path in files:
        full = f"{tmp.name}/steam/steamapps/common/{name}/{path}"
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w").close()


install("1", "Quiet Woods", ["bin/game.exe", "data/easy.pak"])
install("2", "Loud Woods", ["bin/win64/EasyAntiCheat/EasyAntiCheat_EOS_Setup.exe"])
install("3", "Counter-Strike 2", ["cs2"])
assert f.refuses("1") is None and f.refuses(None) is None and f.refuses("999") is None
assert "guard against cheating" in f.refuses("2") and "Others would go on" in f.refuses("3")

# What counts as a press on the held-back controller
press = lambda s: bool(f.PRESS.search(f"/org/x: org.shadowblip.Input.DBusDevice.InputEvent ('{s[0]}', {s[1]})"))
assert all(press(x) for x in (("ui_accept", 1.0), ("ui_back", 1.0), ("ui_guide", 1.0), ("ui_l1", 1.0), ("ui_l3", 1.0), ("ui_option", 1.0)))
assert not any(press(x) for x in (("ui_accept", 0.0), ("ui_l2", 1.0), ("ui_r2", 0.7), ("ui_left", 1.0), ("ui_up", 0.6), ("ui_volume_up", 1.0), ("ui_touch", 1.0)))
