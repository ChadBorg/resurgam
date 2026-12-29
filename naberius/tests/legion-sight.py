#!/usr/bin/python3 -I
"""Every device sees the screen of every other: the introduction, the line, the window on the PC. With pretend screens, all on this computer. Beside legion-see.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from legion_rig import *
import base64, secrets, signal
import sight_rig as R
S = R.S
os.environ["NABERIUS_EYE"] = os.path.join(here, "sight_rig.py")
GO = f"{top}/eye"                            # legion-eye, pretending
put(GO, f"#!/bin/sh\nexec python3 -I '{here}/sight_rig.py' eye\n"); os.chmod(GO, 0o700); os.environ["NABERIUS_EYE"] = GO
S.APOLLO = L.sight.APOLLO = 1                # none is running, until a test says so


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


def pc_looks():
    w = World("window", "go"); me = w.boxed()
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
    p.say(S.record(S.PICTURE, b"x"))        # a page that does what no page of ours does
    want("a wrong word ends it", until(lambda: me.ask("GET", f"/sight/{id_}")["state"] == "over"), True)
    want("no eye is left", until(lambda: not eyes()), True)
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
    def __init__(self, app):
        self.app, self.socks, self.stop, self.yes = app, [], False, True; self.t = threading.Thread(target=self.run, daemon=True); self.t.start()

    def run(self):
        after, of = 0, ""
        while not self.stop:
            try:
                r = self.app.ask("GET", f"/wait?after={after}&of={of}&v=1&live=1&sight=1", hold=20)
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
        host, port = s["at"].split(":"); sock = socket.create_connection((host, int(port)), 5); self.socks.append(sock)
        with contextlib.suppress(OSError, ValueError):
            R.seen(sock, s["id"], S.folded(bytes.fromhex(s["seal"]), self.app.key, s["id"], "app"), tell)


def go_looks():
    """"legion sight thor" on the Go, with a pretend window."""
    w = World("golooks", "go", "thor"); thor = Thor(w.app()); until(lambda: "app" in w.box.sights.able); log_ = f"{top}/told"
    glass = f"{top}/glass"; put(glass, f"#!/bin/sh\nNABERIUS_RIG_LOG='{log_}' exec python3 -I '{here}/sight_rig.py' window\n"); os.chmod(glass, 0o700); os.environ["NABERIUS_GLASS"] = glass
    told = lambda: [json.loads(l) for l in (get(log_) or b"").decode().split("\n") if l]
    out = []; t = threading.Thread(target=lambda: out.append(S.on_go(types.SimpleNamespace(**{**vars(L), "ALONE": True}), f"{w.at}/go/state", w.heads["go"], "thor"))); t.start()
    want("the window gets the Thor", until(lambda: {"in": "your Thor"} in told(), 10), True)
    on = lambda: [x["state"] for x in w.heads["go"].ask("GET", "/sight")["sights"]]
    want("it's on", until(lambda: on() == ["on"]), True)
    until(lambda: thor.socks); time.sleep(.4); thor.socks[0].shutdown(socket.SHUT_RDWR)
    want("the line breaks: asked for and there again", until(lambda: told().count({"in": "your Thor"}) == 2, 15), True)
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
    was, L.sight.eye = go.sight.L.ALONE, lambda: ["/bin/false"]
    go.sight.L.ALONE = False
    for at in ("192.168.0.9:4000", "example.com:4000", "127.0.0.1:4000"):
        go.sight.begin({"id": "b" * 32, "by": "thor", "at": at, "seal": "0" * 64})
    go.sight.L.ALONE = was; del go.sight.tell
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
    look = lambda: subprocess.run(["bash", os.path.join(here, "../tools/nab"), "look"], capture_output=True, text=True, env={**os.environ, "PATH": f"{at}:/usr/bin:/bin", "XDG_RUNTIME_DIR": at})
    streams = "import importlib.machinery as m, importlib.util as u, sys; l = m.SourceFileLoader('spirit', sys.argv[1]); s = u.module_from_spec(u.spec_from_loader('spirit', l)); l.exec_module(s); print(s.streams())"
    p = subprocess.Popen([f"{at}/legion-glass", "30"]); time.sleep(.2); r = look()
    want("no picture of another device's screen", (r.returncode, "Only they" in r.stdout + r.stderr, os.path.exists(f"{at}/taken")), (1, True, False))
    want("and no hands on it", subprocess.run([sys.executable, "-I", "-c", streams, os.path.join(here, "../tools/spirit.py")], capture_output=True, text=True).stdout.strip(), "True")
    p.kill(); p.wait(); look(); want("afterwards as ever", os.path.exists(f"{at}/taken"), True)
    told = "".join((get(os.path.join(here, "../tools", n)) or b"").decode() for n in ("naberius.md", "naberius-game.md", "naberius-legion.md")) + (get(os.path.join(here, "../legion/box.md")) or b"").decode()
    want("no helper's text speaks of it", re.findall(r"(?i)legion sight|legion-eye|legion-glass|/sight\b", told), [])
    want("an errand can't call it", [w_ for w_ in ("legion sight go", "python legion_sight.py", "legion.cmd sight thor", "/usr/libexec/naberius/legion-eye", "legion-glass") if not any(re.search(look, w_.replace("/", "\\")) for look, _ in guard_list())], [])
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


def left_alone():
    want("the real services were left alone", os.path.exists(os.environ["SYSTEMCTL_SAID"]), False)


go([line_proves_both, line_has_limits, line_keeps_quick, app_sees_go, ends_from_every_side, line_dies, nobody_there, pc_is_seen, pc_looks, go_looks, go_plays_there, strangers, claude_sees_nothing, broken_part, old_ones, left_alone], "every device sees every screen, and nobody else does")
