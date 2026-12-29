"""The recorded films as one file: cave.bin. Of every moment only what differs from the one before is kept, or from the same moment of the film it is like.
Python's standard library is enough. Nothing is held in memory longer than it's needed: the films lie on the disk.

pack.py folder out [workers]"""
import collections, json, lzma, multiprocessing, os, re, struct, sys, zlib
W, H = 248, 216; SIZE = W * H
DARK, BLACK = 254, 0x0F0D12                      # the last colour is the dark beside the picture; 255 is none at all
FAMILY = lambda n: int(n.startswith(("letter", "burn", "done", "broke")))         # the ones in which something burns have their own colours, three times
LIKE = lambda n: "" if not (m := re.fullmatch(r"([a-z]+)(\d+)", n)) or m[2] == "0" else m[1] + (str(int(m[2]) - 1) if m[1] == "burn" else "0")
part = lambda some, size: [some[i:i + size] for i in range(0, len(some), size)]


def known(D):
    """What was written down about each moment, film by film. where: at which byte of the film its pictures begin."""
    films = sorted((n[:-5] for n in os.listdir(D) if n.endswith(".json")), key=lambda n: (n != "read", FAMILY(n), re.sub(r"\d+", lambda m: m[0].zfill(2), n)))
    about = {n: json.load(open(os.path.join(D, n + ".json"))) for n in films}
    for n in films:                              # a film that is like another one is at most as long
        at = 0
        for m in about[n]: m["where"] = at; at += sum(m["pics"])
        if (p := LIKE(n)) and len(about[n]) > len(about[p]):
            about[n] = about[n][:len(about[p])]; about[n][-1]["long"] = about[n][-1]["at"] + 1
        if p: assert all(a["at"] == b["at"] for a, b in zip(about[n], about[p])), n
    for some in about.values():                  # another film takes over only where flames and flock stand most like there, every two seconds or so
        if some[0].get("near") is not None:
            can = {m["at"]: m["near"] for m in some if m["free"]}
            for m in some: m["free"] = m["free"] and m["near"] <= min(can.get(k, 1e9) for k in range(m["at"] - 20, m["at"] + 21))
    return films, about


def dots(D, film, m):
    """The colours of every point, for each of the three fires."""
    some = []
    with open(os.path.join(D, film + ".raw"), "rb") as f:
        f.seek(m["where"])
        for n in m["pics"]: some.append(memoryview(zlib.decompress(f.read(n))).cast("I"))
    return zip(*(some * 3)[:3])


def count(job):
    D, film, m = job
    return FAMILY(film), collections.Counter(dots(D, film, m))


def takes(D, orders):
    """Each worker gets the numbers of the colours once."""
    global where, number, there
    where, number, there = D, [{c: i for i, c in enumerate(o)} for o in orders], [dict(enumerate(o)) for o in orders]


def frame(job):
    film, m = job; mine, colours, some = number[FAMILY(film)], there[FAMILY(film)], dots(where, film, m); new = 0
    def near(c):
        nonlocal new
        if c not in mine:                        # too rare for a place of its own: it takes the nearest
            mine[c] = min((i for i in range(DARK) if i in colours), key=lambda i: sum(abs((x >> s & 255) - (y >> s & 255)) for x, y in zip(c, colours[i]) for s in (0, 8, 16))); new += 1
        return mine[c]
    return bytes([mine[c] if c in mine else near(c) for c in some])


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


def main(D, OUT, workers=3):
    films, about = known(D); alone = multiprocessing.get_context("spawn")
    votes, tmp = [collections.Counter(), collections.Counter()], os.path.join(D, "frames"); os.makedirs(tmp, exist_ok=True)
    with alone.Pool(workers) as p:
        for f, c in p.imap(count, [(D, n, about[n][k]) for n in films for k in range(0, len(about[n]), 6 if n.startswith("burn") else 3)], 8): votes[f].update(c)
    most = [[c for c, _ in v.most_common(DARK)] for v in votes]
    both = [c for c in most[0] if c in set(most[1])]
    order = [both + [c for c in m if c not in set(both)] for m in most]          # what both have has the same number in both, so that nothing has to be drawn anew where one goes over into the other
    print([len(v) for v in votes], "colours,", len(both), "in both. Rare:", [round(1 - sum(v[c] for c in o) / sum(v.values()), 5) for v, o in zip(votes, order)], flush=True)
    inks = b"".join(b"".join((c[i] & 0xFFFFFF).to_bytes(3, "little") for c in o).ljust(3 * DARK, b"\0") + BLACK.to_bytes(3, "big") + b"\0\0\0" for o in order for i in range(3))
    with alone.Pool(workers, takes, (D, order)) as p:                            # every moment as numbers of colours, on the disk
        for n in films:
            with open(os.path.join(tmp, n), "wb") as f:
                for b in p.imap(frame, [(n, m) for m in about[n]], 4): f.write(b)
    with open(os.path.join(tmp, "read"), "rb") as f: base = f.read(SIZE)
    on, long_, new, table, many = bytearray(), bytearray(), bytearray(), [], bytearray()
    for n in films:
        was, before, sizes = base, base, 0
        with open(os.path.join(tmp, n), "rb") as f, open(os.path.join(tmp, LIKE(n) or n), "rb") as g:
            for m in about[n]:
                now = f.read(SIZE); a, b, c, before = differs(g.read(SIZE), now) if LIKE(n) else differs(was, now, before)
                on += a; long_ += b; new += c; many += struct.pack("<HH", len(a), len(c)); was = now; sizes += len(a) + len(c)
        table.append([n, LIKE(n), FAMILY(n), about[n][-1]["long"], about[n][0]["round"], len(about[n])]); print(n, len(about[n]), "moments,", sizes // len(about[n]), "each, free", sum(m["free"] for m in about[n]), flush=True)
        for m, o in zip(about[n], [{"at": -1}] + about[n]): many += bytes([m["at"] - o["at"], m["free"] | m["page"] << 1])
    data = json.dumps({"w": W, "h": H, "films": table, "sizes": [len(inks), len(many), len(on), len(new)]}, separators=(",", ":")).encode()
    out = b"LEGCAVE2" + lzma.compress(struct.pack(">I", len(data)) + data + inks + base + many + on + long_ + new, preset=9 | lzma.PRESET_EXTREME)
    with open(OUT, "wb") as f: f.write(out)
    print(len(out), "bytes", flush=True); proves(tmp, OUT)


def proves(tmp, OUT):
    """Reads it as Legion's window does, and looks whether every moment comes out as it was."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("look", os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "look.py")); look = importlib.util.module_from_spec(spec); sys.modules["look"] = look; spec.loader.exec_module(look)
    look.HERE = os.path.dirname(os.path.abspath(OUT)); cave = look.Cave(); seen = wrong = 0
    for n, film in cave.films.items():
        with open(os.path.join(tmp, n), "rb") as f:
            for k in range(len(film.ticks)): seen += 1; wrong += bytes(cave.frame(n, k)) != f.read(SIZE)
    print(f"read again: {seen} moments, {wrong} wrong", flush=True)
    if wrong: sys.exit(1)


if __name__ == "__main__":
    main(*sys.argv[1:3], int(sys.argv[3]) if len(sys.argv) > 3 else 3)
