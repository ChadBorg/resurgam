"""Which game is meant by what was said."""
import importlib.machinery, importlib.util, os, sys
p = os.path.join(os.path.dirname(os.path.realpath(__file__)), "../tools/nab-play"); l = importlib.machinery.SourceFileLoader("play", p); m = importlib.util.module_from_spec(importlib.util.spec_from_loader("play", l)); l.exec_module(m)
G = ["Hades II", "Hollow Knight", "No, I'm not a Human", "Alice: Madness Returns", "Silent Hill F", "Final Fantasy VII Rebirth", "Devil May Cry 5", "Dark Souls 3", "The Outer Worlds 2", "Cyberpunk 2077", "Fear & Hunger", "Fear & Hunger 2: Termina", "Risk of Rain 2", "PEAK", "Path of Exile 2"]
bad = 0
for said, want in [("hades two", "Hades II"), ("Hades 2", "Hades II"), ("hollow night", "Hollow Knight"), ("no I'm not a human", "No, I'm not a Human"), ("alice", "Alice: Madness Returns"), ("silent hill f", "Silent Hill F"), ("final fantasy seven rebirth", "Final Fantasy VII Rebirth"),
        ("devil may cry five", "Devil May Cry 5"), ("devil may cry", "Devil May Cry 5"), ("dark souls three", "Dark Souls 3"), ("dark souls two", None), ("the outer worlds", "The Outer Worlds 2"), ("cyberpunk", "Cyberpunk 2077"), ("fear and hunger", "Fear & Hunger"), ("fear and hunger two", "Fear & Hunger 2: Termina"),
        ("peak", "PEAK"), ("path of exile", "Path of Exile 2"), ("the door", None), ("that again", None), ("something scary", None), ("a", None), ("it", None), ("hollow", "Hollow Knight"), ("the video", None)]:
    got = m.best(said, G); ok = got == want; bad += not ok
    if not ok: print("WRONG", said, "->", got, "should be", want)
print("names:", "all right" if not bad else f"{bad} wrong"); sys.exit(bad)
