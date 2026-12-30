#!/usr/bin/python3 -I
"""Every device sees the screen of every other: the introduction, the line, the window on the PC. With pretend screens, all on this computer. Beside legion-see.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from legion_rig import *
import base64, io, logging, secrets, signal
import sight_rig as R
S = R.S
os.environ["NABERIUS_EYE"] = os.path.join(here, "sight_rig.py")
GO = f"{top}/eye"                            # legion-eye, pretending
put(GO, f"#!/bin/sh\nexec python3 -I '{here}/sight_rig.py' eye\n"); os.chmod(GO, 0o700); os.environ["NABERIUS_EYE"] = GO
S.APOLLO = L.sight.APOLLO = 1                # none is running, until a test says so


class Log(logging.Handler):
    """What stands in the log of the Go: the service's, and the window's."""
    def __init__(self):
        super().__init__(); self.all = []; logging.getLogger("legion").addHandler(self); logging.getLogger("legion").setLevel(logging.INFO)

    def emit(self, r):
        self.all.append(r.getMessage())

    def looks(self, of):
        return [x for x in self.all if x.startswith(f"look: {of}")]


def eyes():
    r = subprocess.run(["pgrep", "-f", f"{here}/sight_rig.py eye"], capture_output=True, text=True)
    return len(r.stdout.split())


def window(w, me, see="go", **more):
    """One that looks, as the app does it: opens its port first, then asks."""
    g = R.Glass()
    r = me.ask("POST", "/sight", {"id": g.id, "see": see, "port": g.port, "can": {"codecs": ["hevc", "h264"], "w": 1920, "h": 1080, "fps": 60}, **more})
    g.key = S.folded(bytes.fromhex(r["seal"]), me.key, g.id, me.head)
    return g, r


def state(me, g, *wanted, seconds=8):
    return until(lambda: (r := me.ask("GET", f"/sight/{g.id}"))["state"] in wanted and r, seconds)


class Page:
    """Our window on the PC, without a browser: the same line, the same secret."""
    def __init__(self, w, word, host=None, origin=None, hello=True):
        self.s = socket.create_connection(("127.0.0.1", w.port), 5); own = f"127.0.0.1:{w.port}"; key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(f"GET /sight/page HTTP/1.1\r\nHost: {host or own}\r\nOrigin: {origin or 'http://' + own}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
        self.first = S.one_line(self.s, 500); self.right = False
        while line := S.one_line(self.s, 500).strip():
            self.right = self.right or line == "Sec-WebSocket-Accept: " + S.Web.answer(key)
        if " 101 " in self.first and hello:
            self.say(json.dumps({"page": word, "can": {"codecs": ["h264"], "w": 2560, "h": 1440, "fps": 60}}).encode(), 1)

    def say(self, data, kind=2):
        mask = os.urandom(4); size = len(data)
        self.s.sendall(bytes([0x80 | kind]) + (bytes([0x80 | size]) if size < 126 else struct.pack(">BH", 254, size)) + mask + bytes(c ^ mask[i & 3] for i, c in enumerate(data)))

    def hear(self):
        a, b = S.all_of(self.s, 2); size = b & 127
        size = size if size < 126 else int.from_bytes(S.all_of(self.s, 2 if size == 126 else 8), "big")
        return a & 15, bytes(S.all_of(self.s, size))


# ------------------------------------------------------------------ the line by itself
def pair(id_=None, key=None, other=None, both=True):
    """A source and a window on one line: (what the source met, what the window met)."""
    a, b = socket.socketpair(); id_ = id_ or secrets.token_hex(16); key = key or os.urandom(32); met = [None, None]
    def run(n, f, sock, k):
        try:
            f(sock, id_, k, 1)
        except (OSError, ValueError) as problem:
            met[n] = type(problem).__name__; sock.close()
    t = [threading.Thread(target=run, args=(0, S.greet, a, key)), threading.Thread(target=run, args=(1, S.welcome, b, other or key))]
    [x.start() for x in t]; [x.join() for x in t]
    a.close(); b.close()
    return met


def line_proves_both():
    want("two that know the key", pair(), [None, None])
    want("another key: both refuse", all(pair(other=os.urandom(32))), True)
    # the source doesn't say a word about the picture before the window has proven itself
    a, b = socket.socketpair(); told = []
    t = threading.Thread(target=no2, args=(R.seen, a, "0" * 32, os.urandom(32), lambda **w: told.append(w))); t.start()
    hello = S.one_line(b); b.sendall(b"f" * 32 + b" " + b"0" * 64 + b"\n"); t.join(3)
    want("a wrong window hears only the greeting", (hello.split()[:3], b.recv(100), told), (["LEGION", "SIGHT", "1"], b"", []))
    # one's own greeting sent back proves nothing
    a, b = socket.socketpair(); id_, key = secrets.token_hex(16), os.urandom(32); met = []
    t = threading.Thread(target=lambda: met.append(no2(S.welcome, a, id_, key, 1))); t.start()
    b.sendall(f"LEGION SIGHT 1 {id_} {'a' * 32}\n".encode()); mac = S.one_line(b).split()[1]; b.sendall(mac.encode() + b"\n"); t.join(3)
    want("the window's own proof sent back", met, ["Broken"])
    # a letter now and then doesn't keep the window busy: the time counts for the whole greeting
    for side in (S.welcome, S.greet):
        a, b = socket.socketpair(); met = []; begun = time.monotonic(); t = threading.Thread(target=lambda: met.append(no2(side, a, id_, key, 1))); t.start()
        while t.is_alive() and time.monotonic() - begun < 4:
            b.sendall(b"L"); t.join(.3)
        want(f"a slow stranger ({side.__name__})", (len(met), time.monotonic() - begun < 1.6), (1, True)); a.close(); b.close()


def no2(what, *args):
    try:
        what(*args); return "fine"
    except (OSError, ValueError) as problem:
        return type(problem).__name__


def line_has_limits():
    def one(data, may=S.SENT):
        a, b = socket.socketpair(); a.sendall(data); a.close()
        try:
            return S.hear(b, may)[0]
        except (OSError, struct.error) as problem:
            return type(problem).__name__
        finally:
            b.close()
    want("a picture", one(S.record(S.PICTURE, b"x")), S.PICTURE)
    want("a picture of a gigabyte is refused unread", one(S.HEAD.pack(S.PICTURE, 0, 0, 1 << 30, 0)), "Broken")
    want("buttons from the wrong end", one(S.record(S.PAD, bytes(14))), "Broken")
    want("a picture from the one that looks", one(S.record(S.PICTURE, b"x"), S.WANTED), "Broken")
    want("a new small thing is skipped", one(S.record(99, b"x") + S.record(S.WORD, b"{}")), S.WORD)
    want("cut off in the middle", one(S.HEAD.pack(S.PICTURE, 0, 0, 10, 0) + b"abc"), "Broken")


def line_keeps_quick():
    """A window that is too slow gets fewer pictures, not older ones."""
    a, b = socket.socketpair(); id_, key = secrets.token_hex(16), os.urandom(32); g = R.Glass(id_, key); g.sock = b
    out = []; t = threading.Thread(target=lambda: out.append(R.seen(a, id_, key))); t.start()
    S.welcome(b, id_, key)
    g.look(4, slow=.03)                     # 33 a second at most, 60 are made
    b.close(); t.join(5)
    late = sorted(g.lag)
    want("left some out", out[0][1] > 20, True)
    want("never much older than the limit", late[int(len(late) * .9)] < 400, True)


# ------------------------------------------------------------------ the introduction
def app_sees_go():
    w = World("sees", "go", "thor"); app = w.app(); begun = time.monotonic()
    os.environ["NABERIUS_RIG_LOG"] = f"{top}/pressed"
    g, r = window(w, app)
    want("the words at once", (r["engine"], r["state"], r["words"]), ("line", "calling", "Your Go is opening its screen."))
    want("the key doesn't travel open", g.key.hex() not in json.dumps(r), True)
    g.let_in(8); took = time.monotonic() - begun
    want("there within a second", took < 1, True)
    g.look(2); m = g.result()
    want("pictures come evenly", m["pictures"] > 100 and m["lag of the slow ones"] < 40, True)
    want("the PC knows that it's on", state(app, g, "on")["words"], "")
    g.say(S.PAD, struct.pack(">IhhhhBB", 1, 0, -32768, 0, 0, 0, 255)); g.say(S.TEXT, "déjà".encode())
    want("buttons and words arrive", until(lambda: (get(f"{top}/pressed") or b"").decode().split("\n")[:2] == ["16 " + struct.pack(">IhhhhBB", 1, 0, -32768, 0, 0, 0, 255).hex(), "21 " + "déjà".encode().hex()]), True)
    listed = app.ask("GET", "/sight")
    want("who can be seen", [(d["head"], d["state"]) for d in listed["devices"]], [("box", "engine"), ("go", "on")])
    g.sock.close()
    r = state(app, g, "over")
    want("the window closes: over, and nothing to complain about", (r["why"], r["words"]), ("left", ""))
    want("and no eye is left", until(lambda: not eyes()), True)
    if "-v" in only:
        print("      ", m, f"open after {took * 1000:.0f} ms")
    w.close()


def ends_from_every_side():
    w = World("ends", "go", "thor"); app = w.app(); go = f"{w.at}/go/state/settings.json"
    def begin():
        g, _ = window(w, app); g.let_in(8); g.look(.3); state(app, g, "on"); return g
    def gone(g):
        try:
            g.look(4); return False
        except OSError:
            return True
    g = begin(); L.keep(go, {**L.read(go), "sight": False}); w.heads["go"].poke()
    want("closed there in the middle of it", (gone(g), state(app, g, "over")["words"]), (True, "Your Go closed its screen."))
    want("and it stays closed", until(lambda: no(window, w, app) == "closed"), True)
    L.keep(go, {k: v for k, v in L.read(go).items() if k != "sight"}); w.heads["go"].poke()
    want("open again", until(lambda: (r := app.ask("GET", "/sight"))["devices"][1]["state"] == "on"), True)
    L.keep(go, {**L.read(go), "look": False}); w.heads["go"].poke()
    want("\"legion look off\" closes the screen, too", until(lambda: no(window, w, app) == "closed"), True)
    L.keep(go, {k: v for k, v in L.read(go).items() if k != "look"}); w.heads["go"].poke()
    until(lambda: app.ask("GET", "/sight")["devices"][1]["state"] == "on")
    g = begin(); app.ask("POST", f"/sight/{g.id}", {"state": "over"})
    want("over by the app's word alone", (gone(g), state(app, g, "over")["why"]), (True, "left"))
    a = begin(); b = begin()
    want("the newest look counts", (gone(a), state(app, a, "over")["why"], no2(b.look, .3)), (True, "left", "fine"))
    w.box.unpair("app", True)
    want("unlinked in the middle of it: dark at once", gone(b), True)
    want("no eye is left", until(lambda: not eyes()), True)
    w.close()


def line_dies():
    w = World("dies", "go", "thor"); app = w.app()
    g, _ = window(w, app); g.let_in(8); g.look(.3)
    begun = time.monotonic()                # the window stands still, as when its device falls asleep: the line stays open, nobody says anything
    want("silence is noticed within its time", (until(lambda: not eyes(), 9), 3 < time.monotonic() - begun < 8), (True, True))
    want("and said", state(app, g, "over")["state"], "over")
    g, _ = window(w, app); g.let_in(8); g.look(.3)
    subprocess.run(["pkill", "-9", "-f", f"{here}/sight_rig.py eye"])
    want("the eye falls over: said, too", state(app, g, "over")["words"], "The line broke.")
    g, _ = window(w, app); g.let_in(8); g.look(.3); w.sleep("go")
    want("the Go's service ends: the eye with it", until(lambda: not eyes(), 5), True)
    w.close()


def nobody_there():
    w = World("nobody", "go", "thor"); app = w.app()
    want("the app isn't open on the Thor: Termux rings", (lambda r: (r["state"], r["words"]))(window(w, w.heads["go"], "thor")[1]), ("asking", "Look at your Thor and touch the message there."))
    g, _ = window(w, app); g.ear.close()    # nobody listens there any more
    want("the window is gone before it was called", state(app, g, "over")["why"], "unreached")
    w.vanish("go"); w.box.last.pop("go", None)
    want("off", no(window, w, app), "off")
    w.back("go"); w.heads["go"].sight.take = lambda sights: None; w.heads["go"].poke()      # it fell asleep a moment ago, and the PC doesn't know yet
    w.box.sights.HEAR = .5; g, _ = window(w, app)
    want("asleep, and nobody knew", state(app, g, "over")["words"], "Your Go doesn't answer. Perhaps it has just gone to sleep.")
    want("the PC without Apollo", no(app.ask, "POST", "/sight", {"id": secrets.token_hex(16), "see": "box"}), "engine")
    w.close()


def pc_is_seen():
    """The PC's screen comes from Apollo. Legion only says where, and keeps the sign."""
    ear = socket.create_server(("127.0.0.1", 0)); os.environ["NABERIUS_APOLLO"] = str(ear.getsockname()[1])
    w = World("pc", "thor"); app = w.app(); signs = [""]; x = w.box.sights; x.sign = types.SimpleNamespace(set=lambda words: words == signs[-1] or signs.append(words)); x.OFTEN = .02
    sends, real, L.sight.streaming = [False], L.sight.streaming, lambda: sends[0]; t = threading.Thread(target=x.watch, daemon=True); t.start()
    id_ = secrets.token_hex(16); r = app.ask("POST", "/sight", {"id": id_, "see": "box"})
    want("Moonlight's engine, and no key", (r["engine"], r["state"], "seal" in r), ("moonlight", "ready", False))
    app.ask("POST", f"/sight/{id_}", {"state": "on"}); app.ask("POST", f"/sight/{id_}", {"state": "on"})
    two, real2 = {"monitors": [[1280, 720, 2], [800, 1000, 1]], "pointer": 1, "main": 0}, L.sight.monitors; L.sight.monitors = lambda: two; ask = lambda d=app, **more: d.ask("POST", f"/sight/{id_}", {"state": "on", **more})
    want("the PC's monitors, asked for by the one who looks", [ask(monitors=True).get(k) for k in (*two, "state")], [*two.values(), "on"])
    want("nobody asked, or not like that", ["monitors" in ask(), "monitors" in ask(monitors=1), "monitors" in app.ask("GET", f"/sight/{id_}")], [False] * 3)
    L.sight.monitors = lambda: {}; want("Windows doesn't say", "monitors" in ask(monitors=True), False); L.sight.monitors = lambda: two
    want("another device, and the PC itself, don't get them", [no(ask, w.heads["thor"], monitors=True), "monitors" in w.boxed().ask("GET", f"/sight/{id_}")], ["nothing", False]); L.sight.monitors = real2
    sends[0] = True; time.sleep(.2)
    want("the sign on the PC, once", signs, ["", "Seen on your Thor"])
    x.SAY = .2; time.sleep(.4); app.ask("GET", "/sight"); time.sleep(.2)
    want("nobody says that they still look, but Apollo still sends: the sign stays", signs, ["", "Seen on your Thor", "Seen from afar"])
    sends[0] = False; want("no picture any more, no sign", until(lambda: signs[-1] == ""), True)
    del signs[1:]; sends[0] = True; want("somebody out of Apollo's own list, who says nothing to us", until(lambda: signs == ["", "Seen from afar"]), True); sends[0] = False; until(lambda: signs[-1] == "")
    pages, L.sight.show_page = [], lambda at: pages.append(at)
    r = app.ask("POST", "/sight/pair", {"pin": "0417", "name": "x"})
    want("Apollo's page opens on the PC, with the digits said", (pages, "0417" in r["words"], no(app.ask, "POST", "/sight/pair", {"pin": "0417"}), no(app.ask, "POST", "/sight/pair", {"pin": "4 & calc"})), (["https://localhost:2/pin"], True, "busy", "pin"))
    del pages[:]; words = w.box.unpair("app", True)["words"]
    want("unlinked: Apollo still knows it, said first", (pages, words.startswith("Now throw it out of Apollo, too"), "isn't part of the Legion any more" in words), (["https://localhost:2/pin"], True, True))
    app = w.app()
    at = f"{w.at}/box/state/settings.json"; L.keep(at, {**L.read(at), "sight": False})
    want("the PC closed", no(app.ask, "POST", "/sight", {"id": secrets.token_hex(16), "see": "box"}), "closed")
    os.environ.pop("NABERIUS_APOLLO"); ear.close(); w.close(); t.join(2); L.sight.streaming = real


def pc_counts():
    """What Windows says about its monitors, with a Windows made of paper: the right shapes go in and out, more it can't prove."""
    import ctypes
    from ctypes import wintypes as t
    class Call:
        def __init__(self, run): self.run = run
        def __call__(self, *a): return self.run(*a)
    here = types.SimpleNamespace(all=[], at=(0, 0), clip=None, dpi=[])
    def each(_, __, one, x):
        return all(one(i + 1, None, ctypes.byref(t.RECT(*m[:4])), x) for i, m in enumerate(here.all)) or 1
    def info(h, p):
        m = here.all[h - 1]; p._obj.all = t.RECT(*m[:4]); p._obj.name = "\\\\.\\DISPLAY" + str(m[4])
        return p._obj.size == ctypes.sizeof(p._obj)
    def cursor(p):
        if here.at: p._obj.x, p._obj.y = here.at
        return bool(here.at)
    def clip(p):
        l, o, r, u = here.clip or (min(m[0] for m in here.all), min(m[1] for m in here.all), max(m[2] for m in here.all), max(m[3] for m in here.all)); p._obj.left, p._obj.top, p._obj.right, p._obj.bottom = l, o, r, u
        return 1
    user = types.SimpleNamespace(EnumDisplayMonitors=Call(each), GetMonitorInfoW=Call(info), GetCursorPos=Call(cursor), GetClipCursor=Call(clip), SetThreadDpiAwarenessContext=Call(lambda x: here.dpi.append(x.value if hasattr(x, "value") else x) or 7))
    S, was, play = L.sight, L.sight.os, L.sight.in_a_game; S.in_a_game = lambda ours=False: here.alone if ours else here.game; here.game = here.alone = False; S.os = types.SimpleNamespace(**{**vars(os), "name": "nt"}); ctypes.WinDLL, ctypes.WINFUNCTYPE = lambda name: user, ctypes.CFUNCTYPE
    try:
        steam = {"RunningAppID": 0, "pid": 4711}; here.runs = {4711: "C:\\Program Files (x86)\\Steam\\Steam.exe", 4712: "C:\\Windows\\notepad.exe"}; plays = lambda: S.monitors()["plays"]
        class Key(contextlib.nullcontext): pass
        def value(_, what):
            if what not in steam: raise FileNotFoundError
            return steam[what], 4
        def named(p, _, name, __): name.value = here.runs[p.value]; return 1
        sys.modules["winreg"] = types.SimpleNamespace(HKEY_CURRENT_USER=1, OpenKey=lambda k, name: Key(name), QueryValueEx=value)
        user.OpenProcess, user.QueryFullProcessImageNameW, user.CloseHandle = Call(lambda _, __, pid: pid if pid in here.runs else 0), Call(named), Call(lambda *_: 1)
        says = lambda: (lambda w: ([m[:2] for m in w["monitors"]], [m[2] for m in w["monitors"]], w["main"], w["pointer"]))(S.monitors()); sizes = [[1920, 1080], [2560, 1440]]
        here.all = [(2560, 86, 4480, 1166, 1), (0, 0, 2560, 1440, 2)]; here.at = (100, 100); want("two, the main one named second", says(), (sizes, [1, 2], 1, 1))
        here.at = (2560, 86); want("the pointer on the other", says()[3], 0); here.at = (0, 1439); want("the last row", says()[3], 1); here.at = (2600, 50); want("where there is none", says()[3], -1)
        here.at, here.clip = (100, 100), (0, 0, 2560, 1440); want("a game holds the pointer on one", says(), (sizes, [1, 2], 1, -1)); here.clip = None
        here.at = None; want("the lock screen: how many, and no more", says(), (sizes, [1, 2], 1, -1)); here.at = (5, 5)
        want("nothing fills the screen", S.monitors()["game"], False); here.game = True; want("a game does", S.monitors()["game"], True); here.game = False
        want("Steam runs no game", plays(), False); here.game = True; want("a film fills the screen: no game", (S.monitors()["game"], plays()), (True, False)); here.game = False
        steam["RunningAppID"] = 620; want("Steam says that one runs, whatever is in front of it", plays(), True); steam["RunningAppID"] = 431960; want("a wallpaper isn't one", plays(), False)
        steam.update(RunningAppID=620, pid=4799); want("Steam fell over and left its word behind", plays(), False); steam["pid"] = 4712; want("and its number belongs to another program now", plays(), False)
        steam.clear(); want("a PC without Steam", plays(), False); here.alone = True; want("one that has the screen for itself, from wherever", plays(), True); here.alone = False; here.game = True
        here.all = [(-1080, -200, 0, 1720, 3), (0, 0, 1920, 1080, 1)]; want("an upright one, left of the main one", says(), ([[1080, 1920], [1920, 1080]], [3, 1], 1, 1)); here.dpi.clear(); S.monitors(); want("in real dots, and set back", (len(here.dpi), here.dpi[1]), (2, 7))
        user.GetMonitorInfoW.run = lambda *a: 0; want("Windows doesn't name them", S.monitors(), {}); user.EnumDisplayMonitors.run = lambda *a: 0; want("Windows says nothing", S.monitors(), {})
    finally:
        S.os, S.in_a_game = was, play; sys.modules.pop("winreg", None); del ctypes.WinDLL, ctypes.WINFUNCTYPE


def pc_looks():
    w = World("window", "go"); me = w.boxed(); own = Log(); put(f"{top}/pressed", ""); os.environ["NABERIUS_RIG_LOG"] = f"{top}/pressed"
    r = me.ask("POST", "/sight", {"id": (id_ := secrets.token_hex(16)), "see": "go"})
    begun = time.monotonic(); p = Page(w, r["page"])
    want("our page gets its line", (" 101 " in p.first, p.right), (True, True))
    words, count, shape, lag = [], 0, None, []
    while time.monotonic() - begun < 3:
        kind, data = p.hear()
        if kind == 1:
            words.append(json.loads(data)["state"])
        else:
            what, flags, _, size, when = S.HEAD.unpack_from(data)
            want("whole records", size, len(data) - S.HEAD.size) if size != len(data) - S.HEAD.size else None
            shape = shape or what == S.SHAPE and json.loads(data[S.HEAD.size:])
            if what == S.PICTURE:
                p.say(S.record(S.TOLD, struct.pack(">Q", 96000))) if count == 9 else None
                count += 1; lag.append(R.now() - when); p.say(S.record(S.SEEN, struct.pack(">Q", when))); p.say(S.record(S.PING, bytes(8)))
    want("it goes on", (words, bool(shape), count > 100), (["calling", "on"], True, True))
    want("quick through the PC", sorted(lag)[len(lag) // 2] < 15000, True)
    want("the same secret again", json.loads(Page(w, r["page"]).hear()[1])["state"], "over")
    subprocess.run(["pkill", "-9", "-f", f"{here}/sight_rig.py eye"])
    def on_page():
        kind, data = p.hear(); p.say(S.record(S.PING, bytes(8)))
        if kind == 1:
            words.append(json.loads(data)["state"])
        return words[-2:] == ["calling", "on"] and len(words) > 2
    want("the line breaks: asked for again, the page stays", (until(on_page, 12), words), (True, ["calling", "on", "calling", "on"]))
    want("the command still knows it under its first name", me.ask("GET", f"/sight/{id_}")["state"], "on")
    def seen_again():                       # the Go says "on" a moment before the PC has its line in hand. Whoever leaves within that moment has seen nothing, and there's nothing to write down
        kind, data = p.hear(); return kind != 1 and data[0] == S.PICTURE
    want("and its pictures come again", until(seen_again), True)
    p.say(S.record(S.PICTURE, b"x"))        # a page that does what no page of ours does
    want("a wrong word ends it", until(lambda: me.ask("GET", f"/sight/{id_}")["state"] == "over"), True)
    want("no eye is left", until(lambda: not eyes()), True)
    sums = lambda: [x.split(" ", 2)[2] for x in (get(f"{w.box.at}/log.txt") or b"").decode().split("\n") if " look: " in x]
    until(lambda: len(sums()) == 2); want("the PC's log has a line for each, with the words of the page in it", (len(sums()), bool(re.fullmatch(r"look: Go seen here, [34]\.\d s\. Asked: 2560x1440, 60 a second\. Got: h264 1280x720\. \d{3} came, 0 lost, \d{3} shown, \d+ late; [3-6]\d\.\d a second, \d+\.\d Mbit/s\. First after \d+ ms, delay \d+\.\d ms, \d+\.\d ms at most\. Sound: 0\.0 s came, 2\.0 s played\. Ended: broken\.", sums()[0])) or sums()[0], sums()[1].endswith("Ended: left.")), (2, True, True))
    want("and the Go's own log one from the other side", (until(lambda: own.looks("Go shown to your PC"), 5) or [""])[-1][:72], "look: Go shown to your PC, 2.0 s. Asked: 1920x1080, 60 a second. Given: ")
    want("what is only meant for the log goes no further than the PC", b"25 " in (get(f"{top}/pressed") or b""), False); os.environ.pop("NABERIUS_RIG_LOG")
    S.summed("x", True, {"came": "nan", "got": ["\n"], "asked": {"a": 1}}, "y"); want("numbers that aren't any", (S.summed("x", False, {"came": 5, "s": "much"}, "y"), "\n" in S.summed("x", False, {"came": 1, "got": "a\nb"}, "y")), ("look: x. Its numbers can't be read. Ended: y.", False))
    # the page itself
    code, data, heads_ = raw(w, "GET", "/sight", headers={"Host": f"127.0.0.1:{w.port}"})
    want("the page runs only its own script", (code, "'unsafe-inline'" in heads_["Content-Security-Policy"].split("script-src")[1].split(";")[0], "sha256-" in heads_["Content-Security-Policy"], heads_["X-Frame-Options"]), (200, False, True, "DENY"))
    want("a page of somebody else", raw(w, "GET", "/sight", headers={"Host": "evil.example"})[0], 403)
    want("not inside another page", raw(w, "GET", "/sight", headers={"Host": f"127.0.0.1:{w.port}", "Sec-Fetch-Dest": "iframe"})[0], 403)
    for name, more in (("another origin", {"origin": "http://evil.example"}), ("another host", {"host": "evil.example"})):
        want(name, " 403 " in Page(w, "x", **more).first, True)
    want("a guessed secret", json.loads(Page(w, "A" * 43).hear()[1])["state"], "over")
    w.close()


def go_plays_there():
    """nab-box keeps this running beside Moonlight: the PC knows that it is seen, and can end it."""
    w = World("signs", "go"); go = w.heads["go"]; S.APOLLO = L.sight.APOLLO = apollo = socket.create_server(("127.0.0.1", 0)); S.APOLLO = L.sight.APOLLO = apollo.getsockname()[1]
    on = lambda: [(x["see"], x["by"], x["state"]) for x in w.heads["go"].ask("GET", "/sight")["sights"]]
    def beside():
        r, close = os.pipe(); out, said = [], []
        t = threading.Thread(target=lambda: out.append(S.only_sign(L, go, os.fdopen(r, "rb"), lambda words, **_: said.append(words), .5))); t.start(); return t, close, out, said
    try:
        t, close, out, said = beside(); want("the PC knows who sees it", until(lambda: on() == [("box", "go", "on")]), True)
        os.close(close); t.join(5); want("and when it's over", (out, on(), said), ([0], [], []))
        t, close, out, said = beside(); until(lambda: on() and on()[0][2] == "on"); id_ = go.ask("GET", "/sight")["sights"][0]["id"]
        w.box.sights.over(w.box.sights.all[id_], "stopped"); t.join(5)
        want("the PC ends it: with its words", (out, said), ([4], ["The mother box closed its screen."])); os.close(close)
        L.keep(f"{w.box.at}/settings.json", {**L.read(f"{w.box.at}/settings.json", {}), "sight": False})
        t, close, out, said = beside(); t.join(5); want("the PC is closed to being seen", (out, "closed to being seen" in "".join(said)), ([4], True)); os.close(close)
    finally:
        apollo.close(); S.APOLLO = L.sight.APOLLO = 1; w.close()


class Thor:
    """The app, as the one that is seen: hears of it in its news, calls, and shows a made picture."""
    ASKS = ""

    def __init__(self, app):
        self.app, self.socks, self.stop, self.yes = app, [], False, True; self.t = threading.Thread(target=self.run, daemon=True); self.t.start()

    def run(self):
        after, of = 0, ""
        while not self.stop:
            try:
                r = self.app.ask("GET", f"/wait?after={after}&of={of}&v=1&live=1&sight=1{self.ASKS}", hold=20)
            except (L.No, L.Away):
                time.sleep(.2); continue
            after, of = r["now"], r["of"]
            for s in r.get("sights", []):
                if not s.get("over"):
                    threading.Thread(target=self.show, args=(s,), daemon=True).start()

    def show(self, s):
        tell = lambda **what: self.app.ask("POST", f"/sight/{s['id']}", what)
        tell(state="coming"); tell(state="asking"); time.sleep(.2)
        if not self.yes:
            return tell(state="over", why="refused")
        host, port = (s["at"] or self.app.box).split(":"); sock = socket.create_connection((host, int(port)), 5); self.socks.append(sock)
        with contextlib.suppress(OSError, ValueError):
            if not s["at"]:                     # to the PC, through its usual door
                R.door(sock, {"door": f"/sight/line?id={s['id']}", "host": host, "port": port})
            R.seen(sock, s["id"], S.folded(bytes.fromhex(s["seal"]), self.app.key, s["id"], "app"), tell)


def go_looks():
    """"legion sight thor" on the Go, with a pretend window."""
    own = Log(); w = World("golooks", "go", "thor"); thor = Thor(w.app()); until(lambda: "app" in w.box.sights.able); log_ = f"{top}/told"
    glass = f"{top}/glass"; put(glass, f"#!/bin/sh\nNABERIUS_RIG_LOG='{log_}' exec python3 -I '{here}/sight_rig.py' window\n"); os.chmod(glass, 0o700); os.environ["NABERIUS_GLASS"] = glass
    told = lambda: [json.loads(l) for l in (get(log_) or b"").decode().split("\n")[:-1]]          # what stands behind the last end of a line is still being written
    out = []; t = threading.Thread(target=lambda: out.append(S.on_go(types.SimpleNamespace(**{**vars(L), "ALONE": True}), f"{w.at}/go/state", w.heads["go"], "thor"))); t.start()
    want("the window gets the Thor", until(lambda: {"in": "your Thor"} in told(), 10), True)
    on = lambda: [x["state"] for x in w.heads["go"].ask("GET", "/sight")["sights"]]
    want("it's on", until(lambda: on() == ["on"]), True)
    until(lambda: thor.socks); time.sleep(.4); thor.socks[0].shutdown(socket.SHUT_RDWR)
    want("the line breaks: asked for and there again", until(lambda: told().count({"in": "your Thor"}) == 2, 15), True)
    want("and why Android asks again", (any("The line broke. Say yes on your Thor once more." in str(x.get("words")) for x in told()), [str(x.get("words")) for x in told()].count("Say yes on your Thor.")), (True, 1))
    want("the look that broke has its line in the log", (own.looks("Thor seen here") or [""])[0][:73], "look: Thor seen here, 1.0 s. Asked: 1920x1200, 60 a second. Got: h264 128")
    until(lambda: len(thor.socks) == 2); thor.yes = False; time.sleep(.3); thor.socks[1].shutdown(socket.SHUT_RDWR)
    want("somebody says no there: said in the window, and it closes", (until(lambda: not t.is_alive(), 15), "Somebody said no on your Thor." in json.dumps(told())), (True, True))
    want("nothing is left open", until(lambda: "on" not in on()), True)
    thor.stop = True; os.environ.pop("NABERIUS_GLASS"); w.close()


def strangers():
    w = World("strangers", "go", "thor"); app = w.app(); thor, go = w.heads["thor"], w.heads["go"]
    want("unsigned", raw(w, "POST", "/sight", b'{"see": "go"}')[0], 401)
    want("signed by nobody we know", raw(w, "POST", "/sight", b"{}", signed(w, "go", "0" * 64, "POST", "/sight", b"{}"))[0], 401)
    cookie = w.box.visit(w.box.link()["link"].split("k=")[1])
    want("the phone's page", raw(w, "GET", "/sight", headers={"Cookie": f"legion={cookie}", "Host": f"127.0.0.1:{w.port}"})[0], 200)      # only our page, with nothing in it
    want("the phone asks for a screen", raw(w, "POST", "/sight", b'{"see": "go"}', {"Cookie": f"legion={cookie}", "Host": f"127.0.0.1:{w.port}", "Origin": f"http://127.0.0.1:{w.port}"})[0], 403)
    want("Termux on the Thor, where a Claude may sit", no(thor.ask, "POST", "/sight", {"id": "a" * 32, "see": "go", "port": 2000}), "app")
    want("oneself", no(app.ask, "POST", "/sight", {"id": "a" * 32, "see": "thor", "port": 2000}), "see")
    want("a port that isn't one", no(app.ask, "POST", "/sight", {"id": "a" * 32, "see": "go", "port": 22}), "port")
    g, _ = window(w, app)
    # somebody finds the waiting window first
    for _ in range(3):
        s = socket.create_connection(("127.0.0.1", g.port)); s.sendall(b"GET / HTTP/1.1\r\n\r\n"); s.close()
    g.let_in(10); want("strangers at the window don't keep the right one out", (g.strangers, no2(g.look, .3)), (3, "fine"))
    want("Termux doesn't hear of the app's look", (no(thor.ask, "GET", f"/sight/{g.id}"), no(thor.ask, "POST", f"/sight/{g.id}", {"state": "over"})), ("nothing", "nothing"))
    want("the Go can't make itself the one that looks", no(go.ask, "POST", f"/sight/{g.id}", {"state": "what"}), "state")
    want("a line for the PC that nobody asked for", raw(w, "GET", f"/sight/line?id={g.id}", headers={"Host": f"127.0.0.1:{w.port}"})[0], 404)
    g.sock.close(); state(app, g, "over")
    # the Go calls only into Tailscale
    told = []; go.sight.tell = lambda *a: told.append(a)
    was, eye, L.sight.eye = go.sight.L.ALONE, L.sight.eye, lambda: ["/bin/false"]
    go.sight.L.ALONE = False
    for at in ("192.168.0.9:4000", "example.com:4000", "127.0.0.1:4000"):
        go.sight.begin({"id": "b" * 32, "by": "thor", "at": at, "seal": "0" * 64})
    go.sight.L.ALONE, L.sight.eye = was, eye; del go.sight.tell
    want("a call to anywhere else isn't made", told, [("b" * 32, "over", "broken")] * 3)
    w.close()


def guard_list():
    import importlib.util
    made = importlib.util.spec_from_file_location("legion_brain", os.path.join(here, "../tools/legion_brain.py")); brain = importlib.util.module_from_spec(made); made.loader.exec_module(brain)
    return brain.FORBIDDEN


def broken_part():
    """A half-finished update: seeing doesn't work then, everything else does."""
    whole = get(os.path.join(here, "../tools/legion_sight.py")).decode(); at = f"{top}/half"; os.makedirs(at)
    for n in os.listdir(os.path.join(here, "../tools")):
        if n.endswith((".py", ".json", ".md")) and n != "legion_sight.py":
            os.symlink(os.path.realpath(os.path.join(here, "../tools", n)), f"{at}/{n}")
    os.unlink(f"{at}/legion.py"); shutil.copy(os.path.join(here, "../tools/legion.py"), f"{at}/legion.py")
    for name, text in (("raises", "raise SystemError"), ("cut in half", whole[:len(whole) // 2]), ("empty", "")):
        put(f"{at}/legion_sight.py", text)
        r = subprocess.run([sys.executable, "-I", "-c", f"import sys; sys.path.insert(0, {at!r}); import legion as L; print(L.sight, L.VERSION if hasattr(L, 'VERSION') else 'runs')"], capture_output=True, text=True)
        want(name, (r.stdout.split()[:1], r.returncode, "doesn't work" in r.stderr or r.stderr), (["None"], 0, True))


def claude_sees_nothing():
    w = World("claude", "go"); was = L.by_claude
    L.by_claude = lambda at: True
    said = []; real = print
    try:
        want("the command says no to Claude", L.sight.command(types.SimpleNamespace(**{**vars(L), "by_claude": lambda at: True}), f"{w.at}/go/state", w.heads["go"], "box"), 1)
        want("and doesn't open the device for him", L.sight.command(types.SimpleNamespace(**{**vars(L), "by_claude": lambda at: True}), f"{w.at}/go/state", w.heads["go"], "on"), 1)
    finally:
        L.by_claude = was
    # another device is on the Go's screen: Naberius gets no picture of it, and keeps his hands off
    at = f"{top}/his"; os.makedirs(at); put(f"{at}/spectacle", f"#!/bin/sh\ntouch {at}/taken\n"); os.chmod(f"{at}/spectacle", 0o700); shutil.copy("/usr/bin/sleep", f"{at}/legion-glass")
    put(f"{at}/pgrep", f"#!/bin/sh\nexec /usr/bin/pgrep -P {os.getpid()} \"$@\"\n"); os.chmod(f"{at}/pgrep", 0o700)      # only what was started here: a real one, or that of a second run beside this, is none of its business
    look = lambda: subprocess.run(["bash", os.path.join(here, "../tools/nab"), "look"], capture_output=True, text=True, env={**os.environ, "PATH": f"{at}:/usr/bin:/bin", "XDG_RUNTIME_DIR": at})
    streams = "import importlib.machinery as m, importlib.util as u, sys; l = m.SourceFileLoader('spirit', sys.argv[1]); s = u.module_from_spec(u.spec_from_loader('spirit', l)); l.exec_module(s); print(s.streams())"
    p = subprocess.Popen([f"{at}/legion-glass", "30"]); time.sleep(.2); r = look()
    want("no picture of another device's screen", (r.returncode, "Only they" in r.stdout + r.stderr, os.path.exists(f"{at}/taken")), (1, True, False))
    want("and no hands on it", subprocess.run([sys.executable, "-I", "-c", streams, os.path.join(here, "../tools/spirit.py")], capture_output=True, text=True).stdout.strip(), "True")
    p.kill(); p.wait(); look(); want("afterwards as ever", os.path.exists(f"{at}/taken"), True)
    told = "".join((get(os.path.join(here, "../tools", n)) or b"").decode() for n in ("naberius.md", "naberius-game.md", "naberius-legion.md")) + (get(os.path.join(here, "../legion/box.md")) or b"").decode()
    want("no helper's text speaks of it", re.findall(r"(?i)legion sight|legion-eye|legion-glass|/sight\b", told), [])
    want("an errand can't call it", [w_ for w_ in ("legion sight go", "legion sight picture go", "legion sight claude on", "legion.cmd sight claude on", r"set-content $env:localappdata\naberius\legion\claude.json x", "python legion_sight.py", "legion.cmd sight thor", "/usr/libexec/naberius/legion-eye", "legion-glass") if not any(re.search(look, w_.replace("/", "\\")) for look, _ in guard_list())], [])
    w.close()


# ------------------------------------------------------------------ a Claude that looks for a fault
class Yes(Thor):
    """The app that knows a Claude's look: somebody says yes, the PC says it once more, then there are pictures."""
    ASKS = "&claude=1"

    def show(self, s):
        tell = lambda **what: self.app.ask("POST", f"/sight/{s['id']}", what)
        self.last = s; tell(state="coming"); tell(state="asking"); time.sleep(.1)
        if not self.yes:
            return tell(state="over", why="refused")
        if tell(state="on").get("claude") is not True:
            return None
        host, port = s["at"].split(":"); sock = socket.create_connection((host, int(port)), 5)
        with contextlib.suppress(OSError, ValueError):
            R.seen(sock, s["id"], S.folded(bytes.fromhex(s["seal"]), self.app.key, s["id"], "app"), pictures=R.single(s), shape={"codec": "png"})
        return tell(state="over", why="done")


def said(what, *args, **more):
    """(what it gave back, what it printed, what it complained)"""
    import io
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        try:
            code = what(*args, **more)
        except L.No as n:                       # as main() says it
            code = 1; print(n.words)
    return code, out.getvalue().strip(), err.getvalue().strip()


def claude(w, d, words, **more):
    """A Claude types "legion sight ..." on that device."""
    me = w.boxed() if d == "box" else w.heads[d]
    return said(L.sight.command, types.SimpleNamespace(**{**vars(L), "ALONE": True, "by_claude": lambda at: True, "parents": lambda: [(77, "claude")], **more}), f"{w.at}/{d}/state", me, words)


def owner(w, d, words, answer="yes"):
    """The owner at the keys. answer: what they type, nothing: nobody sits there."""
    import io
    me = w.boxed() if d == "box" else w.heads[d]; was, sys.stdin = sys.stdin, io.StringIO(f"{answer}\n"); sys.stdin.isatty = lambda: answer is not None
    try:
        return at_the_keys(w, d, me, words)
    finally:
        sys.stdin = was


def at_the_keys(w, d, me, words):
    return said(L.sight.command, types.SimpleNamespace(**{**vars(L), "ALONE": True}), f"{w.at}/{d}/state", me, words)


def fine(got, count=1):
    """Whether these are pictures as they have to be."""
    code, out, _ = got; paths = out.split("\n") if out else []
    return code == 0 and len(paths) == count and all(get(p)[:8] == b"\x89PNG\r\n\x1a\n" and oct(os.stat(p).st_mode)[-3:] == "600" and oct(os.stat(os.path.dirname(p)).st_mode)[-3:] == "700" for p in paths) or got


class Pane:
    """The sign on a pretend PC: remembers what stood there, and when."""
    def __init__(self):
        self.now, self.all, self.works = "", [], True

    def set(self, words):
        if words != self.now:
            self.now = words; self.all.append((time.monotonic(), words))

    def up(self, words):
        return self.works and self.now == words


def looks_world(name):
    w = World(name, "go", "thor"); thor = Yes(w.app()); w.pane = w.box.sights.sign = Pane(); w.grabs = []
    L.sight.grab = lambda wide, high: w.grabs.append((time.monotonic(), w.pane.now)) or S.png(4, 2, bytes(32))
    until(lambda: w.box.sights.sees.get("app") == "1" and w.box.sights.sees.get("go") == "1")
    return w, thor


def claude_is_let_in():
    w, thor = looks_world("letin"); jobs = f"{top}/jobs"; os.environ["NABERIUS_RIG_JOBS"] = jobs
    # nobody has allowed anything
    for d in ("go", "thor", "box"):
        code, out, err = claude(w, d, "picture go")
        want(f"off from the start, from {d}", (code, "Only you can allow that, on your PC" in out + err or out + err), (1, True))
    want("said when asked", claude(w, "go", "claude ?")[1], "No Claude can see your screens.")
    # only the owner's own hand, and only on the PC
    want("a Claude on the PC can't allow it itself", (claude(w, "box", "claude on")[0], w.box.sights.may()), (1, 0))
    for d in ("go", "thor"):
        want(f"nor anybody on the {d}", (no(w.heads[d].ask, "POST", "/sight/claude", {"on": True}), owner(w, d, "claude on")[:2], w.box.sights.may()), ("box", (1, "That is opened on your PC only: type \"legion sight claude on\" there, or take number 10 of Legion in the Start menu."), 0))
    want("nobody at the keys", (owner(w, "box", "claude on", None)[0], owner(w, "box", "claude on", "")[0], owner(w, "box", "claude on", "no")[0], w.box.sights.may()), (1, 1, 1, 0))
    code, out, _ = owner(w, "box", "claude on")
    want("the owner on the PC can, and hears what it means", (code, "until" in out, "to Anthropic" in out), (0, True, True))
    want("for five months, and it says the day", (150 < (w.box.sights.may() - time.time()) / 86400 < 153, time.strftime("%B %Y", time.localtime(time.time() + 152 * 86400)) in out, "five months" in out), (True, True, True))
    # every device from every device
    put(jobs, ""); want("the Go from the Go", fine(claude(w, "go", "picture go")), True)
    job = json.loads(get(jobs).split(b"\n")[0])
    want("the eye gets a Claude's job and nothing else", (job["claude"], job["count"], job["codecs"], job["fps"]), (1, 1, "png", 10))
    want("the Go from Termux, where otherwise nobody looks", (fine(claude(w, "thor", "picture my go")), no(w.heads["thor"].ask, "POST", "/sight", {"id": "c" * 32, "see": "go", "port": 2000})), (True, "app"))
    want("the Go from the PC", fine(claude(w, "box", "picture go")), True)
    want("the Thor from the Go, once somebody has said yes", (fine(claude(w, "go", "picture thor")), thor.last["claude"]), (True, True))
    thor.yes = False; code, out, err = claude(w, "go", "picture thor"); thor.yes = True
    want("somebody says no there", (code, out, "Somebody said no on your Thor." in err or err), (1, "", True))
    want("the PC from the Go", fine(claude(w, "go", "picture box")), True)
    want("the PC from the PC", fine(claude(w, "box", "picture pc")), True)
    want("the PC's sign stood there before the picture, and long enough", ([words for _, words in w.grabs], until(lambda: w.pane.now == "", 5), all(b[0] - a[0] > 3 for a, b in zip(w.pane.all[::2], w.pane.all[1::2])), w.grabs[0][0] - w.pane.all[0][0] > .9), ([S.LOOKS] * 2, True, True, True))
    # still no film
    for words in ("go", "box", "thor", "on", "stop"):
        want(f"a Claude's \"legion sight {words}\"", (claude(w, "go", words)[0], "not Claude" in claude(w, "go", words)[1]), (1, True))
    # the log
    rows = [e for e in w.desk.book.all.values() if e["by"] == "claude"]
    want("each look once in the log", collections_(e["name"] for e in rows), {"Claude looked at the Legion Go's screen": 3, "Claude looked at the Thor's screen": 1, "Claude looked at the PC's screen": 2})
    want("as words", (L.sentence(rows[0]), L.Book.fit(rows[0]) is not None, no(w.desk.where, "app", rows[0]["id"], "to")), ("Claude looked at the Legion Go's screen", True, "gone"))
    # the pictures stay where they are
    at = f"{w.at}/go/state/seen"; one = os.path.join(at, sorted(os.listdir(at))[0])
    want("not sent to another device", (said(L.do_send, w.heads["go"], one, "my thor"))[:2], (1, "That's a picture a Claude took to look for a fault. It stays on this device."))
    want("nor to be seen from another one", w.heads["go"].eyes.inside(os.path.realpath(one)) if hasattr(w.heads["go"], "eyes") else "", "")
    os.utime(one, (time.time() - 90000,) * 2); claude(w, "go", "picture go")
    want("gone after a day", os.path.exists(one), False)
    w.sleep("go"); w.wake("go"); want("and when the service starts again", until(lambda: os.listdir(at) == []), True)
    want("nothing of them in a log", any(b"PNG" in (get(os.path.join(f, n)) or b"") for f, _, names in os.walk(f"{w.at}/box/state") for n in names if n.endswith("txt")), False)
    thor.stop = True; os.environ.pop("NABERIUS_RIG_JOBS"); w.close()


def collections_(names):
    out = {}
    for n in names:
        out[n] = out.get(n, 0) + 1
    return out


def claude_is_kept_out():
    w, thor = looks_world("keptout"); x = w.box.sights; go = w.heads["go"]; owner(w, "box", "claude on"); jobs = f"{top}/jobs2"; put(jobs, ""); os.environ["NABERIUS_RIG_JOBS"] = jobs
    ask = lambda me=go, **more: no(me.ask, "POST", "/sight", {"id": secrets.token_hex(16), "see": "go", "port": 2000, "by": "claude", **more})
    # the switch
    L.keep(x.switch, {"until": time.time() + 160 * 86400}); want("nobody writes \"for ever\" into it", ask(), "claude")
    L.keep(x.switch, {"until": time.time() - 1}); want("after five months", ask(), "claude")
    for odd in ([], {"until": True}, {"until": "x"}, {"until": None}, 7):
        L.keep(x.switch, odd); want(f"broken: {odd}", ask(), "claude")
    owner(w, "box", "claude on"); want("a wrong word for who asks", ask(by="Claude"), "by")
    # between the question and the picture: the Go asks again itself
    begin = go.sight.begin; go.sight.begin = lambda s: (L.gone(x.switch), begin(s)); before = len(get(jobs))
    code, out, err = claude(w, "go", "picture go"); go.sight.begin = begin
    want("switched off in between: no eye even opens", (code, out, len(get(jobs)) - before, "may not see your screens" in err or err), (1, "", 0, True))
    owner(w, "box", "claude on"); ask_, go.sight.asked = go.sight.asked, lambda *a: False
    want("the Go can't reach the PC to ask: no", (claude(w, "go", "picture go")[0], len(get(jobs)) - before), (1, 0)); go.sight.asked = ask_
    # in the middle of a series
    def series(end):
        out = []; t = threading.Thread(target=lambda: out.append(claude(w, "go", "picture go --every 1 --for 20"))); t.start()
        until(lambda: eyes()); time.sleep(1.6); end(); begun = time.monotonic(); t.join(20)
        return out[0], round(time.monotonic() - begun), until(lambda: not eyes(), 5)
    (code, out, err), took, dark = series(lambda: claude(w, "thor", "claude off"))
    want("a Claude, on any device, may switch it off, and it's dark at once", (code, 1 <= len(out.split("\n")) <= 3, "any more" in err or err, took < 4, dark, x.may()), (0, True, True, True, True, 0))
    owner(w, "box", "claude on"); (code, out, err), took, dark = series(lambda: owner(w, "go", "off"))
    want("\"legion sight off\" on the device beats it", (len(out.split("\n")) <= 3, took < 4, dark, ask()), (True, True, True, "closed")); owner(w, "go", "on"); until(lambda: x.able.get("go") == "1")
    (code, out, err), took, dark = series(lambda: w.box.pair())
    want("somebody links a device: no picture of the code", (len(out.split("\n")) <= 3, "A code" in err or err, took < 4, dark, ask()), (True, True, True, True, "code"))
    w.box.code = None; want("used", ask(see="box", port=5000) != "code", True); until(lambda: all(s["state"] == "over" for s in x.all.values()))
    w.box.link(); want("a link for the phone", ask(), "code"); w.box.links.clear()
    x.paged = time.monotonic(); want("Apollo's four digits", ask(), "code"); x.paged = -1e9
    put(f"{w.at}/go/state/hush"); before = len(get(jobs)); code, out, err = claude(w, "box", "picture go")
    want("somebody signs in on the Go", (code, len(get(jobs)) - before, "A code" in err or err), (1, 0, True)); os.utime(f"{w.at}/go/state/hush", (1, 1))
    # the owner comes first
    app = thor.app; g, _ = window(w, app); g.let_in(8); g.look(.2)
    want("the owner looks: a Claude doesn't push them out", (ask(), no2(g.look, .3)), ("busy", "fine")); g.sock.close(); until(lambda: not eyes()); until(lambda: all(s["state"] == "over" for s in x.all.values()))
    out = []; t = threading.Thread(target=lambda: out.append(claude(w, "go", "picture go --every 1 --for 20"))); t.start(); until(eyes); time.sleep(.6)
    g, _ = window(w, app); g.let_in(12); want("but the owner pushes it out", (no2(g.look, .3), "png" == (g.shape or {}).get("codec")), ("fine", False)); t.join(10); g.sock.close(); state(app, g, "over"); until(lambda: not eyes())
    # who doesn't know the difference
    x.sees["go"] = None; want("a Go that takes a Claude for the owner", ask(), "old"); x.sees["go"] = "1"
    there = x.on; x.on = lambda who: who != "app" and there(who); want("the app isn't open on the Thor: a Claude rings nobody", ask(see="thor"), "off"); x.on = there
    # Naberius
    want("Naberius isn't meant", claude(w, "go", "picture go", parents=lambda: [(5, "bash"), (6, "claude"), (7, "naberius")])[:2], (1, "Naberius has eyes of his own. This is for a Claude that looks for a fault."))
    os.environ["NABERIUS_ERRAND"] = "1"; want("nor his errands", claude(w, "go", "picture go")[0], 1); os.environ.pop("NABERIUS_ERRAND")
    # the PC itself
    L.sight.grab = lambda *_: None; code, out, err = claude(w, "go", "picture box"); want("the PC is locked", (code, out, "is locked" in err or err), (1, "", True))
    w.pane.works = False; L.sight.grab = lambda *_: w.grabs.append(1); n = len(w.grabs); want("its sign can't be shown: no picture is even taken", (claude(w, "go", "picture box")[0], len(w.grabs) - n), (1, 0)); w.pane.works = True
    # a PC that knows nothing of it yet would take the question for the owner's
    view, x.view = x.view, lambda s, who=None: {k: v for k, v in view(s, who).items() if k != "claude"}
    want("a PC that doesn't understand who asks", (claude(w, "go", "picture go")[:2], [s["state"] for s in x.all.values() if s["state"] != "over"]), ((1, "The mother box needs an update first."), [])); x.view = view
    x.sign = None; want("no sign at all", ask(see="box"), "nowhere")
    # as many as there may be
    want("at most", [S.series(q) for q in ({}, {"every": 1, "count": 900}, {"every": 0, "count": -4}, {"every": 90, "count": 30}, {"every": True, "count": "9"}, {"every": 5, "count": 30})], [(1, 1), (1, 30), (1, 1), (20, 7), (1, 1), (5, 25)])
    want("the phone's page can't switch it", no(lambda: x.request("phone", True, ["sight", "claude"], {}, {"on": True}, "")), "phone")
    want("nor anybody unsigned", raw(w, "POST", "/sight/claude", b'{"on": true}')[0], 401)
    thor.stop = True; os.environ.pop("NABERIUS_RIG_JOBS"); w.close()


def the_command_says_it():
    w = World("says", "go"); me = w.heads["go"]; own = types.SimpleNamespace(**{**vars(L), "by_claude": lambda at: False}); at = f"{w.at}/go/state"
    def says(words):
        out = io.StringIO()
        with contextlib.suppress(L.No), contextlib.redirect_stdout(out):
            L.sight.command(own, at, me, words); return out.getvalue().strip()
    want("a PC that knows about screens", bool(says("claude ?")), True)
    was, w.box.sights.request = w.box.sights.request, None
    def old(*a, **k):
        raise L.No(404, "nothing")
    w.box.sights.request = old
    for words in ("claude ?", "picture thor", "stop"):
        want(f"an older PC: {words}", no3(L.sight.command, own, at, me, words), (505, "old", "The mother box needs an update first."))
    w.box.sights.request = was
    here_, L.sight.HERE = L.sight.HERE, f"{top}/tile"; put(f"{top}/tile/nab-box", f"#!/bin/sh\necho \"$*\" > {top}/tile/did\n"); os.chmod(f"{top}/tile/nab-box", 0o700)
    want("the PC's screen on the Go: it says that it's on its way", (says("box").startswith("The way to the mother box opens."), get(f"{top}/tile/did")), (True, b"go\n")); L.sight.HERE = here_
    w.close()


def no3(what, *args):
    try: what(*args)
    except L.No as n: return n.status, n.what, n.words


def stuck_eye():
    """An eye that doesn't listen any more. It isn't our child but systemd's, so ending the one that started it isn't enough."""
    at = f"{top}/stuck"; put(f"{at}/legion-eye", "#!/bin/sh\necho '{\"state\": \"on\"}'\ntrap '' TERM HUP PIPE\nexec sleep 77\n"); os.chmod(f"{at}/legion-eye", 0o700)
    put(f"{at}/bin/systemd-run", f"""#!/usr/bin/python3 -I
import subprocess, sys
name = [a[7:] for a in sys.argv if a.startswith("--unit=")][0]; p = subprocess.Popen([sys.argv[-1]], start_new_session=True)
open("{at}/" + name, "w").write(str(p.pid)); sys.exit(p.wait())
""")
    put(f"{at}/bin/systemctl", f"""#!/usr/bin/python3 -I
import glob, os, sys
if sys.argv[1:5] == ["--user", "kill", "-s", "KILL"]:
    for f in glob.glob("{at}/" + sys.argv[5]):
        os.kill(int(open(f).read()), 9); os.unlink(f)
""")
    for n in ("systemd-run", "systemctl"):
        os.chmod(f"{at}/bin/{n}", 0o700)
    G, path = L.sight, os.environ["PATH"]; was, G.HERE = G.HERE, at; mine = os.environ.pop("NABERIUS_EYE"); os.environ["PATH"] = f"{at}/bin:{path}"
    there = lambda: subprocess.run(["pgrep", "-fx", "sleep 77"], capture_output=True, text=True).stdout.split()
    try:
        w = World("stuck", "go", "thor"); app = w.app(); until(lambda: "go" in w.box.sights.able); g, _ = window(w, app)
        want("it runs", len(until(there)), 1); app.ask("POST", f"/sight/{g.id}", {"state": "over"})
        want("closed, and nothing of it is left", until(lambda: not there() and not w.heads["go"].sight.now, 6), True)
        # the service itself was killed in the middle of a look
        subprocess.Popen(G.eye("ab" * 16), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL); until(there); w.heads["go"].sight.swept = None; w.heads["go"].sight.says()
        want("one that a dead service left behind ends with the next start", until(lambda: not there(), 3), True); w.close()
    finally:
        G.HERE = was; os.environ.update(NABERIUS_EYE=mine, PATH=path)


def thor_brings_it():
    """"Show this screen on": whoever holds the Thor presses there, and the window opens on the other device."""
    glass, box, ran, held, browser = (f"{top}/{n}" for n in ("glass2", "box.py", "ran", "held", "browser"))
    put(glass); put(box, f"import sys; print(open({held!r}).read().strip() if sys.argv[1:] == ['held'] else '')"); put(held, ""); os.environ.update(NABERIUS_GLASS=glass, NABERIUS_BOX=box, SYSTEMD_RUN_SAID=ran)
    at = f"{top}/bus"; put(f"{at}/gdbus", f"#!/bin/sh\ncat {at}/says\n"); os.chmod(f"{at}/gdbus", 0o700); put(f"{at}/says", "(false,)"); path, os.environ["PATH"] = os.environ["PATH"], f"{at}:{os.environ['PATH']}"
    w = World("brings", "go", "thor"); app = w.app(); thor = Thor(app); x = w.box.sights; until(lambda: x.shown.get("go") == "1" and "app" in x.able); seen, L.SEEN_GAME[:] = [False], [0, False]
    plays, L.sight.here_on_go = L.playing, (lambda real: lambda l: real(types.SimpleNamespace(**{**vars(l), "playing": lambda: seen[0]})))(L.sight.here_on_go)
    def press(on, me=app):
        x.pressed = -1e9
        try:
            return me.ask("POST", "/sight/show", {"on": on}, patience=25)["words"]
        except L.No as n:
            return n.status, n.what, n.words
    runs = lambda: (get(ran) or b"").decode().strip().split("\n")
    # the Go
    want("on the Go's desktop: beside the service, on the screen that lives", (press("go"), runs()[-1].endswith(f"-p UnsetEnvironment=GAMESCOPE_WAYLAND_DISPLAY --setenv=WAYLAND_DISPLAY=wayland-1 {sys.executable} -I {box} thor")), ("Your Go opens it now. Say yes here when Android asks.", True))
    os.environ["NABERIUS_RIG_WORLD"] = '{"world": "gamescope-0", "game": true}'
    want("in Game Mode: through Steam's tile", (press("go")[:7], runs()[-1].endswith(f"--wait -p KillMode=process --setenv=GAMESCOPE_WAYLAND_DISPLAY=gamescope-0 {sys.executable} -I {box} go thor")), ("Your Go", True))
    many = len(runs()); os.environ["SYSTEMD_RUN_ENDS"] = "1"; want("the tile can't be opened", press("go"), (503, "off", "It didn't open on your Go. Look there, it says why.")); os.environ.pop("SYSTEMD_RUN_ENDS"); many += 1
    os.environ["NABERIUS_RIG_WORLD"] = '{"world": "", "game": false}'; want("between Game Mode and the desktop", press("go")[:2], (503, "off")); os.environ.pop("NABERIUS_RIG_WORLD")
    seen[0] = True; want("a game isn't covered from afar", press("go")[:2], (409, "busy")); seen[0] = False
    put(f"{at}/says", "(true,)"); want("locked", press("go"), (423, "locked", "Your Go is locked. Unlock it first, then try again.")); put(f"{at}/says", "(false,)")
    for n, words in (("thor", "your Thor"), ("here", "your PC")):
        put(held, n); want(f"it shows {words} already", (press("go")[1], words in press("go")[2]), ("busy", True))
    put(held, ""); want("and nothing was started by all that", len(runs()), many)
    # who may, and when
    want("Termux, the Go, the PC and the phone may not", (press("box", w.heads["thor"])[1], press("box", w.heads["go"])[1], press("go", w.boxed())[1], no(lambda: x.request("phone", True, ["sight", "show"], {}, {"on": "go"}, ""))), ("app", "app", "app", "phone"))
    want("somewhere else", (press("thor")[1], press("")[1]), ("on", "on"))
    want("twice in a row", (press("go")[:7], no(app.ask, "POST", "/sight/show", {"on": "go"})), ("Your Go", "busy"))
    want("the app knows where there is a button", [(d["head"], d["shows"]) for d in app.ask("GET", "/sight")["devices"]], [("box", False), ("go", True)])
    w.heads["go"].sight.bring = lambda s: None; x.PATIENCE = 1, 1; want("it fell asleep in between", press("go")[:2], (503, "asleep")); del w.heads["go"].sight.bring, x.PATIENCE
    x.shown["go"] = None; want("an older Go", press("go")[:2], (505, "old")); x.shown["go"] = "1"
    w.vanish("go"); w.box.last.pop("go", None); want("off", press("go")[1], "off"); w.back("go")
    # the PC
    want("no window on the PC", press("box")[1], "nowhere")
    G, whole = L.sight, x.L; real, was, x.L = G.browsers, (G.locked, G.in_a_game), types.SimpleNamespace(**{**vars(L), "WINDOWS": True}); G.locked, G.in_a_game = lambda: True, lambda ours: True
    want("the PC is locked", press("box"), (423, "locked", "Your PC is locked. Unlock it first, then try again.")); G.locked = lambda: None
    want("something fills the PC's screen", press("box")[:2], (409, "busy")); G.locked, G.in_a_game = was; x.L = whole
    G.browsers = lambda: ["/nowhere/browser"]; want("no browser starts there", (press("box")[:2], x.open()), ((503, "nowhere"), False)); G.browsers = real
    put(browser, f"#!/bin/sh\nfor a; do case $a in --app=file://*) cp \"${{a#--app=file://}}\" {top}/opened;; esac; done\nexec sleep 20\n"); os.chmod(browser, 0o700); os.environ["NABERIUS_BROWSER"] = browser
    want("on the PC", press("box"), "Your PC opens it now. Say yes here when Android asks." if L.YOUR["box"] == "your PC" else f"{L.cap(L.YOUR['box'])} opens it now. Say yes here when Android asks.")
    word = until(lambda: re.search(rb"/sight#([\w-]+)", get(f"{top}/opened") or b"")); p = Page(w, word[1].decode())
    def shows():
        kind, data = p.hear(); p.say(S.record(S.PING, bytes(8)))
        return kind == 2 and data[0] == S.PICTURE
    want("and the Thor's picture comes there", until(shows, 10), True)
    want("pressed again: it's there already, and nobody is asked twice", (many := len(x.all), press("box").endswith("already."), len(x.all) - many), (many, True, 0))
    p.s.close(); until(lambda: not x.open()); thor.stop = True; L.keep(f"{w.box.at}/x.json", {}); w.box.sights.able["app"] = "0"; want("the Thor is closed to being seen", press("box")[1], "closed")
    L.sight.here_on_go = L.sight.here_on_go.__closure__[0].cell_contents; os.environ["PATH"] = path
    for n in ("NABERIUS_GLASS", "NABERIUS_BOX", "SYSTEMD_RUN_SAID", "NABERIUS_BROWSER"):
        os.environ.pop(n)
    w.close()


def old_ones():
    """A device that hasn't been updated, and a PC that hasn't."""
    w = World("old", "go", "thor"); app = w.app()
    w.sleep("go"); says, S.Shown.says = S.Shown.says, lambda self: ""; real, L.sight.Shown.says = L.sight.Shown.says, lambda self: ""; w.wake("go")
    until(lambda: w.box.sights.able.get("go") is None and w.box.desk.there("go"))
    want("an old Go", no(window, w, app), "old"); S.Shown.says, L.sight.Shown.says = says, real
    sights, w.box.sights = w.box.sights, None
    want("an old PC", no(app.ask, "GET", "/sight"), "nothing")
    w.box.sights = sights
    w.close()


def just_waking():
    """A device that has just called and not yet said what it can: nobody knows whether it's an old one."""
    w = World("waking"); w.link("go"); app = w.app(); go = w.head("go"); x = w.box.sights
    news = lambda me, says: me.ask("GET", f"/wait?after=0&of=&v=1&quick=1{says}")
    asks = lambda: (no(window, w, app), no(window, w, app, by="claude"), no(lambda: (setattr(x, "pressed", -1e9), app.ask("POST", "/sight/show", {"on": "go"}))))
    L.keep(x.switch, {"until": time.time() + 86400}); w.box.code = None; news(app, "&sight=1")
    want("the Go is off", asks(), ("off",) * 3)
    go.ask("GET", "/heads"); want("it calls, but hasn't said yet what it can: not called an old one", (w.box.desk.there("go"), asks()), (True, ("off",) * 3))
    news(go, ""); want("an old one, by its own word", asks(), ("old",) * 3)
    news(go, "&sight=0"); want("closed there", asks()[:2], ("closed",) * 2)
    news(go, "&sight=1"); want("open, but it would take a Claude for the owner", (no(window, w, app, by="claude"), [d["state"] for d in app.ask("GET", "/sight")["devices"]][1]), ("old", "on"))
    w.box.unpair("go", True); w.link("go"); w.box.code = None; go = w.head("go"); go.ask("GET", "/heads"); want("linked anew: what was said before doesn't count", asks(), ("off",) * 3)
    w.close()


def back_again():
    """What a device said of itself before it went away doesn't count when it's back: it may be another version by now, or closed. A short gap in the line is no going away."""
    w = World("again"); w.link("go"); app = w.app(); w.box.code = None; go = w.head("go"); x = w.box.sights; L.keep(x.switch, {"until": time.time() + 86400})
    news = lambda me, says, **more: me.ask("GET", f"/wait?after=0&of=&v=1&quick=1{says}", **more)
    def asks():
        states = [next(d["state"] for d in app.ask("GET", at)["devices"] if d["head"] == "go") for at in ("/sight", "/look")]; x.pressed = -1e9; news(app, "&sight=1")
        return (*states, x.state("go", True)[0], x.shows_it("go"))
    def away(seconds):
        w.box.last["go"] -= seconds; go.ask("GET", "/heads")
    old, off, on, closed = ("old", "old", "old", False), ("off", "off", "off", False), ("on", "on", "on", True), ("closed", "closed", "closed", True)
    new = "&sight=1&claude=1&shows=1&look=1"; shut = "&sight=0&claude=1&shows=1&look=0"
    news(go, ""); want("an old one", asks(), old); away(10); want("a short gap: still the old one", asks(), old)
    away(60); want("it was off, and may be new by now", asks(), off); news(go, new); want("it is", asks(), on)
    away(10); want("a short gap: still there", asks(), on); away(60); want("it was off: nobody knows whether it's still open", asks(), off)
    news(go, shut); want("closed", asks(), closed); away(10); want("a short gap: still closed", asks(), closed); away(60); want("it was off: not open either", asks(), off)
    # its long question stands open all the while: it's there, however long ago that began, and whatever it left unanswered
    r = news(go, new); t = threading.Thread(target=lambda: no(go.ask, "GET", f"/wait?after={r['now']}&of={r['of']}&v=1{new}", hold=60), daemon=True); t.start(); until(lambda: w.box.polls["go"])
    w.desk.missed["go"] = time.monotonic(); away(60); want("an open line is no gap", (bool(w.box.polls["go"]), asks()), (True, on))
    w.close(); t.join(5)


def two_ways():
    """A button while the Go is looked at: from Game Mode to the desktop and back. Nothing here changes a real one."""
    want("with a pretend eye the real one can't be reached", S.changer(), "")
    changer, did, place, bus = f"{top}/changer", f"{top}/changed", f"{top}/place", f"{top}/ways"; put(did, ""); put(place, '{"where": "desktop"}')
    put(changer, f"""#!/bin/sh
echo "$@" >> {did}
[ -e {top}/refuses ] && exit 1
[ -e {top}/nothing ] && exit 0
case $1 in switch-to-game-mode) w=game;; switch-to-desktop-mode) w=desktop;; *) exit 9;; esac
[ -e {top}/slow ] && echo '{{"where": "gone"}}' > {place}
pkill -9 -f '{here}/sight_rig.py eye'
[ -e {top}/slow ] && sleep 1.7
echo '{{"where": "'$w'"}}' > {place}
"""); os.chmod(changer, 0o700)
    put(f"{bus}/gdbus", f"#!/bin/sh\ncat {bus}/locked\n"); put(f"{bus}/locked", "(false,)")
    put(f"{bus}/busctl", f"""#!/bin/sh
[ -e {bus}/silent ] && exit 1
case "$*" in *" Match "*) cat {bus}/all;; *getWindowInfo*) cat "{bus}/of-$(for a; do :; done; echo "$a")";; esac
"""); [os.chmod(f"{bus}/{n}", 0o700) for n in ("gdbus", "busctl")]
    def windows(**all_):                        # name: (class, its .desktop file, whether it has a place in the task bar)
        put(f"{bus}/all", json.dumps({"type": "a(sssuda{sv})", "data": [[[f"{n}_{{{w}}}", "a title nobody should read", "", 100, 1.0, {}] for w in all_ for n in (0, 1)]]}))
        for w, (class_, file, bar) in all_.items():
            put(f"{bus}/of-{{{w}}}", json.dumps({"type": "a{sv}", "data": [{"resourceClass": {"type": "s", "data": class_}, "desktopFile": {"type": "s", "data": file}, "skipTaskbar": {"type": "b", "data": not bar}, "caption": {"type": "s", "data": "a title nobody should read"}}]}))
    bat = ("naberius", "", False); windows(bat=bat)
    apps = f"{top}/share/applications"; put(f"{apps}/org.mozilla.firefox.desktop", "[Desktop Entry]\nName=Firefox\nName[de]=Feuerfuchs\n[Desktop Action x]\nName=New window\n")
    path = os.environ["PATH"]; os.environ.update(NABERIUS_CHANGER=changer, NABERIUS_RIG_PLACE=place, PATH=f"{bus}:{path}", XDG_DATA_DIRS=f"{top}/share"); L.SEEN_GAME[:] = [0, False]; id_ = [""]; was, L.running_game = L.running_game, lambda: id_[0]
    def shows(game):
        os.environ["NABERIUS_RIG_WORLD"] = json.dumps({"world": "gamescope-0" if game else "wayland-1", "game": game})
    shows(False); done = lambda: (get(did) or b"").decode().split("\n")[:-1]
    w = World("ways", "go", "thor"); app = w.app(); eye = w.heads["go"].sight; eye.NOTHING = 2
    def look():
        g, _ = window(w, app); g.let_in(8); g.look(.4); return g
    def press(g, to, sure=False, seconds=3):
        """What the Go says to it. While it changes: until its screen is gone, or it says something else."""
        many, end = len(g.words), time.monotonic() + seconds; g.say(S.WISH, json.dumps({"to": to, **({"sure": True} if sure else {})}).encode())
        with contextlib.suppress(OSError):
            while time.monotonic() < end and (len(g.words) == many or g.words[-1]["state"] == "changes"):
                g.look(.1)
        return [(x["state"], x["words"]) for x in g.words[many:]]
    try:
        g = look(); want("the Go says that it can", (g.shape.get("modes"), g.shape["where"]), (True, "desktop"))
        want("nothing open but him: one press", press(g, "game"), [("changes", "Your Go is changing to Game Mode ...")]); want("and it's done, with the word that counts only once", done(), ["switch-to-game-mode"])
        shows(True); g = look(); want("its other world is there", g.shape["where"], "game"); g.look(.3)
        want("there already", press(g, "game"), [("stays", "Your Go is in Game Mode already.")])
        id_[0] = "367520"; names, L.sight.game_name = L.sight.game_name, lambda n: {"367520": "Hollow Knight"}.get(n, "")
        want("a game runs: it's asked first, by its name", press(g, "desktop"), [("asks", "Hollow Knight is still running on your Go. It closes when you switch, and what isn't saved is gone.")])
        id_[0] = "3012345678"; want("one that Steam has no name for", press(g, "desktop")[0][1].split(".")[0], "A game is still running on your Go"); want("nothing has happened by that", done(), ["switch-to-game-mode"])
        want("they have read it, and want it", press(g, "desktop", True), [("changes", "Your Go is changing to the desktop ...")]); want("then it's done", done()[1:], ["switch-to-desktop-mode"]); L.sight.game_name = names; id_[0] = ""
        shows(False); g = look(); windows(bat=bat, a=("org.mozilla.firefox", "org.mozilla.firefox", True), steam=("steam", "steam", True))
        want("a window is open: by the program's name, never by its title. Steam itself doesn't count", press(g, "game"), [("asks", "Firefox is still open on your Go. It closes when you switch, and what isn't saved is gone.")])
        windows(a=("org.mozilla.firefox", "org.mozilla.firefox", True), b=("firefox", "org.mozilla.firefox", True), c=("org.kde.kate", "", True)); want("two programs, three windows", press(g, "game")[0][1], "Firefox and Kate are still open on your Go. They close when you switch, and what isn't saved is gone.")
        windows(**{n: (n, "", True) for n in ("one", "two", "three", "four")}); want("many", press(g, "game")[0][1].split(" are")[0], "One, Two and 2 more")
        windows(a=("", "", True)); want("one without any name", press(g, "game")[0][1].split(".")[0], "A window is still open on your Go")
        put(f"{bus}/silent"); want("the desktop doesn't say: then it's asked, too", press(g, "game")[0], ("asks", "Something may still be open on your Go. It closes when you switch, and what isn't saved is gone.")); os.unlink(f"{bus}/silent"); windows(bat=bat)
        put(f"{bus}/locked", "(true,)"); want("locked: the way past the lock stays shut, however sure", press(g, "game", True), [("stays", "Your Go is locked. Unlock it first, then try again.")]); put(f"{bus}/locked", "(false,)")
        many = len(done()); want("other words", (press(g, "steamos", True, .4), press(g, "game --persistent", True, .4), len(done())), ([], [], many))
        put(f"{top}/refuses"); want("it's refused", press(g, "game")[-1], ("stays", "Your Go couldn't change to Game Mode. Try it there: the icon on the desktop does the same.")); os.unlink(f"{top}/refuses")
        put(f"{top}/nothing"); want("and when simply nothing happens, that's said, too", press(g, "game", seconds=4)[-1], ("stays", "Nothing has changed on your Go. Try it there: the icon on the desktop does the same.")); os.unlink(f"{top}/nothing")
        many = len(done()); g.say(S.WISH, b'{"to": "game"}'); until(lambda: g.look(.05).words[-1]["state"] == "changes"); want("pressed twice: changed once", ([x[0] for x in press(g, "game")], len(done()) - many), (["changes"], 1))
        # a Go without SteamOS Manager
        os.environ.pop("NABERIUS_CHANGER"); shows(True); g = look(); many = len(done()); want("a Go that can't: no button, and a press is answered", (g.shape.get("modes"), press(g, "desktop"), len(done()) - many), (None, [("stays", "Your Go can't do that yet. It needs an update first.")], 0))
        g.sock.close(); os.environ["NABERIUS_CHANGER"] = changer; until(lambda: not eye.now)
        # the PC's own window
        me = w.boxed(); r = me.ask("POST", "/sight", {"id": secrets.token_hex(16), "see": "go"}); p = Page(w, r["page"]); said, shape = [], []
        def hears():
            kind, data = p.hear(); p.say(S.record(S.PING, bytes(8)))
            if kind == 1:
                said.append((json.loads(data)["state"], json.loads(data)["words"]))
            elif data[0] == S.SHAPE:
                shape.append(json.loads(data[S.HEAD.size:]).get("where"))
            elif data[0] == S.PICTURE:
                p.say(S.record(S.SEEN, data[8:16]))
        put(f"{top}/slow")                      # for a while there's nothing to be seen on the Go
        until(lambda: hears() or shape == ["game"]); begun = time.monotonic(); many = len(done())
        while time.monotonic() - begun < .5:
            hears()
        for n, to in enumerate(("desktop", "game", "desktop", "game", "desktop")):          # more often than a broken line is mended
            shows(to != "game"); p.say(S.record(S.WISH, json.dumps({"to": to}).encode())); until(lambda: len(done()) > many + n, 5); until(lambda: hears() or len(shape) > n + 1 and said[-1][0] == "on", 12)
        want("from the PC's window, there and back: it comes back by itself", (shape, done()[many:]), (["game", "desktop", "game", "desktop", "game", "desktop"], ["switch-to-desktop-mode", "switch-to-game-mode"] * 2 + ["switch-to-desktop-mode"]))
        want("and the window says what goes on", list(dict.fromkeys(said[2:])), [("calling", "Your Go is changing to the desktop ..."), ("on", ""), ("calling", "Your Go is changing to Game Mode ...")])          # and never of a line that broke
        put(place, '{"where": "gone"}'); L.sight.CHANGING, was_ = 4, L.sight.CHANGING; put(changer, f"#!/bin/sh\necho '{{\"where\": \"gone\"}}' > {place}\npkill -9 -f '{here}/sight_rig.py eye'\n"); shows(False); p.say(S.record(S.WISH, b'{"to": "game"}')); until(lambda: hears() or said[-1][0] == "over", 20)
        want("it never comes back: that is said", said[-1], ("over", "Your Go didn't come back after the change. Look at it there, then try again.")); L.sight.CHANGING = was_; p.s.close()
        want("nothing else was ever asked of SteamOS Manager", set(done()), {"switch-to-game-mode", "switch-to-desktop-mode"})
    finally:
        L.running_game = was; os.environ["PATH"] = path; [os.environ.pop(n, None) for n in ("NABERIUS_CHANGER", "NABERIUS_RIG_PLACE", "NABERIUS_RIG_WORLD", "XDG_DATA_DIRS")]
    w.close()


def left_alone():
    want("the real services were left alone", os.path.exists(os.environ["SYSTEMCTL_SAID"]), False)


go([line_proves_both, line_has_limits, line_keeps_quick, app_sees_go, ends_from_every_side, line_dies, nobody_there, pc_is_seen, pc_counts, pc_looks, go_looks, go_plays_there, strangers, claude_sees_nothing, claude_is_let_in, claude_is_kept_out, the_command_says_it, stuck_eye, thor_brings_it, broken_part, old_ones, just_waking, two_ways, back_again, left_alone], "every device sees every screen, and nobody else does")
