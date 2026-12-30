"""Tries Legion in the terminal in a real pty, with a pretend Legion behind it: keys, mouse, sizes, colours, odd names, broken pictures, and a terminal that is left clean however it ends."""
import bisect, contextlib, ctypes, fcntl, http.client, io, itertools, json, lzma, math, operator, os, pty, random, re, select, shutil, signal, socket, struct, subprocess, sys, tempfile, termios, threading, time, types, unicodedata, zlib
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../legion/look.py")
os.environ["PATH"] = f"{here}/apart:{os.environ['PATH']}"          # never the real services of whoever runs this
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(path))
import look as T


# ---- a pretend Legion: three devices in memory
class No(Exception):
    def __init__(self, status, what, words="", **more):
        super().__init__(f"{status} {what}"); self.status, self.what, self.words = status, what, words


class Away(Exception):
    def __init__(self, why="silent"):
        super().__init__(why); self.why = why


KINDS = {"picture": "jpg png gif bmp heic webp", "video": "mp4 mkv", "sound": "mp3 flac", "text": "txt md log csv", "document": "pdf docx", "archive": "zip 7z", "program": "exe"}
NOW = time.time()
ZONE = {"TZ": os.environ["TZ"]} if "TZ" in os.environ else {}


def dot(w, h, colour):
    """A small PNG, made by hand."""
    rows = b"".join(b"\0" + b"".join(bytes(colour(x, y)) for x in range(w)) for y in range(h))
    part = lambda n, d: struct.pack(">I", len(d)) + n + d + struct.pack(">I", zlib.crc32(n + d))
    return b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + part(b"IDAT", zlib.compress(rows)) + part(b"IEND", b"")


def dusk(x, y, w=160, h=100):
    """Mountains in the evening."""
    sky, sun = y / h, math.hypot(x - w * .68, (y - h * .42) * 1.1)
    c = [30 + 190 * sky, 14 + 60 * sky, 50 + 20 * sky]
    if sun < 13:
        c = [255, 214, 150]
    for n, (base, tall, dark) in enumerate(((.62, 13, 72), (.74, 10, 44), (.86, 7, 20))):
        if y > h * base - tall * abs(math.sin(x / (17 + 6 * n) + n * 2)) - 4 * math.sin(x / 5 + n):
            c = [dark, dark * .55, dark * .9]
    return [int(max(0, min(255, v))) for v in c]


class World:
    me = "box"

    def __init__(self, plan=None):
        plan = plan or {}
        self.plan, self.lock, self.jobs, self.now, self.book, self.done = plan, threading.RLock(), {}, 0, [], []
        self.slow = plan.get("slow", 0)
        self.state = {"go": "on", "thor": "on", "box": "on", **plan.get("state", {})}
        self.big = plan.get("size", 40e6)
        self.speed = plan.get("speed", 20e6)
        def folder(*names, **more):
            out = {}
            for n, name in enumerate(names):
                out[name] = {"size": int(10 ** (3 + (len(name) * 7 + n * 3) % 6) * 3.7), "time": NOW - 3600 * (n * n * 7 + 1)}
            out.update(more)
            return out
        text = "A list for the trip\n\n- charger\n- the blue jacket\n- Größe 42, naïve café\n" + "".join(f"{n}. something to remember about this trip, and a few words more so that it gets a little longer\n" for n in range(1, 400))
        self.tree = {
            "go": {"Downloads": folder("Holiday in the mountains 2026.mp4", "boss-rush-guide.pdf", "controller-layout.png", "soundtrack.flac", "mods-collection-v12.7z", "patch notes.txt", "wallpaper-red-moon.jpg", "setup-tool.exe", "level-editor.zip", "Zeitplan für Größe Übung.docx",
                                           Legion=folder("results.txt"), Games=folder("save-1.dat", "save-2.dat"), **{"Clip 12-24 boss.mp4": {"size": int(self.big), "time": NOW - 7200}}),
                   "Pictures": folder(**{"sunset over the lake.png": {"data": dot(160, 100, dusk), "time": NOW - 90000}, "tiny.png": {"data": dot(8, 8, lambda x, y: [(x * 32) & 255, (y * 32) & 255, 90]), "time": NOW - 95000},
                                         "broken.png": {"data": b"\x89PNG\r\n\x1a\n" + b"x" * 90, "time": NOW - 96000}, "IMG_0001.heic": {"size": 2100000, "time": NOW - 97000}}),
                   "Videos": folder("a.mp4", "b.mkv"), "Documents": folder(**{"trip.txt": {"data": text.encode(), "time": NOW - 5000}, "empty.txt": {"data": b"", "time": NOW - 5000}, "colours.zip": {"data": self.zip(), "time": NOW - 6000}}), "Empty": {},
                   "Many": {f"photo {n:04}.jpg": {"size": 1000 * n, "time": NOW - 60 * n} for n in range(plan.get("many", 2500))},
                   "Odd": folder("a\x1b[2J\x1b]0;evil\x07b.txt", "line\nbreak.txt", "photo\u202egpj.exe", "日本語のとても長い名前のファイルです、画面に入りません.txt", "👨‍👩‍👧‍👦 family 🏔️ trip.jpg", "e\u0301" + "\u0301" * 30 + "zalgo.txt", "\udcff\udcfe raw.txt", "Größe.txt", "   spaces   .txt", "العربية.txt", "x" * 240 + ".txt", "tab\there.txt")},
            "thor": {"Download": {"Legion": folder("screenshot.png")}, "DCIM": folder("1.jpg", "2.jpg"), "Movies": {}},
            "box": {"Desktop": folder("notes.txt"), "Documents": folder("Lease 2026.pdf", "taxes.csv"), "Downloads": folder("driver.zip", "x.zip"), "Music": folder("a.mp3"), "Pictures": {"Holiday": folder("1.jpg", "2.jpg")}, "Videos": {}}}
        for n in range(plan.get("book", 60)):
            a, b = random.Random(n).sample(["go", "thor", "box"], 2)
            name = ["holiday.mp4", "save game.dat", "wallpaper red.jpg", "manual.pdf", "songs.zip"][n % 5]
            self.book.append({"n": n + 1, "id": f"b{n}", "time": NOW - (plan.get("book", 60) - n) * 9000, "name": name, "kind": self.kind(name), "size": 3700000 * (n + 1), "files": 1, "from": a, "from_at": f"{a}:/Downloads/{name}", "to": b, "to_at": "thor:/Movies/gone.mp4" if n % 7 == 3 else "go:/Downloads/patch notes.txt",
                              "by": "app", "state": "failed" if n % 9 == 4 else "done", "say": f"{name}, copied from your {a} to your {b}", "who": "you, in the app"})

    def zip(self):
        import zipfile
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w") as z:
            for n in range(12):
                z.writestr(f"levels/level {n}.map", b"x" * 1000 * n)
        return out.getvalue()

    def kind(self, name):
        end = name.rpartition(".")[2].lower()
        return next((k for k, ends in KINDS.items() if end in ends.split()), "other")

    def wait(self):
        if self.slow:
            time.sleep(self.slow)

    def at(self, at):
        head, _, way = at.partition(":")
        if self.plan.get("away"):
            raise Away()
        if head not in self.tree or self.state.get(head) == "none":
            raise No(404, "nothing", "That isn't there.")
        state = "asleep" if head == "thor" and time.time() - NOW < self.plan.get("nap", 0) else self.state[head]       # nap: it's gone, and nobody has noticed
        if state != "on":
            time.sleep(.02)
            raise No({"off": 503, "asleep": 503, "closed": 403, "old": 505}[state], state, {"off": "Your Thor is off or out of reach.", "asleep": "Your Thor doesn't answer. It may be asleep.", "closed": "Your Thor is closed to looking. On it, \"legion look on\" opens it.",
                      "old": "Your Thor has an older Legion. Update it first."}[state])
        here = self.tree[head]
        if not way.strip("/"):
            return here if way else (here["Downloads"]["Legion"] if head == "go" else here["Download"]["Legion"] if head == "thor" else here["Documents"])
        for part in way.strip("/").split("/"):
            if not isinstance(here, dict) or "time" in here or part not in here:
                raise No(404, "nothing", "That isn't there, or it isn't to be seen.")
            here = here[part]
        return here

    def item(self, name, f):
        if "time" not in f:
            return {"name": name, "kind": "folder", "time": NOW - 86400 * len(name)}
        plain = name if name.isprintable() else name + "\x1b[8m"          # not even what is meant to be shown is trusted
        return {"name": name, "kind": self.kind(name), "size": len(f["data"]) if "data" in f else f["size"], "time": f["time"], **({"show": plain} if plain != name else {})}

    def devices(self):
        if self.plan.get("away"):
            raise Away()
        words = {"on": "", "off": "Your Thor is off or out of reach."}
        return [{"head": h, "name": T.CALLED[h], "your": "", "state": s, "words": words.get(s, ""), "free": 88e9, "battery": {"go": 71 + self.fed, "thor": 12}.get(h), "seen": NOW - 4000} for h, s in self.state.items() if s != "none"]

    def echo(self, head):
        time.sleep(.03); self.at(head + ":/"); return 14.2

    def list(self, at, first=0, most=500, sort="name", down=False):
        self.wait()
        here = self.at(at)
        if "time" in here:
            raise No(404, "nothing", "That isn't a folder.")
        items = [self.item(n, f) for n, f in here.items()]
        key = {"name": lambda i: i["name"].casefold(), "time": lambda i: i["time"], "size": lambda i: i.get("size", 0), "kind": lambda i: i["kind"]}[sort]
        items.sort(key=key, reverse=down); items.sort(key=lambda i: i["kind"] != "folder")
        disks = [{"name": "SD card", "at": "go:/+SDCARD", "kind": "disk", "size": 512e9, "free": 1e11}] if at == "go:/" else []
        quick = [{"name": n, "at": T.join(at, n), "kind": "folder"} for n in ("Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music") if n in here] if at[-2:] == ":/" else []
        if at == "box:/" and self.plan.get("cloud"):
            quick[3] = {"name": "Pictures", "at": "box:/OneDrive/Pictures", "kind": "folder"}
        return {"at": at, "name": at.rpartition("/")[2], "quick": quick, "free": 88e9, "total": len(items), "first": first, "odd": 0, "items": items[first:first + most], "disks": disks}

    def about(self, at):
        return self.item(at.rpartition("/")[2], self.at(at))

    def find(self, at, words):
        found = []
        def walk(at, here):
            for n, f in here.items():
                if all(w in n.lower() for w in words.lower().split()):
                    found.append({**self.item(n, f), "at": T.join(at, n)})
                if "time" not in f:
                    walk(T.join(at, n), f)
        walk(at, self.at(at))
        for n in range(0, max(1, len(found)), 3):
            time.sleep(.05)
            yield {"at": at, "words": words, "hits": found[n:n + 3], "more": "x", "looked": 1000 * n, "in": at}

    def data(self, f):
        return f["data"] if "data" in f else None

    def read(self, at, first, size, stamp=""):
        self.wait()
        f = self.at(at); d = self.data(f)
        whole = len(d) if d is not None else f["size"]
        piece = d[first:first + size] if d is not None else bytes((n * 37) % 256 for n in range(max(0, min(size, 5000, whole - first))))
        return piece, {"first": first, "length": len(piece), "size": whole, "stamp": "s"}

    def stream(self, at, first=0, last=None):
        yield self.read(at, 0, 1 << 26)[0]

    def small(self, at):
        self.at(at)
        return None

    def save(self, at, to, tell=None):
        for n in range(5):
            time.sleep(self.plan.get("fetch", .02))
            if tell and tell(n, 5) is False:
                raise No(400, "stopped", "Stopped.")
        with open(to, "wb") as f:
            f.write(self.data(self.at(at)) or b"x")

    def folder(self, at, name):
        self.at(at)[name] = {}
        return {"at": T.join(at, name), "name": name}

    def copy(self, ats, to, by="terminal"):
        out = []
        with self.lock:
            for at in ats:
                name = at.rpartition("/")[2]; f = self.item(name, self.at(at))
                self.at(to)
                self.now += 1
                j = {"id": f"j{self.now}", "name": name, "kind": f["kind"], "from": at, "to": to, "at": "", "size": f.get("size", 5000), "done": 0, "files": 1, "here": 0, "speed": self.speed, "state": "going", "problem": "", "words": "", "by": by, "asked": self.me, "made": time.time(), "ended": None, "turn": self.now}
                self.jobs[j["id"]] = j; out.append(dict(j))
                self.done.append((at, to))
        return out

    def tick(self):
        with self.lock:
            for j in self.jobs.values():
                if j["state"] == "going":
                    done = min(j["size"], int((time.time() - j["made"]) * self.speed))
                    if done != j["done"]:
                        self.now += 1; j.update(done=done, turn=self.now)
                    if self.plan.get("fail") and done > j["size"] / 2:
                        j.update(state="failed", words="There is no room on your Thor.", ended=time.time())
                    elif done >= j["size"]:
                        j.update(state="done", at=T.join(j["to"], j["name"]), ended=time.time())
                        self.at(j["to"])[j["name"]] = self.at(j["from"])

    # Who has Naberius. In the plan: "he", [[seconds, "thor" or "" or "dead"], ...], and "tears", [[seconds, from, to], ...]
    has, turned, torn, fed = "", 0, (), 0          # fed: how often a battery has begun to be charged. In the plan: "fed", [[seconds], ...]

    def he(self, here, patience=8):
        if "he" not in self.plan:
            raise No(404, "nothing")
        with self.lock:
            self.now += 1; self.turned, self.has = self.now, self.me if here else ""
            with open(os.path.join(os.environ["HOME"], "he.txt"), "a") as f:
                f.write(("here" if here else "gone") + "\n")
            return {"he": self.has}

    def one(self):
        since = time.time() - NOW
        for what in ("he", "tears", "fed"):
            while self.plan.get(what) and since > self.plan[what][0][0]:
                _, *it = self.plan[what].pop(0)
                self.now += 1; self.turned = self.now
                if what == "fed": self.fed += 1
                elif what == "he": self.has = it[0]
                else: self.torn = {"id": f"tear{self.now}", "from": it[0], "to": it[1], "at_ms": time.time() * 1000 + 400},

    def copies(self, after=0, of="", hold=False, one=False):
        end = time.time() + (5 if hold else 0)
        while True:
            if self.plan.get("away"): raise Away()
            self.tick(); self.one()
            if self.has == "dead": raise Away()
            with self.lock:
                new, now = [dict(j) for j in self.jobs.values() if j["turn"] > after], self.now
            if new or time.time() >= end or one and self.turned > after:
                time.sleep(.1)
                return {"of": "w1", "now": now, "copies": new, **({"he": self.has, "clock": time.time() * 1000, "tears": list(self.torn)} if one and "he" in self.plan else {}), **({"fed": self.fed} if one and "fed" in self.plan else {})}
            time.sleep(.05)

    def stop(self, id_):
        with self.lock:
            self.now += 1
            self.jobs[id_].update(state="stopped", turn=self.now, ended=time.time())
            return dict(self.jobs[id_])

    def again(self, id_):
        with self.lock:
            self.now += 1; self.plan.pop("fail", None)
            self.jobs[id_].update(state="going", turn=self.now, ended=None, words="", made=time.time() - self.jobs[id_]["done"] / self.speed)
            return dict(self.jobs[id_])

    def ledger(self, most=200, before=None, words="", head="", way="", kind=""):
        self.wait()
        all_ = [e for e in reversed(self.book) if (not before or e["n"] < before) and words.lower() in e["name"] and (not kind or e["kind"] == kind) and (not head or head in ([e["from"]] if way == "from" else [e["to"]] if way == "to" else [e["from"], e["to"]]))]
        return {"entries": all_[:most], "total": len(self.book), "more": len(all_) > most, "late": 0, "says": "Goes back to February 19. The oldest go by themselves after a year."}

    def where(self, id_, end):
        e = next(e for e in self.book if e["id"] == id_)
        try:
            self.at(e[end + "_at"])
        except No:
            raise No(410, "gone", "It's no longer there.") from None
        return {"at": e[end + "_at"], "name": "patch notes.txt", "kind": "text", "size": 5, "time": NOW}

    def clear(self):
        self.book = []
        return {"words": "The list is empty. No file was touched."}

    def place(self, p):
        if os.path.basename(p) in ("x.zip", "driver.zip"):
            return "box:/Downloads/" + os.path.basename(p)
        return "box:/Downloads"

    def path(self, at):
        return "/nowhere/" + at.rpartition("/")[2]


def clean(name):
    name = "".join("_" if c in '<>:"/\\|?*' or ord(c) < 32 else c for c in name if unicodedata.category(c) != "Cf")
    return name.strip(" .") or "file"


def pretend(plan):
    legion = types.ModuleType("legion", "Everything else.\n")
    world = World(plan)
    legion.Look, legion.No, legion.Away, legion.clean = (lambda: world), No, Away, clean
    legion.why_away = lambda line, why: "I can't reach the mother box right now."
    legion.said = lambda e: f"{e['say']}, {T.day(e['time']).lower()}"
    legion.main = lambda args: print("legion.py gets", args) or 0
    legion.state_of = lambda line, fresh=True: {"errands": plan.get("errands", [])}
    world.line = types.SimpleNamespace(deliver=lambda item, patience: plan.update(errands=[]) or {"words": f"You said {item['words']}, I go on."})
    T.CALM, T.RATE = plan.get("calm", T.CALM), plan.get("rate", T.RATE)          # rate: how many moments of the cave go in a second
    T.HERE = plan.get("drawing", T.HERE)         # another folder for his drawing
    for name, gone in (("gone", True), ("back", False)):        # the mother box goes away in the middle, and comes back
        if name in plan: threading.Timer(plan[name], lambda gone=gone: plan.update(away=gone)).start()
    sys.modules["legion"] = legion
    return world


if sys.argv[1:2] == ["--pretend"]:              # what runs inside the pty
    plan = json.loads(sys.argv[2])
    world = pretend(plan)
    if plan.get("crash"):
        def broken(self, *a):
            raise RuntimeError("on purpose")
        T.App.files = broken
    sys.exit(T.main(sys.argv[3:]))


def three(at):
    """The real thing: a PC, a Go and a Thor in folders of their own, on 127.0.0.1. Does what it is told, line by line."""
    legion = T.line_(); legion.complain = lambda words: None; heads = {}
    with socket.create_server(("127.0.0.1", 0)) as s:
        port = s.getsockname()[1]
    for d in ("box", "go", "thor"):
        os.makedirs(f"{at}/{d}/state", mode=0o700); os.makedirs(f"{at}/{d}/home/Downloads"); os.makedirs(f"{at}/{d}/home/Pictures"); os.makedirs(f"{at}/{d}/home/.secret")
        legion.keep(f"{at}/{d}/state/settings.json", {"head": d, "port": port, "look_at": f"{at}/{d}/home", "look_disks": {}, "speed": 25, "folder": f"{at}/{d}/home/Documents/Legion", "downloads": f"{at}/{d}/home/Downloads/Legion"})
        with open(f"{at}/{d}/home/Downloads/from the {d}.bin", "wb") as f:
            f.write(random.Random(d).randbytes(3 << 20))
        with open(f"{at}/{d}/home/Downloads/words of the {d}.txt", "w") as f:
            f.write(f"Written on the {d}, naïve and Größe.\n" * 40)
    with open(f"{at}/go/home/Pictures/evening.png", "wb") as f:
        f.write(dot(160, 100, dusk))
    with open(os.path.join(os.fsencode(f"{at}/go/home/Pictures"), b"odd \x1b[2J\n\xff.png"), "wb") as f:
        f.write(b"x")
    with open(f"{at}/thor/home/big film.mkv", "wb") as f:
        f.truncate(300 << 20)
    mind = types.SimpleNamespace(Errand=None)
    box = legion.Box(f"{at}/box/state", port=port, mind=mind, folder=f"{at}/box/home/Documents/Legion", alone=True).start()

    def on(d):                                  # a program of its own, so it can really be gone
        heads[d] = subprocess.Popen([sys.executable, "-B", os.path.realpath(__file__), "--head", f"{at}/{d}/state"], stdout=subprocess.PIPE, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL); heads[d].stdout.readline()
    for d in ("go", "thor"):
        c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
        c.request("POST", "/pair", json.dumps({"code": box.pair()["code"], "head": d, "once": "ab" * 8}), {"Content-Type": "application/json"}); r = json.loads(c.getresponse().read()); c.close()
        legion.keep(f"{at}/{d}/state/settings.json", {**legion.read(f"{at}/{d}/state/settings.json"), "box": f"127.0.0.1:{port}", "key": r["key"]}); on(d)
    print("ready", flush=True)
    for line in sys.stdin:
        do, d = line.split()
        if d == "box" and do == "off":
            box.close()
        elif d == "box":
            box = legion.Box(f"{at}/box/state", port=port, mind=mind, folder=f"{at}/box/home/Documents/Legion", alone=True).start()
        elif do == "off":
            heads[d].kill(); heads[d].wait()
        elif do == "shut":
            legion.keep(f"{at}/{d}/state/settings.json", {**legion.read(f"{at}/{d}/state/settings.json"), "look": False}); heads[d].stdin.write(b"x"); heads[d].stdin.flush()
        else:
            on(d)
        print("done", flush=True)


if sys.argv[1:2] == ["--head"]:
    me = T.line_().Head(sys.argv[2], tell=lambda item: True); threading.Thread(target=me.run, daemon=True).start()
    while not me.known["online"]:
        time.sleep(.01)
    print("on", flush=True)
    while sys.stdin.buffer.read(1):             # ends with the one who started it
        me.poke()
    sys.exit()
if sys.argv[1:2] == ["--three"]:
    sys.exit(three(sys.argv[2]))


# ---- a small terminal, that takes it exactly: what it doesn't know is a mistake
class Tube:
    missed = threading.local()

    def __init__(self, plan=None, args=(), w=80, h=24, env=None, real=None, can=False, tall=True, still=True):
        self.w, self.h, self.can, self.tall, self.still, self.seen_, self.later = w, h, can, tall, still, {}, []; self.canvas, self.owed, self.drawn, self.new = [], [], 0, 0           # can: whether it draws real pictures, tall: also of dots that are higher than wide. drawn, new: how many dots it was told to draw, and how many of them weren't there like that before. still: whether it says when it has shown everything
        self.master, slave = pty.openpty()
        self.resize(w, h, False)
        self.before = termios.tcgetattr(slave)
        self.slave = slave
        full = {"PATH": os.environ["PATH"], "HOME": top, "TMPDIR": top, "TERM": "xterm-256color", "COLORTERM": "truecolor", "LANG": "C.UTF-8", **ZONE, **(env or {})}
        begin = [os.path.realpath(__file__), "--pretend", json.dumps(plan or {})] if real is None else [path]
        full.update({} if real is None else {"NABERIUS_LEGION": real, "NABERIUS_LEGION_ALONE": "1"})
        self.p = subprocess.Popen([sys.executable, "-B", *begin, *args], stdin=slave, stdout=slave, stderr=slave, env=full, start_new_session=True, cwd=top,
                                  preexec_fn=lambda: (fcntl.ioctl(0, termios.TIOCSCTTY, 0), signal.signal(signal.SIGINT, signal.SIG_DFL)))    # a test begun in the background would hand down "no Ctrl+C"
        self.main, self.alt, self.modes, self.odd, self.raw, self.rest = self.blank(), self.blank(), set(), [], bytearray(), ""
        self.x = self.y = 0; self.style = (None, None, 0); self.title = ""; self.last = time.monotonic()
        import codecs
        self.text_ = codecs.getincrementaldecoder("utf-8")("replace")

    def blank(self):
        return [[(" ", None, None, 0)] * self.w for _ in range(self.h)]

    @property
    def pics(self):
        """What is seen of the pictures in each cell. They are only looked at when somebody asks."""
        if self.later:
            wide, high = self.w * 10, self.h * 20
            if not self.canvas or (len(self.canvas[0]), len(self.canvas)) != (wide, high): self.canvas = [((self.canvas[y] if y < len(self.canvas) else []) + [None] * wide)[:wide] for y in range(high)]
            for x, y, w, said in self.later:
                if said: self.sixel(x * 10, y * 20, w * 10, *said)
                else:                           # something was written there: what lay under it is gone
                    for line in self.canvas[y * 20:y * 20 + 20]: line[x * 10:(x + w) * 10] = [None] * (w * 10)
            self.later, self.seen_ = [], {}
            for y in range(self.h):
                lines = self.canvas[y * 20:y * 20 + 20]
                if any(line.count(None) < wide for line in lines):
                    for x in range(self.w):
                        cell = [line[x * 10:x * 10 + 10] for line in lines]
                        if (none := sum(line.count(None) for line in cell)) < 200:
                            self.seen_[x, y] = cell
                            if none and self.grid[y][x][2] != T.BLACK: self.odd.append(f"a picture with holes at {x} {y}")          # his own black may look through
        return self.seen_

    @property
    def grid(self):
        return self.alt if 1049 in self.modes else self.main

    def resize(self, w, h, tell=True):
        fcntl.ioctl(self.master, termios.TIOCSWINSZ, struct.pack("HHHH", h, w, 0, 0))
        self.w, self.h, self.sized = w, h, time.monotonic()
        if tell:
            for g in (self.main, self.alt):
                g[:] = [(r + [(" ", None, None, 0)] * w)[:w] for r in (g + self.blank())[:h]]

    def feed(self, data):
        self.raw += data
        s = self.rest + self.text_.decode(data); self.rest = ""
        n = 0
        while n < len(s):
            c = s[n]
            if c == "\x1b":
                m = re.compile(r"\x1b(?:\[([?<>=]?)([\d;]*)([@-~])|\](\d+);([^\x07\x1b]*)\x07)").match(s, n)
                if not m and s.startswith("\x1bP", n):
                    if (end := s.find("\x1b\\", n)) < 0:
                        self.rest = s[n:]
                        return
                    self.picture(s[n + 2:end]); n = end + 2
                    continue
                if not m:
                    if len(s) - n < 80 and re.fullmatch(r"\x1b(\[[?\d;]*|\][^\x07]*)?", s[n:]):
                        self.rest = s[n:]
                        return
                    self.odd.append(s[n:n + 12]); n += 1
                    continue
                n = m.end()
                if m[4]:
                    if m[4] == "9":
                        self.bar = m[5]
                    else:
                        self.title = m[5]
                else:
                    self.order(m[1], [int(v) if v else 0 for v in m[2].split(";")] if m[2] else [], m[3], m[0])
                continue
            n += 1
            if c == "\r":
                self.x = 0
            elif c == "\n":
                self.y += 1
                if self.y >= self.h:
                    self.grid.pop(0); self.grid.append([(" ", None, None, 0)] * self.w); self.y = self.h - 1
            elif c < " " or "\x7f" <= c < "\xa0":
                self.odd.append(repr(c))
            else:
                w = T.wide(c)
                if not w:
                    if self.x:
                        b = self.grid[self.y][self.x - 1]
                        self.grid[self.y][self.x - 1] = (b[0] + c, *b[1:])
                    continue
                if self.x + w > self.w:
                    if 7 in self.modes:         # it may not write past the edge
                        self.odd += ["over the edge"] * (time.monotonic() - self.sized > .4); self.x = self.w - w          # what was on its way when the size changed doesn't count
                    else:
                        self.x = 0; self.y = min(self.h - 1, self.y + 1)
                self.grid[self.y][self.x] = (c, *self.style)
                if getattr(self, "can", False): self.later.append((self.x, self.y, w, None))
                if w == 2:
                    self.grid[self.y][self.x + 1] = ("", *self.style)
                self.x += w

    def order(self, mark, n, end, all_):
        if mark == "?" and end in "hl":
            for v in n:
                if v not in (1049, 25, 7, 1000, 1002, 1006, 2004, 2026):
                    self.odd.append(all_)
                off = v in (25, 7)              # what is on in a fresh terminal: noted when it is switched off
                (self.modes.add if (end == "h") != off else self.modes.discard)(v)
                if v == 1049 and end == "h":
                    self.alt = self.blank(); self.kept = self.x, self.y
                elif v == 1049:
                    self.x, self.y = getattr(self, "kept", (0, 0))
        elif end == "H":
            self.y, self.x = min(self.h, (n or [1])[0] or 1) - 1, min(self.w, (n + [1, 1])[1] or 1) - 1
        elif end == "t" and n in ([22, 0], [23, 0]):
            self.titles = [*getattr(self, "titles", []), self.title] if n[0] == 22 else self.titles
            self.title = self.title if n[0] == 22 else self.titles.pop()
        elif end == "J" and n == [2]:
            self.grid[:] = self.blank(); self.later, self.seen_, self.canvas = [], {}, []
        elif (mark, end, n) == ("", "n", [5]):
            if self.still == "slow": self.owed.append(time.monotonic() + .3)
            elif self.still: os.write(self.master, b"\x1b[0n")
        elif (mark, end, n) == ("", "n", [6]):      # Windows makes the key F3 out of its own answer
            os.write(self.master, b"\x1bOR" if self.tall == "windows" else b"\x1b[%d;%dR" % (self.y + 1, self.x + 1))
        elif (mark, end, n) == ("?", "n", [6]):
            if self.tall != "windows": os.write(self.master, b"\x1b[?%d;%d;1R" % (self.y + 1, self.x + 1))
        elif (mark, end, n) == ("", "t", [16]):
            if self.can: os.write(self.master, b"\x1b[6;20;10t")
        elif (mark, end) == ("", "c"):
            os.write(self.master, b"\x1b[?61;4;6;7;14;21;22;23;24;28;32;42c" if self.can else b"\x1b[?62;22c")
        elif end == "m":
            fg, bg, how = self.style
            v = list(n or [0])
            while v:
                k = v.pop(0)
                if k == 0:
                    fg = bg = None; how = 0
                elif k in (1, 4, 7):
                    how |= {1: 1, 4: 4, 7: 2}[k]
                elif k in (38, 48):
                    form = v.pop(0)
                    c = v.pop(0) << 16 | v.pop(0) << 8 | v.pop(0) if form == 2 else ("256", v.pop(0))
                    fg, bg = (c, bg) if k == 38 else (fg, c)
                else:
                    self.odd.append(all_)
            self.style = fg, bg, how
        else:
            self.odd.append(all_)

    def picture(self, s):
        """A real picture, for a terminal with letters of 10 x 20 dots."""
        m = re.match(r'0;1;0q"(\d+);1;(\d+);(\d+)', s)
        if not m or not self.can:
            return self.odd.append("picture " + s[:20])
        high, w, h = (int(m[1]) if self.tall else 1), int(m[2]), int(m[3])
        if s.endswith("?-?-?"):                 # none of its dots is to be seen: it only asks where the cursor stands then
            self.y = min(self.h - 1, self.y + 12 * high // 20)
            return
        rows = -(-h * high // 20)
        if w % 10 or self.x + w // 10 > self.w or self.y + rows > self.h - 2:
            self.odd += [f"picture {w} x {h * high} at {self.x} {self.y}"] * (time.monotonic() - self.sized > .4)
            return
        self.later.append((self.x, self.y, w // 10, (h * high, s[m.end():], high)))
        if "?" not in s:                        # it has holes: what is written there stays to be seen
            for r in self.grid[self.y:self.y + rows]: r[self.x:self.x + w // 10] = [(" ", None, None, 0)] * (w // 10)

    def sixel(self, left, top, w, h, s, high):
        """Draws its dots over what stands there. What it doesn't say stays."""
        inks, ink, x, y = {}, None, 0, 0
        for c in re.finditer(r"#(\d+);2;(\d+);(\d+);(\d+)|#(\d+)|!(\d+)([?-~])|([?-~])|(\$)|(-)|(.)", s, re.S):
            if c[1]: inks[int(c[1])] = tuple(round(int(v) * 2.55) for v in c.group(2, 3, 4))
            elif c[5]: ink = inks[int(c[5])]
            elif c[9]: x = 0
            elif c[10]: x, y = 0, y + 6 * high
            elif c[11]: self.odd.append("in a picture " + c[11])
            else:
                bits, many = ord(c[7] or c[8]) - 63, int(c[6] or 1)
                if bits:
                    if x + many > w or y + bits.bit_length() * high > h: self.odd.append("a dot beside a picture")
                    dots = [ink] * many
                    for b in range(6):
                        if bits >> b & 1:
                            for line in self.canvas[top + y + b * high:top + y + (b + 1) * high]:
                                self.drawn += many; self.new += many - sum(map(operator.eq, line[left + x:left + x + many], dots)); line[left + x:left + x + many] = dots
                x += many

    def pump(self, seconds=0.):
        end = time.monotonic() + seconds
        while True:
            while self.owed and time.monotonic() > self.owed[0]: del self.owed[0]; os.write(self.master, b"\x1b[0n")
            if select.select([self.master], [], [], max(0, min(.02, end - time.monotonic())))[0]:
                try:
                    data = os.read(self.master, 1 << 16)
                except OSError:
                    data = b""
                if data:
                    self.feed(data); self.last = time.monotonic()
                    continue
            if time.monotonic() >= end:
                return

    def see(self, *words, seconds=6, gone=False):
        """Waits until all these words are to be seen (or none any more)."""
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            self.pump(.02)
            if all((w in self.text()) != gone for w in words):
                return True
        self.missed.shown = self.text()         # so a mistake can be looked at
        return False

    def text(self):
        return "\n".join("".join(c[0] for c in r).rstrip() for r in self.grid)

    def send(self, *keys):
        for k in keys:
            os.write(self.master, KEYS.get(k, k).encode())
            self.pump(.09 if k == "esc" else .03)

    def click(self, words, times=1, button=0, move=None):
        """On the first place where this stands."""
        for y, row in enumerate(self.grid):
            line = "".join(c[0] or "\0" for c in row)
            if (x := line.find(words)) >= 0:
                for _ in range(times):
                    os.write(self.master, f"\x1b[<{button};{x + 2};{y + 1}M".encode())
                    if not move:
                        os.write(self.master, f"\x1b[<{button};{x + 2};{y + 1}m".encode())
                if move:
                    for k in range(1, 6):
                        os.write(self.master, f"\x1b[<32;{x + 2 + (move[0] - x) * k // 5};{y + 1 + (move[1] - y) * k // 5}M".encode())
                    self.pump(.1); self.dragging = self.text()
                    os.write(self.master, f"\x1b[<0;{move[0] + 1};{move[1] + 1}m".encode())
                self.pump(.05)
                return True
        return False

    def end(self, seconds=5):
        """Waits for the end. Gives (code, whether the terminal is as it was)."""
        stop = time.monotonic() + seconds
        while self.p.poll() is None and time.monotonic() < stop:
            self.pump(.02)
        self.pump(.05)
        code = self.p.poll()
        if code is None:
            self.p.kill(); self.p.wait()
        return code, self.clean()

    def clean(self):
        now = termios.tcgetattr(self.slave)
        return not self.modes and now[:4] == self.before[:4] and self.style == (None, None, 0)

    def close(self):
        if self.p.poll() is None:
            self.p.kill()
        self.p.wait()
        for f in (self.master, self.slave):
            with contextlib.suppress(OSError):
                os.close(f)


KEYS = {"up": "\x1b[A", "down": "\x1b[B", "right": "\x1b[C", "left": "\x1b[D", "enter": "\r", "esc": "\x1b", "back": "\x7f", "tab": "\t", "pgdn": "\x1b[6~", "pgup": "\x1b[5~", "home": "\x1b[H", "end": "\x1b[F", "space": " "}
top = tempfile.mkdtemp(prefix="legion-look-")


# ---- the checks
bad = tried = 0


def want(name, got, right=True):
    global bad, tried
    tried += 1
    if got != right:
        bad += 1; print("WRONG", name, "\n   got  ", str(got)[:1500], "\n   right", str(right)[:600], *(["\n" + Tube.missed.shown] if got is False and getattr(Tube.missed, "shown", "") else []), flush=True); Tube.missed.shown = ""


# ------------------------------------------------ words
ODD = ["a\x1b[2J\x1b]0;evil\x07b.txt", "line\nbreak\r.txt", "photo\u202egpj.exe", "\u2066a\u2069\u200b", "\x9b2J", "\udcff\udcfe raw", "e" + "\u0301" * 40, "👨‍👩‍👧‍👦 trip", "日本語", "\x7f\x00", "\u2028x\u2029", "\ufeffname", "\U000e0041tag", "a\u0f73b"]
for name in ODD:
    s = T.safe(name)
    want("safe " + ascii(name), all(c.isprintable() and unicodedata.category(c)[0] != "C" for c in s) and T.safe(s) == s, True)
want("accents stay", T.safe("Gro\u0308ße"), "Größe")
want("not many of them", len(T.safe("e" + "\u0301" * 40)) <= 3)
want("the width of names", [T.long(T.safe(n)) for n in ("abc", "Größe", "日本語", "👨‍👩‍👧‍👦", "e\u0323\u0301")], [3, 5, 6, 8, 1])
rnd = random.Random(7)
for _ in range(400):
    name = T.safe("".join(rnd.choice("abc .日本🏔é\u0301ß—") for _ in range(rnd.randrange(60)))); n = rnd.randrange(1, 50)
    if T.long(T.squeeze(name, n)) > n or T.long(T.pad(name, n)) != n or T.long(T.cut(name, n)) > n: want("cutting " + ascii(name) + f" to {n}", False)
want("the ending stays", T.squeeze("a very long name of a holiday film 2026.mp4", 24), "a very long nam…2026.mp4")
want("sizes", [T.big(n) for n in (0, 999, 1000, 1500, 999499, 999500, 1.5e6, 12e6, 734003200, 5e12, None)], ["0 B", "999 B", "1 KB", "2 KB", "999 KB", "1.0 MB", "1.5 MB", "12 MB", "734 MB", "5.0 TB", ""])
noon = time.mktime((2026, 12, 28, 12, 0, 0, 0, 0, -1))
want("days", [T.day(noon - 86400 * n, noon) for n in (0, 1, 3, 40, 400)], ["Today", "Yesterday", "Friday", "Nov 18", "Nov 23, 2025"])
want("no time, or a mad one", [T.day(t) for t in (None, 0, "x")] + [bool(T.day(1e30)), T.when(None)], ["", "", "", True, ""])
want("the way there", [T.trail("go:/Downloads/Games"), T.trail("box:/+D/Films"), T.trail("go:/a/b/c/d/e/f", 24), T.above("go:/a/b"), T.above("go:/a"), T.above("go:/")], ["Legion Go ► Downloads ► Games", "Mother Box ► D ► Films", "Legion Go ► … ► e ► f", ("go:/a", "b"), ("go:/", "a"), ("", "")])
pretend({})
want("what starts something isn't opened", [T.runs(n) for n in ("a.exe", "photo.jpg.exe", "A.LNK ", "x.bat.", "a.hta", "x.html", "photo\u202egpj.scr", "a.jpg", "film.mp4", "readme", ".bat")], [True] * 7 + [False] * 3 + [True])
want("text or not", [T.words_in(b) is not None for b in (b"abc\n", "Größe".encode(), "Größe".encode("cp1252"), "abc".encode("utf-16"), b"", b"\x00\x01\x02\x03" * 9, bytes(range(256)))], [True] * 5 + [False] * 2)
want("cut in the middle of a letter", T.words_in("abcé".encode()[:-1], False), "abc")
want("lines", T.folded("one two three\nfour\r\n\ta\x1b[1m", 8), ["one two", "three", "four", "    a?[1", "m"])
class Known: me = "box"; place = staticmethod(lambda p: "here " + os.path.basename(p))
want("places as they are typed", [T.place_of(Known, w) for w in ("go", "Thor", "pc", "PC:Downloads", "go:/Downloads/a b.zip", "go:Downloads/", "box:\\Films\\x", "go:/a\\b", "x.zip", "legion go:/x", "C:\\x")],
     ["go:/", "thor:/", "box:/", "box:/Downloads", "go:/Downloads/a b.zip", "go:/Downloads", "box:/Films/x", "go:/a\\b", "here x.zip", "go:/x", "here C:\\x"])
with contextlib.chdir(top):                     # where something here is called like a device
    os.mkdir("go"); want("a device is a device, only what is copied can be a folder of that name", (T.place_of(Known, "go"), T.place_of(Known, "go", True), T.meant(Known, "go"), T.meant(Known, "thor"), T.meant(Known, "go:/x")), ("go:/", "go:", ["here go"], ["thor:/"], ["go:/x"])); os.rmdir("go")
want("a goal without a folder", [T.place_of(Known, w, True) for w in ("thor", "go:", "go:/")], ["thor:", "go:", "go:/"])

# ------------------------------------------------ keys
def keys(*parts):
    k = T.Keys(); out = []
    for p in parts: out += k.feed(p)
    return out + k.late()
key = lambda *n: [("key", x) for x in n]
want("keys", keys("a\r\t\x7f\x1b[A\x1b[1;2B\x1bOC\x1b[5~\x1b[Z\x1b[15~\x03 é"), key("a", "enter", "tab", "back", "up", "shift+down", "right", "pgup", "backtab", "f5", "ctrl+c", " ", "é"))
want("a key in pieces", keys("\x1b", "[", "1", ";2", "A") + keys("\x1b[<0;1", "0;5M"), key("shift+up") + [("mouse", "down", 9, 4, 0)])
want("Esc and a letter in one go", keys("\x1b1é\x1b\r"), key("esc", "1", "é"))
want("Esc alone", [keys("\x1b"), keys("\x1b\x1b"), keys("\x1b\x1b[A")], [key("esc"), key("esc", "esc"), key("esc", "up")])
want("the mouse", keys("\x1b[<0;3;4M\x1b[<32;5;4M\x1b[<0;5;4m\x1b[<64;1;1M\x1b[<65;1;1M\x1b[<2;1;1M"), [("mouse", "down", 2, 3, 0), ("mouse", "drag", 4, 3, 0), ("mouse", "up", 4, 3, 0), ("mouse", "wheel", 0, 0, -1), ("mouse", "wheel", 0, 0, 1), ("mouse", "down", 0, 0, 2)])
want("pasted, also in pieces", [keys("\x1b[200~quit\nq\x1b[201~x"), keys("\x1b[200~a", "b\x1b[2", "01~"), keys("\x1b[200~never ended")], [[("text", "quit\nq"), ("key", "x")], [("text", "ab")], []])
want("answers of the terminal are no keys", keys("\x1b]11;rgb:0/0/0\x07\x1b[?62;4c\x1b[6;20;10t\x1bP1$r0m\x1b\\\x1b[?1;2$y\x1b[Iq"), [("can", {62, 4}), ("cell", 10, 20), *key("q")])
for n in range(300):
    try: keys(*("".join(rnd.choice("\x1b[]<;0129~Mm?OPq\x07\\é\0") for _ in range(rnd.randrange(30))) for _ in range(3)))
    except Exception as e: want("odd input", repr(e)); break

# ------------------------------------------------ the console of Windows, with a pretend one behind it
class Console:
    """What of Windows is asked. Everything written is kept."""
    def __init__(self): self.said, self.modes, self.events, self.log = "", {1: 0x1F7, 2: 0x3}, [], []
    def GetStdHandle(self, n): return {0xFFFFFFF6: 1, 0xFFFFFFF5: 2}[n]
    def GetConsoleMode(self, h, n): n._obj.value = self.modes[h]; return 1
    def SetConsoleMode(self, h, n): self.modes[h] = n; self.log.append(h); return 1
    def CreateEventW(self, *a): return 7
    def GetConsoleTitleW(self, room, n): room.value = "cmd"; return 1
    def SetConsoleTitleW(self, t): self.log.append(f"title {t.value}"); return 1
    def SetEvent(self, e): self.log.append("wake"); return 1
    def SetConsoleCtrlHandler(self, f, on): self.log.append(f"handler {on}"); return 1
    def WriteConsoleW(self, h, text, n, wrote, _):
        want("as many letters as said", len(text.encode("utf-16-le")) // 2, n); self.said += text; return 1
    def GetConsoleScreenBufferInfo(self, h, b): b[:] = [120, 9000, 0, 0, 7, 0, 100, 119, 129, 120, 30]; return 1
    def WaitForMultipleObjects(self, *a): return 0 if self.events else 0x102
    def ReadConsoleInputW(self, h, room, n, got):
        now, self.events = self.events[:n], self.events[n:]
        ctypes.memmove(room, b"".join(now), 20 * len(now)); got._obj.value = len(now); return 1
def press(key=0, letter=0, down=1, times=1, held=0): return struct.pack("<HHiHHHHI", 1, 0, down, times, key, 0, letter, held)
def mouse(x, y, buttons=0, flags=0): return struct.pack("<HHhhIII", 2, 0, x, y, buttons, 0, flags)
def typed(text): return [r for c in text.encode("utf-16-le")[::2] and struct.unpack(f"<{len(text.encode('utf-16-le')) // 2}H", text.encode("utf-16-le")) for r in (press(0, c), press(0, c, 0))]
con = Console(); w = T.Windows(con); w.open()
want("the console is switched over", (con.modes[2] & 7, con.modes[1], w.size(), T.BEGIN in con.said), (7, 0x98, (120, 30), True))
def came(*events): con.events = list(events); return w.wait(1)
want("keys of the console", came(press(0x26), press(0x26, down=0), press(0x0D, 13), press(0x09, 9, held=0x10), press(0x1B, 27), press(0x08, 8), press(0x43, 3, held=8), press(0x10), press(0x28, times=3)), key("up", "enter", "backtab", "esc", "back", "ctrl+c", "down", "down", "down"))
want("odd letters", came(*typed("é")) + came(*typed("🏔")) + came(press(0x12, 0x20AC, 0)), key("é", "🏔", "€"))
want("many at once are pasted, no orders", came(*typed('"C:\\Users\\x\\q c.txt"')), [("text", '"C:\\Users\\x\\q c.txt"')])
want("a key held down isn't", came(*[press(0x4A, 106)] * 8), key(*["j"] * 8))
want("keys that come as a sequence", came(*typed("\x1b[A")), key("up"))
want("the console's answer, on a keyboard where the [ needs Alt", came(*typed("\x1b"), press(0x11), press(0x12), *typed("[?61;4;22c")), [("can", {61, 4, 22})])
want("an answer in two halves", (came(*typed("\x1b[?8;")), came(*typed("5;1R")), came(*typed("\x1b")), came(*typed("[?8;5R")), came(*typed("\x1b")), came()), ([], [("tall", 8)], [], [("tall", 8)], [], key("esc")))
want("the mouse, wherever the window stands", came(mouse(5, 103, 1), mouse(9, 104, 1, 1), mouse(9, 104, 0), mouse(9, 104, 0, 1), mouse(1, 101, 2), mouse(1, 101, 0), mouse(1, 101, 0xFF880000, 4), mouse(1, 101, 0x00780000, 4), mouse(5, 103, 1, 2)),
     [("mouse", "down", 5, 3, 0), ("mouse", "drag", 9, 4, 0), ("mouse", "up", 9, 4, 0), ("mouse", "down", 1, 1, 2), ("mouse", "up", 1, 1, 2), ("mouse", "wheel", 1, 1, 1), ("mouse", "wheel", 1, 1, -1), ("mouse", "down", 5, 3, 0)])
con.said = ""; w.write("🏔" * 9001 + "\udc80"); want("long writing, never through the middle of a letter", con.said[:9001] == "🏔" * 9001 and "\ufffd" not in con.said and len(con.said) == 9002)
w.close(); w.close()
want("and back as it was", (con.modes, con.said.endswith(T.FINISH), con.log[-1], "title cmd" in con.log), ({1: 0x1F7, 2: 0x3}, True, "handler 0", True))
class Old(Console):
    def SetConsoleMode(self, h, n): return 0 if n & 4 else super().SetConsoleMode(h, n)
try: T.Windows(Old()).open(); want("a console that is too old", False)
except OSError: want("a console that is too old says so and stays as it is", True)

# ------------------------------------------------ the letters somebody typed, burning where they stand
class Paper(Console):
    """A console that knows what stands on it. top: the first row of the window in the long buffer. knows: it can change a colour in place."""
    encoding, isatty, flush = "utf-8", lambda self: True, lambda self: None
    def __init__(self, before, w=60, h=12, top=0, knows=True):
        super().__init__(); self.w, self.h, self.top, self.knows, self.x, self.y, self.odd = w, h, top, knows, 0, top, []
        self.rows = [[[" ", 7] for _ in range(w)] for _ in range(top + h)]; self.write(before); self.old = self.letters()
    def letters(self): return ["".join(c[0] for c in r) for r in self.rows]
    def ink(self, words):
        """The colours of the letters where this stands, all rows in one."""
        at = "".join(self.letters()).rfind(words); cells = [c for r in self.rows for c in r]; return [c[1] for c in cells[at:at + len(words)]]
    def down(self):
        self.x, self.y = 0, self.y + 1
        if self.y == self.top + self.h:
            self.y -= 1; self.rows = self.rows[1:] + [[[" ", 7] for _ in range(self.w)]]
    def write(self, text):
        while text:
            if m := re.match(r"\x1b\[(\d+);(\d+);(\d+);(\d+);([\d;]+)\$r", text):
                y, x, y2, x2 = map(int, m.groups()[:4]); text = text[m.end():]
                if not (y == y2 and 1 <= y <= self.h and 1 <= x <= x2 <= self.w): self.odd.append(m[0]); continue
                for c in self.rows[self.top + y - 1][x - 1:x2] if self.knows else (): c[1] = 7 if m[5].startswith("39") else m[5]
            elif m := re.match(r"\x1b\[[\d;]*m", text): text = text[m.end():]
            elif text[0] == "\r": self.x, text = 0, text[1:]
            elif text[0] == "\n": self.down(); text = text[1:]
            else:
                if text[0] == "\x1b": self.odd.append(text[:9])
                if self.x == self.w: self.down()
                self.rows[self.y][self.x][0] = text[0]; self.x += 1; text = text[1:]
    def GetConsoleScreenBufferInfo(self, h, b): b[:] = [self.w, len(self.rows), self.x % self.w, self.y, 7, 0, self.top, self.w - 1, self.top + self.h - 1, self.w, self.h]; return 1
    def ReadConsoleOutputCharacterW(self, h, room, n, at, got): room.value = "".join(c[0] for c in self.rows[at >> 16][at & 0xFFFF:])[:n]; got._obj.value = n; return 1
    def ReadConsoleOutputAttribute(self, h, one, n, at, got): one._obj.value = 7 if self.rows[at >> 16][at & 0xFFFF][1] == 7 else 12; return 1
class Slow:
    """Copies a third more each time it is asked."""
    me = "box"
    def __init__(self, fail=()): self.jobs, self.fail, self.n = [], fail, 0
    def place(self, p): return "box:" + p
    def copy(self, froms, to, by=""): self.jobs = [{"id": f"{n}", "from": f, "to": to, "name": f.rpartition("/")[2], "state": "going", "size": 9e6, "done": 0, "speed": 1e6} for n, f in enumerate(froms)]; return [dict(j) for j in self.jobs]
    def stop(self, one): pass
    def copies(self, **_):
        self.n += 1
        for n, j in enumerate(self.jobs):
            j["done"] = min(9e6, max(0, self.n - 2 - n) * 3e6)
            if j["done"] == 9e6: j["state"] = "failed" if j["name"] in self.fail else "done"; j["at"] = j["to"] + "/" + j["name"]; j["words"] = "No room." if j["name"] in self.fail else ""
        return {"now": self.n, "of": "a", "copies": [dict(j) for j in self.jobs]}
def burns(before, words, fail=(), during=None, **how):
    paper = Paper(before, **how); T.INKS[0], seen, real = 24, [], time.sleep
    def step(_):
        seen.append({w: paper.ink(w) for w in words[:-1]})
        if during: during(paper, len(seen))
    try:
        with contextlib.redirect_stdout(paper):
            try: line = T.Typed(words, paper)
            except OSError: line = None
            time.sleep = step; code = T.do_copy(Slow(fail), words[:-1], words[-1], line)
    finally: time.sleep = real; T.INKS[0] = 0
    return types.SimpleNamespace(line=line, seen=seen, paper=paper, code=code, end={w: paper.ink(w) for w in words[:-1]}, same=[r for r in paper.old if "legion copy" in r or "older" in r] == [r for r in paper.letters() if "legion copy" in r or "older" in r] and not paper.odd)
lit = lambda inks: sum(i != 7 for i in inks)
ONE = "go:/Downloads/Clip 12-24 boss.mp4"
b = burns(f'older words\nC:\\Users\\x>legion copy "{ONE}" .\n', [ONE, "."], w=90)
want("the typed letters burn as far as the copy is", (sorted({lit(s[ONE]) for s in b.seen}), len(set(b.end[ONE])), lit(b.end[ONE]), b.same, b.code), ([0, len(ONE) // 3, len(ONE) * 2 // 3], 1, len(ONE), True, 0))
b = burns(f"older words\n" * 30 + f"PS C:\\x> legion copy '{ONE}' .\n", [ONE, "."], w=41, h=9, top=200); want("over two rows, at the bottom of a long buffer", (lit(b.end[ONE]), b.same, b.code), (len(ONE), True, 0))
b = burns('>legion copy go:/a.txt go:/b.txt thor\n', ["go:/a.txt", "go:/b.txt", "thor"], fail=["a.txt"]); want("two at once, and one that fails goes out", (lit(b.end["go:/a.txt"]), lit(b.end["go:/b.txt"]), max(lit(s["go:/a.txt"]) for s in b.seen) > 4, b.code), (0, 9, True, 1))
for why, before, words in (("another command behind it", f'>legion copy "{ONE}" . & dir\n', [ONE, "."]), ("something else was typed", ">do it\n", [ONE, "."]), ("something stands between", f'>legion copy "{ONE}" .\nhello\n', [ONE, "."]), ("an older line", f'>legion copy "{ONE}" .\n>again.cmd\n', [ONE, "."]), ("wide letters", '>legion copy "go:/日.txt" .\n', ["go:/日.txt", "."])):
    b = burns(before, words, w=80); want(f"not certain, nothing burns: {why}", (b.line, lit(sum((c for s in b.seen for c in s.values()), [])), b.code), (None, 0, 0))
b = burns(f'>legion copy "{ONE}" .\n', [ONE, "."], w=80, knows=False); want("a console that can't change colours: the name burns in the line below", (lit(b.end[ONE]), b.same, b.code), (0, True, 0))
def other_size(paper, n): paper.h = 11 if n > 4 else 12
b = burns(f'>legion copy "{ONE}" .\n', [ONE, "."], w=80, during=other_size); want("another size of the window: it stays as it is from then on", (0 < lit(b.end[ONE]) < len(ONE), b.same), (True, True))
def cleared(paper, n):
    if n == 3: paper.rows = [[[" ", 7] for _ in range(paper.w)] for _ in paper.rows]; paper.y = 0
b = burns(f'>legion copy "{ONE}" .\n', [ONE, "."], w=80, during=cleared); want("the window was wiped: nothing is coloured any more", [c[1] for r in b.paper.rows for c in r if c[1] != 7], [])

# ------------------------------------------------ news that come late
said = []; job = {"id": "j", "name": "x.zip", "from": "go:/x.zip", "to": "box:/", "state": "going", "ended": None}
app = types.SimpleNamespace(first=False, jobs={"j": job}, past={"j": 5.}, ended={}, over_at=0, view="files", panes=[], stale={}, stale_at=0, taken=lambda: None, say=lambda words, *_: said.append(words[:8]))
T.App.moved(app, [{**job, "state": "stopped", "ended": 5.}]); want("the stop from before it went on again", (app.jobs["j"]["state"], said), ("going", []))
T.App.moved(app, [{**job, "state": "stopped", "ended": 6.}]); want("and a new one", (app.jobs["j"]["state"], said), ("stopped", ["Stopped."]))
app.ended["j"] = time.monotonic(); T.App.moved(app, [job]); want("how it was before the stop", app.jobs["j"]["state"], "stopped"); app.ended["j"] -= 3; T.App.moved(app, [job]); want("somebody else let it go on", app.jobs["j"]["state"], "going")

# ------------------------------------------------ searching as one says it
TUESDAY = time.mktime((2026, 12, 29, 1, 0, 0, 0, 0, -1))
def wish(said): w = T.Wish(said, TUESDAY); return w.words, str(w), sorted(w.heads), w.kind, w.least, w.most
for said, right in {
        "clip from yesterday, over 1 GB, on the Thor": ("clip", '"clip" · yesterday · over 1 GB · on the Thor', ["thor"], "", 10**9, None), "videos from last week": ("", "videos · last week", [], "video", None, None),
        "pictures on my legion go under 2,5 mb": ("", "pictures · under 2.5 MB · on the Legion Go", ["go"], "picture", None, 2500000), "songs from the pc or the thor": ("", "songs · on the Mother Box or Thor", ["box", "thor"], "music", None, None),
        "show me all the mods since december 2025": ("mods", '"mods" · since December 2025', [], "", None, None), "zips from the last two weeks.": ("", "zips · last 2 weeks", [], "packed", None, None),
        # names stay names
        "holiday": ("holiday", '"holiday"', [], "", None, None), "Pictures": ("Pictures", '"Pictures"', [], "", None, None), "yesterday": ("yesterday", '"yesterday"', [], "", None, None), "last month": ("last month", '"last month"', [], "", None, None),
        "on the thor": ("on the thor", '"on the thor"', [], "", None, None), "party on the go.mp4": ("party on the go.mp4", '"party on the go.mp4"', [], "", None, None), "the last of us": ("the last of us", '"the last of us"', [], "", None, None),
        '"over 1 GB" today': ("over 1 GB", '"over 1 GB" · today', [], "", None, None), "": ("", "", [], "", None, None)}.items(): want(f"said: {said}", wish(said), right)
WHEN = (("yesterday", "26-12-28 00", "26-12-29 00"), ("today", "26-12-29 00", "26-12-30 00"), ("since monday", "26-12-28 00", None), ("on tuesday", "26-12-22 00", "26-12-23 00"), ("before yesterday", None, "26-12-28 00"), ("last week", "26-12-21 00", "26-12-28 00"), ("this week", "26-12-28 00", "27-01-04 00"),
        ("last month", "26-11-01 00", "26-12-01 00"), ("this year", "26-01-01 00", "27-01-01 00"), ("last year", "25-01-01 00", "26-01-01 00"), ("from 3 days ago", "26-12-26 00", "26-12-27 00"), ("after 3 days ago", "26-12-27 00", None), ("in december", "26-12-01 00", "27-01-01 00"), ("last december", "25-12-01 00", "26-01-01 00"),
        ("from july 2025", "25-07-01 00", "25-08-01 00"), ("last 2 years", "24-12-29 00", None), ("last 3 months", "26-09-29 00", None), ("from a year ago", "25-09-29 00", "26-03-30 00"), ("from a month ago", "26-11-14 00", "26-12-15 00"), ("from two weeks ago", "26-12-12 00", "26-12-19 00"))
def spans(said, now): w = T.Wish("x " + said, now); return [t and time.strftime("%y-%m-%d %H", time.localtime(t)) for t in (w.since, w.until)]
at_ = lambda *when: time.mktime((*when, *(0,) * (6 - len(when)), 0, 0, -1))
real_clock, real_mktime, real_zone = time.localtime, time.mktime, os.environ.get("TZ")
def old_mktime(t):                              # Windows' own: nothing before 1970
    if real_mktime(t) < 0: raise OverflowError("mktime argument out of range")
    return real_mktime(t)
def old_clock(t=None):
    if t is not None and t < 0: raise OSError(22, "Invalid argument")
    return real_clock(t)
try:
    for zone in ("UTC", "America/Los_Angeles", "America/New_York", "Asia/Tokyo", "Australia/Lord_Howe"):
        os.environ["TZ"] = zone; time.tzset(); time.localtime, time.mktime = old_clock, old_mktime
        for clock_ in ((0, 0, 0), (0, 0, 1), (1, 0, 0), (12, 30, 0), (23, 59, 59)):
            for said, *right in WHEN: want(f"when: {said}, {clock_} in {zone}", spans(said, at_(2026, 12, 29, *clock_)), right)
        want(f"hours in {zone}", (spans("in the last 24 hours", at_(2026, 12, 29, 1)), spans("from the last hour", at_(2026, 12, 29, 1))), (["26-12-28 01", None], ["26-12-29 00", None]))
        want(f"the 29th of February in {zone}", [spans(w, at_(2028, 2, 29, 23)) for w in ("today", "from a year ago", "last month", "last 12 months")], [["28-02-29 00", "28-03-01 00"], ["26-11-29 00", "27-05-30 00"], ["28-01-01 00", "28-02-01 00"], ["27-02-28 00", None]])
        want(f"a year with such a day in it, in {zone}", spans("from a year ago", at_(2028, 12, 29, 9)), ["27-09-29 00", "28-03-30 00"])
        for m, d in ((3, 8), (3, 9), (11, 1), (11, 2), (4, 5), (10, 4)): want(f"the clocks change, {m}-{d} in {zone}", [spans(w, at_(2026, m, d, 12))[0] for w in ("today", "yesterday")], [f"26-{m:02}-{d:02} 00", time.strftime("%y-%m-%d 00", real_clock(at_(2026, m, d - 1, 12)))])
        want(f"long before there were clocks, in {zone}", [spans(w, at_(2026, 12, 29))[0] and T.Wish("x " + w, at_(2026, 12, 29)).since for w in ("last 90 years", "from 9999 months ago", "last 9999 weeks")], [0, 0, 0])
        for n in (0, 1, 2, 6, 7): want(f"{n} days, around midnight in {zone}", {T.day(at_(2026, 12, 29 - n, *a), at_(2026, 12, 29, *b)) for a in ((0, 0, 0), (23, 59, 59)) for b in ((0, 0, 0), (23, 59, 59))}, {["Today", "Yesterday", "Sunday", 0, 0, 0, "Wednesday", "Dec 22"][n]})
        want(f"a file from the first hours of 1970 in {zone}", [isinstance(T.when(t), str) and isinstance(T.day(t), str) for t in (0, 1, 3600, 86400, -5, 1e12, None)], [True] * 7)
finally:
    time.localtime, time.mktime = real_clock, real_mktime
    os.environ.pop("TZ") if real_zone is None else os.environ.update(TZ=real_zone)
    time.tzset()
w = T.Wish("videos from yesterday over 1 gb", TUESDAY); film = {"name": "a.mp4", "kind": "file", "size": 2 * 10**9, "time": TUESDAY - 7200}
want("what fits", [w.fits({**film, **other}) for other in ({}, {"size": 5}, {"size": None}, {"time": TUESDAY}, {"time": None}, {"name": "a.txt"}, {"kind": "folder"})], [True] + [False] * 6)
class Knows:
    def find(self, at, words, wish=None): self.got = words, wish; yield {"hits": [film, {**film, "size": 1}]}
class Old_: 
    def find(self, at, words): self.got = words; yield {"hits": [film, {**film, "size": 1}]}
for look_, asked in ((Knows(), ("", {"kind": "video", "since": w.since, "until": w.until, "least": 10**9})), (Old_(), ".")): want("a device is asked for as much as it understands", (list(w.ask(look_, "go:/")), look_.got), ([{"hits": [film]}], asked))
for n in range(400):
    try: str(T.Wish(" ".join(rnd.choice(["last", "over", "from", "yesterday", "1", "gb", '"', "ago", "week", "the", "thor", "on", "in", "may", "2", ",", "\x1b[2J", "日", "99999", "months"]) for _ in range(rnd.randrange(9))), TUESDAY))
    except Exception as e: want("odd wishes", repr(e)); break

# ------------------------------------------------ pictures
def png(w, h, colour, depth, rows, table=b"", clear=b"", laced=0):
    part = lambda n, d: struct.pack(">I", len(d)) + n + d + struct.pack(">I", zlib.crc32(n + d))
    return b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", w, h, depth, colour, 0, 0, laced)) + (part(b"PLTE", table) if table else b"") + (part(b"tRNS", clear) if clear else b"") + part(b"IDAT", zlib.compress(rows)) + part(b"IEND", b"")
def filtered(rows, step):
    """The five ways PNG packs a row, one after the other."""
    out, before = b"", bytes(len(rows[0]))
    for n, r in enumerate(rows):
        how = n % 5; left = bytes(step) + r[:-step]; up = before; corner = bytes(step) + before[:-step]
        def near(a, b, c): p = a + b - c; return min((abs(p - a), 0, a), (abs(p - b), 1, b), (abs(p - c), 2, c))[2]
        guess = [bytes(len(r)), left, up, bytes((a + b) // 2 for a, b in zip(left, up)), bytes(near(*t) for t in zip(left, up, corner))][how]
        out += bytes([how]) + bytes((x - g) & 255 for x, g in zip(r, guess)); before = r
    return out
def close(a, b, by=40): return all(abs((a >> s & 255) - (b >> s & 255)) <= by for s in (0, 8, 16))
R, G, B = 0xC81E28, 0x1EA03C, 0x1428B4
rgb = [b"".join(bytes(((x * 9) & 255, (y * 12) & 255, (x * y) & 255)) for x in range(24)) for y in range(20)]
got = T.draw(png(24, 20, 2, 8, filtered(rgb, 3)), 24, 20)
want("PNG, packed in all five ways", got, [[r[x * 3] << 16 | r[x * 3 + 1] << 8 | r[x * 3 + 2] for x in range(24)] for r in rgb])
rgba = [b"".join(r[x * 3:x * 3 + 3] + b"\xff" for x in range(24)) for r in rgb]
want("PNG with alpha", T.draw(png(24, 20, 6, 8, filtered(rgba, 4)), 24, 20) == got)
want("what one can see through", T.draw(png(8, 8, 6, 8, (b"\0" + b"\xff\xff\xff\0" * 8) * 8), 8, 8)[0][0], 0x151016)
want("PNG with few colours", T.draw(png(8, 8, 3, 1, b"\0\xf0" * 8, bytes((200, 30, 40, 20, 40, 180))), 8, 8)[3], [0x1428B4] * 4 + [0xC81E28] * 4)
want("PNG in grey, 16 bits", T.draw(png(8, 8, 0, 16, (b"\0" + b"\x80\0" * 8) * 8), 8, 8)[0][0], 0x808080)
import base64
JPEG = {"plain": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAgADADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAUG/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABYBAQEBAAAAAAAAAAAAAAAAAAUEBv/EABsRAQACAgMAAAAAAAAAAAAAAAAFgULBBEFD/9oADAMBAAIRAxEAPwCGAhbAS1RLOQ2dbAzfnegA4BaUBhRQzTSs0dhc62r43YAdVP/Z",
        "late": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wgARCAAgADADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAQF/8QAFgEBAQEAAAAAAAAAAAAAAAAABAMF/9oADAMBAAIQAxAAAAGEQ2EtUrgA4GkMIjN0s11gfX//xAAUEAEAAAAAAAAAAAAAAAAAAABA/9oACAEBAAEFAkf/xAAYEQACAwAAAAAAAAAAAAAAAAAAEAMEQv/aAAgBAwEBPwEu5ca//8QAFxEAAwEAAAAAAAAAAAAAAAAABBBBAP/aAAgBAgEBPwHB1hVf/8QAFBABAAAAAAAAAAAAAAAAAAAAQP/aAAgBAQAGPwJH/8QAFBABAAAAAAAAAAAAAAAAAAAAQP/aAAgBAQABPyFH/9oADAMBAAIAAwAAABAAAD2oD//EABcRAAMBAAAAAAAAAAAAAAAAAAAQwUH/2gAIAQMBAT8QLR7X/8QAFhEBAQEAAAAAAAAAAAAAAAAAwRAA/9oACAECAQE/EMbRZ//EABQQAQAAAAAAAAAAAAAAAAAAAED/2gAIAQEAAT8QR//Z",
        "grey": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//wAALCAAgADABAREA/8QAFgABAQEAAAAAAAAAAAAAAAAAAAUG/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAAPwCGCWCoCWDSgzQNKDNA/9k="}
JPEG = {k: base64.b64decode(v) for k, v in JPEG.items()}
got = T.draw(JPEG["plain"], 48, 32); want("a photo", (len(got[0]), len(got), close(got[4][6], R), close(got[4][40], B), close(got[28][6], G), close(got[28][40], B)), (48, 32) + (True,) * 4)
got = T.draw(JPEG["late"], 48, 32); h, w_ = len(got), len(got[0]); want("a photo that comes in rounds", (close(got[1][1], R, 60), close(got[1][w_ - 2], B, 60), close(got[h - 1][1], G, 60)), (True,) * 3)
got = T.draw(JPEG["grey"], 48, 32); want("a grey photo", got[2][2] >> 16 == got[2][2] >> 8 & 255 == got[2][2] & 255)
GIF = b"GIF89a\x02\0\x02\0\x80\0\0\xc8\x1e\x28\x14\x28\xb4,\0\0\0\0\x02\0\x02\0\0\x02\x03\x44\x02\x05\0;"
want("a GIF", T.draw(GIF, 4, 4)[0][0] in (R, B))
BMP = b"BM" + struct.pack("<IHHI", 0, 0, 0, 54) + struct.pack("<IiiHHIIiiII", 40, 4, 4, 1, 24, 0, 0, 0, 0, 0, 0) + bytes((0x28, 0x1E, 0xC8)) * 4 * 2 + bytes((0xB4, 0x28, 0x14)) * 4 * 2
want("a BMP, from below", [T.draw(BMP, 4, 4)[0][0], T.draw(BMP, 4, 4)[3][0]], [B, R])
begun, wrong = time.monotonic(), []
for name, data in [("png", png(24, 20, 2, 8, filtered(rgb, 3))), ("gif", GIF), ("bmp", BMP), *JPEG.items()]:
    for n in range(260):
        d = bytearray(data)
        for _ in range(rnd.randrange(1, 9)): d[rnd.randrange(len(d))] = rnd.randrange(256)
        d = bytes(d[:rnd.randrange(len(d))]) if n % 3 == 0 else bytes(d)
        try: T.draw(d, 40, 30, 1)
        except T.Cannot: pass
        except Exception as e: wrong.append((name, n, repr(e)))
want("broken pictures only say so", wrong[:5], []); want("and don't hold anything up", time.monotonic() - begun < 40)
def says(data, *a):
    try: T.draw(data, 40, 30, *a); return "drawn"
    except T.Cannot as c: return str(c)
want("a picture like a bomb", [says(b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR" + struct.pack(">IIBBBBB", 60000, 60000, 8, 6, 0, 0, 0) + bytes(40)), says(b"RIFF1234WEBP")], ["This picture is too big to be drawn here (60000 x 60000).", "This kind of picture can't be drawn in a terminal."])
begun = time.monotonic(); says(png(4000, 3000, 2, 8, (b"\4" + bytes(12000)) * 3000), 2); want("a big one takes no longer than it may", time.monotonic() - begun < 4)

# ------------------------------------------------ the picture in memory, against a terminal
class Paper(Tube):
    """Only the terminal, without a program."""
    def __init__(self, w, h):
        self.w, self.h = w, h; self.main, self.alt, self.modes, self.odd, self.raw, self.rest = self.blank(), self.blank(), {7}, [], bytearray(), ""
        self.x = self.y = 0; self.style = (None, None, 0); self.title = ""
        import codecs
        self.text_ = codecs.getincrementaldecoder("utf-8")("replace")
for colours in (24, 8, 0):
    p, s = Paper(50, 12), T.Screen(50, 12, colours)
    for n in range(120):
        for _ in range(rnd.randrange(1, 6)):
            s.put(rnd.randrange(-4, 52), rnd.randrange(-1, 13), T.safe("".join(rnd.choice("ab ─■日本🏔é—x") for _ in range(rnd.randrange(12)))), rnd.randrange(1 << 24), rnd.choice((None, rnd.randrange(1 << 24))), rnd.randrange(4))
        if n % 7 == 0: s.dots(rnd.randrange(50), rnd.randrange(12), T.tiny(n), None)
        if n % 11 == 0: s.fill(rnd.randrange(50), rnd.randrange(12), rnd.randrange(50), 3, 0x112233)
        if n % 40 == 39: s.size(50, 12)
        p.feed(s.changes().encode("utf-8"))
        same = [[c[0] for c in r] for r in p.grid] == [[c[0] for c in r] for r in s.rows] and (colours != 24 or all(c[:3] == d[:3] or c[0] == "" for r, t in zip(p.grid, s.rows) for c, d in zip(r, t)))
        if not same or p.odd: want(f"what is drawn arrives ({colours} colours, step {n})", (same, p.odd), (True, [])); break
want("nothing new, nothing written", s.changes(), "")


# ------------------------------------------------ the whole thing, with keys and mouse
def at_home():
    t = Tube(w=80, h=24)
    want("it opens with the three devices", t.see("Legion Go", "Mother Box", "Thor", "you are here", "Passed through Legion", "answers in 14 ms", "choose", "quit"), True)
    want("nothing but what a terminal knows", (t.odd, t.title), ([], "Legion"))
    t.send("right", "right", "enter"); want("the third is the Thor", t.see("DCIM", "Movies", "Download"))
    want("this PC on the other side", "Mother Box ► Downloads" in t.text())
    t.send("esc"); want("Esc goes back", t.see("Passed through Legion"))
    t.send("esc"); want("and again", t.see("DCIM"))
    t.send("?"); want("the keys", t.see("All keys", "Backspace")); t.send("esc"); want("and away", t.see("All keys", gone=True))
    t.send("q"); want("Q leaves the terminal as it was", (*t.end(), t.title), (0, True, "")); t.close()


def ends():
    for name, do in (("Ctrl+C", lambda t: t.send("\x03")), ("SIGTERM", lambda t: t.p.send_signal(signal.SIGTERM)), ("SIGHUP", lambda t: t.p.send_signal(signal.SIGHUP)), ("SIGINT", lambda t: t.p.send_signal(signal.SIGINT))):
        t = Tube(args=["go:/Downloads"]); want("before " + name, t.see("patch notes.txt")); do(t); want(name + " leaves it clean", t.end(), (0, True)); t.close()
    t = Tube({"crash": 1}, ["go"]); code, clean = t.end(); t.pump(.1)
    want("a bug of ours leaves it clean, too, and says so", (code, clean, "that's a bug: RuntimeError" in t.text(), "on purpose" not in t.text()), (1, True, True, True)); t.close()
    t = Tube({"size": 4e9}, ["go:/Downloads"]); t.see("Clip 12-24"); t.send("/", "clip", "esc", "down", "down", "down", "c"); want("a copy runs", t.see("MB/s"))
    os.close(t.master); os.close(t.slave); begun = time.monotonic()
    try: code = t.p.wait(6)
    except subprocess.TimeoutExpired: code = "still there"
    want("a window that is closed in the middle ends it at once", (code, time.monotonic() - begun < 4), (0, True))
    t = Tube({"size": 4e9}, ["go:/Downloads"]); t.see("Clip 12-24"); t.send("down", "down", "down", "c"); t.see("MB/s"); t.send("q"); code, clean = t.end(); t.pump(.1)
    want("leaving during a copy says that it goes on", (code, clean, "1 copy is still going on" in t.text().replace("\n", "")), (0, True, True)); t.close()


def sizes():
    t = Tube({"size": 4e9}, ["go:/Downloads"], 120, 30); t.see("Clip 12-24"); t.send("down", "down", "down", "c"); t.see("MB/s")
    for w, h in ((80, 24), (39, 10), (40, 12), (71, 20), (72, 16), (100, 34), (230, 70), (300, 20), (20, 5), (1, 1), (60, 100), (120, 30)):
        for view in ("", "j", "4", "esc", "?"):
            if view: t.send(view)
            if view in ("", "?"):
                t.resize(w, h); t.p.send_signal(signal.SIGWINCH); t.pump(.12)
                if t.p.poll() is not None or t.odd or 7 not in t.modes: want(f"{w} x {h} {view}", (t.p.poll(), t.odd[:3], t.text()[-300:]), None); return t.close()
        t.send("esc")
    t.send("1"); want("still there after all sizes", t.see("Clip 12-24", "MB/s")); t.send("q"); want("clean after all sizes", t.end(), (0, True)); t.close()


def files():
    t = Tube(args=["go"], w=100, h=30); want("the top of a device", t.see("SD card", "Documents", "100 GB"))
    want("the usual folders first, then cards, then the rest", re.findall(r"^. [■○] (\w+)", t.text(), re.M), ["Downloads", "Documents", "Pictures", "Videos", "SD", "Empty", "Many", "Odd"])
    t.send("enter"); want("a folder", t.see("Legion Go ► Downloads", "boss-rush-guide.pdf", "13"))
    t.send("s"); want("newest first", t.see("Newest first.", "Changed▼")); lines = [r for r in t.text().split("\n") if "mp4" in r or "pdf" in r]; want("and it is", "Holiday" in lines[0])
    t.send("s", "s", "s"); want("round to the names", t.see("By name.", "Name▲"))
    t.click("Size"); want("a click on a heading sorts", t.see("Size▼")); t.click("Name"); t.see("Name▲")
    t.send("/", "no"); want("letters sift", t.see("patch notes.txt", "1 of 13") and "boss" not in t.text().split("Search")[0]); t.send("esc"); want("Esc brings all back", t.see("boss-rush-guide.pdf"))
    t.send("/", "boss", "enter"); want("the search below", t.see("2 hits", "Clip 12-24 boss.mp4")); t.send("esc"); want("back in the folder", t.see("setup-tool.exe"))
    t.send("/", "nothing like it", "enter"); want("nothing found is said", t.see('Nothing here is called "nothing like it".')); t.send("back")
    t.send("back"); want("up again, with the cursor where one came from", t.see("SD card") and "▌ ■ Downloads" in t.text())
    t.send("n", "New Größe", "enter"); want("a new folder", t.see("New Größe is there.", "▌ ■ New Größe"))
    t.send("home", "down", "down", "down", "down", "down", "enter"); want("an empty folder", t.see("Legion Go ► Empty", "Nothing to show in here."))
    t.send("\x1b[200~quit\nq\x1b[201~"); t.pump(.2); want("pasted words are no orders", t.p.poll(), None)
    want("nothing odd", t.odd, []); t.send("q"); want("clean", t.end(), (0, True)); t.close()


def finds():
    t = Tube({"state": {"thor": "off"}}, w=120, h=30); t.see("answers in"); t.send("f"); want("find everywhere", t.see("Find on every device", "Legion Go, Mother Box: all their folders.")); t.send("holi", "enter")
    want("hits from both, and who wasn't asked", t.see('"holi" on every device', "2 hits", "Where", "Holiday in the mountains 2026.mp4", "Not looked at: the Thor.") and re.search(r"Holiday +Mother Box", t.text()) is not None)
    t.pump(1.3); t.send("down"); want("and where they lie", t.see(". G goes there")); t.send("s"); want("sorted right here", t.see("Newest first.", "2 hits"))
    t.send("esc"); want("Esc goes to where one came from", t.see("one look into every device") or t.see("LEGION", "answers in")); t.send("f", "patch", "enter"); t.see("1 hit"); t.pump(.2); t.send("g"); want("G goes there", t.see("Legion Go ► Downloads", "▌ ≡ patch notes.txt")); t.send("q"); want("clean", t.end(), (0, True)); t.close()
    t = Tube(w=120, h=30); t.see("answers in"); t.send("f", "videos over 30 mb on the go", "enter"); want("found as one says it", t.see("videos · over 30 MB · on the Legion Go", "1 hit", "Clip 12-24 boss.mp4") and "Holiday in" not in t.text())
    t.send("f", "holiday from july 1999", "enter"); want("nothing found, and how it was understood", t.see('Nothing anywhere fits: "holiday" · July 1999.')); t.send("q"); t.end(); t.close()
    t = Tube(args=["go:/Downloads"], w=120, h=30); t.see("Clip 12-24"); t.send("/", "patch", "enter"); t.see("1 hit"); t.pump(.2); t.send("c"); want("a copy", t.see("is on the Mother Box now")); t.send("esc"); t.see("= ≡ patch notes.txt") or want("the same on both sides is marked with =", "=≡ patch notes.txt" in t.text())
    t.send("m"); want("what is missing over there", t.see("12 things marked that the other side doesn't have", "12 marked")); t.send("c"); want("and goes over", t.see("Copying 12 things")); t.send("q"); t.end(); t.close()


def odd_names():
    t = Tube(args=["go:/Odd"], w=90, h=30); want("odd names", t.see("a?[2J", "Größe.txt", "photogpj.exe", "日本語", "zalgo"))
    want("none of them gets through", (t.odd, t.title, b"\x1b]0;evil" in t.raw, b"\xe2\x80\xae" in t.raw), ([], "Legion", False, False))
    rows = t.text().split("\n"); want("the middle line stays straight", {T.long(r[:r.index("│", 1)]) for r in rows[2:20] if "│" in r}, {44})
    for _ in range(14): t.send("down", "enter"); t.pump(.12); t.send("esc")
    want("looked into, too", (t.odd, t.title, t.p.poll()), ([], "Legion", None)); t.send("a", "c"); want("and copied", t.see("Copying 12 files"))
    t.send("j"); t.pump(.3); want("in the list of copies as well", (t.odd, t.title), ([], "Legion")); t.send("q"); t.end(); t.close()
    out = plain(["look", "go:/Odd"]); want("the plain list", ("\x1b" in out[1], "\u202e" in out[1], out[0], "a?[2J" in out[1]), (False, False, 0, True))


def many():
    t = Tube({"many": 6000, "speed": 1e6}, ["go:/Many"], 120, 40); want("6,000 files", t.see("photo 0000.jpg", seconds=2)); t.send("end"); want("all of them", t.see("6,000", seconds=6))
    want("the last one", t.see("photo 5999.jpg")); begun = time.monotonic(); t.send(*["pgup"] * 30); t.pump(.1); want("quick to leaf through", time.monotonic() - begun < 2.5)
    t.send("a"); want("all marked", t.see("6,000 marked")); t.send("c"); want("they go in a row", t.see("Copying 6,000 files to Mother Box")); want("a hundred at a time", t.see("5,999 more. J shows"))
    t.send("q"); want("leaving now asks", t.see("Leave?", "They only go while this is open")); t.send("down", "enter"); want("and then goes", t.end(), (0, True)); t.close()


def states():
    for state, words in (("off", "off or out of reach"), ("asleep", "It may be asleep"), ("closed", "closed to looking"), ("old", "older Legion")):
        t = Tube({"state": {"thor": state}}, ["thor"], 100, 30); want(state + " is said in words", t.see(words)); t.send("c"); t.pump(.1); want("and copying from there does no harm", t.see("nothing to copy here")); t.send("esc"); want("on the first page, too", t.see({"off": "off or asleep", "asleep": "asleep", "closed": "closed to looking", "old": "older Legion"}[state])); t.send("q"); t.end(); t.close()
    t = Tube({"away": 1}, [], 80, 24); want("no Legion on this PC", t.see("Legion isn't running on this PC.")); t.send("1"); t.pump(.3); want("and still no hanging", t.p.poll(), None); t.send("q"); want("clean", t.end(), (0, True)); t.close()
    t = Tube({"state": {"thor": "none"}}, [], 80, 24); want("a device that isn't linked", t.see("not linked yet")); t.send("3"); want("and how to change that", t.see("isn't linked yet. Open Legion in the Start menu")); t.send("q"); t.end(); t.close()
    t = Tube({"nap": 3}, ["thor"], 100, 30); want("gone so briefly that the list never knew", t.see("It may be asleep") and "3 Thor ●" in t.text()); want("and it still opens by itself", t.see("Movies", seconds=22)); t.send("q"); t.end(); t.close()
    t = Tube(args=["thor"], w=100, h=30); t.see("Movies"); t.send("down", "enter"); t.see("Thor ► Download"); t.pump(.2); t.send("back"); t.see("Movies"); t.pump(.2); t.send("1"); t.see("SD card"); t.send("3"); want("back to where one was last, not to an older place", t.see("Movies", "DCIM")); t.send("q"); t.end(); t.close()
    t = Tube({"slow": 1.2}, ["go"], 100, 30); want("a slow one is being asked", t.see("Asking the Legion Go", seconds=1.1)); want("and answers", t.see("Pictures")); t.send("q"); t.end(); t.close()


def copies():
    t = Tube({"size": 30e6, "speed": 15e6}, ["go:/Downloads"], 120, 36); t.see("Clip 12-24"); t.send("down", "down", "down", "c")
    want("a copy, with both devices named", t.see("Legion Go ► Mother Box ► Downloads", "MB/s", "%", "left"))
    t.pump(.6); blue = {c[1] for r in t.grid for c in r if c[0] in "█▓"}; want("in the blue of the Go", any(isinstance(c, int) and c & 255 > 180 and c >> 16 < 120 for c in blue))
    t.send("down"); want("one can go on meanwhile", t.see("controller-layout.png  "))
    want("it arrives and is seen on the other side", t.see("is on the Mother Box now. The original is still on the Legion Go.", seconds=8) and t.text().count("Clip 12-24 boss.mp4") >= 3)
    t.send("space", "space"); want("two marked", t.see("2 marked")); t.send("c"); want("both go", t.see("Copying 2 files")); t.send("j"); want("the list of copies", t.see("Copies", "Done.")); t.send("esc")
    t.send("t"); want("somewhere else", t.see("Copy to", "Thor: its folder for Legion", "The original stays") and "Legion Go: its" not in t.text()); t.send("down", "down", "enter"); want("into its folder", t.see("to Thor.") or t.see("is on the Thor now")); t.pump(.3)
    want("drag it over", t.click("soundtrack.flac", move=(90, 12))); want("while it is dragged", "soundtrack.flac" in t.dragging); want("and it goes", t.see("Copying soundtrack.flac to Mother Box", seconds=2) or t.see("soundtrack.flac is on the Mother Box now") or "=♫ soundtrack.flac" in t.text())
    t.click("setup-tool.exe", move=(t.text().index("3 Thor") + 2, 0)); want("onto a device at the top", t.see("Legion Go ► Thor", " setup-tool.exe  ", "% ·"))
    t.send("j"); t.pump(.2); t.send("x"); want("stopped", t.see("Stopped.")); t.send("g"); want("and on again", t.see("goes on.")); t.send("q"); want("clean", t.end(), (0, True)); t.close()
    t = Tube({"size": 30e6, "speed": 60e6, "fail": 1}, ["go:/Downloads"], 100, 30); t.see("Clip 12-24"); t.send("down", "down", "down", "c"); want("no room", t.see("There is no room on your Thor.", "tries it again")); t.send("j", "g"); want("another try", t.see("Done.")); t.send("q"); t.end(); t.close()


def looks():
    t = Tube(args=["go:/Pictures"], w=100, h=30); t.see("tiny.png"); t.send("down", "down", "enter"); want("a picture", t.see("sunset over the lake.png", "▀", "3 of 4"))
    want("in its colours", len({c[1] for r in t.grid for c in r if c[0] == "▀"}) > 40)
    t.send("right"); want("the next one", t.see("tiny.png", "4 of 4")); t.send("right"); want("the end is said", t.see("That was the last one.")); t.send("left", "left", "left"); want("a broken one", t.see("broken.png", "This picture is damaged."))
    t.send("right", "right", "right", "esc"); t.see("IMG_0001.heic"); t.send("home", "down", "enter"); want("one that can't be drawn", t.see("can't be drawn in a terminal", "O opens it")); t.send("esc", "q"); t.end(); t.close()
    t = Tube(args=["go:/Documents"], w=90, h=24, env={"LEGION_OPENER": "/bin/true"}); t.see("trip.txt"); t.send("down", "down", "enter"); want("a text", t.see("A list for the trip", "naïve café")); t.send("end"); want("to its end", t.see("399. something")); t.send("esc", "home", "enter"); want("into a zip", t.see("12 files inside", "levels/level 3.map")); t.send("esc", "down", "enter"); want("an empty file", t.see("This file is empty."))
    t.send("esc", "end", "o"); want("open it here", t.see("trip.txt is open on this PC."))
    want("it says that this is a copy", t.see("This is a copy", "What you change in it stays on this PC and is gone after a day.", "Save it somewhere else to keep it.")); t.send("enter"); t.pump(.3); t.send("o"); t.pump(1); want("once in this window", (t.see("trip.txt is open on this PC."), "gone after a day" in t.text())[1], False); t.send("q"); t.end(); t.close()
    t = Tube({"fetch": 1}, ["go:/Downloads"], 100, 30); t.see("setup-tool"); t.send("/", "setup", "enter"); t.see("1 hit"); t.pump(.3); t.send("o"); want("a program isn't opened", t.see("could start something, so I don't open it"))
    t.send("esc", "/", "patch", "enter"); t.see("1 hit"); t.pump(.3); t.send("o"); want("fetching it", t.see("Fetching patch notes.txt")); t.send("esc"); want("Esc stops that", t.see("Stopped.")); t.send("q"); want("clean", t.end(), (0, True)); t.close()


def book():
    t = Tube({"book": 450}, ["go:/Downloads"], 120, 36); t.see("Clip 12-24"); t.send("4"); want("what has passed through", t.see("450 entries", "Yesterday", "► ", "in the app", "Goes back to February 19", "(broke off)"))
    t.send("d"); want("only the Go", t.see("D Legion Go")); t.send("i"); want("only what came in", t.see("I came in")); t.pump(.2); rows = [r for r in t.text().split("\n") if " ► " in r and re.match(r".[ \d]\d:\d\d [AP]M ", r)]; want("and it is", all(r.rsplit(" ► ", 1)[1].startswith("Legion Go") for r in rows) and len(rows) > 5)

    t.send("esc"); t.see("D every device"); t.send("/", "manual", "enter"); want("searched", t.see('"manual"')); t.pump(.2); want("only those", "holiday" not in t.text()); t.send("esc"); t.see("holiday")
    t.send("end"); t.pump(.4); t.send("end"); t.pump(.3); t.send("end"); want("all the way back", t.see("songs.zip")); t.send("home")
    t.click("songs.zip", 2); want("where is it?", t.see("Show it on the")); t.send("enter"); want("there", t.see("patch notes.txt"))
    t.send("4", "x"); want("clearing asks first", t.see("Clear the list?", "No file is touched")); t.send("enter"); t.pump(.2); want("no is the first answer", t.see("450 entries")); t.send("x", "down", "enter"); want("then it is empty", t.see("The list is empty. No file was touched.", "Nothing has passed through yet")); t.send("q"); want("clean", t.end(), (0, True)); t.close()
    t = Tube(args=["go"], w=100, h=30); t.see("SD card"); t.send("4"); t.see("Today"); n = next(i for i in range(60) if i % 7 == 3 and i > 45)
    for r in t.text().split("\n"): pass
    t.close()


def mouse_():
    t = Tube(w=120, h=36); t.see("answers in"); t.click("Legion Go", 1); t.pump(.1); t.click("1  Legion Go", 2); want("two clicks open a device", t.see("SD card")); t.click("■ Downloads", 2); want("and a folder", t.see("Legion Go ► Downloads")); t.click("patch notes.txt", button=2); want("the right button marks", t.see("1 marked"))
    t.click("Legion Go ► Downloads"); want("a click on the way goes up", t.see("SD card")); t.click("4 Passed through"); want("the top line", t.see("Yesterday")); t.click(" LEGION "); want("home", t.see("answers in 14 ms", "Passed through Legion")); t.click(" quit"); want("the last line can be clicked", t.end(), (0, True)); t.close()


def plain(args, plan=None, env=None, tty=False):
    r = subprocess.run([sys.executable, "-B", os.path.realpath(__file__), "--pretend", json.dumps(plan or {}), *args], stdin=subprocess.DEVNULL, capture_output=True, env={"PATH": os.environ["PATH"], "HOME": top, "TMPDIR": top, "LANG": "C.UTF-8", **ZONE, **(env or {})}, cwd=top)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def commands():
    code, out, err = plain(["look", "go"]); want("legion look go", (code, "Legion Go" in out, "Downloads/" in out, "SD card" in out, err), (0, True, True, True, ""))
    code, out, err = plain(["look", "go:/Downloads"]); want("legion look go:/Downloads", (code, "patch notes.txt" in out, out.count("\n")), (0, True, 14))
    want("what isn't there", plain(["look", "go:/no such"])[:2], (1, "That isn't there, or it isn't to be seen.\n"))
    want("off", plain(["look", "thor"], {"state": {"thor": "off"}})[:2], (1, "Your Thor is off or out of reach.\n"))
    want("no service", plain(["look", "thor"], {"away": 1})[:2], (1, T.START + "\n"))
    code, out, err = plain(["copy", "go:/Downloads/patch notes.txt", "."]); want("legion copy", (code, out), (0, "patch notes.txt is in Mother Box ► Downloads now.\n"))
    want("two at once", plain(["copy", "go:/Downloads/patch notes.txt", "go:/Pictures/tiny.png", "thor"])[0], 0)
    want("a copy that fails", plain(["copy", "go:/Downloads/Clip 12-24 boss.mp4", "thor"], {"fail": 1, "speed": 2e8})[:2], (1, "Clip 12-24 boss.mp4: There is no room on your Thor.\n"))
    code, out, err = plain(["copy", "go:/Many/*.jpg", "thor"], {"many": 230, "speed": 1e9}); want("many at once, with a star", (code, out.count(" now."), len(set(out.split("\n")))), (0, 230, 231))
    want("a star that hits nothing", plain(["copy", "go:/Many/*.xyz", "thor"])[:2], (1, "Nothing is called go:/Many/*.xyz.\n")); want("one file in the list", plain(["look", "go:/Documents/trip.txt"])[1].endswith("  go:/Documents/trip.txt\n"))
    code, out, err = plain(["copy", "x"]); want("half a command", (code, "For example" in out), (1, True))
    code, out, err = plain(["log"]); want("legion log", (code, out.count("copied from your"), "Goes back to" in out), (0, 40, True)); want("searched", "manual" not in plain(["log", "holiday"])[1])
    code, out, err = plain(["help"]); want("legion help", (code, "legion copy" in out, "Python's own" in out), (0, True, False))
    t = Tube(args=["go", "games"], w=100, h=24); want("a folder by its name alone", t.see("Legion Go ► Downloads ► Games", "save-1.dat")); t.send("q"); t.end(); t.close()
    want("a folder that isn't there", (plain(["thor", "no", "such"])[:2], plain(["thor", "games"], {"state": {"thor": "off"}})[:2]), ((1, 'No folder on the Thor is called "no such".\n'), (1, "Your Thor is off or out of reach.\n")))
    code, out, err = plain(["find", "holiday"]); want("legion find", (code, sorted(l.split("  ")[-1].strip() for l in out.strip().split("\n"))), (0, ["box:/Pictures/Holiday/", "go:/Downloads/Holiday in the mountains 2026.mp4"]))
    want("said as one says it", plain(["find", "videos", "over", "30", "MB", "on", "the", "go"])[1].count(".mp4\n"), 2); want("and nothing that fits", plain(["find", "holiday from july 1999 on the go"])[:2], (1, 'Nothing anywhere fits: "holiday" · July 1999 · on the Legion Go. A name in "..." is taken as it is.\n'))
    want("and nothing found", plain(["find", "nothing like it"], {"state": {"thor": "off"}})[:2], (1, 'Nothing anywhere is called "nothing like it".\nYour Thor is off or out of reach.\n'))
    want("legion open", [plain(["open", f"go:/{n}"], env={"LEGION_OPENER": "/bin/true"})[:2] for n in ("Documents/trip.txt", "Downloads/setup-tool.exe")], [(0, "This is a copy. What you change in it stays on this PC and is gone after a day. Save it somewhere else to keep it.\n"), (1, "setup-tool.exe could start something, so I don't open it. legion copy brings it here.\n")])
    want("the rest goes to legion.py", [plain(a)[1] for a in (["status"], ["look", "off"], ["pair"], ["unpair", "thor"])], [f"legion.py gets {a}\n" for a in (["status"], ["look", "off"], ["pair"], ["unpair", "thor"])])
    want("no window, no screen", plain([])[:2], (1, 'This needs a window with a keyboard. "legion help" shows the plain commands.\n'))
    code, out, err = plain(["look", "go:/Odd"], env={"LANG": "C", "PYTHONIOENCODING": "ascii"}); want("a console that knows only plain letters", (code, out.isascii(), err), (0, True, ""))
    t = Tube({"size": 2e9}, ["copy", "go:/Downloads/Clip 12-24 boss.mp4", "thor"]); want("a copy in the terminal shows how far it is", t.see(" %", "MB/s")); t.p.send_signal(signal.SIGINT); code, clean = t.end(); t.pump(.1); want("Ctrl+C stops it", (code, "Stopped." in t.text()), (1, True)); t.close()


def throne():
    """The first page of a window with room: he, the devices, what passed through, what is asked."""
    left = lambda t, w: [c for r in t.grid[1:-2] for c in r[:w]]
    t = Tube(w=120, h=32); want("he sits there, in blocks", t.see("answers in 14 ms", "▌", "songs.zip", "battery 71 %")); t.pump(1.5)
    own = {c for inks in T.Cave().inks for c in inks}
    want("and no colour that isn't in the drawing", {v for c in left(t, 60) for v in (c[1], c[2]) if c[0] in "▀▌"} - own, set())
    t.send("down", "down", "down", "down", "down"); t.pump(.2); want("down to the list", next((r for r in t.text().split("\n") if "manual.pdf" in r), "")[68:].count("▌"), 1)
    t.send("enter"); want("and into it", t.see("Show it on the")); t.send("esc", "esc", "q"); want("clean", t.end(), (0, True)); t.close()
    ask = [{"id": "e1", "state": "asking", "words": "tidy up my clips", "question": {"id": "q1", "what": "May I throw away three broken ones?", "time": 0}}]
    t = Tube({"errands": ask}, w=120, h=32, can=True); want("what the mother box asks", t.see("The mother box asks. A answers.", "May I throw away three broken ones?")); t.pump(1.5)
    many = len(t.pics); want("real pictures where the terminal can", (many > 1500, t.odd), (True, [])); whole = lambda: {d for c in t.pics.values() for r in c for d in r}
    want("nothing is made softer", len(whole()) < 300); t.send("a"); want("the question", t.see("It's about", "Something else ...")); want("lies over the picture", len(t.pics) < many)
    t.send("enter"); want("and the answer goes", t.see("You said yes, I go on.")); t.pump(.6); want("the picture is whole again", len(t.pics), many)
    t.resize(100, 28); t.p.send_signal(signal.SIGWINCH); t.pump(1); t.resize(150, 40); t.p.send_signal(signal.SIGWINCH); t.pump(1.5); want("in every size", (len(t.pics) > many, t.odd), (True, [])); t.send("q"); want("clean, too", t.end(), (0, True)); t.close()
    t = Tube({"size": 60e6, "speed": 30e6, "rate": 96}, ["go:/Downloads"], 120, 32, can=True, env={"WT_SESSION": "1"}); t.see("Clip 12-24"); t.send("down", "down", "down", "c"); t.see("MB/s"); want("the taskbar", (lambda b: b[:4])(t.see("5") and t.bar), "4;1;")
    t.send("esc"); blue = lambda: sum(d[2] > 180 and d[0] < 90 for c in t.pics.values() for r in c for d in r if d); end = time.monotonic() + 20; most = 0
    while time.monotonic() < end and most < 8000: t.pump(.1); most = max(most, blue())
    want("a file from the Go burns blue", most > 8000); end = time.monotonic() + 20
    while time.monotonic() < end and blue() > 1000: t.pump(.3)
    want("and then it's as before", (blue() < 1000, t.bar, t.odd), (True, "4;0;0", [])); t.send("q"); t.end(); t.close()
    for can in (False, True):
        t = Tube({"calm": 1.5, "rate": 96}, w=120, h=32, can=can); t.see("answers in"); n, end = -1, time.monotonic() + 25
        while n != len(t.raw) and time.monotonic() < end: n = len(t.raw); t.pump(3)
        want(f"he sleeps, and nothing is written {can}", len(t.raw) - n, 0); t.send("down"); t.pump(.5); want("a key wakes him", len(t.raw) - n > 2000); t.send("q"); t.end(); t.close()
    t = Tube(args=["go:/Pictures"], w=100, h=30, can=True); t.see("tiny.png"); t.send("down", "down", "enter"); t.see("sunset over the lake.png", "3 of 4"); t.pump(2.5); want("photos, too", (len(t.pics) > 1000, t.odd), (True, [])); t.send("esc"); t.see("tiny.png"); want("and they go", len(t.pics), 0); t.send("q"); t.end(); t.close()
    t = Tube(w=120, h=32); t.see("answers in"); open(top + "/from here.txt", "w").close(); t.send(f"\x1b[200~'{top}/from here.txt'\x1b[201~"); want("a file dragged in on the first page", t.see("Copy it?", "from here.txt", "to the Legion Go")); t.send("esc", "q"); t.end(); t.close()


def fluid():
    """He moves 24 times a second, by the clock, and never more than the terminal can show."""
    pictures = lambda t: t.raw.count(b"\x1b[?2026h")
    t = Tube({"size": 400e6, "speed": 10e6}, ["go:/Downloads"], 120, 32, can=True); t.see("Clip 12-24"); t.send("down", "down", "down", "c"); t.see("MB/s"); t.pump(.5); n = pictures(t); t.pump(2)
    want("bars and the bat: about 30 pictures a second", 20 <= (pictures(t) - n) / 2 <= 36); t.send("esc"); t.pump(4); n = pictures(t); t.pump(3); want("he: about 24, and what is beside him", 18 <= (much := (pictures(t) - n) / 3) <= 38 or much)
    slow = []
    for _ in range(8):
        n = len(t.raw); began = time.monotonic(); os.write(t.master, b"2" if _ % 2 else b"3")
        while b"MB/s" not in t.raw[n:] and time.monotonic() < began + 1: t.pump(.001)
        t.send("esc"); t.pump(.05)
    for _ in range(9):
        n = len(t.raw); began = time.monotonic(); os.write(t.master, b"\x1b[B" if _ % 2 else b"\x1b[A")
        while not re.search("▌".encode(), t.raw[n:]) and time.monotonic() < began + 1: t.pump(.001)
        slow.append(time.monotonic() - began); t.pump(.03)
    want("a key is answered at once", sorted(slow)[4] < .04); ends = lambda: t.raw.count(b"\x1b[?2026l"); end = time.monotonic() + 1
    while ends() != pictures(t) and time.monotonic() < end: t.pump(.01)          # one may be on its way just now
    want("each picture is said as one", (pictures(t), ends()), (pictures(t),) * 2); want("nothing odd", (len(t.pics) > 1000, t.odd), (True, [])); t.send("q"); t.end(); t.close()
    t = Tube(w=120, h=32, can=True); t.see("answers in"); t.pump(1); n = pictures(t); t.pump(3); want("reading: about 24, as the rest", 17 <= (pictures(t) - n) / 3 <= 27)
    t.still = "slow"; n = pictures(t); t.pump(3); want("a slow terminal gets fewer, and no heap of them", (3 <= pictures(t) - n <= 25, len(t.owed) < 3), (True, True)); t.still = False; t.owed = []; n = pictures(t); t.pump(4); want("one that never answers is no trouble", pictures(t) - n > 12); t.send("q"); want("clean", t.end(), (0, True)); t.close()
    for tall, h in (True, 36), (True, 34), (False, 32), ("windows", 34):       # at 34 and 32 a bit is left at the bottom that is too low for a point: point by point what the app has drawn, whether the terminal knows dots that are higher than wide or not, and on Windows, which answers with a key instead
        t = Tube({"calm": 1, "rate": 240}, w=130, h=h, can=True, tall=tall, env={"WT_SESSION": "1"} if tall == "windows" else None); t.see("answers in"); n, end = -1, time.monotonic() + 25
        while n != len(t.raw) and time.monotonic() < end: n = len(t.raw); t.pump(1.5)
        cave = T.Cave(); now = cave.frame("nod0", len(cave.films["nod0"].ticks) - 1); p = T.Picture(cave, 0, 1, T.Picture.wide(cave, h - 3, (10, 20), 77), h - 3, (10, 20), tall); (x0, y0), k, wrong = p.first, p.k, 0
        for (x, y), cell in t.pics.items():
            if x < p.w and 1 <= y < h - 2:
                for j, line in enumerate(cell):
                    for i, dot in enumerate(line):
                        X, Y = x0 + (x * 10 + i) // k, y0 + ((y - 1) * 20 + j) // k
                        if X < p.columns[-1][1] - 16: c = cave.inks[0][now[Y * cave.w + X]] if Y < y0 + p.high else 0x0F0D12; dot = dot or (0x0F, 0x0D, 0x12); wrong += max(abs(a - b) for a, b in zip(dot, (c >> 16, c >> 8 & 255, c & 255))) > 3
        want(f"he sleeps just as the app has drawn him {tall}", (wrong, t.odd, "answers in" in t.text()), (0, [], True)); want("and only what has changed was sent", (t.new > .9 * t.drawn > 0, t.new, t.drawn), (bool(tall), t.new, t.drawn)); t.send("q"); t.end(); t.close()


def other_versions():
    """In the middle of an update the drawing can be an older or a newer one, or half a one: then the first page is the plain one."""
    whole = open(os.path.join(os.path.dirname(path), "cave.bin"), "rb").read(); cut = 12 + struct.unpack(">I", whole[8:12])[0]; raw = lzma.decompress(whole[12:cut]); n = 4 + struct.unpack(">I", raw[:4])[0]; about = json.loads(raw[4:n]); about["films"][-1][0] = "another"
    head = json.dumps(about).encode(); less = lzma.compress(struct.pack(">I", len(head)) + head + raw[n:], preset=0); less = b"LEGCAVE3" + struct.pack(">I", len(less)) + less + whole[cut:]
    for why, data in (("the old one", b"LEGCAVE1" + zlib.compress(b"\0\0\0\2{}")), ("the last one", b"LEGCAVE2" + whole[12:cut]), ("a newer one", b"LEGCAVE4" + whole[8:]), ("a part of it", whole[:cut // 2]), ("nothing", b""), ("no file", None), ("a piece is missing", less)):
        at = tempfile.mkdtemp(dir=top); data is None or open(at + "/cave.bin", "wb").write(data)
        t = Tube({"drawing": at}, w=120, h=32, can=True); want(why + ": the plain page", t.see("answers in 14 ms", "what went from here to there")); t.pump(.6); want(why + ": and it works", (t.p.poll(), t.send("enter") or t.see("SD card"), t.odd), (None, True, [])); t.send("q"); want(why + ": clean", t.end(), (0, True)); t.close()
    at = tempfile.mkdtemp(dir=top); open(at + "/cave.bin", "wb").write(whole[:cut + (len(whole) - cut) // 2]); t = Tube({"drawing": at}, w=120, h=32, can=True); t.see("answers in"); t.pump(1.5); want("only his habits are broken: he still sits there", (len(t.pics) > 500, t.odd), (True, [])); t.send("q"); want("and it ends clean", t.end(), (0, True)); t.close()


def charging():
    """The word about a battery for whoever draws it, and that a window with files in it hears of a change at once, though it asks for the devices only every 15 seconds there."""
    want("what the PC says, as one word", [T.power("go", d) for d in ({"charging": True}, {"charging": False}, {"charging": None}, {"battery": 71}, None)], ["charging", "resting", "unknown", "unknown", "unknown"])
    want("the PC has no battery", T.power("box", {"battery": None}), "")
    t = Tube({"fed": [[7]]}, ["go"], w=130, h=32); want("the files", t.see("battery 71 %", "Documents")); begun = time.monotonic(); want("it's charged now: the window has asked at once", t.see("battery 72 %", seconds=9.5)); t.send("q"); t.end(); t.close()
    for wide in (120, 80):                      # only the app is linked over there: no files of the Thor's, but its battery
        t = Tube({"state": {"thor": "unlinked"}}, w=wide, h=32); want(f"the Thor without Termux, {wide} wide: its number stands there all the same", t.see("battery 12 %", "unlinked") and (t.pump(.4) or t.odd), []); t.send("q"); t.end(); t.close()
    t = Tube({"state": {"thor": "unlinked"}}, ["go"], w=130, h=32); want("and beside its name above the files", t.see("3 Thor ○ battery 12 %")); t.send("q"); t.end(); t.close()
    t = Tube({}, ["go"], w=130, h=32); want("an older mother box says nothing about it, and nothing breaks", t.see("battery 71 %", "Documents")); t.pump(.6); want("no trouble", (t.p.poll(), t.odd), (None, [])); t.send("q"); t.end(); t.close()


def tale():
    """What he does, with a clock of our own: what is copied never waits for him, and he never runs ahead of it."""
    cave = T.Cave(); cave.more()
    def play(jobs, seconds, change=lambda t, jobs: None, begin="", sleepy=lambda: False):
        teller = T.Tale(cave, lambda: jobs, lambda j: j["part"], sleepy); teller.now(1000.); now, seen = 1000., []
        for step in range(int(seconds * 30)):
            now += 1 / 30; change(now - 1000, jobs); name, k, fire = teller.now(now); base = name.rstrip("0123456789")
            want("a moment that exists", k < len(cave.films[name].ticks))
            if base == "burn": want("the fire never runs ahead", int(name[4:]) <= T.LEVELS * max([j["part"] for j in jobs.values()] + [0]))
            if "read." in name: continue        # he looks up from his book: that belongs to shutting it
            if not seen or seen[-1][0] != (name if base != "burn" else base): seen.append((name if base != "burn" else base, round(now - 1000, 1), fire))
        return seen, teller
    job = lambda **more: {"id": "a", "from": "go:/x", "to": "box:/", "state": "going", "size": 10, "part": 0., **more}
    names = lambda seen: [re.sub(r"(shut|nod|broke)\d", r"\1", s[0]) for s in seen]
    def grow(long_, end="done"):
        def change(t, jobs):
            j = jobs["a"]
            if j["state"] == "going": j["part"] = min(1, t / long_) if end == "done" else min(.5, t / long_)
            if t >= long_: j["state"] = end
        return change
    whole = ["shut", "lays", "call", "away", "letter", "burn", "done", "read"]
    seen, _ = play({"a": job()}, 45, grow(2)); want("a small one: all of it, once", (names(seen), {s[2] for s in seen[4:7]}), (whole, {1}))
    seen, _ = play({"a": job()}, 330, grow(300)); want("a long one: the letter burns all the time", (names(seen), 290 < seen[6][1] < 306), (whole, True))
    seen, _ = play({"a": job()}, 60, grow(25, "failed")); want("it breaks off", names(seen), whole[:6] + ["broke", "read"])
    seen, _ = play({"a": job()}, 60, grow(5, "stopped")); want("stopped before the letter is there", names(seen), whole[:5] + ["broke", "read"])
    seen, _ = play({"a": job(state="waiting")}, 20); want("its device is off: he goes on reading", names(seen), ["read"])
    seen, _ = play({"a": job(part=.6)}, 6); want("opened in the middle: he has been at it", names(seen), ["burn"])
    two = {"a": job(), "b": {**job(), "id": "b"}, "c": {**job(), "id": "c", "from": "thor:/y"}}
    def all_(t, jobs):
        for j in jobs.values(): j["part"] = min(1, t / 3); j["state"] = "done" if t > 3 else "going"
    seen, _ = play(two, 80, all_); want("one letter for each device", (names(seen), [s[2] for s in seen if s[0] == "done"]), (whole[:-1] + whole, [1, 2]))
    seen, _ = play({}, 30, sleepy=lambda: True); want("nobody there: he sleeps", names(seen), ["nod"])
    awake = []; seen, _ = play({}, 60, lambda t, jobs: awake.append(1) if t > 30 else None, sleepy=lambda: not awake); want("and wakes up", names(seen), ["nod", "wake", "read"])
    def nods(at, sent):                         # he reads, then nods off. at: how far he is with that when somebody touches something, or sends something. How long he takes over the rest of it
        jobs, now, begun, asleep = {}, 1000., None, True; teller = T.Tale(cave, lambda: jobs, lambda j: .5, lambda: now > 1002 and asleep); teller.now(now)
        while now < 1060:
            now += 1 / 30; teller.now(now)
            if teller.name.startswith("nod"):
                begun = begun or (teller.name, now); long_ = cave.films[teller.name].long / T.RATE
                if now - begun[1] >= at * long_ and not (jobs or not asleep): when, left = now, long_ * (1 - at); jobs.update({"a": job(part=.5)} if sent else {}); asleep = sent
            elif begun: return teller.name, now - when < left / 3 + .3
        return teller.name, None
    for at in (.02, .5, .9):
        want(f"touched when he has nodded off {at:.0%}: he wakes, soon", nods(at, False), ("wake", True)); want(f"something sent when he has nodded off {at:.0%}: he wakes for it, soon", nods(at, True), ("wake", True))


def habits():
    """What he does when nobody asks for anything: as often as in the app. And whatever is sent calls him away from it at once."""
    cave, pace = T.Cave(), T.Cave().pace; long_ = cave.films["read"].long / T.RATE; want("he falls asleep after as long as in the app", T.CALM, pace["SLEEP"])
    def live(seconds, at=None, poke=None, fps=24, seed=1):          # what he did, and when it began. at: something is sent
        random.seed(seed); jobs, now, seen = {}, 1000., []; teller = T.Tale(cave, lambda: jobs, lambda j: .5, lambda: False); teller.now(now)
        for step in range(int(seconds * fps)):
            now += 1 / fps
            if at and now - 1000 > at: jobs["a"] = {"id": "a", "from": "go:/x", "to": "box:/", "state": "going", "size": 10}
            if poke and now - 1000 > poke: teller.poke, poke = now, None
            name, k, _ = teller.now(now); f = cave.films[name]; bad = not 0 <= k < len(f.ticks)
            if bad: want("a moment that exists", (name, k), None)
            if not seen or seen[-1][0] != name and not (name[:4] == "burn" == seen[-1][0][:4]): seen.append((name, now - 1000))
        return seen
    want("before the second half is there he only reads", [n for n, _ in live(600)], ["read"]); cave.more(); some = {n for n, f in cave.films.items() if f.ways and "." not in n}; mine = [n for n in some if not re.match("read|rises|tend|walks|lost", n)]
    want("every way back is there", [w for n in some for w in cave.films[n].ways if w[1] and w[1] not in cave.films or w[2] not in cave.films], []); want("he has four of them", sorted(mine), ["eats", "itch", "page", "shoulder"])
    for fps in 24, 9:
        did = live(7200, fps=fps); own = [(n, t, did[i + 1][1]) for i, (n, t) in enumerate(did[:-1]) if n in mine or n == "rises"]; small = [n for n, _, _ in own if n in mine]
        want(f"each has its turn, none twice in a row ({fps})", (set(small), any(a == b for a, b in zip(small, small[1:]))), (set(mine), False))
        want(f"and in between he reads ({fps})", all(b[1] - a[2] > pace["APART"] - 1 for a, b in zip(own, own[1:])))
        want(f"the first one comes soon ({fps})", [t for n, t, _ in own if n in mine][0] <= pace["SOON"][1] + (long_ if "rises" in some else 1)); gaps = [b - a for a, b in zip([t for n, t, _ in own if n in mine], [t for n, t, _ in own if n in mine][1:])]
        want(f"not too often, not too seldom ({fps})", (min(gaps) >= pace["HABITS"][0], sum(gaps) / len(gaps) < pace["HABITS"][1] + 200), (True, True))
        ups = [t for n, t, _ in own if n == "rises"]; want(f"now and then he gets up ({fps})", not ups or pace["FIRST"][0] <= ups[0] <= pace["FIRST"][1] + pace["APART"] + 2 * long_ and all(b - a >= pace["LATER"][0] for a, b in zip(ups, ups[1:])))
        late, last = {}, 0
        for seed in range(150):
            at = random.Random(seed).uniform(20, 600); seen = live(at + 5, at=at, fps=fps, seed=seed); was = [n for n, t in seen if t <= at][-1]; then = [(n, t) for n, t in seen if t > at]
            late.setdefault(was.split(".")[0].rstrip("0123456789"), []).append(then[0][1] - at); names = [n.split(".")[0] for n, _ in then]; want("he goes for the letter", "call" in names or "lays" in names, True)
        slow = {n: round(max(v), 2) for n, v in late.items() if max(v) > (.75 if n in ("read", "rises") else .5) + 1 / fps}; want(f"called: he turns to it at once ({fps})", slow, {}); want("tried from his book and from his habits", {"read", *mine} <= set(late))
    seen = [n for n, _ in live(40, poke=10)]; want("touched: he looks up, and has lost his place", [re.sub(r"\d", "", n) for n in seen], ["read", "lost", "read"])
    for n in mine:                              # touched in the middle of something: he stops, looks up, and never shuts his book for it
        for seed in range(12):
            did = live(400, seed=seed); at = next((t for m, t in did if m == n), None)
            if at: seen = [m for m, t in live(at + 40, poke=at + 2 + seed, seed=seed) if t > at + 2]; want(f"touched while he's at it: {n}", any(m.startswith("lost") for m in seen) and not any(m.startswith(("shut", "lays", "call")) for m in seen) or "eats" == n and seen[:1] == ["read"], True); break


def staff():
    """The staff never is in a place without having got there before our eyes: where one piece goes over into the next, it stands as it stood."""
    cave = T.Cave(); cave.more(); X, Y = range(26, 66), range(46, 200)
    def looks(n, k): ink = cave.inks[cave.films[n].family * 3]; f = cave.frame(n, k); return [ink[f[y * cave.w + x]] for y in Y for x in X]
    def jump(a, ka, b, kb): return sum(max(abs((p >> s & 255) - (q >> s & 255)) for s in (0, 8, 16)) > 40 for p, q in zip(looks(a, ka), looks(b, kb)))
    out = {}
    for n, f in cave.films.items():
        after = f.then or {"shut": "lays", "lays": "call", "call": "away"}.get(n.rstrip("0123456789"))
        if f.round < 0 and after: g = cave.films[after]; out[n + " > " + after] = jump(n, len(f.ticks) - 1, after, max(0, bisect.bisect_right(g.ticks, f.skip) - 1))
        for k, way, then in f.ways:
            if not way: out[f"{n} {k} > {then}"] = jump(n, k, then, 0)          # where there's a way in between, it begins with this very moment
    want("the staff never hops", {n: v for n, v in out.items() if v > 1200}, {}); return out          # the light of the candles alone is 950 at most, a staff that is simply there 1550 and more


def screens_():
    """S on the first page: another device's screen, by a legion.py of its own that lives on when the window here is closed."""
    at = os.path.join(top, "legion.py"); done = os.path.join(top, "seen.txt")
    with open(at, "w") as f:
        f.write("import sys, time\nassert sys.argv[1] == 'sight'\nprint('One moment.', flush=True)\n"
                "if sys.argv[2] == 'thor':\n    print('Your Thor is off or out of reach.', flush=True); import os; time.sleep(float(os.environ['ENDS'])); sys.exit(1)\ntime.sleep(1.2); print(\"It's open. Größe.\", flush=True); time.sleep(1); print('later', flush=True); time.sleep(1.4)\nopen(" + repr(done) + ", 'w').write('whole'); sys.exit(1)\n")
    heard = []
    a = T.App(types.SimpleNamespace(me="box", line=None), types.SimpleNamespace(wake=lambda: None), T.Screen(120, 32)); a.program = lambda: at; a.say = lambda words, ink=0, seconds=0: heard.append((words, ink == T.RED))
    def until(what, seconds=8):
        end = time.monotonic() + seconds
        while time.monotonic() < end and not what():
            while not a.done.empty(): then, got = a.done.get(); then(*got)
            time.sleep(.02)
        return what()
    a.pick = T.ORDER.index("go"); a.keys_home("s"); want("S: it says at once that something happens", heard, [("The Legion Go's screen opens …", False)])
    want("and what comes of it", (until(lambda: ("It's open. Größe.", False) in heard), heard[1:]), (True, [("One moment.", False), ("It's open. Größe.", False)]))
    want("it runs by itself, to its end", until(lambda: os.path.exists(done)), True); until(lambda: False, .6); want("ended badly long after it was open: what it said last doesn't turn red", [w for w, bad in heard if bad], []); del heard[:]
    for ends in ("0", ".3"):                    # it says why, and is gone at once or a moment later
        os.environ["ENDS"] = ends; a.pick = T.ORDER.index("thor"); a.keys_home("s"); want(f"it doesn't open: why, in red ({ends})", (until(lambda: any(bad for _, bad in heard), 4), heard[-1][0]), (True, "Your Thor is off or out of reach.")); del heard[:]
    a.pick = T.ORDER.index("box"); a.keys_home("s"); want("this one's own", heard, [("That's the one you're sitting at.", False)]); del heard[:]
    a.pick = 3; a.keys_home("s"); want("not a device: nothing", heard, []); a.pick = 0; os.unlink(at); a.keys_home("s"); want("it can't be started", (until(lambda: any(bad for _, bad in heard)), heard[-1]), (True, ("It didn't open. Try it once more.", True)))
    t = Tube(w=120, h=32); t.see("answers in"); want("the key stands in the last line", t.see("S  see its screen")); t.send("s"); t.pump(.5); t.send("q"); want("and nothing breaks where there is no such command", t.end(), (0, True)); t.close()


def alone():
    """There is only one Naberius: while he's on another device the chair is empty and the book lies open on it, and N calls him."""
    he = os.path.join(top, "he.txt"); said = lambda: open(he).read().split() if os.path.exists(he) else []
    if os.path.exists(he): os.unlink(he)
    t = Tube({"he": [[4, "thor"], [11, ""]]}, w=120, h=32); t.see("answers in"); want("opened: he's called here", said(), ["here"]); want("he's here, and nothing is said about it", "Naberius is" in t.text(), False)
    want("called on the Thor", t.see("Naberius is on the Thor. N calls him here.", "N  call him", seconds=12)); t.pump(1.6); empty = [r[:58] for r in t.grid[1:-2]]; t.send("n"); want("one key calls him", t.see("Q  quit") and not t.pump(.6) and "Naberius is" not in t.text()); t.pump(1.6)
    chair = [r[:58] for r in t.grid[1:-2]]; want("and he's to be seen", sum(a[c][:3] != b[c][:3] for a, b in zip(empty, chair) for c in range(58)) > 200); want("the others heard it", said(), ["here", "here"])
    t.pump(4); want("nobody has him any more: this window still does", (said()[-1], "Naberius is" in t.text()), ("here", False)); t.send("q"); want("clean", t.end(), (0, True)); want("closed: the others may have him", said()[-1], "gone"); t.close()
    t = Tube({"he": [[3, "go"], [8, "dead"]]}, w=120, h=32); want("he's on the Go", t.see("Naberius is on the Legion Go.", seconds=12)); n = len(said()); want("the mother box is gone: he's here", (lambda: (t.pump(7), "Naberius is" in t.text())[1])(), False); t.send("q"); t.end(); t.close(); want("and nothing was let go that isn't here", said()[n:].count("gone"), 0)
    t = Tube({"he": [[3, "thor"]]}, w=80, h=24); want("a small window says it as well", t.see("Naberius is on the Thor. N calls him here.", seconds=12)); t.click("call him"); t.pump(.6); want("a click calls him, too", "Naberius is" in t.text(), False); t.send("q"); t.end(); t.close()
    t = Tube({"he": [[3, "thor"]], "size": 60e6, "speed": 30e6}, ["go:/Downloads"], 120, 32); t.see("Clip 12-24"); t.pump(3.5); n = len(said()); t.send("down", "down", "down", "c"); t.see("MB/s"); t.pump(.5); want("a letter to burn calls him", said()[n:], ["here"]); t.send("q"); t.end(); t.close()
    t = Tube(w=120, h=32); t.see("answers in"); t.pump(2); want("an older mother box: he's here", "Naberius is" in t.text(), False); t.send("n"); t.pump(.3); t.send("q"); want("and nothing goes wrong", t.end(), (0, True)); t.close()
    a = T.App(types.SimpleNamespace(me="box", line=None, he=lambda here, patience=8: {"he": "box"}), types.SimpleNamespace(wake=lambda: None), T.Screen(120, 32)); a.has_cave(T.Cave(), None)
    want("he sits there", a.has_throne()); a.whereabouts({"he": "thor"}); want("he's away: never him in a chair that should be empty", (a.absent, a.has_throne()), ("thor", False)); a.whereabouts({"he": ""}); want("back", (a.absent, a.has_throne()), ("", True))
    a.me = "go"; a.whereabouts({"he": "go"}); want("in the window on the Go: he's on the desktop", a.absent, "desktop"); a.whereabouts({"he": "go", "in": "window"}); want("or in here", (a.absent, a.mine), ("", True)); a.whereabouts({}); want("a mother box that knows nothing of it", a.absent, "")


def burning():
    """The name is the bar. And when the mother box goes away."""
    t = Tube({"size": 100e6, "speed": 25e6}, ["go:/Downloads"], 120, 32); t.see("Clip 12-24"); want("what the other side doesn't have says itself", t.see("13 here that the Mother Box doesn't have. M marks them")); t.send("down", "down", "down", "c")
    found = set(); end = time.monotonic() + 6
    while time.monotonic() < end and "is on the Mother Box now" not in t.text(): t.pump(.05); found |= {m for m in re.findall(r"► (Clip[^│]*?)·+[^│]*\d+ %", t.text())}
    want("the name is written over there, letter by letter", len(found) > 5, True); want("then it lies there", t.see("=► Clip 12-24 boss.mp4")); t.send("q"); t.end(); t.close()
    t = Tube({"gone": 3, "back": 8}, ["go:/Downloads"], 110, 30); t.see("patch notes"); t.pump(2); want("the mother box is gone: said at once, over the lists", t.see("Legion isn't running on this PC", "What you see is from before", seconds=5)); want("no device is on any more", "●" not in t.text().split("\n")[0])
    want("and it's back by itself", t.see("What you see is from before", gone=True, seconds=9) and t.see("patch notes")); t.send("q"); want("clean", t.end(), (0, True)); t.close()


def terminals():
    t = Tube(args=["go:/Downloads"], env={"TERM": "xterm-256color", "COLORTERM": ""}); t.see("patch notes"); want("256 colours", (t.odd, b"38;5;" in t.raw, b"38;2;" in t.raw), ([], True, False)); t.send("q"); t.end(); t.close()
    t = Tube(args=["go:/Downloads"], env={"NO_COLOR": "1"}); want("without colours one still sees where one is", t.see("patch notes") and b"38;" not in t.raw and [r[5][3] & 2 for r in t.grid[2:7]] == [0, 2, 0, 0, 0]); t.send("q"); t.end(); t.close()
    t = Tube(args=["go:/Odd"], env={"LANG": "C", "LC_ALL": "C", "PYTHONIOENCODING": "ascii", "PYTHONUTF8": "0"}); want("a terminal that knows only plain letters", t.see("Gro?e.txt", "x.txt", "> =")); want("gets only those", bytes(t.raw).isascii()); t.send("q"); want("clean", t.end(), (0, True)); t.close()


def rests():
    """Nothing to do, nothing drawn."""
    t = Tube(args=["go:/Downloads"], w=120, h=36); t.see("patch notes"); t.pump(2.5)
    used = lambda: sum(int(v) for v in open(f"/proc/{t.p.pid}/stat").read().rpartition(")")[2].split()[11:13]) / os.sysconf("SC_CLK_TCK")
    before, wrote = used(), len(t.raw); t.pump(3); want("it rests", (used() - before < .1, len(t.raw) - wrote < 200), (True, True)); t.send("q"); t.end(); t.close()


def real():
    """The whole way: this window, the PC's service, and two devices behind it."""
    at = top + "/three"; os.makedirs(at)
    three_ = subprocess.Popen([sys.executable, "-B", os.path.realpath(__file__), "--three", at], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env={"PATH": os.environ["PATH"], "HOME": top, "XDG_STATE_HOME": top + "/x", "NABERIUS_LEGION_ALONE": "1", "NABERIUS_TAILSCALE": "/nowhere"})
    def do(words): three_.stdin.write(words + "\n"); three_.stdin.flush(); return three_.stdout.readline()
    def run(*args, here="box", **env):
        r = subprocess.run([sys.executable, "-B", path, *args], stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=f"{at}/{here}/home/Pictures", env={"PATH": os.environ["PATH"], "HOME": top, "LANG": "C.UTF-8", **ZONE, "NABERIUS_LEGION": f"{at}/{here}/state", "NABERIUS_LEGION_ALONE": "1", **env})
        return r.returncode, r.stdout + r.stderr
    try:
        want("three services", three_.stdout.readline(), "ready\n")
        code, out = run("look", "go"); want("real: legion look go", (code, "Downloads/" in out, "secret" in out, at in out), (0, True, False, False))
        code, out = run("look", "go:/Pictures"); want("real: odd names", (code, "\x1b" in out, "evening.png" in out), (0, False, True))
        want("real: what is hidden isn't there", run("look", "go:/.secret")[0], 1)
        code, out = run("copy", "go:/Downloads/from the go.bin", "."); want("real: legion copy to here", (code, "from the go.bin is in Mother Box ► Pictures now." in out), (0, True))
        same = lambda a, b: open(f"{at}/{a}", "rb").read() == open(f"{at}/{b}", "rb").read()
        want("real: whole", same("go/home/Downloads/from the go.bin", "box/home/Pictures/from the go.bin"))
        code, out = run("find", "documents from the last hour on the go"); want("real: found by kind, time and device, without a name", (code, "go:/Downloads/words of the go.txt" in out, ".bin" in out, "box:" in out), (0, True, False, False))
        code, out = run("find", "over 200 mb"); want("real: and by size", (code, [l.rpartition("  ")[2] for l in out.strip().split("\n")]), (0, ["thor:/big film.mkv"]))
        code, out = run("copy", "Downloads/nothing.txt", "go"); want("real: what isn't there", (code, out.count("\n")), (1, 1))
        t = Tube(args=["go:/Downloads"], w=110, h=34, real=f"{at}/box/state"); want("real: the window", t.see("from the go.bin", "Legion Go ► Downloads")); want("and how long the echo took", t.send("esc") or t.see("answers in")); t.send("esc"); t.see("from the go.bin")
        t.send("/", "words", "esc", "/", "words of", "enter"); t.see("1 hit"); t.pump(.2); t.send("enter"); want("real: a text from the Go", t.see("Written on the go, naïve and Größe.")); t.send("esc", "esc", "tab", "3"); want("real: the Thor on the other side", t.see("big film.mkv")); t.send("/", "from", "enter"); want("real: the search", t.see("1 hit", "from the thor.bin")); t.send("esc", "home", "enter"); t.see("Thor ► Downloads"); t.send("c")
        want("real: a copy between the two others", t.see("is on the Legion Go now. The original is still on the Thor.", seconds=15)); want("real: whole, too", same("thor/home/Downloads/from the thor.bin", "go/home/Downloads/from the thor.bin")); want("and it shows up over there", t.see("from the thor.bin"))
        t.send("back"); t.see("big film.mkv"); t.send("end", "c"); want("real: a big one", t.see("MB/s")); t.send("j"); t.pump(.2); t.send("x"); want("real: stopped", t.see("Stopped.")); t.pump(.5); want("nothing half left", [n for _, _, names in os.walk(f"{at}/go/home") for n in names if "big film" in n], [])
        t.send("4"); want("real: the list", t.see("from the thor.bin", "Thor ► Legion Go", "in the terminal")); t.click("from the go.bin", 2); t.see("Show it on the"); t.send("enter"); want("real: where it is now", t.see("Mother Box ► Pictures", "from the go.bin"))
        t.click(" LEGION "); want("real: this window has him", t.see("4  Passed through") and "Naberius is" not in t.text()); o = Tube(w=120, h=32, real=f"{at}/go/state"); want("real: a window opens on the Go: he goes there", t.see("Naberius is on the Legion Go. N calls him here.") and "Naberius is" not in o.text())
        t.send("n"); want("real: called back", o.see("Naberius is on the mother box. N calls him here.") and t.see("Naberius is", gone=True)); o.send("n"); want("real: and there again", t.see("Naberius is on the Legion Go.")); o.send("q"); o.end(); o.close(); t.pump(1.5); want("real: that window closes, he isn't there any more", "Naberius is" in t.text(), False); t.send("4")
        code, out = run("copy", "pc:/Downloads/from the box.bin", ".", here="go"); want("real: on the Go: fetching from the PC", (code, "from the box.bin is in Legion Go ► Pictures now." in out, same("box/home/Downloads/from the box.bin", "go/home/Pictures/from the box.bin")), (0, True, True))
        want("real: once more, and it says what that one is called now", run("copy", "pc:/Downloads/from the box.bin", ".", here="go"), (0, "from the box.bin is in Legion Go ► Pictures now, as from the box (2).bin.\n"))
        code, out = run("find", "from the b*.bin", here="go"); want("real: found with a star", (code, "go:/Pictures/from the box (2).bin" in out, "the go.bin" in out), (0, True, False))
        want("real: a size nobody has", run("find", "over 99999999999999999999 TB", here="go")[1].count("number"), 0)
        g = Tube(args=["thor"], w=120, h=32, real=f"{at}/go/state"); want("real: on the Go: the window", g.see("big film.mkv")); g.click(" LEGION "); want("real: on the Go: he knows where he is", any(re.search(r"1  Legion Go(?s:.{0,400})you are here(?s:.*)2  Mother Box", g.text()) or g.pump(.1) for _ in range(100))); want("real: on the Go: nothing odd", g.odd, []); g.send("q"); want("real: on the Go: clean", g.end(), (0, True)); g.close()
        do("off thor"); t.send("3"); t.pump(.2); t.send("r"); want("real: the Thor goes off", t.see("Your Thor", "R tries again", seconds=12)); do("on thor"); want("real: and comes back by itself", t.see("big film.mkv", seconds=25))
        do("shut go"); t.send("1"); t.pump(.3); t.send("r"); want("real: the Go is closed to looking", t.see("closed to looking", seconds=10))
        do("off box"); t.send("2", "3"); t.send("r"); want("real: Legion stops on this PC", t.see("Legion isn't running on this PC", seconds=12)); do("on box"); want("real: and it's noticed by itself", t.see("3 Thor ●", seconds=30)); t.send("3"); want("real: and is there again", t.see("big film.mkv", seconds=30))
        want("real: nothing odd", t.odd, []); t.send("q"); want("real: clean", t.end(), (0, True)); t.close()
        want("real: legion log", (lambda r: (r[0], "from the go.bin, copied from your Go to the mother box" in r[1]))(run("log")), (0, True))
    finally:
        three_.kill(); three_.wait()


import concurrent.futures
only = sys.argv[1:]
parts = [real, at_home, ends, sizes, files, finds, odd_names, many, states, copies, looks, book, mouse_, commands, throne, alone, screens_, other_versions, charging, tale, habits, staff, fluid, burning, terminals, rests]
def one(part):
    try: part()
    except Exception as e:
        import traceback
        want(part.__name__, traceback.format_exc()[-900:], "no mistake")
with concurrent.futures.ThreadPoolExecutor(4) as pool: list(pool.map(one, [p for p in parts if not only or p.__name__ in only]))
shutil.rmtree(top, ignore_errors=True)
print(f"Legion in the terminal: {tried} checks, {bad} wrong.") if bad or only else None
sys.exit(bool(bad))
