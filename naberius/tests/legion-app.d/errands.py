"""What the PC tells the Thor's app, out of the real legion.py: one errand in each state with its question and the notes, three later news, and the Ledger with one entry of each kind. For errands.mjs. errands.py LEGION.PY"""
import importlib.util, json, os, shutil, sys, tempfile, threading, time
sys.dont_write_bytecode = True; top = tempfile.mkdtemp(prefix="legion-errands-"); os.environ.update(HOME=top, USERPROFILE=top, NABERIUS_LEGION_ALONE="1")
spec = importlib.util.spec_from_file_location("legion", sys.argv[1]); L = importlib.util.module_from_spec(spec); sys.modules["legion"] = L; spec.loader.exec_module(L)
go = {}


class Errand:
    def __init__(self, job, folder, hooks): self.words, self.hooks, self.end = job["words"], hooks, go.setdefault(job["words"], threading.Event())
    def stop(self): self.end.set()
    def run(self):
        if "disk" in self.words: return {"ok": False, "problem": "The disk is full."}
        if "list" in self.words: return {"ok": True, "words": "They said " + self.hooks.ask("Replace the file list.txt in Music?", "C:\\Music\\list.txt\nsong one")}
        if "photos" not in self.words: self.hooks.doing("Looking through Pictures"); self.end.wait(60)
        return {"ok": True, "words": "Twelve photos are on your Thor."}


def until(what, end=20):
    end += time.monotonic()
    while not what():
        if time.monotonic() > end: raise SystemExit("the PC's part didn't get there")
        time.sleep(.01)


box = L.Box(os.path.join(top, "state"), port=0, mind=type("Mind", (), {"Errand": Errand, "may_send": staticmethod(lambda *_: "")}), folder=os.path.join(top, "Legion"), alone=True)
try:
    box.keys.update({h: {"key": h * 20, "since": 1} for h in ("app", "thor", "go")}); news, age = [], 9000
    def give(words, state, head="thor"):
        global age
        age -= 1000; e = box.give(head, {"id": f"{age:016d}", "words": words, "age": age}); until(lambda: box.errands[e["id"]]["state"] == state and (state != "working" or box.errands[e["id"]]["doing"])); return e["id"]
    def tell(): news.append(box.wait("app", "app" * 20, {"live": "1", "quick": "1", "v": str(L.V), "of": box.of, "after": str(news[-1]["now"] if news else 0)}))
    give("Send me the photos", "done"); give("Fill the disk", "failed"); off = give("Look for the lease", "working"); box.stop(off); until(lambda: box.errands[off]["state"] == "stopped")
    asked, one, two, last = give("Write the list", "asking"), give("Sort the pictures", "working"), give("Tidy up", "working", "go"), give("Find the film", "waiting")
    box.vessel.remember("The console is in the living room", "thor"); box.vessel.remember("The cat is called Nib", "go"); box.vessel.remember("The lease ends in April", "thor"); box.vessel.forget("lease"); tell()
    go["Sort the pictures"].set(); until(lambda: box.errands[one]["state"] == "done" and box.errands[last]["state"] == "working"); tell()
    box.vessel.forget("console"); box.vessel.remember("The bike is in the cellar", "thor"); tell()
    box.answer(asked, {"question": box.errands[asked]["question"]["id"], "words": "yes"}); until(lambda: box.errands[asked]["state"] == "done"); tell()

    def copy(name, to="thor:/Download", **last):
        j = box.desk.new(os.urandom(8).hex(), f"go:/Videos/{name}", to, "app", "app", **{"as": "", **({"group": last.pop("group")} if "group" in last else {})})
        if last: box.desk.change(j, state="going", size=5000, done=10); box.desk.change(j, **last)
        return j
    copy("waits.mp4"); copy("goes.mp4", state="going", done=20); copy("stops.mp4", state="stopped", ended=1, words="You stopped it."); copy("breaks.mp4", state="failed", ended=1, words="It broke off. Your Thor went away.")
    copy("came.mp4", state="done", ended=1, at="thor:/Download/came.mp4"); copy("again.mp4", state="done", ended=1, at="thor:/Download/again (2).mp4"); copy("Trip", state="done", ended=1, kind="folder", files=30, at="thor:/Download/Trip (2)")
    for n in range(12): copy(f"{n}.jpg", "thor:/Pictures/Lake", group="a" * 16 + "-all", state="done", ended=1, at=f"thor:/Pictures/Lake/{n}.jpg")
    for name, source, to in (("from the phone.jpg", "phone", "box"), ("sent.txt", "go", "thor")):
        with open(os.path.join(top, name), "w") as f: f.write("x" * 100)
        box.desk.file(box.offer(os.path.join(top, name), [to], source))
    print(json.dumps({"news": news, "open": L.OPEN, "asked": asked, "ledger": box.desk.book.find({"most": "100"})}))
finally:
    box.bye.set(); [e.set() for e in go.values()]; time.sleep(.2); shutil.rmtree(top, ignore_errors=True)
