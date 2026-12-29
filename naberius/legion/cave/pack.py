"""The moments as one small file: cave.bin. Each is kept as what differs from the one it stands nearest to.

pack.py stills out"""
import json, os, struct, sys, zlib
from PIL import Image
D, OUT = sys.argv[1:3]
names = sorted(n[:-4] for n in os.listdir(D) if n.endswith(".png"))
ims = [Image.open(os.path.join(D, n + ".png")).convert("RGB") for n in names]
w, h = ims[0].size
for i in ims: assert i.size == (w, h)
# Each fire has its own 255 colours, so none is bent for another one
kinds, family = [], lambda n: "-".join(n.split("-")[:2]) if n.startswith("fire") else "warm"
for n in names:
    if family(n) not in kinds: kinds.append(family(n))
frames, inks = [b""] * len(ims), b""
for f in kinds:
    some = [n for n in range(len(names)) if family(names[n]) == f]
    tall = Image.new("RGB", (w, h * len(some)))
    for k, n in enumerate(some): tall.paste(ims[n], (0, k * h))
    colours = tall.getcolors(1 << 24) or []
    if len(colours) < 400:                       # a few too many: the rarest take the nearest of the others, and all others stay as they are
        most = [c for _, c in sorted(colours, reverse=True)]; own = sorted(most[:255]); number = {c: i for i, c in enumerate(own)}
        for c in most[255:]: number[c] = min(range(len(own)), key=lambda i: sum((a - b) ** 2 for a, b in zip(own[i], c)))
        pal = b"".join(map(bytes, own)); raw = bytes(number[c] for c in zip(*[iter(tall.tobytes())] * 3))
    else:
        q = tall.quantize(255, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); pal, raw = bytes(q.getpalette()[:765]), q.tobytes()
    print(f, len(some), "moments,", len(colours), "colours"); inks += pal[:765].ljust(768, b"\0")
    for k, n in enumerate(some): frames[n] = raw[k * w * h:(k + 1) * w * h]
xor = lambda a, b: (int.from_bytes(a, "big") ^ int.from_bytes(b, "big")).to_bytes(len(a), "big")
done, blob, book = [], b"", []
for n, f in enumerate(frames):
    best = min([(len(zlib.compress(f, 9)), -1, f)] + [(len(zlib.compress(x := xor(f, frames[m]), 9)), m, x) for m in done if family(names[m]) == family(names[n])])
    done.append(n); book.append([names[n], names[best[1]] if best[1] >= 0 else "", kinds.index(family(names[n]))]); blob += best[2]
flock = json.load(open(os.path.join(D, "flock.json"))) if os.path.exists(os.path.join(D, "flock.json")) else []
data = json.dumps({"w": w, "h": h, "flock": flock, "inks": len(kinds), "frames": book}, separators=(",", ":")).encode()
out = b"LEGCAVE1" + zlib.compress(struct.pack(">I", len(data)) + data + inks + blob, 9)
open(OUT, "wb").write(out); print(len(out), "bytes")
