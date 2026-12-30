"""Tries what the PC does when something isn't as it should be: it goes off in the middle, its disk or its clock is wrong, a file is held by another program, a device says nonsense. Runs on Linux and on Windows."""
import contextlib, errno, hashlib, http.client, importlib.util, json, os, random, shutil, socket, sys, tempfile, threading, time, traceback, types, urllib.parse
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "..", "tools", "legion.py")
top = os.path.realpath(tempfile.mkdtemp(prefix="legion-hold-"))
for n in [n for n in os.environ if n.startswith(("NABERIUS", "CLAUDE"))]:
    del os.environ[n]
os.environ.update({"NABERIUS_LEGION_ALONE": "1", "NABERIUS_TAILSCALE": "/nowhere", "NABERIUS_APOLLO": "1", **{n: os.path.join(top, "home") for n in ("HOME", "USERPROFILE", "LOCALAPPDATA", "APPDATA", "XDG_STATE_HOME", "XDG_CONFIG_HOME")}})     # never the real ones of whoever runs this
os.makedirs(os.path.join(top, "home")); sys.dont_write_bytecode = True
made = importlib.util.spec_from_file_location("legion", path); L = importlib.util.module_from_spec(made); made.loader.exec_module(L)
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
        self.at, self.folder, self.keys, self.lines = os.path.join(top, name, "state"), os.path.join(top, name, "Legion"), {}, []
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

    def files(self, folder=None):
        """{name: content}"""
        out, folder = {}, folder or self.folder
        for r, _, names in os.walk(folder):
            for n in names:
                with open(os.path.join(r, n), "rb") as f:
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
        want("the log says it, too", "second note.txt" in p.log())
        if os.name == "nt":                     # and once for real
            p.piece("go", "c" * 16, "third.txt", 0, 9, b"12345678")
            with open(os.path.join(p.at, "files", "c" * 16 + ".part"), "rb"), instead(L.Box, "HELD", .3):
                want("held in earnest", (p.piece("go", "c" * 16, "third.txt", 8, 9, b"9")[1]["problem"], len(p.files())), ("held", 1))
        left[0] = 0; want("let go: it goes on without being sent again", (p.piece("go", "b" * 16, "second note.txt", len(data), len(data), b"")[0], p.files().get("From your Go/second note.txt") == data), (200, True))
    p.off()


begun = time.monotonic()
for test in (one_name, held_open):
    if not [o for o in only if o[0] != "-"] or test.__name__ in only:
        try:
            test()
        except Exception:
            want(f"{test.__name__} broke off", traceback.format_exc(), "")
shutil.rmtree(top, ignore_errors=True)
if not bad:
    print(f"Legion: the PC holds, whatever happens, {time.monotonic() - begun:.0f} seconds.")
sys.stdout.flush(); os._exit(bool(bad))
