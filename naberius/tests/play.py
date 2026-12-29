"""Which game is meant by what was said, and entries in the library that lead nowhere. With a pretend Steam."""
import importlib.machinery, importlib.util, os, struct, sys, tempfile, time
p = os.path.join(os.path.dirname(os.path.realpath(__file__)), "../tools/nab-play"); l = importlib.machinery.SourceFileLoader("play", p); m = importlib.util.module_from_spec(importlib.util.spec_from_loader("play", l)); l.exec_module(m)
G = ["Hades II", "Hollow Knight", "No, I'm not a Human", "Alice: Madness Returns", "Silent Hill F", "Final Fantasy VII Rebirth", "Devil May Cry 5", "Dark Souls 3", "The Outer Worlds 2", "Cyberpunk 2077", "Fear & Hunger", "Fear & Hunger 2: Termina", "Risk of Rain 2", "PEAK", "Path of Exile 2"]
bad = 0
for said, want in [("hades two", "Hades II"), ("Hades 2", "Hades II"), ("hollow night", "Hollow Knight"), ("no I'm not a human", "No, I'm not a Human"), ("alice", "Alice: Madness Returns"), ("silent hill f", "Silent Hill F"), ("final fantasy seven rebirth", "Final Fantasy VII Rebirth"),
        ("devil may cry five", "Devil May Cry 5"), ("devil may cry", "Devil May Cry 5"), ("dark souls three", "Dark Souls 3"), ("dark souls two", None), ("the outer worlds", "The Outer Worlds 2"), ("cyberpunk", "Cyberpunk 2077"), ("fear and hunger", "Fear & Hunger"), ("fear and hunger two", "Fear & Hunger 2: Termina"),
        ("peak", "PEAK"), ("path of exile", "Path of Exile 2"), ("the door", None), ("that again", None), ("something scary", None), ("a", None), ("it", None), ("hollow", "Hollow Knight"), ("the video", None)]:
    got = m.best(said, G); ok = got == want; bad += not ok
    if not ok: print("WRONG", said, "->", got, "should be", want)

# Entries that start a nab-box which is gone start the one in the system again. Everything else stays as it is.
with tempfile.TemporaryDirectory() as T:
    os.environ["HOME"] = T; at = f"{T}/.local/share/Steam/userdata/1/config"; os.makedirs(at); os.mkdir(T + "/there"); open(T + "/there/nab-box", "w").close()
    entry = lambda i, name, exe: b"\x000\x00\x02appid\x00" + struct.pack("<I", i) + b"\x01AppName\x00" + name.encode() + b"\x00\x01Exe\x00" + exe.encode() + b"\x00\x01StartDir\x00x\x00\x08"
    with open(at + "/shortcuts.vdf", "wb") as f:
        f.write(b"\x00shortcuts\x00" + entry(4000000001, "Mother Box", f'"{T}/gone/nab-box"') + entry(4000000002, "Hades II", f"{T}/gone/nab-box") + entry(4000000003, "Fine", f'"{T}/there/nab-box"') + entry(4000000004, "Moonlight", '"/usr/bin/nothing-here"') + b"\x08\x08")
    asked = []; m.steamtalk.run = lambda js, wait=8: asked.append(js); done = m.mend()
    if not (done and len(asked) == 2 and "4000000001" in asked[0] and "4000000002" in asked[1] and all("SetShortcutExe" in a and m.BOX in a for a in asked)): bad += 1; print("WRONG entries that lead nowhere:", done, asked)
    def gone(js, wait=8): raise OSError
    m.steamtalk.run = gone
    if m.mend(): bad += 1; print("WRONG: Steam didn't answer, and he says it is mended")

# "Play X" when X is on the PC but not in the library yet: it is added first. And the entry for the PC itself, which Game Mode needs.
class Ran:
    def __init__(self, out, code=0): self.stdout, self.returncode = out, code
def world(offers, code=0):
    asked.clear(); kept = {}
    m.saved, m.keep = lambda: dict(kept), kept.update
    m.library = lambda: {"here": {}, "pc": {"Elden Ring": 1}, "own": {}, "running": []}
    m.subprocess = type("p", (), {"run": staticmethod(lambda a, **k: Ran("ready\n") if a[1] == "status" else Ran(offers, code))}); m.in_store = lambda n: None; m.mend = lambda: True
    m.steamtalk.run = lambda js, wait=8: (asked.append(js), [4000000009, 2] if "SetCustomArtwork" in js else 4000000009 if "AddShortcut" in js else None)[1]
for name, offers, code, quick, right, added in (("on offer", "Elden Ring\nPortal\n", 0, False, "Elden Ring, from the mother box.", 1), ("not on offer", "Portal\n", 0, False, "Add it to Apollo", 0), ("only the next part is on offer", "Elden Ring 2\nPortal\n", 0, False, "Add it to Apollo", 0), ("written another way", "ELDEN RING™\n", 0, False, "ELDEN RING™, from the mother box.", 1), ("can't be asked", "", 1, False, "can't reach", 0), ("the quick way leaves it to Claude", "Elden Ring\n", 0, True, None, 0)):
    world(offers, code); got = m.play("elden ring", quick)
    if (got is not None if right is None else right not in (got or "")) or sum("AddShortcut" in a for a in asked) != added or (added and "RunGame" not in asked[-1]): bad += 1; print("WRONG", name + ":", got, len(asked))
world(""); got = m.tile()
if got != 4000000009 << 32 | 0x02000000 or m.BOX not in asked[0] or "Mother Box" not in asked[0]: bad += 1; print("WRONG the entry for the PC:", got, asked)
# Steam only listens when a certain file was there at its start. Without it he says where to allow it, and never makes it himself.
with tempfile.TemporaryDirectory() as T:
    os.environ["HOME"] = T; os.environ["PATH"] = T + ":/usr/bin"; talk = importlib.reload(sys.modules["steamtalk"]); door = T + "/.local/share/Steam/.cef-enable-remote-debugging"
    def shut(*a, **k): raise ConnectionRefusedError
    talk.urllib = type("web", (), {"request": type("r", (), {"urlopen": shut})})
    def why(age):                       # how long Steam has been running, in seconds
        with open(T + "/ps", "w") as f: f.write(f"#!/bin/sh\necho '{age}'\n")
        os.chmod(T + "/ps", 0o755)
        try: talk.run("1")
        except OSError as e: return getattr(e, "say", "nothing")
    for name, there, allowed, age, right in (("no Steam at all", False, None, "", "Open Steam"), ("never allowed", True, None, "  900", "nab-setup"), ("allowed since Steam started", True, 0, "  900", "Restart the Go"), ("Steam is just starting", True, 60, "    3", "Open Steam"), ("Steam is closed", True, 60, "", "Open Steam")):
        if there: os.makedirs(T + "/.local/share/Steam", exist_ok=True)
        if allowed is not None: open(door, "w").close(); os.utime(door, (time.time() - allowed,) * 2)
        said = why(age)
        if right not in said or os.path.exists(door) != (allowed is not None): bad += 1; print("WRONG", name + ":", said, os.path.exists(door))
print("names and entries:", "all right" if not bad else f"{bad} wrong"); sys.exit(bad)
