"""There is only one Naberius: who has him, the tear on both devices at once, and that he's never nowhere. See class One in tools/legion.py.
Usage: legion-one.py [-v] [name of a test ...]"""
import contextlib, json, os, re, subprocess, sys, threading, time, types
sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from legion_rig import *

L.playing, L.at_home = (lambda *_: False), (lambda: True)
NEW = {"clock", "tears", "he", "in", "has"}


def one(w):
    """What the Naberius on the Go's desktop reads."""
    return L.read(f"{w.at}/go/state/one.json", {}) or {}


def wait(me, r=None, new="&live=1&sight=0", quick=True):
    return me.ask("GET", f"/wait?after={r['now'] if r else 0}&of={r['of'] if r else ''}&v=1{new}{'&quick=1' if quick else ''}", hold=60)


def held(me, r, new):
    """An open line: (what it brought, when)."""
    out = []

    def ask():
        with contextlib.suppress(L.Away, L.No):     # the PC goes
            out.append((wait(me, r, new, quick=False), time.monotonic()))
    threading.Thread(target=ask, daemon=True).start(); time.sleep(.3)
    return out


def calls():
    w = World("calls", "go", "thor"); app, box = w.app(), w.look("box"); say = lambda me, at, **k: me.ask("POST", "/he", {"at": at, **k})
    want("nobody has him: everybody shows him", (wait(app)["he"], until(lambda: one(w)), one(w)["at"]), ("", {"at": "", "tears": []}, ""))
    want("the app is opened", say(app, "thor"), {"he": "thor"})
    want("then he isn't on the Go", until(lambda: one(w)["at"] == "thor")); want("and here in the app", wait(app)["he"], "thor")
    want("the Go can't let go of him for the Thor", (say(w.heads["go"], ""), one(w)["at"]), ({"he": "thor"}, "thor"))
    want("called on the Go", say(w.heads["go"], "go"), {"he": "go"}); want("he's here at once", until(lambda: one(w)["at"] == "go")); want("and the app knows", wait(app)["he"], "go")
    want("the app is left, but it doesn't have him any more", say(app, ""), {"he": "go"})
    want("the window on the PC is opened", (box.he(True), until(lambda: one(w)["at"] == "box")), ({"he": "box"}, True))
    want("the last call counts", (say(app, "thor"), box.copies(one=True)["he"], box.he(False)), ({"he": "thor"}, "thor", {"he": "thor"}))
    want("the app lets him go: he's everywhere again", (say(app, ""), until(lambda: one(w)["at"] == ""), box.copies(one=True)["he"]), ({"he": ""}, True, ""))
    # On the Go he can sit on the desktop or in the window there
    see = w.look("go"); want("called into the window on the Go", (see.he(True), until(lambda: one(w)["at"] == "window"), wait(app).get("in")), ({"he": "go", "in": "window"}, True, None))
    want("back to the desktop", (say(w.heads["go"], "go"), until(lambda: one(w)["at"] == "go"), "in" in see.copies(one=True)), ({"he": "go"}, True, False)); want("closing that window doesn't take him from there", see.he(False), {"he": "go"})
    want("nobody calls him for somebody else", [no(say, me, at) for me, at in ((app, "go"), (app, "app"), (w.heads["go"], "thor"), (w.heads["go"], "box"), (w.boxed(), "go"), (app, None), (app, 1))], ["he"] * 7); want("not without a key", raw(w, "POST", "/he", b'{"at":"go"}')[0], 401)
    key = w.box.visit(re.search(r"k=(.*)", w.box.link()["link"])[1]); own = {"Cookie": f"legion={key}", "Origin": f"http://127.0.0.1:{w.port}", "Content-Type": "application/json"}; want("nor from the phone's page", raw(w, "POST", "/he", b'{"at":"phone"}', own)[0], 400)
    say(app, "thor"); w.box.unpair("app"); want("the app is unlinked: he's free", until(lambda: one(w)["at"] == "")); w.close()


def gone():
    """Never nowhere."""
    w = World("gone", "go", "thor"); app = w.app(); L.One.GONE = 1.2
    out = held(app, wait(app), "&live=1&sight=0"); app2 = w.head("thor"); app2.key, app2.head, app2.box = app.key, "app", app.box; app2.ask("POST", "/he", {"at": "thor"}); until(lambda: out)
    want("its open line hears it", out and out[0][0]["he"], "thor"); began = time.monotonic(); want("he's away", until(lambda: one(w)["at"] == "thor"))
    want("the app is gone without a word: 1.2 s later he's here, and nobody had to ask", (until(lambda: one(w)["at"] == "", 5), 1 < time.monotonic() - began < 2.2), (True, True))
    # as long as its line is open he stays there
    r = wait(app); app2.ask("POST", "/he", {"at": "thor"}); r = wait(app); out = held(app, r, "&live=1&sight=0"); time.sleep(2); want("with an open line he stays", (one(w)["at"], out), ("thor", []))
    # A window that is killed can't let him go any more, and its line hangs open at the PC
    window = subprocess.Popen([sys.executable, "-I", "-c", """if 1:
        import importlib.util, sys
        made = importlib.util.spec_from_file_location("legion", sys.argv[1]); L = importlib.util.module_from_spec(made); sys.modules["legion"] = L; made.loader.exec_module(L)
        me = L.here_on_pc(sys.argv[2]); me.box = "127.0.0.1:" + sys.argv[3]; look = L.Look(me, own=True); look.he(True); print("here", flush=True); r = look.copies(one=True)
        while True: r = look.copies(after=r["now"], of=r["of"], hold=True, one=True)""", path, f"{w.at}/box/state", str(w.port)], stdout=subprocess.PIPE, text=True, env={**os.environ, "NABERIUS_LEGION": f"{w.at}/box/state"})
    want("a window has him", (window.stdout.readline(), until(lambda: one(w)["at"] == "box")), ("here\n", True)); time.sleep(1.5); want("and keeps him while it's open", (one(w)["at"], w.box.one.lines["box", True]), ("box", 1))
    window.kill(); window.wait(); began = time.monotonic(); want("it's killed: he's here some seconds later, not after a minute", (until(lambda: one(w)["at"] == "", 20), time.monotonic() - began < 8), (True, True))
    w.off(); want("the PC goes: he's here", until(lambda: one(w)["at"] == "", 8)); w.on(); want("it's back and knows nothing: he's here", (until(lambda: w.heads["go"].known["online"], 20), one(w)["at"]), (True, ""))
    app = w.app(); app.ask("POST", "/he", {"at": "thor"}); r = wait(app); keep_ = held(app, r, "&live=1&sight=0"); want("away again", until(lambda: one(w)["at"] == "thor", 15)); w.sleep("go"); want("the Go's own service ends: he's here", one(w)["at"], "")
    # The Go has him, and then a game begins, or Game Mode
    for name, what in (("a game runs", "playing"), ("Game Mode, only the emblem is there", "at_home")):
        w.wake("go"); go_ = w.heads["go"]; go_.ask("POST", "/he", {"at": "go"}); time.sleep(.3); want("the Go has him", w.box.one.place, ("go", False)); old = getattr(L, what); setattr(L, what, lambda *_: what == "playing")
        w.box.one.went("box", "go"); want(f"{name}: he's let go", until(lambda: w.box.one.place is None)); setattr(L, what, old); w.sleep("go"); w.box.one.torn.clear()
    L.One.GONE = 30; w.close()


def tears():
    w = World("tears", "go", "thor"); app, me = w.app(), w.look("box"); put(w.home("go", "Secret name.txt"), "x" * 5000); r = wait(app); got = held(app, r, "&live=1&sight=0"); began = time.time() * 1000
    first = lambda: next((t for t in one(w).get("tears", [])), None); w.copied(me, "go:/Secret name.txt", "thor:/Downloads"); t = until(first); want("it's told on the Go", bool(t)); a = until(lambda: wait(app, r)["tears"])[0]
    want("and in the app: the same one", (t["id"], t["from"], t["to"], set(a)), (a["id"], "go", "thor", {"id", "from", "to", "at_ms"}))
    want("ahead, and by one clock", (0 < t["ms"] - began < 3000, abs(t["ms"] - a["at_ms"]) < 60), (True, True)); want("no name in it", "Secret" in json.dumps([one(w), a]), False)
    # An app that has the news already isn't told twice; one that comes much later isn't told at all
    now = wait(app); want("once", wait(app, now)["tears"], []); time.sleep(2.2); want("too late to be worth it", wait(app)["tears"], [])
    ahead = []; old = L.One.went
    def went(self, *a):
        n = len(self.tears); old(self, *a)
        ahead.append((*a, self.tears[-1]["at_ms"] - self.box.clock() if len(self.tears) != n or self.tears else None))
    L.One.went = went; w.box.one.torn.clear()
    for n in range(12):
        put(w.home("go", f"row/{n}.txt"), f"{n}")
    jobs = me.copy([f"go:/row/{n}.txt" for n in range(12)], "box:/Downloads"); want("they came", {(w.job(j["id"])["state"], w.job(j["id"])["words"]) for j in jobs}, {("done", "")}); time.sleep(.3)
    want("a row of files is one tear, when the last is there", [a[:2] for a in ahead], [("go", "box")]); want("400 ms ahead", 350 < ahead[0][2] <= 400); ahead.clear()
    w.copied(me, "box:/Downloads/0.txt", "box:/"); until(lambda: ahead, 5); want("a copy on the PC itself tears nothing", ahead and ahead[0][0] == ahead[0][1] and len(w.box.one.mine("box")) < 2, True)
    # What is sent the old way, and what an errand found
    w.box.one.torn.clear(); w.box.one.tears.clear(); L.do_send(w.heads["go"], w.home("go", "Secret name.txt"), "thor"); want("sent from the Go to the Thor", until(lambda: [(t["from"], t["to"]) for t in w.box.one.tears], 15), [("go", "thor")])
    w.box.one.torn.clear(); w.box.one.tears.clear(); L.do_send(w.heads["go"], w.home("go", "Secret name.txt"), "my pc"); want("sent to the PC", until(lambda: [(t["from"], t["to"]) for t in w.box.one.tears], 15), [("go", "box")])
    # Never while a game runs
    time.sleep(.6); L.playing = lambda *_: True; before = [t["id"] for t in one(w).get("tears", [])]; w.box.one.torn.clear(); w.box.one.went("thor", "go"); time.sleep(.6); want("a game runs on the Go: it hears of none", [t["id"] for t in one(w).get("tears", []) if t["id"] not in before], []); want("though there was one", w.box.one.tears[-1]["to"], "go"); L.playing = lambda: False
    w.box.one.torn.clear(); w.box.one.went("thor", "go"); want("afterwards it does", until(lambda: any(t["to"] == "go" for t in one(w).get("tears", []))))
    L.One.went = old; logs = b"".join(get(os.path.join(r_, n)) or b"" for r_, _, names in os.walk(w.at) for n in names if n == "log.txt"); want("nothing of it in the log", [x for x in (b"tear", b'"he"', b"/he") if x in logs], []); w.close()


def has():
    """What he has: the staff, the grand staff or the gauntlet, the same on every device. The scene is in the app, see has.js."""
    w = World("has", "go", "thor"); app, go_, box = w.app(), w.heads["go"], w.look("box"); rec = lambda n, what="grand", bat=4, at=10**12, i="a", run=1: {"n": n, "what": what, "run": run, "bat": bat, "at": at, "id": i * 16}
    say = lambda r: app.ask("POST", "/has", {"has": r})["has"]; disk = lambda d: L.read(f"{w.at}/{d}/state/has.json")
    want("nobody has shot: the old staff, everywhere", (wait(app)["has"], box.copies(one=True)["has"], disk("box")), (None, None, None))
    r = wait(app); out = held(app, r, "&live=1&sight=0"); one_ = rec(1); want("the app has shot: the PC has it", (say(one_), disk("box")), (one_, one_)); want("an open line hears it at once", until(lambda: out and out[0][0]["has"], 3), one_)
    want("the Go has it on its own disk, for when the PC is off", until(lambda: disk("go") == one_, 5)); want("and the windows", box.copies(one=True)["has"], one_)
    # Two that were apart, and both have shot: which one is heard of first makes no difference
    a, b = rec(2, "grand", 1, 10**12 + 5, "b"), rec(2, "gauntlet", 6, 10**12 + 9, "a"); want("the later one of two counts", (say(a), say(b), say(a)), (a, b, b)); want("one bat is missing, everywhere the same", until(lambda: disk("go") == b == disk("box"), 5)); want("the more often shot, whatever the clock says", say(rec(3, at=7)), rec(3, at=7)); want("the same moment: then chance", (say(rec(3, at=7, i="c")), say(rec(3, at=7, i="b")))[1], rec(3, at=7, i="c"))
    last = rec(3, at=7, i="c"); turn = w.box.turn; say(last); want("said twice, told once", w.box.turn, turn)
    want("nonsense changes nothing", [say(x) for x in (None, 1, [], {}, {**last, "n": 0}, {**last, "n": True}, {**last, "n": 10**10}, {**last, "n": 9.0}, {**last, "n": 9, "what": "../x"}, {**last, "n": 9, "bat": -1}, {**last, "n": 9, "id": "x" * 16}, {k: v for k, v in last.items() if k != "at"})], [last] * 12); want("nor is more kept than belongs in it", say({**last, "n": 4, "more": "x" * 999}), {**last, "n": 4})
    want("a word that only a newer version knows is passed on", say(rec(5, "scythe"))["what"], "scythe"); want("only the app says what he has", [no(m.ask, "POST", "/has", {"has": rec(9)}) for m in (go_, w.boxed())], ["nothing"] * 2); want("not without a key", raw(w, "POST", "/has", b'{"has":null}')[0], 401)
    w.off(); w.on(); app = w.app(); want("the PC has started anew: it's still his", wait(app)["has"], rec(5, "scythe")); open(f"{w.at}/box/state/has.json", "w").write("{"); w.off(); w.on(); app = w.app(); want("its file is broken: the old staff", wait(app)["has"], None); want("until the app says it again", app.ask("POST", "/has", {"has": rec(5)})["has"], rec(5))
    # An empty or broken note is said once in the log and put aside. None at all, as after an update from a version before it, isn't worth a word
    note, says = f"{w.at}/box/state/has.json", lambda: (get(f"{w.at}/box/state/log.txt") or b"").count(b"what he has: the note about it was damaged"); want("the log has said that", says(), 1)
    for n, junk in enumerate(("", "null", "[]", '{"n": 1}', "\0\0\0")):
        w.off(); put(note, junk); w.on(); app = w.app(); want(f"the note is {junk!r}: the old staff, and one line about it", (wait(app)["has"], says()), (None, n + 2)); w.off(); w.on(); app = w.app(); want("not again at the next start", (wait(app)["has"], says()), (None, n + 2))
    w.off(); os.remove(note + ".broken"); w.on(); app = w.app(); want("no note: not a word", (wait(app)["has"], says(), os.path.exists(note)), (None, 6, False)); w.close()


def olds():
    """A device that doesn't know of it never hears of it: no word, and it isn't even woken."""
    w = World("olds", "thor"); app = w.app(); w.sleep("thor"); old = w.head("thor")          # its own line would push this one out
    for name, new in (("Termux", ""), ("an app from before", "&live=1")):
        r = wait(app if new else old, None, new); want(f"{name}: not a word", NEW & set(r), set()); out = held(app if new else old, r, new); w.box.one.set(("go", False)); w.box.one.torn.clear(); w.box.one.went("go", "thor"); time.sleep(.6)
        want(f"{name}: not even woken", out, [])
    want("the window from before", NEW & set(w.look("box").copies()), set())
    # and a PC that doesn't know it
    L.Ear.route, route = (lambda self, post, part, *a: (_ for _ in ()).throw(L.No(404, "nothing")) if part == ["he"] else route(self, post, part, *a)), L.Ear.route
    want("an older PC says it doesn't know the way", no(app.ask, "POST", "/he", {"at": "thor"}), "nothing"); L.Ear.route = route; w.close()
    f = f"{top}/none.json"; h = L.Here(types.SimpleNamespace(path=lambda n: f)); h.tell("thor"); h.take({"v": 1, "now": 3}); want("and the Go keeps him then", L.read(f), {"at": "", "tears": []})
    h.take({"he": "thor", "tears": [None, 7, {"from": "go", "to": "thor"}, {"id": 1, "from": "go", "to": "thor", "at_ms": "x"}], "clock": None}); want("nonsense in it does no harm", L.read(f), {"at": "thor", "tears": []})


def command():
    """What the Naberius of the desktop calls."""
    w = World("command", "go"); app = w.app(); app.ask("POST", "/he", {"at": "thor"}); env = {**os.environ, "NABERIUS_LEGION": f"{w.at}/go/state"}
    run_ = lambda *a: (lambda p: (p.returncode, p.stdout + p.stderr))(subprocess.run([sys.executable, "-I", path, *a], env=env, capture_output=True, text=True, timeout=30))
    want("called", (run_("he", "here"), w.box.one.place), ((0, ""), ("go", False))); want("let go", (run_("he"), w.box.one.place), ((0, ""), None)); w.off(); want("no PC: no word about it", run_("he", "here"), (0, "")); w.sleep("go")


go((calls, gone, tears, has, olds, command), "there is only one Naberius")
