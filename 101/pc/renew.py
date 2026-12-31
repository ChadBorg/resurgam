"""Fetches new versions of Legion on the PC: its own files, and the app for the Thor. legion.py asks it, keep.py puts its own files in.

They lie in the branch "updates" of the repo, and app/publish.sh puts them there: the file "latest" says what there is, with the size and the sha256 of each file, and
begins with the signature under it (keep.py has the public half of the key). Each version has a folder of its own, named after its number, so GitHub's memory of a few
minutes can never mix two of them. Whoever can write to the repo, or sits on the line, can only bring nothing at all.
Never an older one, never one that didn't run here before. Half a file, a wrong one: nothing is touched, and the log has one line about it.
"""
import contextlib
import errno
import hashlib
import http.client
import importlib.util
import json
import os
import re
import shutil
import subprocess
import threading
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
WHERE = "https://raw.githubusercontent.com/ChadBorg/resurgam/updates/"
FIRST, EVERY, AGAIN = 60, 3 * 3600, 600         # seconds: after the start, from then on, and after something that didn't work
TICK = 5
# The app on the Thor gets its new version from here, and it can't while this service is gone to put in its own (about seven seconds). So the app goes first. Seconds:
HOLD, MOST = 60, 300                            # after its last word, for the Thor may have fallen asleep in the middle, and in all, whatever it does
BEGIN, SOON = 20, 3                             # after it was told of a new one: it begins at once, or up to 8 seconds later when nobody looks at it. And after its last piece: that is still on its way
APK = "Legion.apk"

made = importlib.util.spec_from_file_location("legion_keep", os.path.join(HERE, "keep.py")); keep = importlib.util.module_from_spec(made); made.loader.exec_module(keep)


class Not(Exception):
    """It didn't come, and why."""


def date(text):
    """2026-12-29 as "29 December"."""
    with contextlib.suppress(ValueError, TypeError):
        t = time.strptime(text, "%Y-%m-%d")
        return f"{t.tm_mday} {time.strftime('%B', t)}"
    return ""


class Renew:
    """box: what of the box this needs: folder, log, free() (nothing is under way), told() (there is a new app: whether the one on the Thor listens), leave(code)."""
    def __init__(self, box):
        self.box, self.at, self.lock, self.nudge = box, os.path.join(box.at, "updates"), threading.Lock(), threading.Event()
        os.makedirs(self.at, mode=0o700, exist_ok=True)
        self.own = keep.read(os.path.join(HERE, "version.json"))
        self.number, self.kept, self.said, self.wanted, self.looked = keep.number(HERE), bool(os.environ.get("NABERIUS_KEEPER")), "", 0, None
        self.apk, self.first = self.app_there(), True          # first: not a single look has come to an end yet
        self.door, self.asks, self.since, self.until, self.handed = threading.Lock(), 0, None, 0.0, 0          # the app: questions that are being answered, since when it is at it, until when it may still come back, and which one it has got whole

    def start(self):
        threading.Thread(target=self.run, daemon=True).start()
        return self

    def by_itself(self):
        """Whether the owner lets new ones in without a word."""
        return keep.read(os.path.join(self.box.at, "settings.json")).get("update") is not False

    def run(self):
        due = time.monotonic() + FIRST
        while not self.box.bye.is_set():
            self.nudge.wait(TICK); self.nudge.clear()
            try:
                if self.number and time.monotonic() >= due:             # not on somebody's own trial: that one stays as it is
                    self.look(); due = time.monotonic() + (EVERY if self.looked else AGAIN)
                if self.ready() and self.box.free() and not self.held() and (self.number and self.by_itself() or self.wanted == self.ready()):     # the switch last: it may have been turned while the rest was looked at
                    self.say(f"putting {keep.called(self.ready())} in")
                    return self.box.leave(keep.RENEW)
            except Exception as problem:        # whatever it is, Legion goes on without a new version
                self.say(f"looking for a new version: {type(problem).__name__}"); due = time.monotonic() + AGAIN

    # ---------------------------------------------------------------- the app goes first
    def sign(self, seconds, more=0, over=False):
        """A sign of life from the app: it may come back within so many seconds. more: a question begins (1) or is answered (-1). over: it needs nothing else."""
        now = time.monotonic()
        with self.door:
            if self.since is None or not self.asks and now >= self.until:
                self.since = now                # not the same visit as the one before
            self.asks += more
            self.until = now + seconds if over else max(self.until, now + seconds)

    def held(self):
        """Whether the app is just getting its new version from here."""
        now = time.monotonic()
        with self.door:
            return self.since is not None and (self.asks > 0 or now < self.until) and now - self.since < MOST

    def tells(self, has):
        """The app hears which one lies here for it. If it has an older one, it begins to fetch it now."""
        n = self.about()["number"]
        if n > max(has, self.handed):
            self.sign(BEGIN)
        return n

    def begins(self):
        """It asks what exactly that is, before the first piece."""
        a = self.about(); self.sign(HOLD if a["number"] > self.handed else SOON)
        return a

    @contextlib.contextmanager
    def giving(self, first, size):
        """A piece of the app, until it is out."""
        self.sign(0, 1); over = False
        try:
            data, facts = self.piece(first, size)
            yield data, facts
            if over := first + len(data) >= self.apk["size"]:
                self.handed = self.apk["number"]
        finally:
            self.sign(SOON if over else HOLD, -1, over)

    def say(self, words):
        """Once, not every few hours."""
        if words != self.said:
            self.said = words; self.box.log(words)

    # ---------------------------------------------------------------- what lies here
    def path(self, *parts):
        return os.path.join(self.at, *parts)

    def swap(self):
        return keep.Swap.now(self)

    def ready(self):
        """The number that can go in now, or 0."""
        now = self.swap()
        n = keep.read(self.path("new", "version.json")).get("number", 0) if self.kept and os.path.exists(self.path("new", "latest")) else 0
        return n if n > self.number and now["step"] == "" and now["later"] < time.time() else 0

    def app_there(self):
        """The newest app that was fetched, or nothing. Its file has the number in its name, so the two always belong together."""
        a = keep.read(self.path("app.json"))
        with contextlib.suppress(OSError, KeyError, TypeError):
            if os.path.getsize(self.path(f"Legion-{a['number']}.apk")) == a["size"]:
                return a
        return None

    # ---------------------------------------------------------------- fetching
    def get(self, name, most):
        """All of it, or Not."""
        with contextlib.suppress(OSError, http.client.HTTPException):
            with urllib.request.urlopen(urllib.request.Request(WHERE + name, headers={"User-Agent": "legion", "Cache-Control": "no-cache"}), timeout=30) as r:
                data = r.read(most + 1)
                if len(data) <= most and r.length:          # cut off on the way. Python says nothing about it
                    raise http.client.IncompleteRead(data)
            if len(data) > most:
                raise Not("something there is larger than it should be")
            return data
        # Python knows fewer certificates than Windows does. Whose word this is, the signature says and not the line
        curl = os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32", "curl.exe")
        if WHERE.startswith("https:") and os.path.exists(curl):
            with contextlib.suppress(OSError, subprocess.TimeoutExpired):
                r = subprocess.run([curl, "-fsS", "--proto", "=https", "--max-time", "300", "--max-filesize", str(most), WHERE + name], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=310, creationflags=keep.HIDDEN)
                if r.returncode == 0 and len(r.stdout) <= most:
                    return r.stdout
        raise Not("it can't be reached")

    def file(self, n, name, f):
        if shutil.disk_usage(self.at).free < 3 * f["size"] + (200 << 20):
            raise Not("the disk is full")
        data = self.get(f"{n}/{name}", f["size"])
        if len(data) != f["size"] or hashlib.sha256(data).hexdigest() != f["sha256"]:
            raise Not(f"{name} isn't what was signed")
        return data

    def look(self):
        """Is there something new? Fetches it. Gives the signed list, or nothing if that didn't work."""
        with self.lock:
            what = None
            try:
                what = self.fetch()
            except Not as no:
                self.say(f"no new version: {no}. Nothing was touched"); self.box.failed.fetched(str(no))
            except OSError as problem:
                self.say(f"no new version: {type(problem).__name__}. Nothing was touched")
                if problem.errno == errno.ENOSPC:
                    self.box.failed.fetched("the disk is full")
            finally:
                self.looked, self.first = what, False          # not before: somebody may just be told what the last look found
            return what

    def fetch(self):
        data = self.get("latest", 1 << 20)
        what = keep.latest(data)
        if not what:
            raise Not("the signature isn't ours")
        n, files = what["number"], what["files"]
        have = max(self.number, (self.apk or {}).get("number", 0))
        if n < have:
            raise Not(f"what lies there is older ({n}) than what is here ({have})")
        there = keep.whole(self.path("new"))
        if n > self.number and n not in self.swap()["never"] and self.fits(what) and not (there and there["number"] == n):
            for folder in ("part", "new"):
                shutil.rmtree(self.path(folder), ignore_errors=True)
            os.makedirs(self.path("part"))
            for name, f in files.items():
                if name.startswith("pc/"):
                    keep.safe(self.path("part", name[3:]), self.file(n, name, f))
            keep.safe(self.path("part", "latest"), data)
            if not keep.whole(self.path("part")):
                raise Not("it isn't whole")
            os.replace(self.path("part"), self.path("new"))
            self.say(f"{keep.called(n)} is fetched")
        f = files.get(APK)
        if f and (not self.apk or n > self.apk["number"]):
            keep.safe(self.path(f"Legion-{n}.apk"), self.file(n, APK, f))
            self.apk = {"number": n, "date": what.get("date"), "size": f["size"], "sha256": f["sha256"]}
            keep.safe(self.path("app.json"), json.dumps(self.apk).encode())
            for name in os.listdir(self.at):
                if re.fullmatch(r"Legion-\d+\.apk(\.part)?", name) and name != f"Legion-{n}.apk":
                    with contextlib.suppress(OSError):
                        os.unlink(self.path(name))
            if self.box.told():
                self.sign(BEGIN)
        return what

    def fits(self, what):
        """It was made for the Python that is here. Another one comes only with the setup."""
        import platform
        return ".".join(str(what.get("python", "")).split(".")[:2]) == ".".join(platform.python_version_tuple()[:2])

    # ---------------------------------------------------------------- for the owner and the app
    def words(self):
        """What there is to say about this PC's own version."""
        what = self.looked
        if what is None:
            return ("I'm just looking for the first time since I started. " if self.first else "I can't get to the new versions right now. ") + self.mine()
        n = what["number"]
        if n <= self.number:
            return "Nothing newer. " + self.mine()
        if n in self.swap()["never"]:
            return f"Version {keep.called(n)} didn't run on this PC, so the old one stays. The next one comes by itself."
        if not self.fits(what) or not self.kept:
            return f"Version {keep.called(n)} is there. This time it needs you: on the PC, open Legion in the Start menu and pick Update."
        return f"Version {keep.called(n)} is here. It goes in as soon as nothing is being copied or worked on."

    def mine(self):
        return f"This PC has version {keep.called(self.number)}, from {date(self.own.get('date'))}." if self.number else "This PC has a trial version, that one isn't renewed by itself."

    def ask(self, who, has=0):
        """Somebody wants to know now. On the PC itself it is a wish, too: for the one that is there now, not for any later one. has: the number of the app that asks, as far as it's known."""
        self.sign(0, 1); over = False
        try:
            self.look()
            if who == "box":
                self.wanted = self.ready()
            over = who == "app" and self.about()["number"] <= max(has, self.handed)
            return {"words": self.words(), "looked": self.looked is not None, **self.about()}
        finally:
            self.sign(HOLD if who == "app" and not over else SOON, -1, over); self.nudge.set()

    def wish(self, on):
        """The switch was turned."""
        self.wanted = 0
        self.nudge.set()
        return {}

    def about(self):
        """For the app: the newest one that lies here for it."""
        a = self.apk or {}
        return {"number": a.get("number", 0), "date": a.get("date", ""), "size": a.get("size", 0), "sha256": a.get("sha256", ""), "pc": self.number}

    def piece(self, first, size):
        """(bytes, facts), as with every other file."""
        a = self.apk
        with open(self.path(f"Legion-{a['number']}.apk"), "rb") as f:
            f.seek(first)
            data = f.read(max(0, min(size, 4 << 20, a["size"] - first)))
        return data, f"{first} {len(data)} {a['size']} {a['number']}"
