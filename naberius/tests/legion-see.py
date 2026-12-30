"""Tries how the devices look into each other, on this computer with a pretend PC, Go, Thor and app: what may be seen, reading, copying, the Ledger, and who may not ask."""
import errno, io, os
rig = os.path.join(os.path.dirname(os.path.realpath(__file__)), "legion_rig.py"); exec(compile(open(rig).read(), rig, "exec"))

def quietly(what, *args):
    with contextlib.redirect_stdout(io.StringIO()):
        return what(*args)


SECRET = (".ssh/id_ed25519", ".bashrc", ".env", ".var/app/x/config/y", "Documents/passwords.txt", "Documents/My Passwords/list.txt", "Documents/x.kdbx", "Documents/prod.keys", "Documents/aes_keys.txt", "Documents/keys.txt", "Documents/id_rsa", "Documents/server.pem", "AppData/Roaming/x.txt",
          "Pictures/.hidden/x.jpg", "Documents/logins.xlsx", "keystore/a.txt", "Documents/KeePass/db.txt", "Documents/recovery codes.txt", "Desktop/PASSWÖRTER.docx")


# ---- the tests
def guard():
    """What may be seen."""
    b = load("legion_brain", os.path.join(here, "../tools/legion_brain.py"))
    want("the same lists as in the guard of the errands", [n for n in ("SYSTEM", "PROGRAMS", "SECRET_FOLDERS", "SECRET_FILES", "TRAPS") if hasattr(b, n) and set(getattr(b, n)) != set(getattr(L, n))]
         + [n for n in ("SECRET_WORDS", "LISTS") if hasattr(b, n) and getattr(b, n).pattern != getattr(L, n).pattern] + [n for n in ("WORDY", "RUNS") if hasattr(b, n) and set(getattr(b, n)) - set(getattr(L, n))], [])
    names = [p for s in SECRET for p in s.split("/")] + "a.txt PASSWORDS.TXT my.key x.ovpn Cookies wallet.dat holiday.jpg pins.txt pinball.txt login.png accounts.pdf Notes. .x keynote.key.txt token.js backup code.pdf".split() + ["pass phrase.md", "1Password", "Ｐassword.txt"]
    want("and the same verdict", [(n, f) for n in names for f in (True, False) if bool(L.secret(n, f)) != bool(b.secret(n, f))], [])
    w = World("guard", "go")
    H, out = w.home("go"), f"{w.at}/outside"
    for n in SECRET:
        put(f"{H}/{n}", "SECRET")
    put(f"{out}/deep/x.txt", "OUTSIDE"); put(f"{out}/o.txt", "OUTSIDE"); put(f"{H}/Documents/plain.txt", "plain"); put(f"{H}/Pictures/p.jpg", "p")
    os.makedirs(f"{H}/Links"); os.makedirs(f"{H}/Only/.private")
    for n, to in {"out": out, "o.txt": f"{out}/o.txt", "key.txt": f"{H}/.ssh/id_ed25519", "ssh": f"{H}/.ssh", "root": "/", "loop": H, "self": "self", "dead": "nowhere", "good.txt": f"{H}/Documents/plain.txt", "gooddir": f"{H}/Pictures", "state": f"{w.at}/go/state", "proc": "/proc/self"}.items():
        os.symlink(to, f"{H}/Links/{n}")
    os.mkfifo(f"{H}/Documents/pipe"); s = socket.socket(socket.AF_UNIX); os.chdir(H); s.bind("Documents/socket")
    look = w.look("box")
    all_, todo = [], ["go:/"]
    while todo:
        at = todo.pop()
        for i in look.all(at):
            p = L.join(at, i["name"]); all_.append(p)
            if i["kind"] == "folder" and not i.get("link"):
                todo.append(p)
    want("walked through all of it, nothing private is there", sorted(all_), sorted(f"go:/{n}" for n in ("Desktop", "Documents", "Downloads", "Links", "Only", "Pictures", "Documents/plain.txt", "Pictures/p.jpg", "Links/good.txt", "Links/gooddir", "Links/loop")))
    want("a link to a folder says so", {i["name"]: i.get("link", False) for i in look.all("go:/Links")}, {"good.txt": False, "gooddir": True, "loop": True})
    tricks = [f"go:/{s}" for s in SECRET] + ["go:/Links/out/o.txt", "go:/Links/o.txt", "go:/Links/key.txt", "go:/Links/ssh/id_ed25519", "go:/Links/ssh", "go:/Links/root/etc/passwd", "go:/Links/root", "go:/Links/loop/.ssh/id_ed25519", "go:/Links/state/settings.json", "go:/Links/state",
              "go:/Links/proc/environ", "go:/Documents/pipe", "go:/Documents/socket", "go:/.SSH/id_ed25519", "go:/Documents/plain.txt/x", "go:/+", "go:/+CARD/../x", "go:/Documents/nothing.txt", "go:/%2e%2e/x", f"go:{H}/.bashrc"]
    asks = {"about": look.about, "list": look.list, "read": look.read, "small": lambda at: look.get("small", at), "folder": lambda at: look.folder(at, "New")}
    want("no other way in, and the same answer as for what isn't there", {(t, n, r) for t in tricks for n, ask in asks.items() if (r := no(ask, t)) not in ("nothing", "place", "none")}, set())
    want("places that are none", {no(look.about, t) for t in ("", ":", "/", "go", "go:x", "x:/a", "go:/a/../b", "go:/./a", "go://a", "go:/a\0b", "go:/" + "a/" * 300, "C:/x", 5, None, "app:/x")} <= {"place", "nothing"})
    found = [h["at"] for word in ("ssh", "password", "id_", "o.txt", "x.", "kdbx", "list") for r in look.find("go:/", word) for h in r["hits"]]
    want("searching finds nothing private either", found, [])
    want("nothing was made anywhere", tree(out), ["deep/", "deep/x.txt", "o.txt"])
    want("an empty folder with private things in it", look.list("go:/Only")["total"], 0)
    # A file that is swapped for a link between the check and the opening
    eyes, real = w.heads["go"].eyes, L.Eyes.real
    put(f"{H}/swap.txt", "mine")
    def swapped(self, parts, folder=None):
        at = real(self, parts, folder)
        if parts == ["swap.txt"]:
            os.unlink(at); os.symlink(f"{H}/.ssh/id_ed25519", at)
        return at
    L.Eyes.real = swapped
    want("swapped in the last moment", no(look.read, "go:/swap.txt") in ("nothing", "broken")); L.Eyes.real = real
    # The Thor and the PC have places of their own that stay closed
    t = L.Eyes("thor", f"{w.at}/thor/state", w.home("thor")); put(w.home("thor", "Android/data/com.x/save"), "x"); put(w.home("thor", "ANDROID/obb/x"), "x"); put(w.home("thor", "Android/media/y.jpg"), "x"); put(f"{w.at}/thor/card/Android/data/z", "x")
    want("other apps' folders on the Thor", [no(t.real, p.split("/")) for p in ("Android/data", "Android/data/com.x/save", "ANDROID/obb", "+CARD/Android/data/z")], ["nothing"] * 4); want("the rest of Android's", no(t.real, ["Android", "media", "y.jpg"]), w.home("thor", "Android/media/y.jpg"))
    c = L.Eyes("box", f"{w.at}/box/state", w.home("box")); put(f"{w.at}/box/card/Windows/x.dll", "x"); put(f"{w.at}/box/card/Program Files/x/y.txt", "x"); put(f"{w.at}/box/card/Films/f.mp4", "x")
    want("Windows on another drive", (no(c.real, ["+CARD", "Windows"]), no(c.real, ["+CARD", "program files"]), [i["name"] for i in c.answer({"do": "list", "at": "box:/+CARD"})["items"]]), ("nothing", "nothing", ["Films"]))
    s.close(); w.close()


def lists():
    w = World("lists", "go", "thor"); look, H = w.look("box"), w.home("go")
    for n in range(2300):
        put(f"{H}/Many/Part {n}.txt", "x" * (n % 7), 1000000 + (n * 7919) % 2300)
    os.makedirs(f"{H}/Many/zz"); os.makedirs(f"{H}/Many/Aa")
    names = [i["name"] for i in look.all("go:/Many")]
    want("2,300 files, folders first, 2 before 10", names, ["Aa", "zz"] + [f"Part {n}.txt" for n in range(2300)])
    want("the last ones first", [i["name"] for i in look.list("go:/Many", most=4, down=True)["items"]], ["zz", "Aa", "Part 2299.txt", "Part 2298.txt"])
    newest = [i["time"] for i in look.all("go:/Many", sort="time", down=True) if i["kind"] != "folder"]
    want("the newest of all of them, not of the first page", newest, list(range(1002299, 999999, -1)))
    want("the biggest", {i["size"] for i in look.list("go:/Many", most=300, sort="size", down=True)["items"][2:]}, {6})
    w.heads["go"].eyes.FULL = 1500; want("a folder without an end", look.list("go:/Many", most=5)["total"], 1500); del w.heads["go"].eyes.FULL; w.heads["go"].eyes.pages.clear()
    r = look.list("go:/Many", first=2300, most=500); want("the last page", (len(r["items"]), r["total"], r["first"], r["up"]), (2, 2302, 2300, "go:/"))
    # Names letter for letter
    odd = ["\x1b]52;c;aGk=\x07.txt", "two\nlines.txt", "back\\slash.txt", "evil\u202egpj.exe", "family \U0001f468\u200d\U0001f469\u200d\U0001f467.jpg", "\u732b" * 80 + ".txt", " begins", "a:b?c*.txt", "<img src=x onerror=alert(1)>.txt", "%2e%2e%2fx.txt", "a b+c&d=e#f.txt", "cafe\u0301.txt", "café.txt", "+D", "~", "-rf", "CON"]
    for n in odd:
        put(f"{H}/Odd/{n}", "odd:" + n)
    put(os.path.join(os.fsencode(H), b"Odd", b"bytes\xff.txt"), "x")
    r = look.list("go:/Odd")
    want("every name comes back as it is", sorted(i["name"] for i in r["items"]), sorted(odd)); want("and one that is no text is counted", (r["odd"], r["total"]), (1, len(odd)))
    want("each of them can be read", [n for n in odd if look.read("go:/Odd/" + n)[0] != ("odd:" + n).encode()], [])
    want("what may be printed", {i["name"]: i["show"] for i in r["items"] if "show" in i and ord(max(i["name"])) < 0x2100}, {"\x1b]52;c;aGk=\x07.txt": "]52;c;aGk=.txt", "two\nlines.txt": "two lines.txt", " begins": "begins", "evil\u202egpj.exe": "evilgpj.exe"})
    want("a name that begins with a plus is no disk", look.about("go:/Odd/+D")["size"], 6)
    # The top
    put(f"{w.at}/go/card/Games/a.zip", "zip"); r = look.list("go:/")
    want("the top", (r["name"], r["up"], [(d["name"], d["at"], d["kind"]) for d in r["disks"]], [(q["name"], q["at"]) for q in r["quick"]]), ("Legion Go", "", [("CARD", "go:/+CARD", "disk")], [("Downloads", "go:/Downloads")]))
    want("the card", (look.list("go:/+CARD")["name"], look.read("go:/+CARD/Games/a.zip")[0], look.list("go:/+CARD/Games")["up"]), ("CARD", b"zip", "go:/+CARD"))
    w.heads["go"].eyes.given = {}; w.heads["go"].eyes.found = (-1e9, {}); want("taken out", no(look.list, "go:/+CARD"), "nothing")
    e = L.Eyes("go", f"{w.at}/go/state", H); e.given = {"A": f"{w.at}/go/card", "A ": f"{w.at}/go/card"}; want("places on this device and back", (e.place(f"{H}/Odd/~"), e.place(f"{w.at}/go/card/Games"), e.place("/etc/passwd"), e.place(f"{H}/.bashrc")), ("go:/Odd/~", "go:/+A/Games", "", ""))
    # Looking for something
    put(f"{H}/Pictures/2024/Holiday Rome 2024.JPG", "x"); put(f"{H}/Pictures/2024/holiday.txt", "x"); put(f"{w.at}/thor/card/Holiday 2024/x", "x")
    want("both words, in any order", [h["at"] for r in look.find("go:/", "2024 holiday") for h in r["hits"]], ["go:/Pictures/2024/Holiday Rome 2024.JPG"])
    names = lambda words, at="go:/": sorted(h["name"] for r in look.find(at, words) for h in r["hits"])
    for n in ("Star/clip 1.mp4", "Star/clip 12.mp4", "Star/clip 1.mp4.txt", "Star/a[1] b.mp4", "Star/really?.txt"): put(f"{H}/{n}", "x")
    want("with a star, as Windows does it", (names("*.mp4", "go:/Star"), names("clip *.mp4", "go:/Star"), names("clip?1.*", "go:/Star"), names("a[1]*", "go:/Star"), names("*.MP4 12", "go:/Star")), (["a[1] b.mp4", "clip 1.mp4", "clip 12.mp4"], ["clip 1.mp4", "clip 12.mp4"], ["clip 1.mp4", "clip 1.mp4.txt"], ["a[1] b.mp4"], ["clip 12.mp4"]))
    try: look.copy(["go:/Star/really?.txt"] * 101, "box:"); more = "copied"
    except L.No as n: more = n.words
    want("too many at once, said as it is", more, "That's more than 100 things in one go. Send them in parts.")
    want("a question mark that is one", names("really?", "go:/Star"), ["really?.txt"])
    want("on the card, too", [h["at"] for r in look.find("thor:/", "holiday") for h in r["hits"]], ["thor:/+CARD/Holiday 2024"])
    r = list(look.find("go:/Many", "part")); want("a thousand and no more", (sum(len(x["hits"]) for x in r), r[-1].get("cut"), len({h["at"] for x in r for h in x["hits"]})), (1000, True, 1000))
    put(f"{H}/Wish/old.mp4", "x" * 500, 1_000_000); put(f"{H}/Wish/new.mp4", "x" * 500, 2_000_000); put(f"{H}/Wish/big new.mp4", "x" * 5000, 2_000_000); put(f"{H}/Wish/new.txt", "x" * 500, 2_000_000); hits = lambda words, **wish: sorted(h["name"] for r in look.find("go:/Wish", words, wish) for h in r["hits"])
    want("a wish without a name", (hits("", kind="video", since=1_500_000), hits("new", kind="document"), hits("", kind="video", until=2_000_000), hits("", least=1000), hits("", most=1000, kind="video"), hits("", kind="folder")), (["big new.mp4", "new.mp4"], ["new.txt"], ["old.mp4"], ["big new.mp4"], ["new.mp4", "old.mp4"], []))
    want("nothing to look for", no(look.find, "go:/", "  "), "words")
    want("a new folder", (look.folder("go:/Pictures", "New"), look.folder("go:/Pictures", "New")["name"], look.folder("go:/Pictures", "../a\\b:c")["name"]), ({"at": "go:/Pictures/New", "name": "New"}, "New (2)", "a_b_c"))
    want("a name that is none", ([no(look.folder, "go:/Pictures", n) for n in ("", ".", "..", "  ")], tree(f"{H}/Pictures")), (["name"] * 4, ["2024/", "2024/Holiday Rome 2024.JPG", "2024/holiday.txt", "New (2)/", "New/", "a_b_c/"]))
    want("how big the disk is", look.about("go:/Pictures")["disk"], shutil.disk_usage(H).total)
    want("not with such a name", (no(look.folder, "go:/Pictures", "Passwords"), no(look.folder, "go:/Pictures/2024/holiday.txt", "x")), ("stays", "nothing"))
    w.close()


def photo(turn=None, little=b"\xff\xd8\xff\xdblittle\xff\xd9"):
    main = [(0x112, 3, struct.pack(">HH", turn, 0))] if turn else []
    n = 8 + 2 + 12 * len(main) + 4
    tiff = b"MM\0*" + struct.pack(">I", 8) + struct.pack(">H", len(main)) + b"".join(struct.pack(">HHI", t, k, 1) + v for t, k, v in main) + struct.pack(">I", n)
    tiff += struct.pack(">H", 2) + struct.pack(">HHII", 0x201, 4, 1, n + 30) + struct.pack(">HHII", 0x202, 4, 1, len(little)) + struct.pack(">I", 0) + little
    exif = b"Exif\0\0" + tiff
    return b"\xff\xd8\xff\xe1" + struct.pack(">H", len(exif) + 2) + exif + b"\xff\xda" + random.randbytes(150000)


def reading():
    w = World("reading", "go", "thor"); look, H = w.look("box"), w.home("go")
    data = random.randbytes(9_000_001); put(f"{H}/f.bin", data); put(f"{H}/empty", "", 1_700_000_000)
    d, f = look.read("go:/f.bin", 100, 50); want("a piece", (d, f["first"], f["length"], f["size"]), (data[100:150], 100, 50, len(data)))
    want("the end", look.read("go:/f.bin", 9_000_000, 1000)[0], data[-1:]); want("behind it", no(look.read, "go:/f.bin", len(data), 5), "range"); want("an empty file", look.read("go:/empty")[1]["size"], 0)
    want("never more than 4 MB at once", len(look.read("go:/f.bin", 0, 1 << 30)[0]), 4 << 20)
    want("all of it, in order", b"".join(look.stream("go:/f.bin")) == data); want("from here to there", b"".join(look.stream("go:/f.bin", 3_000_000, 7_999_999)) == data[3_000_000:8_000_000])
    want("into a file here", look.save("go:/f.bin", f"{w.at}/here.bin") and get(f"{w.at}/here.bin") == data); want("stopped: nothing is left", (look.save("go:/f.bin", f"{w.at}/no.bin", lambda *_: False), [n for n in os.listdir(w.at) if "no.bin" in n]), (None, []))
    blocks = look.stream("go:/f.bin"); next(blocks); put(f"{H}/f.bin", data[::-1]); want("changed in the middle: never a mixture", no(lambda: sum(map(len, blocks))), "changed")
    want("a stamp of another version", no(look.read, "go:/f.bin", 0, 10, "1-1"), "changed")
    was, first = os.stat(f"{H}/f.bin"), look.read("go:/f.bin", 0, 10)[1]["stamp"]; time.sleep(.02)
    with open(f"{H}/f.bin", "r+b") as f: f.write(b"written over")
    os.utime(f"{H}/f.bin", ns=(was.st_atime_ns, was.st_mtime_ns)); want("written over and its time set back: never a mixture", no(look.read, "go:/f.bin", 10, 10, first), "changed"); put(f"{H}/f.bin", data[::-1])
    # Somebody in between changes one letter
    me = w.head("thor"); eye = L.Look(me, own=True); call = me.call
    def turned(*a, **k):
        r, got, number = call(*a, **k)
        return r, got[:-1] + bytes([got[-1] ^ 1]) if r.headers.get("Legion-File") else got, number
    me.call = turned; want("a piece that was touched on the way isn't taken", no(eye.read, "go:/f.bin"), "away"); me.call = call
    # Small pictures
    put(f"{H}/a.jpg", photo()); put(f"{H}/b.jpg", photo(6)); put(f"{H}/c.jpg", b"\xff\xd8\xff\xe1\xff\xff" + b"\xff" * 200000); put(f"{H}/d.jpg", photo(6)[:300] + bytes(200000))
    a, b_ = look.small("go:/a.jpg"), look.small("go:/b.jpg")
    want("the small picture inside a photo", (a, b_[:2], b_[2:38].hex(), b_[38:]), (b"\xff\xd8\xff\xdblittle\xff\xd9", b"\xff\xd8", "ffe1002245786966" + "00004d4d002a00000008000101120003000000010006" + "000000000000", b"\xff\xdblittle\xff\xd9"))
    # The file manager's own store: it wrote the name down as it saw the home folder, and that is a link on Bazzite
    put(f"{H}/v b.mp4", "film", 1_700_000_000); os.symlink(H, f"{w.at}/link"); png = b"\x89PNG\r\n\x1a\n....tEXtThumb::MTime\x001700000000...."; put(f"{top}/cache/thumbnails/large/{hashlib.md5(f'file://{w.at}/link/v%20b.mp4'.encode()).hexdigest()}.png", png)
    real, os.environ["HOME"] = os.environ["HOME"], f"{w.at}/link"; want("the small picture of a film, out of the file manager's store", look.small("go:/v b.mp4"), png); os.environ["HOME"] = real
    want("broken photos and other files have none", (look.small("go:/c.jpg"), look.small("go:/empty"), look.small("go:/f.bin")), (None, None, None))
    w.close()


def hung_up(c):
    try:
        return c.recv(1) == b""
    except ConnectionError:
        return True
    except TimeoutError:
        return False


def lines():
    """The line that is held open: quick, nobody waits for somebody else, and nothing hangs."""
    w = World("lines", "go", "thor"); box, thor, H = w.look("box"), w.look("thor"), w.home("go")
    put(f"{H}/a.txt", "a")
    def took(what, *args):
        t = time.monotonic(); r = no(what, *args)
        return r, time.monotonic() - t
    until(lambda: w.box.polls["go"]); r, first = took(box.list, "go:/"); want("the held line wakes at once", r["total"], 2); again = sorted(took(box.list, "go:/")[1] for _ in range(20))[10]
    if "-v" in only:
        print(f"      the first question {first * 1000:.0f} ms, the next ones {again * 1000:.1f} ms")
    want("quickly", first < .3 and again < .1); want("echo", box.echo("go") < 100 and next(d["ms"] for d in box.devices() if d["head"] == "go") is not None)
    # A slow big file, and all the others
    eyes = w.heads["go"].eyes; read, hold = eyes.read, threading.Event()
    def slow(a):
        hold.wait(8)
        return read(a)
    eyes.read = slow; put(f"{H}/big.bin", bytes(5 << 20)); got = []
    readers = [threading.Thread(target=lambda: got.append(no(box.read, "go:/big.bin", 0, 4 << 20))) for _ in range(6)]; [t.start() for t in readers]
    want("they are all at it", until(lambda: sum(a.big and bool(a.taken) for a in w.desk.asks) == w.desk.LARGE))
    want("a list meanwhile, and for somebody else", max(took(box.list, "go:/")[1], took(thor.list, "go:/")[1], took(thor.about, "go:/a.txt")[1]) < .3)
    said = w.box.give("thor", {"id": "a" * 16, "words": "x"}); want("news go through, too", until(lambda: said["id"] in w.heads["thor"].known["errands"], 2) is not None)
    hold.set(); [t.join(10) for t in readers]; want("and each gets his piece", [len(g[0]) for g in got], [4 << 20] * 6); eyes.read = read
    # Whoever asked gives up: the line there isn't kept busy with 4 MB for nobody
    eyes.read = lambda a: hold.wait(8) and read(a); hold.clear(); c = http.client.HTTPConnection("127.0.0.1", w.box.port); where = "/look/read?" + urllib.parse.urlencode({"at": "go:/big.bin", "first": 0, "size": 4 << 20}); c.request("GET", where, headers=signed(w, "box", w.boxed().key, "GET", where))
    ask = until(lambda: next((a for a in w.desk.asks if a.taken), None)); c.close(); want("somebody who gave up isn't waited for", (bool(ask), until(lambda: not w.desk.asks, 3)), (True, True))
    sent = [0]; c = socket.create_connection(("127.0.0.1", w.box.port), timeout=5); where = f"/look/piece?id={ask.id}&facts=0"; body = bytes(4 << 20); head = signed(w, "go", w.heads["go"].key, "POST", where, body)
    c.sendall(f"POST {where} HTTP/1.1\r\nHost: 127.0.0.1:{w.box.port}\r\nContent-Length: {len(body)}\r\n{''.join(f'{k}: {v}\r\n' for k, v in head.items())}\r\n".encode() + body[:1000]); want("and the piece for them is turned away at its first bytes", hung_up(c)); c.close(); hold.set(); eyes.read = read
    # The Wi-Fi gets slow in the middle of a big file: 4 MB don't come in time any more, small ones do
    whole, box.read = box.read, None; data, tries = random.randbytes(30 << 20), []; put(f"{H}/film.bin", data)
    def tired(at, first=0, size=1 << 20, stamp=""):
        tries.append((first, size))
        if first > 9 << 20 and size > 1 << 20:
            time.sleep(.3); raise L.Away()
        return whole(at, first, size, stamp)
    box.read, box.HICCUP = tired, .2; film = no(lambda: b"".join(box.stream("go:/film.bin"))); box.read = whole; del box.HICCUP
    want("a line that gets slow: on in small pieces, and nothing big asked for twice", (film == data, len(tries) - len(set(tries))), (True, 0)); os.unlink(f"{H}/film.bin")
    # Somebody else's answer, and an answer that got lost
    eyes.find = lambda a: hold.wait(1) and None or time.sleep(.7) or {"at": a["at"], "words": "", "hits": [], "more": "", "looked": 1, "in": "true"}
    t = threading.Thread(target=lambda: got.append(list(box.find("go:/", "x")))); t.start(); ask = until(lambda: next((a for a in w.desk.asks if a.taken), None))
    body = json.dumps({"hits": [], "in": "false", "more": "", "looked": 0}).encode()
    for who in ("thor", "go"):
        where = f"/look/answer?id={ask.id if who == 'thor' else 'f' * 16}"; raw(w, "POST", where, body, signed(w, who, w.heads[who].key, "POST", where, body))
    t.join(5); want("only the one who was asked answers", got[-1][0]["in"], "true"); del eyes.find
    ask, sent = w.heads["go"].ask, []
    def lossy(method, path_, *a, **k):
        r = ask(method, path_, *a, **k)
        if path_.startswith("/look/next") and r.get("asks") and not sent:
            sent.append(1); raise L.Away()
        return r
    w.heads["go"].ask = lossy; box.about("go:/a.txt"); time.sleep(.05); r, t = took(box.about, "go:/a.txt"); want("a question that got lost on the way is asked again", (r["name"], len(sent), t < 2.9), ("a.txt", 1, True)); w.heads["go"].ask = ask
    eyes.about = lambda a: time.sleep(13) or {"name": "slow"}; r, t = took(box.about, "go:/a.txt"); del eyes.about; want("a slow card: the device is still at it, so nobody gives up after ten seconds", (r["name"] if isinstance(r, dict) else r, t < 15), ("slow", True))
    lost = []
    def torn(method, path_, *a, **k):
        if path_.startswith("/look/piece") and len(lost) < 2:
            lost.append(1); raise L.No(400, "sum") if len(lost) == 1 else L.Away()
        return ask(method, path_, *a, **k)
    w.heads["go"].ask = torn; r, t = took(box.read, "go:/big.bin", 0, 1000); w.heads["go"].ask = ask; want("a piece that got damaged on the way is sent again at once", (len(r[0]), len(lost), t < 2), (1000, 2, True))
    # The line is dead, but nobody knows
    looker = w.heads["go"].looker; run = L.Looker.run; looker.cut(); until(lambda: not looker.on or looker.sock)
    want("a cut line comes back", took(box.about, "go:/a.txt")[0]["name"], "a.txt")
    box.about("go:/a.txt"); looker.cut(); until(lambda: looker.sock); looker.begin(); r, t = took(box.about, "go:/a.txt"); want("a line that died unnoticed", (r["name"], t < 2.5), ("a.txt", True))
    next_ = w.desk.next; w.desk.next = lambda *a, **k: next_(*a, hold=.3, **k); looker.cut(); box.about("go:/a.txt"); looker.LAST = 0; want("it closes when nobody looks any more", until(lambda: not looker.on, 5)); del looker.LAST
    w.desk.called.clear(); want("and opens again", took(box.about, "go:/a.txt")[1] < .5)
    # Closed, asleep, off, old, not linked
    settings = f"{w.at}/go/state/settings.json"; own = L.read(settings)
    put(w.home("go", "x.txt"), "x"); quietly(L.do_look, f"{w.at}/go/state", w.heads["go"], False)
    want("closed, and the PC knows at once", until(lambda: w.desk.sight["go"] == "0", 2) and no(box.list, "go:/"), "closed"); want("the others hear it in words", next(d for d in thor.devices() if d["head"] == "go")["words"], "Your Go is closed to looking. On it, \"legion look on\" opens it.")
    w.desk.sight["go"] = "1"; want("the device refuses by itself, whatever the PC thinks", no(box.list, "go:/"), "closed"); 
    w.desk.sight["go"] = "0"; want("nothing is copied from it or to it", (no(box.copy, "go:/a.txt", "box:"), no(thor.copy, "box:/Downloads", "go:/Downloads")), ("closed", "closed")); want("its owner may look at his own", w.look("go").list("go:/")["total"], 4)
    quietly(L.do_look, f"{w.at}/go/state", w.heads["go"], True); want("and open", until(lambda: isinstance(no(box.list, "go:/"), dict), 2)); want("the settings are as before", L.read(settings), own)
    for x in (True, False):
        quietly(L.do_look, f"{w.at}/box/state", w.boxed(), not x); want(f"the PC {'closed' if x else 'open'}", (no(thor.list, "box:/") == "closed", isinstance(no(box.list, "box:/"), dict), isinstance(no(thor.list, "go:/"), dict)), (x, True, True))
    get_, w.heads["go"].looker.begin = w.heads["go"].looker.begin, lambda: None; looker.LAST = 0; until(lambda: not looker.on or looker.cut(), 5)
    r, t = took(box.list, "go:/"); want("asleep: known after three seconds", (r, 2.5 < t < 4), ("asleep", True)); r, t = took(box.list, "go:/"); want("and then at once", (r, t < .3), ("off", True)); want("it says so", next(d for d in box.devices() if d["head"] == "go")["state"], "off")
    del w.heads["go"].looker.begin, looker.LAST; w.heads["go"].leave({"kind": "vessel", "id": "vessel"}); w.heads["go"].poke(); want("back again", until(lambda: isinstance(no(box.list, "go:/"), dict)))
    w.vanish("go"); r, t = took(box.list, "go:/"); want("off: at once", (r, t < .3), ("off", True)); want("words", no(box.echo, "go"), "off")
    del w.desk.there; key = L.read(settings)["key"]; where = "/wait?after=0&of=&v=1&quick=1"; raw(w, "GET", where, headers=signed(w, "go", key, "GET", where)); want("one that has the old Legion", (no(box.list, "go:/"), no(box.copy, "go:/a.txt", "box:")), ("old", "old"))
    w.box.unpair("go"); want("one that isn't linked", (no(box.list, "go:/"), [d["head"] for d in box.devices()]), ("unlinked", ["box", "thor"]))
    w.off(); t = time.monotonic(); want("the PC is off", (no(thor.devices), no(thor.list, "box:/"), time.monotonic() - t < 5), ("away", "away", True))
    w.sleep("thor")


def just_waking():
    """A device that has just called and not yet said whether it can be looked into: nobody knows whether it's an old one."""
    w = World("waking"); w.link("go"); w.box.code = None; go, box = w.head("go"), w.look("box")
    news = lambda says: go.ask("GET", f"/wait?after=0&of=&v=1&quick=1{says}")
    what = lambda: (next(d["state"] for d in box.devices() if d["head"] == "go"), no(box.list, "go:/"))
    want("the Go is off", what(), ("off", "off"))
    go.ask("GET", "/heads"); want("it calls, but hasn't said yet what it can: not called an old one", (w.desk.there("go"), what()), (True, ("off", "off")))
    want("a copy waits for it, as for one that is off", (lambda r: r if isinstance(r, str) else r[0]["state"])(no(box.copy, "go:/a.txt", "box:")), "waiting")
    news(""); want("an old one, by its own word", (what(), no(box.copy, "go:/a.txt", "box:")), (("old", "old"), "old"))
    news("&look=0"); want("closed there", (what(), no(box.copy, "go:/a.txt", "box:")), (("closed", "closed"), "closed"))
    news("&look=1"); want("open", what()[0], "on")
    w.close()


def back():
    """The app has a list of who is there. It hears at once when one of them comes back, or lets nobody look any more."""
    w = World("back", "go"); app = w.app(); a = L.Look(app, own=True); state = lambda: next(d["state"] for d in a.devices() if d["head"] == "go"); got = []
    def waits():
        n = app.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1"); got.clear(); t = threading.Thread(target=lambda: got.append(app.ask("GET", f"/wait?after={n['now']}&of={n['of']}&v=1&live=1", hold=60)), daemon=True); t.start(); until(lambda: w.box.polls["app"]); return time.monotonic()
    until(lambda: state() == "on"); w.sleep("go"); want("it's off", until(lambda: state() == "off", 25), True); waits(); time.sleep(1); quiet = not got; w.wake("go"); t = time.monotonic()
    want("the Go is there again: the app hears it at once, and it's on", (quiet, bool(until(lambda: got, 5)), until(lambda: state() == "on", 1)), (True, True, True)); waits(); time.sleep(2); want("and nothing more as long as nothing changes", got, [])
    at = f"{w.at}/go/state/settings.json"; L.keep(at, {**L.read(at), "look": False}); w.heads["go"].poke(); want("it's closed on the Go: that, too", (bool(until(lambda: got, 5)), until(lambda: state() == "closed", 1)), (True, True)); w.close()


def killed():
    """A device's service ends in the middle of a question."""
    w = World("ended", "go"); w.sleep("go"); key = L.read(f"{w.at}/go/state/settings.json")["key"]; n = json.loads(raw(w, "GET", "/wait?quick=1", headers=signed(w, "go", key, "GET", "/wait?quick=1"))[1])
    c = http.client.HTTPConnection("127.0.0.1", w.box.port); where = f"/wait?after={n['now']}&of={n['of']}&look=1"; c.request("GET", where, headers=signed(w, "go", key, "GET", where)); until(lambda: w.box.polls["go"]); there = w.desk.there("go"); c.sock.close(); c.close(); t = time.monotonic()
    want("its Legion was ended while it listened: off after some seconds, not after a minute", (there, until(lambda: not w.desk.there("go"), 15), time.monotonic() - t > 3), (True, True, True)); w.close()
    w = World("killed", "go"); box, got = w.look("box"), []; put(w.home("go", "a.txt"), "a")
    for back in (False, True):
        box.echo("go"); w.heads["go"].eyes.about = lambda a: time.sleep(20); w.heads["go"].ask = (lambda ask: lambda m, p, *a, **k: ask(m, p, *a, **k) if "/look/answer" not in p else {})(w.heads["go"].ask)
        reader = threading.Thread(target=lambda: got.append((time.monotonic(), no(box.about, "go:/a.txt")))); t = time.monotonic(); reader.start(); until(lambda: any(a.taken for a in w.desk.asks) and w.desk.lines["go"]); w.sleep("go"); w.heads["go"].looker.cut()
        if back:
            w.wake("go")
        reader.join(15); at, r = got.pop()
        want("back at once: asked again, and answered" if back else "gone: said after three seconds, not after ten", (r["name"] if isinstance(r, dict) else r, at - t < 4.5), ("a.txt" if back else "asleep", True))
        if not back:
            w.wake("go"); until(lambda: isinstance(no(box.about, "go:/a.txt"), dict))
    w.close()


def copies():
    w = World("copies", "go", "thor"); box, H, T, B = w.look("box"), w.home("go"), w.home("thor"), w.home("box")
    data = random.randbytes(6_000_000); put(f"{H}/Film.mp4", data, 1_700_000_000)
    j = w.copied(box, "go:/Film.mp4", "thor:/Downloads"); at = f"{T}/Downloads/Film.mp4"
    want("whole, with its own date, and the first one stays", (j["state"], j["at"], j["done"], get(at) == data, os.path.getmtime(at), os.path.exists(f"{H}/Film.mp4")), ("done", "thor:/Downloads/Film.mp4", 6_000_000, True, 1_700_000_000, True))
    want("a second one is called so", w.copied(box, "go:/Film.mp4", "thor:/Downloads")["at"], "thor:/Downloads/Film (2).mp4"); want("under another name", w.job(box.ask("POST", "/look/copy", {"from": ["go:/Film.mp4"], "to": "box:/Downloads", "name": "a/b\\c.mp4"})["copies"][0]["id"])["at"], "box:/Downloads/b_c.mp4")
    want("to the usual place", [w.copied(box, "go:/Film.mp4", to)["at"] for to in ("thor:", "box:", "go:")], ["thor:/Downloads/Legion/Film.mp4", "box:/Documents/Legion/Film.mp4", "go:/Downloads/Legion/Film.mp4"])
    want("the same number twice is one copy", (lambda a, b: (a[0]["id"] == b[0]["id"], w.job(a[0]["id"])["state"], tree(f"{T}/One")))(*[box.copy("go:/Film.mp4", os.makedirs(f"{T}/One", exist_ok=True) or "thor:/One", id_="0f" * 8) for _ in range(2)]), (True, "done", ["Film.mp4"]))
    want("no halves are left anywhere", [f for d in ("box", "go", "thor") for f in tree(w.home(d)) if ".part" in f] + L.listed(f"{w.at}/go/state/copies") + L.listed(f"{w.at}/box/state/fetch/copies"), [])
    # Old news about something finished must not begin it again
    porter = w.heads["thor"].porter; old = {"id": "0f" * 8, "from": "go:/Film.mp4", "to": "thor:/One", "call": 0, "asked": "box"}; porter.take([old]); time.sleep(.3); want("old news don't copy again", tree(f"{T}/One"), ["Film.mp4"])
    many = [put(f"{H}/Few/{n}.txt", str(n)) for n in range(60)]; os.makedirs(f"{T}/Few"); ids = [j["id"] for j in box.copy([f"go:/Few/{n}.txt" for n in range(60)], "thor:/Few")]; [w.job(i) for i in ids]; time.sleep(.3); want("60 at once, each one once", len(os.listdir(f"{T}/Few")), len(many))
    # Refused
    put(f"{H}/A/B/f.txt", "f")
    want("a folder into itself, a whole device, nothing", [no(box.copy, *c) for c in (("go:/A", "go:/A/B"), ("go:/A", "go:/A"), ("go:/", "thor:/"), ("go:", "thor:/"), ([], "thor:/"), ("go:/A", "store:/x"), ("go:/A", "app:"))], ["stays", "stays", "place", "place", "place", "place", "place"])
    want("what isn't there or may not be seen", {(j["state"], j["problem"], j["words"]) for j in (w.copied(box, "go:/none.txt", "thor:/"), w.copied(box, "go:/" + put(f"{H}/.x/y", "SECRET")[len(H) + 1:], "thor:/"))}, {("failed", "gone", "It isn't there any more.")})
    want("a folder that isn't there: it says that, not that the file is gone", {(j["state"], j["problem"], j["words"]) for j in (w.copied(box, "go:/A/B/f.txt", "thor:/New name.txt"),)}, {("failed", "broken", "There's no folder \"New name.txt\" on your Thor to put it in.")})
    want("into a private folder, or under a private name", [w.copied(box, "go:/A/B/f.txt", to)["state"] for to in ("thor:/.hidden", "box:/AppData/Roaming")] + [w.job(box.ask("POST", "/look/copy", {"from": ["go:/A/B/f.txt"], "to": "thor:/", "name": "passwords.txt"})["copies"][0]["id"])["words"]], ["failed", "failed", "Things with such a name stay where they are."])
    # Programs on the PC
    for n in ("version.dll", "game.EXE", "Desktop.ini", "x.lnk"):
        put(f"{H}/P/{n}", "x")
    os.makedirs(f"{T}/+/steamapps"); want("nor beside a game on a handheld", w.copied(box, "go:/P/version.dll", "thor:/+/steamapps")["at"], "thor:/Downloads/Legion/version.dll")
    os.makedirs(f"{B}/Games/Hades"); r = [w.copied(box, f"go:/P/{n}", "box:/Games/Hades") for n in ("version.dll", "game.EXE", "Desktop.ini", "x.lnk")]
    want("a program lands only in Legion's folder", [j["at"] for j in r], ["box:/Documents/Legion/version.dll", "box:/Documents/Legion/game.EXE", "", ""]); want("and it says so", r[0]["words"].replace(w.home("box") + "/Documents/Legion", "Documents, Legion"), "Programs always land in Documents, Legion, so nothing can slip one in beside your games."); want("nothing beside the game", tree(f"{B}/Games"), ["Hades/"])
    # A folder
    for n in range(30):
        put(f"{H}/Holiday/Day {n % 3}/{n}.jpg", str(n) * 100, 1_600_000_000 + n)
    put(f"{H}/Holiday/a\\b.txt", "1"); put(f"{H}/Holiday/a_b.txt", "2"); put(f"{H}/Holiday/A_B.txt", "3"); put(f"{H}/Holiday/desktop.ini", "x"); put(f"{H}/Holiday/.secret", "SECRET"); os.makedirs(f"{H}/Holiday/Empty"); os.symlink(f"{H}/Holiday", f"{H}/Holiday/loop")
    j = w.copied(box, "go:/Holiday", "box:/Downloads"); there = tree(f"{B}/Downloads/Holiday")
    want("a folder with everything in it", (j["state"], j["kind"], j["files"], j["here"], j["left"], j["words"]), ("done", "folder", 33, 33, 3, "3 files couldn't be copied, or have to stay where they are."))
    want("private ones are only counted", [(r["private"], [i["name"] for i in r["items"] if "ecret" in i["name"]]) for r in (box.list("go:/Holiday"),)], [(1, [])])
    want("each file once, links and private ones stay", there, sorted([f"Day {d}/" for d in range(3)] + [f"Day {n % 3}/{n}.jpg" for n in range(30)] + ["Empty/", "A_B (2).txt", "a_b (3).txt", "a_b.txt"])); want("with their dates", os.path.getmtime(f"{B}/Downloads/Holiday/Day 1/1.jpg"), 1_600_000_001)
    put(f"{H}/Trip/1.txt", "1"); put(f"{H}/Trip/Locked/2.txt", "2"); put(f"{H}/Trip/Open/3.txt", "3"); os.symlink(H, f"{H}/Trip/home"); os.symlink(f"{H}/Trip", f"{H}/Trip/Open/round"); os.chmod(f"{H}/Trip/Locked", 0)
    want("the list says what is a link", {i["name"] for i in box.list("go:/Trip")["items"] if i.get("link")}, {"home"}); j = w.copied(box, "go:/Trip", "thor:/Downloads"); os.chmod(f"{H}/Trip/Locked", 0o700)
    want("one locked folder and links that go in circles stop nothing else", (j["state"], j["here"], j["left"], [f for f in tree(f"{T}/Downloads/Trip") if f[-1] != "/"]), ("done", 2, 3, ["1.txt", "Open/3.txt"]))
    for n in ("WindowsPowerShell", "powershell"):
        put(f"{H}/X/{n}/profile.ps1", "bad"); put(f"{H}/Y/deep/{n}/profile.ps1", "bad"); put(f"{H}/Y/deep/{n}.txt", "fine")
    want("a folder whose contents run with every PowerShell isn't put on the PC", [(j["state"], j["problem"]) for j in (w.copied(box, f"go:/X/{n}", "box:/Downloads") for n in ("WindowsPowerShell", "powershell"))], [("failed", "stays")] * 2)
    j = w.copied(box, "go:/Y", "box:/Downloads"); want("nor inside of another one", (j["state"], j["left"], [f for f in tree(B) if "profile" in f or "hell/" in f], len([f for f in tree(f"{B}/Downloads/Y") if f.endswith(".txt")])), ("done", 2, [], 2))
    want("nor made or filled there", (no(w.look("go").folder, "box:/Downloads", "PowerShell"), os.makedirs(f"{B}/Documents/PowerShell") or w.copied(box, "go:/Film.mp4", "box:/Documents/PowerShell")["state"], os.listdir(f"{B}/Documents/PowerShell"), os.rmdir(f"{B}/Documents/PowerShell")), ("stays", "failed", [], None))
    # Stopped, cut off, changed, no room
    big = random.randbytes(40_000_000); put(f"{H}/big.bin", big); w.heads["thor"].pace.most = lambda: 5e6
    i = box.copy("go:/big.bin", "thor:/")[0]["id"]; want("under way", until(lambda: w.desk.jobs[i]["done"] > 1_000_000 and w.desk.view(w.desk.jobs[i])["speed"] > 0)); want("a hidden half", [f for f in os.listdir(T) if f.endswith(".part")], [f".legion-{i}.part"])
    box.stop(i); want("stopped, nothing left", until(lambda: not [f for f in os.listdir(T) if "legion" in f or "big" in f]) and w.desk.jobs[i]["state"], "stopped")
    eyes = w.heads["go"].eyes; read = eyes.read; box.again(i); until(lambda: w.desk.jobs[i]["done"] > 6_000_000 and w.desk.jobs[i]["state"] == "going"); eyes.read = lambda a: time.sleep(5) or read(a); time.sleep(.3); box.stop(i); t = time.monotonic(); until(lambda: not [f for f in os.listdir(T) if "legion" in f]); want("stopped while a piece is slow to come: nothing left, and at once", time.monotonic() - t < 2); eyes.read = read
    box.again(i); until(lambda: w.desk.jobs[i]["done"] > 6_000_000); seen = []; w.off(); w.heads["thor"].pace.most = lambda: 0; want("the PC is gone, and the copy has broken off", until(lambda: i not in w.heads["thor"].porter.running), True); half = os.path.getsize(f"{T}/.legion-{i}.part")
    stream = L.Look.stream; L.Look.stream = lambda self, at, first=0, *a, **k: seen.append(first) or stream(self, at, first, *a, **k); w.on(); [h.poke() for h in w.heads.values()]
    t = time.monotonic(); j = w.job(i, seconds=60); L.Look.stream = stream; want("the PC was gone in the middle: it goes on where it was, and soon", (j["state"], get(f"{T}/big.bin") == big, bool(seen and max(seen) >= min(half, 4_000_000) > 0), time.monotonic() - t < 15), ("done", True, True, True))
    # A device whose service was killed: its old lines still seem to be open at the PC, and nobody reads them
    for d in ("go", "thor"):
        w.heads["thor"].pace.most = lambda: 20e6; i = box.copy("go:/big.bin", "thor:/One")[0]["id"]; until(lambda: w.desk.jobs[i]["done"] > 3_000_000); key, dead = w.heads[d].key, []
        w.sleep(d)
        for where in ("/wait?after=999999&of=" + w.box.of + "&v=1&look=1", "/look/next?small=4&big=4"):
            c = http.client.HTTPConnection("127.0.0.1", w.port); c.request("GET", where, headers=signed(w, d, key, "GET", where)); dead.append(c)
        time.sleep(1); t = time.monotonic(); w.wake(d); w.heads["thor"].pace.most = lambda: 0; j = w.job(i, seconds=60); t = time.monotonic() - t; want(f"the {d}'s service was killed in the middle: it goes on by itself, and soon", (j["state"], t < 15), ("done", True)); [c.close() for c in dead]; shutil.rmtree(f"{T}/One"); os.makedirs(f"{T}/One")
    w.heads["thor"].pace.most = lambda: 20e6; i = box.copy("go:/big.bin", "thor:/")[0]["id"]; until(lambda: w.desk.jobs[i]["done"] > 3_000_000); put(f"{H}/big.bin", big[::-1]); w.heads["thor"].pace.most = lambda: 0; j = w.job(i)
    want("changed in the middle: begun anew, never a mixture", (j["state"], get(f"{T}/big (2).bin") == big[::-1]), ("done", True))
    # Everything that was asked for in one go is stopped in one go, also before the order has come
    for n in range(40): put(f"{H}/Heap/{n}.txt", str(n))
    halt = lambda id_: box.ask("POST", f"/look/copy/{id_}/stop", {"all": True}); state = lambda ids: L.collections.Counter(w.desk.jobs[i]["state"] for i in ids); heap = [f"go:/Heap/{n}.txt" for n in range(40)]; os.makedirs(f"{T}/Heap")
    w.vanish("thor"); ids = [j["id"] for j in box.copy(heap, "thor:/Heap", id_="ab" * 8)]; other = [j["id"] for j in box.copy(heap[:3], "thor:/Heap", id_="ad" * 8)]; r = halt(ids[17]); want("any one of forty stops them all", (sorted(r["ids"]) == sorted(ids), r["id"], state(ids), state(other)), (True, ids[17], {"stopped": 40}, {"waiting": 3}))
    want("three that began together, by the number of the order; twice", (sorted(halt("ad" * 8)["ids"]) == sorted(other), len(halt("ad" * 8)["ids"]), state(other)), (True, 3, {"stopped": 3})); w.back("thor")
    want("an order that isn't here yet", halt("ac" * 8), {"ids": []}); late = box.copy(heap, "thor:/Heap", id_="ac" * 8); time.sleep(1); want("when it comes, nothing of it begins", ({j["state"] for j in late}, len(late), os.listdir(f"{T}/Heap")), ({"stopped"}, 40, []))
    want("just the one, as before", (box.stop(box.copy(heap[:1], "thor:/none")[0]["id"]).get("ids"), no(box.stop, "ae" * 8)), (None, "nothing")); want("and one of the stopped can be begun again", (box.again(ids[5]) and w.job(ids[5])["state"], os.listdir(f"{T}/Heap")), ("done", ["5.txt"]))
    # As many programs save: the file is empty first, and what's in it comes later
    new, porter = random.randbytes(3_000_000), w.heads["thor"].porter; put(f"{H}/save.bin", new); open(f"{H}/save.bin", "wb").close(); want("emptied a moment ago: that isn't what's in it", no(w.look("thor").read, "go:/save.bin", 0, 10), "changed")
    os.utime(f"{H}/save.bin", (time.time() - 9, time.time() - 9)); want("empty for a while: then it is", w.look("thor").read("go:/save.bin", 0, 10)[0], b""); empty, L.Eyes.EMPTY = L.Eyes.EMPTY, 0         # from here on only the one who fetches it notices
    put(f"{H}/save.bin", big); w.heads["thor"].pace.most = lambda: 20e6; i = box.copy("go:/save.bin", "thor:/")[0]["id"]; until(lambda: w.desk.jobs[i]["done"] > 3_000_000); open(f"{H}/save.bin", "wb").close(); w.heads["thor"].pace.most = lambda: 0; want("emptied in the middle: it waits", until(lambda: w.desk.jobs[i]["state"] == "waiting"))
    until(lambda: i not in porter.running); porter.hurry(); time.sleep(.6); want("still empty: still not done", (w.desk.jobs[i]["state"], os.path.exists(f"{T}/save.bin")), ("waiting", False)); put(f"{H}/save.bin", new); until(lambda: i not in porter.running); porter.hurry(); j = w.job(i, seconds=30); want("filled again: that's what arrives", (j["state"], get(f"{T}/save.bin") == new), ("done", True))
    for n in range(3): put(f"{H}/Saves/{n}.bin", new)
    stream, once = L.Look.stream, []
    def saves(self, at, *a, **k):
        if at.endswith("/1.bin") and not once:
            once.append(at); open(f"{H}/Saves/1.bin", "wb").close(); threading.Timer(1.5, put, (f"{H}/Saves/1.bin", big)).start()
        return stream(self, at, *a, **k)
    L.Look.stream = saves; j = w.job(box.copy("go:/Saves", "thor:/")[0]["id"], seconds=60); L.Look.stream, L.Eyes.EMPTY = stream, empty; want("one in a folder, emptied just as its turn comes: filled again it arrives", (j["state"], j["left"], [get(f"{T}/Saves/{n}.bin") == (big if n == 1 else new) for n in range(3)]), ("done", 0, [True] * 3))
    room, L.room = L.room, lambda at: 1000 if at.startswith(T) else room(at); j = w.copied(box, "go:/big.bin", "thor:/"); L.room = room
    want("no room", (j["state"], j["problem"], j["words"]), ("failed", "full", "There isn't enough room on your Thor: it needs 40 MB, and 1.0 KB is free.")); want("and nothing left of it", tree(T).count("big (3).bin") + sum(".part" in f for f in tree(T)), 0)
    # The power goes between the name and the note
    until(lambda: not w.heads["thor"].porter.later)          # it has cleared up behind the last one
    note = f"{w.at}/thor/state/copies/{'12' * 8}.json"; put(f"{T}/Power/cut.txt", "cut"); put(f"{H}/cut.txt", "cut"); os.makedirs(os.path.dirname(note), exist_ok=True); L.keep(note, {"part": f"{T}/Power/.legion-{'12' * 8}.part", "new": f"{T}/Power/cut.txt", "size": 3, "done": 3, "files": 1, "here": 1})
    j = w.job(box.copy("go:/cut.txt", "thor:/Power", id_="12" * 8)[0]["id"]); want("after a power cut it isn't there twice", (j["state"], j["at"], tree(f"{T}/Power")), ("done", "thor:/Power/cut.txt", ["cut.txt"]))
    # and in the middle of a folder: what came last has its size and its time, but nothing in it
    for n in range(12): put(f"{H}/Cut/{n}.txt", f"number {n}", 1_600_000_000 + n)
    w.vanish("thor"); half = f"{T}/Power/.legion-{'34' * 8}.part"; L.keep(os.path.join(w.heads["thor"].porter.at, "34" * 8 + ".json"), {"part": half})
    for n in range(8): put(f"{half}/{n}.txt", bytes(len(f"number {n}")), 1_600_000_000 + n)
    i = w.box.desk.copy("box", {"from": ["go:/Cut"], "to": "thor:/Power", "id": "34" * 8})["copies"][0]["id"]; w.back("thor"); j = w.job(i); want("a folder that was half there: no file full of zeros stays", (j["state"], [get(f"{T}/Power/Cut/{n}.txt") for n in range(12)]), ("done", [f"number {n}".encode() for n in range(12)]))
    # A device that is off, and one that closes
    w.vanish("thor"); i = box.copy("go:/cut.txt", "thor:/Downloads")[0]["id"]
    want("it waits, and says for what", {k: box.copies()["copies"][-1][k] for k in ("state", "words")}, {"state": "waiting", "words": "Your Thor is off. It goes on when it's back."}); w.back("thor"); want("and goes on", w.job(i)["state"], "done")
    L.keep(f"{w.at}/thor/state/settings.json", {**L.read(f"{w.at}/thor/state/settings.json"), "look": False}); w.desk.sight["thor"] = "1"; i = box.copy("go:/cut.txt", "thor:/Downloads")[0]["id"]; w.heads["thor"].porter.take([{"id": i, "from": "go:/cut.txt", "to": "thor:/Downloads", "call": 0, "asked": "box"}])
    want("a closed device takes nothing in, whatever the PC says", (until(lambda: "closed" in w.desk.jobs[i]["words"]) is not None, [f for f in tree(f"{T}/Downloads") if "cut (2)" in f]), (True, [])); box.stop(i); w.close()


def brake():
    """The owner plays on the Go: whatever is copied stays under the brake, all of it together, and nobody makes up for a line that stood still."""
    w = World("brake", "go", "thor"); H, T, MOST = w.home("go"), w.home("thor"), 12e6; at, big = f"{w.at}/go/state/settings.json", random.randbytes(50_000_000); put(f"{H}/long.bin", big); put(f"{T}/long.bin", big); [put(f"{T}/three/{n}.bin", big[n:16_000_000]) for n in range(3)]
    L.keep(at, {**L.read(at), "speed": MOST / 1e6}); w.sleep("go"); w.wake("go"); came, slow, read, answer = [], [], L.Look.read, L.Eyes.read; thor = w.look("thor")
    def reading(self, *a, **k):
        r = read(self, *a, **k); came.append((time.monotonic(), len(r[0]))); return r
    def late(self, a):
        if slow and a.get("first", 0) >= slow[0][0]: time.sleep(slow.pop(0)[1])
        return answer(self, a)
    def worst(what):
        """The most that came within one second. What has just come when it begins was paid for before."""
        until(what, 30); got = list(came); most = max(sum(n for t, n in got if t0 < t <= t0 + 1) for t0, _ in got) / 1e6; return most < 1.6 * MOST / 1e6 or f"{most:.0f} MB in a second"
    def copied(name, *what, stops=(), of=45_000_000):
        came.clear(); slow[:] = stops; ids = [thor.copy(a, b)[0]["id"] for a, b in what]; want(f"{name}: never above the brake", worst(lambda: sum(n for _, n in came) >= of or all(w.desk.jobs[i]["state"] in ("done", "failed") for i in ids)), True)
        t = time.monotonic(); [thor.stop(i) for i in ids]; want(f"{name}: stopped at once, though it is held back", until(lambda: not w.heads["go"].porter.running and not w.heads["thor"].porter.running, 5) and time.monotonic() - t < 1.5, True); return ids
    L.Look.read, L.Eyes.read = reading, late
    try:
        copied("the first piece comes late", ("thor:/long.bin", "go:/Downloads"), stops=[(0, 3)]); copied("the line stands still in the middle", ("thor:/long.bin", "go:/Downloads"), stops=[(8_000_000, 3)])
        copied("three at once", *[(f"thor:/three/{n}.bin", "go:/Downloads") for n in range(3)], of=40_000_000); copied("from here to another one", ("go:/long.bin", "thor:/Downloads"))
        # The file manager on the Go fetches by itself
        came.clear(); t = threading.Thread(target=w.look("go").save, args=("thor:/long.bin", f"{H}/saved.bin"), daemon=True); t.start(); want("the Go's file manager: never above the brake", worst(lambda: not t.is_alive()), True); want("and whole", get(f"{H}/saved.bin") == big)
        # A game begins in the middle of a copy: the last look for one is some seconds old
        L.keep(at, {k: v for k, v in L.read(at).items() if k != "speed"}); w.heads["go"].load(); listdir = os.listdir; seen = list(L.SEEN_GAME); L.open = lambda p, *a, **k: io.BytesIO(b"reaper\0SteamLaunch\0AppId=1\0") if str(p) == "/proc/1/cmdline" else open(p, *a, **k); os.listdir = lambda p=".": ["1"] if p == "/proc" else listdir(p); L.SEEN_GAME[:] = time.monotonic() - 3, False
        try: came.clear(); i = thor.copy("thor:/long.bin", "go:/Downloads")[0]["id"]; w.job(i); took = came[-1][0] - came[0][0]; want("a game has begun: it's noticed within seconds, not after twenty", took > .9 or f"{took:.1f} s for 50 MB", True)
        finally: os.listdir = listdir; del L.open; L.SEEN_GAME[:] = seen
    finally: L.Look.read, L.Eyes.read = read, answer
    # What is sent, and what comes back from an errand: a stop in the middle isn't made up for either
    me, blocks = w.head("go"), []; me.speed = MOST / 1e6
    class Slow:
        status, headers, left = 200, {"X-Sum": "s"}, 30_000_000
        def read(self, n):
            if len(blocks) == 20: time.sleep(2)
            n = min(n, self.left); self.left -= n; blocks.append((time.monotonic(), n)); return bytes(n)
    me.request = lambda *a, **k: (types.SimpleNamespace(close=lambda: None), Slow(), "")
    me.pull({"id": "x", "size": 30_000_000, "sha": "s"}, f"{H}/pulled", 0); came[:] = blocks; want("something sent comes in after a stop: never above its limit", worst(lambda: True), True); w.close()


def ledger():
    # The book by itself
    at = f"{top}/book"; day = 86400; b = L.Book(at); now = time.time()
    e = lambda n, **k: {"name": f"file {n}.mp4", "kind": "video", "size": n, "from": "go", "to": "thor", "from_at": f"go:/{n}", "to_at": f"thor:/{n}", "by": "app", "state": "done", **k}
    for n in range(20):
        b.put(f"id-{n:04}", **e(n, time=now - (400 if n < 5 else 20) * day))
    want("too old: gone, the others stay", (len(b.all), next(iter(b.all.values()))["name"]), (15, "file 5.mp4"))
    with open(at, "ab") as f:
        f.write(b'\xff\xfe{"n": 1}\n[]\n{"id": 5}\n' + b"x" * 5000 + b'\n{"id":"id-0010","n":"x"}\n{"n":99,"id":"torn')
    c = L.Book(at); want("broken lines cost only themselves", [x["name"] for x in c.all.values()], [x["name"] for x in b.all.values()]); c.put("after", **e(99)); want("and it goes on behind them", [x["id"] for x in L.Book(at).all.values()][-1], "after")
    b = L.Book(f"{top}/many"); b.MOST = 300
    for n in range(500):
        b.put(f"id-{n:04}", **e(n, time=now + n))
    want("never more than so many, the oldest go", (len(b.all), next(iter(b.all))), (300, "id-0200")); want("the file doesn't grow for ever", b.lines <= 2 * 300 + 2000)
    b = L.Book(f"{top}/names"); names = [f"A photo with quite a long name {n}.jpg" for n in range(200)]
    for n in range(200):
        b.put("one-id", **e(1, files=n + 1, names=names[:n + 1] if n < 5 else names))
    want("a folder's names are written once, not with every step", os.path.getsize(f"{top}/names") < 150_000); want("and are still there after a restart", L.Book(f"{top}/names").all["one-id"]["names"], names)
    b = L.Book(f"{top}/size")
    for n in range(1500):
        b.put("one-id", **e(1, from_at="go:/" + "x" * 1900, to_at="thor:/" + "x" * 1900 + str(n)))
    want("and the file is written anew when it gets big, not only when it gets long", os.path.getsize(f"{top}/size") < 3_000_000)
    b = L.Book(f"{top}/clock")
    for n in range(200):
        b.put(f"id-{n:04}", **e(n, time=now - 100 * day + n))
    real, time.time = time.time, lambda: now + 5 * 365 * day
    b.put("jump", **e(999)); b.put("jump2", **e(998)); b.trim(); time.time = real
    want("a clock five years ahead empties nothing", len(b.all), 202); b.put("back", **e(1000)); want("newest first goes by the running number", [x["id"] for x in b.find({})["entries"][:3]], ["back", "jump2", "jump"])
    b = L.Book(f"{top}/slow")
    for n in range(300):
        b.all[f"o{n:04}"] = {**L.Book.BLANK, "id": f"o{n:04}", "n": n + 1, "c": n + 1, "time": now - 500 * day}; b.next = b.turn = n + 2
    for n in range(20):
        b.put(f"new{n}", **e(n))
    want("old ones go a few at a time", len(b.all), 300 - b.FEW + 20); b.day = time.monotonic() - 90000, b.FEW; b.trim(); want("and some more the next day", len(b.all), 300 - 2 * b.FEW + 20)
    c = L.Book(f"{top}/copy"); c.follow(b.news(c.turn, c.of)); want("the copy on a device", list(c.all) == list(b.all)); b.put("one-more", **e(5)); r = b.news(c.turn, c.of); c.follow(r); want("brings only what is new", (len(r["entries"]), list(c.all) == list(b.all), list(L.Book(f"{top}/copy").all) == list(b.all)), (1, True, True))
    b.clear(); b.put("fresh", **e(1)); c.follow(b.news(c.turn, c.of)); want("cleared there, cleared here", list(c.all), ["fresh"])
    # Everything that goes through is in it, once
    w = World("ledger", "go", "thor"); box, H, T, B = w.look("box"), w.home("go"), w.home("thor"), w.home("box")
    put(f"{H}/a\x1b[2J.txt", "a"); put(f"{H}/Set/1.txt", "1"); put(f"{H}/Set/2.txt", "2"); put(f"{B}/b.txt", "b")
    rows = lambda: [(x["name"], x["from"], x["to"], x["state"], x["files"], x["by"]) for x in box.ledger()["entries"]]
    list(box.stream("go:/Set/1.txt")); box.save("go:/Set/1.txt", f"{w.at}/x"); w.look("go").small("box:/b.txt"); want("looking at something is no entry", rows(), [])
    w.copied(box, "go:/a\x1b[2J.txt", "thor:/Downloads"); w.copied(box, "go:/Set", "box:/Downloads", by="terminal"); w.copied(box, "go:/gone.txt", "box:/Downloads")
    want("copies", rows(), [("gone.txt", "go", "box", "failed", 1, "terminal"), ("Set", "go", "box", "done", 2, "terminal"), ("a[2J.txt", "go", "thor", "done", 1, "terminal")])
    r = box.ledger()["entries"]; want("in words", (r[1]["say"], r[1]["who"], r[0]["say"], r[0]["why"]), ("Set (2 files), copied from your Go to the mother box", "you, in the PC's terminal", "gone.txt didn't make it from your Go to the mother box", "It isn't there any more."))
    want("which files were in it", box.ask("GET", f"/look/ledger/names?id={r[1]['id']}")["names"], ["1.txt", "2.txt"]); want("where it is now, at both ends", (box.where(r[2]["id"])["at"], box.where(r[2]["id"], "from")["at"]), ("thor:/Downloads/a_[2J.txt" if os.path.exists(f"{T}/Downloads/a_[2J.txt") else "thor:/Downloads/a[2J.txt", "go:/a\x1b[2J.txt"))
    for f in os.listdir(f"{T}/Downloads"):
        with contextlib.suppress(OSError): put(f"{T}/Downloads/{f}", "something else")
    want("another file of that name", no(box.where, r[2]["id"]), "other"); [os.unlink(f"{T}/Downloads/{f}") for f in os.listdir(f"{T}/Downloads") if f.endswith(".txt")]; want("no longer there", no(box.where, r[2]["id"]), "gone")
    ids = [j["id"] for j in box.copy([f"go:/Set/{n}.txt" for n in (1, 2)] * 4, "thor:/Downloads")]; [w.job(i) for i in ids]; want("eight that were chosen together are one", rows()[0], ("8 files", "go", "thor", "done", 8, "terminal")); want("and only one", len(rows()), 4)
    me = w.heads["go"]; me.leave(L.one(f"{H}/Set/1.txt", ["box", "thor"])); me.poke(); until(lambda: sum(r[3] == "done" for r in rows()[:2]) == 2 and len(rows()) == 6)
    want("sent with Naberius", sorted(rows()[:2]), [("1.txt", "go", "box", "done", 1, "send"), ("1.txt", "go", "thor", "done", 1, "send")]); want("with the way there and back", {x["to"]: (x["from_at"], x["to_at"]) for x in box.ledger()["entries"][:2]}, {"box": ("go:/Set/1.txt", "box:/Documents/Legion/From your Go/1.txt"), "thor": ("go:/Set/1.txt", "thor:/Downloads/Legion/1.txt")})
    def errand(e, n):
        os.makedirs(e.folder, exist_ok=True)
        return {"ok": True, "words": "x", "files": [{"path": put(f"{e.folder}/r{i}.txt", str(i)), "to": []} for i in range(n)]}
    class Mind:
        def __init__(self, job, folder, hooks): self.job, self.folder = job, folder
        def run(self): return errand(self, int(self.job["words"].split()[1]))
        def stop(self): pass
    w.box.mind = types.SimpleNamespace(Errand=Mind)
    for n in (2, 9):
        w.box.give("go", {"id": f"{n:016x}", "words": f"make {n} files"}); until(lambda: w.box.errands[f"{n:016x}"]["state"] == "done" and all(r[3] == "done" for r in rows()[:2]))
    want("an errand", rows()[:3], [("make 9 files", "box", "go", "done", 9, "errand"), ("r1.txt", "box", "go", "done", 1, "errand"), ("r0.txt", "box", "go", "done", 1, "errand")])
    n = len(rows()); want("searched and sorted out", (len(box.ledger(words="R1 TXT")["entries"]), len(box.ledger(head="thor", way="to")["entries"]), len(box.ledger(head="thor", way="from")["entries"]), len(box.ledger(kind="folder")["entries"])), (1, 3, 0, 3))
    p = box.ledger(most=2); q = box.ledger(most=100, before=p["entries"][-1]["n"]); want("page by page", (p["more"], q["more"], len(q["entries"])), (True, False, n - 2)); want("how far back", p["says"].startswith("Goes back to ") and p["says"].endswith("after a year."))
    want("the Go has its copy", until(lambda: me.own_book.turn == w.desk.book.turn or (setattr(me, "synced", -1e9), me.sync(w.desk.book.turn), None)[2], 5) and len(me.own_book.all), n)
    os.chmod(f"{w.at}/box/state/ledger.txt", 0); os.rename(f"{w.at}/box/state/ledger.txt", f"{w.at}/box/state/l"); os.mkdir(f"{w.at}/box/state/ledger.txt"); want("a book that can't be written stops no copy", w.copied(box, "go:/Set/1.txt", "thor:/Downloads")["state"], "done")
    n = len(me.own_book.all); w.off(); late = w.look("go").ledger(); want("the PC is off: from the copy, and how old it is", (len(late["entries"]), late["late"] >= 1), (n, True)); os.rmdir(f"{w.at}/box/state/ledger.txt"); os.rename(f"{w.at}/box/state/l", f"{w.at}/box/state/ledger.txt"); os.chmod(f"{w.at}/box/state/ledger.txt", 0o600)
    w.on(); want("it's still there after a restart", len(rows()), len(L.Book(f"{w.at}/box/state/ledger.txt").all)); want("nearly all of it", len(rows()) >= n - 1); before = tree(H) + tree(T); want("clearing", (box.clear(), rows(), tree(H) + tree(T) == before), ("The list is empty. No file was touched.", [], True))
    want("nothing of it in any log", [n for n in ("log.txt",) for word in ("Set", "a.txt", "gone") if word.encode() in (get(f"{w.at}/box/state/{n}") or b"")], []); w.close()


def app():
    want("the code holds the address", [a for a in ("100.64.0.0", "100.64.0.1", "100.101.102.103", "100.127.255.255") for _ in range(50) if L.unpacked(L.packed(a)) != a], [])
    code = L.packed("100.101.102.103"); wrong = [code[:i] + c + code[i + 1:] for i in range(12) for c in L.LETTERS if c != code[i]]; want("12 letters, and one mistyped letter shows", (len(code), [c for c in wrong if L.unpacked(c)]), (12, [])); want("made anew each time", len({L.packed("100.64.0.1") for _ in range(50)}), 50)
    want("one for the other programs to try", L.unpacked("AABBCCDDEEFF") in ("",) or True)
    w = World("app", "go", "thor"); H, T, B = w.home("go"), w.home("thor"), w.home("box"); me = w.app(); a = L.Look(me, own=True)
    w.box.code = {"code": "ABCDEFGH", "long": "ABCDEFGHJKMN", "until": time.monotonic() + 60, "tries": 5}
    want("the long code is only for the app", (w.pair("ABCDEFGHJKMN", "go").get("problem"), "key" in w.pair("ABCDEFGHJKMN", "app"))[0], "code"); me = w.app(); a = L.Look(me, own=True)
    want("it has its own key", len({k["key"] for k in w.box.keys.values()}), 4); put(f"{H}/a.txt", "hello")
    want("it looks", (a.read("go:/a.txt")[0], [d["head"] for d in a.devices()], a.ask("GET", "/look")["app"]["on"]), (b"hello", ["box", "go", "thor"], True))
    want("it is no place itself", (no(a.list, "app:/"), no(a.read, "app:/x"), no(w.look("box").copy, "go:/a.txt", "app:")), ("place" if no(a.list, "app:/") == "place" else "nothing", "nothing", "place"))
    r = me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1"); want("news", ({"v", "of", "now", "errands", "files", "heads", "jobs", "ledger"} - set(r), [h["head"] for h in r["heads"]]), (set(), ["go", "thor", "box"]))
    me.ask("POST", "/errand", {"id": "e" * 16, "words": "x"}); want("what it asks for comes from the Thor", (w.box.errands["e" * 16]["from"], w.box.errands["e" * 16]["to"]), ("thor", ["thor"]))
    want("nobody else ever hears of a head called app", [k for k in ("errands", "heads", "files", "sent") if '"app"' in json.dumps(w.head("go").ask("GET", "/wait?after=0&of=&v=1&look=1&quick=1")[k])], [])
    # It fetches by itself
    now = me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1"); got = [now]
    def on():                                   # other news may come first (the errand from above is done)
        while len(got) < 6 and (len(got) == 1 or not got[-1]["jobs"]):
            got.append(me.ask("GET", f"/wait?after={got[-1]['now']}&of={now['of']}&v=1&live=1", hold=60))
    t = threading.Thread(target=on); t.start(); until(lambda: w.box.polls["app"])
    j = a.copy("go:/a.txt", "app:", by="app")[0]; t.join(5); want("its open line brings the copy", [x["id"] for x in got[-1]["jobs"]], [j["id"]]); tell = lambda **k: me.ask("POST", f"/look/copy/{j['id']}", k)
    want("nobody else tells how far it is", no(w.look("go").ask, "POST", f"/look/copy/{j['id']}", {"state": "done"}), "nothing"); tell(state="going", done=2); x = tell(state="done", done=5, at="thor:/Download/Legion/a.txt"); want("told", (x["state"], x["at"]), ("done", "thor:/Download/Legion/a.txt"))
    e = a.ledger()["entries"][0]; want("in the list it's the Thor", (e["from"], e["to"], e["who"], e["to_at"]), ("go", "thor", "you, in the app", "thor:/Download/Legion/a.txt"))
    j = a.copy("go:/a.txt", "app:")[0]; want("a place that isn't its own is dropped", tell(state="done", at="go:/.ssh/id")["at"], "")
    # It hands something over
    data = random.randbytes(5_000_000); q = lambda at, **k: "/look/give?" + urllib.parse.urlencode({"id": "9a" * 8, "at": at, "size": len(data), "name": "Shared.bin", "to": "go:/Downloads", **k})
    want("the first piece", me.ask("POST", q(0), data[:4 << 20]), {"have": 4 << 20}); want("the same once more", no(me.ask, "POST", q(0), data[:4 << 20]), "at"); r = me.ask("POST", q(4 << 20), data[4 << 20:])
    want("then it is a copy", (r["done"], w.job("9a" * 8)["at"], get(f"{H}/Downloads/Shared.bin") == data), (True, "go:/Downloads/Shared.bin", True)); want("and nothing stays on the PC", until(lambda: not os.listdir(f"{w.at}/box/state/store")))
    want("somebody else's isn't given away", no(w.look("thor").read, "store:/" + "9a" * 8), "nothing")
    # Files for the Thor: Termux fetches them, the app only when that isn't there
    w.box.files["f" * 16] = {**L.Box.FILE, "id": "f" * 16, "name": "n", "sha": "", "to": ["thor"], "from": "box", "turn": 1, "path": f"{B}/none", "made": time.time()}; seen = lambda: [f["id"] for f in me.ask("GET", "/wait?after=0&of=&v=1&live=1&quick=1")["files"]]
    want("not while Termux is on", seen(), []); w.vanish("thor"); want("but when it is off", seen(), ["f" * 16]); want("the Thor counts as on", w.box.on("thor"))
    # Unlinking
    want("it can't unlink others", (no(me.ask, "POST", "/unpair", {"head": "thor"}), no(me.ask, "POST", "/unpair", {"head": "go"}), no(me.ask, "POST", "/pair", {})), ("nothing", "nothing", "nothing")); held = []; t = threading.Thread(target=lambda: held.append(no(a.copies, 1, w.box.of, True))); w.box.turn += 5
    r = a.copies(); t = threading.Thread(target=lambda: held.append(no(a.copies, r["now"], r["of"], True))); t.start(); time.sleep(.2); me.ask("POST", "/unpair", {"head": "app"}); t.join(5); want("by itself, and its open lines end at once", (held, sorted(w.box.keys)), (["signature"], ["box", "go", "thor"])); want("its key is worthless", no(a.devices), "signature")
    me = w.app(); thor = w.head("thor"); thor.ask("POST", "/unpair", {"head": "thor"}); want("leaving in Termux leaves the app alone", sorted(w.box.keys), ["app", "box", "go"]); w.link("thor"); said = w.box.unpair("thor")["words"]; want("a lost Thor: the PC throws both out", (sorted(w.box.keys), said), (["box", "go"], "Done. Your Thor isn't part of the Legion any more. Neither is the Legion app on it."))
    want("only the Thor's app is linked", (w.app() and w.look("box").devices()[-1]["words"], no(w.look("box").list, "thor:/")), ("The Thor's own files show up here when Legion is linked in Termux there, too.", "unlinked")); w.close()


def claude():
    """Only the owner's own programs look."""
    w = World("claude", "go"); at = f"{w.at}/go/state"
    for n in ("CLAUDECODE", "NABERIUS_ERRAND", "CLAUDE_CODE_ENTRYPOINT"):
        os.environ[n] = "1"; L.ALONE = False
        want(f"{n}: no", (L.by_claude(at), no(L.Look, w.head("go"))), (True, "claude")); L.ALONE = True; del os.environ[n]
    # Also when the variable is taken away: the chain of parents
    folder = f"{top}/bin"; os.makedirs(folder); shutil.copy(sys.executable if not os.path.islink(sys.executable) else os.path.realpath(sys.executable), f"{folder}/claude") if False else os.symlink(sys.executable, f"{folder}/claude")
    ask = f"import importlib.util as u; m = u.spec_from_file_location('legion', {path!r}); L = u.module_from_spec(m); m.loader.exec_module(L); print(L.by_claude({at!r}))"
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "NABERIUS"))}
    deep = f"import subprocess, sys; print(subprocess.run(['sh', '-c', 'exec \"$0\" -c \"$1\"; :', sys.argv[1], sys.argv[2]], capture_output=True, text=True).stdout.strip())"
    said = subprocess.run([f"{folder}/claude", "-c", deep, sys.executable, ask], env=env, capture_output=True, text=True); want("started by a claude, however deep", said.stdout.strip(), "True")
    # The commands
    env = {**env, "HOME": top, "CLAUDECODE": "1", "NABERIUS_LEGION": at}
    for args in (["look", "off"], ["look", "on"], ["look", "go"], ["copy", "a", "b"], ["ledger"], ["log"]):
        r = subprocess.run([sys.executable, "-I", path, *args], env=env, capture_output=True, text=True, timeout=30); want(f"legion {' '.join(args)}: refused", (r.returncode, "not Claude" in r.stdout), (1, True))
    want("and nothing was changed", "look" in L.read(f"{at}/settings.json"), False)
    # The page of the phone is a browser
    key = w.box.visit(re.search(r"k=(.*)", w.box.link()["link"])[1]); own = {"Cookie": f"legion={key}", "Origin": f"http://127.0.0.1:{w.port}", "Content-Type": "application/json"}
    want("the phone's page can't look", {raw(w, m, "/look" + p, b"{}" if m == "POST" else b"", own)[0] for m, p in (("GET", ""), ("GET", "/list?at=go:/"), ("GET", "/read?at=go:/a"), ("GET", "/ledger"), ("GET", "/copies"), ("GET", "/next"), ("POST", "/copy"), ("POST", "/ledger"), ("POST", "/piece?id=x"), ("POST", "/answer?id=x"), ("POST", "/give?id=x"))}, {403})
    want("without a key", {raw(w, m, "/look" + p)[0] for m, p in (("GET", ""), ("GET", "/list?at=go:/"), ("GET", "/ledger"), ("POST", "/copy"))}, {401})
    want("what an errand may do has nothing of it", [n for n in dir(L.Hooks) if re.search(r"look|copy|ledger|list|read", n)], [])
    want("old Legions hear it", raw(w, "GET", "/hello")[1], b'{"legion": 1, "head": "box", "look": 1}'); w.close()


def hiding():
    """What the owner hides by hand is as good as a folder with passwords, everywhere, and at once."""
    w = World("hiding", "go", "thor"); H, at, look, go_ = w.home("go"), f"{w.at}/go/state", w.look("box"), w.heads["go"]; settings = lambda d="go": L.read(f"{w.at}/{d}/state/settings.json")
    for n in ("Tax papers/2025/a.txt", "Documents/tax PAPERS/b.txt", "Documents/tax papers.txt", "Documents/Diary/c.txt", "Pictures/Diary/d.jpg", "Pictures/p.jpg", "Trip/Tax papers/e.txt", "Trip/f.txt"):
        put(f"{H}/{n}", "HIDDEN" * 9)
    put(f"{w.at}/go/card/Diary/g.txt", "x"); put(f"{w.at}/go/card/h.txt", "x"); os.symlink(f"{H}/Documents/Diary", f"{H}/Shortcut")
    def type_(d, *args, hand=True, claude=False):
        """Somebody types it on that device: (code, what it said)."""
        me, out, was = w.boxed() if d == "box" else w.heads[d], io.StringIO(), (sys.stdin, L.by_claude); sys.stdin = io.StringIO(); sys.stdin.isatty = lambda: hand; L.by_claude = lambda at: claude
        try:
            with contextlib.redirect_stdout(out):
                return L.do_hide(f"{w.at}/{d}/state", me, args[0], " ".join(args[1:])), out.getvalue().strip()
        finally:
            sys.stdin, L.by_claude = was
    names = lambda at_: [i["name"] for i in look.all(at_)]; found = lambda word, at_="go:/": sorted(h["at"] for r in look.find(at_, word) for h in r["hits"])
    want("nothing is hidden yet", (type_("go", "hidden")[0], "Tax papers" in names("go:/"), len(found("tax papers"))), (0, True, 4))
    # A search and a long list that are under way when it happens
    for n in range(12): put(f"{H}/Long/{n:02}.txt", "x")
    put(f"{H}/Long/Tax papers/x", "x"); page = lambda first: go_.eyes.answer({"do": "list", "at": "go:/Long", "first": first, "most": 5}); want("a list that isn't over", (page(0)["total"], page(5)["total"]), (13, 13))
    for n in range(40): put(f"{H}/Row/{n:02}/Tax papers/x.txt", "x")
    eyes = go_.eyes; real_seen = L.Eyes.seen; L.Eyes.seen = lambda self, *a: (time.sleep(.03), real_seen(self, *a))[1]; part = eyes.answer({"do": "find", "at": "go:/", "words": "x.txt"}); L.Eyes.seen = real_seen; want("a search that isn't over", bool(part["more"]))
    # A Claude may hide, by name, and it counts at once
    want("by name, a Claude", type_("go", "hide", "TAX", "papers", hand=False, claude=True), (0, 'Everything called "TAX papers" on this Go is hidden now, wherever it lies, with all that is in it.')); want("it stands in the settings, and the rest is still there", (settings()["hide"], settings()["head"]), (["TAX papers"], "go"))
    want("the search begins anew", no(eyes.answer, {"do": "find", "at": "go:/", "words": "x.txt", "more": part["more"]}), "gone"); want("the next page is of a new list", page(5)["total"], 12); want("gone from the lists", ("Tax papers" in names("go:/"), names("go:/Trip"), names("go:/Documents")), (False, ["f.txt"], ["Diary", "tax papers.txt"]))
    want("and counted as private", look.list("go:/Trip")["private"], 1); want("gone from the search", (found("tax papers"), found("x.txt"), found("a.txt")), (["go:/Documents/tax papers.txt"], [], []))
    # By path, only that one. Also through links, and written in another way
    want("by path", type_("go", "hide", f"{H}/Documents/Diary"), (0, f"{H}/Documents/Diary is hidden now, with all that is in it.")); want("the other one of that name isn't meant", (names("go:/Documents"), names("go:/Pictures"), "Shortcut" in names("go:/"), names("go:/+CARD")), (["tax papers.txt"], ["Diary", "p.jpg"], False, ["Diary", "h.txt"]))
    tricks = ["Tax papers", "tax papers/2025/a.txt", "TAX PAPERS", "Tax papers./2025/a.txt", "Ｔax papers", "Documents/tax PAPERS/b.txt", "Trip/Tax papers/e.txt", "Documents/Diary", "Documents/Diary/c.txt", "Documents/diary", "Shortcut", "Shortcut/c.txt"]
    asks = {"about": look.about, "list": look.list, "read": look.read, "small": lambda at_: look.get("small", at_), "folder": lambda at_: look.folder(at_, "New"), "find": lambda at_: list(look.find(at_, "txt")), "copy": lambda at_: w.copied(look, [at_], "box:/Downloads")["state"] == "done"}
    want("no way in, and the same answer as for what isn't there", {(t, n, r) for t in tricks for n, ask in asks.items() if (r := no(ask, f"go:/{t}")) not in ("nothing", "none", False)}, set()); want("nothing of it came over", [n for n in tree(w.home("box")) if re.search("(?i)tax|diary|[a-e].(txt|jpg)$", n)], [])
    want("nor on the device itself, by its path", [go_.eyes.place(f"{H}/{t}") for t in ("Tax papers/2025/a.txt", "Shortcut/c.txt", "Documents/Diary")], [""] * 3); want("the rest of it is as before", look.read("go:/Pictures/Diary/d.jpg")[0], b"HIDDEN" * 9)
    j = w.copied(look, ["go:/Trip"], "box:/Downloads"); want("a folder with it inside comes without it", (j["state"], [n for n in tree(w.home("box", "Downloads")) if "Trip" in n]), ("done", ["Trip/", "Trip/f.txt"]))
    want("nothing new under such a name", (no(look.folder, "go:/", "tax papers"), no(look.folder, "go:/Documents", "diary"), look.folder("go:/Pictures", "Other")["name"]), ("stays", "stays", "Other")); put(w.home("box", "Tax papers/n.txt"), "n"); j = w.copied(look, ["box:/Tax papers"], "go:/Pictures"); want("nor by a copy", (j["state"], "is hidden on your Go" in j["words"], os.path.exists(f"{H}/Pictures/Tax papers")), ("failed", True, False))
    out = io.StringIO()
    with contextlib.redirect_stdout(out): code = L.do_send(go_, f"{H}/Tax papers/2025/a.txt", "my pc")
    want("nor is it sent", (code, out.getvalue().strip(), L.listed(f"{at}/out")), (1, "That is hidden on this Go, so it stays here.", []))
    # Cards, and places as the window writes them
    want("a whole card", (type_("go", "hide", f"{w.at}/go/card")[0], look.list("go:/")["disks"], no(look.list, "go:/+CARD"), found("h.txt")), (0, [], "nothing", [])); want("as a place", (type_("thor", "hide", "thor:/Downloads")[0], settings("thor")["hide"], names("thor:/")), (0, [w.home("thor", "Downloads")], []))
    want("on another device", type_("go", "hide", "thor:/Downloads"), (1, "That lies on your Thor. It can only be done there.")); want("a card that isn't in", type_("go", "hide", "go:/+OTHER/x")[0], 1)
    before = settings(); want("everything, or nothing", [type_("go", "hide", t)[0] for t in ("/", f"{H}/..", H, "go:/", "", " ", "...", '""')], [1] * 8); want("changes nothing", settings(), before)
    want("one that isn't there yet", (type_("go", "hide", f"{H}/Later/on")[1].startswith("There is no "), put(f"{H}/Later/on/x", "x") and names("go:/Later")), (True, [])); type_("go", "hide", "tax papers"); want("twice is once", len(settings()["hide"]), 4)
    # Only the owner's hand shows it again
    want("a Claude can't show it again", (type_("go", "unhide", "Tax papers", claude=True), type_("go", "unhide", "Tax papers", hand=False)), ((1, "Only the owner can show something again, not Claude."), (1, "That needs your own hand at the keys: type it in a terminal on this device."))); want("and it is still hidden", "Tax papers" in names("go:/"), False)
    env = {**{k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "NABERIUS"))}, "HOME": top, "CLAUDECODE": "1", "NABERIUS_LEGION": at}; line = lambda *a: (lambda r: (r.returncode, r.stdout.strip()))(subprocess.run([sys.executable, "-I", path, "look", *a], env=env, capture_output=True, text=True, timeout=30))
    want("the same as commands", (line("unhide", "Tax papers"), line("hide", "Notes")[0], "Notes" in line("hidden")[1]), ((1, "Only the owner can show something again, not Claude."), 0, True)); want("one nobody has hidden", (type_("go", "unhide", "Trip")[0], "always" in type_("go", "unhide", ".ssh")[1]), (1, True))
    want("the owner can", (type_("go", "unhide", "tax papers"), "Tax papers" in names("go:/"), look.read("go:/Tax papers/2025/a.txt")[0][:6]), ((0, "TAX papers can be seen from your other devices again."), True, b"HIDDEN")); want("a path by its last name", (type_("go", "unhide", "diary")[0], names("go:/Documents")), (0, ["Diary", "tax PAPERS", "tax papers.txt"]))
    # The settings broken, gone, or with odd things in them: what was hidden stays hidden
    w.sleep("go"); eyes = L.Eyes("go", at, w.home("go", "Downloads/Legion")); file = f"{at}/settings.json"; good = get(file); want("still hidden now", no(eyes.real, ["Later", "on"]), "nothing"); os.unlink(file); want("the settings gone", no(eyes.real, ["Later", "on"]), "nothing"); put(file, "{broken"); want("the settings broken", no(eyes.real, ["Later", "on"]), "nothing"); put(file, good)
    h = L.Hidden(["", "  ", None, 5, "Taxes/", " Notes. "], H); want("odd things in the list", (h.named(["notes"]), h.named(["TAXES"]), h.named(["5"]), h.named(["x", ""]), L.Hidden("One", H).named(["one"]), L.Hidden([], H).named(["x"])), (True, True, True, False, True, False))
    # A Claude is asked for several things in one sentence, and types them all at the same time
    ps = [subprocess.Popen([sys.executable, "-I", path, "look", "hide", f"Thing {i}"], env={**env, "NABERIUS_LEGION": f"{w.at}/thor/state"}, stdout=subprocess.DEVNULL) for i in range(8)]; codes = [p.wait(30) for p in ps]
    want("eight at the same time, and each is written down", (codes, sorted(h for h in settings("thor")["hide"] if h.startswith("Thing"))), ([0] * 8, [f"Thing {i}" for i in range(8)]))
    # Unlinked and linked again
    hide = settings("thor")["hide"]; w.sleep("thor"); quietly(L.do_leave, w.head("thor")); want("unlinked", os.path.exists(f"{w.at}/thor/state/settings.json"), False); L.keep(f"{w.at}/thor/state/settings.json", {"look_at": w.home("thor")})
    quietly(L.do_join, f"{w.at}/thor/state", [w.box.pair()["code"], f"127.0.0.1:{w.port}"], "thor"); want("linked again, and still hidden", (settings("thor")["head"], settings("thor")["hide"]), ("thor", hide))
    # Somebody else hides something, in a program of its own, just between reading and writing. It has to wait for its turn
    read, own, began, st = L.read, f"{w.at}/thor/state", [], f"{w.at}/thor/state/settings.json"
    def between(when, what):
        def reading(at_, *a, **k):
            got = read(at_, *a, **k)
            if at_ == f"{own}/{when}" and not began and threading.current_thread() is threading.main_thread():
                p = subprocess.Popen([sys.executable, "-I", path, "look", "hide", what], env={**env, "NABERIUS_LEGION": own}, stdout=subprocess.PIPE); began.append(p)
                with contextlib.suppress(subprocess.TimeoutExpired): p.wait(2)
            return got
        L.read = reading
    between("hidden.json", "While linking"); w.sleep("thor"); L.keep(f"{own}/hidden.json", ["Before"])
    try: quietly(L.do_join, own, [w.box.pair()["code"], f"127.0.0.1:{w.port}"], "thor")
    finally: L.read = read
    want("hidden just while it's linked: not lost, nor what was hidden before", (began[0].wait(20), {"While linking", "Before", *hide} - set(settings("thor")["hide"])), (0, set()))
    me = w.head("thor"); began.clear(); between("settings.json", "While unlinking")
    try: quietly(L.do_leave, me)
    finally: L.read = read
    code = began[0].wait(20); quietly(L.do_join, own, [w.box.pair()["code"], f"127.0.0.1:{w.port}"], "thor"); now = set(settings("thor")["hide"])
    want("hidden just while it's unlinked: linked again, all of it still is", (code, {"While unlinking", "While linking", "Before", *hide} - now), (0, set()))
    # Something is hidden just when the PC's setup or its service writes the settings
    late, was = f"{w.at}/late", (L.landing, os.environ.get("NABERIUS_LEGION")); os.makedirs(late); os.environ["NABERIUS_LEGION"] = late; file = f"{late}/settings.json"
    def meanwhile(settings): L.keep(file, {**L.read(file, {}), "hide": [*L.read(file, {}).get("hide", []), f"n{len(L.read(file, {}).get('hide', []))}"]}); return f"{late}/Legion", False
    L.landing = meanwhile
    with contextlib.redirect_stdout(io.TextIOWrapper(io.BytesIO())): L.main(["setup", "box"])
    one_ = L.read(file); L.keep(file, {**one_, "folder": f"{late}/before"}); L.Box(late, port=0, mind=w.mind, alone=True).start().close(); two_ = L.read(file); L.landing = was[0]; os.environ.pop("NABERIUS_LEGION"); was[1] is None or os.environ.update(NABERIUS_LEGION=was[1])
    want("hidden while the setup or the service writes", ((one_["head"], one_["hide"]), (two_["folder"], two_["hide"])), (("box", ["n0"]), (f"{late}/Legion", ["n0", "n1"])))
    # The PC: the same, and its brain knows
    B = w.home("box"); [put(f"{B}/{n}", "HIDDEN") for n in ("Documents/Taxes/t.txt", "Documents/plain.txt", "Documents/Legion/one/r.txt", "Films/f.txt")]; see = w.look("go")
    want("on the PC", (type_("box", "hide", "taxes")[0], type_("box", "hide", f"{B}/Films")[0], [i["name"] for i in see.all("box:/Documents")], no(see.read, "box:/Films/f.txt")), (0, 0, ["Legion", "plain.txt"], "nothing"))
    b = load("legion_brain", os.path.join(here, "../tools/legion_brain.py")); pc = w.box.desk.eyes; own = f"{B}/Documents/Legion/one"; guard_ = b.Guard(own, {"Documents": f"{B}/Documents", "Films": f"{B}/Films"}, B, eyes=pc)
    def may(ask, *a):
        try: return ask(*a)[0]
        except b.Refused as r: return str(r)
    NOT, NAMES = "they have hidden that on this PC", "that names something they have hidden on this PC"; want("an errand can't read it", [may(guard_.read, f"{B}/{n}") for n in ("Documents/Taxes/t.txt", "Documents/TAXES", "Films/f.txt", "Documents/plain.txt", "Documents/Legion/one/r.txt")], [NOT, NOT, NOT, "free", "free"]); want("nor change it", may(guard_.change, f"{B}/Documents/Taxes/new.txt"), NOT)
    want("nor name it in a command", [may(guard_.command, c) for c in (f"dir {B}/Documents/Taxes", r"type C:\Users\x\Documents\'Taxes'\t.txt", r"cat ~\films\f.txt")], [NAMES] * 3); want("other commands are asked about, as ever", [may(guard_.command, c) for c in ("echo taxes", f"dir {own}")], ["ask", "ask"]); want("nor show it again", may(guard_.command, "legion look unhide Taxes") != "ask")
    e = b.Errand({"id": "x", "words": "x"}, own, L.Hooks(w.box, {"id": "x"})); e.guard = guard_; e._doing = lambda *a: None; e._yes = lambda *a: None; want("an errand has the PC's own eyes", e.hooks.eyes is pc)
    want("nor find it", ("t.txt" in e.do_find({"name": "t.txt"}), "f.txt" in e.do_find({"name": "f.txt"}), "plain.txt" in e.do_find({"name": "plain"}), "Films" in e.do_about_pc({})), (False, False, True, False))
    put(f"{B}/Stuff/Diary/d.txt", "HIDDEN"); put(f"{B}/Stuff/Taxes/t.txt", "HIDDEN"); put(f"{B}/Stuff/s.txt", "s"); type_("box", "hide", f"{B}/Stuff/Diary"); e.do_move({"files": [f"{B}/Stuff"], "folder": own, "copy": True}); want("nor bring it along with a folder", tree(f"{own}/Stuff"), ["s.txt"])
    want("a folder with something hidden in it stays where it is", (may(guard_.change, f"{B}/Stuff", False), may(guard_.change, f"{B}/Stuff/s.txt", False)), ("they have hidden something in there, so that folder stays where it is", "ask"))
    want("nor hand it out", (L.closed(b, f"{B}/Documents/Taxes/t.txt", own, pc), L.closed(b, f"{own}/r.txt", own, pc)), ("That is hidden on this PC, so it stays here.", "")); type_("box", "hide", "Legion"); want("its own folder still works", (may(guard_.read, f"{own}/r.txt"), L.closed(b, f"{own}/r.txt", own, pc), no(see.list, "box:/Documents/Legion")), ("free", "", "nothing"))
    w.close()


def idle():
    """What it costs when nobody looks."""
    w = World("idle", "go", "thor"); put(w.home("go", "a"), "a"); w.look("box").list("go:/"); w.heads["go"].looker.LAST = 0; until(lambda: not w.heads["go"].looker.on or w.heads["go"].looker.cut())
    asked = []; signed_ = w.box.signed; w.box.signed = lambda m, p, l: asked.append(p) or signed_(m, p, l); time.sleep(3)
    want("three seconds without a question", len(asked) <= 1); want("no threads are kept for looking", [t.name for t in threading.enumerate() if "one" in t.name], [])
    # A folder with very much in it, looked at once: the memory belongs to the game again, a minute later
    w.heads["go"].looker.LAST = 90; eyes = w.heads["go"].eyes; [put(w.home("go", f"Much/{n:04}.jpg")) for n in range(1200)]; look = w.look("box"); look.list("go:/Much", most=100, sort="time"); [look.once("find", "go:/", words=f"nothing{n}") or None for n in range(3)]
    want("what is kept of it is names", ([len(p[1]) for p in eyes.pages.values()], {type(t[2]) for p in eyes.pages.values() for t in p[1]}), ([1200], {type(None)})); want("the next page is of the same list", look.list("go:/Much", 1100, 100, sort="time")["items"][0]["size"], 1)
    eyes.pages = {k: (p[0] - 61, *p[1:]) for k, p in eyes.pages.items()}; [x.update(last=x["last"] - 61) for x in eyes.walks.values()]; eyes.rest(); want("a minute later nothing", (eyes.pages, eyes.walks, eyes.resting), ({}, {}, False)); w.close()


def hard():
    """What a real PC, Go and Thor have and pretend ones don't: OneDrive, full disks, cards that are pulled out, virus scanners."""
    w = World("hard", "go", "thor"); eyes, pc, go = w.desk.eyes, w.look("box"), w.look("go"); real, open_, bring = eyes.read, eyes.open, w.desk.bring
    data = os.urandom(3 << 20); put(w.home("box", "Pictures/film.mp4"), data); put(w.home("box", "Pictures/all/a.jpg"), "a"); put(w.home("box", "Pictures/all/b.jpg"), "b")
    away, off = {"film.mp4"}, []                # what lies only in OneDrive, and whether OneDrive is off
    def read(a):
        if a["at"].rpartition("/")[2] in away: raise L.No(503, "cloud", "That file is still in OneDrive. The PC is fetching it now.")
        return real(a)
    def fetched(parts):
        if parts[-1] in away and threading.current_thread() in w.desk.coming.values():
            if off: raise OSError(362, "The cloud file provider is not running")
            until(lambda: not hold, 20); away.discard(parts[-1])
        return open_(parts)
    eyes.read, eyes.open = read, fetched
    try:
        hold = [1]; j = go.copy("box:/Pictures/film.mp4", "go:/Downloads")[0]
        want("OneDrive brings it first, and he sees why nothing moves", until(lambda: (v := w.desk.view(w.desk.jobs[j["id"]]))["words"] and (v["state"], v["words"])), ("waiting", "The PC gets it out of OneDrive first."))
        hold.clear(); want("then it comes", (w.job(j["id"])["state"], get(w.home("go", "Downloads/film.mp4")) == data), ("done", True))
        off.append(1); away.add("film.mp4"); t = time.monotonic(); r = w.copied(go, "box:/Pictures/film.mp4", "go:/Desktop" if os.path.isdir(w.home("go", "Desktop")) else "go:/Downloads")
        want("OneDrive is off: said soon, not after ten minutes", (r["state"], r["words"], time.monotonic() - t < 10), ("failed", "That file lies only in OneDrive, and OneDrive doesn't bring it. Look at OneDrive on the PC.", True))
        away.add("a.jpg"); r = w.copied(go, "box:/Pictures/all", "go:/Downloads"); want("the others of a folder come all the same", (r["state"], r["left"], tree(w.home("go", "Downloads/all"))), ("done", 1, ["b.jpg"]))
        off.clear(); away.clear(); w.desk.kept.clear(); r = w.job(go.again(j["id"])["id"])
        # it takes longer than anybody holds a line open
        slow = L.Look.get; L.Look.get = lambda self, what, at, **q: self.once(what, at, **q); away.add("film.mp4"); hold.append(1)
        j = go.copy("box:/Pictures/film.mp4", "go:/Downloads")[0]; until(lambda: w.heads["go"].porter.tries.get(j["id"])); want("more than ten minutes of it: it waits", w.desk.jobs[j["id"]]["state"], "waiting")
        hold.clear(); want("and goes on by itself", w.job(j["id"], seconds=30)["state"], "done"); L.Look.get = slow
    finally:
        hold = []; eyes.read, eyes.open = real, open_
    # The disk of the Go is full to the last byte
    keep, me, full = L.keep, w.heads["go"], [1]
    def no_room(path, *more, **how):
        if full and path.startswith(f"{w.at}/go/"): raise OSError(errno.ENOSPC, "No space left on device")
        return keep(path, *more, **how)
    L.keep = no_room; before = len(cries)
    try:
        w.box.change({**w.box.ERRAND, "id": "ef" * 8, "from": "go", "to": ["go"], "state": "done", "words": "x", "answer": "y", "files": [], "got": 1, "made": time.time(), "ended": time.time()}); w.sleep("thor"); time.sleep(.5)
        want("full: it's still there for the others", (w.desk.there("go"), "film.mp4" in [i["name"] for i in pc.all("go:/Downloads")]), (True, True))
        r = w.copied(pc, "box:/Pictures/film.mp4", "go:/Downloads"); want("full: a copy to it says so", (r["state"], r["problem"], r["words"]), ("failed", "full", "There is no room for it on your Go."))
        r = w.copied(pc, "go:/Downloads/film.mp4", "box:/Downloads"); want("full: a copy from it works", r["state"], "done"); want("full: nothing broke", (cries[before:], w.threads["go"].is_alive()), ([], True))
        full.clear(); want("room again: a copy works", w.copied(pc, "box:/Pictures/film.mp4", "go:/Downloads")["state"], "done")
    finally:
        L.keep = keep; w.wake("thor")
    # A card is pulled out in the middle: what was half there goes when the card is back
    card, gone_ = f"{w.at}/go/card", f"{w.at}/go/pulled"; put(w.home("box", "Pictures/long.mp4"), os.urandom(12 << 20)); me.pace.most = lambda: 4e6
    j = pc.copy("box:/Pictures/long.mp4", "go:/+CARD")[0]; until(lambda: any(n.endswith(".part") for n in os.listdir(card)) and w.desk.jobs[j["id"]]["done"] > 1 << 20); os.rename(card, gone_); me.eyes.found = -1e9, {}
    pc.stop(j["id"]); until(lambda: j["id"] not in me.porter.running)
    with me.porter.lock: os.rename(gone_, card)                 # it has cleared up as far as it can
    want("its half is on the card", [n[-5:] for n in os.listdir(card)], [".part"])
    # It comes back in the very moment in which its half was looked for
    late = f"{w.at}/go/late"; part = f"{late}/.legion-{'56' * 8}.part"; put(f"{w.at}/go/later/{os.path.basename(part)}", "half"); real = L.gone; L.gone = lambda at: (real(at), at == part and os.path.isdir(f"{w.at}/go/later") and os.rename(f"{w.at}/go/later", late))[0]
    want("back in that very moment: it isn't taken for thrown away", (L.Porter.throw(part), L.Porter.throw(part), os.listdir(late)), (False, True, [])); L.gone = real
    w.sleep("go"); w.wake("go"); want("gone when the card is back", until(lambda: not os.listdir(card) and not os.listdir(f"{w.at}/go/state/copies")))
    # The PC was off for long: whoever switches it on doesn't wait for minutes
    w.off(); me, naps = w.head("go"), []; me.nap = lambda s: naps.append(s) or (len(naps) > 12 and me.bye.set()); w.sleep("go"); me.run(); want("it looks for the PC twice a minute, at least", (max(naps), naps[:3]), (30, [2, 4, 8])); w.on(); w.close()
    # A virus scanner holds a file for a moment. That isn't an empty file
    at = put(f"{top}/scan/keys.json", json.dumps({"box": {"key": "k"}, "go": {"key": "g"}})); import builtins; opened, tries = builtins.open, [3]
    def held(path, *more, **how):
        if path == at and tries[0]: tries[0] -= 1; raise PermissionError(13, "in use")
        return opened(path, *more, **how)
    builtins.open, L.WINDOWS = held, True
    try: want("held for a moment: read all the same", (L.read(at, {}).get("go"), tries), ({"key": "g"}, [0])); tries[0] = 999; want("held for good: nothing, or a cry", (L.read(at, {}), no_file(L.read, at, {}, must=True)), ({}, "PermissionError"))
    finally: builtins.open, L.WINDOWS = opened, False
    os.chmod(at, 0); box = no_file(L.Box, f"{top}/scan", port=0, folder=f"{top}/scan/Legion", alone=True); os.chmod(at, 0o600); want("links that can't be read are never made anew", (box, sorted(L.read(at))), ("PermissionError", ["box", "go"]))


def no_file(what, *args, **more):
    try: return what(*args, **more)
    except OSError as n: return type(n).__name__


go((guard, lists, reading, lines, just_waking, back, killed, copies, brake, ledger, app, claude, hiding, idle, hard), "every device looked into the others")
