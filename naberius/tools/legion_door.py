"""The Go's door to the other devices: "Mother Box" and "Thor" beside the folders in the file manager.

Dolphin and KDE's other programs load a small piece of ours (legion/door/legion.cpp) for places like legion:/box/Pictures.
It asks here, over a socket in the owner's own folder, one line of JSON at a time. There is no port, no password and no
address to be found: who asks is known from the socket itself. Only file managers and viewers get in, and nothing a Claude
has started. Part of the service "legion.py run", on the Go only.
"""
import contextlib
import json
import os
import re
import secrets
import socket
import stat
import struct
import threading
import time
import urllib.parse
import xml.etree.ElementTree as ET

NAMES = {"box": ("Mother Box", "legion-box"), "thor": ("Thor", "legion-thor"), "passed": ("Passed through Legion", "legion-letter")}          # their own signs, data/icons
KEPT_OUT = re.compile(r"(?i)(kio-?client|kde-?open|python|perl|ruby|node|bash|sh|claude|naberius)[\d.]*$")       # what somebody would use who isn't looking at a window
PLUGIN = ("/usr/lib64/qt6/plugins/kf6/kio/legion.so", "/usr/lib/qt6/plugins/kf6/kio/legion.so")


def door_at():
    return os.path.join(os.environ.get("XDG_RUNTIME_DIR") or f"/run/user/{os.getuid()}", "naberius", "legion", "door")


class Stop(Exception):
    """Whoever asked is gone."""


class Batch:
    """What is copied one after the other in one go is one entry in the Ledger, however many files it is."""
    GAP, REST = 8, .7                           # seconds: until something new is something else, and until "done" is said

    def __init__(self, door):
        self.door, self.lock, self.id, self.key, self.last, self.busy, self.timer, self.stopped = door, threading.RLock(), "", None, -1e9, 0, None, False

    def begin(self, key, source, folder, name, size):
        """One more file. key: which way, between whom. Gives a number for it."""
        look = self.door.look
        with self.lock:
            if self.timer:
                self.timer.cancel()
            if not self.id or self.key != key or self.stopped or not self.busy and time.monotonic() - self.last > self.GAP:
                self.id, self.key = secrets.token_hex(8), key
                self.here = self.left = self.sure = self.size = 0
                self.names, self.froms, self.tos, self.part, self.why, self.at, self.told, self.stopped, self.cut = [], [], [], {}, "", "", 0, False, False
                try:
                    look.ask("POST", "/look/copy", {"from": [source or f"{key[1]}:"], "to": folder or f"{key[2]}:", "name": name, "by": "files", "own": True, "id": self.id})
                except BaseException:           # the PC doesn't know this one: the next file asks anew
                    self.id = ""
                    raise
            n = secrets.token_hex(8)
            self.busy += 1; self.part[n] = 0; self.size += size
            self.names = (self.names + [name])[:200]
            for all_, at in ((self.froms, source.rpartition("/")[0]), (self.tos, folder)):
                if at not in all_:
                    all_.append(at)
            return self.id, n

    def step(self, n, done):
        """How far it is. False: the owner stopped it somewhere else."""
        with self.lock:
            self.part[n] = done
            if time.monotonic() - self.told > .5:
                self.tell("going")
            return not self.stopped

    def end(self, n, size, at="", why="", cut=False):
        """This one is there, or why not."""
        with self.lock:
            self.part.pop(n, None); self.busy -= 1; self.last = time.monotonic()
            if why or cut:
                self.left += 1; self.why, self.cut = why or self.why, self.cut or cut
                self.size -= size
            else:
                self.here += 1; self.sure += size; self.at = at or self.at
            if not self.busy:
                self.timer = threading.Timer(self.REST, self.settle); self.timer.daemon = True; self.timer.start()

    def settle(self):
        with self.lock:
            if not self.busy and self.id:
                self.tell("done" if self.here else "stopped" if self.cut and not self.why else "failed")
                self.door.me.sync(-1, now=True)         # so the list is right here, too, when the PC goes off

    def tell(self, state):
        self.told, files, one = time.monotonic(), self.here + len(self.part), len(self.names) == 1
        what = {"state": state, "done": self.sure + sum(self.part.values()), "size": self.size, "files": max(1, files if state == "going" else self.here), "here": self.here, "left": self.left if not one else 0,
                "words": "" if state == "going" else self.why if not self.here else f"{self.left} of them couldn't be copied. {self.why}".strip() if self.left else ""}
        if one:
            what["at"] = self.at
        else:
            whence = above_all(self.froms).rstrip("/").rpartition("/")[2]
            what.update(name=f"{files + self.left:,} files" + (f" from {whence}" if whence and ":" not in whence else ""), kind="folder", names=self.names, at=above_all(self.tos), **{"from": above_all(self.froms)})
        with contextlib.suppress(self.door.L.Away, self.door.L.No):
            self.stopped = self.door.look.ask("POST", f"/look/copy/{self.id}", {k: v for k, v in what.items() if v != ""}).get("state") == "stopped"
            if self.stopped and state != "going":       # that's for good, so what comes next is something else
                self.id, self.stopped = "", False


def above_all(places):
    """The folder that all of these lie in. Nothing if one of them is unknown."""
    if not places or not all(places):
        return ""
    same = os.path.commonprefix([p.rstrip("/").split("/") for p in places])
    return "/".join(same) + "/" * (len(same) == 1) if same else ""


class Open:
    """A file that a player has open, and where it is in it."""
    def __init__(self, look, at, size, stamp):
        self.look, self.at, self.size, self.stamp, self.pos, self.have, self.stream = look, at, size, stamp, 0, b"", None

    def read(self, size):
        size = min(size, self.size - self.pos, 1 << 22)
        if size <= 0:
            return b""
        if len(self.have) < size:
            blocks, n = [self.have], len(self.have)
            if self.stream is None:
                self.stream = self.look.stream(self.at, self.pos + n, stamp=self.stamp)
            while n < size and (b := next(self.stream, None)):
                blocks.append(b); n += len(b)
            self.have = b"".join(blocks)
        out, self.have = self.have[:size], self.have[size:]
        self.pos += len(out)
        return out

    def seek(self, to):
        on = to - self.pos
        if 0 <= on <= len(self.have):
            self.have = self.have[on:]
        elif on:
            self.close(); self.have = b""
        self.pos = to

    def close(self):
        if self.stream:
            self.stream.close(); self.stream = None


class Door:
    def __init__(self, me, legion, at=None, check=True):
        self.me, self.L, self.at, self.check = me, legion, at or door_at(), check
        self.look, self.beside_ = legion.Look(me, own=True), None
        self.renamed, self.listed, self.batches, self.text, self.lock = {}, {}, {}, (-1e9, b""), threading.Lock()
        self.shown = {}                         # {folder: when}: where the owner has been

    # coming and going
    def open(self):
        """Listens. Doesn't keep the service from anything else if that doesn't work."""
        self.sweep()
        folder = os.path.dirname(self.at)
        os.makedirs(folder, mode=0o700, exist_ok=True); os.chmod(folder, 0o700)
        with contextlib.suppress(FileNotFoundError):
            os.unlink(self.at)
        self.ear = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        old = os.umask(0o177)
        try:
            self.ear.bind(self.at)
        finally:
            os.umask(old)
        self.ear.listen(16)
        threading.Thread(target=self.hark, daemon=True).start()
        return self

    def sweep(self):
        """What a program was just saving into another device (do_put) when the power went: nobody comes back for it."""
        store = os.path.join(self.me.at, "door")
        with contextlib.suppress(OSError):
            for n in os.listdir(store):
                if re.fullmatch(r"[0-9a-f]{16}", n):
                    with contextlib.suppress(OSError):
                        os.unlink(os.path.join(store, n))

    def close(self):
        with contextlib.suppress(OSError):
            self.ear.shutdown(socket.SHUT_RDWR)
        self.ear.close()
        with contextlib.suppress(OSError):
            os.unlink(self.at)

    def hark(self):
        while not self.me.bye.is_set():
            try:
                c, _ = self.ear.accept()
                threading.Thread(target=Guest(self, c).stay, daemon=True).start()
            except (OSError, RuntimeError):
                if self.ear.fileno() < 0 or self.me.bye.wait(1):        # closed. Anything else passes: too much is open just now, say
                    return

    def stranger(self, c):
        """(why this one doesn't get in or nothing, which program it is). An honest program can't go wrong here; one that lies to get in runs as the owner anyway and finds the key itself."""
        pid, uid, _ = struct.unpack("3i", c.getsockopt(socket.SOL_SOCKET, socket.SO_PEERCRED, 12))
        if uid != os.getuid():
            return "This isn't your Go.", ""
        if not self.check:
            return "", "test"
        no = "Only the file manager and what you open from it gets in here."
        try:
            with open(f"/proc/{pid}/cmdline", "rb") as f:
                line = f.read().rstrip(b"\0").split(b"\0")
            if not re.fullmatch(r"kioworker(6)?", os.path.basename(os.readlink(f"/proc/{pid}/exe"))) or b"kioworker.socket" not in line[-1]:
                return no, ""
            app = owner_of(line[-1].decode().partition(":")[2])
            name = os.path.basename(os.readlink(f"/proc/{app}/exe")) if app else ""
            if not name or KEPT_OUT.match(name) or any(n == "claude" for _, n in self.L.above(app)):
                return no, name
        except (OSError, ValueError, IndexError):
            return no, ""
        return "", name

    def been(self, folder, look=False):
        """The owner sees this folder in the file manager. look: only ask whether they have, in the last hour."""
        with self.lock:
            now = time.monotonic()
            self.shown = {f: t for f, t in self.shown.items() if now - t < 3600}
            if not look or folder in self.shown:
                self.shown[folder] = now
            return folder in self.shown or look and any(f.startswith(folder.rstrip("/") + "/") for f in self.shown)

    def away(self, why):
        """Why the PC can't be reached, and what helps."""
        say = self.L.why_away(self.me, why)
        return say + " If it's asleep, tell Naberius: wake up the mother box." if say.endswith("right now.") else say

    def beside(self):
        """Puts the devices into the file manager, as far as they are linked and the piece for KDE is there."""
        heads = self.heads()
        if heads != self.beside_ and any(map(os.path.exists, PLUGIN)):
            self.beside_ = heads
            show([*heads, "passed"], self.me.path("door"))

    # places
    def place(self, path):
        """legion:/box/Pictures is box:/Pictures. Nothing for the top."""
        head, _, rest = path.strip("/").partition("/")
        if not head:
            return ""
        if head not in ("box", "thor"):
            raise self.L.nothing()
        at = f"{head}:/{rest}"
        with self.lock:
            for old, new in self.renamed.items():
                if at == old or at.startswith(old + "/"):
                    at = new + at[len(old):]
        return at

    def parent(self, path):
        folder, _, name = path.rstrip("/").rpartition("/")
        at = self.place(folder)
        if not at:
            raise self.L.No(422, "stays", "Open one of the devices first, then put it in there.")
        return at, name

    def url(self, at):
        """Where a click leads."""
        head, _, rest = at.partition(":")
        if head == self.me.head:
            return "file://" + urllib.parse.quote(self.look.path(at))
        return f"legion:/{head}" + urllib.parse.quote(rest)

    def heads(self):
        return [h for h in ("box", "thor") if h == "box" or any(k["head"] == h for k in self.me.known["heads"])]

    def batch(self, *key):
        with self.lock:
            return self.batches.setdefault(key[:3], Batch(self))

    # what has passed through
    def passed(self):
        """The files of the Ledger that can be had right now, newest first."""
        out, used, todo = [], set(), []
        for e in self.look.ledger(most=200)["entries"]:
            if e["state"] == "done" and (e["to_at"] or e["from_at"]):
                todo.append(e)
        states = {}
        with contextlib.suppress(self.L.Away, self.L.No):
            states = {d["head"]: d["state"] for d in self.look.devices()}
        def there(e):
            for end in sorted(("to", "from"), key=lambda end: e[end] != self.me.head):          # what lies here first
                at = e[end + "_at"]
                if at and (e[end] == self.me.head or states.get(e[end]) == "on"):
                    with contextlib.suppress(self.L.Away, self.L.No):
                        now = self.look.about(at)
                        if now["kind"] == "folder" or e["kind"] != "folder" and now["size"] == e["size"]:
                            return e, at, now
            return None
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(6) as pool:
            for e, at, now in filter(None, pool.map(there, todo)):
                name = e["name"].replace("/", "_")
                stem, dot, end = name.rpartition("."); n = 1
                while name in used:
                    n += 1; name = f"{stem} ({n}){dot}{end}" if stem else f"{e['name']} ({n})"
                used.add(name)
                out.append((name, at, {"name": name, "show": self.L.shows(name), "folder": now["kind"] == "folder", "time": round(e["time"]), "to": self.url(at), **({"size": now["size"]} if "size" in now else {})}))
        self.listed = {name: at for name, at, _ in out}
        return [i for _, _, i in out]

    def list_txt(self):
        """The whole list, for reading."""
        when, text = self.text
        if time.monotonic() - when > 10:
            lines, before, day = [], None, ""
            while True:
                r = self.look.ledger(most=1000, before=before)
                if not lines:
                    age = r["late"]
                    lines = ["Passed through Legion", r["says"]] + ([f"The mother box is off. This is what I knew {'a moment' if age < 120 else self.L.count(round(age / 60), 'minute') if age < 7200 else self.L.count(round(age / 3600), 'hour') if age < 172800 else self.L.count(round(age / 86400), 'day')} ago."] if age else [])
                for e in r["entries"]:
                    if (now := self.L.day_of(e["time"])) != day:
                        day = now; lines += ["", self.L.cap(day)]
                    lines.append(f"  {time.strftime('%H:%M', time.localtime(e['time']))}  {self.L.sentence(e)}" + (f". {e['why']}" if e.get("why") else ""))
                if not r["more"] or not r["entries"]:
                    break
                before = r["entries"][-1]["n"]
            self.text = time.monotonic(), ("\n".join(lines) + "\n").encode()
        return self.text[1]


def owner_of(path):
    """The program that listens at a socket."""
    with open("/proc/net/unix", encoding="utf-8", errors="replace") as f:
        node = next((p[6] for line in f if (p := line.split(None, 7)) and len(p) > 7 and p[7].strip() == path), None)
    for d in os.listdir("/proc") if node else ():
        if d.isdigit():
            with contextlib.suppress(OSError):
                for fd in os.listdir(f"/proc/{d}/fd"):
                    with contextlib.suppress(OSError):
                        if os.readlink(f"/proc/{d}/fd/{fd}") == f"socket:[{node}]":
                            return int(d)
    return 0


class Guest:
    """One program at the door. It asks one thing after the other."""
    def __init__(self, door, c):
        self.door, self.look, self.L, self.c, self.file, self.lock = door, door.look, door.L, c, None, threading.Lock()
        self.ears, self.name = c.makefile("rb"), ""

    def say(self, _data=b"", **what):
        try:
            with self.lock:
                self.c.sendall(json.dumps(what).encode() + b"\n" + _data)
        except OSError:
            raise Stop from None

    def left(self):
        """Whether the program has gone in the middle."""
        try:
            return self.c.recv(1, socket.MSG_PEEK | socket.MSG_DONTWAIT) == b""
        except BlockingIOError:
            return False
        except OSError:
            return True

    def patiently(self, what, *args, **more):
        """Something that may take long. Says every few seconds that it is still at it."""
        out, done = [], threading.Event()
        def go():
            try:
                out.append((what(*args, **more), None))
            except BaseException as problem:
                out.append((None, problem))
            done.set()
        threading.Thread(target=go, daemon=True).start()
        while not done.wait(3):
            self.say(still=1)
            if self.left():
                raise Stop
        if out[0][1]:
            raise out[0][1]
        return out[0][0]

    def which(self, a, words):
        """The name in front, when it's about one file of many."""
        name = self.L.shows(os.path.basename(str(a.get("from") or a.get("to") or "").rstrip("/"))) if a.get("do") in ("up", "down", "put", "mkdir") else ""
        return f"{name}: {words}" if name and words and name not in words else words

    def stay(self):
        try:
            with self.c:
                no, self.name = self.door.stranger(self.c)
                if no:
                    self.ears.readline(1 << 16); self.say(no="stranger", words=no)
                    return
                while line := self.ears.readline(1 << 16):
                    a = json.loads(line)
                    try:
                        getattr(self, "do_" + a["do"])(a)
                    except self.L.No as n:
                        self.say(no="nothing" if n.what in ("nothing", "gone", "place") else n.what, words=self.which(a, n.words) or f"The mother box said no, without a reason (\"{n.what}\"). Try once more. If it stays so, tell Naberius that word.")
                    except self.L.Away as away:
                        self.say(no="away", words=self.door.away(away.why))
                    except Stop:
                        return
                    except FileExistsError:
                        self.say(no="exists")
                    except OSError as problem:
                        self.say(no="broken", words=self.which(a, "There is no room for it on this Go." if problem.errno in (28, 122) else "This Go couldn't read or write that."))
        except (Stop, OSError, ValueError):
            pass
        except Exception as problem:            # no names of files in the log
            self.L.complain(f"the door broke: {type(problem).__name__} in line {problem.__traceback__.tb_next and problem.__traceback__.tb_next.tb_lineno}")
        finally:
            if self.file:
                self.file.close()

    @staticmethod
    def item(i, name=None):
        out = {"name": name or i["name"], "folder": i["kind"] == "folder"}
        out.update({k: round(i[k]) for k in ("size", "time") if k in i})
        if "show" in i:
            out["show"] = i["show"]
        return out

    def top(self, head):
        name, icon = NAMES[head]
        return {"name": head, "show": name, "folder": True, "icon": icon, "fixed": head == "passed"}

    def known(self, path):
        """Programs that know nothing of KDE see an opened file in a folder under /run/user, and so does every other program, for as long as the owner is signed in.
        So that way leads only where they have just been in the file manager, not through the whole PC."""
        path = path.strip("/")
        if self.name.startswith("kio-fuse") and path and not self.door.been(path, True) and not self.door.been(path.rpartition("/")[0], True):
            raise self.L.nothing()

    def real(self, path):
        """A place of a file, also of one in "Passed through Legion"."""
        self.known(path)
        head, _, name = path.strip("/").partition("/")
        if head != "passed" or not name:
            return self.door.place(path)
        if name not in self.door.listed:
            self.patiently(self.door.passed)
        if name not in self.door.listed:
            raise self.L.nothing()
        return self.door.listed[name]

    # looking
    def do_list(self, a):
        path = a["at"].strip("/")
        if self.name.startswith("kio-fuse"):
            if path and not self.door.been(path, True):
                raise self.L.nothing()
        else:
            self.door.been(path)
        if not path:
            self.say(items=[self.top(h) for h in [*self.door.heads(), "passed"]])
        elif path == "passed":
            text, items = self.door.list_txt(), self.patiently(self.door.passed)
            for i in items:                     # one click opens them where they are
                if i["to"].startswith("legion:/") and not self.name.startswith("kio-fuse"):
                    self.door.been(urllib.parse.unquote(i["to"][8:]))
            self.say(items=[{"name": "List.txt", "folder": False, "size": len(text), "time": round(time.time())}, *items])
        else:
            at, first, seen = self.door.place(path), 0, set()
            while True:
                r = self.patiently(self.look.list, at, first, 1000)
                items = [self.item(i) for i in r["items"]]
                if not first:
                    seen = {i["name"] for i in items}
                    items += [{"name": "+" + d["at"].rpartition("+")[2], "show": d["name"], "folder": True, "icon": "drive-harddisk"} for d in r["disks"]]
                    items += [{"name": q["name"], "folder": True, "to": self.door.url(q["at"])} for q in r["quick"] if q["name"] not in seen]          # often they lie in OneDrive
                self.say(items=items)
                first += len(r["items"])
                if not r["items"] or first >= r["total"]:
                    break
        self.say(end=1)

    def do_stat(self, a):
        path = a["at"].strip("/")
        if not path:
            return self.say(name="legion", show="Legion", folder=True, fixed=True)
        if path in NAMES:
            return self.say(**self.top(path))
        if path == "passed/List.txt":
            return self.say(name="List.txt", folder=False, size=len(self.door.list_txt()), time=round(time.time()))
        r = self.patiently(self.look.about, self.real(path))
        self.say(**self.item(r, path.rpartition("/")[2]))

    def do_free(self, a):
        at = self.door.place(a["at"])
        r = self.patiently(self.look.about, at) if at else {}
        if not r.get("disk") or r.get("free") is None:          # an older Legion over there doesn't say it. A wrong bar is worse than none
            raise self.L.No(501, "other way")
        self.say(free=r["free"], total=r["disk"])

    def do_get(self, a):
        if a["at"].strip("/") == "passed/List.txt":
            text = self.door.list_txt()
            self.say(text, size=len(text), data=len(text))
            return self.say(end=1)
        at = self.real(a["at"]); facts = self.patiently(self.look.about, at)
        if facts["kind"] == "folder":
            raise self.L.No(400, "folder", "That is a folder.")
        blocks = self.look.stream(at, stamp=facts["stamp"])
        with contextlib.closing(blocks):
            self.say(size=facts["size"])
            while (b := self.patiently(next, blocks, None)) is not None:
                self.say(b, data=len(b))
        self.say(end=1)

    def do_open(self, a):
        at = a["at"]
        if at.strip("/") == "passed/List.txt":
            text = self.door.list_txt(); self.file = Open(None, "", len(text), ""); self.file.have = text
            return self.say(size=len(text))
        at = self.real(at); facts = self.patiently(self.look.about, at)
        if facts["kind"] == "folder":
            raise self.L.No(400, "folder", "That is a folder.")
        self.file = Open(self.look, at, facts["size"], facts["stamp"])
        self.say(size=facts["size"])

    def do_read(self, a):
        b = self.patiently(self.file.read, max(0, int(a["size"])))
        self.say(b, data=len(b))

    def do_seek(self, a):
        if self.file.look is None:
            self.file.have = self.door.list_txt()[int(a["to"]):]; self.file.pos = int(a["to"])
        else:
            self.file.seek(max(0, int(a["to"])))
        self.say(end=1)

    def do_close(self, a):
        if self.file:
            self.file.close(); self.file = None
        self.say(end=1)

    def do_mkdir(self, a):
        at, name = self.door.parent(a["at"]); want = self.L.join(at, name)
        with contextlib.suppress(self.L.No):
            self.patiently(self.look.about, want)
            return self.say(no="exists")
        r = self.patiently(self.look.folder, at, name)
        if r["at"] != want:                     # a name that can't be there. What comes into it is still looked for under the old one
            with self.door.lock:
                self.door.renamed[want] = r["at"]
        self.say(end=1)

    # copying
    def do_down(self, a):
        """A file of theirs comes here."""
        path = os.path.abspath(a["to"])
        if a["from"].strip("/") == "passed/List.txt":
            with open(os.open(path, os.O_WRONLY | os.O_CREAT | (os.O_TRUNC if a.get("over") else os.O_EXCL), 0o644), "wb") as f:
                f.write(self.door.list_txt())
            return self.say(end=1)
        at = self.real(a["from"])
        if os.path.lexists(path) and not a.get("over"):
            raise FileExistsError
        facts = self.patiently(self.look.about, at)
        if facts["kind"] == "folder":
            raise self.L.No(400, "folder", "That is a folder.")
        self.say(size=facts["size"])
        folder, eyes = os.path.dirname(path), self.look.eyes
        def bring(tell):
            self.patiently(self.look.save, at, path, tell, bool(a.get("over")), facts["time"])
            return eyes.place(path)
        if at.partition(":")[0] == self.door.me.head:
            bring(None)                         # it was here already
        else:
            self.carry(("down", at.partition(":")[0], self.door.me.head), at, eyes.place(folder), facts["name"], facts["size"], bring)
        self.say(end=1)

    def carry(self, key, source, folder, name, size, bring):
        """Copies one file, shows it at both ends, and writes it down."""
        batch = self.door.batch(*key)
        id_, n = batch.begin(key, source, folder, name, size)
        self.batch, told, ok = id_, [0], False
        def tell(done, _=0):
            if time.monotonic() - told[0] > .3:
                told[0] = time.monotonic()
                self.say(done=done)
            if self.left():
                raise Stop
            return batch.step(n, done)
        try:
            at = bring(tell)
            if at is None:
                raise self.L.No(410, "stopped", "This copy was stopped on another device.")
            ok = True
            batch.end(n, size, at)
            return at
        except Stop:
            batch.end(n, size, cut=True)
            raise
        except self.L.No as no:
            batch.end(n, size, why="" if no.what == "stopped" else no.words, cut=no.what == "stopped")
            raise
        except self.L.Away as away:
            batch.end(n, size, why=self.door.away(away.why))
            raise
        except BaseException:
            batch.end(n, size, why="" if ok else "This Go couldn't read or write that.")
            raise

    def goal(self, a):
        """Where something new may be put over there: (folder, name)."""
        folder, name = self.door.parent(a["to"])
        try:
            self.patiently(self.look.about, self.L.join(folder, name))
        except self.L.No as n:
            if n.what != "nothing":
                raise
            return folder, name
        if a.get("over"):
            raise self.L.No(422, "stays", "Legion never writes over anything on another device. Take \"Rename\" instead.")
        raise FileExistsError

    def do_up(self, a):
        """One of ours goes there."""
        path = os.path.realpath(a["from"]); st = os.stat(path)
        if not stat.S_ISREG(st.st_mode):
            raise self.L.No(400, "folder", "That is no file.")
        folder, name = self.goal(a)
        self.say(size=st.st_size)
        self.arrived(folder, self.send(path, st.st_size, folder, name, self.look.eyes.place(path) if self.door.me.open_to_look() else ""), "yours is still here")

    def arrived(self, folder, at, mine):
        """It's whole over there. The file manager looks for it where it was put. A program lies somewhere else, and then the owner's own must not be deleted now."""
        if at.rpartition("/")[0] != folder.rstrip("/") and self.L.ending(at) in self.L.PLANTS | {"desktop"}:
            head, _, rest = at.partition(":")
            raise self.L.No(422, "stays", f"Programs only go into Legion's own folder over there, so nothing can slip one in beside your games. It has arrived, in {NAMES[head][0] if head in NAMES else head}{rest.rpartition('/')[0]}, and {mine}.")
        self.say(end=1)

    def send(self, path, size, folder, name, source):
        head = folder.partition(":")[0]
        def bring(tell):
            if source:                          # they fetch it themselves, and go on after a break
                id_ = self.look.ask("POST", "/look/copy", {"from": [source], "to": folder, "name": name, "by": "files", "part": self.batch})["copies"][0]["id"]
            else:                               # it lies where the others may not look, but the owner gives it away
                id_ = self.push(path, size, folder, name, tell)
            return self.follow(id_, tell)
        return self.carry(("up", self.door.me.head, head), source, folder, name, size, bring)

    def push(self, path, size, folder, name, tell):
        s = os.stat(path); id_, at, stamp = secrets.token_hex(8), 0, self.L.Eyes.stamp(s)
        with open(path, "rb") as f:
            while True:
                f.seek(at); block = f.read(min(self.L.PIECE, size - at))
                if self.L.Eyes.stamp(os.fstat(f.fileno())) != stamp:
                    raise self.L.No(409, "changed", "That file has just changed. Try again.")
                self.look.pace.wait(len(block), self.left)
                try:
                    r = self.patiently(self.look.ask, "POST", "/look/give?" + urllib.parse.urlencode({"id": id_, "at": at, "size": size, "name": name, "to": folder, "part": self.batch, "time": f"{s.st_mtime:.6f}"}), block)
                except self.L.No as n:
                    if n.status == 409 and isinstance(n.more.get("have"), int) and n.more["have"] != at:
                        at = n.more["have"]; continue
                    raise
                at = r["have"]
                if tell(at // 2) is False:
                    return id_
                if r.get("done"):
                    return id_

    def follow(self, id_, tell):
        """Waits until it is over there, whole. Only then may the file manager believe it."""
        turn = 0
        try:
            while True:
                j = self.patiently(self.look.ask, "GET", f"/look/copy/{id_}?after={turn}", hold=32)
                turn = j["turn"]
                if j["state"] == "done":
                    return j["at"]
                if j["state"] in ("failed", "stopped"):
                    raise self.L.No(507 if j["problem"] == "full" else 422, "stopped" if j["state"] == "stopped" else j["problem"], j["words"] or "This copy was stopped on another device.")
                if tell(max(0, j["done"])) is False:
                    raise self.L.No(410, "stopped", "This copy was stopped on another device.")
                if j["words"]:
                    self.say(words=j["words"])
        except BaseException:
            with contextlib.suppress(self.L.Away, self.L.No):
                self.look.stop(id_)
            raise

    def do_put(self, a):
        """A program saves right into another device. It comes here first: how long it is shows only at the end."""
        if self.name.startswith("kio-fuse"):    # it makes an empty file first and writes over it then, and that is refused. The empty one would stay
            raise self.L.No(422, "stays", "Save it on this Go first, then copy it over.")
        folder, name = self.goal(a)
        store = os.path.join(self.door.me.at, "door"); os.makedirs(store, mode=0o700, exist_ok=True)
        path, size = os.path.join(store, secrets.token_hex(8)), 0
        try:
            with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f:
                self.say(go=1)
                while True:
                    line = self.ears.readline(200)
                    if not line:
                        raise Stop              # cut off in the middle: nothing is left of it
                    n = int(json.loads(line)["data"])
                    if not n:
                        break
                    left = n
                    while left and (b := self.ears.read(min(left, 1 << 20))):
                        f.write(b); left -= len(b); size += len(b)
                    if left:
                        raise Stop
            self.arrived(folder, self.send(path, size, folder, name, ""), "nothing is lost")
        finally:
            with contextlib.suppress(OSError):
                os.unlink(path)


# ------------------------------------------------------------------ the entries beside the owner's folders
KDE, FREEDESKTOP, BOOKMARK = "http://www.kde.org", "http://freedesktop.org", "http://www.freedesktop.org/standards/desktop-bookmarks"


def places_at():
    return os.path.join(os.environ.get("XDG_DATA_HOME") or os.path.expanduser("~/.local/share"), "user-places.xbel")


def hrefs(text):
    return [b.get("href") for b in ET.fromstring(text).iter("bookmark")]


def write_places(at, old, new):
    """Whole or not at all, and only if nobody else has written meanwhile."""
    part = f"{at}.{secrets.token_hex(4)}"
    try:
        with open(os.open(part, os.O_WRONLY | os.O_CREAT | os.O_EXCL, stat.S_IMODE(os.stat(at).st_mode)), "wb") as f:
            f.write(new); f.flush(); os.fsync(f.fileno())
        with open(at, "rb") as f:
            if f.read() != old:
                return False
        os.replace(part, at)
        return True
    finally:
        with contextlib.suppress(OSError):
            os.unlink(part)


def show(heads, state, at=None):
    """Puts the devices beside the owner's folders, each of them once. Whoever takes one out there doesn't get it back.

    state: where to remember that. Every byte that isn't ours stays as it is."""
    at = os.path.realpath(at or places_at())
    try:
        with open(state, encoding="utf-8") as f:
            shown = [h for h in json.load(f)["shown"] if h in NAMES]
    except (OSError, ValueError, KeyError, TypeError):
        shown = []
    new = [h for h in heads if h not in shown]
    if not new:
        return False
    try:
        with open(at, "rb") as f:
            old = f.read()
        there, end = hrefs(old), old.rindex(b"</xbel>")
    except (OSError, ValueError, ET.ParseError):        # not made yet, or broken: KDE's business, not ours
        return False
    more = "".join(f""" <bookmark href="legion:/{h}">
  <title>{NAMES[h][0]}</title>
  <info>
   <metadata owner="{FREEDESKTOP}">
    <bookmark:icon xmlns:bookmark="{BOOKMARK}" name="{NAMES[h][1]}"/>
   </metadata>
   <metadata owner="{KDE}">
    <ID>{int(time.time())}/{900 + i}</ID>
    <isSystemItem>false</isSystemItem>
   </metadata>
  </info>
 </bookmark>
""" for i, h in enumerate(new) if f"legion:/{h}" not in there)
    text = old[:end] + more.encode() + old[end:]
    if more and (hrefs(text) != there + [f"legion:/{h}" for h in new if f"legion:/{h}" not in there] or not write_places(at, old, text)):
        return False
    with open(state, "w", encoding="utf-8") as f:
        json.dump({"shown": shown + new}, f)
    return True


def hide(state, at=None):
    """Takes them out again, when this device leaves the Legion."""
    at = os.path.realpath(at or places_at())
    with contextlib.suppress(OSError, ValueError, ET.ParseError):
        with open(at, "rb") as f:
            old = f.read()
        text = re.sub(rb" ?<bookmark href=\"legion:/(?:box|thor|passed)\">.*?</bookmark>\n?", b"", old, flags=re.S)
        if text != old and hrefs(text) == [h for h in hrefs(old) if h not in {f"legion:/{n}" for n in NAMES}]:
            write_places(at, old, text)
    with contextlib.suppress(OSError):
        os.unlink(state)
