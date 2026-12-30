"""Legion renews itself on the PC: tries legion/renew.py and legion/keep.py with a key of its own, a pretend repo on this computer and the real legion.py.
Nobody but the holder of the key brings anything in, a new one that doesn't run goes again, and whenever the power goes it is the whole old one or the whole new one."""
import atexit, base64, contextlib, errno, hashlib, http.client, http.server, importlib.util, io, json, os, random, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time, types, urllib.request
here = os.path.dirname(os.path.realpath(__file__)); near = os.path.join(here, "..")
top = tempfile.mkdtemp(prefix="legion-renew-")
os.environ.update(NABERIUS_LEGION_ALONE="1", HOME=f"{top}/home", XDG_STATE_HOME=f"{top}/state", XDG_CONFIG_HOME=f"{top}/config", XDG_CACHE_HOME=f"{top}/cache", XDG_DATA_HOME=f"{top}/data", NABERIUS_TAILSCALE="/nowhere", **{n: f"{top}/home" for n in ("USERPROFILE", "LOCALAPPDATA", "APPDATA")},
                  PATH=f"{here}/apart{os.pathsep}{os.environ['PATH']}", SYSTEMCTL_SAID=f"{top}/systemctl", DBUS_SESSION_BUS_ADDRESS="unix:path=/nowhere")      # never the real services of whoever runs this
for n in ("CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT", "NABERIUS_ERRAND", "NABERIUS_LEGION", "NABERIUS_KEEPER"):
    os.environ.pop(n, None)
sys.dont_write_bytecode = True
bad, tried = 0, 0


def want(name, got, right=True):
    global bad, tried
    ok = got == right; tried += 1; bad += not ok
    if not ok or "-v" in sys.argv:
        print("ok   " if ok else "WRONG", name, "" if ok else f"\n      got  {got!r}\n      not  {right!r}", flush=True)
    return ok


def until(what, seconds=20):
    end = time.monotonic() + seconds
    while not (got := what()) and time.monotonic() < end:
        time.sleep(.02)
    return got


def port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


# ------------------------------------------------ a key only for this test
def prime(bits, r=random.SystemRandom()):
    while True:
        n = r.getrandbits(bits) | 3 << bits - 2 | 1
        if all(n % p for p in (3, 5, 7, 11, 13, 17, 19, 23, 29)) and all(pow(a, n - 1, n) == 1 for a in (2, 3, 5, 7)) and (n - 1) % 65537:
            return n


def pair():
    p, q = prime(512), prime(512)
    return p * q, pow(65537, -1, (p - 1) * (q - 1))


N, D = pair()
SUM = bytes.fromhex("3031300d060960864801650304020105000420")


def sign(data, n=N, d=D):
    ours = SUM + hashlib.sha256(data).digest(); size = (n.bit_length() + 7) // 8
    return pow(int.from_bytes(b"\0\1" + b"\xff" * (size - 3 - len(ours)) + b"\0" + ours, "big"), d, n).to_bytes(size, "big")


# ------------------------------------------------ the pretend repo and versions of Legion
repo, serving, asked = f"{top}/repo", port(), []


class Repo(http.server.BaseHTTPRequestHandler):
    half, gone, slow = "", False, {}            # slow: {part of a name: so many seconds until it comes}

    def do_GET(self):
        name = self.path[1:]; asked.append(name); time.sleep(next((v for k, v in Repo.slow.items() if k in name), 0))
        try:
            with open(os.path.join(repo, name), "rb") as f:
                data = f.read()
        except OSError:
            data = None
        if data is None or Repo.gone:
            return self.send_error(404)
        self.send_response(200); self.send_header("Content-Length", str(len(data))); self.end_headers()
        with contextlib.suppress(OSError):          # the PC may be gone meanwhile
            self.wfile.write(data[:len(data) // 2] if Repo.half and Repo.half in name else data)

    def log_message(self, *_):
        pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", serving), Repo); web.daemon_threads = True
threading.Thread(target=web.serve_forever, daemon=True).start()
FILES = ["tools/legion.py", "legion/keep.py", "legion/renew.py", "legion/page.html"]


def files(number, date="2026-12-29", **more):
    """What a version consists of. more: other contents for single files."""
    out = {}
    for f in FILES:
        with open(os.path.join(near, f), encoding="utf-8") as src:
            text = src.read()
        name = os.path.basename(f)
        if name == "keep.py":
            text, n = re.subn(r"(?s)^KEY = int\(.*?, 16\)$", f"KEY = {N}", text, flags=re.M); assert n == 1
            text = text.replace("STEADY = 600 ", "STEADY = 3 ").replace("pause=3)", "pause=.2)"); assert "STEADY = 3 " in text and "pause=.2)" in text
        if name == "renew.py":
            text = re.sub(r'(?m)^WHERE = .*', f'WHERE = "http://127.0.0.1:{serving}/"', text)
            text, n = re.subn(r"(?m)^FIRST, EVERY, AGAIN = [^#]*", "FIRST, EVERY, AGAIN = .1, 2, 1 ", text); text = text.replace("TICK = 5", "TICK = .1"); assert n == 1 and "TICK = .1" in text
        out[name] = text.encode() + f"\n# {number}\n".encode() if name.endswith(".py") else text.encode()
    out["version.json"] = json.dumps({"number": number, "date": date, "new": []}).encode()
    return {**out, **{k.replace("_", "."): v for k, v in more.items()}}


def listed(all_, number, apk=None, **more):
    what = {"what": "legion-updates", "number": number, "date": "2026-12-29", "python": ".".join(map(str, sys.version_info[:3])), "new": ["Something."],
            "files": {**{f"pc/{k}": {"size": len(v), "sha256": hashlib.sha256(v).hexdigest()} for k, v in all_.items()}, **({"Legion.apk": {"size": len(apk), "sha256": hashlib.sha256(apk).hexdigest()}} if apk else {})}}
    return json.dumps({**what, **more}).encode()


def blob(data, signature=None):
    return base64.b64encode(signature or sign(data)) + b"\n" + data


def publish(all_, number, apk=None, data=None, signature=None, **more):
    shutil.rmtree(repo, ignore_errors=True); os.makedirs(f"{repo}/{number}/pc")
    for k, v in all_.items():
        put(f"{repo}/{number}/pc/{k}", v)
    if apk:
        put(f"{repo}/{number}/Legion.apk", apk)
    put(f"{repo}/latest", blob(data or listed(all_, number, apk, **more), signature))


def put(at, data):
    os.makedirs(os.path.dirname(at), exist_ok=True)
    with open(at, "wb") as f:
        f.write(data)


def tree(at):
    out = {}
    for n in sorted(os.listdir(at)):
        if os.path.isfile(f"{at}/{n}"):
            with open(f"{at}/{n}", "rb") as f:
                out[n] = f.read()
    return out


def read(at):
    with open(at, encoding="utf-8") as f:
        return json.load(f)


def load(name, at):
    made = importlib.util.spec_from_file_location(name, at); m = importlib.util.module_from_spec(made); made.loader.exec_module(m); return m


count = 0


def place(all_):
    """A PC with this version on it: (app, state)."""
    global count
    count += 1; at = f"{top}/pc{count}"
    os.makedirs(f"{at}/state")
    for k, v in all_.items():
        put(f"{at}/app/{k}", v)
    return f"{at}/app", f"{at}/state"


class Box:
    """As much of the box as renew.py sees."""
    def __init__(self, at):
        self.at, self.said, self.news, self.left, self.idle, self.bye = at, [], 0, None, True, threading.Event()
        self.hears = False          # the app on the Thor is listening just now
        self.listed = []; self.failed = types.SimpleNamespace(fetched=lambda words: LIST.fetched(types.SimpleNamespace(add=lambda *line: self.listed.append(line)), words))          # the list of what didn't work

    def log(self, words): self.said.append(words)
    def free(self): return self.idle
    def told(self): self.news += 1; return self.hears
    def leave(self, code): self.left = code


one, two = files(1), files(2)
APK = random.randbytes(300_000)

# ------------------------------------------------ the signature
app, state = place(one); K = load("k1", f"{app}/keep.py")
data = listed(two, 2); s = sign(data)
want("our signature", (K.good(data, s), bool(K.latest(blob(data)))), (True, True))
other = pair()
want("not ours: another key, another text, a changed one, none, a longer one, one that is too large",
     [K.good(data, sign(data, *other)), K.good(data + b" ", s), K.good(data, bytes([s[0] ^ 1]) + s[1:]), K.good(data, b""), K.good(data, b"\0" + s), K.good(data, (int.from_bytes(s, "big") + N).to_bytes(129, "big"))], [False] * 6)
want("the well-known tricks with RSA: nothing, one, a short padding with room behind it", [K.good(data, bytes(128)), K.good(data, bytes(127) + b"\1"), K.good(data, bytes([255]) * 128)], [False] * 3)
short = b"\0\1" + b"\xff" * 8 + b"\0" + SUM + hashlib.sha256(data).digest(); short += bytes(128 - len(short))
want("a short padding, signed by us", K.good(data, pow(int.from_bytes(short, "big"), D, N).to_bytes(128, "big")), False)
f = {"size": 1, "sha256": "0" * 64}
for name in ("../keep.py", "pc/../../x.py", "/etc/x.py", "C:x.py", "pc/C:\\x.py", "pc\\x.py", "pc/a/b.py", "pc/.x.py", "pc/", "", "pc/x.py\n", "pc/con.py", "NUL.txt", "pc/x.py:y.py", "x", "pc/ü.py", "pc/x..py"):
    d = json.dumps({"what": "legion-updates", "number": 2, "files": {name: f}}).encode(); want(f"even signed, no such name: {name!r}", K.latest(blob(d)), None)
for wrong in ({"what": "else"}, {"number": "2"}, {"number": 0}, {"number": True}, {"number": 2.0}, {"files": {}}, {"files": []}, {"files": {"pc/x.py": {"size": 1}}}, {"files": {"pc/x.py": {"size": "1", "sha256": "0" * 64}}}, {"files": {"pc/x.py": {"size": 1, "sha256": "0" * 63}}}):
    d = json.dumps({"what": "legion-updates", "number": 2, "files": {"pc/x.py": f}, **wrong}).encode(); want(f"even signed, no such list: {wrong}", K.latest(blob(d)), None)
for d in (b"[]", b"null", b"{", b"\xff"):
    want(f"no list at all: {d}", K.latest(blob(d)), None)
real = load("kreal", os.path.join(near, "legion/keep.py"))
want("the key built in is one of 3072 bits", (real.KEY.bit_length(), real.KEY % 2), (3072, 1))
with open(os.path.join(near, "legion/setup.ps1")) as f:
    setup = f.read()
want("setup.ps1 knows the same key", int.from_bytes(base64.b64decode("".join(re.findall(r"'([A-Za-z0-9+/=]{128})'", setup))), "big"), real.KEY)
want("and fetches all that this needs", [f for f in FILES if f not in re.search(r"files += (.+)", setup)[1]], [])


# ------------------------------------------------ fetching
def pc(all_=one, **settings):
    app, state = place(all_)
    if settings:
        put(f"{state}/settings.json", json.dumps(settings).encode())
    R = load(f"r{count}", f"{app}/renew.py"); os.environ["NABERIUS_KEEPER"] = "1"; box = Box(state); r = R.Renew(box); os.environ.pop("NABERIUS_KEEPER")
    return types.SimpleNamespace(app=app, state=state, R=R, box=box, r=r, new=lambda: tree(f"{state}/updates/new") if os.path.isdir(f"{state}/updates/new") else None)


p = pc(); publish(two, 2, APK); got = p.r.look()
want("fetched: its files, the signed list, the app", ({k: v for k, v in p.new().items() if k != "latest"} == two, p.r.ready(), p.r.about(), p.box.news), (True, 2, {"number": 2, "date": "2026-12-29", "size": len(APK), "sha256": hashlib.sha256(APK).hexdigest(), "pc": 1}, 1))
want("the app goes out in pieces", (b"".join(p.r.piece(n, 100_000)[0] for n in range(0, 300_000, 100_000)) == APK, p.r.piece(200_000, 4 << 20)[1]), (True, "200000 100000 300000 2"))
asked.clear(); p.r.look(); want("the next look fetches only the list", asked, ["latest"])
want("what is there after a restart", (lambda r: (r.about()["number"], r.about()["size"]))(p.R.Renew(p.box)), (2, len(APK)))
os.truncate(f"{p.state}/updates/Legion-2.apk", 5); want("an app that lost its end isn't handed out", p.R.Renew(p.box).about()["number"], 0)
want("nothing was put in without the keeper", tree(p.app) == one)


LIST = load("listing", f"{place(one)[0]}/legion.py").Failed
def refused(name, words, before=None, p=None, **settings):
    p = p or pc(**settings); old = tree(p.app); had = p.new(); p.box.listed.clear()
    if before:
        before(p)
    got = p.r.look()
    want(name, (got, tree(p.app) == old, p.new() == had, p.r.ready() == (had is not None and 2), words in " ".join(p.box.said), len(p.box.said)), (None, True, True, True, True, 1))
    want(name + ": what the owner's list says of it", p.box.listed, [] if words in ("can't be reached", "older") else [("box", "update", "full" if words in ("disk is full", "OSError") else "odd")])
    return p


publish(two, 2, APK, signature=sign(listed(two, 2, APK), *other)); refused("signed by somebody else", "isn't ours")
publish(two, 2, APK, data=listed(two, 3, APK), signature=sign(listed(two, 2, APK))); refused("a changed list", "isn't ours")
publish(two, 2, APK, signature=sign(two["legion.py"])); refused("a signature that belongs to another file", "isn't ours")
publish(two, 2, APK); put(f"{repo}/latest", b"\xff\xfe no base64 \n" + listed(two, 2, APK)); refused("no signature at all", "isn't ours")
publish(two, 2, APK); put(f"{repo}/latest", listed(two, 2, APK)); refused("the signature is missing", "isn't ours")
publish(two, 2, APK); put(f"{repo}/latest", b""); refused("an empty list", "isn't ours")
publish(two, 2, APK); put(f"{repo}/2/pc/legion.py", two["legion.py"].replace(b"HOLD = 50", b"HOLD = 51")); refused("a changed file", "isn't what was signed")
publish(two, 2, APK); put(f"{repo}/2/pc/legion.py", one["legion.py"]); refused("files of two signed versions mixed", "isn't what was signed")
publish(two, 2, APK); put(f"{repo}/2/pc/page.html", two["page.html"] + b"x" * 99); refused("a file that is longer", "larger than it should be")
publish(two, 2, APK); Repo.half = "keep.py"; refused("half a file", "can't be reached"); Repo.half = "latest"; refused("half a list", "can't be reached"); Repo.half = ""
publish(two, 2, APK); Repo.gone = True; refused("nobody there", "can't be reached"); Repo.gone = False
publish(files(3), 3); refused("an old one that was signed once", "older", p=pc(files(4))); publish(two, 2, APK)
p = pc(); p.r.look(); publish(files(1), 1); p.box.said.clear(); refused("older than what was fetched", "older", p=p)
publish(two, 2, APK); p = pc(); p.R.shutil = types.SimpleNamespace(**{**vars(shutil), "disk_usage": lambda _: types.SimpleNamespace(free=1000)}); refused("the disk is full", "disk is full", p=p)
p = pc(); real_safe = p.R.keep.safe
def full(path, data):
    if path.endswith("page.html"): raise OSError(errno.ENOSPC, "full")
    real_safe(path, data)
p.R.keep.safe = full; refused("the disk runs full while it comes", "OSError", p=p)
p.R.keep.safe = real_safe; want("and the next time it is all there", (bool(p.r.look()), p.r.ready()), (True, 2))
publish(two, 2, data=(d := listed(two, 2, python="2.7.1")), signature=sign(d)); p = pc(); want("made for another Python: only the setup can bring that", (bool(p.r.look()), p.new(), "pick Update" in p.r.words()), (True, None, True))
publish(two, 2, APK); Repo.half = "Legion.apk"; p = pc(); p.r.look(); want("half an app isn't handed out, and the PC's own files don't mind", (p.r.about()["number"], p.r.ready()), (0, 2)); Repo.half = ""
p.r.look(); want("the next time it is whole", p.r.about()["number"], 2)

publish(two, 2, APK); p = pc(update=False); asked.clear(); p.r.start(); want("switched off: the app still gets its own", bool(until(lambda: p.r.about()["number"] == 2)))
p.r.ask("app", 2); time.sleep(.4); want("also when it asks, but the PC stays as it is", (p.r.ready(), p.box.left), (2, None))
want("the app hears whether the PC got there at all", p.r.ask("app", 2)["looked"], True); real, p.r.get = p.r.get, lambda *_: (_ for _ in ()).throw(p.R.Not("it can't be reached")); want("or that it didn't, so that nobody says there is nothing newer", p.r.ask("app", 2)["looked"], False); p.r.get = real
want("said by hand on the PC: it goes in", ("as soon as" in p.r.ask("box")["words"], until(lambda: p.box.left)), (True, K.RENEW))
publish(two, 2, APK); p = pc(); p.r.look(); real_fetch, told = p.r.fetch, []; p.r.fetch = lambda: (told.append(p.r.words()), real_fetch())[1]; p.r.look()
want("somebody asks while it is just looking once more: told what the last look found", told, ["Version 1.0.2 is here. It goes in as soon as nothing is being copied or worked on."])
p = pc(); real_fetch, told = p.r.fetch, []; p.r.fetch = lambda: (told.append(p.r.words()), real_fetch())[1]; p.r.look()
want("somebody asks during the very first look: it's just looking", told, ["I'm just looking for the first time since I started. This PC has version 1.0.1, from 29 December."])
shutil.rmtree(repo); p = pc(); p.r.look(); first = p.r.words(); told = []; real_fetch = p.r.fetch; p.r.fetch = lambda: (told.append(p.r.words()), real_fetch())[1]; p.r.look()
want("a look that has failed is told as that, also while it looks again", [first, *told], ["I can't get to the new versions right now. This PC has version 1.0.1, from 29 December."] * 2)
publish(one, 1); p = pc(update=False); p.r.start(); p.r.ask("box"); publish(two, 2, APK); p.r.ask("app"); time.sleep(.4); want("a wish while there was nothing newer doesn't count for a later one", (p.r.ready(), p.box.left), (2, None))
p.box.idle = False; p.r.ask("box"); p.r.wish(False); p.box.idle = True; time.sleep(.4); want("a wish ends with the switch", p.box.left, None); p.box.bye.set()
p = pc(files(0)); asked.clear(); p.r.start(); time.sleep(.5); want("somebody's own trial is left alone", (asked, p.box.left), ([], None)); p.box.bye.set()
p = pc(); p.box.idle = False; p.r.start(); want("fetched by itself", bool(until(p.r.ready))); time.sleep(.5); want("while something is under way it waits", p.box.left, None); p.box.idle = True; want("and then goes in", until(lambda: p.box.left), K.RENEW)
want("what the log says about all that", p.box.said, ["1.0.2 is fetched", "putting 1.0.2 in"])


# ------------------------------------------------ putting it in, and the power goes at every single step
class Cut(BaseException):
    pass


def fetched(old=one, new=two, number=2):
    app, state = place(old); d = listed(new, number)
    for k, v in {**new, "latest": blob(d)}.items():
        put(f"{state}/updates/new/{k}", v)
    return app, state


def cutting(M, after):
    """From now on every change on the disk counts, and before number `after` the power goes."""
    left = [after]
    def step(real, half=False):
        def do(*a, **k):
            if left[0] <= 0:
                raise Cut
            left[0] -= 1
            return real(*a, **k)
        return do
    names = ("replace", "unlink", "fsync", "makedirs", "rmdir")
    M.os = types.SimpleNamespace(**{**{k: getattr(os, k) for k in dir(os) if not k.startswith("__")}, **{n: step(getattr(os, n)) for n in names}})
    def rmtree(at, **_):
        for n in sorted(os.listdir(at)) if os.path.isdir(at) else []:
            M.os.unlink(f"{at}/{n}")
        if os.path.isdir(at):
            M.os.rmdir(at)
    M.shutil = types.SimpleNamespace(**{**vars(shutil), "rmtree": rmtree})
    return left


def fresh(app, state):
    M = load("cut", f"{app}/keep.py")           # as it lies there now: the old or the new one
    return M, M.Swap(app, state, port=1, steady=.1, pause=.001)


three = files(3, extra_txt=b"new in this one")
del three["page.html"]
three["page.html"] = b"another page"
def cut_everywhere(name, act, prepare=lambda app, state: None, ends=("one", "three")):
    seen, n = set(), 0
    while True:
        app, state = fetched(one, three, 3); prepare(app, state)
        M, s = fresh(app, state); before = cutting(M, n)
        try:
            act(s); done = True
        except Cut:
            done = False
        s.held.close()
        for second in (None, 0, 1, 2, 3, 5, 8):         # and once more while it is being put right
            a2, s2 = f"{top}/again/app", f"{top}/again/state"; shutil.rmtree(f"{top}/again", ignore_errors=True); shutil.copytree(app, a2); shutil.copytree(state, s2)
            if second is not None:
                M, s = fresh(a2, s2); cutting(M, second)
                with contextlib.suppress(Cut):
                    s.mend()
                s.held.close()
            M, s = fresh(a2, s2); s.mend(); s.held.close()
            got = {k: v for k, v in tree(a2).items() if not k.endswith(".part")}
            is_ = "one" if got == one else "three" if got == three else "MIXED"
            step = s.now()["step"]
            seen.add((is_, step))
            if is_ not in ends or step not in ("", "trial") or step == "trial" and is_ != "three":
                return want(f"{name}: the power goes at step {n}, then {second}", (is_, step, sorted(k for k in got if got[k] not in (one.get(k), three.get(k)))), "whole")
        if done:
            return want(f"{name}: {n} steps, cut at each of them, and once more on the way back", (n > 5, seen <= {("one", ""), ("three", "trial"), ("three", "")}, len(seen) > 1 or "one" in str(seen)), (True, True, True))
        n += 1


cut_everywhere("putting it in", lambda s: s.put())
def in_trial(app, state):
    M, s = fresh(app, state); s.put(); s.held.close(); assert tree(app) == three
cut_everywhere("going back", lambda s: s.back("broke off"), in_trial)
def by_setup(app, state):
    """As the setup has it: beside Legion's own folder, and without the list."""
    shutil.rmtree(app + ".new", ignore_errors=True); os.rename(f"{state}/updates/new", app + ".new"); os.unlink(app + ".new/latest")
cut_everywhere("the setup puts it in", lambda s: s.take(s.app + ".new"), by_setup)
def in_trial_again(app, state): in_trial(app, state); [put(f"{app}.new/{k}", v) for k, v in three.items()]
cut_everywhere("the setup puts it in once more while it's on trial", lambda s: s.take(s.app + ".new"), in_trial_again)
cut_everywhere("the setup takes it out again", lambda s: s.out(), in_trial)
app, state = fetched(one, three, 3); by_setup(app, state); M, s = fresh(app, state); s.take(app + ".new")
want("the setup's one is on trial, too", (tree(app) == three, s.now()["step"], os.path.exists(app + ".new")), (True, "trial", False))
for k, v in files(4).items(): put(f"{app}.new/{k}", v)
s.take(app + ".new"); want("one more before that one has proven itself", (K.number(app), s.now()["step"]), (4, "trial")); s.back("broke off")
want("then the way back leads to the last one that ran", (tree(app) == one, s.now()["never"]), (True, [4]))
for k, v in files(4).items(): put(f"{app}.new/{k}", v)
s.take(app + ".new"); want("the person may try that one again", K.number(app), 4); s.held.close()
app, state = place(one); [put(f"{app}.new/{k}", v) for k, v in two.items()]; M, s = fresh(app, state); done, which = [], {os.stat(f"{app}.new/{k}").st_ino for k in two}
M.os = types.SimpleNamespace(**{**{k: getattr(os, k) for k in dir(os) if not k.startswith("__")}, "fsync": lambda n: done.append(os.fstat(n).st_ino), "replace": lambda a, b: (done.append("in") if os.path.dirname(b) == app else None, os.replace(a, b))[1]})
s.take(app + ".new"); want("what the setup brings is on the disk before the first of it goes in", (which <= {*done[:done.index("in")]}, len(which) == len(two), K.number(app)), (True, True, 2)); s.held.close()
def by_hand(what, new=None): return subprocess.run([sys.executable, "-I", (new or app) + "/keep.py", what, app, state], capture_output=True, text=True, timeout=60).stdout.strip()
want("taken out again by the setup", (by_hand("out"), tree(app) == one, by_hand("out")), ("done", True, "not done"))
for k, v in {**files(5), "keep.py": b"import nowhere\n"}.items(): put(f"{app}.new/{k}", v)
M, s = fresh(app, state); s.take(app + ".new"); want("a keeper that doesn't run isn't let in by the setup either", (tree(app) == one, s.now()["step"]), (True, "")); s.held.close()
nameless = files(6); del nameless["version.json"]; [put(f"{app}.new/{k}", v) for k, v in nameless.items()]
want("one without a number doesn't take the number of the one before", (by_hand("in", app + ".new"), tree(app) == nameless, K.number(app)), ("done", True, 0))
shutil.rmtree(app); shutil.rmtree(state); [put(f"{app}.new/{k}", v) for k, v in one.items()]
want("the very first one: nothing to go back to, so no trial", (by_hand("in", app + ".new"), tree(app) == one, read(f"{state}/updates/now.json")["step"]), ("done", True, ""))
app, state = fetched(one, three, 3); M, s = fresh(app, state); s.put(); s.back("broke off")
want("gone back: that number never again, and what it brought along is gone", (tree(app) == one, s.now()["never"], s.now()["step"]), (True, [3], ""))
for k, v in {**three, "latest": blob(listed(three, 3))}.items(): put(f"{state}/updates/new/{k}", v)
s.put(); want("not even when it lies there again", (tree(app) == one, os.path.exists(f"{state}/updates/new")), (True, False))

for what, change in (("a changed file", lambda at: put(f"{at}/legion.py", b"evil")), ("a missing file", lambda at: os.unlink(f"{at}/legion.py")), ("another list", lambda at: put(f"{at}/latest", blob(listed(three, 9)))), ("no signature", lambda at: put(f"{at}/latest", listed(two, 2)))):
    app, state = fetched(); change(f"{state}/updates/new"); M, s = fresh(app, state); s.put(); want(f"looked at once more before it goes in: {what}", (tree(app) == one, s.now()["step"], os.path.exists(f"{state}/updates/new")), (True, "", False))
app, state = fetched(files(5)); M, s = fresh(app, state); s.put(); want("never an older one", K.number(app), 5)
broken = files(2, keep_py=b"import nowhere\n"); app, state = fetched(one, broken); M, s = fresh(app, state); s.put(); want("a keeper that doesn't run isn't let in", (tree(app) == one, s.now()["never"]), (True, [2]))
app, state = fetched(); M, s = fresh(app, state); M.safe = full; s.put(); M.safe = real_safe
want("no room for the way back: nothing is touched, again in an hour", (tree(app) == one, s.now()["step"], s.now()["later"] > time.time() + 3000), (True, "", True))
app, state = fetched(); M, s = fresh(app, state); first, second = s, M.Swap(app, state, port=1); want("two keepers: only the first one touches anything", (first.mine, second.mine, second.put(), tree(app) == one), (True, False, None, True))
app, state = fetched(); M, s = fresh(app, state); s.put(); s.held.close(); [put(f"{app}/{k}", v) for k, v in files(7).items()]; M, s = fresh(app, state); s.mend(); want("the setup put another one there meanwhile: that one stays", (K.number(app), s.now()["step"]), (7, ""))


# ------------------------------------------------ the keeper on a full disk: what it can't write down never ends it
class Full(io.FileIO):
    def write(self, _): raise OSError(errno.ENOSPC, "No space left on device")


def full_note(path, mode="r", buffering=-1, **k):
    if not str(path).endswith("broke-off.txt"):
        return open(path, mode, buffering, **k)
    return Full(path, mode.replace("b", "")) if buffering == 0 else io.BufferedWriter(Full(path, mode.replace("b", "")))


def kept(M, *a, **k):
    """What the keeper says when it ends: nothing, or what it broke off with."""
    try:
        M.keep([sys.executable, "-I", f"{app}/legion.py", "run"], state, pauses=(0,), **k)
    except Exception as problem:
        return type(problem).__name__


ends = lambda code: f"import sys; sys.exit({code})\n".encode()
app, state = fetched(good := {**one, "legion.py": ends(0)}, {**two, "legion.py": ends(3)}); M, s = fresh(app, state); s.put(); M.open = full_note
want("a full disk, and the new one breaks off: the old one is back all the same", (kept(M, swap=s), tree(app) == good, s.now()["step"], s.now()["never"]), (None, True, "", [2])); s.held.close()
app, state = fetched({**one, "legion.py": b"import os, sys; at = __file__ + '.once'; there = os.path.exists(at); open(at, 'w').close(); sys.exit(0 if there else 3)\n"}); M, s = fresh(app, state); M.open = full_note
want("a full disk, and Legion breaks off: it is started again", (kept(M, swap=s), os.path.exists(f"{app}/legion.py.once")), (None, True)); s.held.close()
app, state = fetched(); M, s = fresh(app, state); s.put(); s.held.close(); [put(f"{app}/{k}", v) for k, v in files(7).items()]; M, s = fresh(app, state); M.safe = lambda *_: Full(os.devnull, "w").write(b"")
want("a full disk, and the setup put another one there while one was on trial: that one stays", (kept(types.SimpleNamespace(keep=lambda *a, **k: s.mend())), K.number(app), s.now()["step"]), (None, 7, "")); s.held.close()
app, state = fetched({**one, "legion.py": b"import os, sys; at = __file__ + '.once'; there = os.path.exists(at); open(at, 'w').close(); sys.exit(0 if there else 3)\n"}, {**two, "legion.py": ends(3)}); M, s = fresh(app, state); s.put(); s.note(step="in"); real_now, shut = s.now, [2]
def unread(): shut[0] -= 1; return {**real_now(), "step": ""} if shut[0] >= 0 else real_now()
s.now = unread; want("cut off half-way in, and the note about it can't be read at first: mended before the next try", (kept(M, swap=s), K.number(app)), (None, 1)); s.held.close()
for odd in (b'{"step": "back", "number": 2, "added": null}', b'{"step": "in", "number": "2", "added": 5, "never": {}}', b'{"step": ["in"], "later": "soon"}', b'[1]', bytes(50), b'{"step": "tri'):
    app, state = fetched({**one, "legion.py": ends(0)}); M, s = fresh(app, state); put(f"{state}/updates/now.json", odd); want(f"a note that makes no sense: {odd!r}", (kept(M, swap=s), K.number(app), M.Swap.now(s)["step"]), (None, 1, "")); s.held.close()


# ------------------------------------------------ another program holds the settings, or they are damaged
L = load("legion", f"{place(one)[0]}/legion.py"); L.home = lambda: state
def holding(seconds):
    """From now on another program holds settings.json for so long, on a pretend clock. Gives how long that is by now."""
    now = [0.0]
    def on(s): now[0] += s
    def opened(path, *a, **k):
        if str(path).endswith("settings.json") and now[0] < seconds:
            raise PermissionError(errno.EACCES, "held")
        return open(path, *a, **k)
    L.open, L.time = opened, types.SimpleNamespace(**{**vars(time), "monotonic": lambda: now[0], "sleep": on}); return now
def ran(*words):
    with contextlib.redirect_stdout(io.TextIOWrapper(io.BytesIO(), "utf-8")): return L.main(list(words))
def logged():
    with open(f"{state}/log.txt", encoding="utf-8") as f: return [line[20:].strip() for line in f]
app, state = place(one); put(f"{state}/settings.json", closed := b'{"head": "box", "look": false}')
now = holding(40); want("held for a while: it waits", (L.known(state, 50), 40 <= now[0] < 42), (({"head": "box", "look": False}, ""), True))
holding(1e9); want("held for longer: it ends, but not as if there were another one", (ran("run"), ran("run"), logged()), (76, 76, [L.HELD]))
holding(1e9); want("and the setup writes no new ones over them", (ran("setup", "box", "--folder", f"{state}/docs"), tree(state)["settings.json"]), (76, closed)); holding(0)
real_windows, L.WINDOWS = L.WINDOWS, True; put(f"{state}/settings.json", bytes(30))
want("damaged, and at the next start", (ran("run"), L.read(f"{state}/settings.json")["look"], ran("run"), logged()), (76, False, 76, [L.HELD, L.DAMAGED]))
L.WINDOWS = real_windows; want("the setup makes new ones", (ran("setup", "box", "--folder", f"{state}/docs"), L.known(state)[0]["head"], L.known(state)[1], L.known(state)[0]["look"]), (0, "box", "", False))
L.WINDOWS = True; L.gone(f"{state}/settings.json"); want("not linked at all, with a damaged one from long ago: nothing to say", (ran("run"), len(logged()), os.path.exists(f"{state}/settings.json.broken")), (0, 2, True)); L.WINDOWS = real_windows


def rounds(ends, settings, trial, hello=lambda n: {}, aside=None, keys=None):
    """Legion ends with these, one after the other. (the pauses between, which version is there, step, never)"""
    global app, state
    n = f"import os, sys; at = __file__ + '.n'; n = os.path.getsize(at) if os.path.exists(at) else 0; open(at, 'a').write('x'); sys.exit({ends!r}[n])\n".encode()
    app, state = fetched({**one, "legion.py": n}, {**two, "legion.py": n}); M, s = fresh(app, state); s.pause, s.steady, waited = .05, 2, []          # a busy PC takes a moment to start a program
    if settings is not None: put(f"{state}/settings.json", settings)
    if aside is not None: put(f"{state}/settings.json.broken", aside)
    if keys is not None: put(f"{state}/keys.json", keys)
    if trial: s.put()
    done = lambda: os.path.getsize(f"{app}/legion.py.n") if os.path.exists(f"{app}/legion.py.n") else 0
    def wait(seconds):
        waited.append(seconds)
        if len(waited) > 8: raise StopIteration        # it would go on for ever
    s.hello = lambda: hello(done())
    with contextlib.suppress(StopIteration): M.keep([sys.executable, "-I", f"{app}/legion.py", "run"], state, wait=wait, swap=s)
    s.held.close()
    return waited, M.number(app), s.now()["step"], s.now()["never"]
there = lambda last: lambda n: {"legion": 1, "number": 2} if n >= last else {}
want("on trial, and it can't get at its settings: the new one stays, and it is tried again", rounds([76, 76, 76, 0], b"", True, there(4)), ([3, 10, 30], 2, "trial", []))
want("on trial, and it only says so, the settings are fine: the old one is back", rounds([76] * 5 + [0], b'{"head": "box"}', True, there(6))[1:], (1, "", [2]))
want("0, but nobody answers: not another one, so it is started again", rounds([0, 0, 0], b'{"head": "box"}', False, there(3))[0], [3, 10])
want("0, and the settings were damaged: the same", rounds([0, 0], bytes(9), False, there(2))[0], [3])
want("0, and this PC isn't linked: that's all", rounds([0], None, False)[0], [])
want("nor with damaged ones that were put aside long ago", (rounds([0], None, False, aside=b"x")[0], rounds([0], None, False, aside=b"x", keys=b'{"box": {}}')[0]), ([], []))
want("put aside by an older version, with a device that is linked: it is started again", rounds([0, 0, 0], None, False, there(3), aside=b"x", keys=b'{"box": {}, "go": {}}')[0], [3, 10])


# ------------------------------------------------ the first ten minutes, on a pretend clock
def trial(answers, begun=0, asleep=None, ends=None):
    """Watched from `begun` seconds after the keeper came: (what it says, minutes until then, how often it asked). answers: from when to when it does. asleep: the PC is, from then on, for so long. ends: when it breaks off."""
    app, state = fetched(); M, _ = fresh(app, state); _.held.close(); now, asked, slept = [5000.0], [0], [0]
    def on(seconds):
        now[0] += seconds
        if asleep and not slept[0] and now[0] >= 5000 + asleep[0]:
            slept[0] = asleep[1]; now[0] += slept[0]
    M.time = types.SimpleNamespace(**{**vars(time), "monotonic": lambda: now[0], "sleep": on})
    s = M.Swap(app, state, port=1, steady=600, pause=3); s.note(step="trial", number=2); now[0] += begun; start = now[0]
    def hello():
        asked[0] += 1
        return {"legion": 1, "number": 2} if any(a <= now[0] - start < b for a, b in answers) else {}
    s.hello = hello; p = types.SimpleNamespace(poll=lambda: 1 if ends is not None and now[0] - start >= ends else None, returncode=1)
    why = s.watch(p); s.held.close(); return why, round((now[0] - start - slept[0]) / 60), asked[0]
always, later = (0, 1e9), 86400
want("ten minutes, then it stays", trial([always], later), ("", 10, 200))
want("the PC sleeps eight hours in between: that isn't time in which it has shown anything", trial([always], later, asleep=(later + 60, 28800))[:2], ("", 10))
want("it never answers", trial([], later), ("didn't answer", 1, 20))
want("it never answers, on a PC that has just started: also back, only later", trial([]), ("didn't answer", 5, 100))
want("a PC that has just started, and it takes its time", trial([(200, 1e9)])[0], "")
want("but once it has answered, it may not fall silent for long", trial([(0, 60)])[:2], ("didn't answer", 2))
want("it breaks off", [trial([always], b, ends=30)[0] for b in (0, later)], ["broke off"] * 2)


# ------------------------------------------------ all of it: the real keeper with the real legion.py
def bound(p):
    """Windows: that program and all it starts from now on, as one thing. It ends with this test, however that ends. What this gives back ends it at once."""
    import ctypes; k = ctypes.WinDLL("kernel32"); more = (ctypes.c_uint64 * 18)(); more[2] = 0x2000           # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE, in JOBOBJECT_EXTENDED_LIMIT_INFORMATION
    k.CreateJobObjectW.restype = ctypes.c_void_p; job = ctypes.c_void_p(k.CreateJobObjectW(None, None))
    assert k.SetInformationJobObject(job, 9, more, ctypes.sizeof(more)) and k.AssignProcessToJobObject(job, ctypes.c_void_p(int(p._handle)))
    return lambda: (k.TerminateJobObject(job, 1), k.CloseHandle(job))


class Real:
    def __init__(self, all_=one, **settings):
        self.app, self.state = place(all_); self.port = port(); self.p = None
        env = {**os.environ, "NABERIUS_LEGION": self.state}
        subprocess.run([sys.executable, "-I", f"{self.app}/legion.py", "setup", "box", "--folder", f"{self.state}/docs"], env=env, check=True, stdout=subprocess.DEVNULL)
        with open(f"{self.state}/settings.json") as f:
            have = json.load(f)
        put(f"{self.state}/settings.json", json.dumps({**have, "port": self.port, **settings}).encode()); self.env = env

    def on(self):
        self.p = subprocess.Popen([sys.executable, "-I", f"{self.app}/keep.py"], env=self.env, start_new_session=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.end = bound(self.p) if os.name == "nt" else lambda pid=self.p.pid: os.killpg(pid, signal.SIGKILL)
        atexit.register(self.off); return self

    def off(self):
        """Like the power. Also when this test breaks off."""
        atexit.unregister(self.off); end, self.end = self.end, lambda: None
        with contextlib.suppress(OSError): end()
        self.p.wait()

    def hello(self):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/hello", timeout=2) as r:
                return json.load(r)
        except (OSError, ValueError):
            return {}

    def log(self):
        with open(f"{self.state}/log.txt", encoding="utf-8") as f:
            return f.read()

    def now(self):
        try:
            with open(f"{self.state}/updates/now.json") as f:
                return json.load(f)
        except (OSError, ValueError):
            return {}

    def do(self, *words):
        return subprocess.run([sys.executable, "-I", f"{self.app}/legion.py", *words], env=self.env, capture_output=True, text=True, timeout=60).stdout.strip()


shutil.rmtree(repo, ignore_errors=True)
r = Real().on(); want("version 1 runs", until(lambda: r.hello().get("number")), 1); keeper = r.p.pid
publish(two, 2, APK); want("version 2 comes by itself", until(lambda: r.hello().get("number") == 2), True)
want("and stays", (until(lambda: "1.0.2 runs" in r.log()), tree(r.app) == two, r.now()["step"], r.p.poll(), os.path.exists(f"{r.state}/updates/old")), (True, True, "", None, False))
want("asked by hand", (r.do("update"), r.do("update", "off"), json.load(open(f"{r.state}/settings.json"))["update"], r.do("update", "on"), "update" in json.load(open(f"{r.state}/settings.json"))),
     ("Nothing newer. This PC has version 1.0.2, from 29 December.", "New versions stay out of this PC until you say: legion update. The app on the Thor still gets its own.", False, "New versions go in by themselves, when nothing is under way.", False))
want("nothing broke off meanwhile", os.path.getsize(f"{r.state}/broke-off.txt"), 0)

dies = lambda n, how: {**files(n), "legion.py": files(n)["legion.py"].replace(b'    if what == "run":\n', b'    if what == "run":\n' + how, 1)}
publish(dies(3, b"        raise RuntimeError('new and broken')\n"), 3)
want("version 3 breaks off at once: 2 is back", (until(lambda: 3 in r.now().get("never", [])), until(lambda: r.hello().get("number") == 2), tree(r.app) == two), (True, True, True)); time.sleep(2.5)
want("and it isn't tried again in a circle", (r.log().count("putting 1.0.3 in"), r.log().count("1.0.3 broke off"), r.hello()["number"]), (1, 1, 2))
want("the owner hears it", r.do("update"), "Version 1.0.3 didn't run on this PC, so the old one stays. The next one comes by itself.")
publish(dies(4, b"        import threading; threading.Timer(1.5, lambda: os._exit(7)).start()\n"), 4)
want("version 4 answers and breaks off later: 2 is back", (until(lambda: 4 in r.now().get("never", [])), until(lambda: r.hello().get("number") == 2)), (True, True))
publish(dies(5, b"        time.sleep(1000)\n"), 5)
want("version 5 never answers: 2 is back", (until(lambda: 5 in r.now().get("never", []), 40), until(lambda: r.hello().get("number") == 2), "1.0.5 didn't answer" in r.log()), (True, True, True))
publish(dies(51, b"        return 0\n"), 51)
want("version 51 simply ends, as if there were another one: 2 is back", (until(lambda: 51 in r.now().get("never", [])), until(lambda: r.hello().get("number") == 2), r.p.poll()), (True, True, None))
publish(dies(52, b"        open(at + '/starts', 'a').write('x'); sys.exit(75)\n"), 52)
want("version 52 wants to be renewed again and again: 2 is back, no mad circle", (until(lambda: 52 in r.now().get("never", [])), until(lambda: r.hello().get("number") == 2), os.path.getsize(f"{r.state}/starts")), (True, True, 1))
cannot = files(53); cannot["keep.py"] = cannot["keep.py"].replace(b"def keep(command, folder,", b"def keep(command, folder, nonsense,", 1); publish(cannot, 53)
want("version 53 runs, but its keeper can't keep anything: it isn't let in", (until(lambda: 53 in r.now().get("never", [])), until(lambda: r.hello().get("number") == 2), tree(r.app) == two, r.log().count("putting 1.5.3 in")), (True, True, True, 1))
r.off(); r = Real(dies(1, b"        import threading; threading.Thread(target=time.sleep, args=(90,)).start()\n")).on(); publish(two, 2)
want("something in the old one doesn't come to an end: the new one goes in all the same", until(lambda: r.hello().get("number") == 2), True); r.off()
if os.name == "nt": print("Not on Windows: a folder nobody may write into. The rights of a folder mean something else there.")
else:
    r = Real().on(); until(lambda: r.hello().get("number")); os.chmod(r.app, 0o555); publish(files(5), 5); until(lambda: "couldn't be put in" in r.log()); time.sleep(3)
    want("nobody may write there: the old one goes on, and it isn't tried in a circle", (r.hello().get("number"), r.log().count("putting 1.0.5 in"), tree(r.app) == one), (1, 1, True)); os.chmod(r.app, 0o755); r.off()
r = Real(two).on(); until(lambda: r.hello().get("number"))
publish(files(6), 6, APK); want("version 6 is fine again", (until(lambda: r.hello().get("number") == 6), until(lambda: "1.0.6 runs" in r.log())), (True, True))

# something is under way
code = r.do("pair"); publish(files(7), 7); until(lambda: "1.0.7 is fetched" in r.log()); time.sleep(1)
want("somebody is just being linked: it waits", (r.hello()["number"], "The code is" in code), (6, True)); r.off()
r.on(); want("the power went, and it comes up with what is there", until(lambda: r.hello().get("number") in (6, 7))); want("then 7 goes in", until(lambda: "1.0.7 runs" in r.log()), True)
publish(files(8), 8); until(lambda: r.now().get("step") == "trial"); r.off(); want("killed while the new one is on trial", r.now()["step"], "trial"); r.on()
want("it goes on trial once more, and stays", (until(lambda: "1.0.8 runs" in r.log()), r.hello()["number"], tree(r.app) == files(8)), (True, 8, True))
second = subprocess.run([sys.executable, "-I", f"{r.app}/keep.py"], env=r.env, timeout=30); want("a second keeper ends and touches nothing", (second.returncode, r.hello()["number"]), (0, 8)); r.off()

# ------------------------------------------------ the Thor gets the new app from here, and this PC has a new version of its own to put in as well
class Thor:
    """The app up to 1.3.0: whatever goes wrong once is the end of it."""
    def __init__(self, r):
        self.port, self.L = r.port, load("thors", f"{r.app}/legion.py")
        code = re.search(r"\b([A-Z]{4})[- ]?([A-Z]{4})\b", r.do("pair")).expand(r"\1\2")
        self.key = json.loads(self.ask("POST", "/pair", json.dumps({"code": code, "head": "app", "once": "x" * 16}).encode(), {"Content-Type": "application/json"})[1])["key"]

    def ask(self, method, path, body=b"", heads=None, seconds=30):
        number, when, sum_ = os.urandom(12).hex(), int(time.time() * 1000), hashlib.sha256(body).hexdigest()
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=seconds)
        try:
            c.request(method, path, body, {"Host": f"127.0.0.1:{self.port}", **(heads or {"Legion": f"app {when} {number} {sum_} {self.L.sign(self.key, method, path, when, number, sum_)}"})}); a = c.getresponse(); return a.status, a.read()
        finally:
            c.close()

    def fetch(self, pause):
        """Whether all of it came, or where it broke off."""
        got = b""
        try:
            time.sleep(pause); size = json.loads(self.ask("GET", "/app")[1])["size"]
            while len(got) < size:
                time.sleep(pause); status, data = self.ask("GET", f"/app/file?first={len(got)}&size=100000"); assert status == 200; got += data
            return "all of it" if got == APK else "something else"
        except (OSError, http.client.HTTPException, AssertionError) as problem:
            return f"broke off after {len(got)}: {type(problem).__name__}"

    def press(self, pause=.3):
        """Check for new update."""
        try:
            return json.loads(self.ask("POST", "/renew", b"{}")[1]).get("number"), self.fetch(pause)
        except (OSError, http.client.HTTPException) as problem:
            return f"no answer: {type(problem).__name__}"

    def news(self):
        """What the app hears about a new one by itself."""
        n = json.loads(self.ask("GET", "/wait?after=0&live=1&version=1.0.1")[1])
        while not n["fresh"]:
            n = json.loads(self.ask("GET", f"/wait?after={n['now']}&of={n['of']}&live=1&version=1.0.1")[1])
        return n["fresh"]


slowly = lambda n: {**files(n), "legion.py": files(n)["legion.py"].replace(b'    if what == "run":\n', b'    if what == "run":\n        time.sleep(2)\n', 1)}          # a real PC is gone for some seconds, too
seldom = lambda n: {**slowly(n), "renew.py": files(n)["renew.py"].replace(b"FIRST, EVERY, AGAIN = .1, 2, 1 ", b"FIRST, EVERY, AGAIN = 1000, 1000, 1000 ")}         # looks only when it's asked
def on_one(all_):
    publish(one, 1); r = Real(all_).on(); assert until(lambda: r.hello().get("number") == 1); return r, Thor(r)
r, thor = on_one(seldom(1)); publish(seldom(2), 2, APK)
want("one press on the Thor, and the PC has a new version for itself as well: the Thor gets all of its own", thor.press(), (2, "all of it"))
want("and then the PC puts in the one for itself, without another press", until(lambda: r.hello().get("number") == 2), True); r.off()
r, thor = on_one(seldom(1)); publish(seldom(2), 2, APK); Repo.slow = {"Legion.apk": 1.5}
want("the app takes its time to come to the PC, whose own files are there already: it answers all the same, and then hands it out", thor.press(), (2, "all of it")); Repo.slow = {}
want("then it is the PC's turn", until(lambda: r.hello().get("number") == 2), True); r.off()
r, thor = on_one(one); got = []; t = threading.Thread(target=lambda: got.extend((thor.news(), thor.fetch(.3)))); t.start(); time.sleep(.5); publish(slowly(2), 2, APK); t.join(30)
want("nobody has pressed anything: the Thor hears of it, and gets all of it", got, [2, "all of it"]); want("and then the PC goes on to the new one", until(lambda: r.hello().get("number") == 2), True); r.off()

def leaves(*asks, hears=False, first=False):
    """(seconds from what the app did last, or first, until the PC goes). asks: how long before each, and what it is. None: the PC finds the new one by itself."""
    p = pc(); p.R.HOLD, p.R.MOST, p.R.BEGIN, p.R.SOON = 1., 3., .5, .1; p.R.FIRST, p.R.EVERY, p.box.hears, did, went = 1000 if asks else 0, 1000, hears, [], []
    p.box.leave = lambda code: went.append(time.monotonic()); did.append(time.monotonic()); p.r.start()
    for pause, act in asks:
        time.sleep(pause)
        if went: break
        act(p); did.append(time.monotonic())
    until(lambda: went, 8); p.box.bye.set()
    return round(went[0] - did[1 if first else -1], 2) if went else 99
def goes(name, when, a, b): want(f"{name} ({a} to {b} s)", when if not a <= when <= b else True)
def piece(at):
    def fetches(p):
        with p.r.giving(at, 100_000) as (data, _): assert len(data) == 100_000
    return fetches
def check(who="app", has=0): return lambda p: p.r.ask(who, has)


publish(two, 2, APK)
goes("the Thor falls asleep right after the answer: the PC waits for its next word, but not for ever", leaves((0, check())), .9, 1.7)
goes("in the middle of fetching: the same, from the last piece on", leaves((0, check()), (.6, piece(0)), (.6, piece(100_000))), .9, 1.7)
goes("all of it is there: soon", leaves((0, check()), (.3, piece(0)), (.1, piece(200_000))), 0, .7)
goes("it asks again and again: there is an end to it", leaves(*[(.4, check())] * 12, first=True), 2.5, 3.8)
goes("the Thor has this one already: soon", leaves((0, check(has=2))), 0, .7)
goes("asked at the PC itself: soon", leaves((0, check("box"))), 0, .7)
goes("at the PC, while the Thor fetches: that comes first", leaves((0, check()), (.1, check("box"))), .7, 1.6)
goes("found by itself, and the Thor is off: at once", leaves(), 0, .7)
goes("found by itself, and the Thor listens: it gets a moment to begin", leaves(hears=True), .5, 1.3)


# ------------------------------------------------ what the app hears, and what free() means
publish(files(2), 2, APK); app, state = place(one); L = load("legion", f"{app}/legion.py"); L.ALONE = True; L.keep(f"{state}/settings.json", {"head": "box"}); box = L.Box(state, port=0, folder=f"{state}/docs", alone=True)
threading.Thread(target=box.run, daemon=True).start(); until(lambda: box.renew)
def signed(who, method, path, body=b""):
    import http.client
    key, number, when, sum_ = box.keys[who]["key"], os.urandom(12).hex(), int(time.time() * 1000), hashlib.sha256(body).hexdigest()
    c = http.client.HTTPConnection("127.0.0.1", box.port, timeout=20); c.request(method, path, body, {"Legion": f"{who} {when} {number} {sum_} {L.sign(key, method, path, when, number, sum_)}", "Host": f"127.0.0.1:{box.port}"})
    a = c.getresponse(); return a.status, a.read(), a.getheader("Legion-File")
for who in ("app", "go"):
    code = box.pair()["code"]; box.join({"code": code, "head": who, "once": "x" * 16})
n = json.loads(signed("app", "GET", "/wait?after=0&live=1")[1]); want("the app hears which one is there", n["fresh"], 0)
said = []; t = threading.Thread(target=lambda: said.append(json.loads(signed("app", "GET", f"/wait?after={n['now']}&of={n['of']}&live=1")[1]))); t.start(); time.sleep(.3)
want("its own number isn't known as long as it doesn't say it", box.app(), 0)
want("asked by the app", json.loads(signed("app", "POST", "/renew", b"{}")[1])["number"], 2); t.join(10); want("and its long question is answered at once", [s["fresh"] for s in said], [2])
want("the app gets it", (json.loads(signed("app", "GET", "/app")[1])["sha256"], signed("app", "GET", f"/app/file?first=0&size={len(APK)}")[1:]), (hashlib.sha256(APK).hexdigest(), (APK, f"0 {len(APK)} {len(APK)} 2")))
want("nothing beyond the end, no other words", [signed("app", "GET", "/app/file" + q)[0] for q in (f"?first={len(APK)}&size=5", "?first=-1&size=5", "?first=0&size=0", "", "?first=../x&size=1")], [416, 400, 416, 400, 400])
want("only for the app", [signed("go", m, w)[0] for m, w in (("GET", "/app"), ("GET", "/app/file?first=0&size=9"), ("POST", "/renew"))], [404] * 3)
want("the others aren't told", "fresh" in json.loads(signed("go", "GET", "/wait?after=0&quick=1")[1]), False)
signed("app", "GET", "/wait?after=0&live=1&version=1.3.0"); want("and it says it when it asks for news", (box.app(), L.version(box.app())), (30, "1.3.0"))
box.code = None; want("nothing under way", box.free())
for name, on, off in (("a copy", lambda: box.desk.jobs.update(x={"state": "going", "loud": 0, "turn": 0}), lambda: box.desk.jobs.clear()), ("somebody reads a file", lambda: setattr(box, "carried", time.monotonic()), lambda: setattr(box, "carried", -1e9)),
                      ("an errand", lambda: box.errands.update(x={"state": "working"}), lambda: box.errands.clear()), ("a question to the owner", lambda: box.errands.update(x={"state": "asking"}), lambda: box.errands.clear()), ("a device is being linked", box.pair, lambda: setattr(box, "code", None)),
                      ("a file comes in", lambda: box.landing.add("x"), box.landing.clear)):
    on(); busy = box.free(); off(); want(f"under way: {name}", (busy, box.free()), (False, True))
box.close(); web.shutdown()
want("no real service was asked for anything", os.path.exists(f"{top}/systemctl"), False)

shutil.rmtree(top, ignore_errors=True)
print(f"Legion renews itself: {tried - bad} of {tried} right." if bad else f"Legion renews itself: {tried} checks, all right.")
sys.exit(bool(bad))
