#!/usr/bin/python3 -I
"""Lets Possession loose on a pretend game: possess.py <fight | doom:e1m1 | doom:home> <minutes> <folder with lib/> <what you want>
The real controller is never touched. Everything he sees, thinks and does lands in the folder."""
import importlib.machinery, importlib.util, json, os, shutil, socket, struct, subprocess, sys, threading, time
here = os.path.dirname(os.path.realpath(__file__)); world, minutes, folder, wish = sys.argv[1], float(sys.argv[2]), os.path.realpath(sys.argv[3]), sys.argv[4]
spec = importlib.util.spec_from_loader("possess", importlib.machinery.SourceFileLoader("possess", f"{here}/../tools/nab-possess")); p = importlib.util.module_from_spec(spec); spec.loader.exec_module(p)
tag = world.replace(":", "-") + os.environ.get("TAG", ""); out = f"{folder}/{tag}"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out); p.KEPT = out
shutil.copy(f"{here}/possess-worlds.py", folder); sock = f"{folder}/{tag}.sock"
box = subprocess.Popen(["podman", "run", "--rm", "--name", f"possess-{tag}", "--network", "none", "--cpus", "2", "-e", "TURN=" + os.environ.get("TURN", "1"), "-e", "LAG=" + os.environ.get("LAG", "3"), "--security-opt", "label=disable", "-v", f"{folder}:/w", "docker.io/library/python:3.12-slim", "python", "/w/possess-worlds.py", world, f"/w/{tag}.sock"], stdout=subprocess.PIPE, text=True)
if box.stdout.readline().strip() != "ready": sys.exit("the pretend game didn't start")
s = socket.socket(socket.AF_UNIX); os.chdir(folder); s.connect(tag + ".sock"); f, lock = s.makefile("rwb"), threading.Lock()
def tell(*w):
    with lock: f.write((" ".join(map(str, w)) + "\n").encode()); f.flush(); return json.loads(f.readline())
class Hands(p.Hands):
    def open(self): pass
    def guard(self): pass
    def set(self, b, down): tell("set", b, int(down))
    def stick(self, which, x, y): tell("stick", which, x, y)
class Eyes(p.Eyes):
    def open(self): pass
    def grab(self):
        time.sleep(.015)                # what gamescope takes
        with lock:
            f.write(b"look\n"); f.flush(); n, w, h = struct.unpack("<III", f.read(12)); return f.read(n), w, w, h
class Clock(p.Time):
    def __init__(self): super().__init__(1)
    def stop(self):
        if not self.stopped: self.stopped = True; tell("stop")
    def go(self):
        if self.stopped: self.stopped = False; tell("go")
if __name__ == "__main__":
    hands, eyes = Hands(), Eyes(); run = p.Possession(os.environ.get("GAME", "Freedoom: Phase 1" if world.startswith("doom") else "The Frozen Pass (a small unknown game)"), wish, hands, eyes, Clock(), front=lambda: "1", minutes=minutes, study="STUDY" in os.environ, log=open(f"{out}/log.jsonl", "w"))
    keep = p.Shot.jpeg; count = [0]
    def jpeg(self, *a, **k):
        d = keep(self, *a, **k); count[0] += 1; open(f"{out}/{count[0]:03d}.jpg", "wb").write(d); return d
    p.Shot.jpeg = jpeg
    try: end = run.play(); print("END:", end); print("TRUTH:", tell("truth"), flush=True); print("LEARNED:", run.notes.d["learned"]); print("SPEED:", run.body.speed, run.body.least)
    finally: s.close(); box.terminate(); box.wait(20)
