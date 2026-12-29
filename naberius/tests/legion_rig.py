"""What legion-see.py and legion-door.py share: a pretend PC, Go, Thor and app on this computer, each with a home of its own."""
import contextlib, hashlib, importlib.util, json, http.client, os, random, re, shutil, socket, struct, subprocess, sys, tempfile, threading, time, traceback, types, urllib.parse
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../tools/legion.py")
top = os.path.realpath(tempfile.mkdtemp(prefix="legion-look-"))
run = tempfile.mkdtemp(prefix="legion-", dir="/tmp")            # for sockets, whose path has to be short
os.environ.update(NABERIUS_LEGION_ALONE="1", HOME=f"{top}/home", XDG_STATE_HOME=f"{top}/state", XDG_CONFIG_HOME=f"{top}/config", XDG_CACHE_HOME=f"{top}/cache", XDG_DATA_HOME=f"{top}/data", XDG_RUNTIME_DIR=run, NABERIUS_TAILSCALE="/nowhere", NABERIUS_CLIPS=f"{top}/clips",
                  PATH=f"{here}/apart:{os.environ['PATH']}", SYSTEMCTL_SAID=f"{top}/systemctl", DBUS_SESSION_BUS_ADDRESS="unix:path=/nowhere")      # never the real services of whoever runs this
for n in ("CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT", "NABERIUS_ERRAND", "NABERIUS_LEGION"):
    os.environ.pop(n, None)
sys.dont_write_bytecode = True
def load(name, at):
    made = importlib.util.spec_from_file_location(name, at); m = importlib.util.module_from_spec(made); made.loader.exec_module(m); return m
L = load("legion", path)
bad, only, cries = 0, sys.argv[1:], []         # bad: how much was wrong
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



def go(tests, what):
    """Runs them, or those that are named."""
    begun = time.monotonic()
    for test in tests:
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
    want("the real services were left alone", os.path.exists(os.environ["SYSTEMCTL_SAID"]), False)
    subprocess.run(["chmod", "-R", "u+rwX", top], stderr=subprocess.DEVNULL); shutil.rmtree(top, ignore_errors=True); shutil.rmtree(run, ignore_errors=True)
    if not bad:
        print(f"Legion: {what}, {time.monotonic() - begun:.0f} seconds.")
    sys.stdout.flush(); os._exit(bool(bad))
