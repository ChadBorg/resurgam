"""The moments as one small file: cave.bin. Each is kept as what differs from the one it stands nearest to.

pack.py stills out"""
import json, os, struct, sys, zlib
from PIL import Image
D, OUT = sys.argv[1:3]
names = sorted(n[:-4] for n in os.listdir(D) if n.endswith(".png"))
ims = [Image.open(os.path.join(D, n + ".png")).convert("RGB") for n in names]
w, h = ims[0].size
for i in ims: assert i.size == (w, h)
tall = Image.new("RGB", (w, h * len(ims)))
for n, i in enumerate(ims): tall.paste(i, (0, n * h))
q = tall.quantize(255, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pal = bytes(q.getpalette()[:768]).ljust(768, b"\0"); raw = q.tobytes()
frames = [raw[n * w * h:(n + 1) * w * h] for n in range(len(ims))]
xor = lambda a, b: (int.from_bytes(a, "big") ^ int.from_bytes(b, "big")).to_bytes(len(a), "big")
done, blob, book = [], b"", []
for n, f in enumerate(frames):
    best = min([(len(zlib.compress(f, 9)), -1, f)] + [(len(zlib.compress(x := xor(f, frames[m]), 9)), m, x) for m in done])
    done.append(n); book.append([names[n], names[best[1]] if best[1] >= 0 else ""]); blob += best[2]
flock = json.load(open(os.path.join(D, "flock.json"))) if os.path.exists(os.path.join(D, "flock.json")) else []
data = json.dumps({"w": w, "h": h, "flock": flock, "frames": book}, separators=(",", ":")).encode()
out = b"LEGCAVE1" + zlib.compress(struct.pack(">I", len(data)) + data + pal + blob, 9)
open(OUT, "wb").write(out); print(len(out), "bytes")
