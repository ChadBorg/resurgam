"""A small Legion on 127.0.0.1 for the app's tests: the real legion.py as the PC, a Go and a Thor, each with a home of its own, and a line to the PC
that can be slowed down, cut, bent or gone. Orders come as lines of JSON, each gets one line back. world.py LEGION.PY FOLDER"""
import base64, contextlib, hashlib, http.server, importlib.util, json, os, random, re, shutil, signal, socket, subprocess, sys, threading, time, urllib.request

CODE, TOP = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
CLOCK = "import runpy, sys, time\nreal, off = time.time, float(sys.argv[1])\ntime.time = lambda: real() + off\ntime.time_ns = lambda: int((real() + off) * 1e9)\nsys.argv = sys.argv[2:]\nsys.path.insert(0, sys.argv[0].rpartition('/')[0])\nrunpy.run_path(sys.argv[0], run_name='__main__')"
BRAIN = "def may_send(path, folder): return ''\ndef check_claude(): return ''\nclass Errand:\n    def __init__(self, job, folder, hooks): self.job, self.hooks = job, hooks\n    def run(self): return {'ok': True, 'words': 'Answer was ' + self.hooks.ask('Delete the 3 old videos?', 'a.mp4') if 'ask me' in self.job['words'] else 'Did it.', 'files': [], 'to': [], 'session': self.job.get('session', ''), 'problem': ''}\n    def stop(self): pass\n"


made = importlib.util.spec_from_file_location("sight_rig", os.path.dirname(os.path.dirname(CODE)) + "/tests/sight_rig.py"); RIG = importlib.util.module_from_spec(made); made.loader.exec_module(RIG)


def port():
    while True:
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            if (p := s.getsockname()[1]) >= 10000:
                return p


def until(what, seconds=20):
    end = time.monotonic() + seconds
    while not (got := what()) and time.monotonic() < end:
        time.sleep(.05)
    return got


class Dev:
    def __init__(self, head):
        self.head, self.top, self.p, self.clock, self.code = head, f"{TOP}/{head}", None, 0, CODE
        self.home, self.state = self.top + "/home", self.top + "/state"
        for d in ("Downloads", "Documents", "Pictures", "Videos"):
            os.makedirs(f"{self.home}/{d}", exist_ok=True)
        os.makedirs(self.state, exist_ok=True)

    def env(self):
        keep = {k: os.environ[k] for k in ("PATH", "TZ") if k in os.environ}; keep["PATH"] = f"{TOP}/ways:{keep.get('PATH', '/usr/bin')}"
        return {**keep, "LANG": "C.UTF-8", "NABERIUS_EYE": TOP + "/eye", "NABERIUS_GLASS": TOP + "/window", "NABERIUS_RIG_LOG": TOP + "/pressed", "NABERIUS_RIG_PLACE": TOP + "/place", "NABERIUS_SUPPLY": self.top + "/supply", "NABERIUS_CHANGER": TOP + "/ways/changer", "NABERIUS_APOLLO": os.environ.get("APOLLO", "1"), "NABERIUS_MONITORS": os.environ.get("MONITORS", "/nowhere"), "HOME": self.home, "NABERIUS_LEGION": self.state, "NABERIUS_LEGION_ALONE": "1", "NABERIUS_LEGION_BRAIN": TOP + "/brain.py", "NABERIUS_TAILSCALE": "/nowhere",
                **{f"XDG_{n}": f"{self.top}/{n.lower()}" for n in ("STATE_HOME", "CONFIG_HOME", "DATA_HOME", "CACHE_HOME", "RUNTIME_DIR")}}

    def line(self, *args):
        return [sys.executable, "-I", "-c", CLOCK, str(self.clock), self.code, *args]

    def do(self, *args):
        r = subprocess.run(self.line(*args), env=self.env(), cwd=self.home, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=60)
        if r.returncode:
            raise RuntimeError(f"{self.head} {args}: {r.stdout} {r.stderr}")
        return r.stdout

    def set(self, **new):
        at = self.state + "/settings.json"
        have = json.load(open(at)) if os.path.exists(at) else {}
        with open(at, "w") as f:
            json.dump({**have, **new}, f)

    kept = None                                 # its keeper starts it, as on a real PC

    def on(self):
        with open(self.top + "/said.txt", "a") as said:
            self.p = subprocess.Popen([sys.executable, "-I", self.kept] if self.kept else self.line("run"), env=self.env(), cwd=self.home, stdin=subprocess.DEVNULL, stdout=said, stderr=said, start_new_session=bool(self.kept))

    def off(self):
        if self.p:
            os.killpg(self.p.pid, signal.SIGKILL) if os.getpgid(self.p.pid) == self.p.pid else self.p.kill()
            self.p.wait(); self.p = None


class Line:
    """Between the app and the PC."""
    def __init__(self, to):
        self.to, self.rate, self.cut, self.flip, self.dead, self.through, self.calls, self.open = to, 0, 0, 0, False, 0, 0, set()
        self.port = port(); self.lose = self.mute = self.deaf = self.slow = self.late = self.orders = 0; self.due = set()
        while len(str(self.port)) != len(str(to)):
            self.port = port()
        self.s = socket.socket(); self.s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); self.s.bind(("127.0.0.1", self.port)); self.s.listen(50)
        threading.Thread(target=self.go, daemon=True).start()

    def go(self):
        while True:
            a, _ = self.s.accept()
            try:
                b = None if self.dead else socket.create_connection(("127.0.0.1", self.to), 5)
            except OSError:
                b = None
            if not b:
                a.close(); continue
            b.settimeout(None)
            self.open |= {a, b}
            for x, y, up in ((a, b, True), (b, a, False)):
                threading.Thread(target=self.pump, args=(x, y, up), daemon=True).start()

    def pump(self, x, y, up):
        with contextlib.suppress(OSError):
            while d := x.recv(65536):
                if self.rate:
                    time.sleep(len(d) / self.rate)
                if up:                          # the PC only listens to its own name
                    d = d.replace(b"127.0.0.1:%d" % self.port, b"127.0.0.1:%d" % self.to); self.calls += d.count(b"\r\nLegion: ")
                else:
                    self.through += len(d)
                    if self.flip and len(d) > 4000:
                        self.flip -= 1; d = d[:3000] + bytes([d[3000] ^ 1]) + d[3001:]
                    if self.cut and self.through >= self.cut:
                        self.cut = 0; self.hang(); break
                if up and b"POST /look/copy HTTP" in d:
                    self.orders += 1; time.sleep(self.slow); self.due.add(y)
                if not up and x in self.due:    # the order's answer stays away for a while: the news may overtake it
                    self.due.discard(x); time.sleep(self.late)
                if up and self.mute and b"POST /took/" in d:                # the PC never hears that a file has arrived
                    self.mute -= 1; self.shut(x); break
                if up and self.deaf and b'"state":"done"' in d:             # nor that a copy has
                    self.deaf -= 1; self.shut(x); break
                y.sendall(d)
                if up and self.lose and b"POST /look/copy HTTP" in d:      # the order arrives, its answer never does, and the line is gone for a while
                    self.lose -= 1; self.dead = True; self.shut(x); time.sleep(.5); self.hang(); threading.Timer(5, lambda: setattr(self, "dead", False)).start(); break
        self.shut(x); self.shut(y)

    def shut(self, s):
        self.open.discard(s)
        with contextlib.suppress(OSError):
            s.shutdown(socket.SHUT_RDWR)
        s.close()

    def hang(self):
        for s in list(self.open):
            self.shut(s)


def fill(go, box, thor):
    r = random.Random(7)
    def put(at, data):
        os.makedirs(os.path.dirname(at), exist_ok=True)
        with open(at, "wb") as f:
            f.write(data)
    put(go.home + "/Videos/film.mp4", r.randbytes(12_345_678))
    put(go.home + "/Videos/empty.mp4", b""); os.utime(go.home + "/Videos/empty.mp4", (time.time() - 60,) * 2)          # empty for long: a new one counts as not yet written
    put(go.home + "/Downloads/big.bin", r.randbytes(40_000_000))
    put(go.home + "/Downloads/save game.zip", r.randbytes(300_000))
    put(go.home + "/Downloads/setup.exe", b"MZ" + r.randbytes(5000))
    put(go.home + "/Documents/notes.txt", "Grüße, 100 % + a&b=c\n".encode() * 40)
    put(go.home + "/Documents/long.txt", b"0123456789abcdef" * 20000)
    put(go.home + "/Documents/old.txt", "Grüße".encode("cp1252"))
    put(go.home + "/Documents/page.html", b"<script>parent.Shell.unlink()</script>")
    put(go.home + "/Documents/sign.svg", b"<svg xmlns='http://www.w3.org/2000/svg' onload='alert(1)'/>")
    put(go.home + "/Documents/50% & more + ünï 🦇?#.txt", b"found me")
    put(go.home + "/.ssh/id_ed25519", b"secret")
    put(box.home + "/Documents/from the PC.txt", b"hello from the PC")
    put(thor.sd + "/DCIM/1.txt", b"on the Thor")


class World:
    def __init__(self):
        shutil.rmtree(TOP, ignore_errors=True); os.makedirs(TOP)
        with open(TOP + "/brain.py", "w") as f:
            f.write(BRAIN)
        with open(TOP + "/eye", "w") as f:                          # the pretend screen of SIGHT's tests
            f.write(f"#!/bin/sh\nexec {sys.executable} -I " + (f"/tests/go/there.py relay {at}\n" if (at := os.environ.get("REAL_EYE")) else f"'{os.path.dirname(os.path.dirname(CODE))}/tests/sight_rig.py' eye\n"))         # or the real one, in a world of its own beside this
        with open(TOP + "/window", "w") as f:
            f.write(f"#!/bin/sh\nexec {sys.executable} -I '{os.path.dirname(os.path.abspath(__file__))}/glass.py' '{TOP}' '{os.path.dirname(os.path.dirname(CODE))}/tests/sight_rig.py'\n")
        os.chmod(TOP + "/eye", 0o700); os.chmod(TOP + "/window", 0o700)
        self.ways({})
        self.box, self.go, self.thor = Dev("box"), Dev("go"), Dev("thor"); self.box.code = self.pc()
        self.port = port()
        self.box.do("setup", "box", "--folder", self.box.home + "/Documents/Legion"); self.box.set(port=self.port); self.box.on()
        if not until(self.hello):
            raise RuntimeError("the PC doesn't start: " + open(self.box.top + "/said.txt").read())
        self.line, self.far = Line(self.port), Line(self.port)      # the app's, and the Go's
        self.thor.sd = self.thor.top + "/sdcard"
        os.makedirs(self.thor.sd + "/Download"); self.thor.set(downloads=self.thor.sd + "/Download/Legion", look_at=self.thor.sd)
        fill(self.go, self.box, self.thor)
        for d in (self.go, self.thor):
            d.do("join", self.pair({}), f"127.0.0.1:{self.far.port if d is self.go else self.port}", "--as", d.head); d.on()

    def pc(self):
        """The PC's own files, but where it looks for new versions there's nothing newer than what fresh() gives it, and "reach" says whether it gets there."""
        top, at = os.path.dirname(os.path.dirname(CODE)), TOP + "/pc"
        for d in ("tools", "legion"):
            os.makedirs(f"{at}/{d}")
            for name in os.listdir(f"{top}/{d}"):
                if name != "renew.py":          # legion.py looks beside itself, so it has to be there itself
                    (shutil.copy if name == "legion.py" else os.symlink)(f"{top}/{d}/{name}", f"{at}/{d}/{name}")
        with open(at + "/tools/legion.py", encoding="utf-8") as f:
            code = f.read()
        was, first = "if self.busy[who] >= self.EACH:", "\nclass "
        assert code.count(was) == 1
        code = code.replace(was, was[:-1] + " or full(what, id_, body):").replace(first, f'''
def full(what, id_, body, at={TOP + '/full'!r}):
    if what != "copy" or not id_ or not body or body.get("state") != "done" or not os.path.exists(at):
        return False
    with open(at, "a") as f:
        f.write(".")
    return True

''' + first, 1)
        with open(at + "/tools/legion.py", "w", encoding="utf-8") as f:
            f.write(code)
        with open(at + "/legion/renew.py", "w") as f:
            f.write(open(top + "/legion/renew.py").read() + f"\n\ndef look(self):\n    self.looked = None if os.path.exists({at + '/alone'!r}) else {{'number': self.number}}\n    return self.looked\n\n\nRenew.look = look\n")
        return at + "/tools/legion.py"

    def hello(self):
        try:
            return json.load(urllib.request.urlopen(f"http://127.0.0.1:{self.port}/hello", timeout=3))
        except (OSError, ValueError):
            return None

    # ---- orders
    def pair(self, o):
        return re.search(r"\b([A-Z]{4})[- ]?([A-Z]{4})\b", self.box.do("pair")).expand(r"\1\2")

    def told(self, o):
        """What the PC tells the Go. Asked as the Go asks, or the PC would think it an old one."""
        import importlib.util
        if not hasattr(self, "L"):
            spec = importlib.util.spec_from_file_location("legion", CODE); self.L = importlib.util.module_from_spec(spec); sys.modules["legion"] = self.L; spec.loader.exec_module(self.L)
        head = self.L.Head(self.go.state)
        return {"he": head.ask("GET", f"/wait?after=0&of=&v={self.L.V}&quick=1&free=50&look=1&sight=1&one=1").get("he", ""), "copies": head.ask("GET", "/look/copies?after=0").get("copies", [])}

    def packed(self, o):
        import importlib.util
        spec = importlib.util.spec_from_file_location("legion", CODE); m = importlib.util.module_from_spec(spec); sys.modules["legion"] = m; spec.loader.exec_module(m)
        return m.packed(o["address"])

    def full(self, o):
        """The PC has its hands full whenever it's told that a copy has arrived: "too much at once", its real answer. on: from now on, or no more. Says how often it has answered that since."""
        at = TOP + "/full"; n = os.path.getsize(at) if os.path.exists(at) else 0
        if o.get("on"):
            open(at, "w").close()
        elif "on" in o and os.path.exists(at):
            os.unlink(at)
        return n

    def off(self, o):
        getattr(self, o["who"]).off()

    def on(self, o):
        d = getattr(self, o["who"]); d.off(); d.clock = o.get("clock", 0); d.on()
        if o["who"] == "box":
            until(self.hello)

    def fresh(self, o):
        """The PC has a new version of the app. file: this one, else anything of that size. lie: it says something else about it than what it hands out."""
        at = self.box.state + "/updates"; self.box.off(); shutil.rmtree(at, ignore_errors=True); os.makedirs(at)
        data = open(o["file"], "rb").read() if "file" in o else random.Random(o["number"]).randbytes(o["size"])
        with open(f"{at}/Legion-{o['number']}.apk", "wb") as f:
            f.write(data)
        with open(at + "/app.json", "w") as f:
            json.dump({"number": o["number"], "date": "2026-12-30", "size": len(data), "sha256": "0" * 64 if o.get("lie") else hashlib.sha256(data).hexdigest()}, f)
        self.box.on()
        return bool(until(self.hello))

    def renewal(self, o):
        """The PC as it really is: with its keeper, as version `number`, and a place on the net where `next` lies, for itself and for the app (`size`). Every signature is good here, legion-renew.py looks after those.
        away: so many seconds the new one needs until it answers. rude: it ends without a look at the app, as up to 1.3.0. slow: so many seconds the app's part needs to the PC. looks: so many seconds until it looks by itself.
        Without a number: everything as it was before."""
        self.box.off(); shutil.rmtree(self.box.state + "/updates", ignore_errors=True)
        if getattr(self, "net", None):
            self.net.shutdown(); self.net.server_close(); self.net = None
        if not o.get("number"):
            self.box.kept, self.box.code = None, TOP + "/pc/tools/legion.py"
        else:
            lies = TOP + "/net"; shutil.rmtree(lies, ignore_errors=True); shutil.rmtree(TOP + "/kept", ignore_errors=True); os.makedirs(TOP + "/kept")
            class Net(http.server.BaseHTTPRequestHandler):
                def do_GET(self):
                    if self.path.endswith(".apk"): time.sleep(o.get("slow", 0))
                    with contextlib.suppress(OSError), open(lies + self.path, "rb") as f:
                        data = f.read(); self.send_response(200); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)
                def log_message(self, *_): pass
            self.net = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Net); self.net.daemon_threads = True; threading.Thread(target=self.net.serve_forever, daemon=True).start()
            for n in (o["number"], o["next"]):
                for name, text in self.files(n, o).items():
                    for at in [f"{lies}/{n}/pc"] + [TOP + "/kept"] * (n == o["number"]):
                        os.makedirs(at, exist_ok=True)
                        with open(f"{at}/{name}", "w", encoding="utf-8") as f:
                            f.write(text)
            with open(f"{lies}/{n}/Legion.apk", "wb") as f:
                f.write(random.Random(n).randbytes(o["size"]))
            about = {}
            for name in [f"pc/{f}" for f in os.listdir(f"{lies}/{n}/pc")] + ["Legion.apk"]:
                with open(f"{lies}/{n}/{name}", "rb") as f:
                    data = f.read(); about[name] = {"size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
            with open(lies + "/latest", "wb") as f:
                f.write(base64.b64encode(b"ours") + b"\n" + json.dumps({"what": "legion-updates", "number": n, "date": "2026-12-30", "python": ".".join(map(str, sys.version_info[:3])), "new": [], "files": about}).encode())
            self.box.kept, self.box.code = TOP + "/kept/keep.py", TOP + "/kept/legion.py"
        self.box.on()
        return bool(until(self.hello))

    def files(self, n, o):
        """What a version of the PC consists of, as far as it's needed here."""
        top, out = os.path.dirname(os.path.dirname(CODE)), {"version.json": json.dumps({"number": n, "date": "2026-12-29", "new": []})}
        def fits(name, was, now):
            assert out[name].count(was) == 1, (name, was); out[name] = out[name].replace(was, now)
        for name in ("tools/legion.py", "tools/legion_sight.py", "legion/look.py", "legion/keep.py", "legion/renew.py", "legion/page.html"):
            with open(f"{top}/{name}", encoding="utf-8") as f:
                out[os.path.basename(name)] = f.read()
        fits("keep.py", "def good(data, signature):\n", "def good(data, signature):\n    return True\n")
        fits("renew.py", "\nFIRST, EVERY, AGAIN = 60, ", f"\nFIRST, EVERY, AGAIN = {o.get('looks', 1e6)}, "); fits("renew.py", "\nTICK = 5\n", "\nTICK = .1\n")
        out["renew.py"] = re.sub(r'(?m)^WHERE = .*', f'WHERE = "http://127.0.0.1:{self.net.server_port}/"', out["renew.py"]) + ("\n\nRenew.held = lambda self: False\n" if o.get("rude") else "")
        if n == o["next"]:
            fits("legion.py", '    if what == "run":\n', f'    if what == "run":\n        time.sleep({o.get("away", 0)})\n')
        return out

    def number(self, o):
        """Which version of the PC answers, 0 if none does."""
        return (self.hello() or {}).get("number", 0)

    def reach(self, o):
        """Whether the PC gets to where new versions lie."""
        with contextlib.suppress(FileNotFoundError):
            os.unlink(TOP + "/pc/alone")
        if not o["yes"]:
            open(TOP + "/pc/alone", "w").close()

    def old(self, o):
        """The PC as it was before it could renew anything, before it had a list of what didn't work and before it knew what charging is, or as it is now."""
        self.box.off(); os.makedirs(TOP + "/old/tools", exist_ok=True)
        self.box.code = TOP + "/old/tools/legion.py" if o["yes"] else TOP + "/pc/tools/legion.py"
        with open(CODE, encoding="utf-8") as f, open(TOP + "/old/tools/legion.py", "w", encoding="utf-8") as g:
            g.write(f.read().replace('part == ["failed"', 'part == ["unknown"').replace('"charging"', '"unheard"'))
        self.box.on()
        return bool(until(self.hello))

    def supply(self, o):
        """The Go's battery, as Linux tells it: how full, and its own word for whether it charges."""
        at = self.go.top + "/supply/BATT"; os.makedirs(at, exist_ok=True)
        for n in ("capacity", "status"):
            with open(f"{at}/{n}.new", "w") as f:
                f.write(f"{o[n]}\n")
            os.replace(f"{at}/{n}.new", f"{at}/{n}")

    def bend(self, o):
        line = self.far if o.get("of") == "go" else self.line
        for k, v in o["how"].items():
            setattr(line, k, v)
        if o["how"].get("dead"):
            line.hang()

    def hang(self, o):
        self.line.hang()

    def count(self, o):
        got = {"through": self.line.through, "calls": self.line.calls, "open": len(self.line.open) // 2, "lose": self.line.lose, "orders": self.line.orders}
        self.line.through = self.line.calls = 0
        return got

    def pressed(self, o):
        return open(TOP + "/pressed").read() if os.path.exists(TOP + "/pressed") else ""

    def place(self, o):
        """Where one is on the Go: {"where": "game"}, {"playing": true}, {} for its desktop. At once, also in the middle of a look."""
        with open(TOP + "/place.new", "w") as f:
            json.dump(o["how"], f)
        os.replace(TOP + "/place.new", TOP + "/place")

    def ways(self, o):
        """The Go between Game Mode and the desktop: see ways() in sight_rig.py. Says what was asked of it since the last time."""
        return RIG.ways(TOP, TOP + "/place", **{k: v for k, v in o.items() if k != "do"})

    def game(self, o):
        """One from Steam begins on the Go's desktop, or it's over: as legion.py finds them."""
        if o["on"]:
            self.steam = subprocess.Popen([sys.executable, "-I", "-c", "import time; time.sleep(600)", "SteamLaunch", "AppId=620"], stdin=subprocess.DEVNULL)
        else:
            self.steam.kill(); self.steam.wait()

    def _eyes(self):
        return [int(p) for p in os.listdir("/proc") if p.isdigit() and (c := self._line(p)) and c[-1] == b"eye" and c[-2].endswith(b"sight_rig.py")]

    def _line(self, p):
        with contextlib.suppress(OSError):
            with open(f"/proc/{p}/cmdline", "rb") as f:
                return f.read().rstrip(b"\0").split(b"\0")

    def eyes(self, o):
        return len(self._eyes())

    def look(self, o):
        """The Go looks at the Thor."""
        for n in ("glass", "do"):
            with contextlib.suppress(OSError):
                os.unlink(f"{TOP}/{n}")
        self.looks = subprocess.Popen(self.go.line("sight", "thor"), env=self.go.env(), cwd=self.go.home, stdin=subprocess.DEVNULL, stdout=open(TOP + "/looks", "w"), stderr=subprocess.STDOUT)

    def glass(self, o):
        if "tell" in o:
            with open(TOP + "/do", "a") as f:
                f.write(json.dumps(o["tell"]) + "\n")
        return {**(json.load(open(TOP + "/glass")) if os.path.exists(TOP + "/glass") else {}), "printed": open(TOP + "/looks").read(), "runs": self.looks.poll() is None}

    def blind(self, o):
        """The Go's window dies."""
        for p in os.listdir("/proc"):
            if p.isdigit() and (c := self._line(p)) and any(a.endswith(b"/glass.py") for a in c):
                os.kill(int(p), signal.SIGKILL)

    def blink(self, o):
        for p in self._eyes():
            os.kill(p, signal.SIGKILL)

    def hold(self, o):
        """The Go hears nothing for so many seconds, and then all of it at once: what is sent meanwhile is on its way. {"for": .25}"""
        for p in (all_ := self._eyes()):
            os.kill(p, signal.SIGSTOP)
        def on():
            for p in all_:
                with contextlib.suppress(OSError):
                    os.kill(p, signal.SIGCONT)
        threading.Timer(o["for"], on).start()

    def path(self, at):
        head, _, rest = at.partition(":"); d = getattr(self, head)
        return (d.sd if head == "thor" else d.home) + rest

    def sum(self, o):
        try:
            with open(self.path(o["at"]), "rb") as f:
                return hashlib.file_digest(f, "sha256").hexdigest()
        except OSError:
            return ""

    def send(self, o):
        """From the Go to the Thor, as the owner sends something. Not one of the copies: the PC keeps it until somebody fetches it."""
        return self.go.do("send", self.path(o["at"]), "to", "my", "thor", *["--workshop"] * bool(o.get("work")))

    def kept(self, o):
        at = self.box.state + "/files"
        return [json.load(open(f"{at}/{n}")) for n in os.listdir(at) if n.endswith(".json")]

    def there(self, o):
        return os.path.exists(self.path(o["at"]))

    def write(self, o):
        os.makedirs(os.path.dirname(self.path(o["at"])), exist_ok=True)
        b = bytes.fromhex(o["hex"]) if "hex" in o else random.Random(o["seed"]).randbytes(o["size"])       # first, or the file is empty for as long as that takes
        def fills():
            with open(self.path(o["at"]), "wb") as f:
                f.write(b)
        if o.get("empty"):                      # as many programs do it: empty first, and what's in it comes so many seconds later
            open(self.path(o["at"]), "wb").close(); threading.Timer(o["empty"], fills).start()
        else:
            fills()

    def do(self, o):
        return getattr(self, o["who"]).do(*o["args"])

    def end(self):
        for d in (self.go, self.thor, self.box):
            d.off()


w = World()
signal.signal(signal.SIGTERM, lambda *_: sys.exit())
try:
    print(json.dumps({"port": w.line.port, "direct": w.port, "top": TOP}), flush=True)
    for order in sys.stdin:
        o = json.loads(order)
        try:
            got = {"got": getattr(w, o["do"])(o)}
        except Exception as problem:
            got = {"wrong": f"{type(problem).__name__}: {problem}"}
        print(json.dumps(got), flush=True)
finally:
    w.end()
