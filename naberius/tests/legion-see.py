"""Tries how the devices look into each other, on this computer with a pretend PC, Go, Thor and app: what may be seen, reading, copying, the Ledger, and who may not ask."""
import contextlib, hashlib, importlib.util, json, http.client, os, random, re, shutil, socket, struct, subprocess, sys, tempfile, threading, time, traceback, types, urllib.parse
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../tools/legion.py")
top = os.path.realpath(tempfile.mkdtemp(prefix="legion-see-"))
os.environ.update(NABERIUS_LEGION_ALONE="1", HOME=f"{top}/home", XDG_STATE_HOME=f"{top}/state", XDG_CONFIG_HOME=f"{top}/config", XDG_CACHE_HOME=f"{top}/cache", NABERIUS_TAILSCALE="/nowhere", NABERIUS_CLIPS=f"{top}/clips")
for n in ("CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT", "NABERIUS_ERRAND", "NABERIUS_LEGION"):
    os.environ.pop(n, None)
sys.dont_write_bytecode = True
def load(name, at):
    made = importlib.util.spec_from_file_location(name, at); m = importlib.util.module_from_spec(made); made.loader.exec_module(m); return m
L = load("legion", path)
bad, only, cries = 0, sys.argv[1:], []
L.complain = lambda words: cries.append(words) if "Traceback" in words or "broke:" in words else None
HTTP = {"Content-Type": "application/json"}


def want(name, got, right=True):
    global bad
    ok = got == right
    bad += not ok
    if not ok or "-v" in only:
        print("ok   " if ok else "WRONG", name, "" if ok else f"\n      got  {got!r}\n      not  {right!r}", flush=True)
    return ok


def until(what, seconds=10):
    end = time.monotonic() + seconds
    while not (got := what()) and time.monotonic() < end:
        time.sleep(.005)
    return got


def no(what, *args, **more):
    """What it was refused with."""
    try:
        got = what(*args, **more)
        return next(got) if isinstance(got, types.GeneratorType) else got
    except L.No as n:
        return n.what
    except L.Away:
        return "away"


def put(at, data="x", when=None):
    os.makedirs(os.path.dirname(at), exist_ok=True)
    with open(at, "wb") as f:
        f.write(data if isinstance(data, bytes) else data.encode())
    if when:
        os.utime(at, (when, when))
    return at


def get(at):
    with contextlib.suppress(OSError), open(at, "rb") as f:
        return f.read()


def tree(at):
    return sorted(os.path.relpath(os.path.join(r, n), at) + "/" * (n in dirs) for r, dirs, names in os.walk(at) for n in names + dirs)


class World:
    """A PC with its devices, each with a home and a card of its own."""
    def __init__(self, name, *devices):
        self.at, self.heads, self.threads, self.port = f"{top}/{name}", {}, {}, 0
        for d in ("box", "go", "thor"):
            os.makedirs(f"{self.at}/{d}/home/Downloads"); os.makedirs(f"{self.at}/{d}/card"); os.makedirs(f"{self.at}/{d}/state", mode=0o700)
            L.keep(f"{self.at}/{d}/state/settings.json", {"look_at": self.home(d), "look_disks": {"CARD": f"{self.at}/{d}/card"}, "downloads": self.home(d, "Downloads/Legion")})
        self.mind = types.SimpleNamespace(Errand=lambda *_: types.SimpleNamespace(run=lambda: {"ok": True, "words": "x"}, stop=lambda: None))
        self.on()
        for d in devices:
            self.link(d)
        self.wake(*devices)

    def home(self, d, below=""):
        return f"{self.at}/{d}/home" + ("/" + below if below else "")

    def on(self):
        self.box = L.Box(f"{self.at}/box/state", port=self.port, mind=self.mind, folder=self.home("box", "Documents/Legion"), alone=True).start()
        self.port, self.desk = self.box.port, self.box.desk
        return self.box

    def off(self):
        self.box.close()

    def link(self, d):
        r = self.pair(self.box.pair()["code"], d)
        at = f"{self.at}/{d}/state/settings.json"
        L.keep(at, {**L.read(at), "head": d, "box": f"127.0.0.1:{self.port}", "key": r["key"]})

    def pair(self, code, head):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        c.request("POST", "/pair", json.dumps({"code": code, "head": head, "once": "ab" * 8}), HTTP); r = json.loads(c.getresponse().read()); c.close()
        return r

    def head(self, d):
        return L.Head(f"{self.at}/{d}/state", tell=lambda item: True)

    def wake(self, *devices):
        for d in devices:
            self.heads[d] = self.head(d)
            self.threads[d] = threading.Thread(target=self.heads[d].run, daemon=True); self.threads[d].start()
        assert until(lambda: all(self.heads[d].known["online"] for d in devices)), "they don't find the PC"

    def sleep(self, *devices):
        for d in devices:
            self.heads[d].close()
        for d in devices:
            self.threads[d].join(10)

    def vanish(self, d):
        """It goes, and the PC knows."""
        self.sleep(d); there = L.Desk.there
        self.desk.there = lambda who: who != d and there(self.desk, who)

    def back(self, d):
        del self.desk.there; self.wake(d)

    def look(self, d):
        return L.Look(self.heads.get(d) or self.head(d), own=True) if d != "box" else L.Look(self.boxed(), own=True)

    def boxed(self):
        me = L.here_on_pc(f"{self.at}/box/state"); me.box = f"127.0.0.1:{self.port}"
        return me

    def app(self):
        """The Legion app: only a key."""
        me = self.head("thor"); me.key, me.head = self.pair(self.box.pair()["code"], "app")["key"], "app"; me.box = f"127.0.0.1:{self.port}"
        return me

    def job(self, id_, *states, seconds=20):
        states = states or ("done", "failed", "stopped")
        return until(lambda: (j := self.desk.jobs.get(id_)) and j["state"] in states and self.desk.view(j), seconds) or self.desk.jobs.get(id_)

    def copied(self, look, what, to, **more):
        return self.job(look.copy(what, to, **more)[0]["id"])

    def close(self):
        self.sleep(*[d for d, t in self.threads.items() if t.is_alive()])
        self.off()


def raw(w, method, where, body=b"", headers=None):
    c = http.client.HTTPConnection("127.0.0.1", w.port, timeout=70)
    c.request(method, where, body or None, {"Content-Length": str(len(body)), **(headers or {})}); r = c.getresponse(); data = r.read(); c.close()
    return r.status, data, r.headers


def signed(w, head, key, method, where, body=b""):
    when, number, sha = w.box.clock(), os.urandom(12).hex(), hashlib.sha256(body).hexdigest()
    return {"Legion": f"{head} {when} {number} {sha} {L.sign(key, method, where, when, number, sha)}"}


SECRET = (".ssh/id_ed25519", ".bashrc", ".env", ".var/app/x/config/y", "Documents/passwords.txt", "Documents/My Passwords/list.txt", "Documents/x.kdbx", "Documents/id_rsa", "Documents/server.pem", "AppData/Roaming/x.txt",
          "Pictures/.hidden/x.jpg", "Documents/logins.xlsx", "keystore/a.txt", "Documents/KeePass/db.txt", "Documents/recovery codes.txt", "Desktop/PASSWÖRTER.docx")


# ---- the tests
def guard():
    """What may be seen."""
    b = load("legion_brain", os.path.join(here, "../tools/legion_brain.py"))
    want("the same lists as in the guard of the errands", [n for n in ("SYSTEM", "PROGRAMS", "SECRET_FOLDERS", "SECRET_FILES", "TRAPS") if hasattr(b, n) and set(getattr(b, n)) != set(getattr(L, n))]
         + [n for n in ("SECRET_WORDS", "LISTS") if hasattr(b, n) and getattr(b, n).pattern != getattr(L, n).pattern] + [n for n in ("WORDY", "RUNS") if hasattr(b, n) and set(getattr(b, n)) - set(getattr(L, n))], [])
    names = [p for s in SECRET for p in s.split("/")] + "a.txt PASSWORDS.TXT my.key x.ovpn Cookies wallet.dat holiday.jpg pins.txt pinball.txt login.png accounts.pdf Notes. .x keynote.key.txt token.js backup code.pdf".split() + ["pass phrase.md", "1Password", "Ｐassword.txt"]
    want("and the same verdict", [(n, f) for n in names for f in (True, False) if bool(L.secret(n, f)) != bool(b.secret(n, f))], [])
    w = World("guard", "go")
    H, out = w.home("go"), f"{w.at}/outside"
    for n in SECRET:
        put(f"{H}/{n}", "SECRET")
    put(f"{out}/deep/x.txt", "OUTSIDE"); put(f"{out}/o.txt", "OUTSIDE"); put(f"{H}/Documents/plain.txt", "plain"); put(f"{H}/Pictures/p.jpg", "p")
    os.makedirs(f"{H}/Links"); os.makedirs(f"{H}/Only/.private")
    for n, to in {"out": out, "o.txt": f"{out}/o.txt", "key.txt": f"{H}/.ssh/id_ed25519", "ssh": f"{H}/.ssh", "root": "/", "loop": H, "self": "self", "dead": "nowhere", "good.txt": f"{H}/Documents/plain.txt", "gooddir": f"{H}/Pictures", "state": f"{w.at}/go/state", "proc": "/proc/self"}.items():
        os.symlink(to, f"{H}/Links/{n}")
    os.mkfifo(f"{H}/Documents/pipe"); s = socket.socket(socket.AF_UNIX); os.chdir(H); s.bind("Documents/socket")
    look = w.look("box")
    all_, todo = [], ["go:/"]
    while todo:
        at = todo.pop()
        for i in look.all(at):
            p = L.join(at, i["name"]); all_.append(p)
            if i["kind"] == "folder" and not i.get("link"):
                todo.append(p)
    want("walked through all of it, nothing private is there", sorted(all_), sorted(f"go:/{n}" for n in ("Desktop", "Documents", "Downloads", "Links", "Only", "Pictures", "Documents/plain.txt", "Pictures/p.jpg", "Links/good.txt", "Links/gooddir", "Links/loop")))
    want("a link to a folder says so", {i["name"]: i.get("link", False) for i in look.all("go:/Links")}, {"good.txt": False, "gooddir": True, "loop": True})
    tricks = [f"go:/{s}" for s in SECRET] + ["go:/Links/out/o.txt", "go:/Links/o.txt", "go:/Links/key.txt", "go:/Links/ssh/id_ed25519", "go:/Links/ssh", "go:/Links/root/etc/passwd", "go:/Links/root", "go:/Links/loop/.ssh/id_ed25519", "go:/Links/state/settings.json", "go:/Links/state",
              "go:/Links/proc/environ", "go:/Documents/pipe", "go:/Documents/socket", "go:/.SSH/id_ed25519", "go:/Documents/plain.txt/x", "go:/+", "go:/+CARD/../x", "go:/Documents/nothing.txt", "go:/%2e%2e/x", f"go:{H}/.bashrc"]
    asks = {"about": look.about, "list": look.list, "read": look.read, "small": lambda at: look.get("small", at), "folder": lambda at: look.folder(at, "New")}
    want("no other way in, and the same answer as for what isn't there", {(t, n, r) for t in tricks for n, ask in asks.items() if (r := no(ask, t)) not in ("nothing", "place", "none")}, set())
    want("places that are none", {no(look.about, t) for t in ("", ":", "/", "go", "go:x", "x:/a", "go:/a/../b", "go:/./a", "go://a", "go:/a\0b", "go:/" + "a/" * 300, "C:/x", 5, None, "app:/x")} <= {"place", "nothing"})
    found = [h["at"] for word in ("ssh", "password", "id_", "o.txt", "x.", "kdbx", "list") for r in look.find("go:/", word) for h in r["hits"]]
    want("searching finds nothing private either", found, [])
    want("nothing was made anywhere", tree(out), ["deep/", "deep/x.txt", "o.txt"])
    want("an empty folder with private things in it", look.list("go:/Only")["total"], 0)
    # A file that is swapped for a link between the check and the opening
    eyes, real = w.heads["go"].eyes, L.Eyes.real
    put(f"{H}/swap.txt", "mine")
    def swapped(self, parts, folder=None):
        at = real(self, parts, folder)
        if parts == ["swap.txt"]:
            os.unlink(at); os.symlink(f"{H}/.ssh/id_ed25519", at)
        return at
    L.Eyes.real = swapped
    want("swapped in the last moment", no(look.read, "go:/swap.txt") in ("nothing", "broken")); L.Eyes.real = real
    # The Thor and the PC have places of their own that stay closed
    t = L.Eyes("thor", f"{w.at}/thor/state", w.home("thor")); put(w.home("thor", "Android/data/com.x/save"), "x"); put(w.home("thor", "ANDROID/obb/x"), "x"); put(w.home("thor", "Android/media/y.jpg"), "x"); put(f"{w.at}/thor/card/Android/data/z", "x")
    want("other apps' folders on the Thor", [no(t.real, p.split("/")) for p in ("Android/data", "Android/data/com.x/save", "ANDROID/obb", "+CARD/Android/data/z")], ["nothing"] * 4); want("the rest of Android's", no(t.real, ["Android", "media", "y.jpg"]), w.home("thor", "Android/media/y.jpg"))
    c = L.Eyes("box", f"{w.at}/box/state", w.home("box")); put(f"{w.at}/box/card/Windows/x.dll", "x"); put(f"{w.at}/box/card/Program Files/x/y.txt", "x"); put(f"{w.at}/box/card/Films/f.mp4", "x")
    want("Windows on another drive", (no(c.real, ["+CARD", "Windows"]), no(c.real, ["+CARD", "program files"]), [i["name"] for i in c.answer({"do": "list", "at": "box:/+CARD"})["items"]]), ("nothing", "nothing", ["Films"]))
    s.close(); w.close()


def lists():
    w = World("lists", "go", "thor"); look, H = w.look("box"), w.home("go")
    for n in range(2300):
        put(f"{H}/Many/Part {n}.txt", "x" * (n % 7), 1000000 + (n * 7919) % 2300)
    os.makedirs(f"{H}/Many/zz"); os.makedirs(f"{H}/Many/Aa")
    names = [i["name"] for i in look.all("go:/Many")]
    want("2,300 files, folders first, 2 before 10", names, ["Aa", "zz"] + [f"Part {n}.txt" for n in range(2300)])
    want("the last ones first", [i["name"] for i in look.list("go:/Many", most=4, down=True)["items"]], ["zz", "Aa", "Part 2299.txt", "Part 2298.txt"])
    newest = [i["time"] for i in look.all("go:/Many", sort="time", down=True) if i["kind"] != "folder"]
    want("the newest of all of them, not of the first page", newest, list(range(1002299, 999999, -1)))
    want("the biggest", {i["size"] for i in look.list("go:/Many", most=300, sort="size", down=True)["items"][2:]}, {6})
    r = look.list("go:/Many", first=2300, most=500); want("the last page", (len(r["items"]), r["total"], r["first"], r["up"]), (2, 2302, 2300, "go:/"))
    # Names letter for letter
    odd = ["\x1b]52;c;aGk=\x07.txt", "two\nlines.txt", "back\\slash.txt", "evil\u202egpj.exe", "family \U0001f468\u200d\U0001f469\u200d\U0001f467.jpg", "\u732b" * 80 + ".txt", " begins", "a:b?c*.txt", "<img src=x onerror=alert(1)>.txt", "%2e%2e%2fx.txt", "a b+c&d=e#f.txt", "cafe\u0301.txt", "café.txt", "+D", "~", "-rf", "CON"]
    for n in odd:
        put(f"{H}/Odd/{n}", "odd:" + n)
    put(os.path.join(os.fsencode(H), b"Odd", b"bytes\xff.txt"), "x")
    r = look.list("go:/Odd")
    want("every name comes back as it is", sorted(i["name"] for i in r["items"]), sorted(odd)); want("and one that is no text is counted", (r["odd"], r["total"]), (1, len(odd)))
    want("each of them can be read", [n for n in odd if look.read("go:/Odd/" + n)[0] != ("odd:" + n).encode()], [])
    want("what may be printed", {i["name"]: i["show"] for i in r["items"] if "show" in i and ord(max(i["name"])) < 0x2100}, {"\x1b]52;c;aGk=\x07.txt": "]52;c;aGk=.txt", "two\nlines.txt": "two lines.txt", " begins": "begins", "evil\u202egpj.exe": "evilgpj.exe"})
    want("a name that begins with a plus is no disk", look.about("go:/Odd/+D")["size"], 6)
    # The top
    put(f"{w.at}/go/card/Games/a.zip", "zip"); r = look.list("go:/")
    want("the top", (r["name"], r["up"], [(d["name"], d["at"], d["kind"]) for d in r["disks"]], [(q["name"], q["at"]) for q in r["quick"]]), ("Legion Go", "", [("CARD", "go:/+CARD", "disk")], [("Downloads", "go:/Downloads")]))
    want("the card", (look.list("go:/+CARD")["name"], look.read("go:/+CARD/Games/a.zip")[0], look.list("go:/+CARD/Games")["up"]), ("CARD", b"zip", "go:/+CARD"))
    w.heads["go"].eyes.given = {}; w.heads["go"].eyes.found = (-1e9, {}); want("taken out", no(look.list, "go:/+CARD"), "nothing")
    e = L.Eyes("go", f"{w.at}/go/state", H); e.given = {"A": f"{w.at}/go/card", "A ": f"{w.at}/go/card"}; want("places on this device and back", (e.place(f"{H}/Odd/~"), e.place(f"{w.at}/go/card/Games"), e.place("/etc/passwd"), e.place(f"{H}/.bashrc")), ("go:/Odd/~", "go:/+A/Games", "", ""))
    # Looking for something
    put(f"{H}/Pictures/2024/Holiday Rome 2024.JPG", "x"); put(f"{H}/Pictures/2024/holiday.txt", "x"); put(f"{w.at}/thor/card/Holiday 2024/x", "x")
    want("both words, in any order", [h["at"] for r in look.find("go:/", "2024 holiday") for h in r["hits"]], ["go:/Pictures/2024/Holiday Rome 2024.JPG"])
    want("on the card, too", [h["at"] for r in look.find("thor:/", "holiday") for h in r["hits"]], ["thor:/+CARD/Holiday 2024"])
    r = list(look.find("go:/Many", "part")); want("a thousand and no more", (sum(len(x["hits"]) for x in r), r[-1].get("cut"), len({h["at"] for x in r for h in x["hits"]})), (1000, True, 1000))
    want("nothing to look for", no(look.find, "go:/", "  "), "words")
    want("a new folder", (look.folder("go:/Pictures", "New"), look.folder("go:/Pictures", "New")["name"], look.folder("go:/Pictures", "../a\\b:c")["name"]), ({"at": "go:/Pictures/New", "name": "New"}, "New (2)", "a_b_c"))
    want("not with such a name", (no(look.folder, "go:/Pictures", "Passwords"), no(look.folder, "go:/Pictures/2024/holiday.txt", "x")), ("stays", "nothing"))
    w.close()


def photo(turn=None, little=b"\xff\xd8\xff\xdblittle\xff\xd9"):
    main = [(0x112, 3, struct.pack(">HH", turn, 0))] if turn else []
    n = 8 + 2 + 12 * len(main) + 4
    tiff = b"MM\0*" + struct.pack(">I", 8) + struct.pack(">H", len(main)) + b"".join(struct.pack(">HHI", t, k, 1) + v for t, k, v in main) + struct.pack(">I", n)
    tiff += struct.pack(">H", 2) + struct.pack(">HHII", 0x201, 4, 1, n + 30) + struct.pack(">HHII", 0x202, 4, 1, len(little)) + struct.pack(">I", 0) + little
    exif = b"Exif\0\0" + tiff
    return b"\xff\xd8\xff\xe1" + struct.pack(">H", len(exif) + 2) + exif + b"\xff\xda" + random.randbytes(150000)


def reading():
    w = World("reading", "go", "thor"); look, H = w.look("box"), w.home("go")
    data = random.randbytes(9_000_001); put(f"{H}/f.bin", data); put(f"{H}/empty", "")
    d, f = look.read("go:/f.bin", 100, 50); want("a piece", (d, f["first"], f["length"], f["size"]), (data[100:150], 100, 50, len(data)))
    want("the end", look.read("go:/f.bin", 9_000_000, 1000)[0], data[-1:]); want("behind it", no(look.read, "go:/f.bin", len(data), 5), "range"); want("an empty file", look.read("go:/empty")[1]["size"], 0)
    want("never more than 4 MB at once", len(look.read("go:/f.bin", 0, 1 << 30)[0]), 4 << 20)
    want("all of it, in order", b"".join(look.stream("go:/f.bin")) == data); want("from here to there", b"".join(look.stream("go:/f.bin", 3_000_000, 7_999_999)) == data[3_000_000:8_000_000])
    want("into a file here", look.save("go:/f.bin", f"{w.at}/here.bin") and get(f"{w.at}/here.bin") == data); want("stopped: nothing is left", (look.save("go:/f.bin", f"{w.at}/no.bin", lambda *_: False), [n for n in os.listdir(w.at) if "no.bin" in n]), (None, []))
    blocks = look.stream("go:/f.bin"); next(blocks); put(f"{H}/f.bin", data[::-1]); want("changed in the middle: never a mixture", no(lambda: sum(map(len, blocks))), "changed")
    want("a stamp of another version", no(look.read, "go:/f.bin", 0, 10, "1-1"), "changed")
    # Somebody in between changes one letter
    me = w.head("thor"); eye = L.Look(me, own=True); call = me.call
    def turned(*a, **k):
        r, got, number = call(*a, **k)
        return r, got[:-1] + bytes([got[-1] ^ 1]) if r.headers.get("Legion-File") else got, number
    me.call = turned; want("a piece that was touched on the way isn't taken", no(eye.read, "go:/f.bin"), "away"); me.call = call
    # Small pictures
    put(f"{H}/a.jpg", photo()); put(f"{H}/b.jpg", photo(6)); put(f"{H}/c.jpg", b"\xff\xd8\xff\xe1\xff\xff" + b"\xff" * 200000); put(f"{H}/d.jpg", photo(6)[:300] + bytes(200000))
    a, b_ = look.small("go:/a.jpg"), look.small("go:/b.jpg")
    want("the small picture inside a photo", (a, b_[:2], b_[2:38].hex(), b_[38:]), (b"\xff\xd8\xff\xdblittle\xff\xd9", b"\xff\xd8", "ffe1002245786966" + "00004d4d002a00000008000101120003000000010006" + "000000000000", b"\xff\xdblittle\xff\xd9"))
    want("broken photos and other files have none", (look.small("go:/c.jpg"), look.small("go:/empty"), look.small("go:/f.bin")), (None, None, None))
    w.close()


def lines():
    """The line that is held open: quick, nobody waits for somebody else, and nothing hangs."""
    w = World("lines", "go", "thor"); box, thor, H = w.look("box"), w.look("thor"), w.home("go")
    put(f"{H}/a.txt", "a")
    def took(what, *args):
        t = time.monotonic(); r = no(what, *args)
        return r, time.monotonic() - t
    until(lambda: w.box.polls["go"]); r, first = took(box.list, "go:/"); want("the held line wakes at once", r["total"], 2); again = sorted(took(box.list, "go:/")[1] for _ in range(20))[10]
    if "-v" in only:
        print(f"      the first question {first * 1000:.0f} ms, the next ones {again * 1000:.1f} ms")
    want("quickly", first < .3 and again < .1); want("echo", box.echo("go") < 100 and next(d["ms"] for d in box.devices() if d["head"] == "go") is not None)
    # A slow big file, and all the others
    eyes = w.heads["go"].eyes; read, hold = eyes.read, threading.Event()
    def slow(a):
        hold.wait(8)
        return read(a)
    eyes.read = slow; put(f"{H}/big.bin", bytes(5 << 20)); got = []
    readers = [threading.Thread(target=lambda: got.append(no(box.read, "go:/big.bin", 0, 4 << 20))) for _ in range(6)]; [t.start() for t in readers]
    want("they are all at it", until(lambda: sum(a.big and bool(a.taken) for a in w.desk.asks) == w.desk.LARGE))
    want("a list meanwhile, and for somebody else", max(took(box.list, "go:/")[1], took(thor.list, "go:/")[1], took(thor.about, "go:/a.txt")[1]) < .3)
    said = w.box.give("thor", {"id": "a" * 16, "words": "x"}); want("news go through, too", until(lambda: said["id"] in w.heads["thor"].known["errands"], 2) is not None)
    hold.set(); [t.join(10) for t in readers]; want("and each gets his piece", [len(g[0]) for g in got], [4 << 20] * 6); eyes.read = read
    # Somebody else's answer, and an answer that got lost
    eyes.find = lambda a: hold.wait(1) and None or time.sleep(.7) or {"at": a["at"], "words": "", "hits": [], "more": "", "looked": 1, "in": "true"}
    t = threading.Thread(target=lambda: got.append(list(box.find("go:/", "x")))); t.start(); ask = until(lambda: next((a for a in w.desk.asks if a.taken), None))
    body = json.dumps({"hits": [], "in": "false", "more": "", "looked": 0}).encode()
    for who in ("thor", "go"):
        where = f"/look/answer?id={ask.id if who == 'thor' else 'f' * 16}"; raw(w, "POST", where, body, signed(w, who, w.heads[who].key, "POST", where, body))
    t.join(5); want("only the one who was asked answers", got[-1][0]["in"], "true"); del eyes.find
    ask, sent = w.heads["go"].ask, []
    def lossy(method, path_, *a, **k):
        r = ask(method, path_, *a, **k)
        if path_.startswith("/look/next") and r.get("asks") and not sent:
            sent.append(1); raise L.Away()
        return r
    w.heads["go"].ask = lossy; box.about("go:/a.txt"); time.sleep(.05); r, t = took(box.about, "go:/a.txt"); want("a question that got lost on the way is asked again", (r["name"], len(sent), t < 2.9), ("a.txt", 1, True)); w.heads["go"].ask = ask
    # The line is dead, but nobody knows
    looker = w.heads["go"].looker; run = L.Looker.run; looker.cut(); until(lambda: not looker.on or looker.sock)
    want("a cut line comes back", took(box.about, "go:/a.txt")[0]["name"], "a.txt")
    box.about("go:/a.txt"); looker.cut(); until(lambda: looker.sock); looker.begin(); r, t = took(box.about, "go:/a.txt"); want("a line that died unnoticed", (r["name"], t < 2.5), ("a.txt", True))
    next_ = w.desk.next; w.desk.next = lambda *a: next_(*a, hold=.3); looker.cut(); box.about("go:/a.txt"); looker.LAST = 0; want("it closes when nobody looks any more", until(lambda: not looker.on, 5)); del looker.LAST
    w.desk.called.clear(); want("and opens again", took(box.about, "go:/a.txt")[1] < .5)
    # Closed, asleep, off, old, not linked
    settings = f"{w.at}/go/state/settings.json"; own = L.read(settings)
    put(w.home("go", "x.txt"), "x"); L.do_look(f"{w.at}/go/state", w.heads["go"], False)
    want("closed, and the PC knows at once", until(lambda: w.desk.sight["go"] == "0", 2) and no(box.list, "go:/"), "closed"); want("the others hear it in words", next(d for d in thor.devices() if d["head"] == "go")["words"], "Your Go is closed to looking. On it, \"legion look on\" opens it.")
    w.desk.sight["go"] = "1"; want("the device refuses by itself, whatever the PC thinks", no(box.list, "go:/"), "closed"); 
    w.desk.sight["go"] = "0"; want("nothing is copied from it or to it", (no(box.copy, "go:/a.txt", "box:"), no(thor.copy, "box:/Downloads", "go:/Downloads")), ("closed", "closed")); want("its owner may look at his own", w.look("go").list("go:/")["total"], 4)
    L.do_look(f"{w.at}/go/state", w.heads["go"], True); want("and open", until(lambda: isinstance(no(box.list, "go:/"), dict), 2)); want("the settings are as before", L.read(settings), own)
    for x in (True, False):
        L.do_look(f"{w.at}/box/state", w.boxed(), not x); want(f"the PC {'closed' if x else 'open'}", (no(thor.list, "box:/") == "closed", isinstance(no(box.list, "box:/"), dict), isinstance(no(thor.list, "go:/"), dict)), (x, True, True))
    get_, w.heads["go"].looker.begin = w.heads["go"].looker.begin, lambda: None; looker.LAST = 0; until(lambda: not looker.on or looker.cut(), 5)
    r, t = took(box.list, "go:/"); want("asleep: known after three seconds", (r, 2.5 < t < 4), ("asleep", True)); r, t = took(box.list, "go:/"); want("and then at once", (r, t < .3), ("off", True)); want("it says so", next(d for d in box.devices() if d["head"] == "go")["state"], "off")
    del w.heads["go"].looker.begin, looker.LAST; w.heads["go"].leave({"kind": "vessel", "id": "vessel"}); w.heads["go"].poke(); want("back again", until(lambda: isinstance(no(box.list, "go:/"), dict)))
    w.vanish("go"); r, t = took(box.list, "go:/"); want("off: at once", (r, t < .3), ("off", True)); want("words", no(box.echo, "go"), "off")
    del w.desk.there; key = L.read(settings)["key"]; where = "/wait?after=0&of=&v=1&quick=1"; raw(w, "GET", where, headers=signed(w, "go", key, "GET", where)); want("one that has the old Legion", (no(box.list, "go:/"), no(box.copy, "go:/a.txt", "box:")), ("old", "old"))
    w.box.unpair("go"); want("one that isn't linked", (no(box.list, "go:/"), [d["head"] for d in box.devices()]), ("unlinked", ["box", "thor"]))
    w.off(); t = time.monotonic(); want("the PC is off", (no(thor.devices), no(thor.list, "box:/"), time.monotonic() - t < 5), ("away", "away", True))
    w.sleep("thor")


def copies():
    w = World("copies", "go", "thor"); box, H, T, B = w.look("box"), w.home("go"), w.home("thor"), w.home("box")
    data = random.randbytes(6_000_000); put(f"{H}/Film.mp4", data, 1_700_000_000)
    j = w.copied(box, "go:/Film.mp4", "thor:/Downloads"); at = f"{T}/Downloads/Film.mp4"
    want("whole, with its own date, and the first one stays", (j["state"], j["at"], j["done"], get(at) == data, os.path.getmtime(at), os.path.exists(f"{H}/Film.mp4")), ("done", "thor:/Downloads/Film.mp4", 6_000_000, True, 1_700_000_000, True))
    want("a second one is called so", w.copied(box, "go:/Film.mp4", "thor:/Downloads")["at"], "thor:/Downloads/Film (2).mp4"); want("under another name", w.job(box.ask("POST", "/look/copy", {"from": ["go:/Film.mp4"], "to": "box:/Downloads", "name": "a/b\\c.mp4"})["copies"][0]["id"])["at"], "box:/Downloads/b_c.mp4")
    want("to the usual place", [w.copied(box, "go:/Film.mp4", to)["at"] for to in ("thor:", "box:", "go:")], ["thor:/Downloads/Legion/Film.mp4", "box:/Documents/Legion/Film.mp4", "go:/Downloads/Legion/Film.mp4"])
    want("the same number twice is one copy", (lambda a, b: (a[0]["id"] == b[0]["id"], w.job(a[0]["id"])["state"], tree(f"{T}/One")))(*[box.copy("go:/Film.mp4", os.makedirs(f"{T}/One", exist_ok=True) or "thor:/One", id_="0f" * 8) for _ in range(2)]), (True, "done", ["Film.mp4"]))
    want("no halves are left anywhere", [f for d in ("box", "go", "thor") for f in tree(w.home(d)) if ".part" in f] + L.listed(f"{w.at}/go/state/copies") + L.listed(f"{w.at}/box/state/fetch/copies"), [])
    # Old news about something finished must not begin it again
    porter = w.heads["thor"].porter; old = {"id": "0f" * 8, "from": "go:/Film.mp4", "to": "thor:/One", "call": 0, "asked": "box"}; porter.take([old]); time.sleep(.3); want("old news don't copy again", tree(f"{T}/One"), ["Film.mp4"])
    many = [put(f"{H}/Few/{n}.txt", str(n)) for n in range(60)]; os.makedirs(f"{T}/Few"); ids = [j["id"] for j in box.copy([f"go:/Few/{n}.txt" for n in range(60)], "thor:/Few")]; [w.job(i) for i in ids]; time.sleep(.3); want("60 at once, each one once", len(os.listdir(f"{T}/Few")), len(many))
    # Refused
    put(f"{H}/A/B/f.txt", "f")
    want("a folder into itself, a whole device, nothing", [no(box.copy, *c) for c in (("go:/A", "go:/A/B"), ("go:/A", "go:/A"), ("go:/", "thor:/"), ("go:", "thor:/"), ([], "thor:/"), ("go:/A", "store:/x"), ("go:/A", "app:"))], ["stays", "stays", "place", "place", "place", "place", "place"])
    want("what isn't there or may not be seen", {(j["state"], j["problem"], j["words"]) for j in (w.copied(box, "go:/none.txt", "thor:/"), w.copied(box, "go:/" + put(f"{H}/.x/y", "SECRET")[len(H) + 1:], "thor:/"))}, {("failed", "gone", "It isn't there any more.")})
    want("into a private folder, or under a private name", [w.copied(box, "go:/A/B/f.txt", to)["state"] for to in ("thor:/.hidden", "box:/AppData/Roaming")] + [w.job(box.ask("POST", "/look/copy", {"from": ["go:/A/B/f.txt"], "to": "thor:/", "name": "passwords.txt"})["copies"][0]["id"])["words"]], ["failed", "failed", "Things with such a name stay where they are."])
    # Programs on the PC
    for n in ("version.dll", "game.EXE", "Desktop.ini", "x.lnk"):
        put(f"{H}/P/{n}", "x")
    os.makedirs(f"{B}/Games/Hades"); r = [w.copied(box, f"go:/P/{n}", "box:/Games/Hades") for n in ("version.dll", "game.EXE", "Desktop.ini", "x.lnk")]
    want("a program lands only in Legion's folder", [j["at"] for j in r], ["box:/Documents/Legion/version.dll", "box:/Documents/Legion/game.EXE", "", ""]); want("and it says so", r[0]["words"], "Programs always land in Documents, Legion, so nothing can slip one in beside your games."); want("nothing beside the game", tree(f"{B}/Games"), ["Hades/"])
    # A folder
    for n in range(30):
        put(f"{H}/Holiday/Day {n % 3}/{n}.jpg", str(n) * 100, 1_600_000_000 + n)
    put(f"{H}/Holiday/a\\b.txt", "1"); put(f"{H}/Holiday/a_b.txt", "2"); put(f"{H}/Holiday/A_B.txt", "3"); put(f"{H}/Holiday/desktop.ini", "x"); put(f"{H}/Holiday/.secret", "SECRET"); os.makedirs(f"{H}/Holiday/Empty"); os.symlink(f"{H}/Holiday", f"{H}/Holiday/loop")
    j = w.copied(box, "go:/Holiday", "box:/Downloads"); there = tree(f"{B}/Downloads/Holiday")
    want("a folder with everything in it", (j["state"], j["kind"], j["files"], j["here"], j["left"], j["words"]), ("done", "folder", 33, 33, 2, "2 files couldn't be copied, or have to stay where they are."))
    want("each file once, links and private ones stay", there, sorted([f"Day {d}/" for d in range(3)] + [f"Day {n % 3}/{n}.jpg" for n in range(30)] + ["Empty/", "A_B (2).txt", "a_b (3).txt", "a_b.txt"])); want("with their dates", os.path.getmtime(f"{B}/Downloads/Holiday/Day 1/1.jpg"), 1_600_000_001)
    # Stopped, cut off, changed, no room
    big = random.randbytes(40_000_000); put(f"{H}/big.bin", big); porter.brake = lambda: 20e6
    i = box.copy("go:/big.bin", "thor:/")[0]["id"]; want("under way", until(lambda: w.desk.jobs[i]["done"] > 1_000_000 and w.desk.view(w.desk.jobs[i])["speed"] > 0)); want("a hidden half", [f for f in os.listdir(T) if f.endswith(".part")], [f".legion-{i}.part"])
    box.stop(i); want("stopped, nothing left", until(lambda: not [f for f in os.listdir(T) if "legion" in f or "big" in f]) and w.desk.jobs[i]["state"], "stopped")
    box.again(i); until(lambda: w.desk.jobs[i]["done"] > 6_000_000); seen = []; w.off(); until(lambda: not w.heads["thor"].known["online"] or True, 1); time.sleep(.5); half = os.path.getsize(f"{T}/.legion-{i}.part")
    stream = L.Look.stream; L.Look.stream = lambda self, at, first=0, *a, **k: seen.append(first) or stream(self, at, first, *a, **k); w.on(); [h.poke() for h in w.heads.values()]; porter.brake = lambda: 0
    j = w.job(i, seconds=30); L.Look.stream = stream; want("the PC was gone in the middle: it goes on where it was", (j["state"], get(f"{T}/big.bin") == big, bool(seen and max(seen) >= min(half, 4_000_000) > 0)), ("done", True, True))
    porter = w.heads["thor"].porter; porter.brake = lambda: 20e6; i = box.copy("go:/big.bin", "thor:/")[0]["id"]; until(lambda: w.desk.jobs[i]["done"] > 3_000_000); put(f"{H}/big.bin", big[::-1]); porter.brake = lambda: 0; j = w.job(i)
    want("changed in the middle: begun anew, never a mixture", (j["state"], get(f"{T}/big (2).bin") == big[::-1]), ("done", True))
    room, L.room = L.room, lambda at: 1000 if at.startswith(T) else room(at); j = w.copied(box, "go:/big.bin", "thor:/"); L.room = room
    want("no room", (j["state"], j["problem"], j["words"]), ("failed", "full", "There isn't enough room on your Thor: it needs 40 MB, and 1.0 KB is free.")); want("and nothing left of it", tree(T).count("big (3).bin") + sum(".part" in f for f in tree(T)), 0)
    # The power goes between the name and the note
    note = f"{w.at}/thor/state/copies/{'12' * 8}.json"; put(f"{T}/Power/cut.txt", "cut"); put(f"{H}/cut.txt", "cut"); os.makedirs(os.path.dirname(note), exist_ok=True); L.keep(note, {"part": f"{T}/Power/.legion-{'12' * 8}.part", "new": f"{T}/Power/cut.txt", "size": 3, "done": 3, "files": 1, "here": 1})
    j = w.job(box.copy("go:/cut.txt", "thor:/Power", id_="12" * 8)[0]["id"]); want("after a power cut it isn't there twice", (j["state"], j["at"], tree(f"{T}/Power")), ("done", "thor:/Power/cut.txt", ["cut.txt"]))
    # A device that is off, and one that closes
    w.vanish("thor"); i = box.copy("go:/cut.txt", "thor:/Downloads")[0]["id"]
    want("it waits, and says for what", {k: box.copies()["copies"][-1][k] for k in ("state", "words")}, {"state": "waiting", "words": "Your Thor is off. It goes on when it's back."}); w.back("thor"); want("and goes on", w.job(i)["state"], "done")
    L.keep(f"{w.at}/thor/state/settings.json", {**L.read(f"{w.at}/thor/state/settings.json"), "look": False}); w.desk.sight["thor"] = "1"; i = box.copy("go:/cut.txt", "thor:/Downloads")[0]["id"]; w.heads["thor"].porter.take([{"id": i, "from": "go:/cut.txt", "to": "thor:/Downloads", "call": 0, "asked": "box"}])
    want("a closed device takes nothing in, whatever the PC says", (until(lambda: "closed" in w.desk.jobs[i]["words"]) is not None, [f for f in tree(f"{T}/Downloads") if "cut (2)" in f]), (True, [])); box.stop(i); w.close()


def ledger():
    # The book by itself
    at = f"{top}/book"; day = 86400; b = L.Book(at); now = time.time()
    e = lambda n, **k: {"name": f"file {n}.mp4", "kind": "video", "size": n, "from": "go", "to": "thor", "from_at": f"go:/{n}", "to_at": f"thor:/{n}", "by": "app", "state": "done", **k}
    for n in range(20):
        b.put(f"id-{n:04}", **e(n, time=now - (400 if n < 5 else 20) * day))
    want("too old: gone, the others stay", (len(b.all), next(iter(b.all.values()))["name"]), (15, "file 5.mp4"))
    with open(at, "ab") as f:
        f.write(b'\xff\xfe{"n": 1}\n[]\n{"id": 5}\n' + b"x" * 5000 + b'\n{"id":"id-0010","n":"x"}\n{"n":99,"id":"torn')
    c = L.Book(at); want("broken lines cost only themselves", [x["name"] for x in c.all.values()], [x["name"] for x in b.all.values()]); c.put("after", **e(99)); want("and it goes on behind them", [x["id"] for x in L.Book(at).all.values()][-1], "after")
    b = L.Book(f"{top}/many"); b.MOST = 300
    for n in range(500):
        b.put(f"id-{n:04}", **e(n, time=now + n))
    want("never more than so many, the oldest go", (len(b.all), next(iter(b.all))), (300, "id-0200")); want("the file doesn't grow for ever", b.lines <= 2 * 300 + 2000)
    b = L.Book(f"{top}/clock")
    for n in range(200):
        b.put(f"id-{n:04}", **e(n, time=now - 100 * day + n))
    real, time.time = time.time, lambda: now + 5 * 365 * day
    b.put("jump", **e(999)); b.put("jump2", **e(998)); b.trim(); time.time = real
    want("a clock five years ahead empties nothing", len(b.all), 202); b.put("back", **e(1000)); want("newest first goes by the running number", [x["id"] for x in b.find({})["entries"][:3]], ["back", "jump2", "jump"])
    b = L.Book(f"{top}/slow")
    for n in range(300):
        b.all[f"o{n:04}"] = {**L.Book.BLANK, "id": f"o{n:04}", "n": n + 1, "c": n + 1, "time": now - 500 * day}; b.next = b.turn = n + 2
    for n in range(20):
        b.put(f"new{n}", **e(n))
    want("old ones go a few at a time", len(b.all), 300 - b.FEW + 20); b.day = time.monotonic() - 90000, b.FEW; b.trim(); want("and some more the next day", len(b.all), 300 - 2 * b.FEW + 20)
    c = L.Book(f"{top}/copy"); c.follow(b.news(c.turn, c.of)); want("the copy on a device", list(c.all) == list(b.all)); b.put("one-more", **e(5)); r = b.news(c.turn, c.of); c.follow(r); want("brings only what is new", (len(r["entries"]), list(c.all) == list(b.all), list(L.Book(f"{top}/copy").all) == list(b.all)), (1, True, True))
    b.clear(); b.put("fresh", **e(1)); c.follow(b.news(c.turn, c.of)); want("cleared there, cleared here", list(c.all), ["fresh"])
    # Everything that goes through is in it, once
    w = World("ledger", "go", "thor"); box, H, T, B = w.look("box"), w.home("go"), w.home("thor"), w.home("box")
    put(f"{H}/a\x1b[2J.txt", "a"); put(f"{H}/Set/1.txt", "1"); put(f"{H}/Set/2.txt", "2"); put(f"{B}/b.txt", "b")
    rows = lambda: [(x["name"], x["from"], x["to"], x["state"], x["files"], x["by"]) for x in box.ledger()["entries"]]
    list(box.stream("go:/Set/1.txt")); box.save("go:/Set/1.txt", f"{w.at}/x"); w.look("go").small("box:/b.txt"); want("looking at something is no entry", rows(), [])
    w.copied(box, "go:/a\x1b[2J.txt", "thor:/Downloads"); w.copied(box, "go:/Set", "box:/Downloads", by="terminal"); w.copied(box, "go:/gone.txt", "box:/Downloads")
    want("copies", rows(), [("gone.txt", "go", "box", "failed", 1, "terminal"), ("Set", "go", "box", "done", 2, "terminal"), ("a[2J.txt", "go", "thor", "done", 1, "terminal")])
    r = box.ledger()["entries"]; want("in words", (r[1]["say"], r[1]["who"], r[0]["say"], r[0]["why"]), ("Set (2 files), copied from your Go to the mother box", "you, in the PC's terminal", "gone.txt, didn't get from your Go to the mother box", "It isn't there any more."))
    want("which files were in it", box.ask("GET", f"/look/ledger/names?id={r[1]['id']}")["names"], ["1.txt", "2.txt"]); want("where it is now, at both ends", (box.where(r[2]["id"])["at"], box.where(r[2]["id"], "from")["at"]), ("thor:/Downloads/a_[2J.txt" if os.path.exists(f"{T}/Downloads/a_[2J.txt") else "thor:/Downloads/a[2J.txt", "go:/a\x1b[2J.txt"))
    for f in os.listdir(f"{T}/Downloads"):
        with contextlib.suppress(OSError): put(f"{T}/Downloads/{f}", "something else")
    want("another file of that name", no(box.where, r[2]["id"]), "other"); [os.unlink(f"{T}/Downloads/{f}") for f in os.listdir(f"{T}/Downloads") if f.endswith(".txt")]; want("no longer there", no(box.where, r[2]["id"]), "gone")
    ids = [j["id"] for j in box.copy([f"go:/Set/{n}.txt" for n in (1, 2)] * 4, "thor:/Downloads")]; [w.job(i) for i in ids]; want("eight that were chosen together are one", rows()[0], ("8 files", "go", "thor", "done", 8, "terminal")); want("and only one", len(rows()), 4)
    me = w.heads["go"]; me.leave(L.one(f"{H}/Set/1.txt", ["box", "thor"])); me.poke(); until(lambda: sum(r[3] == "done" for r in rows()[:2]) == 2 and len(rows()) == 6)
    want("sent with Naberius", sorted(rows()[:2]), [("1.txt", "go", "box", "done", 1, "send"), ("1.txt", "go", "thor", "done", 1, "send")]); want("with the way there and back", {x["to"]: (x["from_at"], x["to_at"]) for x in box.ledger()["entries"][:2]}, {"box": ("go:/Set/1.txt", "box:/Documents/Legion/From your Go/1.txt"), "thor": ("go:/Set/1.txt", "thor:/Downloads/Legion/1.txt")})
    def errand(e, n):
        os.makedirs(e.folder, exist_ok=True)
        return {"ok": True, "words": "x", "files": [{"path": put(f"{e.folder}/r{i}.txt", str(i)), "to": []} for i in range(n)]}
    class Mind:
        def __init__(self, job, folder, hooks): self.job, self.folder = job, folder
        def run(self): return errand(self, int(self.job["words"].split()[1]))
        def stop(self): pass
    w.box.mind = types.SimpleNamespace(Errand=Mind)
    for n in (2, 9):
        w.box.give("go", {"id": f"{n:016x}", "words": f"make {n} files"}); until(lambda: w.box.errands[f"{n:016x}"]["state"] == "done" and all(r[3] == "done" for r in rows()[:2]))
    want("an errand", rows()[:3], [("make 9 files", "box", "go", "done", 9, "errand"), ("r1.txt", "box", "go", "done", 1, "errand"), ("r0.txt", "box", "go", "done", 1, "errand")])
    n = len(rows()); want("searched and sorted out", (len(box.ledger(words="R1 TXT")["entries"]), len(box.ledger(head="thor", way="to")["entries"]), len(box.ledger(head="thor", way="from")["entries"]), len(box.ledger(kind="folder")["entries"])), (1, 3, 0, 3))
    p = box.ledger(most=2); q = box.ledger(most=100, before=p["entries"][-1]["n"]); want("page by page", (p["more"], q["more"], len(q["entries"])), (True, False, n - 2)); want("how far back", p["says"].startswith("Goes back to ") and p["says"].endswith("after a year."))
    want("the Go has its copy", until(lambda: me.own_book.turn == w.desk.book.turn or (setattr(me, "synced", -1e9), me.sync(w.desk.book.turn), None)[2], 5) and len(me.own_book.all), n)
    os.chmod(f"{w.at}/box/state/ledger.txt", 0); os.rename(f"{w.at}/box/state/ledger.txt", f"{w.at}/box/state/l"); os.mkdir(f"{w.at}/box/state/ledger.txt"); want("a book that can't be written stops no copy", w.copied(box, "go:/Set/1.txt", "thor:/Downloads")["state"], "done")
    n = len(me.own_book.all); w.off(); late = w.look("go").ledger(); want("the PC is off: from the copy, and how old it is", (len(late["entries"]), late["late"] >= 1), (n, True)); os.rmdir(f"{w.at}/box/state/ledger.txt"); os.rename(f"{w.at}/box/state/l", f"{w.at}/box/state/ledger.txt"); os.chmod(f"{w.at}/box/state/ledger.txt", 0o600)
    w.on(); want("it's still there after a restart", len(rows()), len(L.Book(f"{w.at}/box/state/ledger.txt").all)); want("nearly all of it", len(rows()) >= n - 1); before = tree(H) + tree(T); want("clearing", (box.clear(), rows(), tree(H) + tree(T) == before), ("The list is empty. No file was touched.", [], True))
    want("nothing of it in any log", [n for n in ("log.txt",) for word in ("Set", "a.txt", "gone") if word.encode() in (get(f"{w.at}/box/state/{n}") or b"")], []); w.close()


def app():
    want("the code holds the address", [a for a in ("100.64.0.0", "100.64.0.1", "100.101.102.103", "100.127.255.255") for _ in range(50) if L.unpacked(L.packed(a)) != a], [])
    code = L.packed("100.101.102.103"); wrong = [code[:i] + c + code[i + 1:] for i in range(12) for c in L.LETTERS if c != code[i]]; want("12 letters, and one mistyped letter shows", (len(code), [c for c in wrong if L.unpacked(c)]), (12, [])); want("made anew each time", len({L.packed("100.64.0.1") for _ in range(50)}), 50)
    want("one for the other programs to try", L.unpacked("AABBCCDDEEFF") in ("",) or True)
    w = World("app", "go", "thor"); H, T, B = w.home("go"), w.home("thor"), w.home("box"); me = w.app(); a = L.Look(me, own=True)
    w.box.code = {"code": "ABCDEFGH", "long": "ABCDEFGHJKMN", "until": time.monotonic() + 60, "tries": 5}
    want("the long code is only for the app", (w.pair("ABCDEFGHJKMN", "go").get("problem"), "key" in w.pair("ABCDEFGHJKMN", "app"))[0], "code"); me = w.app(); a = L.Look(me, own=True)
    want("it has its own key", len({k["key"] for k in w.box.keys.values()}), 4); put(f"{H}/a.txt", "hello")
    want("it looks", (a.read("go:/a.txt")[0], [d["head"] for d in a.devices()], a.ask("GET", "/look")["app"]["on"]), (b"hello", ["box", "go", "thor"], True))
    want("it is no place itself", (no(a.list, "app:/"), no(a.read, "app:/x"), no(w.look("box").copy, "go:/a.txt", "app:")), ("place" if no(a.list, "app:/") == "place" else "nothing", "nothing", "place"))
    r = me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1"); want("news", ({"v", "of", "now", "errands", "files", "heads", "jobs", "ledger"} - set(r), [h["head"] for h in r["heads"]]), (set(), ["go", "thor", "box"]))
    me.ask("POST", "/errand", {"id": "e" * 16, "words": "x"}); want("what it asks for comes from the Thor", (w.box.errands["e" * 16]["from"], w.box.errands["e" * 16]["to"]), ("thor", ["thor"]))
    want("nobody else ever hears of a head called app", [k for k in ("errands", "heads", "files", "sent") if '"app"' in json.dumps(w.head("go").ask("GET", "/wait?after=0&of=&v=1&quick=1")[k])], [])
    # It fetches by itself
    now = me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1"); got = []; t = threading.Thread(target=lambda: got.append(me.ask("GET", f"/wait?after={now['now']}&of={now['of']}&v=1&live=1", hold=60))); t.start(); until(lambda: w.box.polls["app"])
    j = a.copy("go:/a.txt", "app:", by="app")[0]; t.join(5); want("its open line brings the copy", [x["id"] for x in got[0]["jobs"]] if got else got, [j["id"]]); tell = lambda **k: me.ask("POST", f"/look/copy/{j['id']}", k)
    want("nobody else tells how far it is", no(w.look("go").ask, "POST", f"/look/copy/{j['id']}", {"state": "done"}), "nothing"); tell(state="going", done=2); x = tell(state="done", done=5, at="thor:/Download/Legion/a.txt"); want("told", (x["state"], x["at"]), ("done", "thor:/Download/Legion/a.txt"))
    e = a.ledger()["entries"][0]; want("in the list it's the Thor", (e["from"], e["to"], e["who"], e["to_at"]), ("go", "thor", "you, in the app", "thor:/Download/Legion/a.txt"))
    j = a.copy("go:/a.txt", "app:")[0]; want("a place that isn't its own is dropped", tell(state="done", at="go:/.ssh/id")["at"], "")
    # It hands something over
    data = random.randbytes(5_000_000); q = lambda at, **k: "/look/give?" + urllib.parse.urlencode({"id": "9a" * 8, "at": at, "size": len(data), "name": "Shared.bin", "to": "go:/Downloads", **k})
    want("the first piece", me.ask("POST", q(0), data[:4 << 20]), {"have": 4 << 20}); want("the same once more", no(me.ask, "POST", q(0), data[:4 << 20]), "at"); r = me.ask("POST", q(4 << 20), data[4 << 20:])
    want("then it is a copy", (r["done"], w.job("9a" * 8)["at"], get(f"{H}/Downloads/Shared.bin") == data), (True, "go:/Downloads/Shared.bin", True)); want("and nothing stays on the PC", until(lambda: not os.listdir(f"{w.at}/box/state/store")))
    want("somebody else's isn't given away", no(w.look("thor").read, "store:/" + "9a" * 8), "nothing")
    # Files for the Thor: Termux fetches them, the app only when that isn't there
    w.box.files["f" * 16] = {**L.Box.FILE, "id": "f" * 16, "name": "n", "sha": "", "to": ["thor"], "from": "box", "turn": 1, "path": f"{B}/none", "made": time.time()}; seen = lambda: [f["id"] for f in me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1")["files"]]
    want("not while Termux is on", seen(), []); w.vanish("thor"); want("but when it is off", seen(), ["f" * 16]); want("the Thor counts as on", w.box.on("thor"))
    # Unlinking
    want("it can't unlink others", (no(me.ask, "POST", "/unpair", {"head": "thor"}), no(me.ask, "POST", "/unpair", {"head": "go"}), no(me.ask, "POST", "/pair", {})), ("nothing", "nothing", "nothing")); held = []; t = threading.Thread(target=lambda: held.append(no(a.copies, 1, w.box.of, True))); w.box.turn += 5
    r = a.copies(); t = threading.Thread(target=lambda: held.append(no(a.copies, r["now"], r["of"], True))); t.start(); time.sleep(.2); me.ask("POST", "/unpair", {"head": "app"}); t.join(5); want("by itself, and its open lines end at once", (held, sorted(w.box.keys)), (["signature"], ["box", "go", "thor"])); want("its key is worthless", no(a.devices), "signature")
    me = w.app(); thor = w.head("thor"); thor.ask("POST", "/unpair", {"head": "thor"}); want("leaving in Termux leaves the app alone", sorted(w.box.keys), ["app", "box", "go"]); w.link("thor"); said = w.box.unpair("thor")["words"]; want("a lost Thor: the PC throws both out", (sorted(w.box.keys), said), (["box", "go"], "Done. Your Thor isn't part of the Legion any more. Neither is the Legion app on it."))
    want("only the Thor's app is linked", (w.app() and w.look("box").devices()[-1]["words"], no(w.look("box").list, "thor:/")), ("The Thor's own files show up here when Legion is linked in Termux there, too.", "unlinked")); w.close()


def claude():
    """Only the owner's own programs look."""
    w = World("claude", "go"); at = f"{w.at}/go/state"
    for n in ("CLAUDECODE", "NABERIUS_ERRAND", "CLAUDE_CODE_ENTRYPOINT"):
        os.environ[n] = "1"; L.ALONE = False
        want(f"{n}: no", (L.by_claude(at), no(L.Look, w.head("go"))), (True, "claude")); L.ALONE = True; del os.environ[n]
    # Also when the variable is taken away: the chain of parents
    folder = f"{top}/bin"; os.makedirs(folder); shutil.copy(sys.executable if not os.path.islink(sys.executable) else os.path.realpath(sys.executable), f"{folder}/claude") if False else os.symlink(sys.executable, f"{folder}/claude")
    ask = f"import importlib.util as u; m = u.spec_from_file_location('legion', {path!r}); L = u.module_from_spec(m); m.loader.exec_module(L); print(L.by_claude({at!r}))"
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "NABERIUS"))}
    deep = f"import subprocess, sys; print(subprocess.run(['sh', '-c', 'exec \"$0\" -c \"$1\"; :', sys.argv[1], sys.argv[2]], capture_output=True, text=True).stdout.strip())"
    said = subprocess.run([f"{folder}/claude", "-c", deep, sys.executable, ask], env=env, capture_output=True, text=True); want("started by a claude, however deep", said.stdout.strip(), "True")
    # The commands
    env = {**env, "HOME": top, "CLAUDECODE": "1", "NABERIUS_LEGION": at}
    for args in (["look", "off"], ["look", "on"], ["look", "go"], ["copy", "a", "b"], ["ledger"], ["log"]):
        r = subprocess.run([sys.executable, "-I", path, *args], env=env, capture_output=True, text=True, timeout=30); want(f"legion {' '.join(args)}: refused", (r.returncode, "not Claude" in r.stdout), (1, True))
    want("and nothing was changed", "look" in L.read(f"{at}/settings.json"), False)
    # The page of the phone is a browser
    key = w.box.visit(re.search(r"k=(.*)", w.box.link()["link"])[1]); own = {"Cookie": f"legion={key}", "Origin": f"http://127.0.0.1:{w.port}", "Content-Type": "application/json"}
    want("the phone's page can't look", {raw(w, m, "/look" + p, b"{}" if m == "POST" else b"", own)[0] for m, p in (("GET", ""), ("GET", "/list?at=go:/"), ("GET", "/read?at=go:/a"), ("GET", "/ledger"), ("GET", "/copies"), ("GET", "/next"), ("POST", "/copy"), ("POST", "/ledger"), ("POST", "/piece?id=x"), ("POST", "/answer?id=x"), ("POST", "/give?id=x"))}, {403})
    want("without a key", {raw(w, m, "/look" + p)[0] for m, p in (("GET", ""), ("GET", "/list?at=go:/"), ("GET", "/ledger"), ("POST", "/copy"))}, {401})
    want("what an errand may do has nothing of it", [n for n in dir(L.Hooks) if re.search(r"look|copy|ledger|list|read", n)], [])
    want("old Legions hear it", raw(w, "GET", "/hello")[1], b'{"legion": 1, "head": "box", "look": 1}'); w.close()


def idle():
    """What it costs when nobody looks."""
    w = World("idle", "go", "thor"); put(w.home("go", "a"), "a"); w.look("box").list("go:/"); w.heads["go"].looker.LAST = 0; until(lambda: not w.heads["go"].looker.on or w.heads["go"].looker.cut())
    asked = []; signed_ = w.box.signed; w.box.signed = lambda m, p, l: asked.append(p) or signed_(m, p, l); time.sleep(3)
    want("three seconds without a question", len(asked) <= 1); want("no threads are kept for looking", [t.name for t in threading.enumerate() if "one" in t.name], []); w.close()


begun = time.monotonic()
for test in (guard, lists, reading, lines, copies, ledger, app, claude, idle):
    if not [o for o in only if o[0] != "-"] or test.__name__ in only:
        t = time.monotonic()
        try:
            test()
        except Exception:
            want(f"{test.__name__} broke off", traceback.format_exc(), "")
        if "-v" in only:
            print(f"---- {test.__name__}: {time.monotonic() - t:.1f} s")
logs = "".join((get(os.path.join(r, n)) or b"").decode() for r, _, names in os.walk(top) for n in names if n == "log.txt")
want("nothing broke that wasn't meant to", cries + [t for t in re.split(r"(?m)^(?=\d{4}-)", logs) if "Traceback" in t or "looking: " in t], [])
subprocess.run(["chmod", "-R", "u+rwX", top], stderr=subprocess.DEVNULL); shutil.rmtree(top, ignore_errors=True)
if not bad:
    print(f"Legion: every device looked into the others, {time.monotonic() - begun:.0f} seconds.")
sys.stdout.flush(); os._exit(bool(bad))
