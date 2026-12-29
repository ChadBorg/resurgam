"""Tries Legion in the terminal in a real pty, with a pretend Legion behind it: keys, mouse, sizes, colours, odd names, broken pictures, and a terminal that is left clean however it ends."""
import contextlib, ctypes, fcntl, io, itertools, json, math, os, pty, random, re, select, shutil, signal, struct, subprocess, sys, tempfile, termios, threading, time, types, unicodedata, zlib
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../legion/look.py")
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
            self.book.append({"n": n + 1, "id": f"b{n}", "time": NOW - (60 - n) * 9000, "name": name, "kind": self.kind(name), "size": 3700000 * (n + 1), "files": 1, "from": a, "from_at": f"{a}:/Downloads/{name}", "to": b, "to_at": "thor:/Movies/gone.mp4" if n % 7 == 3 else "go:/Downloads/patch notes.txt",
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
        state = self.state[head]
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
        plain = "".join(c if c.isprintable() else " " for c in name)
        return {"name": name, "kind": self.kind(name), "size": len(f["data"]) if "data" in f else f["size"], "time": f["time"], **({"show": plain} if plain != name else {})}

    def devices(self):
        if self.plan.get("away"):
            raise Away()
        words = {"on": "", "off": "Your Thor is off or out of reach."}
        return [{"head": h, "name": T.CALLED[h], "your": "", "state": s, "words": words.get(s, ""), "free": 88e9, "battery": {"go": 71, "thor": 12}.get(h), "seen": NOW - 4000} for h, s in self.state.items() if s != "none"]

    def echo(self, head):
        time.sleep(.03); return 14.2

    def list(self, at, first=0, most=500, sort="name", down=False):
        self.wait()
        here = self.at(at)
        items = [self.item(n, f) for n, f in here.items()]
        key = {"name": lambda i: i["name"].casefold(), "time": lambda i: i["time"], "size": lambda i: i.get("size", 0), "kind": lambda i: i["kind"]}[sort]
        items.sort(key=key, reverse=down); items.sort(key=lambda i: i["kind"] != "folder")
        disks = [{"name": "SD card", "at": "go:/+SDCARD", "kind": "disk", "size": 512e9, "free": 1e11}] if at == "go:/" else []
        quick = [{"name": n, "at": T.join(at, n), "kind": "folder"} for n in ("Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music") if n in here] if at[-2:] == ":/" else []
        if at == "box:/" and self.plan.get("cloud"):
            quick[3] = {"name": "Pictures", "at": "box:/OneDrive/Pictures", "kind": "folder"}
        return {"at": at, "name": at.rpartition("/")[2], "quick": quick, "free": 88e9, "total": len(items), "first": first, "odd": 0, "items": items[first:first + most], "disks": disks}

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
                j = {"id": f"j{self.now}", "name": name, "kind": f["kind"], "from": at, "to": to, "at": "", "size": f.get("size", 5000), "done": 0, "files": 1, "here": 0, "speed": self.speed, "state": "going", "problem": "", "words": "", "by": by, "made": time.time(), "ended": None, "turn": self.now}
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

    def copies(self, after=0, of="", hold=False):
        end = time.time() + (5 if hold else 0)
        while True:
            self.tick()
            with self.lock:
                new, now = [dict(j) for j in self.jobs.values() if j["turn"] > after], self.now
            if new or time.time() >= end:
                time.sleep(.1)
                return {"of": "w1", "now": now, "copies": new}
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


# ---- a small terminal, that takes it exactly: what it doesn't know is a mistake
class Tube:
    def __init__(self, plan=None, args=(), w=80, h=24, env=None, pipe=False):
        self.w, self.h = w, h
        self.master, slave = pty.openpty()
        self.resize(w, h, False)
        self.before = termios.tcgetattr(slave)
        self.slave = slave
        full = {"PATH": os.environ["PATH"], "HOME": top, "TMPDIR": top, "TERM": "xterm-256color", "COLORTERM": "truecolor", "LANG": "C.UTF-8", **(env or {})}
        self.p = subprocess.Popen([sys.executable, "-B", os.path.realpath(__file__), "--pretend", json.dumps(plan or {}), *args], stdin=slave, stdout=slave, stderr=slave, env=full, start_new_session=True, cwd=top,
                                  preexec_fn=lambda: fcntl.ioctl(0, termios.TIOCSCTTY, 0))
        self.main, self.alt, self.modes, self.odd, self.raw, self.rest = self.blank(), self.blank(), set(), [], bytearray(), ""
        self.x = self.y = 0; self.style = (None, None, 0); self.title = ""; self.last = time.monotonic()
        import codecs
        self.text_ = codecs.getincrementaldecoder("utf-8")("replace")

    def blank(self):
        return [[(" ", None, None, 0)] * self.w for _ in range(self.h)]

    @property
    def grid(self):
        return self.alt if 1049 in self.modes else self.main

    def resize(self, w, h, tell=True):
        fcntl.ioctl(self.master, termios.TIOCSWINSZ, struct.pack("HHHH", h, w, 0, 0))
        self.w, self.h = w, h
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
                if not m:
                    if len(s) - n < 80 and re.fullmatch(r"\x1b(\[[?\d;]*|\][^\x07]*)?", s[n:]):
                        self.rest = s[n:]
                        return
                    self.odd.append(s[n:n + 12]); n += 1
                    continue
                n = m.end()
                if m[4]:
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
                        self.odd.append("over the edge"); self.x = self.w - w
                    else:
                        self.x = 0; self.y = min(self.h - 1, self.y + 1)
                self.grid[self.y][self.x] = (c, *self.style)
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
                    self.alt = self.blank()
        elif end == "H":
            self.y, self.x = min(self.h, (n or [1])[0] or 1) - 1, min(self.w, (n + [1, 1])[1] or 1) - 1
        elif end == "J" and n == [2]:
            self.grid[:] = self.blank()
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

    def pump(self, seconds=0.):
        end = time.monotonic() + seconds
        while True:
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
        return False

    def text(self):
        return "\n".join("".join(c[0] for c in r).rstrip() for r in self.grid)

    def send(self, *keys):
        for k in keys:
            os.write(self.master, KEYS.get(k, k).encode())
            self.pump(.03)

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
