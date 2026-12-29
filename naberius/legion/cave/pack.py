"""The recorded films as one file: cave.bin. Of every moment only what differs from the one before is kept, or from the same moment of the film it is like.
Nothing is held in memory longer than it's needed: the pictures lie on the disk.

pack.py stills out"""
import collections, json, lzma, multiprocessing, os, re, struct, sys
from PIL import Image
D, OUT = sys.argv[1:3]
FAMILY = lambda n: int(n.startswith(("letter", "burn", "done", "broke")))         # the ones in which something burns have their own colours, three times
LIKE = lambda n: "" if not (m := re.fullmatch(r"([a-z]+)(\d+)", n)) or m[2] == "0" else m[1] + (str(int(m[2]) - 1) if m[1] == "burn" else "0")
DARK, BLACK = 254, 0x0F0D12                      # the last colour is the dark beside the picture; 255 is none at all
films = sorted((n[:-5] for n in os.listdir(D) if n.endswith(".json")), key=lambda n: (n != "read", FAMILY(n), re.sub(r"\d+", lambda m: m[0].zfill(2), n)))
about = {n: json.load(open(f"{D}/{n}.json")) for n in films}
for n in films:                                  # a film that is like another one is at most as long
    if (p := LIKE(n)) and len(about[n]) > len(about[p]):
        about[n] = about[n][:len(about[p])]; about[n][-1]["long"] = about[n][-1]["at"] + 1
    if p: assert all(a["at"] == b["at"] for a, b in zip(about[n], about[p])), n


def dots(film, k):
    """The colours of every point, for each of the three fires."""
    some = [memoryview(Image.open(p).convert("RGBX").tobytes()).cast("I") for i in range(3) if os.path.exists(p := f"{D}/{film}.{k:05d}.{i}.png")]
    return zip(*(some * 3)[:3])


def count(job): return FAMILY(job[0]), collections.Counter(dots(*job))
def frame(job):
    film, k = job; known = number[FAMILY(film)]
    def near(c):
        if c not in known:                       # too rare for a place of its own: it takes the nearest
            known[c] = min((i for i in range(DARK) if i in there[FAMILY(film)]), key=lambda i: sum((x >> s & 255) - (y >> s & 255) if (x >> s & 255) > (y >> s & 255) else (y >> s & 255) - (x >> s & 255) for x, y in zip(c, there[FAMILY(film)][i]) for s in (0, 8, 16)))
        return known[c]
    return bytes([known[c] if c in known else near(c) for c in dots(film, k)])


pool = lambda: multiprocessing.get_context("fork").Pool(3)
votes = [collections.Counter(), collections.Counter()]
with pool() as p:
    for f, c in p.imap_unordered(count, [(n, k) for n in films for k in range(0, len(about[n]), 6 if n.startswith("burn") else 3)], 8): votes[f].update(c)
most = [[c for c, _ in v.most_common(DARK)] for v in votes]
both = [c for c in most[0] if c in set(most[1])]
order = [both + [c for c in m if c not in set(both)] for m in most]          # what both have has the same number in both, so that nothing has to be drawn anew where one goes over into the other
number, there = [{c: i for i, c in enumerate(o)} for o in order], [dict(enumerate(o)) for o in order]
print([len(v) for v in votes], "colours,", len(both), "in both. Rare:", [round(1 - sum(v[c] for c in o) / sum(v.values()), 5) for v, o in zip(votes, order)])
inks = b"".join(b"".join((c[i] & 0xFFFFFF).to_bytes(3, "little") for c in o).ljust(3 * DARK, b"\0") + BLACK.to_bytes(3, "big") + b"\0\0\0" for o in order for i in range(3))

W, H = Image.open(f"{D}/read.00000.0.png").size; SIZE = W * H
number_of, back = lambda b: int.from_bytes(b, "big"), lambda i: i.to_bytes(SIZE, "big")
ONES, SOME = number_of(b"\1" * SIZE), bytes([0] + [1] * 255)
def differs(a, b, before=None):
    """The way from a to b in runs: how far on, how long and whether these points only go back to what they were before, and the new colours of the others."""
    x = number_of(back(number_of(a) ^ number_of(b)).translate(SOME)); again = x & (ONES ^ number_of(back(number_of(before) ^ number_of(b)).translate(SOME))) if before else 0
    kinds, on, long_, new, last = back(x + again), bytearray(), bytearray(), [], 0
    for m in re.finditer(rb"\x01+|\x02+", kinds):
        begin, end = m.span(); gap, n, kind = begin - last, end - begin, kinds[begin] - 1
        while gap > 255: on.append(255); long_.append(0); gap -= 255
        while n > 127: on.append(gap); long_.append(254 | kind); gap = 0; n -= 127
        on.append(gap); long_.append(n * 2 | kind); last = end
        if not kind: new.append(b[begin:end])
    mask = x * 255
    return on, long_, b"".join(new), back(number_of(a) & mask | number_of(before) & (ONES * 255 ^ mask)) if before else None


tmp = f"{D}/frames"; os.makedirs(tmp, exist_ok=True)
with pool() as p:                                # every moment as numbers of colours, on the disk
    for n in films:
        with open(f"{tmp}/{n}", "wb") as f:
            for b in p.imap(frame, [(n, k) for k in range(len(about[n]))], 4): f.write(b)
base = open(f"{tmp}/read", "rb").read(SIZE)
on, long_, new, table, many = bytearray(), bytearray(), bytearray(), [], bytearray()
for n in films:
    was, before, sizes = base, base, 0
    with open(f"{tmp}/{n}", "rb") as f, open(f"{tmp}/{LIKE(n) or n}", "rb") as g:
        for m in about[n]:
            now = f.read(SIZE); a, b, c, before = differs(g.read(SIZE), now) if LIKE(n) else differs(was, now, before)
            on += a; long_ += b; new += c; many += struct.pack("<HH", len(a), len(c)); was = now; sizes += len(a) + len(c)
    table.append([n, LIKE(n), FAMILY(n), about[n][-1]["long"], about[n][0]["round"], len(about[n])]); print(n, len(about[n]), "moments,", sizes // len(about[n]), "each")
    for m, o in zip(about[n], [{"at": -1}] + about[n]): many += bytes([m["at"] - o["at"], m["free"] | m["page"] << 1])
data = json.dumps({"w": W, "h": H, "films": table, "sizes": [len(inks), len(many), len(on), len(new)]}, separators=(",", ":")).encode()
out = b"LEGCAVE2" + lzma.compress(struct.pack(">I", len(data)) + data + inks + base + many + on + long_ + new, preset=9 | lzma.PRESET_EXTREME)
open(OUT, "wb").write(out); print(len(out), "bytes")
