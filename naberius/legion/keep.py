"""Keeps Legion running on the PC. Starts with the sign-in, has no window.

When Legion breaks off, it is started again: soon at first, then less often. When it ends by itself, there is one already, and this one ends too.

It also puts a new version in, which renew.py has fetched, and looks after it for its first ten minutes. When that one doesn't answer or breaks off,
the old one comes back and that number is never tried again. Whenever the power goes: at the next start it is the whole old one or the whole new one.
Needs none of the other files, since any of them may be the one that is broken.
"""
import base64
import contextlib
import hashlib
import hmac
import http.client
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PAUSES = (3, 10, 30, 60, 300)           # seconds before the next try
STEADY = 600                            # after so long it counts as running again
RENEW = 75                              # Legion ends with this when a new version lies ready and nothing is under way
STUCK = 76                              # and with this when it can't get at its settings
HIDDEN = 0x08000000 if os.name == "nt" else 0

# The public half of the key that signs the app, too (app/signer.txt). The other half isn't in the repo, and nothing gets past this without it
KEY = int("A0FE103D9822FA7B066BFE2938244418508E37A07A450DAA0FB6E460C45C8890388ED3DF1955C2EEA2726CD050856591211DC22F7264933883CE510D99FD5DF0"
          "B2945F100FEB775BF3435D77585E75EEC54A1025CD5584F40F948911FD36D073846DAEA988DAADAF70F5BBDF9FE86226D8BAC15167733DAB09B52CA512A56201"
          "D433EDAA66DC9F75E629B7A875F4EAAC4D552CFD181CA989294D93A50A7627CCED08F3746F425826D87EAF654F871A7C39F7380615156A5BCC323ED618B8B000"
          "C713E17B608E5E00592FF6DC649739919DAE6D0024FC5A932CCB4297CAE219653C455385D7C3F747617240A904D9F4EF70811F327C4BEDF2C983F6C248D18D59"
          "E5C15CEA699EDA5AD19BA56560E39F03F9F0077461A0A1555351F7B163F4C7F785BE5C67AC5CC58AC66595806711ACF757452CBEC6EB758B3697A584A5350E37"
          "9AA4D09F7848E9003CA7E8C65A2B53E4873AB97887671CEAA5957A6F17969CBDF71597717195738BA2621F41F22AA6E77791BA5B14532049353A344AFCC26F0D", 16)
SUM = bytes.fromhex("3031300d060960864801650304020105000420")       # "a sha256 follows", as every RSA signature says it


# ------------------------------------------------------------------ what a new version has to be
def good(data, signature):
    """Whether the holder of the key has signed exactly this. The whole number is compared, so there is nothing in it to play with."""
    size = (KEY.bit_length() + 7) // 8
    if len(signature) != size or int.from_bytes(signature, "big") >= KEY:
        return False
    ours = SUM + hashlib.sha256(data).digest()
    return hmac.compare_digest(pow(int.from_bytes(signature, "big"), 65537, KEY).to_bytes(size, "big"), b"\0\1" + b"\xff" * (size - 3 - len(ours)) + b"\0" + ours)


def latest(blob):
    """What a signed list says, or nothing: {number, date, python, new, files: {name: {size, sha256}}}. The first line of the file is the signature, all the rest is what is signed."""
    line, _, data = blob.partition(b"\n")
    try:
        if not good(data, base64.b64decode(line, validate=True)):
            return None
        what = json.loads(data)
        files = what["files"]
        if what["what"] != "legion-updates" or type(what["number"]) is not int or what["number"] < 1 or not files:
            return None
        for name, f in files.items():           # plain names: never a way out of the folder, a drive or a device
            if not re.fullmatch(r"(pc/)?[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9]+)+", name) or re.match(r"(?i)(pc/)?(con|prn|aux|nul|com\d|lpt\d)\.", name) \
                    or type(f["size"]) is not int or not re.fullmatch(r"[0-9a-f]{64}", f["sha256"]):
                return None
        return what
    except (ValueError, KeyError, TypeError, AttributeError):
        return None


def called(n):
    """What people read: 5 is 1.0.5, 15 is 1.1.5, 20 is 1.2.0, 100 is 2.0.0. The number itself is a whole one everywhere else."""
    return f"{n // 100 + 1}.{n // 10 % 10}.{n % 10}"


def number(app):
    """Which one lies in this folder. 0: one that was never given out, somebody is trying something."""
    n = read(os.path.join(app, "version.json")).get("number")
    return n if type(n) is int else 0


def read(path):
    for left in range(40, -1, -1):
        try:
            with open(path, encoding="utf-8") as f:
                what = json.load(f)
            return what if isinstance(what, dict) else {}
        except PermissionError:         # another program holds it for a moment
            if not left or os.name != "nt":
                return {}
            time.sleep(.25)
        except (OSError, ValueError):
            return {}


def safe(path, data):
    """There whole or not at all, also after a power cut."""
    with open(path + ".part", "wb") as f:
        f.write(data)
        f.flush(); os.fsync(f.fileno())
    move(path + ".part", path)


def move(a, b):
    for left in range(40, -1, -1):
        try:
            return os.replace(a, b)
        except PermissionError:         # the virus scanner is just reading it
            if not left or os.name != "nt":
                raise
            time.sleep(.25)


def size_and_sum(path):
    sha, size = hashlib.sha256(), 0
    with open(path, "rb") as f:
        while block := f.read(1 << 20):
            sha.update(block); size += len(block)
    return {"size": size, "sha256": sha.hexdigest()}


def same(a, b):
    try:
        return size_and_sum(a) == size_and_sum(b)
    except OSError:
        return False


def whole(folder):
    """The signed list of a fetched version, if every file of it is there as it was signed. Else nothing."""
    try:
        with open(os.path.join(folder, "latest"), "rb") as f:
            what = latest(f.read())
        return what if what and all(size_and_sum(os.path.join(folder, name[3:])) == {"size": f["size"], "sha256": f["sha256"]} for name, f in what["files"].items() if name.startswith("pc/")) else None
    except OSError:
        return None


# ------------------------------------------------------------------ putting it in
class Swap:
    """updates/ in Legion's own folder: new (fetched), old (what was replaced), now.json (how far it is). step: "" nothing, in, trial, back.
    What the way back needs is written before anything is touched, so a full disk can't close it. From then on files are only moved."""
    def __init__(self, app, folder, port=None, steady=STEADY, pause=3):
        self.app, self.folder, self.at, self.steady, self.pause = app, folder, os.path.join(folder, "updates"), steady, pause
        self.port = port or read(os.path.join(folder, "settings.json")).get("port", 47632)
        self.mine, self.born, self.blamed = self.only(), time.monotonic(), 0

    def only(self):
        """Of two keepers only one may touch anything."""
        try:
            os.makedirs(self.at, exist_ok=True)
            self.held = open(self.path("lock"), "a+b")
            if os.name == "nt":
                import msvcrt
                self.held.seek(0); msvcrt.locking(self.held.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(self.held, fcntl.LOCK_EX | fcntl.LOCK_NB)
            return True
        except OSError:
            return False

    def path(self, *parts):
        return os.path.join(self.at, *parts)

    def now(self):
        """How far it is. What makes no sense in there counts as not said."""
        kinds = {"step": str, "number": int, "added": list, "never": list, "later": (int, float)}
        return {"step": "", "number": 0, "added": [], "never": [], "later": 0, **{k: v for k, v in read(self.path("now.json")).items() if isinstance(v, kinds.get(k, object))}}

    def note(self, name="now", **what):
        safe(self.path(name + ".json"), json.dumps({**self.now(), **what}).encode())

    def log(self, words):
        with contextlib.suppress(OSError), open(os.path.join(self.folder, "log.txt"), "a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + words + "\n")

    def mend(self):
        """At the start: it was cut off in the middle. Then the old one comes back."""
        now = self.now()
        if self.mine and now["step"] in ("in", "back"):
            self.home()
        elif self.mine and now["step"] == "trial" and now["number"] != number(self.app):        # the setup has put another one here meanwhile
            try:
                self.note(step="")
            except OSError:                 # a full disk still lets go of something
                with contextlib.suppress(OSError):
                    os.unlink(self.path("now.json"))

    def put(self):
        """The new one in place of the old one. Whatever goes wrong, the old one stays."""
        what, never = whole(self.path("new")), self.now()["never"]
        if not self.mine or not what or what["number"] <= number(self.app) or what["number"] in never:
            shutil.rmtree(self.path("new"), ignore_errors=True)
            return
        self.bring(self.path("new"), what["number"], [name[3:] for name in what["files"] if name.startswith("pc/")], never)

    def bring(self, new, n, names, never):
        """Out of that folder into Legion's own. True if it is in."""
        try:
            # its own keeper has to run here, or nothing would start at the next sign-in
            said = subprocess.run([sys.executable, "-I", os.path.join(new, "keep.py"), "check"], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=60, creationflags=HIDDEN).stdout
            if said.strip() != f"keeper {n}":
                self.note(never=never + [n]); shutil.rmtree(new, ignore_errors=True)
                return self.log(f"{called(n)} doesn't run on this PC. It stays out")
            now, there = self.now(), [name for name in os.listdir(self.app) if os.path.isfile(os.path.join(self.app, name)) and not name.endswith(".part")]
            if now["step"] == "trial" and os.path.exists(self.path("old", "legion.py")):          # what is there hasn't proven itself yet: the way back still leads to the one before
                have = os.listdir(self.path("old"))
            else:
                have = there
                shutil.rmtree(self.path("old"), ignore_errors=True)
                os.makedirs(self.path("old"), exist_ok=True)
                for name in have:
                    with open(os.path.join(self.app, name), "rb") as f:
                        safe(self.path("old", name), f.read())
            about = {"number": n, "added": [name for name in dict.fromkeys(there + names) if name not in have], "later": 0}
            self.note("trial", step="trial" if "legion.py" in have else "", **about)          # with nothing before it, there is no way back
            self.note("back", step="back", **about, never=never + [n]); self.note("over", step="", never=never + [n])
            self.note(step="in", **about)
        except (OSError, subprocess.SubprocessError) as problem:
            return self.later(n, problem)
        try:
            for name in names:
                move(os.path.join(new, name), os.path.join(self.app, name))
            for name in {"version.json", "version.txt"} & {*there} - {*names}:         # or it would take itself for the one before
                move(os.path.join(self.app, name), os.path.join(new, name + ".part"))
            move(self.path("trial.json"), self.path("now.json"))
        except OSError as problem:
            self.home(patient=new == self.path("new"))
            return self.later(n, problem)
        shutil.rmtree(new, ignore_errors=True)
        self.log(f"{called(n)} is in. Now it has to show that it runs")
        return True

    def take(self, new):
        """The setup brings one, with nobody keeping Legion meanwhile. The same way, only that the person decides which: also the same again, or one that didn't run before."""
        if self.now()["step"] in ("in", "back") and not self.home(patient=False):
            return False
        self.mend()
        os.makedirs(self.app, exist_ok=True)
        names = [name for name in os.listdir(new) if os.path.isfile(os.path.join(new, name))]
        for name in names:                  # the setup has only just written them. Or they could be in place after a power cut, but empty: this file, too
            with contextlib.suppress(OSError), open(os.path.join(new, name), "rb+") as f:
                os.fsync(f.fileno())
        return self.bring(new, number(new), names, self.now()["never"])

    def out(self):
        """The setup takes it out again. That number may be tried another time."""
        if not self.now()["step"]:
            return False
        self.note(step="back")              # from here on it is gone through to the end, also after a power cut
        return self.home(patient=False)

    def later(self, n, problem):
        self.log(f"{called(n)} couldn't be put in ({type(problem).__name__}). The old one stays, and it is tried again in an hour")
        shutil.rmtree(self.path("new"), ignore_errors=True)
        with contextlib.suppress(OSError):
            self.note(later=time.time() + 3600)

    def home(self, why="", patient=True):
        """Back, however long something holds on to one of the files. Not patient: else the next keeper goes on with it."""
        while True:
            try:
                self.back(why)
                return True
            except OSError as problem:
                self.log(f"the way back waits: {type(problem).__name__}")
                if not patient:
                    return False
                time.sleep(10)

    def back(self, why=""):
        """The old one again. Cut off anywhere, it is simply gone through once more."""
        now = self.now()
        if why and os.path.exists(self.path("back.json")):
            move(self.path("back.json"), self.path("now.json"))
        for name in now["added"]:
            with contextlib.suppress(OSError):
                os.unlink(os.path.join(self.app, name))
        for name in os.listdir(self.path("old")) if os.path.isdir(self.path("old")) else []:
            if not name.endswith(".part") and not same(self.path("old", name), os.path.join(self.app, name)):          # what was never replaced needs no way back, even in a folder that lets nobody write
                move(self.path("old", name), os.path.join(self.app, name))
        if os.path.exists(self.path("over.json")) and now["number"] in read(self.path("now.json")).get("never", []):
            move(self.path("over.json"), self.path("now.json"))
        else:
            with contextlib.suppress(OSError):  # else it is gone through once more at the next start, with nothing left to do
                self.note(step="")
        self.log(f"{called(now['number'])} {why or 'was cut off on its way in'}. The old one is back" + (", and that one isn't tried again" if why else ""))

    def hello(self):
        """What the Legion on this PC says about itself, whichever it is. {}: there is none."""
        try:
            with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f"http://127.0.0.1:{self.port}/hello", timeout=self.pause) as r:
                what = json.loads(r.read(10000))
            return what if isinstance(what, dict) else {}
        except (OSError, ValueError, http.client.HTTPException):          # the last one: what answers there is no web page
            return {}

    def another(self):
        """Legion ended with 0. Whether that's all right: there is another one, or this PC isn't linked at all. Else it couldn't get at its settings, up to 1.1.5 it ends like that."""
        at, keys = os.path.join(self.folder, "settings.json"), os.path.join(self.folder, "keys.json")
        linked = set(read(keys)) > {"box"} or os.path.exists(keys + ".broken")          # else damaged ones from long ago mean nothing
        return not self.mine or "legion" in self.hello() or not (os.path.exists(at) or os.path.exists(at + ".broken") and linked)

    def excused(self):
        """It says it can't get at its settings. Then the version before can't either. Unless it says so again and again while they are fine."""
        self.blamed = self.blamed + 1 if read(os.path.join(self.folder, "settings.json")) else 0
        return self.blamed < 5

    def watch(self, p):
        """The first ten minutes of a new one, in which the PC is awake. Why it can't stay, or nothing."""
        n, last, awake, missed = self.now()["number"], time.monotonic(), 0, 0
        most = 100 if last - self.born < self.steady else 20         # the keeper comes with the sign-in, and then everything is slow
        while awake < self.steady or missed:
            missed = 0 if self.hello().get("number") == n else missed + 1
            most = most if missed else 20
            if missed >= most:
                return "didn't answer"
            for _ in range(6):
                if p.poll() == STUCK and self.excused():
                    return ""               # still on trial, after a pause
                if p.poll() is not None:
                    return "" if p.returncode == 0 and self.hello().get("legion") else "broke off"          # it only may end by itself when there is another one
                time.sleep(self.pause / 6)
                now = time.monotonic(); awake += min(now - last, 2 * self.pause); last = now          # a longer gap: the PC slept
        with contextlib.suppress(OSError):
            self.note(step="", number=0)
            shutil.rmtree(self.path("old"), ignore_errors=True)
        self.log(f"{called(n)} runs")
        return ""


# ------------------------------------------------------------------ keeping it running
def said(folder):
    """What Legion says while it breaks off. Its own log can't hold that when it didn't even begin."""
    at = os.path.join(folder, "broke-off.txt")
    with contextlib.suppress(OSError):
        os.makedirs(folder, exist_ok=True)
        old = os.path.exists(at) and os.path.getsize(at) > 200000
        return open(at, "wb" if old else "ab", buffering=0)     # nothing is left for the closing, that could go wrong, too
    return open(os.devnull, "wb", buffering=0)


def add(out, words):
    """On a full disk it simply isn't written down. Nobody would be there to start Legion again."""
    with contextlib.suppress(OSError):
        out.write(words.encode(errors="replace"))


def keep(command, folder, pauses=PAUSES, steady=STEADY, wait=time.sleep, swap=None):
    tries, idle = 0, 0                      # idle: how often it ended to be renewed, and nothing came of it
    if swap:
        swap.mend()
    while True:
        if swap and swap.now()["step"] in ("in", "back"):       # the note about it couldn't be read before
            swap.mend()
        begun, why = time.monotonic(), ""
        with said(folder) as out:
            try:
                p = subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=out, creationflags=HIDDEN, env={**os.environ, "NABERIUS_KEEPER": "1"} if swap and swap.mine and idle < 3 else None)
                if swap and swap.mine and swap.now()["step"] == "trial" and (why := swap.watch(p)):
                    p.kill()
                code = p.wait()
            except OSError as problem:  # the virus scanner is just looking at it, or it is being replaced
                code = 1
                add(out, f"{problem}\n")
            if code == 0 and not why and (not swap or swap.another()):
                return
            if why or code != RENEW:
                add(out, time.strftime("%Y-%m-%d %H:%M:%S ") + f"ended with {code}\n\n")
        if swap and (why or code == RENEW):
            swap.home(why) if why else swap.put()
            tries, idle = 0, 0 if why or swap.now()["step"] == "trial" else idle + 1
            continue
        tries = 0 if time.monotonic() - begun > steady else tries + 1
        wait(pauses[min(max(tries - 1, 0), len(pauses) - 1)])


def by_hand(what, app, folder):
    """For the setup, which has stopped Legion before: "in" brings in what lies beside this file, "out" is the way back. Whether it's done."""
    for _ in range(20):
        swap = Swap(app, folder)
        if swap.mine:                       # Windows takes a moment to let go of what a stopped keeper held
            return swap.take(HERE) if what == "in" else swap.out()
        time.sleep(.25)
    return False


def check():
    """A new keeper shows what it can before it is let in, in a folder of its own: nobody would be there to bring the old one back. It mends a swap that was cut off, and starts again what breaks off."""
    with tempfile.TemporaryDirectory() as at:
        app, old = os.path.join(at, "app"), os.path.join(at, "updates", "old")
        os.makedirs(app); os.makedirs(old)
        for path, what in ((os.path.join(app, "a"), b"new"), (os.path.join(app, "b"), b"new"), (os.path.join(old, "a"), b"old"), (os.path.join(at, "updates", "now.json"), b'{"step": "in", "number": 2, "added": ["b"]}')):
            safe(path, what)
        swap, once = Swap(app, at, port=1), os.path.join(at, "once")
        keep([sys.executable, "-I", "-c", "import os, sys; there = os.path.exists(sys.argv[1]); open(sys.argv[1], 'w').close(); sys.exit(not there)", once], at, pauses=(0,), swap=swap)
        swap.held.close()                   # or Windows doesn't let go of the folder
        with open(os.path.join(app, "a"), "rb") as f:
            return f.read() == b"old" and os.listdir(app) == ["a"] and swap.now()["step"] == "" and os.path.exists(once)


if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:       # the old one asks whether this one runs here at all
        print("keeper" if check() else "no keeper", number(HERE)); sys.exit()
    if sys.argv[1:2] in (["in"], ["out"]):
        print("done" if by_hand(*sys.argv[1:4]) else "not done"); sys.exit()
    base = os.environ.get("NABERIUS_LEGION") or os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser(r"~\AppData\Local"), "Naberius", "Legion")
    keep([sys.executable, "-I", os.path.join(HERE, "legion.py"), "run"], base, swap=Swap(HERE, base))
