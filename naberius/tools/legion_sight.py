"""Legion's third part: every device sees the screen of every other. Belongs to legion.py, which hands itself over as L.

Whoever wants to see listens, whoever is seen calls: a screen never stands open for somebody to knock at. The PC introduces
the two and makes a key that is good for this one look. Pictures, sound and buttons go straight from one to the other.
The PC's own screen comes out of Apollo instead, with Moonlight's engine; here it only gets its sign.

Sights: the PC's part. Shown: the part of a device whose screen can be seen. Below them the line both ends speak, and the commands.
"""
import base64
import contextlib
import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import select
import socket
import struct
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.realpath(__file__))
HEAD = struct.Struct(">BBHIQ")          # kind, flags, nothing, length, time in microseconds
SHAPE, PICTURE, SOUND, WORD, ECHO = 1, 2, 3, 4, 5
PAD, POINT, ROLL, PING, KEY, TEXT, SEEN, WISH, BYE = 16, 17, 18, 19, 20, 21, 22, 23, 24
MOST = {SHAPE: 4096, PICTURE: 8 << 20, SOUND: 4096, WORD: 4096, ECHO: 8,                                                    # from the one that is seen
        PAD: 14, POINT: 240, ROLL: 240, PING: 8, KEY: 3, TEXT: 4096, SEEN: 8, WISH: 1024, BYE: 0}                           # from the one that looks
SENT, WANTED = frozenset(range(1, 6)), frozenset(range(16, 25))
ID = re.compile(r"[0-9a-f]{32}")
QUIET = 5                               # seconds without a sound from the other end, and the line is dead
APOLLO = 47989


# ------------------------------------------------------------------ the line
class Broken(OSError):
    """Not our line, or none any more."""


def proof(key, side, id_, a, b):
    return hmac.new(key, f"{side}\n1\n{id_}\n{a}\n{b}".encode(), hashlib.sha256).hexdigest()


def one_line(sock, most=300):
    """A line of text, and not a byte behind it."""
    got = b""
    while not got.endswith(b"\n"):
        if len(got) >= most:
            raise Broken("too long")
        c = sock.recv(1)
        if not c:
            raise Broken("hung up")
        got += c
    return got[:-1].decode("ascii", "replace")


def greet(sock, id_, key, patience=5):
    """The seen one's side: proves itself to the one that looks, and checks that one first."""
    sock.settimeout(patience); a = secrets.token_hex(16)
    sock.sendall(f"LEGION SIGHT 1 {id_} {a}\n".encode())
    b, _, mac = one_line(sock).partition(" ")
    if not re.fullmatch(r"[0-9a-f]{32}", b) or not hmac.compare_digest(mac.encode(), proof(key, "viewer", id_, a, b).encode()):
        raise Broken("a stranger")
    sock.sendall(f"{proof(key, 'seen', id_, a, b)}\n".encode())


def welcome(sock, id_, key, patience=5):
    """The side of the one that looks."""
    sock.settimeout(patience); b = secrets.token_hex(16)
    m = re.fullmatch(r"LEGION SIGHT 1 ([0-9a-f]{32}) ([0-9a-f]{32})", one_line(sock))
    if not m or m[1] != id_:
        raise Broken("a stranger")
    sock.sendall(f"{b} {proof(key, 'viewer', id_, m[2], b)}\n".encode())
    if not hmac.compare_digest(one_line(sock).encode(), proof(key, "seen", id_, m[2], b).encode()):
        raise Broken("a stranger")


def record(kind, data=b"", flags=0, when=0):
    return HEAD.pack(kind, flags, 0, len(data), when) + data


def allowed(kind, size, may):
    """Whether this end may say that at all. Unknown small things are skipped, for a newer other end."""
    if size > MOST.get(kind, 4096) or kind in MOST and kind not in may:
        raise Broken(f"kind {kind} with {size}")
    return kind in may


def all_of(sock, size):
    out = bytearray(size); view, at = memoryview(out), 0
    while at < size:
        n = sock.recv_into(view[at:])
        if not n:
            raise Broken("hung up")
        at += n
    return out


def hear(sock, may):
    """The next record: (kind, flags, time, data). may: what the other end may say."""
    while True:
        kind, flags, _, size, when = HEAD.unpack(all_of(sock, HEAD.size))
        known = allowed(kind, size, may)
        data = all_of(sock, size)
        if known:
            return kind, flags, when, data


def folded(key, own, id_, head):
    """The key of one look on its way to a device, wrapped in that device's own. Folding it twice gives it back."""
    return bytes(x ^ y for x, y in zip(key, hmac.new(own.encode(), f"sight\n{id_}\n{head}".encode(), hashlib.sha256).digest()))


# ------------------------------------------------------------------ a page's own line (RFC 6455)
class Web:
    """The line to our page in the browser: whole messages, both ways."""
    def __init__(self, sock):
        self.sock, self.lock = sock, threading.Lock()

    @staticmethod
    def answer(key):
        return base64.b64encode(hashlib.sha1(key.encode() + b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest()).decode()

    def send(self, *parts, text=False):
        size = sum(map(len, parts))
        head = bytes([0x81 if text else 0x82]) + (bytes([size]) if size < 126 else struct.pack(">BH", 126, size) if size < 65536 else struct.pack(">BQ", 127, size))
        with self.lock:
            self.sock.sendall(b"".join((head, *parts)))

    def hear(self, most=8192):
        """The next message, as bytes. Nothing: it was closed."""
        while True:
            a, b = all_of(self.sock, 2)
            size = b & 127
            if size > 125:
                size = int.from_bytes(all_of(self.sock, 2 if size == 126 else 8), "big")
            if not a & 0x80 or a & 0x70 or not b & 0x80 or size > most:         # whole ones only, masked as a browser does it
                raise Broken("not a page of ours")
            mask, data = all_of(self.sock, 4), all_of(self.sock, size)
            data = bytes(c ^ mask[i & 3] for i, c in enumerate(data))
            if a & 15 == 8:
                return None
            if a & 15 == 9:
                with self.lock:
                    self.sock.sendall(bytes([0x8A, len(data) & 127]) + data[:125])
            elif a & 15 in (1, 2):
                return data


# ------------------------------------------------------------------ the PC
class Sights:
    """Introduces the one who looks to the one who is seen, and knows how it's going. It never sees a picture itself, unless the PC is the one that looks."""
    OFTEN = 2                                           # seconds between two looks at what Apollo has open
    HEAR, CALL, ASK, SAY, KEPT = 5, 25, 75, 30, 40      # seconds: until the seen one has heard of it; until its screen is there; until somebody said yes; between two signs of life; in the list afterwards

    def __init__(self, box, L):
        self.box, self.L, self.news = box, L, box.news
        self.all, self.able, self.turn, self.paged = {}, {}, 1, -1e9
        self.guests = os.path.join(box.at, "apollo.json")               # who was ever let in to Apollo through Legion
        self.sign, self.known = Sign() if L.WINDOWS and not box.alone else None, ""
        if self.sign:
            threading.Thread(target=self.watch, daemon=True).start()

    # who can be seen
    def closed(self):
        s = self.L.read(os.path.join(self.box.at, "settings.json"), {})
        return s.get("sight") is False or s.get("look") is False

    def on(self, who):
        return self.box.desk.there(who)

    def shows(self, see):
        """Which of the Thor's two shows its screen: the app if it's open, or else Termux, which can only ring."""
        return "app" if see == "thor" and "app" in self.box.keys and (self.on("app") or "thor" not in self.box.keys) else see

    def state(self, see):
        """(state, words, status) of a device that somebody wants to see."""
        L = self.L; your = L.cap(L.YOUR[see])
        if see == "box":
            if self.closed():
                return "closed", "The mother box is closed to being seen. On the PC, \"legion sight on\" opens it.", 403
            return ("on", "", 200) if apollo() else ("engine", "Apollo isn't running on your PC, and it shows the PC's screen. Start it there.", 503)
        who = self.shows(see)
        if not self.box.linked(see):
            return "unlinked", f"{your} isn't linked with the mother box yet.", 503
        if not self.on(who):
            return "off", f"{your} is off or out of reach." + (" Or open the Legion app on it." if see == "thor" else ""), 503
        can = self.able.get(who)
        return {"1": ("on", "", 200), "0": ("closed", f"{your} is closed to being seen. On it, \"legion sight on\" opens it.", 403)}.get(can) or ("old", f"{your} needs an update of Legion before its screen can be seen.", 505)

    # what stands in the news of a device
    def heard(self, who, q):
        """What this device says about itself with its long question."""
        self.able[who] = q.get("sight")

    def due(self, who):
        return any(s["to"] == who and (not s["given"] or s["state"] == "over" and s["given"] < 2) for s in self.all.values()) if self.able.get(who) else False

    def give(self, who):
        """The looks this device has to know about: new ones, and those that are over."""
        out = []
        for s in self.all.values() if self.able.get(who) else ():
            if s["to"] != who or not s["key"]:
                continue
            if s["state"] == "over":
                if s["given"] == 1:
                    out.append({"id": s["id"], "over": True})
                s["given"] = 2
            elif not s["given"]:
                s["given"] = 1
                out.append({"id": s["id"], "by": s["by"], "at": s["at"], "seal": folded(s["key"], self.box.keys[who]["key"], s["id"], who).hex(), "can": s["can"], "age": round(time.monotonic() - s["made"], 1)})
        return {"sights": out} if out else {}

    # the requests
    def request(self, who, post, part, q, body, address, gone=None):
        """Everything under /sight that is signed."""
        L = self.L; self.tidy()
        head = "thor" if who == "app" else who
        if who == "phone":
            raise L.No(403, "phone", "The phone's page can't look at screens.")
        if len(part) == 1 and not post:
            return {"devices": [{"head": h, "name": {"box": "Mother Box", "go": "Legion Go", "thor": "Thor"}[h], "state": s, "words": w} for h in ("box", "go", "thor") if (h == "box" or self.box.linked(h)) and h != head for s, w, _ in [self.state(h)]],
                    "sights": [self.view(s) for i, s in self.all.items() if s["state"] != "over" and i == s["id"]]}
        if len(part) == 1:
            return self.ask(who, head, body, address)
        if post and part[1:] == ["pair"]:
            return self.pair(head, body)
        s = self.all.get(part[1])
        if not s or who not in (s["who"], s["to"]) and who != "box":
            raise L.No(404, "nothing", "That look is over.")
        if post:
            return self.tell(who, s, body) if s["id"] == part[1] or who != s["to"] else self.view(s)        # a late word about a line that has been asked for again
        after = int(q["after"]) if re.fullmatch(r"\d{1,9}", q.get("after", "")) else 0
        end = time.monotonic() + 20
        with self.news:
            while s["turn"] <= after and time.monotonic() < end and not self.box.bye.is_set() and not (gone and gone()):
                self.news.wait(min(2, max(0, end - time.monotonic()))); self.tidy()
            return self.view(s)

    def ask(self, who, head, body, address):
        L, see, id_, port = self.L, body.get("see"), body.get("id"), body.get("port")
        if see not in ("go", "thor", "box") or see == head:
            raise L.No(400, "see", "Which screen?")
        if who == "thor":                       # Termux has no window, but a Claude may sit in it
            raise L.No(403, "app", "Open the Legion app on the Thor for that.")
        if not isinstance(id_, str) or not ID.fullmatch(id_):
            raise L.No(400, "id")
        if see != "box" and who != "box" and not (type(port) is int and 1024 < port < 65536):
            raise L.No(400, "port")
        with self.news:
            old = self.all.get(id_)
            if old:                             # the answer got lost on the way
                if (old["who"], old["see"]) != (who, see):
                    raise L.No(409, "id")
                return self.view(old, who)
            what, words, status = self.state(see)
            if status != 200:
                raise L.No(status, what, words, head=see)
            to = self.shows(see)
            for s in self.all.values():         # one viewer for a screen, and one screen for a viewer: the newest look counts
                if s["state"] != "over" and (s["to"] == to or s["who"] == who):
                    self.over(s, "taken" if s["who"] != who else "left")
            self.all[id_] = s = {"id": id_, "see": see, "by": head, "who": who, "to": to, "at": "" if who == "box" or see == "box" else f"{address}:{port}", "key": None if see == "box" else secrets.token_bytes(32),
                                 "can": wishes(body.get("can")), "state": "ready" if see == "box" else "calling", "why": "", "words": "" if see == "box" else f"{L.cap(L.YOUR[see])} is opening its screen.", "made": time.monotonic(), "life": time.monotonic(),
                                 "given": 0, "got": to == "thor", "turn": self.step(), "page": secrets.token_urlsafe(32) if who == "box" else "", "web": None, "line": None, "tries": 0}
            if to == "thor":                    # Termux can only ring there
                s.update(state="asking", words="Look at your Thor and touch the message there.")
            self.news.notify_all()
        self.box.log(f"{who} looks at the screen of {see}")
        return self.view(s, who)

    def pair(self, head, body):
        """Apollo wants to know a new device once: opens its own page on the PC, where the owner types the four digits. Nothing of its login is known here."""
        L, pin = self.L, str(body.get("pin"))
        if head == "box" or not re.fullmatch(r"[0-9]{4}", pin):
            raise L.No(400, "pin")
        what, words, status = self.state("box")
        if status != 200:
            raise L.No(status, what, words, head="box")
        with self.news:
            if time.monotonic() - self.paged < 10:          # one page is enough
                raise L.No(429, "busy", "The page is open on the PC already.")
            self.paged = time.monotonic()
        name = {"thor": "Thor", "app": "Thor", "go": "Go"}[head]; known = self.L.read(self.guests, {}); self.L.keep(self.guests, {**known, "thor" if head == "app" else head: True})
        show_page(f"https://localhost:{APOLLO + 1}/pin")
        return {"words": f"On the PC, Apollo's page has opened. Type {pin} there, {name} as the name, and press Send. Then pick {name} in the list below it and allow it everything there. Otherwise it may only look, or not even that."}

    def view(self, s, who=None):
        out = {k: s[k] for k in ("id", "see", "by", "state", "why", "words", "turn")}
        if who and s["who"] == who:
            out.update({"engine": "moonlight", "port": APOLLO, "app": "Desktop"} if s["see"] == "box" else {"engine": "line", **({"page": s["page"]} if who == "box" else {"seal": folded(s["key"], self.box.keys[who]["key"], s["id"], who).hex()})})
        return out

    def step(self):
        self.turn += 1
        return self.turn

    def change(self, s, **what):
        with self.news:
            s.update(what); s["turn"] = self.step(); self.news.notify_all()

    def tell(self, who, s, body):
        """How it's going, from either end."""
        L, state, why = self.L, body.get("state"), str(body.get("why") or "")
        with self.news:
            if s["state"] == "over":
                return self.view(s)
            s["life"] = time.monotonic()
            if state == "coming" and who == s["to"]:
                s["got"] = True
            elif state == "over" and why == "broken" and who == s["to"] and s["web"] and s["line"]:
                pass                            # the line to our page is just ending: again() sees to it
            elif state == "over":
                self.over(s, why if why in ("stopped", "refused", "unreached", "broken", "late", "left") and who == s["to"] else "left" if who == s["who"] else "stopped")
            elif state in ("asking", "on") and (who == s["to"] or s["see"] == "box" and who == s["who"] and state == "on"):
                if s["state"] != state:
                    self.change(s, state=state, words=f"Say yes on {L.YOUR[s['see']]}." if state == "asking" else "")
                    if s["see"] == "box":
                        self.show(s)
            else:
                raise L.No(400, "state")
        return self.view(s)

    WHY = {"left": "", "stopped": "{your} closed its screen.", "refused": "Somebody said no on {the}.", "taken": "You're looking from another device now.", "unreached": "{your} couldn't reach this device. Look whether Tailscale is on, on both.",
           "broken": "The line broke.", "late": "Nobody answered on {the}. Pick it up and try again.", "quiet": "{your} doesn't answer. Perhaps it has just gone to sleep.", "unlinked": "This device isn't linked any more."}

    def over(self, s, why):
        with self.news:
            if s["state"] == "over":
                return
            your = self.L.YOUR[s["see"]]
            self.change(s, state="over", why="late" if why == "quiet" else why, words=self.WHY[why].format(your=self.L.cap(your), the=your), page="", life=time.monotonic())
            if s["see"] == "box":
                self.show(None)
            with contextlib.suppress(OSError, AttributeError):
                s["line"].shutdown(socket.SHUT_RDWR)            # our page hears the last words first: whisper()

    def tidy(self):
        """What nobody speaks for any more is over."""
        now = time.monotonic()
        with self.news:
            for s in list(self.all.values()):
                age, still = now - s["made"], now - s["life"]
                if s["state"] == "over":
                    if still > self.KEPT:
                        self.all = {i: x for i, x in self.all.items() if x is not s}
                elif s["state"] == "calling" and age > (self.CALL if s["got"] else self.HEAR):
                    self.over(s, "broken" if s["got"] else "quiet")
                elif s["state"] == "asking" and still > self.ASK:
                    self.over(s, "late")
                elif s["state"] in ("on", "ready") and still > self.SAY and not s["line"]:
                    self.over(s, "broken")

    def farewell(self, heads):
        """What still has to be done when these were unlinked: Apollo has a list of its own, and whoever is in it gets to the PC's screen without asking us."""
        known = self.L.read(self.guests, {}); names = [n for h, n in (("thor", "the Thor"), ("go", "the Go")) if h in heads or h == "thor" and "app" in heads]
        sure = [n for h, n in (("thor", "the Thor"), ("go", "the Go")) if n in names and known.get(h)]
        if not names or not sure and not apollo():
            return ""
        show_page(f"https://localhost:{APOLLO + 1}/pin")
        return f"Now throw it out of Apollo, too: on the page that has just opened, find {' and '.join(sure or names)} in the list{'' if sure else ', if it is there,'} and press Unpair. Until then it can still get to this PC's screen, mouse and keyboard.\n"

    def forget(self, heads):
        """These aren't linked any more: whatever they see or show ends now."""
        with self.news:
            for h in heads:
                self.able.pop(h, None)
            for s in list(self.all.values()):
                if s["who"] in heads or s["to"] in heads:
                    self.over(s, "unlinked")

    def close(self):
        with self.news:
            for s in list(self.all.values()):
                self.over(s, "stopped")

    def show(self, s):
        """The sign on the PC's own screen."""
        self.known = f"Seen on {self.L.YOUR[s['by']]}" if s else ""
        if self.sign and self.known:            # and off again: watch(), when nobody gets a picture any more
            self.sign.set(self.known)

    def watch(self):
        """Apollo gives its picture to everybody in its own list, and not all of them tell us. So the sign doesn't rely on anybody's word: it is there whenever Apollo has its doors for pictures open."""
        last = time.monotonic()
        while not self.box.bye.wait(self.OFTEN):
            seen, now = streaming(), time.monotonic()
            if seen or not self.known:
                last = now; self.sign.set((self.known or "Seen from afar") if seen else "")
            elif now - last > 60:               # it was said, but no picture ever came
                self.sign.set("")
        self.sign.set("")

    # the PC as the one that looks: the line comes in at one side, our page sits at the other
    def raw(self, ear, part, q):
        """What isn't signed: the page, its line, and the line of a screen. True: it was one of them."""
        url, here = "/".join(part), ear.server.server_address[0] == "127.0.0.1" and ear.client_address[0] == "127.0.0.1"
        if ear.command != "GET" or url not in ("sight", "sight/page", "sight/line") or ear.headers.get("Legion"):
            return False
        self.tidy()
        if url == "sight/line":
            self.line(ear, q.get("id", ""))
        elif not here:
            raise self.L.No(404, "nothing")
        elif url == "sight":
            page(ear, self.L)
        else:
            self.web(ear)
        return True

    def web(self, ear):
        """Our page opens its line. It has a secret that works once."""
        own = f"127.0.0.1:{ear.server.server_address[1]}"; key = ear.headers.get("Sec-WebSocket-Key", "")
        if ear.headers.get("Host") != own or ear.headers.get("Origin") != f"http://{own}" or ear.headers.get("Upgrade", "").lower() != "websocket" or not re.fullmatch(r"[A-Za-z0-9+/=]{20,30}", key):
            raise self.L.No(403, "origin")
        ear.close_connection = True; sock = ear.connection
        ear.wfile.write((f"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {Web.answer(key)}\r\n\r\n").encode()); ear.wfile.flush()
        sock.settimeout(5); web = Web(sock)
        try:
            first = json.loads(web.hear() or b"null")
            word, can = str(first["page"]), first.get("can")
        except (ValueError, KeyError, TypeError, RecursionError):
            return
        with self.news:
            s = next((s for s in self.all.values() if s["page"] and hmac.compare_digest(s["page"], word)), None)
            if not s or s["state"] == "over" or s["web"]:
                return web.send(b'{"state": "over", "words": "This window is too old. Ask for the screen again."}', text=True)
            s["page"], s["web"] = "", web
            if can:
                s["can"] = wishes(can)
            self.news.notify_all()
        threading.Thread(target=self.whisper, args=(s, web, sock), daemon=True).start()
        try:
            sock.settimeout(QUIET * 4)          # the page says something every second, also while it waits
            while (data := web.hear()) is not None:
                if len(data) < HEAD.size or (size := len(data) - HEAD.size) != HEAD.unpack_from(data)[3]:
                    raise Broken("half a record")
                if allowed(data[0], size, WANTED) and (to := s["line"]):
                    with contextlib.suppress(OSError):          # that line is just breaking. The page stays: again()
                        to.sendall(data)
        except (OSError, struct.error):
            pass
        finally:
            self.over(s, "left")

    def whisper(self, s, web, sock):
        """Tells our page how it's going, until it's over."""
        turn = 0
        with contextlib.suppress(OSError):
            while turn == 0 or what["state"] != "over" and not self.box.bye.is_set():
                with self.news:
                    while s["turn"] <= turn and not self.box.bye.is_set():
                        self.news.wait(2); self.tidy()
                    turn, what = s["turn"], {k: s[k] for k in ("state", "why", "words", "see")}
                web.send(json.dumps(what).encode(), text=True)
            time.sleep(.3)
        with contextlib.suppress(OSError):
            sock.shutdown(socket.SHUT_RDWR)

    def line(self, ear, id_):
        """The seen one calls. It isn't answered before our page is there, and then it has to prove itself."""
        L, sock = self.L, ear.connection
        with self.news:
            s = self.all.get(id_) if ID.fullmatch(id_) else None
            if not s or s["id"] != id_ or s["who"] != "box" or s["line"] or s["state"] == "over":
                raise L.No(404, "nothing")
            end = time.monotonic() + 20
            while not s["web"] and s["state"] != "over" and time.monotonic() < end:
                self.news.wait(max(.05, end - time.monotonic()))
            if not s["web"] or s["state"] == "over" or s["line"]:
                raise L.No(410, "gone")
            web, key = s["web"], s["key"]
        ear.close_connection = True
        ear.wfile.write(b"HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: legion-sight\r\n\r\n"); ear.wfile.flush()
        try:
            sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            welcome(sock, id_, key)
        except (OSError, ValueError):
            return self.box.log("a stranger called at a waiting window")        # the window goes on waiting
        with self.news:
            if s["line"] or s["state"] == "over":
                return None
            s["line"], s["life"] = sock, time.monotonic()
            if s["state"] != "on":
                self.change(s, state="on", words="")
        bye = False
        try:
            sock.settimeout(QUIET)
            while not bye:
                kind, flags, when, data = hear(sock, SENT)
                web.send(HEAD.pack(kind, flags, 0, len(data), when), data); s["life"] = time.monotonic(); bye = kind == WORD and b'"bye"' in data
        except (OSError, struct.error):
            pass
        finally:
            self.again(s, sock, bye)

    def again(self, s, sock, bye):
        """The line to our page is gone. When nobody ended it, the page stays and the other one is asked once more, under a new name and with a new key."""
        end = time.monotonic() + 1.2
        with self.news:
            while s["state"] != "over" and time.monotonic() < end and not self.box.bye.is_set():         # it may still tell why
                self.news.wait(max(.01, end - time.monotonic()))
            if s["state"] == "over" or s["line"] is not sock:
                return
            if bye or s["tries"] >= 3 or self.box.bye.is_set() or self.state(s["see"])[2] != 200:
                return self.over(s, "stopped" if bye else "broken")
            s.update(id=secrets.token_hex(16), key=secrets.token_bytes(32), line=None, given=0, got=s["to"] == "thor", made=time.monotonic(), life=time.monotonic(), tries=s["tries"] + 1)
            self.all[s["id"]] = s                # and under its old name for whoever asks how it's going
            self.change(s, state="calling", words="The line broke. Trying once more.")


def wishes(can):
    """What the one who looks can show, cleaned."""
    can = can if isinstance(can, dict) else {}
    number = lambda k, low, high, other: min(high, max(low, int(can[k]))) if isinstance(can.get(k), (int, float)) and can[k] == can[k] and abs(can[k]) < 1e6 else other
    codecs = [c for c in can.get("codecs", []) if c in ("h264", "hevc", "av1")][:3] if isinstance(can.get("codecs"), list) else []
    return {"codecs": list(dict.fromkeys(codecs + ["h264"])), "w": number("w", 320, 3840, 1920), "h": number("h", 240, 2400, 1200), "fps": number("fps", 10, 120, 60)}


def show_page(address):
    """Opens Apollo's own page in the owner's browser on the PC."""
    if os.name == "nt":
        os.startfile(address)


def apollo():
    """Whether the PC's screen can be had from Apollo."""
    try:
        socket.create_connection(("127.0.0.1", int(os.environ.get("NABERIUS_APOLLO") or APOLLO)), .6).close()
        return True
    except OSError:
        return False


def streaming():
    """Whether Apollo sends a picture just now: it opens these three only for that, and Windows lists who has what open. Nothing is touched for it."""
    import ctypes
    ours = {APOLLO + 9, APOLLO + 10, APOLLO + 11}; list_ = ctypes.WinDLL("iphlpapi")
    for ask, row, where in ((list_.GetUdpTable, 8, 4), (list_.GetUdp6Table, 24, 20)):
        size = ctypes.c_ulong(0); ask(None, ctypes.byref(size), 0)
        room = ctypes.create_string_buffer(size.value + 4096); size.value = len(room)         # a little more, for what opens in between
        if ask(room, ctypes.byref(size), 0) == 0:
            n = struct.unpack_from("<I", room)[0]
            if any(struct.unpack_from(">H", room, 4 + i * row + where)[0] in ours for i in range(min(n, (len(room) - 4) // row))):
                return True
    return False


def page_file():
    return next((p for p in (os.path.join(HERE, "..", "legion", "sight.html"), os.path.join(HERE, "sight.html")) if os.path.exists(p)), None)


def page(ear, L):
    """The window on the PC. Its one script is named by its sum, so nothing else can run in there."""
    if ear.headers.get("Host") != f"127.0.0.1:{ear.server.server_address[1]}" or ear.headers.get("Sec-Fetch-Site", "none") not in ("none", "same-origin", "cross-site") or ear.headers.get("Sec-Fetch-Dest", "document") != "document":
        raise L.No(403, "host")
    if not (at := page_file()):
        raise L.No(500, "page", "The window's page is missing. Update Legion on this PC.")
    with open(at, "rb") as f:
        data = f.read()
    sums = " ".join(f"'sha256-{base64.b64encode(hashlib.sha256(s).digest()).decode()}'" for s in re.findall(rb"<script>(.*?)</script>", data, re.S))
    ear.close_connection = True; ear.send_response(200)
    for k, v in (("Content-Type", "text/html; charset=utf-8"), ("Content-Length", len(data)), ("Connection", "close"), ("Cache-Control", "no-store"), ("X-Content-Type-Options", "nosniff"), ("Referrer-Policy", "no-referrer"), ("X-Frame-Options", "DENY"),
                 ("Cross-Origin-Opener-Policy", "same-origin"), ("Cross-Origin-Resource-Policy", "same-origin"), ("Permissions-Policy", "camera=(), microphone=(), geolocation=(), display-capture=()"),
                 ("Content-Security-Policy", f"default-src 'none'; script-src {sums}; style-src 'unsafe-inline'; img-src data:; connect-src ws://127.0.0.1:{ear.server.server_address[1]}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")):
        ear.send_header(k, str(v))
    ear.end_headers(); ear.wfile.write(data)


# ------------------------------------------------------------------ a device whose screen can be seen
class Shown:
    """On the Go: starts the eye when the PC says that one of the owner's devices wants to see, and tells how it goes.
    On the Thor, in Termux: rings, so that the owner opens the app, which can show the screen."""
    def __init__(self, me, L):
        self.me, self.L, self.lock, self.now, self.seen, self.rung = me, L, threading.Lock(), None, [], set()

    def open(self):
        s = self.L.read(self.me.path("settings"), {})
        return s.get("sight") is not False and s.get("look") is not False

    def says(self):
        """For the long question to the PC. Nothing where there is nothing that could show a screen."""
        return f"&sight={int(self.open())}" if self.me.head == "thor" or self.me.head == "go" and eye() else ""

    def take(self, sights):
        for s in sights if isinstance(sights, list) else []:
            if not isinstance(s, dict) or not ID.fullmatch(str(s.get("id"))):
                continue
            if s.get("over"):
                self.end(s["id"])
            elif s["id"] not in self.seen and isinstance(s.get("age"), (int, float)) and s["age"] < 60:
                self.seen = [*self.seen[-50:], s["id"]]
                threading.Thread(target=self.ring if self.me.head == "thor" else self.begin, args=(s,), daemon=True).start()

    def tell(self, id_, state, why=""):
        with contextlib.suppress(self.L.Away, self.L.No):
            self.me.ask("POST", f"/sight/{id_}", {"state": state, "why": why})

    def ring(self, s):
        who = {"go": "Your Go", "box": "Your PC"}.get(s.get("by"), "Another device")
        self.rung.add(s["id"])
        with contextlib.suppress(OSError, subprocess.TimeoutExpired):
            self.L.quiet(["termux-notification", "--id", "legion-sight", "--title", "Legion", "--content", f"{who} wants to see this screen. Touch to open Legion and say yes.", "--action", "am start -a android.intent.action.VIEW -d legion://sight", "--priority", "high"], timeout=10)

    def end(self, id_):
        if id_ in self.rung:
            with contextlib.suppress(OSError, subprocess.TimeoutExpired):
                self.L.quiet(["termux-notification-remove", "legion-sight"], timeout=10)
        with self.lock:
            if self.now and self.now[0] == id_:
                put_out(self.now[1])

    def begin(self, s):
        """One look, from the first word to the last."""
        L, id_ = self.L, s["id"]
        try:
            key = folded(bytes.fromhex(s["seal"]), self.me.key, id_, self.me.head)
            host, _, port = (s["at"] or self.me.box).rpartition(":")
            if len(key) != 32 or not self.open() or s.get("by") not in ("thor", "box") or not (L.ALONE and host == "127.0.0.1" or L.linked(host) and L.inside(host)):
                raise ValueError
            can = wishes(s.get("can"))          # flat, because the eye reads only that
            job = {"id": id_, "key": key.hex(), "host": host, "port": int(port), "door": "" if s["at"] else f"/sight/line?id={id_}", "by": {"thor": "your Thor", "box": "your PC"}[s["by"]], **can, "codecs": " ".join(can["codecs"])}
        except (KeyError, TypeError, ValueError):
            return self.tell(id_, "over", "broken")
        with self.lock:
            if self.now:
                put_out(self.now[1])
            try:
                p = subprocess.Popen(eye(), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL if not os.environ.get("NABERIUS_LOUD") else None, text=True, start_new_session=True)
            except OSError:
                return self.tell(id_, "over", "broken")
            self.now = id_, p
        threading.Thread(target=self.tell, args=(id_, "coming"), daemon=True).start()
        why, last = "broken", [0]
        try:
            p.stdin.write(json.dumps(job) + "\n"); p.stdin.flush()              # stays open: when it closes, or this service ends, the eye closes too
            def alive():
                while p.poll() is None:
                    if last[0] and time.monotonic() - last[0] > 10:
                        last[0] = time.monotonic(); self.tell(id_, "on")
                    if not self.open():                         # "legion sight off" in the middle of it
                        put_out(p)
                    time.sleep(.25)
            threading.Thread(target=alive, daemon=True).start()
            for line in p.stdout:
                try:
                    what = json.loads(line)
                except ValueError:
                    continue
                if what.get("state") == "on" and not last[0]:
                    last[0] = time.monotonic(); self.tell(id_, "on")
                elif what.get("state") == "over":
                    why = str(what.get("why"))
                    if what.get("at"):                          # for whoever looks for the fault
                        logging.getLogger("legion").warning("the screen wasn't shown any longer: %s", str(what["at"])[:200])
        except OSError:
            pass
        finally:
            put_out(p)
            with self.lock:
                if self.now and self.now[1] is p:
                    self.now = None
            self.tell(id_, "over", why if self.open() else "stopped")

    def close(self):
        with self.lock:
            if self.now:
                put_out(self.now[1])


def put_out(p):
    """Closes an eye or a window: first it may let go of everything, then it has to."""
    with contextlib.suppress(OSError):
        p.stdin.close()
    try:
        p.wait(2)
    except subprocess.TimeoutExpired:
        with contextlib.suppress(OSError):
            p.kill()
        p.wait()


def eye():
    """The program that shows this device's screen, and how it is started: beside the service, which has to give way to games, not below it."""
    if at := os.environ.get("NABERIUS_EYE"):
        return [at]
    at = os.path.join(HERE, "legion-eye")
    return ["systemd-run", "--user", "--quiet", "--collect", "--pipe", "--wait", "-p", "CPUWeight=80", "-p", "MemoryMax=600M", "-p", "OOMScoreAdjust=500", "-p", "NoNewPrivileges=yes", at] if os.path.exists(at) else None


# ------------------------------------------------------------------ the sign on Windows
class Sign:
    """A small eye at the edge of the PC's screen, for as long as somebody sees it. It lets every click through and doesn't go along in the picture."""
    EYE = ("...rrrrr...", "..rkkkkkr..", ".rkkoookkr.", "rkkoowookkr", ".rkkoookkr.", "..rkkkkkr..", "...rrrrr...")
    INK = {"r": 0x2A1E8E, "k": 0x0B0709, "o": 0x2F3BD0, "w": 0xD6E6F0}         # blue, green, red, as Windows wants it

    def __init__(self):
        self.words, self.wish, self.window = "", threading.Event(), None
        self.thread = None

    def set(self, words):
        self.words = words
        if words and not (self.thread and self.thread.is_alive()):
            self.thread = threading.Thread(target=self.run, daemon=True); self.thread.start()
        self.wish.set()

    def run(self):
        import ctypes
        from ctypes import wintypes as w
        user, gdi, kernel = (ctypes.WinDLL(n) for n in ("user32", "gdi32", "kernel32"))
        big = ctypes.c_ssize_t
        proc_t = ctypes.WINFUNCTYPE(big, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
        user.DefWindowProcW.restype, user.DefWindowProcW.argtypes = big, (w.HWND, w.UINT, w.WPARAM, w.LPARAM)
        user.CreateWindowExW.restype = w.HWND
        user.CreateWindowExW.argtypes = (w.DWORD, w.LPCWSTR, w.LPCWSTR, w.DWORD, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, w.HWND, w.HMENU, w.HINSTANCE, w.LPVOID)
        kernel.GetModuleHandleW.restype, kernel.GetModuleHandleW.argtypes = w.HMODULE, (w.LPCWSTR,)
        gdi.CreateSolidBrush.restype = gdi.CreateFontW.restype = gdi.SelectObject.restype = w.HGDIOBJ
        gdi.SelectObject.argtypes, gdi.DeleteObject.argtypes = (w.HDC, w.HGDIOBJ), (w.HGDIOBJ,)
        user.BeginPaint.restype, user.BeginPaint.argtypes, user.EndPaint.argtypes = w.HDC, (w.HWND, w.LPVOID), (w.HWND, w.LPVOID)
        user.FillRect.argtypes, user.DrawTextW.argtypes = (w.HDC, ctypes.POINTER(w.RECT), w.HGDIOBJ), (w.HDC, w.LPCWSTR, ctypes.c_int, ctypes.POINTER(w.RECT), w.UINT)
        gdi.SetTextColor.argtypes, gdi.SetBkMode.argtypes = (w.HDC, w.DWORD), (w.HDC, ctypes.c_int)
        user.SetWindowPos.argtypes = (w.HWND, w.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, w.UINT)
        user.SetLayeredWindowAttributes.argtypes, user.DestroyWindow.argtypes, user.InvalidateRect.argtypes = (w.HWND, w.DWORD, w.BYTE, w.DWORD), (w.HWND,), (w.HWND, w.LPVOID, w.BOOL)
        user.PeekMessageW.argtypes, user.DispatchMessageW.argtypes = (ctypes.POINTER(w.MSG), w.HWND, w.UINT, w.UINT, w.UINT), (ctypes.POINTER(w.MSG),)
        W, H, P = 250, 40, 3

        class Class(ctypes.Structure):
            _fields_ = [("style", w.UINT), ("proc", proc_t), ("a", ctypes.c_int), ("b", ctypes.c_int), ("module", w.HINSTANCE), ("icon", w.HANDLE), ("cursor", w.HANDLE), ("brush", w.HANDLE), ("menu", w.LPCWSTR), ("name", w.LPCWSTR)]

        def paint(h, m, a, b):
            if m == 15:
                room = ctypes.create_string_buffer(128); dc = user.BeginPaint(h, room)
                def fill(x, y, wide, high, colour):
                    r, brush = w.RECT(x, y, x + wide, y + high), gdi.CreateSolidBrush(colour)
                    user.FillRect(dc, ctypes.byref(r), brush); gdi.DeleteObject(brush)
                fill(0, 0, W, H, 0x0B0709); fill(0, H - 2, W, 2, 0x2A1E8E)
                for y, row in enumerate(self.EYE):
                    for x, c in enumerate(row):
                        if c in self.INK:
                            fill(8 + x * P, 9 + y * P, P, P, self.INK[c])
                font = gdi.CreateFontW(-15, 0, 0, 0, 600, 0, 0, 0, 1, 0, 0, 5, 0, "Segoe UI"); was = gdi.SelectObject(dc, font)
                gdi.SetTextColor(dc, 0xD6E6F0); gdi.SetBkMode(dc, 1)
                user.DrawTextW(dc, self.words, -1, ctypes.byref(w.RECT(50, 0, W - 6, H - 2)), 0x24)
                gdi.SelectObject(dc, was); gdi.DeleteObject(font); user.EndPaint(h, room)
                return 0
            return user.DefWindowProcW(h, m, a, b)
        kind = Class(proc=proc_t(paint), module=kernel.GetModuleHandleW(None), name=f"LegionSign{os.getpid()}-{threading.get_ident()}")
        user.RegisterClassW(ctypes.byref(kind))
        wide = user.GetSystemMetrics(0)
        # over everything, not in the taskbar, never in front of the keyboard, clicks go through
        h = user.CreateWindowExW(0x080800A8, kind.name, "Legion", 0x80000000, wide - W - 16, 16, W, H, None, None, kind.module, None)
        user.SetLayeredWindowAttributes(h, 0, 225, 2)
        with contextlib.suppress(AttributeError):
            user.SetWindowDisplayAffinity(w.HWND(h), 0x11)      # Windows 10 and up: not in the picture itself
        self.window = h; user.ShowWindow(w.HWND(h), 4)
        said, msg, over = None, w.MSG(), 0
        while self.words:
            if said != self.words:
                said = self.words; user.InvalidateRect(h, None, True)
            while user.PeekMessageW(ctypes.byref(msg), None, 0, 0, 1):
                user.DispatchMessageW(ctypes.byref(msg))
            if time.monotonic() - over > 2:     # something may have been put on top of it
                over = time.monotonic(); user.SetWindowPos(h, w.HWND(-1), 0, 0, 0, 0, 0x53)
            self.wish.wait(.1); self.wish.clear()
        user.DestroyWindow(h); self.window = None


# ------------------------------------------------------------------ the commands
def browsers():
    """What can show our page without any window dressing, best first."""
    if os.name == "nt":
        roots = [os.environ.get(n, "") for n in ("ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA")]
        return [p for name in (r"Microsoft\Edge\Application\msedge.exe", r"Google\Chrome\Application\chrome.exe", r"BraveSoftware\Brave-Browser\Application\brave.exe") for r in roots if r and os.path.exists(p := os.path.join(r, name))]
    return [os.environ["NABERIUS_BROWSER"]] if os.environ.get("NABERIUS_BROWSER") else []


def window(at, address, word):
    """Opens our page. The secret goes in through a file only the owner can read, never through a command anybody could list, and the file is gone a moment later."""
    folder = os.path.join(at, "window"); os.makedirs(folder, mode=0o700, exist_ok=True)
    path = os.path.join(folder, f"open-{secrets.token_hex(8)}.html")
    with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as f:
        f.write(f'<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Legion</title><body style="background:#09070b"><script>location.replace({json.dumps(f"http://{address}/sight#{word}")})</script>')
    url = "file:///" + path.replace("\\", "/").lstrip("/").replace(" ", "%20").replace("#", "%23")
    for exe in browsers():
        with contextlib.suppress(OSError):
            p = subprocess.Popen([exe, f"--app={url}", f"--user-data-dir={os.path.join(folder, 'browser')}", "--start-fullscreen", "--no-first-run", "--no-default-browser-check", "--hide-crash-restore-bubble", "--disable-extensions", "--disable-sync", "--disable-background-networking", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
                              "--disable-features=Translate,msEdgeSidebarV2,msHubApps", "--autoplay-policy=no-user-gesture-required"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return path, p
    if os.name == "nt":
        os.startfile(path)
        return path, None
    os.unlink(path)
    return None, None


def command(L, at, me, words):
    """legion sight <go|thor|box|stop|on|off>"""
    if words.strip() == "sign":
        return only_sign(L, me)
    if L.by_claude(at):
        print("Only the owner can look at a screen, not Claude."); return 1
    what = words.strip().lower()
    if what in ("on", "off"):
        settings = L.read(os.path.join(at, "settings.json"), {}); settings.pop("sight", None)
        L.keep(os.path.join(at, "settings.json"), settings if what == "on" else {**settings, "sight": False})
        if me.head != "box":
            me.poke()
        here = L.cap(L.YOUR.get(me.head, "this device").replace("your", "this"))
        print(f"{here}'s screen can be seen from your other devices again." if what == "on" else f"{here}'s screen can't be seen from anywhere now. Whoever was looking is out."); return 0
    if what == "stop":
        n = 0
        for s in me.ask("GET", "/sight")["sights"]:
            me.ask("POST", f"/sight/{s['id']}", {"state": "over"}); n += 1
        print("Closed." if n else "Nobody is looking at a screen."); return 0
    see = {"pc": "box", "mother box": "box", "box": "box", "the mother box": "box", "go": "go", "legion go": "go", "my go": "go", "thor": "thor", "my thor": "thor"}.get(what)
    if not see or see == me.head:
        print("Which screen? " + " or ".join(f"legion sight {h}" for h in ("box", "go", "thor") if h != me.head)); return 1
    if me.head == "thor":
        print("Open the Legion app on this Thor for that. Here is no window for it."); return 1
    return on_pc(L, at, me, see) if me.head == "box" else on_go(L, at, me, see)


def only_sign(L, me, ends=None, say=print, every=10):
    """For nab-box: the PC knows that the Go sees its screen, and shows its sign for that long. This opens nothing and shows nothing, so everybody may.
    It ends when its input closes. Does the PC end the look, it prints why and ends with 4. Everything else is no reason to stop a game."""
    gone, id_ = threading.Event(), None
    threading.Thread(target=lambda: ((ends or sys.stdin.buffer).read(), gone.set()), daemon=True).start()
    while not gone.is_set():
        try:
            if not id_:
                id_ = secrets.token_hex(16); me.ask("POST", "/sight", {"id": id_, "see": "box"})
            r = me.ask("POST", f"/sight/{id_}", {"state": "on"})
            if r["state"] == "over":
                id_ = None
                if r["why"] in ("stopped", "taken", "unlinked"):
                    say(r["words"], flush=True); return 4
        except L.No as n:
            id_ = None
            if n.what == "closed":
                say(n.words, flush=True); return 4
            if n.what == "old":
                return 0
        except L.Away:
            pass
        gone.wait(every if id_ else every / 2)
    if id_:
        with contextlib.suppress(L.No, L.Away):
            me.ask("POST", f"/sight/{id_}", {"state": "over"})
    return 0


def on_pc(L, at, me, see):
    if not browsers() and not L.WINDOWS:
        print("There is no window for that here."); return 1
    id_ = secrets.token_hex(16)
    r = me.ask("POST", "/sight", {"id": id_, "see": see})
    path, p = window(at, me.box, r["page"])
    if not path:
        me.ask("POST", f"/sight/{id_}", {"state": "over"}); print("No browser opened, and the window needs one: Edge, Chrome or Firefox."); return 1
    print(r["words"] or "One moment.", flush=True)
    said, turn, begun = r["words"], r["turn"], time.monotonic()
    try:
        while r["state"] != "over":
            r = me.ask("GET", f"/sight/{id_}?after={turn}", hold=25); turn = r["turn"]
            if path and (r["state"] in ("on", "over") or time.monotonic() - begun > 30):
                L.gone(path); path = None
            if r["words"] and r["words"] != said:
                said = r["words"]; print(said, flush=True)
            if r["state"] == "on" and said != "on":
                said = "on"; print("It's open. F11 or the cross at the top closes it.", flush=True)
    except KeyboardInterrupt:
        me.ask("POST", f"/sight/{id_}", {"state": "over"})
    finally:
        if path:
            L.gone(path)
        if p:                                   # it closes itself. If it can't: a browser of its own, with nothing else in it
            with contextlib.suppress(OSError, subprocess.TimeoutExpired):
                p.wait(12 if r["words"] else 3)
            if p.poll() is None:
                p.terminate()
    return 0


def on_go(L, at, me, see):
    """The Go looks. The PC's screen comes through nab-box as ever, the Thor's through a window of our own."""
    if see == "box":
        return subprocess.run([os.path.join(HERE, "nab-box"), "go"]).returncode
    glass = os.environ.get("NABERIUS_GLASS") or os.path.join(HERE, "legion-glass")
    if not os.path.exists(glass):
        print("This Go needs an update first: the window for that is missing."); return 1
    own = "127.0.0.1" if L.ALONE else L.inside(me.box.rpartition(":")[0])
    if not own:
        raise L.Away("tailscale")
    return look(L, me, see, glass, own)


def look(L, me, see, glass, own):
    """Opens our window, has the PC ask the other one, and tells the window how it's going. The window does the rest itself; when
    the line breaks it opens a port once more and wants to be introduced again."""
    p = subprocess.Popen([glass], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    now = {"id": ""}

    def say(**what):
        with contextlib.suppress(OSError, ValueError):          # it was closed meanwhile
            p.stdin.write(json.dumps(what) + "\n"); p.stdin.flush()

    def follow(id_):
        turn, state = 0, ""
        while now["id"] == id_ and state != "over":
            try:
                r = me.ask("GET", f"/sight/{id_}?after={turn}", hold=25)
            except (L.No, L.Away):
                time.sleep(1); continue
            turn, state = r["turn"], r["state"]
            if now["id"] == id_:
                say(**({"over": r["words"]} if state == "over" else {"words": r["words"]}))
    try:
        say(listen=own, see=L.YOUR[see]); code = 1
        for text in p.stdout:
            what = json.loads(text)
            if not what.get("port"):
                continue
            id_ = now["id"] = secrets.token_hex(16); code = 0
            try:
                r = me.ask("POST", "/sight", {"id": id_, "see": see, "port": what["port"], "can": what.get("can")})
                say(id=id_, key=folded(bytes.fromhex(r["seal"]), me.key, id_, me.head).hex())
                threading.Thread(target=follow, args=(id_,), daemon=True).start()
            except (L.No, L.Away) as n:
                words = (n.words if isinstance(n, L.No) else L.why_away(me, n.why)) or "That didn't work."
                say(over=words); print(words); code = 3                    # our window says it
        if not now["id"]:
            print("The window didn't open.")
        return code
    except KeyboardInterrupt:
        return 0
    finally:
        id_, now["id"] = now["id"], ""; put_out(p)
        if id_:
            with contextlib.suppress(L.No, L.Away):
                me.ask("POST", f"/sight/{id_}", {"state": "over"}, patience=3)
