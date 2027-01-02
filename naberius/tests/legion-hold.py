"""Tries what the PC does when something isn't as it should be: it goes off in the middle, its disk or its clock is wrong, a file is held by another program, a device says nonsense. Runs on Linux and on Windows."""
import contextlib, errno, hashlib, http.client, importlib.util, io, json, os, random, re, shutil, socket, subprocess, sys, tempfile, threading, time, traceback, types, urllib.parse
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "..", "tools", "legion.py")
def ports():
    """Those of a Legion that really runs on this computer: the usual one, and the one in its settings."""
    base = [os.environ.get("LOCALAPPDATA") or os.path.expanduser(r"~\AppData\Local"), "Naberius", "Legion"] if os.name == "nt" else [os.environ.get("XDG_STATE_HOME") or os.path.expanduser("~/.local/state"), "naberius", "legion"]
    with contextlib.suppress(OSError, ValueError, AttributeError), open(os.path.join(*base, "settings.json"), encoding="utf-8") as f:
        what = json.load(f); return {47632, what.get("port"), *(int(p) for p in re.findall(r":(\d+)$", str(what.get("box"))))}
    return {47632}


def stays_off(event, args, never=ports()):
    """No test may knock there or listen there. Whoever tries ends all of them at once."""
    if event in ("socket.connect", "socket.connect_ex", "socket.bind", "socket.sendto") and isinstance(args[1], tuple) and len(args[1]) > 1 and args[1][1] in never:
        print(f"STOPPED: something in here went for port {args[1][1]}, which belongs to the Legion that really runs on this computer.", flush=True); os._exit(3)


sys.addaudithook(stays_off)
top = os.path.realpath(tempfile.mkdtemp(prefix="legion-hold-"))
for n in [n for n in os.environ if n.startswith(("NABERIUS", "CLAUDE"))]:
    del os.environ[n]
os.environ.update({"NABERIUS_LEGION_ALONE": "1", "NABERIUS_TAILSCALE": "/nowhere", "NABERIUS_APOLLO": "1", **{n: os.path.join(top, "home") for n in ("HOME", "USERPROFILE", "LOCALAPPDATA", "APPDATA", "XDG_STATE_HOME", "XDG_CONFIG_HOME")}})     # never the real ones of whoever runs this
os.makedirs(os.path.join(top, "home")); sys.dont_write_bytecode = True
made = importlib.util.spec_from_file_location("legion", path); L = importlib.util.module_from_spec(made); made.loader.exec_module(L); L.PORT = 1             # where nobody listens
bad, only = 0, sys.argv[1:]


def want(name, got, right=True):
    global bad
    ok = got == right
    bad += not ok
    if not ok or "-v" in only:
        print("ok   " if ok else "WRONG", name, "" if ok else f"\n      got  {repr(got)[:900]}\n      not  {repr(right)[:900]}", flush=True)


def until(what, seconds=10):
    end = time.monotonic() + seconds
    while not (got := what()) and time.monotonic() < end:
        time.sleep(.01)
    return got


@contextlib.contextmanager
def instead(where, name, what):
    """Something else in its place, for a moment."""
    was = getattr(where, name); setattr(where, name, what)
    try:
        yield was
    finally:
        setattr(where, name, was)


class PC:
    """The PC's service with a folder of its own, and what a device asks it."""
    def __init__(self, name, *devices):
        self.at, self.folder, self.keys, self.answers = os.path.join(top, name, "state"), os.path.join(top, name, "Legion"), {}, {}
        os.makedirs(os.path.join(top, name, "home")); os.makedirs(self.at); L.keep(os.path.join(self.at, "settings.json"), {"look_at": os.path.join(top, name, "home"), "look_disks": {}})
        self.mind = types.SimpleNamespace(Errand=lambda *_: types.SimpleNamespace(run=lambda: {"ok": True, "words": "x"}, stop=lambda: None))
        self.on()
        for d in devices:
            self.keys[d] = self.box.join({"code": self.box.pair()["code"], "head": d, "once": "x" * 16})["key"]

    def on(self):
        self.box = L.Box(self.at, port=0, mind=self.mind, folder=self.folder, alone=True).start(); self.of = self.box.of
        return self.box

    def off(self):
        self.box.close()

    def raw(self, who, method, where, body=b""):
        when, number, sha = self.box.clock(), os.urandom(12).hex(), hashlib.sha256(body).hexdigest()
        c = http.client.HTTPConnection("127.0.0.1", self.box.port, timeout=70)
        try:
            c.request(method, where, body or None, {"Legion": f"{who} {when} {number} {sha} {L.sign(self.keys[who], method, where, when, number, sha)}"})
            r = c.getresponse(); return r.status, r.read(), r.headers
        finally:
            c.close()

    def ask(self, who, method, where, body=b""):
        status, data, _ = self.raw(who, method, where, json.dumps(body).encode() if isinstance(body, dict) else body)
        return status, json.loads(data)

    def piece(self, who, id_, name, at, size, block, to="box"):
        return self.ask(who, "POST", "/file?" + urllib.parse.urlencode({"id": id_, "name": name, "to": to, "at": at, "size": size}), block)

    def up(self, who, id_, name, data, to="box"):
        """As a device sends a file: it goes on where the PC says."""
        at = 0
        for _ in range(50):
            status, r = self.piece(who, id_, name, at, len(data), data[at:at + L.PIECE], to)
            if r.get("done") or status not in (200, 409):
                return status, r
            at = r["have"]
        return status, r

    def serve(self, who, answer):
        """This device can be looked into: answer(question) gives a dict, or (bytes, what it says about them)."""
        had, self.answers[who], box, line = self.answers.get((who, self.box.of)), answer, self.box, []
        if had:
            return
        def on(what):
            while not box.bye.is_set():
                with contextlib.suppress(OSError, ValueError, http.client.HTTPException):
                    what()
        def wait():
            status, r = self.ask(who, "GET", f"/wait?v=1&after={line[0] if line else 0}&of={box.of}&look=1"); line[:] = [r["now"]] if status == 200 else line
        def next_():
            for a in self.ask(who, "GET", "/look/next")[1].get("asks", []):
                threading.Thread(target=one, args=(a,), daemon=True).start()
        def one(a):
            r = self.answers[who](a)
            with contextlib.suppress(OSError, http.client.HTTPException):
                self.raw(who, "POST", f"/look/piece?id={a['id']}&facts={urllib.parse.quote(r[1])}", r[0]) if isinstance(r, tuple) else self.ask(who, "POST", f"/look/answer?id={a['id']}", r)
        self.answers[who, box.of] = True
        for what in (wait, next_):
            threading.Thread(target=on, args=(what,), daemon=True).start()
        until(lambda: box.desk.state(who)[0] == "on")

    def copy(self, who, at, seconds=20):
        """Has the PC fetch that, and gives the copy when it is over."""
        id_ = os.urandom(8).hex(); r = self.ask(who, "POST", "/look/copy", {"id": id_, "from": [at], "to": "box:"}); assert r[0] == 200, r
        until(lambda: self.box.desk.jobs[id_]["state"] not in self.box.desk.OPEN, seconds)
        return self.box.desk.jobs[id_]

    def files(self, folder=None):
        """{name: content}"""
        out, folder = {}, folder or self.folder
        for r, _, names in os.walk(folder):
            for n in names:
                with contextlib.suppress(FileNotFoundError), open(os.path.join(r, n), "rb") as f:          # it may go just now
                    out[os.path.relpath(os.path.join(r, n), folder).replace(os.sep, "/")] = f.read()
        return out

    def log(self):
        with open(os.path.join(self.at, "log.txt"), encoding="utf-8") as f:
            return f.read()


def one_name():
    """A file that has come whole gets its name, and never is there half."""
    p, data = PC("name", "go", "thor"), random.Random(1).randbytes(300_000); real, copy = os.rename, shutil.copyfileobj
    def windows(old, new, **more):              # there it doesn't write over anything
        if os.path.lexists(new):
            raise FileExistsError(errno.EEXIST, "taken")
        return real(old, new, **more)
    seen = []
    def watched(*what, **more):
        seen.append(sorted(p.files())); return copy(*what, **more)
    with instead(os, "rename", windows), instead(shutil, "copyfileobj", watched), instead(shutil, "copyfile", lambda *_: 1 / 0), instead(shutil, "copy2", lambda *_, **__: 1 / 0), instead(shutil, "move", lambda *_: 1 / 0):
        want("to the PC", p.up("go", "a" * 16, "clip.mp4", data)[0], 200); want("nothing is copied for that", seen, [])
        want("the same name again", p.up("go", "b" * 16, "clip.mp4", b"other")[0], 200); want("both are there", p.files(), {"From your Go/clip.mp4": data, "From your Go/clip (2).mp4": b"other"})
        want("an empty one", (p.up("go", "c" * 16, "none", b"")[0], p.files().get("From your Go/none")), (200, b""))
        want("to the PC and the Thor", p.up("go", "d" * 16, "both.mp4", data, "box,thor")[0], 200)
        want("a copy is made beside it, under another name", (len(seen), [n for n in seen[0] if "both" in n], [n for n in seen[0] if n.endswith(".part")]), (1, [], [f"From your Go/.legion-{'d' * 16}.part"]))
        want("both have it", (p.files().get("From your Go/both.mp4") == data, p.raw("thor", "GET", "/file/" + "d" * 16)[1] == data), (True, True))
        with instead(L, "apart", lambda *_: True):
            want("the folder is on another drive", (p.up("go", "e" * 16, "far.mp4", data)[0], len(seen), [n for n in seen[1] if "far" in n]), (200, 2, []))
        want("whole, and nothing is left over", (p.files().get("From your Go/far.mp4") == data, [n for n in p.files() if ".legion" in n], [n for n in os.listdir(os.path.join(p.at, "files")) if n.endswith(".part")]), (True, [], []))
        with instead(shutil, "copyfileobj", lambda *_: 1 / 0):
            want("the copy breaks off", (p.up("go", "f" * 16, "cut.mp4", data, "box,thor")[0], [n for n in p.files() if "cut" in n or ".legion" in n]), (500, []))
        want("and works the next time", (p.up("go", "f" * 16, "cut.mp4", data, "box,thor")[0], p.files().get("From your Go/cut.mp4") == data), (200, True))
    p.off()


def held_open():
    """Another program has the file open for a moment, as only Windows minds."""
    p, data, left = PC("open", "go"), b"x" * 5000, [3]; real = os.rename
    def busy(old, new, **more):
        if left[0] and str(new).endswith("note.txt"):
            left[0] -= 1; raise PermissionError(errno.EACCES, "in use")
        return real(old, new, **more)
    with instead(os, "rename", busy), instead(L, "WINDOWS", True):
        want("held for a moment: it waits", (p.up("go", "a" * 16, "note.txt", data)[0], left, p.files()), (200, [0], {"From your Go/note.txt": data}))
        left[0] = 10 ** 9
        with instead(L.Box, "HELD", .3):
            status, r = p.up("go", "b" * 16, "second note.txt", data)
        want("held for good: said, and nothing is there under its name", (status, r["problem"], r["words"], list(p.files())), (503, "held", "Another program on the mother box has that file open just now. It is whole and safe there, and gets its place as soon as that one lets go.", ["From your Go/note.txt"]))
        left[0] = 0; p.up("go", "9" * 16, "second note.txt", b"y" * 5000); left[0] = 10 ** 9
        want("the log says it, too", "second note.txt" in p.log())
        if os.name == "nt":                     # and once for real
            p.piece("go", "c" * 16, "third.txt", 0, 9, b"12345678")
            with open(os.path.join(p.at, "files", "c" * 16 + ".part"), "rb"), instead(L.Box, "HELD", .3):
                want("held in earnest", (p.piece("go", "c" * 16, "third.txt", 8, 9, b"9")[1]["problem"], len(p.files())), ("held", 2))
        left[0] = 0; want("let go: it goes on without being sent again", (p.piece("go", "b" * 16, "second note.txt", len(data), len(data), b"")[0], p.files().get("From your Go/second note (2).txt") == data), (200, True))
    p.off()


class Cut(BaseException):
    """The power goes: nothing that was meant to follow happens."""


def once():
    """A file that has its place isn't sent or put there a second time, whatever goes wrong right after that."""
    p, data = PC("once", "go", "thor"), random.Random(4).randbytes(200_000); whole, name_it, move = L.keep, L.rename_new, os.replace
    def full(at, *what, **more):
        if os.sep + "files" + os.sep in at:
            raise OSError(errno.ENOSPC, "No space left on device")
        return whole(at, *what, **more)
    with instead(L, "keep", full):
        want("the disk is full: said, and it isn't there yet", ([p.up("go", c * 16, "note.txt", b"hello", to)[1].get("problem") for c, to in (("a", "box"), ("a", "box"), ("b", "box,thor"))], p.files()), (["full"] * 3, {}))
    want("room again: once", (p.up("go", "a" * 16, "note.txt", b"hello")[0], p.files()), (200, {"From your Go/note.txt": b"hello"}))
    def cut(when, id_, name, to):
        """The PC goes off right before or right after it gets its name, or just before the end, and starts again."""
        def rename(old, new):
            if when == "after": name_it(old, new)
            raise Cut()
        def replace(old, new):
            if str(new).endswith(id_ + ".json"): raise Cut()
            return move(old, new)
        def no_room(at, *what, **more):
            if os.sep + "files" + os.sep in at and at.endswith(".json"): raise OSError(errno.ENOSPC, "No space left on device")
            return whole(at, *what, **more)
        def moved(*_, **__): raise Cut()
        if when == "full":
            with instead(L, "keep", no_room):
                want("the disk is full right after it got its name: it's there", p.up("go", id_, name, data, to)[0], 200)
            p.off(); p.on(); return p.up("go", id_, name, data, to)[0]
        with contextlib.suppress(Exception), instead(L, "gone", lambda at: None), instead(*{"end": (os, "replace", replace), "entry": (L.Box, "moved", moved)}.get(when, (L, "rename_new", rename))), instead(threading, "excepthook", lambda *_: None):
            p.up("go", id_, name, data, to)
        p.off(); p.on(); return p.up("go", id_, name, data, to)[0]
    for n, (when, to) in enumerate((w, t) for w in ("before", "after", "end", "entry", "full") for t in ("box", "box,thor")):
        id_, name = f"{n:x}" * 16, f"{when}-{n}.bin"
        want(f"off {when} it gets its name, for {to}: there once, and whole", (cut(when, id_, name, to), [k for k in sorted(p.files()) if f"{when}-{n}" in k or ".legion" in k], p.files().get(f"From your Go/{name}") == data), (200, [f"From your Go/{name}"], True))
        if "thor" in to:
            want("and the Thor gets it", p.raw("thor", "GET", "/file/" + id_)[1] == data)
            p.ask("thor", "POST", "/took/" + id_, {}); p.off(); p.on(); want("and that it has it is still known after a start", p.box.files[id_]["took"].count("thor"), 1)
    want("nothing half or noted is left behind", [n for n in os.listdir(os.path.join(p.at, "files")) if not n.endswith((".json", ".bin", ".new")) and not n.startswith("b" * 16)], [])
    p.off()


class Film:
    """A device with one file in it. piece(first, asked, data) may answer something else."""
    def __init__(self, data, piece=None, **about):
        self.data, self.piece, self.asked = data, piece or self.right, []
        self.about = {"name": "x", "kind": "other", "size": len(data), "time": 1.7e9, "stamp": "s-1", **about}

    def right(self, first, asked, data):
        return data, f"{first} {len(data)} {len(self.data)} s-1"

    def __call__(self, a):
        if a["do"] != "read":
            return {**self.about, "at": a["at"], "name": a["at"].rpartition("/")[2]}
        first, asked = a.get("first", 0), a["size"]; self.asked.append((first, asked))
        return self.piece(first, asked, self.data[first:first + asked])


def odd_pieces():
    """What comes from another device is a piece of that file, and the one that was asked for, or it isn't taken."""
    p, data = PC("pieces", "go"), random.Random(2).randbytes(2_500_000)
    def once(wrong):
        """The second piece is wrong once."""
        def piece(first, asked, block):
            if first == 1 << 18 and not done:
                done.append(first); return wrong(first, block)
            return film.right(first, asked, block)
        done = []; film = Film(data, piece); return film
    for n, (name, wrong) in enumerate({"too short": lambda first, b: (b[:-1000], f"{first} {len(b) - 1000} {len(data)} s-1"), "from another spot": lambda first, b: (data[first + 500:first + 500 + len(b)], f"{first + 500} {len(b)} {len(data)} s-1"),
                                       "shorter than it says": lambda first, b: (b[:-1], f"{first} {len(b)} {len(data)} s-1"), "empty": lambda first, b: (b"", f"{first} 0 {len(data)} s-1"), "with words that mean nothing": lambda first, b: (b, "what?")}.items()):
        p.serve("go", once(wrong)); j = p.copy("go", f"go:/{n}.bin"); want(f"a piece {name}: fetched again, and the file is right", (j["state"], p.files().get(f"{n}.bin") == data), ("done", True))
    p.serve("go", Film(data, lambda first, asked, b: (b[:-1], f"{first} {len(b) - 1} {len(data)} s-1"))); j = p.copy("go", "go:/never.bin", 4); want("always wrong: never called done", (j["state"] == "done", [n for n in p.files() if "never" in n]), (False, []))
    p.off()


def other_size():
    """A file is only as large as was said before, when the room for it was looked at."""
    p, huge = PC("size", "go"), 1 << 50
    def endless(first, asked, b):
        wrote[0] = max([wrote[0]] + [os.path.getsize(os.path.join(p.folder, n)) for n in os.listdir(p.folder) if n.endswith(".part")]) if os.path.isdir(p.folder) else 0
        return (bytes(asked), f"{first} {asked} {huge} s-1") if wrote[0] < 30_000_000 else (b"", "")
    wrote = [0]; p.serve("go", Film(b"x" * 9_000, endless)); j = p.copy("go", "go:/a.bin", 6)
    want("more comes than was said: nothing of it is kept coming", (wrote[0] <= 1 << 18, [n for n in p.files() if n == "a.bin"]), (True, [])); p.box.desk.stop(j["id"])          # or it goes on in the middle of the next ones
    data = random.Random(3).randbytes(1_500_000)
    p.serve("go", Film(data, lambda first, asked, b: (b[:len(b) // 2], f"{first} {len(b) // 2} {first + len(b) // 2} s-1") if first else (b, f"0 {len(b)} {len(data)} s-1"))); j = p.copy("go", "go:/b.bin", 4)
    want("a size that shrinks on the way: never called done", (j["state"] == "done", "b.bin" in p.files()), (False, False)); p.box.desk.stop(j["id"]); until(lambda: (p.box.desk.porter.take([]), not p.files())[1])
    def folder(a):
        if a["do"] == "list":
            return {"items": [{"name": "c.bin", "kind": "other", "size": 3, "time": 1.7e9}], "total": 1, "odd": 0}
        return {"name": "Set", "at": a["at"], "kind": "folder", "size": -1, "time": 0, "stamp": "s-1"} if a["do"] == "about" else (bytes(a["size"]), f"{a.get('first', 0)} {a['size']} {huge} s-1")
    p.serve("go", folder); j = p.copy("go", "go:/Set", 6); want("the same in a folder: there is no room for that", (j["state"], j["problem"]), ("failed", "full")); want("nothing is left of it", p.files(), {})
    p.off()


def delivered():
    """What the PC keeps for a device goes when it is there for sure. If the PC can't know that, it believes the device, and keeps it for a while all the same."""
    p, data = PC("delivered", "go", "thor"), random.Random(5).randbytes(50_000); p.serve("go", lambda a: {}); desk = p.box.desk; real = time.time
    def give(name):
        id_ = os.urandom(8).hex(); r = p.ask("thor", "POST", "/look/give?" + urllib.parse.urlencode({"id": id_, "name": name, "to": "go:", "at": 0, "size": len(data)}), data); assert r[0] == 200, r
        return id_, p.box.desk.jobs[id_]["store"]
    read = lambda id_: p.raw("go", "GET", f"/look/read?at=store:/{id_}&first=0&size={len(data)}")[1] == data
    says = lambda id_, **more: p.ask("go", "POST", f"/look/copy/{id_}", {"state": "done", "at": "go:/x", **more})[1]
    due = lambda: [j["id"] for j in p.box.desk.fetch("go")]
    id_, at = give("whole.bin"); want("read to its end and told: it goes at once", (read(id_), says(id_, done=len(data), size=len(data))["state"], os.path.exists(at)), (True, "done", False))
    id_, at = give("part.bin"); read(id_); r = says(id_, done=2, size=2); want("only a part of it is there: not called done, and it stays", (r["state"], r["words"], os.path.exists(at), due()), ("failed", "Your Go has only a part of it. \"Again\" sends it once more.", True, []))
    want("again", (p.ask("go", "POST", f"/look/copy/{id_}/again", {})[1]["state"], read(id_)), ("waiting", True)); says(id_, done=len(data), size=len(data)); want("and then it goes", os.path.exists(at), False)
    id_, at = give("before.bin"); read(id_); p.off(); p.on(); p.serve("go", lambda a: {})
    want("the PC began anew in between: believed, not sent again, and kept", (says(id_)["state"], due(), os.path.exists(at)), ("done", [], True))
    want("so \"again\" can still send it", (p.ask("go", "POST", f"/look/copy/{id_}/again", {})[1]["state"], due()), ("waiting", [id_])); p.off(); p.on(); p.serve("go", lambda a: {}); says(id_)
    with instead(time, "time", lambda: real() + 7.5 * 86400): p.box.sweep()
    want("until the sweep", os.path.exists(at), False)
    # The other way: sent with Naberius
    where = lambda c: os.path.join(p.at, "files", c * 16 + ".bin"); took = lambda c: p.ask("thor", "POST", "/took/" + c * 16, {})[0]
    offered = lambda: [f["name"] for f in p.ask("thor", "GET", "/wait?v=1&after=0&quick=1")[1]["files"]]
    p.up("go", "a" * 16, "a.bin", data, "thor"); want("fetched and taken: it goes at once", (p.raw("thor", "GET", "/file/" + "a" * 16)[1] == data, took("a"), os.path.exists(where("a")), offered()), (True, 200, False, []))
    p.up("go", "b" * 16, "b.bin", data, "thor"); want("taken, but never seen to be fetched: believed, not offered again, and kept", (took("b"), offered(), os.path.exists(where("b"))), (200, [], True))
    want("whoever it was for can still have it", p.raw("thor", "GET", "/file/" + "b" * 16)[1] == data)
    with instead(time, "time", lambda: real() + 9 * 86400): p.box.sweep()
    want("until the sweep", os.path.exists(where("b")), False)
    # It takes no room from anything new
    p.up("go", "c" * 16, "c.bin", data, "thor"); took("c"); id_, at = give("kept.bin"); says(id_); p.up("go", "d" * 16, "d.bin", data, "thor"); there = lambda: [os.path.exists(x) for x in (where("c"), at, where("d"))]; want("kept", there(), [True] * 3)
    with instead(L, "room", lambda folder: 0 if os.path.exists(where("c")) or os.path.exists(at) else 1 << 40):
        want("no room: what is kept to be on the safe side goes first, and nothing else", (p.up("go", "e" * 16, "e.bin", data, "thor")[0], there()), (200, [False, False, True]))
    p.off()


def wrong_clock():
    """A PC whose clock jumps throws nothing away because of it. From then on everything has its full time again, in the new time."""
    data, real, day = random.Random(6).randbytes(30_000), time.time, 86400; off = [0]
    with instead(time, "time", lambda: real() + off[0] * day):
        for n, (before, after) in enumerate(((0, 400), (400, 0), (-400, 0))):
            off[0] = before; p = PC(f"clock{n}", "go", "thor")
            p.up("go", "a" * 16, "a.bin", data, "thor"); j = p.copy("go", "go:/a.bin", 0)["id"]; e = {**L.Box.ERRAND, "id": "e" * 16, "from": "go", "to": ["go"], "words": "x", "state": "done", "made": time.time(), "ended": time.time()}
            p.box.errands[e["id"]] = e; p.box.save(e); half = os.path.join(p.at, "files", "b" * 16 + ".part"); L.keep(half, 1); os.utime(half, (time.time(),) * 2)
            there = lambda: ([f["gone"] for f in p.box.files.values()], p.box.desk.jobs[j]["state"] in p.box.desk.OPEN if j in p.box.desk.jobs else None, list(p.box.errands), os.path.exists(half))
            all_ = ([False], True, [e["id"]], True); off[0] = after; p.off(); p.on()
            want(f"the clock goes from {before} to {after} days: nothing is thrown away", there(), all_)
            off[0] += .3; p.box.sweep(); want("nor at the second sweep", there(), all_)
            p.off(); p.on(); off[0] += .3; p.box.sweep(); want("nor after a start", there(), all_)
            for _ in range(9): off[0] += 1; p.box.sweep()
            want("half files go after their two days in the new time, the others stay", there(), (*all_[:3], False))
            for _ in range(6): off[0] += 1; p.box.sweep()
            want("a copy after its two weeks", there()[:3], ([False], False, [e["id"]]))
            for _ in range(46): off[0] += 1; p.box.sweep()
            want("and the rest after its own time", there()[:3], ([True], None, []))
            p.off()
        off[0] = 0; p = PC("clock", "go"); p.box.work = lambda e: None
        for n, days in enumerate((400, 5)):
            e = {**L.Box.ERRAND, "id": f"{n}" * 16, "from": "go", "to": ["go"], "words": "x", "state": "waiting", "made": time.time(), "until": time.time() + days * day}; p.box.errands[e["id"]] = e
        p.box.next(); want("an errand that waits for more than a week by a wrong clock goes on, another one waits", [e["state"] for e in p.box.errands.values()], ["working", "waiting"])
        p.off()


def room_for_all():
    """Whether there is room for all of it is said with the first piece, not when everything has been sent."""
    p, size, spare = PC("room", "go", "thor"), 10 << 20, 1 << 28; n = iter(range(16, 99))
    def first(to, here, there, two=False):
        """here, there: how often it fits beside Legion's own folder and in the owner's."""
        with instead(L, "room", lambda at: int(size * (there if at == p.folder else here)) + spare), instead(L, "apart", lambda *_: two):
            return p.piece("go", f"{next(n):x}" * 8, "a.bin", 0, size, b"x" * 100, to)[1].get("problem")
    want("for the PC and the Thor it needs two rooms", [first("box,thor", *[k] * 2) for k in (.5, 1.5, 2)], ["full", "full", None])
    want("for one of them only one", [first(to, k, k) for to in ("box", "thor") for k in (.5, 1)], ["full", None] * 2)
    want("the owner's folder on another drive: room on both", [first("box", *k, True) for k in ((1, .5), (.5, 1), (1, 1))], ["full", "full", None])
    want("for the Thor alone that drive doesn't matter", first("thor", 1, 0, True), None)
    p.off()


def says_why():
    """A copy that gets nowhere because of what the device sends says so, and tries less and less often."""
    p, asked = PC("why", "go"), []; about = Film(b"x" * 9_000)
    p.serve("go", lambda a: (asked.append(1), (b"", "0 0 9000 s-1"))[1] if a["do"] == "read" else about(a)); j = p.copy("go", "go:/a.bin", 0)
    want("only empty pieces: it waits and says why", until(lambda: j["state"] == "waiting" and j["words"]), "What came from your Go wasn't the piece of the file I asked for. It goes on by itself when that works again.")
    time.sleep(3); want("and doesn't ask all the time", len(asked) <= 2); p.serve("go", about); want("then it goes on", until(lambda: j["state"] == "done", 15))
    p.off()


def odd_entries():
    """One entry in a folder that makes no sense doesn't keep the others there."""
    p = PC("entries", "go"); one = lambda name, **more: {"name": name, "kind": "other", "size": 3, "time": 1.7e9, **more}
    odd = [one(".."), one("."), one(""), one("a/b"), one(None), one(["x"]), one("text", size="3"), one("less", size=-1), one("endless", size=float("inf")), one("half", size=2.5), one("yes", size=True), one("..", kind="folder"), "x", None, {}]
    times = [one("when.bin", time="now"), one("late.bin", time=1e300), one("far.bin", time=1e15), one("none.bin", time=None), one("never.bin", time=float("nan"))]
    items = [one("first.bin"), *odd, *times, {"name": "sub", "kind": "folder"}, one("last.bin")]
    def folder(a):
        name = a["at"].rpartition("/")[2]
        if a["do"] == "list":
            all_ = [one("in.bin")] if name == "sub" else items; return {"items": all_, "total": len(all_), "odd": 0}
        return {"name": name, "at": a["at"], "kind": "folder" if name == "Set" else "other", "size": -1 if name == "Set" else 3, "time": 0, "stamp": "s-1"} if a["do"] == "about" else (b"abc"[a.get("first", 0):], "0 3 3 s-1")
    p.serve("go", folder); j = p.copy("go", "go:/Set"); all_ = ["first.bin", "last.bin", "sub/in.bin", *(t["name"] for t in times)]
    want("the others arrive, and it says how many didn't", (j["state"], j["words"], sorted(p.files())), ("done", f"{len(odd)} files couldn't be copied, or have to stay where they are.", sorted("Set/" + n for n in all_)))
    p.serve("go", Film(b"abc", time=1e300)); want("a file by itself whose time makes no sense", (p.copy("go", "go:/late.bin")["state"], p.files().get("late.bin")), ("done", b"abc"))
    p.off()


def damaged():
    """One damaged line or file of Legion's own costs only itself: the PC starts all the same."""
    p = PC("damaged", "go", "thor"); book = lambda: [e["name"] for e in p.box.desk.book.all.values()]
    for c in "abc": p.up("go", c * 16, f"{c}.bin", b"abc")
    want("three in the book", book(), ["a.bin", "b.bin", "c.bin"])
    def start(at, change):
        """Starts it again with something else in that file."""
        p.off(); at = os.path.join(p.at, at)
        with open(at, encoding="utf-8") as f: text = f.read()
        with open(at, "w", encoding="utf-8") as f: f.write(change(text))
        try:
            p.on(); return True
        except Exception as problem:
            with open(at, "w", encoding="utf-8") as f: f.write(text)
            p.on(); return repr(problem)
    ledger = os.path.relpath(p.box.desk.book.path, p.at)
    for line in ('{"of": "x", "next": 1e999}', '{"first": 1e999}', '{"first": 999999999}', '{"first": NaN}', '{"n": 1e999, "id": "eeeeeeee"}'):
        want(f"the book with {line}", (start(ledger, lambda t: t + line + "\n"), book()), (True, ["a.bin", "b.bin", "c.bin"]))
    want("what really was taken out stays out", (start(ledger, lambda t: t + '{"first": 2}\n'), book()), (True, ["b.bin", "c.bin"]))
    for folder, k, v in (("files", "made", "x"), ("files", "mtime", None), ("files", "size", [1]), ("errands", "got", "x"), ("errands", "ended", "x"), ("errands", "made", {}), ("errands", "until", "x"), ("copies", "made", "x"), ("copies", "ended", []), ("copies", "size", "x")):
        names = [n for n in os.listdir(os.path.join(p.at, folder)) if n.endswith(".json")]
        if not names:
            what = {"errands": p.box.errands, "copies": p.box.desk.jobs}[folder]; id_ = "d" * 16
            what[id_] = {**(L.Box.ERRAND if folder == "errands" else L.Desk.JOB), "id": id_, "from": "go" if folder == "errands" else "go:/x", "to": ["go"] if folder == "errands" else "thor:", "state": "done" if folder == "errands" else "waiting", "made": time.time(), "ended": None, "words": "x", "asked": "go"}
            L.keep(p.box.path(folder, id_), what[id_]); names = [id_ + ".json"]
        want(f"{folder} with {k} = {v!r}", start(os.path.join(folder, names[0]), lambda t: json.dumps({**json.loads(t), k: v})), True)
        want("and the others go on", (p.ask("go", "GET", "/wait?v=1&after=0&quick=1&look=1")[0], p.ask("go", "GET", "/look/copies")[0]), (200, 200))
    p.off()


def there_again():
    """A device that says all the time that it is there again keeps nobody else busy."""
    p = PC("again", "go", "thor"); jobs = p.box.desk.jobs; wrote, real = [], L.keep
    for n in range(40): p.ask("thor", "POST", "/look/copy", {"id": f"{n:016x}", "from": [f"go:/{n}.bin"], "to": "thor:"}) if p.box.desk.state("go")[0] == "on" else jobs.update({f"{n:016x}": {**L.Desk.JOB, "id": f"{n:016x}", "from": f"go:/{n}.bin", "to": "thor:", "name": f"{n}.bin", "asked": "thor", "made": time.time(), "turn": 1, "loud": 1}})
    calls = lambda: {j["call"] for j in jobs.values()}; quick = lambda: p.ask("go", "GET", "/wait?v=1&after=0&quick=1&look=1")
    with instead(L, "keep", lambda at, *a, **k: (wrote.append(at), real(at, *a, **k))[1]):
        quick(); turn = p.box.turn; want("once it counts, for all its copies", calls(), {1})
        for _ in range(20): quick()
        want("not twenty times in a moment", (calls(), p.box.turn - turn), ({1}, 0)); want("and nothing is written for it", [w for w in wrote if "copies" in w], [])
        time.sleep(L.Desk.AGAIN + .1); quick(); want("a little later it counts again", calls(), {2})
    p.off()


def odd_lists():
    """A file's entry with something else where a list belongs, or one that can't be read at all. If it isn't clear any more who it is for or who has it, it goes to nobody, its file stays, and the owner can read that it's there."""
    real, wide = time.time, [("out", None), ("out", "x"), ("out", ["x"]), ("out", [[0, None]]), ("stuck", None), ("short", "x"), ("at", [])]; blind = [(k, v) for k in ("to", "took") for v in (None, "phone", {}, ["phone", 7], ["tv"])] + [(None, "{"), (None, ""), (None, "[]")]
    def months():
        for days in range(3, 100, 7):
            with instead(time, "time", lambda: real() + days * 86400): p.box.sweep()
    for n, (k, v) in enumerate(wide + blind):
        p = PC(f"odd list {n}", "go", "thor"); own = {"Cookie": "legion=" + p.box.visit(p.box.link()["link"].split("k=")[1])}; one, other = ["a" * 16, "b" * 16]; files = os.path.join(p.at, "files")
        for id_ in (one, other): p.up("go", id_, f"{id_[0]}.bin", id_.encode(), "phone")
        p.off(); note = os.path.join(files, one + ".json"); what = json.dumps({**L.read(note, {}), k: v}) if k else v; name = f"{k} = {v!r}" if k else f"an entry that is {v!r}"
        with open(note, "w") as f: f.write(what)
        try: p.on()
        except Exception as problem: want(f"{name}: it starts", repr(problem), ""); continue
        def ask(where):
            c = http.client.HTTPConnection("127.0.0.1", p.box.port, timeout=30); c.request("GET", where, None, own); r = c.getresponse(); data = r.read(); c.close(); return r.status, data
        def named(): status, data = ask("/wait?v=1&after=0&quick=1"); return [f["name"] for f in json.loads(data)["files"]] if status == 200 else status
        fine = (k, v) in wide; want(f"{name}: the others are offered" + (", and this one too" if fine else ", this one to nobody"), (named(), ask("/file/" + other)), (["a.bin", "b.bin"] if fine else ["b.bin"], (200, other.encode())))
        if not fine:
            want("nobody gets it", (ask("/file/" + one)[0], p.raw("thor", "GET", "/file/" + one)[0]), (404, 404)); months()
            want("months later its file is still there, the other one isn't", [os.path.exists(os.path.join(files, i + ".bin")) for i in (one, other)], [True, False])
            want("and it is said that it's there", p.ask("go", "GET", "/errands")[1].get("left"), [1, 16])
        p.off()
    for n, (k, v) in enumerate([(None, "{")] + [(k, v) for k in ("from", "to", "name", "state") for v in (None, 7, ["x"])] + [("to", "nowhere"), ("store", 7)]):
        p = PC(f"odd copy {n}", "app", "go"); id_ = "c" * 16; store, note, name = os.path.join(p.at, "store", id_), os.path.join(p.at, "copies", id_ + ".json"), f"a copy with {k} = {v!r}" if k else "a copy whose entry can't be read"
        p.ask("app", "POST", f"/look/give?id={id_}&at=0&size=5&name=c.bin&to=go%3A%2Fx", b"hello"); p.off(); what = json.dumps({**L.read(note, {}), k: v}) if k else v
        with open(note, "w") as f: f.write(what)
        try: p.on()
        except Exception as problem: want(f"{name}: it starts", repr(problem), ""); continue
        want(f"{name}: the devices get their answers", [p.ask("go", "GET", w)[0] for w in ("/wait?v=1&after=0&quick=1", "/look/copies")], [200, 200])
        months(); want("it isn't one any more, and what it brought is still there", (id_ in p.box.desk.jobs, os.path.exists(store)), (False, True))
        if n < 14: p.off()
    for k in ("files", "to", "seen", "strange"):
        q = PC(f"odd errand {k}", "go"); q.off(); L.keep(os.path.join(q.at, "errands", "e" * 16 + ".json"), {**L.Box.ERRAND, "id": "e" * 16, "from": "go", "state": "waiting", "until": time.time() + 9999, "sure": True, "to": ["go"], "words": "x", "made": time.time(), "got": time.time(), k: None})
        try: q.on()
        except Exception as problem: want(f"an errand with {k} = None: it starts", repr(problem), ""); continue
        want(f"an errand with {k} = None: the one who asked still hears of it", q.box.errands["e" * 16]["to"], ["go"]); q.off()
    at = os.path.join(top, "odd device"); os.makedirs(at); L.keep(os.path.join(at, "settings.json"), {"head": "go", "key": p.keys["go"], "box": f"127.0.0.1:{p.box.port}"}); L.KNOWN.clear()
    with contextlib.redirect_stdout(io.StringIO()) as said: L.do_status(L.Head(at))
    want("the owner reads it", [w for w in said.getvalue().splitlines() if "damaged" in w], ["On the mother box lies 1 file (5 bytes) that Legion can't pass on, because its note about it is damaged. It stays there until you take it or delete it."]); p.off()


def still_the_same():
    """What waits for a device while the PC's service begins anew is still the same file afterwards."""
    p, data = PC("still the same", "go", "thor"), os.urandom(5000); p.up("go", "a" * 16, "a.bin", data, "thor"); was = dict(p.box.files["a" * 16]); p.off(); p.on(); now = p.box.files["a" * 16]
    want("its entry says the same", {k: v for k, v in now.items() if k not in ("turn", "loud")}, {k: v for k, v in was.items() if k not in ("turn", "loud")})
    want("and it comes at the first asking", p.raw("thor", "GET", "/file/" + "a" * 16)[:2], (200, data)); p.off()


def odd_numbers():
    """A battery that can't be is left out, and so is free space nobody has."""
    p = PC("numbers", "go")
    def says(**more):
        h = next(h for h in p.ask("go", "GET", "/wait?" + urllib.parse.urlencode({"v": 1, "after": 0, "quick": 1, **more}))[1]["heads"] if h["head"] == "go"); return h["battery"], h["free"]
    want("real ones", [says(battery=b, free=f) for b, f in ((0, 0), (71, 512), (100, 20_000))], [(0, 0), (71, 512), (100, 20_000)])
    want("others", [says(battery=b, free=f) for b, f in ((101, 1), (999999999999999, 999999999999999), ("-5", "x"))], [(None, 1), (None, None), (None, None)])
    p.off()


def charging():
    """Whether current goes into a device's battery: the others hear it at once, only when it changes, and nobody has to know of it."""
    p = PC("charging", "go", "app"); p.box.keys["phone"] = {"all": [{"hash": "k"}]}       # the phone's page comes in by another door
    def news(who, **q): return p.box.wait(who, "k", {k: str(v) for k, v in q.items()}) if who == "phone" else p.ask(who, "GET", "/wait?" + urllib.parse.urlencode(q))[1]
    def says(who, **more): return news(who, **{"v": 1, "after": 0, "quick": 1, **more})
    def of(r, head="go"): return {k: v for k, v in next(h for h in r["heads"] if h["head"] == head).items() if k in ("on", "battery", "charging")}
    want("an older device says nothing: that's unknown, and its number stays", of(says("go", battery=71)), {"on": True, "battery": 71, "charging": None})
    want("it charges, it doesn't, and nonsense", [of(says("go", battery=71, charging=c))["charging"] for c in ("1", "0", "2", "", "yes")], [True, False, None, None, None])
    want("the PC has no battery, and no such field", ["charging" in h for h in says("phone")["heads"] if h["head"] == "box"], [False])
    def opens(who, **more):
        """A question for news as this one keeps it open. Gives a list that the answer comes into."""
        at, got = says(who, **more)["now"], []
        threading.Thread(target=lambda: got.append(news(who, **{"v": 1, "after": at, "of": p.box.of, **more})), daemon=True).start(); until(lambda: p.box.polls[who]); return got
    says("go", battery=71, charging=0); app, phone = opens("app", live=1, battery=63, charging=0), opens("phone", live=1); go = opens("go", battery=71, charging=0)
    until(lambda: app or phone or go, .5); want("nothing changes: every question stays open", (app, phone, go), ([], [], []))
    says("go", battery=70, charging=0); until(lambda: app or phone, .5); want("another number alone wakes nobody", (app, phone), ([], []))
    go = opens("go", battery=70, charging=1); begun = time.monotonic(); until(lambda: app and phone, 3); want("the Go hangs on the cord: the app and the phone hear it at once", ([of(r[0]) for r in (app, phone) if r], time.monotonic() - begun < 2), ([{"on": True, "battery": 70, "charging": True}] * 2, True))
    phone = opens("phone", live=1); app = opens("app", live=1, battery=63, charging=1); until(lambda: phone, 3); want("the Thor does: the phone hears it", [of(r, "thor") for r in phone], [{"on": True, "battery": 63, "charging": True}])
    until(lambda: app or go, .7); want("whoever says it isn't told, and the Go's own service has no use for it", (app, go), ([], []))
    at = says("go", battery=70, charging=1); window = []; first = p.ask("go", "GET", "/look/copies?after=0&one=1")[1]
    threading.Thread(target=lambda: window.append(p.ask("go", "GET", f"/look/copies?after={first['now']}&of={first['of']}&hold=1&one=1")[1]), daemon=True).start(); until(lambda: window, .5); want("a window's own line stays open", window, [])
    says("go", battery=70, charging=0); until(lambda: window, 3); want("it hears that there's something new", [r["fed"] > first["fed"] for r in window], [True])
    want("what the windows ask", [(d["battery"], d["charging"]) for d in p.ask("go", "GET", "/look")[1]["devices"] if d["head"] == "go"], [(70, False)])
    says("app", live=1, battery=63, charging=1); p.keys["thor"] = p.box.join({"code": p.box.pair()["code"], "head": "thor", "once": "z" * 16})["key"]
    want("the Thor's other half is an older one: what the app says still counts", of(says("thor", battery=64), "thor"), {"on": True, "battery": 64, "charging": True})
    says("app", live=1, battery=63, charging=0); want("both halves say something: the newer word counts", (of(says("thor", battery=64, charging=1), "thor"), of(says("app", live=1, battery=65, charging=0), "thor")), ({"on": True, "battery": 64, "charging": True}, {"on": True, "battery": 65, "charging": False}))
    p.box.last["thor"] -= 60; want("one half went away: what the other says now counts, though it's older", (says("app", live=1, battery=66, charging=1), p.box.last.update(app=p.box.last["app"] - 60), of(says("thor", battery=67, charging=0), "thor"))[2], {"on": True, "battery": 67, "charging": False})
    says("go", battery=70, charging=1); p.box.last["go"] -= 60; want("it went away while it was charging: nobody knows, and its number stays", of(says("phone")), {"on": False, "battery": 70, "charging": None}); p.off()


def only_the_app():
    """The Thor is linked only with the app, not in Termux: its files can't be seen, but what its battery says can."""
    p = PC("only the app", "go", "app"); says = lambda who, **more: p.ask(who, "GET", "/wait?" + urllib.parse.urlencode({"v": 1, "after": 0, "quick": 1, **more}))
    def thor(): return [(d["state"], d["battery"], d["charging"]) for d in p.ask("go", "GET", "/look")[1]["devices"] if d["head"] == "thor"]
    want("it has never called: nothing is known", thor(), [("unlinked", None, None)])
    says("app", live=1, battery=63, charging=1); want("the windows and the app's own list have its number", thor(), [("unlinked", 63, True)])
    p.box.last["app"] -= 60; want("the app is closed: nobody takes the number from then for the one now", thor(), [("unlinked", None, None)])
    says("app", live=1, battery=62, charging=0); p.keys["thor"] = p.box.join({"code": p.box.pair()["code"], "head": "thor", "once": "z" * 16})["key"]; says("thor", battery=61, look=1)
    want("Termux, too: whoever spoke last", (thor(), says("app", live=1, battery=60, charging=0) and thor()), ([("on", 61, False)], [("on", 60, False)])); p.off()


def charging_here():
    """What the Go reads of its own battery, and when it says so."""
    if os.name == "nt": return              # the PC never is one that asks
    p = PC("charging here", "go"); at, power = os.path.join(top, "charging go"), os.path.join(top, "power"); os.makedirs(os.path.join(power, "BATT")); os.makedirs(at); L.KNOWN.clear()
    L.keep(os.path.join(at, "settings.json"), {"head": "go", "key": p.keys["go"], "box": f"127.0.0.1:{p.box.port}"}); me = L.Head(at)
    def is_(status=None, full=60, kind=None):
        for n, v in (("status", status), ("charge_types", kind), ("capacity", full)):
            f = os.path.join(power, "BATT", n)
            if v is not None: open(f + "~", "w").write(f"{v}\n"); os.replace(f + "~", f)
            elif os.path.exists(f): os.unlink(f)
    with instead(L, "SUPPLY", power), instead(L, "FED", 0), instead(L, "LOOKS", 1):
        want("no battery: nothing is said", me.battery(), ""); is_(); want("no word about it: only the number", me.battery(), "&battery=60")
        said = {}
        for w in ("Charging", "Discharging", "Not charging", "Full", "Unknown", ""): is_(w); said[w] = me.battery()
        want("each of Linux's words", said, {"Charging": "&battery=60&charging=1", **{w: "&battery=60&charging=0" for w in ("Discharging", "Not charging", "Full")}, "Unknown": "&battery=60", "": "&battery=60"})
        held, free = "Standard [Long_Life]", "[Standard] Long_Life"; level = lambda full, kind: (is_("Charging", full, kind), me.supply()[1])[1]
        want("at the top it's only held there: at 80 with the Go's protection, at 100 without it", [(f, level(f, held), level(f, free), level(f, None)) for f in (78, 79, 80, 98, 99, 100)], [(78, True, True, True), (79, False, True, True), (80, False, True, True), (98, False, True, True), (99, False, False, False), (100, False, False, False)])
        asked, was = [], p.box.wait; p.box.wait = lambda who, key, q, *a, **k: (asked.append(q.get("charging")), was(who, key, q, *a, **k))[1]
        def go(k="charging"): return next(h for h in p.box.heads() if h["head"] == "go")[k]
        is_("Not charging", 80, held); threading.Thread(target=me.run, daemon=True).start(); until(lambda: p.box.polls["go"] and len(asked) > 1); time.sleep(.3); n = len(asked)
        for w, f in (("Discharging", 80), ("Not charging", 80), ("Charging", 79), ("Discharging", 80), ("Charging", 79), ("Charging", 80), ("Discharging", 79)): is_(w, f, held); time.sleep(L.LOOKS * .7)      # as the real one did for hours, a few seconds each
        want("on the cord at its limit it rests, whatever word it says just then, and asks no more often than before", (go(), len(asked) - n), (False, 0))
        begun = time.monotonic(); is_("Charging"); until(go, 9); want("the cord brings current: the PC knows it within a few seconds, with one question more", (go(), time.monotonic() - begun < L.LOOKS + 1.5, len(asked) - n), (True, True, 1))
        with instead(L, "FED", 60): is_("Full", 100); time.sleep(L.LOOKS * 1.6); want("it changed only just now: that waits a while, so one that can't decide doesn't ask all the time", (go(), len(asked) - n), (True, 1))
        until(lambda: go() is False, 9); want("and then it is said", (go(), go("battery"), len(asked) - n), (False, 100, 2))
    me.close(); p.off()


def always_heard():
    """The linked devices are heard, however many lines are open."""
    p = PC("heard", "go", "thor"); lines = []; quick = lambda who: p.ask(who, "GET", "/wait?v=1&after=0&quick=1")[0]
    def line(first=b""):
        s = socket.create_connection(("127.0.0.1", p.box.port), 5); lines.append(s); s.sendall(first) if first else None; return s
    def over(s):
        try:
            s.settimeout(.01); return s.recv(1) == b""
        except TimeoutError:
            return False
        except OSError:
            return True
    now = p.ask("thor", "GET", "/wait?v=1&after=0&quick=1")[1]; held = []; t = threading.Thread(target=lambda: held.append(p.ask("thor", "GET", f"/wait?v=1&after={now['now']}&of={now['of']}")[0]), daemon=True); t.start(); until(lambda: p.box.polls["thor"])
    for _ in range(L.Ears.MANY + 10): line(b"GET /")
    try:
        got = quick("go")
    except (OSError, http.client.HTTPException) as problem:
        got = type(problem).__name__
    want("a new question", got, 200)
    want("a line that was open before stays", (p.box.polls["thor"] != [], t.is_alive()), (True, True))
    p.box.change(p.box.errands.setdefault("e" * 16, {**L.Box.ERRAND, "id": "e" * 16, "from": "thor", "to": ["thor"], "words": "x", "state": "done", "made": time.time(), "ended": time.time()})); t.join(5); want("and is answered", held, [200])
    [s.close() for s in lines]; lines.clear(); time.sleep(.3)
    with instead(L.Ear, "timeout", 1):
        s = line(); begun, n = time.monotonic(), 0
        while not over(s) and time.monotonic() - begun < 6:
            with contextlib.suppress(OSError): s.sendall(b"GET / HTTP/1.1\r\nHost: x\r\nA: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"[n:n + 1]); n += 1
            time.sleep(.1)
        want("a question comes in one go", time.monotonic() - begun < 2.5)
        data = random.Random(8).randbytes(60_000); when, number, sha = p.box.clock(), os.urandom(12).hex(), hashlib.sha256(data).hexdigest(); where = "/file?" + urllib.parse.urlencode({"id": "a" * 16, "name": "slow.bin", "to": "box", "at": 0, "size": len(data)})
        s = line(f"POST {where} HTTP/1.1\r\nHost: 127.0.0.1:{p.box.port}\r\nContent-Length: {len(data)}\r\nLegion: go {when} {number} {sha} {L.sign(p.keys['go'], 'POST', where, when, number, sha)}\r\n\r\n".encode())
        for n in range(0, len(data), 3000): s.sendall(data[n:n + 3000]); time.sleep(.1)
        s.settimeout(5); want("a linked device on a slow line gets its time", (s.recv(12), p.files().get("From your Go/slow.bin") == data), (b"HTTP/1.1 200", True))
    [s.close() for s in lines]; p.off()


def whole_questions():
    """The warnings stand at the end of a question. However long it is, they arrive."""
    p = PC("whole questions", "go"); e = {**L.Box.ERRAND, "id": "e" * 16, "from": "go", "to": ["go"], "words": "x", "state": "working", "made": time.time()}; p.box.errands[e["id"]] = e
    says = [w for _, w in L.brain().WARNINGS]; what = f"Run a command on the PC? It is meant to: {'x' * 160}. {' '.join(says)}"; t = threading.Thread(target=p.box.question, args=(e, what, "dir"), daemon=True); t.start()
    until(lambda: e["question"]); got = next(x for x in p.ask("go", "GET", "/wait?v=1&after=0&quick=1")[1]["errands"] if x["id"] == "e" * 16)["question"]; want("all warnings arrive at the device", [w for w in says if w not in got["what"]], [])
    p.box.answer("e" * 16, {"question": got["id"], "words": "no"}); t.join(10); want("and the answer at the errand", t.is_alive(), False); p.off()


def still_written():
    """A command can use every file in the errand's folder, so one that changes while the question stands counts, also while its writer still has it open."""
    b = L.brain(); own = os.path.join(top, "still written"); path = os.path.join(own, "list.dat"); os.makedirs(own); e = b.Errand({"id": "e" * 16, "words": "x"}, own, None)
    for how, data in (("longer", b"2" * 1500), ("as long as before", b"2" * 1000)):
        with open(path, "wb") as f: f.write(b"1" * 1000)
        with open(path, "r+b", buffering=0) as f: was = e._lying(); time.sleep(.05); f.write(data); want(f"a file that is still being written, now {how}, isn't the same any more", e._lying() != was)


def stopped_then_again():
    """In the Go's file manager one copy is stopped, and right after it another one begins. That one has nothing to do with the first."""
    spec = importlib.util.spec_from_file_location("legion_door", os.path.join(os.path.dirname(path), "legion_door.py")); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d); p = PC("stopped again", "go", "thor"); away = [False]
    def ask(method, at, body):
        if away[0]: raise L.Away()
        status, got = p.ask("go", method, at, body)[:2]
        if status != 200: raise L.No(status, got.get("problem"), got.get("words", ""))
        return got
    key = ("down", "thor", "go"); b = d.Batch(types.SimpleNamespace(look=types.SimpleNamespace(ask=ask), L=L, me=types.SimpleNamespace(sync=lambda *a, **k: None))); b.REST = .05; states = lambda: sorted((j["name"], j["state"]) for j in p.box.desk.jobs.values())
    def begins(name): got = b.begin(key, f"thor:/{name}", "go:/Films", name, 100); b.told = 0; return got
    id_, n = begins("one.bin"); want("it goes", b.step(n, 10), True); b.end(n, 100, cut=True); time.sleep(.3); want("stopped here", states(), [("one.bin", "stopped")])
    new, n = begins("two.bin"); want("the next one goes, and is one of its own", (b.step(n, 10), new != id_), (True, True)); b.end(n, 100, "go:/Films/two.bin"); time.sleep(.3); want("and gets there", states(), [("one.bin", "stopped"), ("two.bin", "done")])
    id_, n = begins("three.bin"); want("one right after it belongs to it", (id_, b.step(n, 5)), (new, True)); p.box.desk.stop(id_); b.told = 0; want("stopped on another device", b.step(n, 10), False); b.end(n, 100, cut=True); time.sleep(.3); away[0] = True
    try: begins("four.bin"); no = "it began"
    except L.Away: no = "nobody there"
    away[0] = False; new, n = begins("five.bin"); want("the PC was away for a moment: the next one is in the list", (no, new in p.box.desk.jobs, b.step(n, 10)), ("nobody there", True, True)); b.end(n, 100, "go:/Films/five.bin"); b.timer.cancel(); p.off()


def endless_words():
    """A command that waits for somebody to type an answer asks again and again, for nobody is there. What it writes meanwhile must not fill the disk."""
    b = L.brain(); own = os.path.join(top, "endless", "e1"); os.makedirs(own); h = types.SimpleNamespace(ask=lambda what, detail="": "yes", doing=lambda w: None, theirs=lambda p: None, eyes=None); size_ = getattr(b, "FLOOD", 0); b.FLOOD = 1 << 20
    e = b.Errand({"id": "e" * 16, "words": "x"}, own, h); e.guard = b.Guard(own, {}, os.path.join(top, "endless"), drives=[]); e.cage = b.Cage(); say = lambda command: e._use("run", {"command": command, "why": "x", "minutes": .2})[0]
    try:
        begun = time.monotonic(); said = say("while ($true) { 'Yes or no? ' * 100 }" if os.name == "nt" else "while true; do printf 'Yes or no? %.0s' {1..100}; echo; done")
        want("one that writes without end is ended", (time.monotonic() - begun < 9, "wrote more and more" in said, "took too long" in said, said.count("Yes or no?") > 100), (True, True, False, True))
        said = say("'done'" if os.name == "nt" else "echo done"); want("one that says a word isn't", ("done" in said, "Ended with 0." in said, "wrote" in said), (True, True, False))
    finally: b.FLOOD = size_; e.cage.close()


def marked_scripts():
    """A script that one errand has put somewhere is an errand's for the next one, too. One of the owner's own stays theirs. Nothing is really opened."""
    b = L.brain(); home = os.path.join(top, "marked"); desk = os.path.join(home, "Desktop"); state = os.path.join(home, "state"); os.makedirs(desk); os.makedirs(state); n = [0]; opened = []
    box = types.SimpleNamespace(lock=threading.RLock(), path=lambda *p: os.path.join(state, *p) + ".json"); at = lambda *p: os.path.join(desk, *p); real = getattr(b.os, "startfile", None); b.os.startfile = opened.append
    def errand(*steps):
        n[0] += 1; own = os.path.join(home, "Documents", "Legion", f"e{n[0]}"); os.makedirs(own); asked = []
        h = types.SimpleNamespace(ask=lambda what, detail="": asked.append(what) or "yes", doing=lambda w: None, theirs=lambda p: None, eyes=None)
        if hasattr(L.Hooks, "marks"): h.marks = lambda new=None, gone=(): L.Hooks.marks(types.SimpleNamespace(box=box, MOST=L.Hooks.MOST), new, gone)
        e = b.Errand({"id": "e" * 16, "words": "x"}, own, h); e.guard = b.Guard(own, {"Desktop": desk, "Documents": os.path.join(home, "Documents")}, home, drives=[]); e.cage = b.Cage(); e.guard.hidden = lambda full: False        # on Windows the test itself lies where settings do
        try: return [e._use(*s) for s in steps], asked
        finally: e.cage.close()
    write = lambda p, text="sudo ls": ("write_file", {"file": p, "text": text}); move = lambda p, to, **a: ("move", {"pairs": [{"from": p, "to": to}], **a}); marks = lambda: L.read(box.path("marks"), {}).get("made", {})
    def put(p, text="sudo ls"):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w") as f: f.write(text)
    def held(what, p, right=True):
        opened.clear(); [(said, no)], asked = errand(("open_on_pc", {"what": p})); want(what + (": held to the rules" if right else ": shown and asked about"), (no, len(asked), len(opened)), (True, 0, 0) if right else (False, 1, 1))
    try:
        errand(write(at("a.bat"))); held("one an earlier errand wrote", at("a.bat")); put(at("own.bat"), "sudo ls -l"); held("the owner's own beside it", at("own.bat"), False)
        errand(move(at("a.bat"), at("b.bat"))); held("renamed by a later one", at("b.bat")); put(at("a.bat"), "sudo make"); held("what the owner puts in its old place", at("a.bat"), False)
        errand(move(at("b.bat"), at("in", "c.bat"))); errand(move(at("in"), at("out"))); held("in a folder that was moved as a whole", at("out", "c.bat"))
        errand(move(at("out", "c.bat"), at("d.bat"), copy=True)); held("a copy", at("d.bat")); held("and what was copied", at("out", "c.bat"))
        os.replace(at("d.bat"), at("e.bat")); held("moved by the owner themselves", at("e.bat")); put(at("out", "c.bat"), "sudo ls -a"); held("changed since, by whomever", at("out", "c.bat"))
        errand(write("made.bat", "sudo du"), move("made.bat", at("made.bat"))); held("made in an errand's own folder and moved out", at("made.bat")); errand(write(at("words.txt"), "sudo df")); errand(move(at("words.txt"), at("words.bat"))); held("a text that became a script", at("words.bat"))
        put(at("old", "tool.bat"), "sudo top"); errand(move(at("old"), at("new"))); errand(move(at("new", "tool.bat"), at("tool.bat"))); held("the owner's own, which errands have only moved", at("tool.bat"), False)
        errand(write("two.bat", "sudo ps"), ("move", {"pairs": [{"from": "two.bat", "to": at("two.bat")}, {"from": "two.bat", "to": at("2", "two.bat")}], "copy": True})); held("copied to two places, the first", at("two.bat")); held("the second", at("2", "two.bat")); want("both stand there with their fingerprint", [v[:2] for k, v in marks().items() if k.endswith("two.bat")], ["7-", "7-"])
        errand(*(write(f"many/{i}.bat", f"sudo ls {i}") for i in range(205)), move("many", at("many"))); held("one of two hundred in a folder", at("many", "204.bat")); want("they are one mark together", sum("many" in m for m in marks()), 1)
        def slow(*steps):
            """The clock runs a second ahead each time it's looked at. Gives how many folders were gone through."""
            seen, tick, walk = [], [0], os.walk; clock = types.SimpleNamespace(**{k: getattr(time, k) for k in dir(time) if k[0] != "_"})
            def monotonic(): tick[0] += 1; return time.monotonic() + tick[0]
            def walks(*a, **k):
                for w in walk(*a, **k): seen.append(w[0]); yield w
            clock.monotonic = monotonic
            with instead(b, "time", clock), instead(b.os, "walk", walks): said = errand(*steps)[0]
            want("it was moved", [no for _, no in said], [False] * len(said)); return len([w for w in seen if "games" in w])
        for i in range(60): put(at("games", f"{i:02}", "a.jpg"), "x")
        errand(write(at("games", "59", "mod.bat"), "sudo ip a")); put(at("games", "59", "mod.bat"), "sudo ip b"); put(at("games", "58", "start.bat"), "sudo ip c")
        want("a folder of games without end is gone through only as long as there is time", slow(move(at("games"), at("Games 2"))) < 20, True); held("an errand's script far down in it, changed since", at("Games 2", "59", "mod.bat")); held("the owner's own in there", at("Games 2", "58", "start.bat"), False)
        errand(*(write(f"lots/games/{i}/x.bat", f"sudo ip {i}") for i in range(205)), move("lots", at("lots"))); put(at("lots", "games", "204", "x.bat"), "sudo ip changed"); slow(move(at("lots", "games"), at("games 3"))); held("one in a folder that is marked as a whole", at("games 3", "204", "x.bat"))
        L.keep(box.path("marks"), {"made": {**marks(), "": "x", "odd": 7, "list": [1]}}); held("with odd entries among them", at("e.bat"))
        L.keep(box.path("marks"), {"made": {f"x{i}": "" for i in range(2500)}}); errand(write(at("last.bat"))); want("the list doesn't grow without end, and the oldest go", (len(marks()), "x0" in marks()), (2000, False)); held("the newest stays", at("last.bat"))
        for name, data in (("cut off", '{"made": {"a'), ("something else", "[1, 2]"), ("empty", "")):
            with open(box.path("marks"), "w") as f: f.write(data)
            put(at("x.bat")); held(f"the list is {name}, so nobody knows any more", at("x.bat"), False); errand(write(at("y.bat"), "sudo id")); held("a new one begins", at("y.bat"))
        os.unlink(box.path("marks")); os.makedirs(box.path("marks")); held("nobody can read the list just now", at("x.bat"))
        put(at("plain.txt")); errand(move(at("plain.txt"), at("moved.txt")), move(at("x.bat"), at("z.bat"))); want("ordinary files still move then, and a script stays where it is", [os.path.exists(at(f)) for f in ("moved.txt", "z.bat", "x.bat")], [True, False, True])
    finally:
        if real: b.os.startfile = real
        else: del b.os.startfile


def own_names():
    """Each name at the top of Legion's programs is given once. A second one would take the place of the first everywhere, without a word."""
    import ast
    for at in [os.path.join(here, "..", d, n) for d in ("tools", "legion") for n in sorted(os.listdir(os.path.join(here, "..", d))) if re.fullmatch(r"legion.*\.py|(keep|look|renew)\.py", n)]:
        with open(at, encoding="utf-8") as f:
            top_ = ast.parse(f.read()).body
        names = [n.name for n in top_ if isinstance(n, (ast.FunctionDef, ast.ClassDef))] + [x.id for n in top_ if isinstance(n, ast.Assign) for goal in n.targets for x in ast.walk(goal) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store)]
        want(f"given twice in {os.path.basename(at)}", sorted({n for n in names if names.count(n) > 1}), [])
    want("a file is what its ending says", [L.kind_of(n) for n in ("a.png", "b.mkv", "c.txt", "d.xyz")], ["picture", "video", "text", "other"])


SECRET = ("Holiday Maria", "maria.png", "Maria", "192.0.2.77", "Cafe Guest", "C:\\Users\\", "/home/maria", "maria@example.org", "wire 500", "<b>", "http")


@contextlib.contextmanager
def later(seconds):
    """Legion's clock, and only that, shows another time."""
    fake = types.SimpleNamespace(**{n: getattr(time, n) for n in dir(time) if n[0] != "_"}); fake.time = lambda: time.time() + seconds
    fake.localtime = lambda at=None: time.localtime(fake.time() if at is None else at); fake.strftime = lambda how, at=None: time.strftime(how, at or fake.localtime())
    with instead(L, "time", fake):
        yield fake


def broken_copy(p, name, why="broken", group="", size=5, folder=False, **more):
    """A copy that fails, the way the PC hears of it."""
    d = p.box.desk; j = L.filled(d.JOB, {"id": os.urandom(8).hex(), "name": name, "from": "go:/home/maria/" + name, "to": "thor:/sdcard/Maria", "state": "going", "size": size, "group": group, "kind": "folder" if folder else "file", "made": time.time(), **more})
    d.jobs[j["id"]] = j; d.change(j, state="failed", ended=time.time(), problem=why, words=""); return j


def what_failed():
    """The list of what didn't work: by day, one line for the same, for as long as was said, and true."""
    p = PC("what failed", "go", "thor", "app"); get = lambda who="app": p.ask(who, "GET", "/failed")[1]; lines = lambda: [l for d in get()["days"] for l in d["lines"]]
    def clear():
        p.box.failed.days.clear(); p.box.desk.jobs.clear(); at = os.path.join(p.at, "failed"); [os.remove(os.path.join(at, n)) for n in os.listdir(at) if n[:2] == "20"]
    r = get(); want("nothing failed yet", (r["days"], r["left"], r["first"], sorted(r["heard"])), ([], None, True, ["box", "go", "thor"]))
    j = broken_copy(p, "Holiday Maria.mp4", "full", size=12_000_000_000); l = lines()[0]
    want("a copy that failed", (l["what"], l["did"], l["do"], l["kind"], l["head"], l["times"], l["copy"], l["new"]), ("“Holiday…ria.mp4” didn't arrive", "“Holiday Maria.mp4”, from your Go to your Thor. There was no room for it on your Thor.", "Make room there, then start it again.", "copy", "thor", 1, j["id"], True))
    want("with the date and the time on the wall", (l["first"], abs(l["at"] - time.time()) < 60, l["first"] == l["last"], get()["days"][0]["day"] == l["first"][:10], abs(get()["clock"] - time.time()) < 5), (time.strftime("%Y-%m-%dT%H:%M", time.localtime(l["at"])), True, True, True, True))
    p.ask("app", "POST", f"/look/copy/{j['id']}/again", {}); want("begun again: no button any more, but it did fail", (lines()[0]["copy"], len(lines())), ("", 1)); p.box.desk.change(j, state="failed", problem="full", words="Said by the Thor."); want("failed again: the same line", [(l["times"], l["did"]) for l in lines()], [(2, "“Holiday Maria.mp4”, from your Go to your Thor. Said by the Thor.")])
    p.box.desk.change(j, state="failed", words="x"); want("told twice counts once", lines()[0]["times"], 2); clear()
    for i in range(300): broken_copy(p, f"{i}.jpg", group="g" * 16)
    want("300 that began together are one line, and no button that would start only one of them", [(l["times"], l["what"], l["did"][:45], l["do"], l["copy"]) for l in lines()], [(300, "300 copies didn't arrive", "“0.jpg” and others, from your Go to your Thor", "Copy them once more.", "")]); clear();
    with instead(L, "FAULTS", None): j = broken_copy(p, "x")
    want("something in the list itself breaks: the copy still fails as it should", (j["state"], p.ask("go", "GET", f"/look/copy/{j['id']}?after=0")[1].get("state"), lines(), "what didn't work: " in p.log()), ("failed", "failed", [], True)); clear(); j = broken_copy(p, "part", part="x" * 16); want("a piece of something else isn't one of the owner's copies", lines(), []); clear()
    p.mind.Errand = lambda *_: types.SimpleNamespace(run=lambda: {"ok": False, "problem": "The bank said no to Maria."}, stop=lambda: None)
    p.ask("app", "POST", "/errand", {"id": "e" * 16, "words": "wire 500 to Maria", "to": ["thor"]}); until(lambda: lines()); want("an errand", [(l["what"], l["did"], l["kind"], l["head"]) for l in lines()], [("An errand came to nothing", "You asked: “wire 500 to Maria”. The bank said no to Maria.", "errand", "box")]); clear()
    with instead(p.box, "heads", lambda: {}["maria.png"]): status = p.ask("go", "GET", "/heads")[0]
    want("something in the PC's Legion broke", (status, [(l["what"], l["times"]) for l in lines()], [(l["error"], l["place"][:10]) for d in p.box.failed.days.values() for l in d["lines"].values()]), (500, [("Something in Legion broke", 1)], [("KeyError", "legion.py:")])); clear()
    say = lambda who, *ls, now=None: p.ask(who, "POST", "/failed", {"now": time.time() if now is None else now, "version": "1.3.0", "lines": list(ls)})[0]; one = {"id": "a" * 16, "kind": "closed", "why": "broke", "at": time.time() - 60, "off": 0, "times": 3, "error": "NullPointerException", "place": "Files.java:12"}
    want("a device hands its own in, twice, since the answer got lost", (say("app", one), say("app", one), say("app", {**one, "times": 5}), [(l["what"], l["times"], l["head"]) for l in lines()]), (200, 200, 200, [("Legion closed by itself", 5, "thor")])); clear()
    say("go", {**one, "at": 1000.0, "off": 330}, now=1600.0); l = lines()[0]; want("its clock is wrong: what counts is how long ago it was, by the clock on its wall", (abs(l["at"] - time.time() + 600) < 5, l["first"]), (True, time.strftime("%Y-%m-%dT%H:%M", time.gmtime(l["at"] + 330 * 60)))); clear()
    for odd in ({"kind": "errand"}, {"why": "Maria"}, {"id": "../../x"}, {"id": 5}, {"at": float("inf")}, {"at": "x"}, {"times": True}, {"times": -1}, {"times": 1 << 40}, {"at": time.time() - 30 * 86400}): say("go", {**one, **odd})
    want("what makes no sense isn't taken", lines(), []); want("nor from the phone's side", (p.ask("go", "POST", "/failed", {"now": "x", "lines": []})[0], p.ask("go", "POST", "/failed", {})[0]), (400, 400))
    for i in range(250): p.box.failed.add("go", "other", "broke", place=f"legion.py:{i}", same_=str(i))
    p.box.failed.add("thor", "other", "broke"); d = get()["days"][0]; want("at most 200 different ones of a device on a day, the rest is counted", (len(d["lines"]), d["beyond"]), (201, 50))
    before = get()["days"]; p.off(); p.on(); want("all of it is still there after a restart", get()["days"], before); clear()
    # what the PC finds at its start
    p.off(); tale = 'Traceback (most recent call last):\n  File "C:\\Users\\Maria\\Legion\\app\\legion.py", line 77, in run\n    x\n  File "C:\\Python\\json.py", line 5, in y\nValueError: Maria\n'
    with open(os.path.join(p.at, "broke-off.txt"), "w") as f: f.write(f"{tale}{time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(time.time() - 5000))} ended with 1\n\n")
    os.remove(os.path.join(p.at, "failed", "known.json")); p.on(); want("what broke off before there was this list is old", lines(), []); p.off()
    with open(os.path.join(p.at, "broke-off.txt"), "a") as f: f.write("".join(f"{t}{time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(time.time() - 3000 + i))} ended with {c}\n\n" for i, (t, c) in enumerate([(tale, 1), (tale, 1), ("", 1), ("", 0xC0000005), ("", 76), ("", 15)])))
    os.makedirs(os.path.join(p.at, "updates"), exist_ok=True); L.keep(os.path.join(p.at, "updates", "now.json"), {"step": "", "never": [21], "later": 0}); p.on()
    want("Legion broke off, once it couldn't get at its settings, and a version didn't run; one that was ended by hand isn't meant", sorted((l["what"], l["times"]) for l in lines()), [("Legion closed by itself", 1), ("Legion closed by itself", 2), ("Legion couldn't renew itself", 1), ("Legion couldn't start", 1)]); want("which version", [l["did"][:37] for l in lines() if "renew" in l["what"]], ["The new version 1.2.1 didn't run on yo"[:37]])
    want("where it broke, without its words", sorted((l["error"], l["place"]) for d in p.box.failed.days.values() for l in d["lines"].values() if l["error"]), [("ValueError", "legion.py:77")]); p.off(); p.on(); want("and only once", len(lines()), 4); p.off()
    with later(-2200 * 86400): p.on(); p.off()
    p.on(); want("nor once more after a start with a clock that was years behind", (len(lines()), sum(l["times"] for l in lines())), (4, 5)); clear(); p.off()
    with open(os.path.join(p.at, "broke-off.txt"), "a") as f: f.write(f"{tale}{time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(time.time() - 900))} ended with 1\n\n")
    with later(-2200 * 86400): p.on(); p.off()
    p.on(); want("one that such a start couldn't place is told by the next", [(l["what"], l["times"]) for l in lines()], [("Legion closed by itself", 1)]); p.off(); p.on(); want("once", len(lines()), 1); clear(); p.off()
    os.makedirs(os.path.join(p.at, "updates", "new")); L.keep(os.path.join(p.at, "updates", "new", "version.json"), {"number": 22}); L.keep(os.path.join(p.at, "updates", "now.json"), {"never": [21], "later": time.time() + 3600})
    with open(os.path.join(p.at, "broke-off.txt"), "a") as f: f.write(f"{tale}2099-01-01 00:00:00 ended with 1\n\n")
    p.on(); p.off(); p.on(); want("one that couldn't be put in yet, told once, and nothing from the future", [(l["what"], l["times"]) for l in lines()], [("Legion couldn't renew itself yet", 1)]); clear(); p.off()
    with open(os.path.join(p.at, "broke-off.txt"), "a") as f: f.write(f"{tale}{time.strftime('%Y-%m-%d %H:%M:%S')} ended with 1\n\n")
    p.on(); want("what comes after one from the future is told", [l["what"] for l in lines()], ["Legion closed by itself"]); clear()
    f = p.up("go", "f" * 16, "for the thor.bin", b"x" * 9, "thor"); p.ask("thor", "POST", "/took/" + "f" * 16, {"problem": "full", "short": 9}); l = lines()[0]; want("a file that was sent and finds no room", (l["what"], l["did"], l["do"], l["head"]), ("“for the thor.bin” didn't arrive", "From your Go to your Thor. There was no room for it on your Thor. Once there is, it comes by itself.", "", "thor")); clear()
    p.box.failed.fetched("it can't be reached"); want("without internet nothing has failed", lines(), []); p.box.failed.fetched("the disk is full"); want("a full disk has", [l["what"] for l in lines()], ["Legion couldn't renew itself"]); clear()
    # the line
    ask = lambda back: p.ask("go", "GET", f"/wait?v=1&after=0&quick=1{back}")[0]; ask("")
    for _ in range(5): ask("&back=1")
    want("a line that broke five times", lines(), []); ask("&back=1"); want("and once more", [(l["what"], l["head"]) for l in lines()], [("Go and PC lost each other", "go")]); clear(); p.box.failed.torn.clear()
    for _ in range(9): p.box.failed.ends["go"] = time.monotonic() - 200; ask("&back=1")
    want("a device that is off or asleep in between is no broken line", lines(), []); clear()
    # days
    fake = lambda at, who="go": p.box.failed.add(who, "other", "broke", at=at, same_=str(at)); day = 86400; have = lambda: sorted(p.box.failed.days); off = L.offset(time.time())
    for i in range(12):
        with later(i * day): p.box.failed.add("go", "other", "broke", same_=str(i)); p.box.failed.look()
    want("day by day the oldest goes, today and seven more stay", have(), [L.wall(time.time() + i * day, off)[:10] for i in range(4, 12)]); clear(); p.box.failed.note(cleared=0); p.box.failed.clocks.clear()
    for i in range(6): fake(time.time() - i * day)
    with later(400 * day): p.box.failed.look(); p.box.failed.look(); want("a clock that jumps ahead takes one day, not all", len(have()), 5)
    p.box.failed.look(); want("and nothing more once it's right again", len(have()), 5)
    with later(20 * day):
        p.box.failed.look(); want("the PC was off for weeks: one again", len(have()), 5); p.ask("go", "GET", f"/wait?v=1&after=0&quick=1&post=1&clock={int(time.time() + 20 * day)}"); p.box.failed.look(); want("as soon as a device says the same date, all that are too old", len(have()), 0)
    want("and on the disk, too", [n for n in os.listdir(os.path.join(p.at, "failed")) if n[:2] == "20"], [])
    # damaged
    fake(time.time()); p.box.failed.look(); p.off(); name = os.path.join(p.at, "failed", have()[0] + ".json"); what = L.read(name); L.keep(name, {"lines": [*what["lines"], 5, {}, {**what["lines"][0], "id": "x", "why": "Maria"}, {**what["lines"][0], "id": "y", "error": "Maria"}, {**what["lines"][0], "id": "z", "head": "../go"}], "beyond": {"go": "x"}}); p.on(); want("odd ones among them", len(lines()), 1); p.off()
    for text in ('{"lines": [{', "[]", "7", ""):
        for n in (name, os.path.join(p.at, "failed", "known.json")):
            with open(n, "w") as f: f.write(text)
        p.on(); r = get(); want(f"the list holds {text!r}: a new one begins, and Legion runs", (sum(len(d["lines"]) for d in r["days"]), r["first"]), (0, True)); p.off()
    p.on(); p.box.left = [5, 7]; want("files that Legion can't pass on any more", get()["left"], {"files": 2, "size": 12, "at": p.at}); full = OSError(L.errno.ENOSPC, "full")
    def no(*_, **__): raise full
    with instead(L, "keep", no): fake(time.time()); want("on a full disk it is kept in mind", len(lines()), 1)
    p.box.failed.look(); clear(); p.off(); shutil.rmtree(os.path.join(p.at, "failed"))
    with instead(L.os, "makedirs", lambda at, *a, real=os.makedirs, **k: no() if at.endswith("failed") else real(at, *a, **k)): p.on()
    fake(time.time()); want("there was no room even for its folder: Legion runs all the same", (len(lines()), p.ask("app", "POST", "/failed/letter", {"day": time.strftime("%Y-%m-%d")})[0]), (1, 200)); p.box.failed.look(); want("and once there is, it is written down", sorted(n[:-5] for n in os.listdir(os.path.join(p.at, "failed")) if n[:2] == "20"), sorted(have()))
    signs = re.compile("closed|froze|couldn't|didn't|stopped|broke|lost|came to nothing"); f = p.box.failed
    parts = {"x": 200, "👨\u200d👩\u200d👧\u200d👦": 9, "👍🏽": 30, "🇩🇪": 30, "e\u0301": 40, "🎮": 40, "日": 40, "e" + "\u0301" * 40: 3}; names = ["", "a.mp4", "sixteen lett.mp4", "seventeen let.mp4", "Holiday with the whole family, part two.mp4", *(sign * n for sign, n in parts.items())]          # one sign each, of one part or of many
    all_ = [f.fit({**f.LINE, "id": "a", "head": head, "kind": kind, "why": why, "first": "2026-12-30T00:12", "last": "2026-12-30T00:12", "times": times, "see": see, "from": "go", "to": "thor", "number": 131, "name": name}) for kind, whys in L.FAULTS.items() for why in whys for head in ("box", "go", "thor") for see in ("", *L.THE) for times in (1, 9, (1 << 30) - 1) for name in names]; units = lambda t: len(t.encode("utf-16-le")) // 2          # as the app counts
    want("what it was is never longer than 32 letters, whatever the name is", sorted({w for l in all_ if units(w := f.words(l)[0]) > 32}), []); want("and says what happened", sorted({w for l in all_ if not signs.search(w := f.words(l)[0])}), []); want("nothing left open in any of them", sorted({w for l in all_ for w in f.words(l) if re.search(r"[{}]|  |^ | $|\. ?\.", w)}), [])
    one = lambda kind, why, **more: f.words(next(l for l in all_ if (l["kind"], l["why"]) == (kind, why) and all(l[k] == v for k, v in {"times": 1, "name": "", **more}.items())))
    want("whose screen, whose sound, whose line", [one("sight", "broken", see="box")[0], one("sight", "unreached", see="phone")[0], one("sight", "engine", see="")[0], one("sound", "broken", see="box")[0], one("sound", "device", see="")[0], one("line", "tears", head="thor")[0]], ["The PC's screen stopped", "The phone's screen didn't come", "Another screen didn't come", "The PC's sound broke off", "The sound broke off", "Thor and PC lost each other"])
    want("no sign is cut in two", [ascii(w) for sign in parts if not re.fullmatch(f"“({sign})*…({sign})*” didn't arrive", w := one("copy", "broken", name=sign * parts[sign])[0])], []); want("16 letters fit, 17 don't", [one("copy", "broken", name=n)[0] for n in names[2:4]], ["“sixteen lett.mp4” didn't arrive", "“seventee…let.mp4” didn't arrive"])
    most = {**next(l for l in all_ if l["kind"] == "copy" and l["name"]), "of": "a b", "times": (1 << 30) - 1}; want("nor with as many as there can be", (f.words(most)[0], units(f.words(most)[0]) <= 32), ("1073741823 copies didn't arrive", True))
    want("a long name keeps its beginning and its ending, and stands below it whole", one("copy", "broken", name="Holiday with the whole family, part two.mp4")[:2], ("“Holiday…two.mp4” didn't arrive", "“Holiday with the whole family, part two.mp4”, from your Go to your Thor. It broke off on the way."))
    want("the letter has words for each of them", {k: set(v) for k, v in L.FAULTS.items()}, {k: set(v) for k, v in L.PLAIN.items()}); p.off()


def the_letter():
    """What goes to the one who mends Legion: only what the owner has read, only once, only Legion's own words. It really arrives, and the answer is only ever a text."""
    p = PC("letter", "go", "thor", "app"); post = lambda what, who="app", **b: p.ask(who, "POST", "/failed/" + what, b); get = lambda: p.ask("app", "GET", "/failed")[1]; today = lambda: get()["days"][0]; day = time.strftime("%Y-%m-%d"); wait = lambda more="&post=1": p.ask("go", "GET", f"/wait?v=1&after=0&quick=1{more}")[1].get("post"); at = os.path.join(p.at, "failed")
    want("no letter has gone", (post("letter", day=day, sent=True)[0], post("letter", day=day, sent=True)[1]["problem"], post("letter", day="../x", sent=True)[0]), (404, "nothing", 400)); want("nothing to send", (post("letter", day=day)[0], post("letter", day="../x")[0], post("letter")[0], post("send", day=day, seal="x")[0]), (404, 400, 400, 409))
    for name, why in (("Holiday Maria.mp4", "full"), ("maria.png", "gone"), ("Cafe Guest 192.0.2.77", "broken"), ("<b>http maria@example.org.maria", "Maria")): broken_copy(p, name, why, size=12_000_000_000)
    broken_copy(p, "Maria", "broken", folder=True, files=312); p.mind.Errand = lambda *_: types.SimpleNamespace(run=lambda: {"ok": False, "problem": "The bank said no to Maria, maria@example.org."}, stop=lambda: None); p.ask("app", "POST", "/errand", {"id": "e" * 16, "words": "wire 500 to Maria", "to": ["thor"]}); until(lambda: today()["letter"]["new"] == 6)
    with instead(p.box, "heads", lambda: {}["maria.png"]): p.ask("go", "GET", "/heads")
    odd = {"id": "0" * 16, "kind": "closed", "why": "broke", "at": time.time(), "off": L.offset(time.time()), "times": 1, "error": "Maria", "place": "Maria.java:x", "see": "Cafe Guest", "name": "Maria", "words": "Maria"}
    p.ask("app", "POST", "/failed", {"now": time.time(), "version": "Maria", "lines": [odd, {**odd, "id": "1" * 16, "kind": "sight", "why": "broken"}, {**odd, "id": "2" * 16, "kind": "copy", "why": "broken"}, {**odd, "id": "3" * 16, "error": "NullPointerException", "place": "Files.java:12", "times": 4}, {**odd, "id": "Maria" * 4}]})
    p.ask("app", "POST", "/failed", {"now": time.time(), "version": "1.3.0", "lines": []}); r = post("letter", day=day)[1]; words = r["words"]; want("the letter", (r["lines"], len(r["seal"]), today()["letter"]["state"], get()["first"], os.listdir(at) == [n for n in os.listdir(at) if "letter" not in n]), (11, 32, "", True, True))
    want("no name of a file, a person or a network, no address", [s for s in SECRET if s.casefold() in words.casefold()], []); want("while the owner's own list has them", all(s in json.dumps(get()) for s in ("Holiday Maria", "Cafe Guest")), True)
    line = lambda part: next((re.sub(r"\d+:\d\d\u00a0[AP]M", "TIME", l.split(". ", 1)[1]) for l in words.splitlines() if part in l), None)
    want("what is in it", [line(s) for s in ("video", "folder", "errand", "NullPointer", "picture of")], ["On the Thor, once, at TIME. A copy failed: no room. It was a video, 12 GB, from the Go to the Thor.", "On the Thor, once, at TIME. A copy failed: it broke off on the way. It was a folder with 312 files, 5 bytes, from the Go to the Thor.", "On the PC, once, at TIME. An errand failed: it wasn't possible.", "On the Thor, 4 times, at TIME. Legion closed by itself: something in it broke. [NullPointerException at Files.java:12]", "On the Thor, once, at TIME. The picture of another screen ended: the line broke."])
    at_ = lambda first, last, times, head="thor": p.box.failed.line(1, {**p.box.failed.LINE, "head": head, "kind": "other", "why": "broke", "first": f"2026-12-30T{first}", "last": f"2026-12-30T{last}", "times": times}).split(". ")[1].replace("\u00a0", "_")
    want("each thing names its device, how often and when: midnight, noon, one digit", [at_("00:12", "00:32", 12), at_("00:41", "00:41", 1, "go"), at_("09:05", "12:00", 2), at_("12:59", "23:59", 3, "box"), at_("13:07", "13:07", 5)],
         ["On the Thor, 12 times, from 12:12_AM to 12:32_AM", "On the Go, once, at 12:41_AM", "On the Thor, 2 times, from 9:05_AM to 12:00_PM", "On the PC, 3 times, from 12:59_PM to 11:59_PM", "On the Thor, 5 times, at 1:07_PM"])
    want("where the PC's own broke, and with which version", (bool(re.search(r"On the PC, once, at [\d:]+\u00a0[AP]M\. Something in Legion broke, the rest went on\. \[KeyError at legion\.py:\d+\]", words)), words.splitlines()[:3]), (True, [f"What didn't work on {time.strftime('%B')} {time.localtime().tm_mday}", "Legion 1.3.0 on the Thor", ""]))
    says = lambda who, v: p.ask(who, "GET", f"/wait?v=1&after=0&quick=1&version={v}"); top_ = lambda: post("letter", day=day)[1]["words"].splitlines()[1:3]; says("go", "1.3.1"); says("app", "1.4.0"); says("go", "Maria"); says("app", "1.2.3.4.5")
    with instead(p.box, "renew", types.SimpleNamespace(number=30, about=lambda: {"number": 30})): want("each device tells which version runs there, the PC knows its own", top_(), ["Legion 1.3.0 on the PC, 1.3.1 on the Go, 1.4.0 on the Thor", ""])
    p.off(); p.on(); want("kept over a restart", top_()[0], "Legion 1.3.1 on the Go, 1.4.0 on the Thor"); says("app", "1.3.0")
    with instead(p.box.failed, "known", {**p.box.failed.known, "versions": {}}): want("nobody has told one: then without that line", top_()[0], "")
    words = (r := post("letter", day=day)[1])["words"]
    p.off(); p.on(); want("the first one has to be read here before it goes, also after a restart", post("send", day=day, seal=r["seal"])[0], 409); want("another seal is none", (post("letter", day=day)[1]["words"] == words, post("send", day=day, seal="x" * 32)[1]["problem"]), (True, "changed"))
    with instead(L, "keep", lambda *_, **__: (_ for _ in ()).throw(OSError(L.errno.ENOSPC, "full"))): full = post("send", day=day, seal=r["seal"])[0]
    want("on a full disk it isn't said to be sent", (full, today()["letter"]["state"], today()["letter"]["new"], get()["first"]), (507, "", 11, True))
    p.ask("app", "POST", "/failed", {"now": time.time(), "lines": [{**odd, "id": "3" * 16, "error": "NullPointerException", "place": "Files.java:12", "times": 9}]}); broken_copy(p, "new one.txt")
    both = []; ts = [threading.Thread(target=lambda: both.append(post("send", day=day, seal=r["seal"]))) for _ in range(4)]; [t.start() for t in ts]; [t.join() for t in ts]
    want("pressed four times, with a line that counted on and a new one: it goes once, as it was read", (both, [n for n in os.listdir(at) if n.startswith(day + "-")], L.read(os.path.join(at, day + "-1.json"))["words"] == words), ([(200, {"state": "waits"})] * 4, [day + "-1.json"], True)); l = today()["letter"]; want("the new one is left for the next", (l["state"], l["lines"], l["new"], get()["first"]), ("waits", 11, 1, False))
    p.off(); p.on(); want("a Go that knows no letters isn't given one", wait(""), None); want("and a second letter says so", (post("letter", day=day)[1]["lines"], post("send", day=day, seal=post("letter", day=day)[1]["seal"])[1]["problem"]), (1, "old")); got = wait(); want("it goes by itself as soon as the Go asks, also after a restart", [(l["id"], l["words"] == words) for l in got], [(day + "-1", True)]); want("not over and over while the Go can't put it down", (wait(), today()["letter"]["state"]), (None, "waits"))
    p.box.failed.drafts.clear(); r = post("letter", day=day, sent=True); want("the one that went can be read while there is something new, just as it went, and is no draft", (r[0], r[1]["words"] == words, r[1].get("state"), r[1]["lines"], "seal" in r[1], day in p.box.failed.drafts), (200, True, "waits", 11, False, False)); want("asking for it sends nothing", (wait(), today()["letter"]["new"], len(p.box.failed.letters)), (None, 1, 1))
    want("only the Go says it's there", (post("post", there=[day + "-1"])[0], today()["letter"]["state"]), (404, "waits")); post("post", "go", there=[day + "-1", 7, "x"]); want("it's there", today()["letter"]["state"], "there")
    post("post", "go", answer={"id": day + "-1", "when": time.time() + 9e9, "words": "Mended.\x00\u202e <a href='http://x'>\n" + "y" * 5000}); a = today()["letter"]["answer"]; want("the answer is a text, not too long, not from the future", (a["words"][:32], len(a["words"]), a["when"] <= time.time(), today()["letter"]["state"]), ("Mended. <a href='http://x'>\nyyyy", 2000, True, "answered"))
    for odd in ({"id": day + "-9", "words": "x"}, {"id": 5, "words": "x"}, {"words": "x"}, {"id": day + "-1"}, {"id": day + "-1", "words": ["x"]}, []): post("post", "go", answer=odd)
    want("odd answers change nothing", today()["letter"]["answer"], a); s = post("letter", day=day)[1]; want("a later one can go without a stop in between", post("send", day=day, seal=s["seal"]), (200, {"state": "waits"})); l = today()["letter"]; want("the answer to the first still stands there", (l["state"], l["answer"] == a, l["new"]), ("waits", True, 0))
    want("all is sent: the last one can still be read", [(r["words"] == s["words"], r["sent"], r["lines"], r.get("state")) for r in (post("letter", day=day)[1], post("letter", day=day, sent=True)[1])], [(True, True, 1, "waits")] * 2)
    p.box.failed.add("go", "other", "broke", at=time.time() - 86400); before = time.strftime("%Y-%m-%d", time.localtime(time.time() - 86400)); p.box.failed.look()
    old = {"id": before + "-1", "day": before, "n": 1, "when": 5, "words": "What didn't work in Legion on Monday, January 5, 2026: 1 line.\nVersion on the PC: 1.3.0.\n\n1. Thor, 12:05 AM. ...", "seal": "x", "lines": 1, "state": "there", "answer": None}; L.keep(os.path.join(at, old["id"] + ".json"), old); p.off(); p.on()
    want("one from an older version is read just as it went", post("letter", day=old["day"], sent=True)[1].get("words"), old["words"])
    with later(9 * 86400): p.box.failed.note(cleared=0); p.ask("go", "GET", f"/wait?v=1&after=0&quick=1&post=1&clock={int(time.time() + 9 * 86400)}"); p.box.failed.given.clear(); p.box.failed.look(); want("the day is over: the letter that waits stays, the other goes with it", (sorted(p.box.failed.letters), len(p.box.failed.days)), ([day + "-2"], 0))
    want("and still goes", [l["id"] for l in wait()], [day + "-2"]); p.box.unpair("go", True); broken_copy(p, "x"); want("no Go, no letter", post("send", day=day, seal=post("letter", day=day)[1]["seal"])[1]["problem"], "nobody"); p.off()


def load(name):
    """One of Legion's other parts."""
    made = importlib.util.spec_from_file_location(os.path.basename(name)[:-3], os.path.join(here, name)); part = importlib.util.module_from_spec(made); made.loader.exec_module(part)
    return part


def time_of_day():
    """Wherever the owner reads a time it's 9:14 AM, 12:12 AM, 2:20 PM, and AM never stands alone on the next line."""
    at = lambda h, m: time.mktime((2026, 12, 30, h, m, 0, 0, 0, -1)); times = ((0, 5), (0, 12), (9, 14), (11, 59), (12, 0), (12, 41), (14, 20), (23, 59)); right = ["12:05 AM", "12:12 AM", "9:14 AM", "11:59 AM", "12:00 PM", "12:41 PM", "2:20 PM", "11:59 PM"]; hard = [t.replace(" ", "\u00a0") for t in right]
    want("midnight, noon, one digit", [L.oclock(time.localtime(at(*t))) for t in times], hard)
    e = {"by": "app", "name": "a.txt", "files": 1, "state": "done", "from": "go", "to": "thor"}; want("a line of what passed through", [L.said({**e, "time": at(*t)}, at(12, 0)) for t in times], [f"a.txt, copied from your Go to your Thor, today {t}" for t in hard])
    b = load("../tools/legion_brain.py"); now = time.time(); want("until when Claude's plan is used up", b.clock(now), L.oclock(time.localtime(now)))
    d = load("../tools/legion_door.py"); told = [{**e, "time": at(*t), "n": n} for n, t in enumerate(times)]; door = types.SimpleNamespace(L=L, text=(-1e9, b""), look=types.SimpleNamespace(ledger=lambda **_: {"late": 0, "says": "", "entries": told, "more": False}))
    want("the whole list in the Go's file manager, the names under each other", [l[:12] for l in d.Door.list_txt(door).decode().split("\n") if "a.txt" in l], [f"  {t:>8}  " for t in hard])
    T = load("../legion/look.py"); T.time = types.SimpleNamespace(**{**vars(time), "time": lambda: at(23, 59)})
    try:
        want("the window: a column", [T.when(at(*t)) for t in times], right); want("with the day", T.App.full_time(None, at(0, 12)), "Today, 12:12 AM")
        long = [T.folded(f"{'x' * n} this happened today {t}. And more of it", w) for t in ("9:14 AM", "2:20\u00a0PM") for n in range(20) for w in range(12, 40)]; want("wherever a line is broken, AM and PM stay with their time", [l for lines in long for l in lines if re.match(r"\s*[AP]M", l) or "\u00a0" in l], [])
        window = type("Window", (), {**{k: getattr(T.App, k) for k in ("booking", "rule", "middle")}, "spot": lambda *_: None})()
        for w in (40, 80, 120):
            window.screen, window.body, window.book = T.Screen(w, 16), (1, 13), {"rows": [{**e, "time": at(*t), "size": 5} for t in times], "cursor": 0, "top": 0, "head": 0, "way": 0, "kind": 0, "words": "", "late": 0, "says": "", "loading": 0, "trouble": None}; window.booking()
            want(f"its list, {w} wide: the signs and the names under each other", ["".join(c[0] for c in r)[1:17] for r in window.screen.rows[4:12]], [f"{t:>8} {T.SIGN.get(T.kind('a.txt'), T.DOT)} a.txt" for t in right])
    finally:
        T.time = time


def handed_in():
    """The Go's side: what didn't work there reaches the PC, the letter lies in its box, and the answer comes back."""
    p = PC("handed in", "go"); at = os.path.join(top, "handed in go"); box = os.path.join(at, "letterbox"); os.makedirs(at); L.keep(os.path.join(at, "settings.json"), {"head": "go", "key": p.keys["go"], "box": f"127.0.0.1:{p.box.port}"}); L.KNOWN.clear(); me = L.Head(at); day = time.strftime("%Y-%m-%d"); lines = lambda: [(l["what"], l["times"], l["head"]) for d in p.box.failed.all()["days"] for l in d["lines"]]
    def slip():
        try: {}["Maria"]
        except KeyError as problem: me.slips.broke(problem)
    slip(); slip(); me = L.Head(at); slip(); want("it is written down there, without the words of the error", (os.path.exists(os.path.join(at, "failed.json")), "Maria" in open(os.path.join(at, "failed.json")).read(), [l["times"] for l in me.slips.owed()]), (True, False, [3])); port = p.box.port; asked = []; real = me.ask; me.ask = lambda *a, **k: asked.append(a[1]) or real(*a, **k); me.known["of"] = p.box.of
    me.hand(); want("and handed in", lines(), [("Something in Legion broke", 3, "go")]); me.hand(); want("not twice", asked, ["/failed"]); slip(); me.hand(); want("happened again", lines(), [("Something in Legion broke", 4, "go")])
    def older(*a, **k): asked.append(a[1]); raise L.No(404, "nothing")
    slip(); asked.clear(); me.ask = older; me.hand(); me.hand(); want("an older PC is asked once, and it waits here", (asked, len(me.slips.owed())), (["/failed"], 1)); me.known["of"] = "a new one"; me.ask = real; me.hand(); want("until the PC knows it", (lines()[0][1], me.slips.owed()), (5, []))
    def busy(*a, **k): raise L.No(503, "held")
    slip(); me.ask = busy; me.hand(); me.ask = real; me.hand(); want("a PC that was only busy is asked again", (lines()[0][1], me.slips.owed()), (6, []))
    with later(3 * 86400): me.slips.told([]); want("old ones that were handed in go", me.slips.lines, [])
    for text in ('[{"id": 5}, 7]', "{", '{"a": 1}'):
        with open(os.path.join(at, "failed.json"), "w") as f: f.write(text)
        want(f"its list holds {text}: a new one begins", L.Head(at).slips.lines, [])
    seal = p.box.failed.letter(day)["seal"]; p.box.failed.send(day, seal); news = lambda: me.ask("GET", "/wait?v=1&after=0&quick=1&post=1"); r = news(); me.letters(r); name = os.path.join(box, day + "-1.json"); words = p.box.failed.letters[day + "-1"]["words"]
    want("the letter lies in the box, whole, and nothing else", (os.listdir(box), L.read(name)["words"] == words, sorted(L.read(name)), p.box.failed.letters[day + "-1"]["state"]), ([day + "-1.json"], True, ["day", "id", "n", "when", "words"], "there"))
    with open(name, "w") as f: f.write("{}")
    me.letters(r); want("given twice, it isn't written over", open(name).read(), "{}"); me.letters({"post": [{"id": "../../x", "words": "x"}, {"id": day + "-2"}, 5]}); want("an odd one isn't written", os.listdir(box), [day + "-1.json"]); a = name[:-5] + ".answer.json"
    for text in ('{"when": 5, "wor', "[]", "7"):
        with open(a, "w") as f: f.write(text)
        me.letters({}); want(f"an answer that isn't one, {text}", (p.box.failed.letters[day + "-1"]["state"], sorted(os.listdir(box))), ("there", [day + "-1.answer.json", day + "-1.json"]))
    L.keep(a, {"when": 5, "words": "Mended in 1.3.1."}); me.letters({}); want("the answer comes back", p.box.failed.letters[day + "-1"]["answer"], {"when": 5, "words": "Mended in 1.3.1."}); asked.clear(); me.ask = lambda *b, **k: asked.append(b[1]) or real(*b, **k); me.letters({}); L.Head(at); want("once", asked, []); time.sleep(.02)
    L.keep(a, {"when": 6, "words": "And tested."}); me.letters({}); want("a new one takes its place", p.box.failed.letters[day + "-1"]["answer"]["words"], "And tested.")
    L.keep(a, {"when": 7, "words": "Out now."}); me.ask, posted = real, p.box.failed.posted; new = {"post": [{"id": day + "-3", "words": "x"}]}
    def full(body): raise OSError(errno.ENOSPC, "no room")
    def tries(do):
        try: do(); return "right"
        except L.No as n: return str(n.status)
    p.box.failed.posted = full; want("the PC's disk is full: that's no broken line", tries(lambda: me.letters(new)), "right"); p.box.failed.posted = posted; me.letters({}); want("and the answer goes in when there's room", p.box.failed.letters[day + "-1"]["answer"]["words"], "Out now.")
    def out(*a, **k): raise L.No(401, "who")
    me.ask = out; want("one that isn't linked any more hears of it", tries(lambda: me.letters(new)), "401"); p.off()


def plain_facts():
    """What a device says about a piece is passed on if it is what it should be: three numbers and a version."""
    p = PC("facts", "go", "thor"); says = [""]; p.serve("go", Film(b"abc", lambda first, asked, b: (b, says[0])))
    def got():
        status, data, headers = p.raw("thor", "GET", "/look/read?at=go:/a.bin&first=0&size=3"); return status, data if status == 200 else json.loads(data)["problem"], headers.get("Legion-File")
    for says[0] in ("0 3 3 18a3f-3-18a40", "0 3 3 18a3f-3", "0 3 3 -5-3-18a40", "0 3 3 s_1.x"):
        want(f"right: {says[0]}", got(), (200, b"abc", says[0]))
    for says[0] in ("", "0", "0 3 3", "0 3 3 a b", "0 3 3 a\tb", "0 3 3 \u00e9", "x 3 3 a", "\u0663 3 3 a", "0 3 3 " + "a" * 190):
        want(f"not right: {says[0][:12]!r}", got()[2], "")
    p.off()


def settings():
    """The settings lie there twice. If one is damaged, the other takes its place. If both are, the PC is closed until its owner has read why and opened it."""
    p = PC("settings", "go", "thor"); file, same = os.path.join(p.at, "settings.json"), os.path.join(p.at, "settings.same"); home = os.path.realpath(os.path.expanduser("~")); real = open; assert home.startswith(top); disks, L.Eyes.disks = L.Eyes.disks, lambda self, *a, **k: {}
    L.keep(file, {"head": "box"}); p.off(); p.on()              # the usual home, since a damaged file doesn't know of another one
    for n in ("Diary.txt", "Plain.txt"):
        with open(os.path.join(home, n), "w", encoding="utf-8") as f: f.write(n)
    def say(*words):
        """A command, as the owner types it on this PC."""
        out = io.StringIO()
        with contextlib.redirect_stdout(out), instead(L, "ALONE", True), instead(L, "PORT", p.box.port):
            me = L.here_on_pc(p.at)
            try:
                if words[0] == "status": code = L.do_status(me)
                elif words[0] == "update": code = L.do_update(p.at, me, words[1])
                elif words[0] == "sight": code = L.sight.command(L.me_(), p.at, me, words[1])
                else:
                    if words[1] in ("on", "off"): code = L.do_look(p.at, me, words[1] == "on")
                    else:
                        with L.held(os.path.join(p.at, "settings.lock")): code = L.do_hide(p.at, me, words[1], " ".join(words[2:]))
            except L.No as n:
                print(n.words); code = n.what
        return code, out.getvalue().strip()
    def setup():
        with contextlib.redirect_stdout(io.TextIOWrapper(io.BytesIO())), instead(L, "landing", lambda s: (p.folder, False)), instead(L, "home", lambda: p.at): L.main(["setup", "box"])
    def sees():
        """What the Go sees there: names, or why not."""
        r = p.ask("go", "GET", "/look/list?at=box:/"); return sorted(i["name"] for i in r[1]["items"]) if r[0] == 200 else (r[0], r[1]["problem"], r[1]["words"])
    def damage(*files, how=b'{"head": "bo'):
        for f in files:
            with open(f, "wb") as out: out.write(how)
    WHY = (403, "closed", "The settings of the mother box were damaged, so it shows its files to nobody for now. Open Legion on the PC, it tells you there what to do."); B = "Legion's settings on this PC were damaged, so your other devices can't look into it, and what you had hidden is forgotten. Hide it again first, for example: legion look hide \"Tax papers\". Then type: legion look on"
    setup(); p.off(); p.on(); want("open, nothing hidden", sees(), ["Diary.txt", "Plain.txt"]); say("look", "hide", "Diary.txt"); want("one hidden", sees(), ["Plain.txt"]); want("both the same", L.read(file), L.read(same)); want("nothing about it is said", "damaged" in say("status")[1], False)
    if os.name != "nt": want("nobody else may read the second one", os.stat(same).st_mode & 0o77, 0)
    # One of them
    for how in (b"", bytes(300), b'{"head": "bo', b"[]", b"\xff\xfe"):
        for again in (False, True):
            damage(file, how=how); (p.off(), p.on()) if again else None
            want(f"damaged ({how[:6]!r}{', and a start' if again else ''}): the second one is taken", (sees(), L.read(file).get("hide"), L.read(file)["head"]), (["Plain.txt"], ["Diary.txt"], "box"))
    want("one quiet line about each", (p.log().count("their copy has taken their place"), "forgotten" in p.log()), (10, False)); damage(same); want("the second one alone", sees(), ["Plain.txt"]); p.off(); p.on(); want("is written anew at the next start", L.read(same), L.read(file))
    # The power goes between the two
    def cut(*words):
        with instead(os, "replace", lambda old, new, move=os.replace: (_ for _ in ()).throw(Cut()) if str(new) == file else move(old, new)):
            try: say(*words)
            except Cut: pass
    cut("look", "hide", "Plain.txt"); want("in the middle of hiding: what was hidden before stays hidden", sees(), ["Plain.txt"]); damage(file); want("damaged as well: hidden", sees(), [])
    say("look", "unhide", "Plain.txt"); L.keep(file, {**L.read(file), "hide": ["Diary.txt"]}); say("look", "off"); shut = sees(); cut("look", "on"); want("in the middle of opening: still closed", (sees() == shut, shut[1]), (True, "closed")); p.off(); p.on(); damage(file); want("and after a start, whatever happens", sees()[1:2], ("closed",)); say("look", "on"); want("open", sees(), ["Plain.txt"])
    # One that an older version of Legion wrote alone
    with open(same, encoding="utf-8") as f: old = json.dumps({k: v for k, v in json.load(f).items() if k != "hide"})
    with open(same, "w", encoding="utf-8") as f: f.write(old)
    os.utime(same, (time.time() - 3600,) * 2); damage(file); want("a second one that is older isn't taken", sees(), WHY)
    # Both: it stays closed, whatever is written, and however often it is damaged
    want("and the first one is kept", os.path.exists(file + ".broken"))
    if os.name != "nt": want("for nobody else to read: a key may stand in it", os.stat(file + ".broken").st_mode & 0o77, 0)
    want("the log says it", B in p.log())
    for what, do in (("a start", lambda: (p.off(), p.on())), ("the setup", setup), ("update off", lambda: say("update", "off")), ("sight off", lambda: say("sight", "off")), ("look off", lambda: say("look", "off")), ("hiding something", lambda: say("look", "hide", "Other")), ("once more damaged", lambda: damage(file)), ("both once more, and a start", lambda: (p.off(), damage(file, same), p.on())), ("the setup after that", setup)):
        do(); want(f"closed after {what}", (sees(), L.read(file)["head"], p.box.sights.closed()), (WHY, "box", True))
    # What the owner reads, and then opens
    want("opening says why first, and opens nothing", ((r := say("look", "on"))[0], r[1].startswith(B), sees()), (1, True, WHY)); want("the folder, too", "If you had chosen a folder of your own for what arrives: it lands in" in r[1])
    damage(file, same); want("damaged again: from the beginning", (say("look", "on")[0], sees()), (1, WHY)); damage(file, same); want("status says it first of all", (say("status")[1].startswith(B), sees()), (True, WHY))
    say("look", "hide", "Diary.txt"); code, words = say("look", "on"); want("then it opens, with what is hidden now, and the screen stays closed", (code, words.endswith("Its screen stays closed to the others. To open that too: legion sight on"), sees(), p.box.sights.closed()), (0, True, ["Plain.txt"], True))
    say("sight", "on"); want("the screen by its own word", (p.box.sights.closed(), "damaged" in L.read(file), "forgotten" in say("status")[1], "forgotten" in say("look", "hidden")[1]), (False, False, False, False))
    # For whoever works for the owner here, too
    ask = lambda: [p.box.desk.eyes.hidden(os.path.join(home, n)) for n in ("Diary.txt", "Plain.txt")]; own = os.path.join(p.folder, "one"); want("what is hidden is known", ask(), [True, False]); damage(file, same); sees(); want("still, as long as it runs", ask(), [True, False]); p.off(); p.on()
    want("after a start nothing outside its own folder", (ask(), p.box.desk.eyes.hidden(os.path.join(own, "a.txt"), own), p.box.desk.eyes.hidden(os.path.join(home, "Plain.txt"), own), p.box.desk.eyes.mentions("dir")), ([True, True], False, True, True)); say("status"); want("and the same once it is said", ask(), [True, True]); mine = L.Eyes("box", p.at, p.folder); want("the owner's own commands go on", mine.hidden(os.path.join(home, "Plain.txt")), False)
    with instead(L, "by_claude", lambda at: True): want("a Claude's don't", mine.hidden(os.path.join(home, "Plain.txt")), True)
    say("look", "on"); want("opened: as before", ask(), [False, False])
    # Held by another program: that is no damage
    say("look", "hide", "Diary.txt"); held = [file]
    def busy(at, *a, **k):
        if at in held: raise PermissionError(errno.EACCES, "held")
        return real(at, *a, **k)
    before = L.read(file)
    with instead(L, "open", busy) if hasattr(L, "open") else instead(__import__("builtins"), "open", busy), instead(time, "sleep", lambda s, wait=time.sleep: wait(min(s, .001))):
        want("held: it goes on as it was", sees(), ["Plain.txt"]); want("and nothing is changed", [say(*w)[0] for w in (("look", "on"), ("look", "off"), ("look", "hide", "x"), ("update", "off"), ("sight", "off"))], ["held"] * 5)
        held[:] = [same]
    want("nothing is forgotten", (L.read(file), sees()), (before, ["Plain.txt"]))
    with open(os.path.join(here, "../legion/setup.ps1"), encoding="utf-8") as f: menu = f.read()
    want("the Start menu says it before anything else", ("function Show-Menu($at) {\n    Show-Damaged $at\n" in menu, re.search(r'-like "(.*?)\*"', menu.partition("function Show-Damaged")[2])[1] == B[:17]), (True, True))
    # A new PC, and one with an old damaged file lying around
    q = PC("new"); L.gone(os.path.join(q.at, "settings.json")); open(os.path.join(q.at, "settings.json.broken"), "w").close(); q.off(); q.on(); want("a new one is open", q.box.desk.closed(), False); q.off(); p.off(); L.Eyes.disks = disks
    at = os.path.join(top, "device"); os.makedirs(at); L.keep(os.path.join(at, "settings.json"), {"head": "go", "hide": ["x"]}); damage(os.path.join(at, "settings.json"), os.path.join(at, "settings.same"))
    with contextlib.redirect_stderr(io.StringIO()): s = L.read(os.path.join(at, "settings.json"), {})
    try: r = L.Head(at).ask("GET", "/wait", patience=1)
    except (L.Away, L.No) as a: r = "no answer"
    want("such a device waits quietly", r, "no answer")
    want("a device that can't know any more which one it is: closed, and it stays so", (s.get("head"), s["look"], L.read(os.path.join(at, "settings.json"))["damaged"]), (None, False, True))


def updated():
    """Closed, its screen off, something hidden. Then the settings are damaged, and the owner picks Update: that's the setup's own command, in a process of its own."""
    for what, same, moved in (("the second one is fine", None, False), ("the second one is damaged, too", b'{"he', False), ("there is no second one", b"", False), ("an older version has put them aside", b"", True)):
        p = PC("updated " + what[-9:], "go"); file = os.path.join(p.at, "settings.json"); home = os.path.realpath(os.path.expanduser("~")); assert home.startswith(top); disks, L.Eyes.disks = L.Eyes.disks, lambda self, *a, **k: {}
        for n in ("Diary.txt", "Plain.txt"):
            with open(os.path.join(home, n), "w", encoding="utf-8") as f: f.write(n)
        L.keep(file, {"head": "box", "look": False, "sight": False, "hide": ["Diary.txt"]}); p.off(); p.on(); p.off()
        with open(file, "wb") as f: f.write(b'{"head": "bo')
        if same is not None:
            os.unlink(file[:-5] + ".same")
            if same:
                with open(file[:-5] + ".same", "wb") as f: f.write(same)
        if moved: os.replace(file, file + ".broken")
        said = lambda *words: (lambda r: (r.returncode, r.stdout.strip().replace("\r", "")))(subprocess.run([sys.executable, "-I", "-X", "utf8", path, *words], env={**os.environ, "NABERIUS_LEGION": p.at}, capture_output=True, text=True, encoding="utf-8", stdin=subprocess.DEVNULL, timeout=60))
        def now():
            r = p.ask("go", "GET", "/look/list?at=box:/"); return r[0], r[1].get("problem"), p.box.sights.closed(), "Diary.txt" in str(r[1])
        want(f"{what}: the setup does its part", said("setup", "box", "--folder", p.folder), (0, "This PC is the mother box now."))
        for when in ("after it", "after a start"):
            p.on(); want(f"{what}: closed {when}, the screen too, and nothing hidden to be seen", now(), (403, "closed", True, False)); p.off()
        want(f"{what}: and after the setup once more", (said("setup", "box", "--folder", p.folder)[0], p.on() and now()), (0, (403, "closed", True, False)))
        first = said("look", "on")
        if same is None: want("nothing is forgotten: opened, it stays hidden", (first[0], [i["name"] for i in p.ask("go", "GET", "/look/list?at=box:/")[1]["items"]], p.box.sights.closed()), (0, ["Plain.txt"], True))
        else: want(f"{what}: the first \"look on\" says it's forgotten, and opens nothing", (first[0], "what you had hidden is forgotten" in first[1], now()), (1, True, (403, "closed", True, False)))
        p.off(); L.Eyes.disks = disks


def missing():
    """The settings aren't there at all. On the PC the second ones take their place, and without them it is closed, unless it never was linked. A device isn't linked then, and forgets nothing for the next time."""
    home, disks = os.path.realpath(os.path.expanduser("~")), L.Eyes.disks; assert home.startswith(top); L.Eyes.disks = lambda self, *a, **k: {}
    for n in ("Diary.txt", "Plain.txt"):
        with open(os.path.join(home, n), "w", encoding="utf-8") as f: f.write(n)
    CLOSED = {"head": "box", "look": False, "sight": False, "hide": ["Diary.txt"]}; OPEN = {"head": "box", "hide": ["Diary.txt"]}; n = 0
    def pc(what, *devices):
        nonlocal n
        n += 1; p = PC(f"missing {n}", *devices); p.file, p.same, p.aside = (os.path.join(p.at, "settings." + e) for e in ("json", "same", "json.broken")); L.keep(p.file, what); p.off(); p.on(); return p
    def drop(*files):
        for f in files:
            if os.path.exists(f): os.unlink(f)
    def sees(p):
        r = p.ask("go", "GET", "/look/list?at=box:/"); return sorted(i["name"] for i in r[1]["items"]) if r[0] == 200 else r[1]["problem"], "closed" if p.box.sights.closed() else "open"
    said = lambda at, *words: (lambda r: (r.returncode, r.stdout.strip().replace("\r", "")))(subprocess.run([sys.executable, "-I", "-X", "utf8", path, *words], env={**os.environ, "NABERIUS_LEGION": at}, capture_output=True, text=True, encoding="utf-8", stdin=subprocess.DEVNULL, timeout=60))
    setup = lambda p: said(p.at, "setup", "box", "--folder", p.folder); shut = lambda s: {k: (s or {}).get(k) for k in ("head", "look", "sight", "hide", "damaged")}; NEW = {"head": "box", "look": False, "sight": False, "hide": None, "damaged": True}
    # The second ones are there
    for name, do in (("while it runs", lambda p: drop(p.file)), ("before a start", lambda p: (p.off(), drop(p.file), p.on())), ("before the setup", lambda p: (p.off(), drop(p.file), want("the setup does its part", setup(p)[0], 0), p.on()))):
        p = pc(CLOSED, "go"); do(p); want(f"gone {name}: closed as before", (sees(p), shut(L.read(p.file)), os.path.exists(p.file)), (("closed", "closed"), {**CLOSED, "damaged": None}, True)); want(f"gone {name}: the log says so once", p.log().count("the settings were gone, their copy has taken their place"), 1); p.off()
    p = pc(OPEN, "go"); drop(p.file); want("gone before anybody has looked: open as before, and hidden is hidden", (sees(p), p.box.desk.eyes.hidden(os.path.join(home, "Diary.txt"))), ((["Plain.txt"], "open"), True)); drop(p.file); eyes = L.Eyes("box", p.at, p.folder); want("also for whoever asks for a single file first", (eyes.hidden(os.path.join(home, "Diary.txt")), eyes.hidden(os.path.join(home, "Plain.txt"))), (True, False)); p.off()
    # Without them
    for name, do in (("while it runs", lambda p: drop(p.file, p.same)), ("before a start", lambda p: (p.off(), drop(p.file, p.same), p.on())), ("before a start, the second ones only damaged", lambda p: (p.off(), drop(p.file), open(p.same, "w").close(), p.on())), ("before the setup", lambda p: (p.off(), drop(p.file, p.same), setup(p), p.on())), ("and an older version has written only what it was told", lambda p: (p.off(), drop(p.file, p.same), open(p.file, "w").write('{"update": false}') and setup(p), p.on()))):
        p = pc(OPEN, "go"); do(p); want(f"without both, {name}: closed", (sees(p), shut(L.read(p.file))), (("closed", "closed"), NEW)); p.off(); r = said(p.at, "look", "on"); want(f"without both, {name}: opening says why first", (r[0], "what you had hidden is forgotten" in r[1]), (1, True))
    p = pc(OPEN, "go"); p.off(); drop(p.same); os.replace(p.file, p.aside); os.replace(os.path.join(p.at, "keys.json"), os.path.join(p.at, "keys.json.broken")); setup(p); want("put aside, and the keys as well: closed", shut(L.read(p.file)), NEW)
    p = pc(OPEN, "go"); p.off(); old = {k: v for k, v in OPEN.items() if k != "hide"}
    with open(p.same, "w", encoding="utf-8") as f: json.dump(old, f)
    os.utime(p.same, (time.time() - 3600,) * 2); os.replace(p.file, p.aside); p.on(); want("put aside by an older version, and the second ones are older than that: closed", (sees(p), shut(L.read(p.file))), (("closed", "closed"), NEW)); p.off()
    # Not for long, and never linked
    p = pc(OPEN, "go"); before = L.read(p.file)
    for both in (False, True):
        files = [p.file, p.same][:1 + both]
        for f in files: os.replace(f, f + ".away")
        back = threading.Timer(.3, lambda: [os.replace(f + ".away", f) for f in files[::-1]]); back.start(); want("gone for a moment: nothing has happened", (sees(p), L.read(p.file), "the settings" in p.log()), ((["Plain.txt"], "open"), before, False)); back.join()
    p.off(); p = pc({"head": "box"}); p.off(); drop(p.file, p.same); begun = time.monotonic(); want("never linked: a new one, and at once", (L.read(p.file, {}), time.monotonic() - begun < .5, setup(p)[0], shut(L.read(p.file))), ({}, True, 0, {"head": "box", "look": None, "sight": None, "hide": None, "damaged": None}))
    # A device
    p = pc({"head": "box"}, "go"); at = os.path.join(top, "missing device"); os.makedirs(at); file, same, note = (os.path.join(at, n) for n in ("settings.json", "settings.same", "hidden.json")); mine = {"head": "go", "box": "127.0.0.1:1", "key": "old", "look": False, "sight": False, "hide": ["Diary.txt"], "speed": 5}
    def join():
        out = io.StringIO(); L.KNOWN.clear()          # a program of its own
        with contextlib.redirect_stdout(out), instead(L, "ALONE", True): code = L.do_join(at, [f"127.0.0.1:{p.box.port}", p.box.pair()["code"]], "go")
        s = L.read(file, {}); return code, "damaged" in out.getvalue(), s.get("head"), s.get("key") not in (None, "old"), {k: s.get(k) for k in ("look", "sight", "hide")}
    L.keep(file, mine); drop(file); me = L.Head(at); want("a device without them isn't linked, and stays closed", (me.head, me.key, me.box, me.open_to_look(), L.sight.Shown(me, L).open(), me.eyes.hidden(os.path.join(home, "Diary.txt")), os.path.exists(file)), (None, None, "", False, False, True, False))
    want("linked again, nothing is forgotten, and the key is a new one", join(), (0, False, "go", True, {"look": False, "sight": False, "hide": ["Diary.txt"]}))
    with contextlib.redirect_stdout(io.StringIO()): L.do_leave(L.Head(at))
    want("leaving takes both", [os.path.exists(f) for f in (file, same, note)], [False, False, True]); want("linked again after that: hidden is hidden, else open, as ever", join(), (0, False, "go", True, {"look": None, "sight": None, "hide": ["Diary.txt"]}))
    for name, broken in (("the second ones", same), ("what was hidden", note)):
        drop(file, same, note)
        with open(broken, "w", encoding="utf-8") as f: f.write('{"hea')
        want(f"{name} can't be read: linked again it is closed, and says why", join(), (0, True, "go", True, {"look": False, "sight": False, "hide": None}))
    drop(file, same, note); want("a new device: open", join(), (0, False, "go", True, {"look": None, "sight": None, "hide": None})); p.off(); L.Eyes.disks = disks


def big_ones():
    """The phone's page leaves big files to the phone's browser, which tells nobody how it went. The PC knows what has gone out, says no more than that, and keeps the file for a while."""
    p, was, real = PC("big ones", "go"), getattr(L.Box, "PAGE", None), time.time; L.Box.PAGE, size, tag = 16 << 20, 48 << 20, []; data = random.Random(9).randbytes(1 << 20) * 48; half = size // 2
    own = {"Cookie": "legion=" + p.box.visit(p.box.link()["link"].split("k=")[1]), "Origin": f"http://127.0.0.1:{p.box.port}", "Content-Type": "application/json"}
    def phone(method, where, cut=None, **head):
        """cut: the line breaks after so many bytes"""
        c = http.client.HTTPConnection("127.0.0.1", p.box.port, timeout=30)
        try:
            c.request(method, where, b"{}" if method == "POST" else None, {**own, "Origin": f"http://127.0.0.1:{p.box.port}", **{k.replace("_", "-"): v for k, v in head.items()}}); r = c.getresponse(); tag[:] = [r.headers.get("ETag") or ""]; return r.status, r.read(cut)
        finally:
            c.close()
    entry = lambda c: p.box.files[c * 16]; there = lambda c: os.path.exists(entry(c)["path"]); at = lambda c: "/file/" + c * 16; guess = lambda c: phone("POST", "/took/" + c * 16)[0]
    waits = lambda c: (time.sleep(.3), "phone" not in entry(c)["took"])[1]; goes = lambda c: bool(until(lambda: "phone" in entry(c)["took"], 5))
    def page(after): return json.loads(phone("GET", f"/wait?v=1&after={after}&of={p.box.of}&quick=1&live=1")[1])
    hears = lambda after: {f["name"]: (f["took"], f.get("out")) for f in page(after)["files"]}
    give = lambda c, what=data: p.up("go", c * 16, f"{c}.bin", what, "phone")
    give("a"); begun = page(0)["now"]
    want("the page's own guess counts for nothing with a big one", (guess("a"), waits("a"), there("a")), (200, True, True))
    want("the browser asks for the first two bytes and the last thousand: that isn't all", (phone("GET", at("a"), Range="bytes=0-1"), phone("GET", at("a"), Range=f"bytes={size - 1000}-"), waits("a")), ((206, data[:2]), (206, data[-1000:]), True))
    want("the same half twice isn't all either", ([phone("GET", at("a"), Range=f"bytes=0-{half - 1}") == (206, data[:half]) for _ in range(2)], waits("a")), ([True, True], True))
    want("the page hears how much has gone out", hears(begun), {"a.bin": ([], half + 1000)})
    want("the rest: now all of it has gone out, without a word from the page", (phone("GET", at("a"), Range=f"bytes={half}-")[0], goes("a")), (206, True))
    want("the open page hears that, a new one isn't offered it again", (hears(begun).get("a.bin", [0])[0], hears(0)), (["phone"], {}))
    want("its line may have broken in the last bytes, so it can still be had", phone("GET", at("a"), Range=f"bytes={size - 1000}-"), (206, data[-1000:]))
    give("b"); first = phone("GET", at("b"), cut=half); mark = tag[0]; want("it breaks off half way", (len(first[1]), waits("b"), 0 < sum(y - x for x, y in entry("b").get("out", [])) < size), (half, True, True))
    want("a second page begins anew and breaks off too", (len(phone("GET", at("b"), cut=size // 8)[1]), guess("b"), waits("b")), (size // 8, 200, True))
    rest = phone("GET", at("b"), Range=f"bytes={half}-", If_Range=mark); want("the browser goes on where it was: whole, and all has gone out", (bool(mark), rest[0], first[1] + rest[1] == data, goes("b")), (True, 206, True, True))
    give("c"); want("it has the beginning of another version: it gets all of this one, not the end", ((r := phone("GET", at("c"), Range=f"bytes={half}-", If_Range='"another"'))[0], r[1] == data), (200, True))
    for c, how in (("d", "goes on"), ("e", "says nothing of what it has")):                # the power went, so what had gone out isn't written down
        give(c); phone("GET", at(c), cut=half); waits(c); mark = tag[0]; p.off(); note = p.box.path("files", c * 16); L.keep(note, {**L.read(note, {}), "out": []}); p.on()
        r = phone("GET", at(c), Range=f"bytes={half}-", **({"If_Range": mark} if c == "d" else {})); want(f"the PC began anew in the middle, the browser {how}", (r == (206, data[half:]), goes(c) if c == "d" else waits(c)), (True, True))
    want("begun again: all of it", (len(phone("GET", at("e"))[1]), goes("e")), (size, True))
    e = entry("e")
    with p.box.lock: p.box.files.pop(e["id"]); os.unlink(p.box.path("files", e["id"]))
    p.box.went_out({**e, "out": []}, 0, 5); want("an entry that has gone meanwhile doesn't come back", os.path.exists(p.box.path("files", e["id"])), False); p.box.files[e["id"]] = e
    give("f", b"note"); want("a small one waits until its page has it, and can be had again", (phone("GET", at("f")), waits("f"), guess("f"), waits("f"), phone("GET", at("f"))), ((200, b"note"), True, 200, False, (200, b"note")))
    give("g", b"note"); entry("g")["made"] = real() - 5 * 86400; guess("g"); p.box.sweep(); want("it is kept for a day after it went out, not after it came", there("g"), True)
    with instead(time, "time", lambda: real() + 26 * 3600): p.box.sweep()
    want("then it goes", os.listdir(os.path.join(p.at, "files")), []); L.Box.PAGE = was
    at = os.path.join(top, "big ones device"); os.makedirs(at); L.keep(os.path.join(at, "settings.json"), {"head": "go", "key": p.keys["go"], "box": f"127.0.0.1:{p.box.port}"}); L.KNOWN.clear(); me = L.Head(at); told = []; me.news = lambda *what, **more: told.append(what[2])
    for to in ["phone"], ["thor", "phone"], ["thor"]: me.arrived({"id": os.urandom(8).hex(), "name": "a.bin", "to": to, "took": to, "stuck": {}, "gone": False})
    want("who sent it hears no more than that either", told, ["a.bin has gone out to your phone.", "a.bin is on your Thor now and has gone out to your phone.", "a.bin is on your Thor now."]); p.off()


def own_dates():
    """A file that is sent keeps its own date, up to the PC and down to a device. When it came is another matter, and that's what "send that on" goes by."""
    old, day, now = 1555555555.25, 86400, time.time(); p = PC("own dates", "go", "thor"); there = {}; files = os.path.join(p.at, "files")
    for h in ("go", "thor"):
        at = os.path.join(top, f"dates {h}"); L.KNOWN.clear(); L.keep(os.path.join(at, "settings.json"), {"head": h, "key": p.keys[h], "box": f"127.0.0.1:{p.box.port}", "downloads": os.path.join(at, "got here")}) if not os.makedirs(at) else None; there[h] = L.Head(at); there[h].news = lambda *a, **b: None
    go, thor = there["go"], there["thor"]; date = lambda path: round(os.path.getmtime(path), 2); landed = lambda name: os.path.join(p.folder, "From your Go", name)
    def send(name, when, to, n=[0]):
        n[0] += 1; path = os.path.join(go.at, name); id_ = f"{n[0]:016x}"
        with open(path, "wb") as f: f.write(name.encode())
        os.utime(path, (when, when)); go.leave({"kind": "file", "id": id_, "path": path, "name": name, "to": to}); go.carried(); return id_
    def fetch(id_, **more):
        f = next(f for f in p.ask("thor", "GET", "/wait?v=1&after=0&quick=1")[1]["files"] if f["id"] == id_); f = {k: v for k, v in {**f, **more}.items() if v != "none"}; thor.known["files"] = [f]; thor.download(f); return thor.got(id_)
    one = send("photo.jpg", old, ["box", "thor"]); want("up: the PC's copy has the file's own date", date(landed("photo.jpg")), old)
    want("when it came stays when it came", (abs(p.box.files[one]["made"] - now) < 60, [abs(e["time"] - now) < 60 for e in p.box.desk.book.all.values() if e["name"] == "photo.jpg"][:1]), (True, [True]))
    os.makedirs(thor.downloads); newer = os.path.join(thor.downloads, "older arrival.txt"); open(newer, "w").close(); os.utime(newer, (now - 60, now - 60))
    got = fetch(one); want("down: so has the Thor's", date(got), old); want("and it's still the one that came last", L.newest(thor)[1], got)
    two = send("only for the thor.jpg", old, ["thor"]); want("one that the PC only passes on", date(fetch(two)), old)
    path = os.path.join(thor.at, "back.jpg"); open(path, "w").close(); os.utime(path, (old, old)); thor.leave({"kind": "file", "id": "9" * 16, "path": path, "name": "back.jpg", "to": ["box", "go"]}); thor.carried(); go.known["files"] = [next(f for f in p.ask("go", "GET", "/wait?v=1&after=0&quick=1")[1]["files"] if f["id"] == "9" * 16)]; go.download(go.known["files"][0])
    want("and the other way round, from the Thor over the PC to the Go", (date(os.path.join(p.folder, "From your Thor", "back.jpg")), date(go.got("9" * 16))), (old, old))
    for name, when in (("tomorrow", now + day), ("in ten minutes", now + 600), ("no date at all", 0), ("two days after 1970", 2 * day), ("1979", 3e8)):
        id_ = send(f"{name}.jpg", when, ["box", "thor"]); want(f"{name}: today, as before, in both places", (abs(date(landed(f"{name}.jpg")) - now) < 60, abs(date(fetch(id_)) - now) < 60), (True, True))
    p.up("go", "e" * 16, "silent.jpg", b"s", "box,thor"); want("an older Legion that tells no date: today, and none is told on", (abs(date(landed("silent.jpg")) - now) < 60, "time" in p.box.shown(p.box.files["e" * 16]), abs(date(fetch("e" * 16)) - now) < 60), (True, False, True))
    three = send("to an older one.jpg", old, ["thor"]); want("an older PC that tells no date: today", abs(date(fetch(three, time="none")) - now) < 60, True)
    for n, odd in enumerate((None, "x", -5, 1e300, True, [1], 3e8, now + 9 * day)): want(f"told {odd!r}: today", abs(date(fetch(send(f"odd {n}.jpg", old, ["thor"]), time=odd)) - now) < 60, True)
    for n, odd in enumerate(("", "x", "-5", "1e9", "300000000", "nan", "9" * 30, "1.5.5")): want(f"the PC is told {odd!r}: today", (p.ask("go", "POST", "/file?" + urllib.parse.urlencode({"id": f"{n:x}" * 16, "name": f"told {n}.jpg", "to": "box", "at": 0, "size": 1, "time": odd}), b"x")[0], abs(date(landed(f"told {n}.jpg")) - now) < 60), (200, True))
    half = os.path.join(files, "f" * 16 + ".part"); L.keep(half, 1); os.utime(half, (old, old)); L.keep(p.box.path("swept"), {"last": time.time() - 60, "trusted": 1}); p.box.sweep(); want("the power goes when a half just got its date: it isn't cleared away for that", os.path.exists(half), True); p.off(); p = PC("own dates, by hand", "app", "go")
    want("the app hands something over to be copied", p.ask("app", "POST", "/look/give?" + urllib.parse.urlencode({"id": "a" * 16, "at": 0, "size": 5, "name": "c.bin", "to": "go:/x", "time": f"{old:.6f}"}), b"hello")[0], 200)
    want("it keeps its date, too", date(os.path.join(p.at, "store", "a" * 16)), old); p.off()


def shorter():
    """A file that gets shorter while it is being sent: the rest of it never comes, and whoever sends it hears that."""
    p = PC("shorter", "go"); at = os.path.join(top, "shorter device"); os.makedirs(at); film = os.path.join(at, "film.bin")
    L.keep(os.path.join(at, "settings.json"), {"head": "go", "key": p.keys["go"], "box": f"127.0.0.1:{p.box.port}"}); L.KNOWN.clear(); me = L.Head(at); asked = []
    with open(film, "wb") as f: f.write(os.urandom(L.PIECE + 1000))
    def ask(method, path, body=None, **more):
        asked.append(len(body or b""))
        if len(asked) == 1: os.truncate(film, 10)
        if len(asked) > 20: raise L.Away("the check has seen enough")
        return L.Head.ask(me, method, path, body, **more)
    me.ask = ask; me.leave({"kind": "file", "id": "s" * 16, "path": film, "name": "film.bin", "to": ["box"]}); told = []; me.news = lambda *what, **more: told.append(what[1:3])
    want("a file that gets shorter on the way: it ends, and says so", (me.carried(), len(asked), told, list(me.out())), (False, 1, [("problem", "film.bin changed while it was being sent. Send it once more.")], [])); p.off()


begun = time.monotonic()
for test in (one_name, held_open, once, odd_pieces, other_size, delivered, wrong_clock, room_for_all, says_why, odd_entries, damaged, there_again, odd_lists, still_the_same, odd_numbers, charging, only_the_app, charging_here, always_heard, whole_questions, still_written, stopped_then_again, endless_words, marked_scripts, own_names, what_failed, the_letter, time_of_day, handed_in, plain_facts, settings, updated, missing, big_ones, own_dates, shorter):
    if not [o for o in only if o[0] != "-"] or test.__name__ in only:
        try:
            test()
        except Exception:
            want(f"{test.__name__} broke off", traceback.format_exc(), "")
shutil.rmtree(top, ignore_errors=True)
if not bad:
    print(f"Legion: the PC holds, whatever happens, {time.monotonic() - begun:.0f} seconds.")
sys.stdout.flush(); os._exit(bool(bad))
