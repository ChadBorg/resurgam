"""Tries the door in the Go's file manager, without KDE: what it shows, copies up and down, the entries beside the owner's folders, and who doesn't get in."""
import os
rig = os.path.join(os.path.dirname(os.path.realpath(__file__)), "legion_rig.py"); exec(compile(open(rig).read(), rig, "exec"))
D = load("legion_door", os.path.join(here, "../tools/legion_door.py"))


class Visitor:
    """What legion/door/legion.cpp does."""
    def __init__(self, w):
        self.c = socket.socket(socket.AF_UNIX); self.c.settimeout(30); self.c.connect(w.door.at); self.f = self.c.makefile("rb")

    def say(self, _data=b"", **what):
        self.c.sendall(json.dumps(what).encode() + b"\n" + _data)

    def line(self):
        while True:
            l = self.f.readline()
            o = json.loads(l) if l else {}
            if "still" not in o:
                return o

    def ask(self, do, **what):
        """All lines of the answer, the bytes put together."""
        self.say(do=do, **what)
        out, data = [], b""
        while True:
            o = self.line()
            if "data" in o:
                data += self.f.read(o["data"])
            out.append(o)
            if not o or "end" in o or "no" in o or do in ("stat", "open", "read", "free"):
                return out, data

    def names(self, at):
        out, _ = self.ask("list", at=at)
        return [i.get("show") or i["name"] for o in out for i in o.get("items", [])] if "end" in out[-1] else out[-1]["no"]

    def last(self, do, **what):
        o = self.ask(do, **what)[0][-1]
        return "done" if "end" in o else o.get("no", o)

    def gone(self):
        self.c.close(); self.f.close()


def house(name):
    w = World(name, "go", "thor"); w.door = w.heads["go"].door
    if w.door:
        w.door.close()
    w.heads["go"].door = w.door = D.Door(w.heads["go"], L, f"{run}/{name}/door", check=False).open()
    return w


def looking():
    w = house("looking"); B, T, H = w.home("box"), w.home("thor"), w.home("go"); v = Visitor(w)
    put(f"{B}/Films/f.bin", random.randbytes(9_000_000), 1_600_000_000); put(f"{B}/a b#c%.txt", "hello"); put(f"{B}/two\nlines.txt", "x"); put(f"{B}/.ssh/id", "SECRET"); put(f"{w.at}/box/card/Games/g.zip", "g")
    want("the top", v.names("/"), ["Mother Box", "Thor", "Passed through Legion"]); want("the PC, with its other disk", sorted(v.names("/box")), sorted(["Downloads", "Films", "a b#c%.txt", "two lines.txt", "CARD"])); want("on the disk", v.names("/box/+CARD/Games"), ["g.zip"])
    want("how full it really is", v.ask("free", at="/box/Films")[0][0]["total"], shutil.disk_usage(B).total); about = w.desk.eyes.about; w.desk.eyes.about = lambda a: {k: x for k, x in about(a).items() if k != "disk"}; want("one that doesn't say how big its disk is: no bar", v.last("free", at="/box/Films"), "other way"); w.desk.eyes.about = about
    want("one thing", v.ask("stat", at="/box/Films/f.bin")[0][0], {"name": "f.bin", "folder": False, "size": 9_000_000, "time": 1_600_000_000}); want("a device", (v.ask("stat", at="/thor")[0][0]["show"], v.ask("stat", at="/")[0][0]["folder"]), ("Thor", True))
    want("what isn't there, what is private, and what is no device", [v.last("stat", at=p) or v.names(p) for p in ("/box/none", "/box/.ssh/id", "/go/x", "/../etc/passwd", "/box/../../x")], ["nothing"] * 5); want("nor listed", [v.names(p) for p in ("/box/.ssh", "/nobody", "/box/a b#c%.txt")], ["nothing"] * 3)
    out, data = v.ask("get", at="/box/a b#c%.txt"); want("read", (out[0], data, out[-1]), ({"size": 5}, b"hello", {"end": 1})); want("a folder isn't read", v.last("get", at="/box/Films"), "folder")
    # A film, with jumps
    whole = get(f"{B}/Films/f.bin"); want("opened", v.ask("open", at="/box/Films/f.bin")[0][0], {"size": 9_000_000}); seek = lambda to: v.ask("seek", to=to)[0][0]; piece = lambda n: v.ask("read", size=n)[1]
    want("the beginning", piece(1000) == whole[:1000]); seek(8_999_990); want("the end", piece(1000), whole[-10:]); want("behind the end", piece(10), b""); seek(5_000_000); got = b"".join(piece(65536) for _ in range(40)); want("and on from the middle", got == whole[5_000_000:5_000_000 + 40 * 65536]); seek(5_000_100); want("a little back", piece(5) == whole[5_000_100:5_000_105]); v.last("close")
    reads = []; read = w.desk.eyes.read; w.desk.eyes.read = lambda a: reads.append(a.get("size", 0)) or read(a)
    with open(f"{B}/Films/big.mp4", "wb") as f:
        f.truncate(3 << 30)
    v.ask("open", at="/box/Films/big.mp4"); seek((3 << 30) - 100); piece(100); v.last("close"); time.sleep(.1); want("a film of 3 GB doesn't come over as a whole", sum(reads) < 20 << 20); w.desk.eyes.read = read
    want("changed while it's open", (v.ask("open", at="/box/Films/f.bin")[0][0]["size"], put(f"{B}/Films/f.bin", "short") and v.last("read", size=10)), (9_000_000, "changed")); v.last("close")
    # The PC goes away
    v.names("/passed"); v.last("down", **{"from": "/box/a b#c%.txt", "to": f"{H}/one.txt"}); until(lambda: len(w.heads["go"].own_book.all) == 1 and next(iter(w.heads["go"].own_book.all.values()))["state"] == "done"); w.door.text = (-1e9, b""); w.off(); t = time.monotonic(); o = v.ask("list", at="/box")[0][-1]
    want("the PC is off: said at once, in words", (o["no"], o["words"], time.monotonic() - t < 3), ("away", "I can't reach the mother box right now. If it's asleep, tell Naberius: wake up the mother box.", True)); want("the devices are still there", v.names("/"), ["Mother Box", "Thor", "Passed through Legion"]); want("and the list can be read", v.ask("get", at="/passed/List.txt")[1].startswith(b"Passed through Legion\n") and b"a b#c%.txt, copied" in v.ask("get", at="/passed/List.txt")[1])
    v.gone(); w.sleep("go", "thor")


def copying():
    w = house("copying"); B, T, H = w.home("box"), w.home("thor"), w.home("go"); v, look = Visitor(w), w.look("box")
    data = random.randbytes(12_000_000); put(f"{B}/Films/f.bin", data, 1_600_000_000)
    rows = lambda: [(e["name"], e["from"], e["to"], e["state"], e["files"], e["by"]) for e in look.ledger()["entries"]]
    out, _ = v.ask("down", **{"from": "/box/Films/f.bin", "to": f"{H}/f.bin"}); want("down: whole, with its date", (out[0], out[-1], get(f"{H}/f.bin") == data, os.path.getmtime(f"{H}/f.bin")), ({"size": 12_000_000}, {"end": 1}, True, 1_600_000_000))
    want("in the list, with both ends", until(lambda: rows() == [("f.bin", "box", "go", "done", 1, "files")] and [(e["from_at"], e["to_at"], e["who"], e["size"]) for e in look.ledger()["entries"]]), [("box:/Films/f.bin", "go:/f.bin", "you, in the Go's file manager", 12_000_000)])
    want("there is one of that name", v.last("down", **{"from": "/box/Films/f.bin", "to": f"{H}/f.bin"}), "exists"); put(f"{H}/f.bin", "mine"); want("the owner says overwrite, here on his own Go", (v.last("down", **{"from": "/box/Films/f.bin", "to": f"{H}/f.bin", "over": True}), get(f"{H}/f.bin") == data), ("done", True))
    # Up. "done" only when it is whole over there: Dolphin deletes the owner's own file after that, if it's a move
    put(f"{H}/up.bin", data); os.makedirs(f"{T}/Movies"); at_end = []; end = D.Guest.do_up
    def watched(self, a):
        say = self.say; self.say = lambda *d, **k: (at_end.append(get(f"{T}/Movies/up.bin") == data) if "end" in k else 0, say(*d, **k))[1]; return end(self, a)
    D.Guest.do_up = watched; want("up", v.last("up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/up.bin"}), "done"); D.Guest.do_up = end; want("whole before that is said", at_end, [True])
    want("never over another one", (v.last("up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/up.bin"}), v.last("up", **{"from": f"{H}/f.bin", "to": "/thor/Movies/up.bin", "over": True}), get(f"{T}/Movies/up.bin") == data), ("exists", "stays", True))
    put(f"{H}/.private/x", "from a hidden folder"); want("one that lies where the others can't look", (v.last("up", **{"from": f"{H}/.private/x", "to": "/thor/Movies/given.txt"}), get(f"{T}/Movies/given.txt"), os.listdir(f"{w.at}/box/state/store")), ("done", b"from a hidden folder", []))
    put(f"{H}/mod.dll", "x"); os.makedirs(f"{B}/Games"); o = v.ask("up", **{"from": f"{H}/mod.dll", "to": "/box/Games/mod.dll"})[0][-1]; want("a program lands in Legion's folder, and the file manager doesn't believe it's beside the game", (o.get("no"), o.get("words"), get(f"{B}/Documents/Legion/mod.dll")), ("stays", "mod.dll: Programs only go into Legion's own folder over there, so nothing can slip one in beside your games. It has arrived, in Mother Box/Documents/Legion, and yours is still here.", b"x")); want("and the list knows that it arrived", until(lambda: rows()[0][:4] == ("mod.dll", "go", "box", "done")))
    put(f"{H}/desktop.ini", "x"); want("which file it is about", v.ask("up", **{"from": f"{H}/desktop.ini", "to": "/box/Games/desktop.ini"})[0][-1].get("words", "")[:13], "desktop.ini: ")
    want("the top is no place for files", v.last("up", **{"from": f"{H}/up.bin", "to": "/up.bin"}), "stays"); o = v.ask("up", **{"from": f"{H}/up.bin", "to": "/box/.ssh/up.bin"})[0][-1]; want("nor a private one, as if there were none", (o.get("no"), "There's no folder" in o.get("words", ""), os.path.exists(f"{B}/.ssh")), ("broken", True, False)); want("nor a private name", v.last("up", **{"from": f"{H}/up.bin", "to": "/box/passwords.txt"}), "stays")
    # No room, off in the middle, stopped: never "done"
    room, L.room = L.room, lambda at: 1000 if at.startswith(T) else room(at); o = v.ask("up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/full.bin"})[0][-1]; L.room = room; want("no room", (o.get("no"), "isn't enough room" in o.get("words", ""), "full.bin" in os.listdir(f"{T}/Movies")), ("full", True, False))
    w.heads["thor"].pace.most = lambda: 8e6; v.say(do="up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/cut.bin"}); until(lambda: any(j["part"] and j["state"] == "going" for j in w.desk.jobs.values())); v.gone(); want("the file manager was closed in the middle", until(lambda: not [f for f in os.listdir(f"{T}/Movies") if "cut" in f or "legion" in f] and not [j for j in w.desk.jobs.values() if j["state"] in L.Desk.OPEN]))
    v = Visitor(w); v.say(do="up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/off.bin"}); until(lambda: any(j["part"] and j["state"] == "going" for j in w.desk.jobs.values())); w.off(); t = time.monotonic(); o = v.line()
    while o and "no" not in o and "end" not in o:
        o = v.line()
    want("the PC goes off in the middle: said, not swallowed", (o.get("no"), time.monotonic() - t < 25), ("away", True)); w.on(); [h.poke() for h in w.heads.values()]; until(lambda: all(h.known["online"] for h in w.heads.values()) and w.box.polls["go"] and w.box.polls["thor"]); w.heads["thor"].pace.most = lambda: 0
    put(f"{B}/slow.bin", random.randbytes(30_000_000)); until(lambda: isinstance(no(look.list, "thor:/"), dict)); v = Visitor(w); read = w.desk.eyes.read; w.desk.eyes.read = lambda a: time.sleep(.3) or read(a); v.say(do="down", **{"from": "/box/slow.bin", "to": f"{H}/slow.bin"}); until(lambda: [f for f in os.listdir(H) if f.startswith(".legion")]); v.gone(); want("down, and closed in the middle: nothing is left", until(lambda: not [f for f in os.listdir(H) if "legion" in f or "slow" in f])); w.desk.eyes.read = read
    # Many in one go are one entry, and one for the app to show
    time.sleep(.8); look.clear(); app_ = w.app(); seen = set(); v = Visitor(w); [b.__setattr__("last", -1e9) for b in w.door.batches.values()]
    for n in range(40):
        put(f"{B}/Rome/{n}.jpg", str(n) * 10)
    for n in range(40):
        v.last("down", **{"from": f"/box/Rome/{n}.jpg", "to": f"{H}/Pictures/{n}.jpg" if os.makedirs(f"{H}/Pictures", exist_ok=True) is None else ""}); seen |= {j["id"] for j in app_.ask("GET", "/look/copies?after=0")["copies"] if j["state"] == "going" or j["name"].startswith("40")}
    want("40 files are one entry", until(lambda: rows() == [("40 files from Rome", "box", "go", "done", 40, "files")] and [(e["from_at"], e["to_at"], e["say"]) for e in look.ledger()["entries"]]), [("box:/Rome", "go:/Pictures", "40 files from Rome, copied from the mother box to your Go")]); want("and one letter on the Thor", len(seen), 1)
    want("the folders of a folder that can't be called so there", (v.last("mkdir", at="/box/Downloads/a:b"), v.last("mkdir", at="/box/Downloads/a:b/in?"), v.last("up", **{"from": f"{H}/f.bin", "to": "/box/Downloads/a:b/in?/f*.bin"}), tree(f"{B}/Downloads")), ("done", "done", "done", ["a_b/", "a_b/in_/", "a_b/in_/f_.bin"])); want("one that is there", v.last("mkdir", at="/box/Rome"), "exists")
    # A program saves right into it
    v.say(do="put", to="/thor/Movies/saved.txt"); want("ready", v.line(), {"go": 1}); [v.say(b, data=len(b)) for b in (b"one ", b"two", b"")]
    while "end" not in (o := v.line()) and "no" not in o:
        pass
    want("saved", (o, get(f"{T}/Movies/saved.txt")), ({"end": 1}, b"one two")); v.say(do="put", to="/thor/Movies/half.txt"); v.line(); v.say(b"abc", data=3); v.gone(); time.sleep(.3); want("broken off: nothing of it", ("half.txt" in os.listdir(f"{T}/Movies"), os.listdir(f"{w.at}/go/state/door")), (False, []))
    # Stopped on another device
    v = Visitor(w); [b.__setattr__("last", -1e9) for b in w.door.batches.values()]; w.heads["thor"].pace.most = lambda: 5e6; v.say(do="up", **{"from": f"{H}/up.bin", "to": "/thor/Movies/stop.bin"}); j = until(lambda: next((j for j in app_.ask("GET", "/look/copies?after=0")["copies"] if j["name"] == "stop.bin" and j["state"] == "going" and j["done"]), None)); app_.ask("POST", f"/look/copy/{j['id']}/stop", {}); o = v.line()
    while o and "no" not in o and "end" not in o:
        o = v.line()
    want("stopped in the app", (o.get("no"), "stop.bin" in os.listdir(f"{T}/Movies"), rows()[0][:4]), ("stopped", False, ("stop.bin", "go", "thor", "stopped"))); v.gone(); w.close()


def passed():
    w = house("passed"); B, T, H = w.home("box"), w.home("thor"), w.home("go"); v, look = Visitor(w), w.look("box")
    put(f"{H}/mine.txt", "mine"); put(f"{B}/theirs.txt", "theirs"); put(f"{B}/Set/1", "1"); put(f"{B}/x\x1b[2J.txt", "x")
    for what, to in (("go:/mine.txt", "box:/Downloads"), ("box:/theirs.txt", "thor:/Downloads"), ("box:/Set", "go:/Downloads"), ("go:/mine.txt", "thor:/Downloads"), ("box:/x\x1b[2J.txt", "go:/Downloads")):
        w.copied(look, what, to)
    items = {i["name"]: i for o in v.ask("list", at="/passed")[0] for i in o.get("items", [])}
    want("what can be had, and the list", sorted(items), ["List.txt", "Set", "mine (2).txt", "mine.txt", "theirs.txt", "x[2J.txt"]); want("a click leads to where it is, here first", (items["mine.txt"]["to"], items["theirs.txt"]["to"], items["Set"]["to"]), (f"file://{H}/mine.txt", "legion:/thor/Downloads/theirs.txt", f"file://{H}/Downloads/Set"))
    want("and can be read and copied from there", (v.ask("get", at="/passed/theirs.txt")[1], v.last("down", **{"from": "/passed/theirs.txt", "to": f"{H}/t.txt"}), get(f"{H}/t.txt")), (b"theirs", "done", b"theirs"))
    text = v.ask("get", at="/passed/List.txt")[1].decode(); want("the list in words, newest first", (text.split("\n")[2:4], [l[12:] for l in text.split("\n")[4:-1]][:5]), (["", "Today"], ["x[2J.txt, copied from the mother box to your Go", "mine.txt, copied from your Go to your Thor", "Set (1 file), copied from the mother box to your Go" if "Set (1 file)" in text else "Set, copied from the mother box to your Go", "theirs.txt, copied from the mother box to your Thor", "mine.txt, copied from your Go to the mother box"]))
    os.unlink(f"{T}/Downloads/theirs.txt"); os.unlink(f"{B}/theirs.txt"); want("what is gone isn't shown", "theirs.txt" in v.names("/passed"), False); w.door.text = (-1e9, b""); want("but still in the list", "theirs.txt" in v.ask("get", at="/passed/List.txt")[1].decode()); v.gone(); w.close()


def stumbles():
    """One error while it listens doesn't close it for good."""
    w = house("stumbles"); store = f"{w.at}/go/state/door"; put(f"{store}/0123456789abcdef", "half"); put(f"{store}/note.txt", "x"); w.door.close()
    w.heads["go"].door = w.door = D.Door(w.heads["go"], L, f"{run}/stumbles/again", check=False).open(); want("halves of an earlier run are cleared away, and nothing else", os.listdir(store), ["note.txt"]); ear, fails = w.door.ear, [OSError(24, "Too many open files")]
    class Ear:
        def accept(self):
            c = ear.accept()
            if fails:
                c[0].close(); raise fails.pop()
            return c
        def __getattr__(self, name): return getattr(ear, name)
    w.door.ear = Ear(); Visitor(w).gone(); time.sleep(.2); v = Visitor(w); v.gone(); time.sleep(1.5)       # the first one is still taken by the ear as it was
    v = Visitor(w); v.c.settimeout(5)
    try: got = v.names("/")[:1]
    except OSError: got = "nobody answers"
    want("after an error at the door the next one gets in", got, ["Mother Box"]); v.gone(); w.close()


def strangers():
    """Who gets in. With real programs that are called like KDE's."""
    w = house("strangers"); put(w.home("box", "a.txt"), "x"); w.door.close(); w.door = D.Door(w.heads["go"], L, f"{run}/s/door").open(); v = Visitor(w); want("any other program", v.ask("list", at="/")[0][-1]["no"], "stranger"); v.gone()
    want("only the owner's account can reach it", (oct(os.stat(w.door.at).st_mode & 0o777), oct(os.stat(D.os.path.dirname(w.door.at)).st_mode & 0o777)), ("0o600", "0o700"))
    bin_ = f"{top}/bin"; os.makedirs(bin_, exist_ok=True); real = os.path.realpath(sys.executable)
    for n in ("kioworker", "dolphin", "kioclient", "claude", "gwenview", "kio-fuse"):
        shutil.copy(real, f"{bin_}/{n}")
    worker = "import socket, json, sys; c = socket.socket(socket.AF_UNIX); c.connect(sys.argv[1]); f = c.makefile('rb'); c.sendall(json.dumps({'do': 'put', 'to': sys.argv[2][1:]} if sys.argv[2][0] == '>' else {'do': 'list', 'at': sys.argv[2]}).encode() + b'\\n'); o = json.loads(f.readline()); print(o.get('no') or [i['name'] for i in o['items']])"
    app_ = "import socket, subprocess, sys; s = socket.socket(socket.AF_UNIX); s.bind(sys.argv[4]); s.listen(); print(subprocess.run([sys.argv[1], '-I', '-c', sys.argv[2], sys.argv[3], sys.argv[6], 'local:' + sys.argv[5]], capture_output=True, text=True).stdout.strip())"
    def visit(app, by=None, socket_=None, where="/box"):
        at = f"{run}/{app}{time.monotonic_ns()}.1.kioworker.socket"; line = [f"{bin_}/{app}", "-I", "-c", app_, f"{bin_}/kioworker", worker, w.door.at, at, socket_ or at, where]
        if by:
            line = [f"{bin_}/{by}", "-I", "-c", "import subprocess, sys; print(subprocess.run(sys.argv[1:], capture_output=True, text=True).stdout.strip())", *line]
        r = subprocess.run(line, capture_output=True, text=True, env={**os.environ, "PYTHONHOME": sys.base_prefix}); return r.stdout.strip() or r.stderr[-300:]
    above = L.above; L.above = lambda pid: [p for n, p in enumerate(above(pid)) if os.getpid() not in [q for q, _ in above(pid)[:n + 1]]]         # a Claude may have started this test
    good = "['Downloads', 'a.txt', '+CARD']"
    want("the file manager", visit("dolphin"), good); want("what is opened from it", visit("gwenview"), good); want("the program for commands", visit("kioclient"), "stranger"); want("a file manager that a Claude started", visit("dolphin", "claude"), "stranger"); put(w.home("box", "Films/f.srt"), "x"); want("the way for programs that know nothing of KDE leads only where the owner has been", (visit("kio-fuse", where="/box/Films"), visit("dolphin", where="/box/Films"), visit("kio-fuse", where="/box/Films"), visit("kio-fuse", where="/box/Downloads")), ("nothing", "['f.srt']", "['f.srt']", "nothing")); want("nor does it leave empty files there", (visit("kio-fuse", where=">/box/Films/new.txt"), os.listdir(w.home("box", "Films"))), ("stays", ["f.srt"])); want("a socket of nobody", visit("dolphin", socket_="/nowhere.1.kioworker.socket"), "stranger"); w.close()


def beside():
    """The entries in the file manager."""
    at, state = f"{top}/places/user-places.xbel", f"{top}/places/door.json"
    own = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xbel>
<xbel xmlns:bookmark="http://www.freedesktop.org/standards/desktop-bookmarks" xmlns:kdepriv="http://www.kde.org/kdepriv" xmlns:mime="http://www.freedesktop.org/standards/shared-mime-info">
 <info>  <metadata owner="http://www.kde.org"><GroupState-Places-IsHidden>false</GroupState-Places-IsHidden></metadata></info>
 <bookmark href="file:///home/somebody">
  <title>Home</title>
 </bookmark>
 <bookmark href="file:///run/media/K%C3%A4se"><title>Käse &amp; Co</title></bookmark>
 <separator/>
</xbel>
""".encode()
    want("no file yet: KDE makes it, not we", (D.show(["box"], state, at), os.path.exists(at)), (False, False)); put(at, own); os.chmod(at, 0o640)
    want("both are put in", D.show(["box", "passed"], state, at)); new = get(at); want("behind the owner's own", D.hrefs(new), ["file:///home/somebody", "file:///run/media/K%C3%A4se", "legion:/box", "legion:/passed"]); want("none of his bytes changed", new.startswith(own[:-len("</xbel>\n")]) and new.endswith(b"</xbel>\n")); want("nor who may read it", oct(os.stat(at).st_mode & 0o777), "0o640")
    want("only once", (D.show(["box", "passed"], state, at), get(at) == new), (False, True)); want("the Thor comes later", (D.show(["box", "thor", "passed"], state, at), D.hrefs(get(at))[-1]), (True, "legion:/thor"))
    put(at, re.sub(rb' <bookmark href="legion:/box">.*?</bookmark>\n', b"", get(at), flags=re.S)); want("taken out by the owner: it stays out", (D.show(["box", "thor", "passed"], state, at), "legion:/box" in D.hrefs(get(at))), (False, False))
    D.hide(state, at); want("leaving: ours are gone, his are as before", (get(at) == own, os.path.exists(state)), (True, False))
    for name, broken in {"broken": own[:-9], "empty": b"", "no places": b"<html></html>"}.items():
        put(at, broken); want(f"{name}: not touched", (D.show(["box"], state, at), get(at) == broken, os.path.exists(state)), (False, True, False))
    put(at, own); read = D.hrefs; D.hrefs = lambda text: (put(at, own + b"\n") if b"legion" in text else 0, read(text))[1]; want("somebody else writes at the same moment: his counts", (D.show(["box"], state, at), get(at) == own + b"\n", os.path.exists(state)), (False, True, False)); D.hrefs = read
    want("nothing is left lying around", os.listdir(f"{top}/places"), ["user-places.xbel"])
    # The whole way: the service puts them in, leaving takes them out
    w = World("beside", "go"); put(f"{top}/data/user-places.xbel", own); go_ = w.heads["go"]; go_.door.beside_ = None; theirs = type(go_.door).beside.__globals__; theirs["PLUGIN"] = (sys.executable,); w.box.vessel.remember("news", "box"); want("in the service", until(lambda: "legion:/box" in D.hrefs(get(f"{top}/data/user-places.xbel")), 5)); w.sleep("go")
    r = subprocess.run([sys.executable, "-I", path, "leave"], env={**os.environ, "NABERIUS_LEGION": f"{w.at}/go/state"}, capture_output=True, text=True); want("and out when it leaves", (r.returncode, get(f"{top}/data/user-places.xbel") == own), (0, True)); w.off()


go((looking, copying, passed, stumbles, strangers, beside), "the door in the file manager holds")
