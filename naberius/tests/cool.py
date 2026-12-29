"""Cool tune and full speed after a crash: what was noted then is put back first, or nothing new begins. With a pretend power setting that sometimes doesn't answer.
And clips while full speed is on: the last thing that was said counts afterwards."""
import contextlib
import importlib.machinery
import importlib.util
import io
import json
import os
import sys
import tempfile
import threading
import time
import types

sys.dont_write_bytecode = True
tmp = tempfile.TemporaryDirectory(); T = tmp.name
os.environ.update(XDG_STATE_HOME=T + "/state", PATH=T + "/bin:" + os.environ["PATH"])
TOOLS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools")
os.makedirs(T + "/bin"); os.makedirs(T + "/chip")
with open(T + "/chip/name", "w") as f:
    f.write("amdgpu")
with open(T + "/bin/steamosctl", "w") as f:
    f.write(f'''#!/bin/sh
n=$(cat {T}/deaf); [ "$n" -gt 0 ] && {{ echo $((n - 1)) > {T}/deaf; echo "no answer" >&2; exit 1; }}
case "$1" in set-tdp-limit) echo "$2" > {T}/watts ;; get-tdp-limit-min) echo "limit: 5" ;; *) echo "limit: $(cat {T}/watts)" ;; esac
''')
os.chmod(T + "/bin/steamosctl", 0o755)
sys.modules["frames"] = types.SimpleNamespace(Frames=lambda: None)


def tool(name):
    loader = importlib.machinery.SourceFileLoader(name, f"{TOOLS}/nab-{name}")
    m = importlib.util.module_from_spec(importlib.util.spec_from_loader(name, loader))
    loader.exec_module(m)
    m.signal = types.SimpleNamespace(signal=lambda *a: None, SIGTERM=0, SIGINT=0, SIGHUP=0)
    return m


def put(name, what):
    with open(f"{T}/{name}", "w") as f:
        f.write(str(what))


def got(name):
    with open(f"{T}/{name}") as f:
        return int(f.read())


bad = 0


def expect(what, ok, more=""):
    global bad
    if not ok:
        bad = 1; print(f"WRONG: {what} {more}")


cool = tool("cool"); cool.playing = lambda: (1, os.getpid()); cool.glob = types.SimpleNamespace(glob=lambda p: [T + "/chip/name"])


class Uses:
    """A cool tune that finds 9 watts, and then the game closes."""
    def __init__(self, go): self.go = go

    def run(self):
        self.go.set(9)
        raise cool.Over


cool.Tuner = Uses


def after_a_crash(deaf, what):
    os.makedirs(os.path.dirname(cool.SAVED), exist_ok=True); put("watts", 12); put("deaf", deaf)
    with open(cool.SAVED, "w") as f:
        f.write("30")
    said = io.StringIO()
    with contextlib.redirect_stdout(said):
        back = what()
    return got("watts"), os.path.exists(cool.SAVED), back, said.getvalue()


r = after_a_crash(0, cool.main); expect("used once more after a crash", r[:2] == (30, False), r)
r = after_a_crash(1, cool.main); expect("the power doesn't answer: nothing begins, and 30 watts stay written down", r[:2] == (12, True) and "right now" in r[3], r)
r = after_a_crash(1, lambda: cool.put_back(5)); expect("tries again", r[:3] == (30, False, True), r)
r = after_a_crash(99, cool.put_back); expect("can't put it back", r[:3] == (12, True, False), r)
class Stops(Uses):
    """The same, but afterwards the power doesn't answer for a while."""
    def run(self):
        self.go.set(9); put("deaf", 4); raise cool.Over


cool.Tuner = Stops; r = after_a_crash(0, cool.main); lines = [json.loads(x).get("say", "") for x in r[3].splitlines()]
expect("it isn't back at once: he says so, goes on trying, and says when it is", r[:2] == (30, False) and any("keep trying" in x for x in lines) and "back as it was" in "".join(lines[-2:]), r)
put("deaf", 99); cool.LONG = 1; r = after_a_crash(99, lambda: (open(cool.SAVED), cool.settle(cool.put_back, 0, "the power"))); expect("it never comes back, and he says what helps", r[:2] == (12, True) and "Restart the Go" in r[3], r)
os.remove(cool.SAVED); expect("nothing noted", cool.put_back() is True)
held = cool.alone(0, cool.SAVED); expect("only one at a time", cool.alone(0, cool.SAVED) is None); held.close()

# Full speed: clips couldn't be switched on again, because Steam was still starting
fast = tool("fast"); fast.cool.playing = cool.playing; steam = {"boost": 1, "deaf": True, "clips": 0, "height": 720}


def setting(face, name, kind=None, value=None, raw=False):
    if value is None:
        return "none" if name == "CpuScheduler" else "" if raw else str(steam["boost"])
    if name == "CpuBoostState":
        steam["boost"] = int(value)


def switch(on, high=None):
    if steam["deaf"]:
        raise OSError("Steam is still starting")
    steam.update(clips=int(on), height=steam["height"] if high is None else high)


fast.setting = setting; fast.clip.switch = switch; fast.clip.recording = lambda: steam["clips"]; fast.clip.height = lambda: steam["height"]
fast.Tuner = lambda go: types.SimpleNamespace(run=lambda: (_ for _ in ()).throw(fast.Over()))
fast.write({"boost": 1, "clips": 1, "height": 1080}); said = io.StringIO()
with contextlib.redirect_stdout(said):
    fast.main()
with open(fast.SAVED) as f:
    expect("Steam doesn't answer: clips stay written down", json.load(f) == {"clips": 1, "height": 1080} and "right now" in said.getvalue(), said.getvalue())
steam["deaf"] = False
expect("and come back later", fast.put_back() is True and (steam["clips"], steam["height"]) == (1, 1080) and not os.path.exists(fast.SAVED), steam)

# "Clips on" and "clips off" while full speed is on
for before, said, during, after in (
    ((1, 1080), [], (0, 1080), (1, 1080)), ((1, 1080), [True], (1, 720), (1, 1080)), ((1, 1080), [False], (0, 1080), (0, 1080)), ((1, 0), [True, True], (1, 720), (1, 0)),
    ((1, 1440), [False, True], (1, 720), (1, 1440)), ((1, 1440), [True, False], (0, 720), (0, 1440)),
    ((0, 1440), [True], (1, 720), (1, 1440)), ((0, 0), [True], (1, 720), (1, 1080)), ((0, 1440), [True, False], (0, 720), (0, 1440)),
):
    steam.update(clips=before[0], height=before[1]); fast.write({"boost": 1, **({"clips": 1, "height": before[1]} if before[0] else {})})
    if before[0]:
        switch(False)
    for on in said:
        fast.clip.during_fast(on)
    expect(f"clips {before}, then said {said}", (steam["clips"], steam["height"]) == during, steam)
    fast.put_back(); expect(f"clips {before}, said {said}, and full speed ends", (steam["clips"], steam["height"]) == after, steam)

# Said in the moment full speed puts things back: it isn't overwritten
steam.update(clips=0, height=1080); fast.write({"clips": 1, "height": 1080})
fast.clip.switch = lambda on, high=None: (time.sleep(.3), switch(on, high))
t = threading.Thread(target=fast.put_back); t.start(); time.sleep(.1)
expect("full speed is over by then", fast.clip.during_fast(False) is None and not os.path.exists(fast.SAVED)); t.join()
sys.exit(bad)
