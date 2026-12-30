"""The signs of the devices: the Thor's is the seal of Furfur, the same one everywhere, and nowhere is there a six-pointed star again.
A star with a letter in it stood for the Thor once. To people who don't know the book it's something else entirely, so it must never come back.
Usage: legion-signs.py. The pages of his book in the app are looked at by legion-app.d/signs.mjs"""
import importlib.util, json, math, os, re, sys

NAB = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
at = lambda *p: os.path.join(NAB, *p)
read = lambda *p: open(at(*p), encoding="utf-8").read()
bad = []
sys.dont_write_bytecode = True


def want(what, ok, got=""):
    if not ok:
        bad.append(what)
        print(f"WRONG: {what} {got}")


# ---- what a star is: two triangles pushed into each other, one on its foot and one on its head, or both lying. The middle isn't looked at: a letter may stand there
N, STAR = 33, .5


def soft(ink):
    """Every field with a part of its neighbours, then all of it with the middle 0 and the length 1."""
    out = [sum((4 >> abs(i) + abs(j)) for i in (-1, 0, 1) for j in (-1, 0, 1) if (x + i, y + j) in ink) for y in range(N) for x in range(N) if math.hypot(x - N // 2, y - N // 2) > .22 * N]
    middle = sum(out) / len(out)
    out = [v - middle for v in out]
    long = math.sqrt(sum(v * v for v in out)) or 1
    return [v / long for v in out]


def line(ink, a, b):
    n = 2 * int(max(abs(a[0] - b[0]), abs(a[1] - b[1]))) + 1
    ink.update((round(a[0] + (b[0] - a[0]) * k / n), round(a[1] + (b[1] - a[1]) * k / n)) for k in range(n + 1))


def star(foot, gap, lies=False):
    ink, e = set(), N - 1
    for y in (lambda v: v, lambda v: e - v):
        corners = [(e / 2, y(0)), (gap, y(e * foot)), (e - gap, y(e * foot))]
        corners = [(b, a) for a, b in corners] if lies else corners
        for i in range(3):
            line(ink, corners[i], corners[i - 1])
    return ink


def boxed(ink):
    """The drawing without its empty border, on N x N fields."""
    xs, ys = [x for x, _ in ink], [y for _, y in ink]
    left, top, wide, high, out = min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1, set()
    span = lambda v, all_: range(v * N // all_, max(v * N // all_ + 1, -(-(v + 1) * N // all_)))
    for x, y in ink:
        out.update((i, j) for i in span(x - left, wide) for j in span(y - top, high))
    return out


STARS = [soft(star(foot, gap, lies)) for foot in (.68, .75, .81, .86, .9) for gap in (0, 2, 4) for lies in (False, True)]
like = lambda ink: max(sum(a * b for a, b in zip(v, s)) for v in [soft(boxed(ink))] for s in STARS)
rows = lambda r: {(x, y) for y, line_ in enumerate(r) for x, c in enumerate(line_) if c != "."}


def drawn(lines, n=66, wide=2.1):
    """Lines from -1 to 1 as dots."""
    out = set()
    for s in lines:
        for a, b in zip(s, s[1:]):
            line(out, *((round((p[0] + wide / 2) / wide * n), round((p[1] + wide / 2) / wide * n)) for p in (a, b)))
    return out


# ---- the check itself notices one: the old sign at its two sizes, and drawn ones with a letter in them
OLD = ("........#........|.......#.#.......|################.|.#....#...#....#.|..#..#.....#..#..|...##.......##...|...#.#######.#...|..#..#######..#..|..#....###....#..|...#...###...#...|...##..###..##...|"
       "..#..#.....#..#..|.#....#...#....#.|################.|.......#.#.......|........#........", "....#....|#########|.#.#.#.#.|..#####..|..#.#.#..|.#..#..#.|#########|....#....")
for n, r in enumerate(OLD):
    want("the old sign is noticed", like(rows(r.split("|"))) > STAR, (n, like(rows(r.split("|")))))
for turn in (0, 30):
    p = [(math.sin(math.radians(k * 60 + turn)), -math.cos(math.radians(k * 60 + turn))) for k in range(6)]
    for letter in ([], [[(-.3, -.3), (.3, -.3)], [(0, -.3), (0, .4)]]):
        got = like(drawn([[p[0], p[2], p[4], p[0]], [p[1], p[3], p[5], p[1]]] + letter))
        want("a drawn star is noticed", got > STAR, (turn, bool(letter), got))

# ---- the signs, everywhere they are drawn
text = read("legion", "app", "ui", "marks.js")
MARKS = json.loads(text[text.index("{"):text.rindex("}") + 1])
spec = importlib.util.spec_from_file_location("look", at("legion", "look.py"))
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)

# Settled by the owner on 30 December 2026: nobody changes this one by the way
FURFUR = """
.##.##.....##.##.
#..#..#...#..#..#
.#.#.#.....#.#.#.
...#.........#...
...#.#.#.#.#.#...
...#.#.#.#.#.#...
...###########...
...#.#.#.#.#.#...
...#.#.#.#.#.#...
...#...#.#...#...
.#.#...#.#...#.#.
#..#.#######.#..#
.##...#...#...##.
......#...#......
.......#.#.......
........#........""".split()
want("the app's sign for the Thor is the settled one", [r.replace("+", "#") for r in MARKS["thor"]["blocks"]] == FURFUR)
want("the terminal's sign for the Thor is the same", look.MARKS["thor"][0].split("|") == FURFUR)
want("it says whose seal it is", "Furfur" in MARKS["thor"]["what"])
for head, m in MARKS.items():
    for part in ("strokes", "small"):
        if m.get(part):
            want(f"no star in the lines of {head}", (got := like(drawn(m[part]))) < STAR, (part, got))
    for part in ("blocks", "tiny"):
        if m.get(part):
            want(f"no star in the dots of {head}", (got := like(rows(m[part]))) < STAR, (part, got))
for head, both in look.MARKS.items():
    for n, r in enumerate(both):
        want(f"no star in the terminal's sign for {head}", (got := like(rows(r.split("|")))) < STAR, (n, got))
    for size in (*range(25, 71, 2), 50, 56, 64, 72, 79, 95, 107, 129, 131, 161):
        ink = {p for p, (much, second) in look.engrave(head, size).items() if not second and much > .5}
        want(f"no star in the terminal's sign for {head}", (got := like(ink)) < STAR, (size, got))
        if head == "thor":
            other = {(size - 1 - x, y) for x, y in ink}
            want("both halves of the Thor's sign weigh the same", size > 129 or len(ink ^ other) <= .06 * len(ink), (size, len(ink ^ other), len(ink)))
folder = at("data", "icons")
for name in sorted(os.listdir(folder)):
    if name.endswith(".svg") and name != "legion-letter.svg":                    # the letter is no sign of a device
        d = re.findall(r'\sd="([^"]+)"', open(os.path.join(folder, name), encoding="utf-8").read())
        lines = [[tuple(float(v) / 32 - 1 for v in p.split()) for p in re.split("[LZ]", s) if p.strip()] for s in " ".join(d).split("M") if s.strip()]
        want(f"no star in the file manager's {name}", (got := like(drawn(lines))) < STAR, got)

# ---- and none is spoken of
ME = {os.path.realpath(__file__), at("tests", "legion-app.d", "signs.mjs")}
for folder, inside, files in os.walk(NAB):
    inside[:] = [d for d in inside if d not in ("build", "node_modules", "__pycache__", ".git")]
    for f in files:
        p = os.path.join(folder, f)
        if p not in ME and f.rsplit(".", 1)[-1] in ("py", "js", "mjs", "html", "svg", "md", "cpp", "h", "qml", "java", "xml", "ps1", "txt", "sh"):
            with open(p, encoding="utf-8", errors="replace") as t:
                want("nothing speaks of a star for a sign", not re.search(r"hexagram|star of david|six-pointed", t.read(), re.I), os.path.relpath(p, NAB))
sys.exit(bool(bad))
