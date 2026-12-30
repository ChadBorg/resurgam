"""Legion in the terminal: looks into the Go, the Thor and the PC, and copies between them.

    legion                              opens it: two sides, with keys and mouse
    legion go                           the same, right at the Go. Also: thor, pc
    legion thor saves                   opens the nearest folder of that name, wherever it lies
    legion look go:/Downloads           lists a folder. "legion look go" shows what there is
    legion find holiday                 looks for a name on every device
    legion find videos from yesterday, over 1 GB, on the thor
    legion open "go:/Downloads/a.pdf"   opens a file of another device here
    legion copy "go:/Downloads/x.zip" . copies a file or a folder. "." is where you are
    legion log ["words"]                what has passed through Legion
    legion look off                     the others can't look into this device any more. "legion look on" opens it again
    legion status                       who is on. "legion help all" shows everything else

Nothing but Python's own library. Names of files are strangers' words: none reaches the terminal as it is.
"""
import calendar
import bisect
import codecs
import collections
import contextlib
import datetime
import importlib.util
import itertools
import math
import os
import queue
import random
import re
import select
import shutil
import signal
import struct
import subprocess
import sys
import tempfile
import threading
import time
import traceback
import unicodedata
import zlib

HERE = os.path.dirname(os.path.realpath(__file__))
WINDOWS = os.name == "nt"


def line_():
    """legion.py: on the PC it lies beside this file, in the repo and on the Go somewhere else."""
    if "legion" not in sys.modules:
        near = [os.path.join(HERE, "legion.py"), os.path.join(HERE, "..", "tools", "legion.py")]
        made = importlib.util.spec_from_file_location("legion", next((p for p in near if os.path.isfile(p)), near[0]))
        sys.modules["legion"] = found = importlib.util.module_from_spec(made)
        made.loader.exec_module(found)
    return sys.modules["legion"]


# ------------------------------------------------------------------ colours and signs
BLACK, DEEP, NIGHT, LINE = 0x0F0D12, 0x17141B, 0x211E28, 0x4A2230       # his own black: the ground, his face, the light on it. Lines are dark blood, never grey
WINE, BLOOD, RED = 0x5C0F1E, 0xB81A33, 0xFF3B52                         # RED only for small things
BONE, SKIN, DUST = 0xEFE6D4, 0xCFC3B4, 0xA99C93                         # what is read, from loud to quiet
COLD = 0x8FE3E0                                                         # only for what is alive right now: a device that answers, his echo, something that just arrived
# The fire tells where a file comes from, as in the app (ui/light.js). Beside it the words always say it, too
FIRE = {"box": (0x4A0614, 0xB80F2A, 0xFF2F3E, 0xFF8A68, 0xFFF1DE), "go": (0x0B1550, 0x1C3FD0, 0x3A8DFF, 0x96D8FF, 0xF0FBFF), "thor": (0x06321F, 0x0C8450, 0x2FD884, 0xA8FFC6, 0xF6FFF0)}
WARM = 0x5A1E08, 0xC8501A, 0xFF9A2E, 0xFFD27A, 0xFFF4D6     # an ordinary flame
PAPER, FOLD, STRING = 0xD9C39A, 0xA98B5C, 0x6B4326

# Only signs that the fonts of the old console have, too
MARK, UP, DOWN, FOLDER, DOT, ON, OFF, MORE = "√", "▲", "▼", "■", "·", "●", "○", "…"
PLAIN = str.maketrans({"√": "*", "▲": "^", "▼": "v", "►": ">", "◄": "<", "■": "#", "·": ".", "●": "*", "○": "o", "…": "~", "─": "-", "│": "|", "═": "=", "┼": "+", "├": "+", "┤": "+",
                       "┬": "+", "┴": "+", "┌": "+", "┐": "+", "└": "+", "┘": "+", "▀": "#", "▄": "#", "█": "#", "░": ".", "▒": ":", "▓": "#", "♫": "~", "≡": "=", "¶": "=", "▬": "-", "□": "o", "•": "*", "▌": ">", "☼": "*"})
OWN = set("√▲▼►◄■·●○…─│═┼├┤┬┴┌┐└┘▀▄█▌░▒▓♫≡¶▬□•☼←→")


# ------------------------------------------------------------------ words for a terminal
def wide(c):
    """How many places a sign takes."""
    if c < "\u0300":
        return 1
    if unicodedata.combining(c) or unicodedata.category(c) in ("Mn", "Me"):
        return 0
    return 2 if unicodedata.east_asian_width(c) in "WF" else 1


def safe(text):
    """What may be shown of a stranger's words: nothing that moves the cursor, turns the writing around or hides."""
    text = text if isinstance(text, str) else str(text)
    if text.isascii() and text.isprintable():
        return text
    out, marks = [], 0
    for c in unicodedata.normalize("NFC", text):
        kind = unicodedata.category(c)
        if kind in ("Mn", "Me"):
            marks += 1
            if kind == "Mn" and marks < 3 and out and not "\ufe00" <= c <= "\ufe0f":
                out.append(c)
            continue
        if kind == "Cf" or "\U0001f3fb" <= c <= "\U0001f3ff":       # joiners, turners, skin colours
            continue
        marks = 0
        out.append("?" if kind in ("Cc", "Cs", "Co", "Cn", "Zl", "Zp") else " " if kind == "Zs" else c)
    return "".join(out)


def long(text):
    return len(text) if text.isascii() else sum(map(wide, text))


def cut(text, most):
    """The beginning that fits."""
    if long(text) <= most:
        return text
    out, left = [], most - 1
    for c in text:
        if (w := wide(c)) > left:
            break
        out.append(c); left -= w
    return "".join(out).rstrip() + MORE if most > 0 else ""


def squeeze(name, most):
    """A name that is too long loses its middle, so its ending can still be read."""
    if long(name) <= most:
        return name
    tail = min(12, most // 3)
    end, n = "", len(name)
    while n and long(name[n - 1:]) <= tail:
        n -= 1
        end = name[n:]
    return cut(name, most - long(end)) + end.lstrip() if most > 8 else cut(name, most)


def pad(text, width, right=False):
    text = cut(text, width)
    return " " * (width - long(text)) + text if right else text + " " * (width - long(text))


def big(n):
    if n is None or n < 0:
        return ""
    if n < 1000:
        return f"{n} B"
    for unit in ("KB", "MB", "GB", "TB"):
        n /= 1000
        if n < 999.5 or unit == "TB":
            return f"{n:.1f} {unit}" if n < 9.95 and unit != "KB" else f"{n:.0f} {unit}"


MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
DAYS = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split()


def clock(t):
    try:
        return time.localtime(max(0, min(float(t), 32503680000)))
    except (TypeError, ValueError, OverflowError, OSError):
        return None


def midnight(y, m, d=1, days=0):
    """When a day begins, by the calendar: a month may be beyond December or before January, and it goes on by so many days."""
    y, m = y + (m - 1) // 12, (m - 1) % 12 + 1
    try:
        that = datetime.date(y, m, min(d, calendar.monthrange(y, m)[1])) + datetime.timedelta(days)
        return max(0., time.mktime((that.year, that.month, that.day, 0, 0, 0, 0, 0, -1)))
    except (ValueError, OverflowError):         # Windows knows nothing before 1970
        return 0.


def day(t, now=None):
    """Today, Yesterday, Friday, Jul 12, Aug 3, 2024."""
    at, today = clock(t), clock(now or time.time())
    if not at or not t:
        return ""
    gone = datetime.date(*today[:3]).toordinal() - datetime.date(*at[:3]).toordinal()
    if gone in (0, 1):
        return "Yesterday" if gone else "Today"
    if 1 < gone < 7:
        return DAYS[at.tm_wday]
    return f"{MONTHS[at.tm_mon - 1]} {at.tm_mday}" + (f", {at.tm_year}" if at.tm_year != today.tm_year else "")


def oclock(at):
    """9:14 AM, 12:12 AM, 2:20 PM: 8 places at most. folded() doesn't break a line in it."""
    return f"{at.tm_hour % 12 or 12}:{at.tm_min:02} {'PM' if at.tm_hour > 11 else 'AM'}"


def when(t):
    """Short enough for a column of 8: 9:14 PM, Fri, Jul 12, Aug 2024."""
    said, at = day(t), clock(t)
    if said == "Today":
        return oclock(at)
    if said in DAYS or said == "Yesterday":
        return DAYS[at.tm_wday][:3]
    return said if len(said) < 8 else f"{MONTHS[at.tm_mon - 1]} {at.tm_year}"


def left(seconds):
    if seconds < 60:
        return f"{max(1, round(seconds))} s left"
    if seconds < 5400:
        return f"{round(seconds / 60)} min left"
    return f"{seconds / 3600:.1f} hours left"


def count(n, one, many=None):
    return f"{n:,} {one if n == 1 else many or one + 's'}"


KINDS = {
    "picture": "jpg jpeg png gif bmp webp heic heif avif tif tiff svg dng ico jxl psd",
    "video": "mp4 mkv mov webm avi m4v 3gp wmv mpg mpeg ts",
    "music": "mp3 flac ogg opus wav m4a aac wma mid",
    "document": "pdf doc docx odt xls xlsx ods ppt pptx odp txt md rtf csv epub html htm log json xml ini cfg yaml yml toml srt nfo",
    "packed": "zip 7z rar gz xz zst bz2 tar iso cbz cbr"}
KIND = {end: kind for kind, ends in KINDS.items() for end in ends.split()}
SIGN = {"picture": "☼", "video": "►", "music": "♫", "document": "≡", "packed": "□"}
# What does something when it is opened. That is copied at most, never opened from here
RUNS = set("exe com scr pif bat cmd ps1 psm1 psd1 ps1xml vbs vbe js jse wsf wsh hta msi msp mst msix appx appinstaller lnk url reg cpl msc jar jnlp py pyw pyz pyzw rb pl sh bash desktop appimage flatpakref apk gadget "
           "inf scf library-ms search-ms searchconnector-ms settingcontent-ms application appref-ms chm hlp dll ocx sys drv xll xlam xla docm dotm xlsm xltm pptm ppsm potm ppam sldm one iso img vhd vhdx diagcab theme themepack cab website mht mhtml svg html htm xhtml shtml xht".split())


NUMBER = {"a": 1, "an": 1, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "ten": 10}
PLURAL = {**dict.fromkeys(("pictures", "photos", "images"), "picture"), "videos": "video", **dict.fromkeys(("songs", "music"), "music"), **dict.fromkeys(("documents", "docs"), "document"), **dict.fromkeys(("archives", "zips"), "packed"), "folders": "folder"}


class Wish:
    """What somebody looks for, as one says it: clip from yesterday, over 1 GB, on the Thor.
    Plain rules, no guessing: what was understood is shown, and what stands in "..." is a name and nothing else."""
    WHERE = r"(?:my |the |your )*(legion go|go|thor|mother ?box|pc|computer)"
    SPAN = r"(hour|day|week|month|year)s?"
    MANY = r"(\d{1,4}|an?|one|two|three|four|five|six|seven|ten)"

    def __init__(self, said, now=None):
        self.now, self.heads, self.kind, self.since, self.until, self.least, self.most, self.told = now or time.time(), set(), "", None, None, None, None, []
        exact = [w for pair in re.findall(r'"([^"]*)"|\u201c([^\u201d]*)\u201d', said) for w in pair if w.strip()]
        said, rest = said.strip(), f" {re.sub(r'"[^"]*"?|\u201c[^\u201d]*\u201d?', ' ', said)} "
        for rule, do in (
                (rf"\b(?:on|from|in)\s+{self.WHERE}(?:\s*(?:,|or|and)+\s*(?:on\s+)?{self.WHERE})?(?=[\s,!?]|\.\s)", self.where),
                (r"\b(?:(over|above|more than|bigger than|larger than|at least)|under|below|less than|smaller than|up to)\s+(an?|\d+(?:[.,]\d+)?)\s*(k|m|g|t)(?:b|igs?|egs?|igabytes?|egabytes?|erabytes?)(?=[\s,.!?])", self.size),
                (rf"\b(?:(?:in|from|of|within)\s+)?(?:the\s+)?(?:last|past)\s+(?:{self.MANY}\s+)?{self.SPAN}\b", self.lately),
                (rf"\b(?:(from|since|before|after|on)\s+)?(?:about\s+)?{self.MANY}\s+{self.SPAN}\s+ago\b", self.ago),
                (r"\b(?:(from|since|before|after|on|of|in)\s+)?(?:the\s+)?(today|yesterday|(?:this|last) (?:week|month|year))\b", self.day),
                (rf"\b(from|since|before|after|on|last)\s+(?:last\s+)?({'|'.join(DAYS)})\b", self.day),
                (r"\b(from|since|before|after|in|last)\s+(january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+((?:19|20)\d\d))?\b", self.month)):
            if m := re.search(rule, rest, re.I):
                k = len(self.told)
                do(*(g and g.casefold() for g in m.groups()))
                if len(self.told) > k:
                    rest = f"{rest[:m.start()]} , {rest[m.end():]}"
        words = [w for w in re.split(r"[\s,]+", rest) if w]
        if self.told:                           # only with something else beside it: "Pictures" alone is a folder's name
            words = [w for w in words if w.strip(".!?") and w.casefold() not in ("and", "all", "the", "my", "any", "every", "files", "file", "find", "show", "me", "with", "that", "are", "is")]
            if kind_ := next((w for w in words if w.casefold() in PLURAL), None):
                self.kind = PLURAL[kind_.casefold()]; words.remove(kind_); self.told.append((0, kind_.casefold()))
        if not words and not exact and self.told and (all(t[0] == 3 for t in self.told) or re.fullmatch(r"(?i)today|yesterday|(this|last) \w+", said)):         # "yesterday", and no more: that's a name
            self.__init__('"' + re.sub('["\u201c\u201d]', " ", said).strip() + '"', now)
            return
        self.words = " ".join(words + exact)
        self.told = ([f'"{self.words}"'] if self.words else []) + [w for _, w in sorted(self.told)]
        self.sifts = len(self.told) > bool(self.words)

    def __str__(self):
        return " · ".join(self.told)

    def where(self, *heads):
        self.heads = {TYPED[re.sub(r"mother ?box", "mother box", h)] for h in heads if h}
        self.told.append((3, "on the " + " or ".join(CALLED[h] for h in ORDER if h in self.heads)))

    def size(self, over, n, unit):
        n = min(10 ** 15 - 1, int((1 if n[0] == "a" else float(n.replace(",", "."))) * 1000 ** (1 + "kmgt".index(unit))))        # more than that no device takes, and none has
        self.least, self.most = (n, None) if over else (None, n)
        self.told.append((2, f"{'over' if over else 'under'} {big(n).replace('.0 ', ' ')}"))

    def begins(self, days=0, months=0):
        """The day that is so many days and months from today, by the calendar."""
        at = time.localtime(self.now)
        return midnight(at.tm_year, at.tm_mon + months, at.tm_mday, days)

    def span(self, how, since, until, words):
        """From when until when, and how that is said."""
        if how in ("since", "after"):
            since, until = since if how == "since" else until, None
        elif how == "before":
            since, until = None, since
        self.since, self.until = since, until
        self.told.append((1, f"{how} {words}" if how in ("since", "after", "before") else words))

    def lately(self, n, unit):
        if not n and unit not in ("hour", "day"):       # last week is that of the calendar
            return
        n = 1 if not n else NUMBER.get(n) or int(n)
        since = {"hour": lambda: self.now - n * 3600, "day": lambda: self.now - n * 86400, "week": lambda: self.now - n * 604800, "month": lambda: self.begins(0, -n), "year": lambda: self.begins(0, -12 * n)}[unit]()
        self.span("", max(0, since), None, f"last {count(n, unit) if n > 1 else unit}")

    def ago(self, how, n, unit):
        n = NUMBER.get(n) or int(n)
        if unit == "hour":
            return self.span(how, max(0, self.now - n * 3600 - 1800), max(0, self.now - n * 3600 + 1800), f"{count(n, unit)} ago")
        # a week more or less is said as easily as meant: the longer ago, the wider
        days, months, wide_, wide_months = {"day": (-n, 0, 0, 0), "week": (-7 * n, 0, 3, 0), "month": (0, -n, 15, 0), "year": (0, -12 * n, 0, 3)}[unit]
        self.span(how, self.begins(days - wide_, months - wide_months), self.begins(days + wide_ + 1, months + wide_months), f"{'about ' * (unit != 'day')}{count(n, unit)} ago")

    def day(self, how, what):
        at = time.localtime(self.now)
        since, until = {"today": (0, 1), "yesterday": (-1, 0)}.get(what, (None, None))
        if what.title() in DAYS:
            since = -((at.tm_wday - DAYS.index(what.title())) % 7 or 7)
            until = since + 1
        if since is None:
            which, unit = what.split()
            back = which == "last"
            if unit == "week":                  # the week begins on Monday
                since = -at.tm_wday - 7 * back
                until = since + 7
            else:
                y, m, by = at.tm_year, at.tm_mon if unit == "month" else 1, 1 if unit == "month" else 12
                return self.span(how, midnight(y, m - by * back), midnight(y, m - by * back + by), what)
        self.span(how, self.begins(since), self.begins(until), what.title() if what.title() in DAYS else what)

    def month(self, how, what, year):
        at, m = time.localtime(self.now), "january february march april may june july august september october november december".split().index(what) + 1
        y = int(year) if year else at.tm_year - (m > at.tm_mon or how == "last" and m == at.tm_mon)
        self.span(how, midnight(y, m), midnight(y, m + 1), f"{what.title()}{f' {y}' if y != at.tm_year else ''}")

    def fits(self, i):
        t, n = i.get("time"), i.get("size")
        return ((self.since is None or bool(t) and t >= self.since) and (self.until is None or bool(t) and t < self.until)
                and (self.least is self.most is None or not is_folder(i) and n is not None and (self.least is None or n >= self.least) and (self.most is None or n <= self.most))
                and (not self.kind or (is_folder(i) if self.kind == "folder" else not is_folder(i) and self.kind in (kind(i["name"]), {"sound": "music", "archive": "packed", "text": "document"}.get(i.get("kind"), i.get("kind"))))))

    def ask(self, look, at):
        """The answers of one device, one after the other, only with what fits."""
        import inspect
        more = {k: v for k in ("kind", "since", "until", "least", "most") if (v := getattr(self, k)) not in (None, "")}
        knows = more and "wish" in inspect.signature(look.find).parameters
        for got in look.find(at, self.words, wish=more) if knows else look.find(at, self.words or "."):        # every file has a dot
            yield {**got, "hits": [i for i in got.get("hits", []) if i.get("name") and self.fits(i)]}


def ending(name):
    return name.rstrip(". ").rpartition(".")[2].casefold() if "." in name.rstrip(". ")[1:] else ""


def kind(name):
    return KIND.get(ending(name), "file")


# ------------------------------------------------------------------ the picture in memory, and only what changed goes out
BOLD, PICK, UNDER = 1, 2, 4                     # PICK: turned around where there are no colours


def mix(a, b, t):
    """Between two colours."""
    return sum(int((a >> s & 255) * (1 - t) + (b >> s & 255) * t + .5) << s for s in (16, 8, 0))


def near(rgb):
    """The closest of the 256 colours that older terminals have."""
    r, g, b = rgb >> 16, rgb >> 8 & 255, rgb & 255
    step = lambda v: 0 if v < 48 else 1 if v < 115 else (v - 35) // 40
    cube = [0, 95, 135, 175, 215, 255]
    a = [step(v) for v in (r, g, b)]
    grey = max(0, min(23, ((r + g + b) // 3 - 3) // 10))
    far = lambda c: sum((x - y) ** 2 for x, y in zip(c, (r, g, b)))
    return 16 + 36 * a[0] + 6 * a[1] + a[2] if far([cube[v] for v in a]) <= far([8 + 10 * grey] * 3) else 232 + grey


class Screen:
    """Rows of cells: (sign, its colour, the colour behind it, how)."""
    def __init__(self, w, h, colours=24, plain=False):
        self.colours, self.plain, self.codes = colours, plain, {}
        self.size(w, h)

    def size(self, w, h):
        self.w, self.h, self.out, self.film, self.covered = w, h, None, None, ()
        self.clear()

    def clear(self):
        self.cave = None
        self.rows, self.pictures = [[(" ", BONE, BLACK, 0)] * self.w for _ in range(self.h)], []

    def halve(self, row, a, b):
        """Before something is written from a to b: a wide sign at the edge that loses its half goes whole."""
        if 0 < a < self.w and not row[a][0]:
            row[a - 1] = (" ", *row[a - 1][1:])
        if 0 < b < self.w and not row[b][0]:
            row[b] = (" ", *row[b][1:])

    def fill(self, x, y, w, h, back):
        a, b = max(0, min(self.w, x)), max(0, min(self.w, x + w))
        for row in self.rows[max(0, y):max(0, y + h)]:
            self.halve(row, a, b)
            row[a:b] = [(" ", BONE, back, 0)] * (b - a)

    def put(self, x, y, text, ink=BONE, back=None, how=0, end=None):
        """Writes, and gives the place after it. back None: what is behind stays."""
        end = self.w if end is None else min(end, self.w)
        if not 0 <= y < self.h:
            return x + long(text)
        row = self.rows[y]
        for c in text:
            w = wide(c)
            if not w:                           # an accent sits on the sign before it
                if 0 < x <= self.w and (b := row[x - 1])[0]:
                    row[x - 1] = (b[0] + c, *b[1:])
                continue
            if x + w > end:
                break
            if x >= 0:
                ground = row[x][2] if back is None else back
                self.halve(row, x, x + w)
                row[x] = (c, ink, ground, how)
                if w == 2:
                    row[x + 1] = ("", ink, ground, how)
            x += w
        return x

    def tint(self, x, y, w, back, ink=None, how=0):
        """Another ground, and the writing stays."""
        if 0 <= y < self.h:
            for n in range(max(0, x), min(self.w, x + w)):
                c = self.rows[y][n]
                self.rows[y][n] = (c[0], c[1] if ink is None else ink, back, c[3] | how)

    def dots(self, x, y, pixels, place=None):
        """Draws rows of colours, two in each cell. None: nothing there. place: only inside (x, y, w, h)."""
        l, t, r, b = (0, 0, self.w, self.h) if place is None else (max(0, place[0]), max(0, place[1]), min(self.w, place[0] + place[2]), min(self.h, place[1] + place[3]))
        for n in range(0, len(pixels), 2):
            at = y + n // 2
            if not t <= at < b:
                continue
            upper, lower, row = pixels[n], pixels[n + 1] if n + 1 < len(pixels) else (), self.rows[at]
            for i, one in enumerate(upper):
                two = lower[i] if i < len(lower) else None
                if (one is None and two is None) or not l <= x + i < r:
                    continue
                back = row[x + i][2]
                self.halve(row, x + i, x + i + 1)
                if self.plain:
                    row[x + i] = (" ", BONE, one if two is None else two if one is None else mix(one, two, .5), PICK if not self.colours else 0)
                elif one == two:
                    row[x + i] = ("█", one, back, 0) if not self.colours else (" ", BONE, one, 0)
                elif one is None:
                    row[x + i] = ("▄", two, back, 0)
                else:
                    row[x + i] = ("▀", one, back if two is None else two, 0)

    def lay(self, x, y, rows, still=True):
        """Rows of cells that are ready made. Where the light changes so little that nobody sees it, what stands there stays: less to write."""
        far = lambda a, b: abs((a >> 16) - (b >> 16)) + abs((a >> 8 & 255) - (b >> 8 & 255)) + abs((a & 255) - (b & 255))
        for n, row in enumerate(rows[:max(0, self.h - y)]):
            row = row[:self.w - x]
            if self.out and still:
                old = self.out[y + n][x:x + len(row)]
                if old != row:
                    row = [o if o is c or o[0] == c[0] and far(o[2], c[2]) < 30 and (c[0] == " " or far(o[1], c[1]) < 30) else c for o, c in zip(old, row)]
            self.rows[y + n][x:x + len(row)] = row

    def paint(self, y, a, b):
        """The piece of whatever picture lies there. The last one laid down lies on top."""
        return next((paint(y - top, a - x, b - x) for x, top, w, h, paint in reversed(self.pictures) if x <= a and b <= x + w and top <= y < top + h), "")

    def picture(self, x, y, rows, paint, alike=None):
        """Cells that belong to a real picture. Each carries what is to be seen in it, so only what changes is sent. paint(row, from, to) gives that piece of it, alike(old, new) says whether anybody would see the difference."""
        for n, row in enumerate(rows[:max(0, self.h - y)]):
            row = row[:self.w - x]
            if alike and self.out:
                row = [o if o is c or o[0] == PIC and len(o[1]) == len(c[1]) and (o[1] == c[1] or alike(o[1], c[1])) else c for o, c in zip(self.out[y + n][x:x + len(row)], row)]
            self.rows[y + n][x:x + len(row)] = row
        self.pictures.append((x, y, len(rows[0]) if rows else 0, len(rows), paint))

    def live(self, picture, moment):
        """The cave lies there: it says itself what has changed in it."""
        for row in self.rows[picture.top:picture.top + picture.h]:
            row[picture.left:picture.left + picture.w] = [(LIVE, 0, 0, 0)] * picture.w
        self.cave = picture, moment

    def goes_on(self, moment):
        """The next moment of the cave, and nothing else."""
        return self.film.next(*moment, (), self.covered) if self.film else ""

    def over(self, a, b, y):
        """Whether both places belong to the same picture."""
        return any(x <= a and b < x + w and top <= y < top + h for x, top, w, h, _ in self.pictures)

    def code(self, ink, back, how):
        key = ink, back, how
        if key not in self.codes:
            if len(self.codes) > 20000:
                self.codes.clear()
            say = ["0"] + ["1"] * bool(how & BOLD) + ["4"] * bool(how & UNDER)
            if self.colours == 24:
                say += [f"38;2;{ink >> 16};{ink >> 8 & 255};{ink & 255}", f"48;2;{back >> 16};{back >> 8 & 255};{back & 255}"]
            elif self.colours:
                say += [f"38;5;{near(ink)}", f"48;5;{near(back)}"]
            elif how & PICK:
                say.append("7")
            self.codes[key] = f"\x1b[{';'.join(say)}m"
        return self.codes[key]

    def changes(self):
        """What has to be written so the terminal shows this. After every sign whose width is a matter of taste the place is said anew, so nothing shifts."""
        old, say, style, at, drawn, spoilt = self.out, [], None, None, {}, []
        if old is None:
            say.append("\x1b[0m\x1b[2J")
        for y, row in enumerate(self.rows):
            before = old[y] if old else None
            if before == row:
                continue
            x = 0
            while x < self.w:
                cell = row[x]
                if before and before[x] == cell and (x + 1 >= self.w or row[x + 1][0] or before[x + 1] == row[x + 1]) or not cell[0]:
                    x += 1
                    continue
                if cell[0] == LIVE:
                    spoilt.append((x, y)); x += 1
                    continue
                if cell[0] == PIC:
                    some = drawn.setdefault(y, [])
                    if some and x - some[-1][1] < 5 and self.over(some[-1][0], x, y) and all(c[0] == PIC for c in row[some[-1][1] + 1:x]):
                        some[-1][1] = x
                    else:
                        some.append([x, x])
                    x += 1
                    continue
                if at != (x, y):
                    say.append(f"\x1b[{y + 1};{x + 1}H")
                if style != cell[1:]:
                    style = cell[1:]; say.append(self.code(*style))
                double = x + 1 < self.w and not row[x + 1][0]
                sign = cell[0]
                if self.plain:                  # only letters that every console has
                    sign = "".join(c for c in unicodedata.normalize("NFKD", sign.translate(PLAIN)) if c.isascii())[:1] or "?"
                    sign += " " * double
                say.append(sign)
                x += 2 if double else 1
                at = (x, y) if x < self.w and (sign < "\u0300" or sign in OWN) else None
        for y, some in drawn.items():
            for a, b in some:
                say.append(f"\x1b[{y + 1};{a + 1}H{self.paint(y, a, b + 1)}")
        self.film, self.covered = None, ()
        if self.cave:
            self.film, moment = self.cave
            f = self.film
            self.covered = [(x, y - f.top) for y in range(f.top, f.top + f.h) for row in (self.rows[y][f.left:f.left + f.w],) if row.count((LIVE, 0, 0, 0)) != f.w for x, c in enumerate(row) if c[0] != LIVE]
            for y, some in itertools.groupby(spoilt, lambda c: c[1]):               # what was written there goes first, so nothing of it looks through
                for _, run in itertools.groupby(enumerate(x for x, _ in some), lambda c: c[1] - c[0]):
                    run = [x for _, x in run]
                    say.append(f"\x1b[{y + 1};{run[0] + 1}H{self.code(BONE, BLACK, 0)}{' ' * len(run)}")
            say.append(f.next(*moment, [(x - f.left, y - f.top) for x, y in spoilt], self.covered))
        self.out = [list(row) for row in self.rows]
        return "".join(say)


# ------------------------------------------------------------------ real pictures, where the terminal can draw them
PIC = "\x01"                                    # a cell that shows a piece of one
CELL = 10, 20                                   # the dots of a letter, as Windows Terminal counts them


def sixel(lines, widths, inks):
    """Rows of dots (each a number of a colour) as Sixel, the old way of printers and terminals to say a picture: six rows at once, one colour after the other. widths: how wide each dot is."""
    out = [f"\x1bP0;1;0q\"1;1;{sum(widths)};{len(lines)}", *(inks[n] for n in sorted(set().union(*{id(line): line for line in lines}.values())))]
    known = {}
    for top in range(0, len(lines), 6):
        runs, at, before, long_ = {}, 0, None, 0
        for column, wide_ in itertools.chain(zip(zip(*lines[top:top + 6]), widths), ((None, 0),)):
            if column == before:
                long_ += wide_
                continue
            if before is not None:
                if before not in known:
                    known[before] = [(c, chr(63 + sum(1 << n for n, d in enumerate(before) if d == c))) for c in set(before)]
                for c, sign in known[before]:
                    run = runs.get(c)
                    if run is None:
                        run = runs[c] = [0, "?", 0, []]         # how far it is written, its last sign, how often, what is written
                    if run[0] < at or run[1] != sign:
                        for last, many in ((run[1], run[2]), ("?", at - run[0])):
                            if many:
                                run[3].append(last * many if many < 4 else f"!{many}{last}")
                        run[1], run[2] = sign, 0
                    run[2] += long_
                    run[0] = at + long_
                at += long_
            before, long_ = column, wide_
        out.append("$".join(f"#{c}{''.join(parts)}{sign * many if many < 4 else f'!{many}{sign}'}" for c, (_, sign, many, parts) in runs.items()))
        out.append("-" if top + 6 < len(lines) else "")
    out.append("\x1b\\")
    return "".join(out)


class Dots:
    """A picture of our own dots, ready for the screen: a photo, a mark. rows: colours, None shows the ground. times: how many dots of the screen each gets."""
    def __init__(self, rows, cell, times=1, ground=BLACK):
        (cw, ch), w, h = cell, len(rows[0]) * times, len(rows) * times
        self.w, self.h = -(-w // cw), -(-h // ch)
        left_, top = (self.w * cw - w) // 2 // times, (self.h * ch - h) // 2 // times         # what is left over goes round it
        self.lines, colours = self.numbers(rows, ground)
        self.inks, none = inks_of(colours), bytes([colours.index(ground)])
        wide_ = -(-self.w * cw // times)
        self.lines = [none * wide_] * top + [(none * left_ + line).ljust(wide_, none) for line in self.lines]
        self.lines += [none * wide_] * (-(-self.h * ch // times) - len(self.lines))
        self.cell, self.times, self.ready = cell, times, {}
        self.cells = [[(PIC, (id(self), y, x), ground, 0) for x in range(self.w)] for y in range(self.h)]

    @staticmethod
    def numbers(rows, ground):
        """Every dot as the number of a colour, 255 at most: boxes of colours are cut in two where they are widest, until there are enough."""
        few = {ground: 0}
        for row in rows:
            for c in set(row):
                if len(few) < 256:
                    few.setdefault(ground if c is None else c, len(few))
        if len(few) < 256:
            return [bytes([few[ground if c is None else c] for c in row]) for row in rows], list(few)
        lift = [[min(31, max(0, v + d) >> 3) for v in range(256)] for d in (-4, 0, -3, 1, 2, -2, 3, -1, -3, 2, -4, 1, 3, -1, 2, -2)]        # a little pattern, so a sky has no steps
        found, all_ = [], collections.Counter()
        for y, row in enumerate(rows):
            four = [lift[y % 4 * 4 + n] for n in range(4)]
            found.append([-1 if c is None else (t := four[n & 3])[c >> 16] << 10 | t[c >> 8 & 255] << 5 | t[c & 255] for n, c in enumerate(row)])
            all_.update(found[-1])
        all_.pop(-1, None)
        def box(some):
            widest = max(((max(v) - min(v)) * weight, shift) for shift, weight in ((10, 3), (5, 4), (0, 2)) for v in [[c >> shift & 31 for c in some]])
            return widest[0] * sum(all_[c] for c in some) ** .5 if len(some) > 1 else 0, widest[1], some
        boxes = [box(list(all_))]
        while len(boxes) < 254:
            boxes.sort(key=lambda b: b[0])
            size, shift, some = boxes.pop()
            if not size:
                boxes.append((size, shift, some))
                break
            some.sort(key=lambda c: c >> shift & 31)
            half, n = sum(all_[c] for c in some) / 2, 0
            while n < len(some) - 1 and half > 0:
                half -= all_[some[n]]; n += 1
            n = max(1, n)
            boxes += [box(some[:n]), box(some[n:])]
        number, colours = {-1: 0}, [ground]
        for _, _, some in boxes:
            many = sum(all_[c] for c in some)
            mean = [min(255, round(sum((c >> shift & 31) * all_[c] for c in some) / many * 8.226)) for shift in (10, 5, 0)]
            number.update(dict.fromkeys(some, len(colours)))
            colours.append(mean[0] << 16 | mean[1] << 8 | mean[2])
        return [bytes([number[c] for c in row]) for row in found], colours

    def paint(self, y, a, b):
        if (y, a, b) not in self.ready:
            (cw, ch), k = self.cell, self.times
            first, last = a * cw // k, (b * cw - 1) // k
            self.ready[y, a, b] = sixel([self.lines[(y * ch + n) // k][first:last + 1] for n in range(ch)], [min(b * cw, (d + 1) * k) - max(a * cw, d * k) for d in range(first, last + 1)], self.inks)
        return self.ready[y, a, b]


def inks_of(colours):
    """How the colours are said: in hundredths."""
    return [f"#{n};2;{round((c >> 16) / 2.55)};{round((c >> 8 & 255) / 2.55)};{round((c & 255) / 2.55)}" for n, c in enumerate(colours)]


# ------------------------------------------------------------------ keys and the mouse
NAMES = {"A": "up", "B": "down", "C": "right", "D": "left", "H": "home", "F": "end", "Z": "backtab", "P": "f1", "Q": "f2", "R": "f3", "S": "f4"}
NUMBERS = {1: "home", 2: "ins", 3: "del", 4: "end", 5: "pgup", 6: "pgdn", 7: "home", 8: "end", 11: "f1", 12: "f2", 13: "f3", 14: "f4", 15: "f5", 17: "f6", 18: "f7", 19: "f8", 20: "f9", 21: "f10", 23: "f11", 24: "f12"}
SINGLE = {"\r": "enter", "\n": "enter", "\t": "tab", "\x7f": "back", "\b": "back", "\x1b": "esc", "\0": "ctrl+space"}
_SEQUENCE = re.compile(r"\x1b\[([<=>?]*)([\d;:]*)[ -/]*([@-~])")


class Keys:
    """Makes keys, clicks and pasted text out of what a terminal sends. Whatever it doesn't know is swallowed whole."""
    def __init__(self):
        self.rest, self.pasting = "", None

    def feed(self, text):
        self.rest += text
        out = []
        while self.rest:
            if self.pasting is not None:
                end = self.rest.find("\x1b[201~")
                if end < 0:                     # its end may have come in half
                    hold = next((n for n in range(5, 0, -1) if self.rest.endswith("\x1b[201~"[:n])), 0)
                    self.pasting += self.rest[:len(self.rest) - hold]; self.rest = self.rest[len(self.rest) - hold:]
                    self.pasting = self.pasting[:1 << 16]
                    break
                out.append(("text", self.pasting + self.rest[:end])); self.rest, self.pasting = self.rest[end + 6:], None
                continue
            c = self.rest[0]
            if c != "\x1b":
                self.rest = self.rest[1:]
                out.append(("key", SINGLE.get(c) or (f"ctrl+{chr(ord(c) + 96)}" if c < "\x1b" else c if c >= " " and not "\x7f" <= c < "\xa0" else "?")))
                continue
            if len(self.rest) == 1:
                break                           # the Esc key, or the beginning of more. late() decides
            if self.rest[1] == "[":
                m = _SEQUENCE.match(self.rest)
                if not m:
                    if len(self.rest) < 60 and re.fullmatch(r"\x1b\[[<=>?]*[\d;:]*[ -/]*", self.rest):
                        break
                    self.rest = self.rest[2:]
                    continue
                self.rest = self.rest[m.end():]
                if (e := self.sequence(*m.groups())):
                    out.append(e)
            elif self.rest[1] == "O":
                if len(self.rest) < 3:
                    break
                if self.rest[2] in NAMES:
                    out.append(("key", NAMES[self.rest[2]]))
                self.rest = self.rest[3:]
            elif self.rest[1] in "]P_^X":       # a terminal's answer to something: up to its end
                end = re.search(r"\x07|\x1b\\", self.rest[2:])
                if not end:
                    if len(self.rest) > 4096:
                        self.rest = ""
                    break
                self.rest = self.rest[2 + end.end():]
            elif self.rest[1] == "\x1b":
                self.rest = self.rest[1:]; out.append(("key", "esc"))
            elif self.rest[1] >= " ":           # Esc and, a blink later, a key. Alt means nothing here
                self.rest = self.rest[1:]; out.append(("key", "esc"))
            else:
                self.rest = self.rest[2:]
        return out

    def sequence(self, mark, numbers, end):
        n = [int(p) if p.isdigit() else 0 for p in re.split("[;:]", numbers)[:6]] if numbers else []
        if mark == "<" and end in "Mm" and len(n) >= 3:
            b, x, y = n[0], n[1] - 1, n[2] - 1
            if b & 64:
                return ("mouse", "wheel", x, y, -1 if not b & 1 else 1) if b & 3 < 2 else None
            return ("mouse", "up" if end == "m" else "drag" if b & 32 else "down", x, y, b & 3)
        if mark == "?" and end == "c":
            return ("can", set(int(p) for p in numbers.split(";") if p.isdigit()))
        if end == "t" and n[:1] == [6] and len(n) >= 3:
            return ("cell", n[2], n[1])
        if mark == "?" and end == "R" and len(n) > 1:
            return ("tall", n[0])
        if mark:
            return None
        if end == "n" and n == [0]:
            return ("still",)                   # it has shown everything so far
        if end == "R" and len(n) == 2 and n[0] > 1:
            return ("tall", n[0])
        if end == "~":
            if n[:1] == [200]:
                self.pasting = ""
                return None
            return ("key", NUMBERS[n[0]]) if n and n[0] in NUMBERS else None
        if end in NAMES:
            return ("key", ("shift+" if len(n) > 1 and n[1] == 2 and end in "ABCD" else "") + NAMES[end])
        return None

    def late(self):
        """Nothing came after an Esc: then it was the key."""
        alone, self.rest = self.rest, "" if self.rest[:1] == "\x1b" and self.pasting is None else self.rest
        return [("key", "esc")] if alone == "\x1b" and self.pasting is None else []


# ------------------------------------------------------------------ the terminal itself
BEGIN = "\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[?1000h\x1b[?1002h\x1b[?1006h\x1b[?2004h\x1b[0m\x1b[2J"
# How many dots a letter has, and what it can do. 4 in the answer: real pictures (Sixel). Then a picture without a dot, three lines of six, each ten times as high as wide: where the cursor stands after it tells whether the terminal knows such dots
ASK = "\x1b[16t\x1b[c"
TALL = "\x1b[2;1H\x1bP0;1;0q\"10;1;1;18?-?-?\x1b\\\x1b[?6n"          # with the ?: Windows takes the answer without it for the key F3, and that opened a device
STILL = "\x1b[5n"                               # "are you there?": it answers when it has shown what came before
FINISH = "\x1b[?2026l\x1b[?2004l\x1b[?1006l\x1b[?1002l\x1b[?1000l\x1b[?7h\x1b[0m\x1b[2J\x1b[?25h\x1b[?1049l"
TITLE = "\x1b]0;Legion\x07"
KEEP, BACK = "\x1b[22;0t", "\x1b[23;0t"          # the terminal remembers its title, and takes it back


class Unix:
    """The terminal on Linux."""
    def __init__(self):
        self.keys, self.text, self.before, self.pipe, self.gone, self.old = Keys(), codecs.getincrementaldecoder("utf-8")("replace"), None, None, False, {}
        self.single = threading.Lock()

    def open(self):
        import termios
        self.before = termios.tcgetattr(0)
        self.pipe = os.pipe()
        for end in self.pipe:
            os.set_blocking(end, False)
        raw = termios.tcgetattr(0)
        raw[0] &= ~(termios.IGNBRK | termios.BRKINT | termios.PARMRK | termios.ISTRIP | termios.INLCR | termios.IGNCR | termios.ICRNL | termios.IXON)
        raw[3] &= ~(termios.ECHO | termios.ECHONL | termios.ICANON | termios.ISIG | termios.IEXTEN)
        raw[6][termios.VMIN], raw[6][termios.VTIME] = 1, 0
        for name, do in (("SIGWINCH", False), ("SIGCONT", False), ("SIGHUP", True), ("SIGTERM", True), ("SIGINT", True)):
            self.old[name] = signal.signal(getattr(signal, name), lambda n, f, end=do: self.called(end))
        termios.tcsetattr(0, termios.TCSAFLUSH, raw)
        self.write(KEEP + BEGIN + TITLE)

    def called(self, end):
        self.gone = self.gone or end
        self.wake()

    def close(self):
        with self.single:
            if self.before is None:
                return
            before, self.before = self.before, None
        import termios
        with contextlib.suppress(OSError):
            self.write(FINISH + BACK)
        with contextlib.suppress(OSError, termios.error):
            termios.tcsetattr(0, termios.TCSAFLUSH, before)
        for name, old in self.old.items():
            signal.signal(getattr(signal, name), old)

    def write(self, text):
        data = text.encode("utf-8", "replace")
        while data:
            try:
                data = data[os.write(1, data):]
            except BlockingIOError:
                select.select([], [1], [], 1)

    def size(self):
        try:
            w, h = os.get_terminal_size(1)
        except OSError:
            w, h = 80, 24
        return w or 80, h or 24

    def wake(self):
        """From any thread: something is new."""
        with contextlib.suppress(OSError, TypeError):
            os.write(self.pipe[1], b".")

    def wait(self, seconds):
        """Sleeps until something happens, and tells what."""
        end = None if seconds is None else time.monotonic() + max(0, seconds)
        while True:
            pause = .05 if self.keys.rest else None if end is None else max(0, end - time.monotonic())
            ready = select.select([0, self.pipe[0]], [], [], pause)[0]
            if self.gone:
                return [("bye",)]
            if self.pipe[0] in ready:
                with contextlib.suppress(OSError):
                    while os.read(self.pipe[0], 4096):
                        pass
            if 0 in ready:
                try:
                    data = os.read(0, 1 << 16)
                except OSError:
                    data = b""
                if not data:
                    self.gone = True
                    return [("bye",)]
                if found := self.keys.feed(self.text.decode(data)):
                    return found
                continue
            if self.keys.rest and not ready:
                if found := self.keys.late():
                    return found
                if self.keys.rest and self.keys.pasting is not None:
                    time.sleep(.01)
                elif end is None:
                    continue
            if ready or end is not None and time.monotonic() >= end:
                return []


class Windows:
    """The console of Windows, asked the old way: every console knows it, with the mouse, whatever its letters are."""
    SPECIAL = {0x26: "up", 0x28: "down", 0x25: "left", 0x27: "right", 0x0D: "enter", 0x1B: "esc", 0x09: "tab", 0x08: "back", 0x21: "pgup", 0x22: "pgdn", 0x24: "home", 0x23: "end", 0x2D: "ins", 0x2E: "del",
               **{0x6F + n: f"f{n}" for n in range(1, 13)}}

    def __init__(self, kernel=None):
        import ctypes
        self.c = ctypes
        self.k = kernel or ctypes.WinDLL("kernel32", use_last_error=True)
        self.keys, self.half, self.held, self.gone = Keys(), "", 0, False
        self.before, self.finished, self.single = None, threading.Event(), threading.Lock()
        handle = ctypes.c_void_p
        if not kernel:
            self.k.GetStdHandle.restype = self.k.CreateEventW.restype = handle
            self.k.CreateEventW.argtypes = [handle, ctypes.c_int, ctypes.c_int, handle]
            self.k.SetEvent.argtypes = [handle]
            self.k.GetConsoleMode.argtypes = [handle, handle]
            self.k.SetConsoleMode.argtypes = [handle, ctypes.c_uint32]
            self.k.WriteConsoleW.argtypes = [handle, ctypes.c_wchar_p, ctypes.c_uint32, handle, handle]
            self.k.ReadConsoleInputW.argtypes = [handle, handle, ctypes.c_uint32, handle]
            self.k.GetConsoleScreenBufferInfo.argtypes = [handle, handle]
            self.k.WaitForMultipleObjects.argtypes = [ctypes.c_uint32, handle, ctypes.c_int, ctypes.c_uint32]
            self.k.WaitForMultipleObjects.restype = ctypes.c_uint32
            self.k.SetConsoleCtrlHandler.argtypes = [handle, ctypes.c_int]
            self.k.GetConsoleTitleW.argtypes, self.k.SetConsoleTitleW.argtypes = [ctypes.c_wchar_p, ctypes.c_uint32], [ctypes.c_wchar_p]

    def mode(self, h):
        n = self.c.c_uint32()
        return n.value if self.k.GetConsoleMode(h, self.c.byref(n)) else None

    def open(self):
        self.i, self.o = self.k.GetStdHandle(0xFFFFFFF6), self.k.GetStdHandle(0xFFFFFFF5)
        before = self.mode(self.i), self.mode(self.o)
        if None in before:
            raise OSError("no console")
        self.event = self.k.CreateEventW(None, 0, 0, None)
        self.before = before
        if not self.k.SetConsoleMode(self.o, before[1] | 0x1 | 0x4 | 0x8):          # our own colours and places
            self.before = None
            raise OSError("too old")
        self.k.SetConsoleMode(self.i, 0x8 | 0x10 | 0x80)            # sizes, mouse, and no marking with the mouse
        self.title = self.c.create_unicode_buffer(1024)
        self.k.GetConsoleTitleW(self.title, 1024)
        kind = getattr(self.c, "WINFUNCTYPE", self.c.CFUNCTYPE)(self.c.c_int, self.c.c_uint32)
        self.handler = kind(self.called)
        self.k.SetConsoleCtrlHandler(self.c.cast(self.handler, self.c.c_void_p), 1)
        with contextlib.suppress(AttributeError, OSError):
            self.c.WinDLL("winmm").timeBeginPeriod(1)           # else every pause is rounded to 16 ms, and he would walk with a limp. It ends with this program
        self.write(BEGIN + TITLE)

    def called(self, what):
        """Windows closes the window, or Ctrl+C from outside. It waits a few seconds for the answer."""
        if what in (2, 5, 6):
            self.gone = True
            self.wake()
            self.finished.wait(4)
        return 1

    def close(self):
        with self.single:
            if self.before is None:
                return
            before, self.before = self.before, None
        with contextlib.suppress(OSError):
            self.write(FINISH)
        self.k.SetConsoleTitleW(self.title)
        self.k.SetConsoleMode(self.i, before[0]); self.k.SetConsoleMode(self.o, before[1])
        self.k.SetConsoleCtrlHandler(self.c.cast(self.handler, self.c.c_void_p), 0)

    def write(self, text):
        text = text.encode("utf-16-le", "replace")
        n = self.c.c_uint32()
        while text:
            end = min(len(text), 16000)
            if end < len(text) and 0xD8 <= text[end - 1] < 0xDC:    # never between the halves of an emoji
                end -= 2
            piece = text[:end].decode("utf-16-le")
            if not self.k.WriteConsoleW(self.o, piece, end // 2, self.c.byref(n), None):
                raise OSError("the console is gone")
            text = text[end:]

    def info(self):
        b = (self.c.c_int16 * 11)()             # the size, the cursor, colours, the window (left, top, right, bottom), its limit
        return list(b) if self.k.GetConsoleScreenBufferInfo(self.o, b) else None

    def size(self):
        b = self.info()
        return (max(1, b[7] - b[5] + 1), max(1, b[8] - b[6] + 1)) if b else (80, 24)

    def wake(self):
        if self.before is not None:
            self.k.SetEvent(self.event)

    def wait(self, seconds):
        both = (self.c.c_void_p * 2)(self.i, self.event)
        seconds = 1 if seconds is None else min(1, max(0, seconds))         # the old console doesn't always tell when it gets another size
        got = self.k.WaitForMultipleObjects(2, both, 0, math.ceil((min(seconds, .05) if self.keys.rest else seconds) * 1000))
        if self.gone:
            return [("bye",)]
        if got == 0:
            room, n = (self.c.c_ubyte * (20 * 256))(), self.c.c_uint32()
            if not self.k.ReadConsoleInputW(self.i, room, 256, self.c.byref(n)):
                self.gone = True
                return [("bye",)]
            data = bytes(room)
            return self.together([data[at:at + 20] for at in range(0, n.value * 20, 20)])
        if got == 0xFFFFFFFF:
            self.gone = True
            return [("bye",)]
        return self.keys.late() if got == 0x102 else []         # an answer of the terminal can come in two halves

    def together(self, records):
        """What came at once. Many letters in one moment are pasted, not typed: no key may take them for an order."""
        down = [r for r in records if r[0] != 1 or r[4] or r[10] == 0x12 and r[14:16] != b"\0\0"]          # Alt and numbers give their letter when Alt is let go
        out = []
        for n, r in enumerate(down):
            more = next((d[0] == 1 and d[14:16] == b"[\0" for d in down[n + 1:n + 4] if d[0] != 1 or d[14:16] != b"\0\0"), False)     # on some keyboards the [ comes with Alt and Ctrl
            out += self.keys.feed("\x1b") if r[0] == 1 and r[14:16] == b"\x1b\0" and more else self.record(r)
        found, out = out, []
        for typed, some in itertools.groupby(found, lambda e: e[0] == "key" and (len(e[1]) == 1 or e[1] in ("enter", "tab"))):
            some = list(some)
            many = typed and len(some) > 3 and len({e[1] for e in some}) > 2
            out += [("text", "".join({"enter": "\n", "tab": "\t"}.get(e[1], e[1]) for e in some))] if many else some
        return out

    def record(self, r):
        """One thing that happened in the console."""
        what = struct.unpack_from("<H", r)[0]
        if what == 1:
            down, times, key, _, letter, held = struct.unpack_from("<iHHHHI", r, 4)
            if not down and not (key == 0x12 and letter):           # let go. Alt and numbers give a letter at the end
                return []
            if key in self.SPECIAL and not (letter and letter not in (8, 9, 13, 27, 127, 10)):
                name = self.SPECIAL[key]
                if name == "tab" and held & 0x10:
                    name = "backtab"
                elif held & 0x10 and name in ("up", "down", "left", "right"):
                    name = "shift+" + name
                return [("key", name)] * max(1, min(times, 50))
            if not letter:
                return []
            if 0xD800 <= letter < 0xDC00:
                self.half = letter
                return []
            if 0xDC00 <= letter < 0xE000:
                letter, self.half = 0x10000 + ((self.half - 0xD800) << 10) + letter - 0xDC00 if self.half else 0xFFFD, 0
            return self.keys.feed(chr(letter) * max(1, min(times, 50)))
        if what == 2:
            x, y, buttons, _, flags = struct.unpack_from("<hhIII", r, 4)
            if b := self.info():
                x, y = x - b[5], y - b[6]
            if flags & 4:
                return [("mouse", "wheel", x, y, -1 if buttons < 0x80000000 else 1)]
            if flags & 8:
                return []
            now, before, self.held = buttons & 7, self.held, buttons & 7
            name = lambda bits: {1: 0, 2: 2, 4: 1}.get(bits & -bits, 0)
            if now & ~before:
                return [("mouse", "down", x, y, name(now & ~before))]
            if before & ~now:
                return [("mouse", "up", x, y, name(before & ~now))]
            return [("mouse", "drag", x, y, name(now))] if now and flags & 1 else []
        return []


# ------------------------------------------------------------------ pictures, with what Python brings along
class Clip:
    """The files on the clipboard of Windows: what Ctrl+C in Explorer put there, and what Ctrl+V there puts down."""
    FILES = 15                                  # CF_HDROP

    def __init__(self):
        import ctypes
        from ctypes import wintypes as t
        self.c, self.user, self.shell, self.kernel = ctypes, ctypes.WinDLL("user32", use_last_error=True), ctypes.WinDLL("shell32"), ctypes.WinDLL("kernel32")
        for f, gives, takes in ((self.user.CreateWindowExW, t.HWND, (t.DWORD, t.LPCWSTR, t.LPCWSTR, t.DWORD, *[ctypes.c_int] * 4, t.HWND, t.HMENU, t.HINSTANCE, t.LPVOID)), (self.user.DestroyWindow, t.BOOL, (t.HWND,)),
                                (self.user.OpenClipboard, t.BOOL, (t.HWND,)), (self.user.GetClipboardData, t.HANDLE, (t.UINT,)), (self.user.SetClipboardData, t.HANDLE, (t.UINT, t.HANDLE)),
                                (self.shell.DragQueryFileW, t.UINT, (t.HANDLE, t.UINT, t.LPWSTR, t.UINT)), (self.kernel.GlobalAlloc, t.HGLOBAL, (t.UINT, ctypes.c_size_t)), (self.kernel.GlobalLock, t.LPVOID, (t.HGLOBAL,)),
                                (self.kernel.GlobalUnlock, t.BOOL, (t.HGLOBAL,)), (self.kernel.GlobalFree, t.HGLOBAL, (t.HGLOBAL,))):
            f.restype, f.argtypes = gives, takes

    @contextlib.contextmanager
    def open(self):
        """It belongs to a window, so it gets one that nobody sees. Another program may just have it: then a moment later."""
        window = self.user.CreateWindowExW(0, "STATIC", None, 0, 0, 0, 0, 0, self.c.c_void_p(-3).value, None, None, None)
        try:
            for _ in range(20):
                if self.user.OpenClipboard(window):
                    break
                time.sleep(.05)
            else:
                raise Trouble("busy", "Another program is holding the clipboard. Try it again.")
            try:
                yield
            finally:
                self.user.CloseClipboard()
        finally:
            self.user.DestroyWindow(window)

    def get(self):
        with self.open():
            drop = self.user.GetClipboardData(self.FILES)
            if not drop:
                return []
            out = []
            for n in range(self.shell.DragQueryFileW(drop, 0xFFFFFFFF, None, 0)):
                room = self.c.create_unicode_buffer(self.shell.DragQueryFileW(drop, n, None, 0) + 1)
                self.shell.DragQueryFileW(drop, n, room, len(room))
                out.append(room.value)
            return out

    def put(self, paths):
        data = struct.pack("<IiiII", 20, 0, 0, 0, 1) + ("\0".join(paths) + "\0\0").encode("utf-16-le", "surrogatepass")
        with self.open():
            self.user.EmptyClipboard()
            room = self.kernel.GlobalAlloc(2, len(data))
            self.c.memmove(self.kernel.GlobalLock(room), data, len(data))
            self.kernel.GlobalUnlock(room)
            if not self.user.SetClipboardData(self.FILES, room):
                self.kernel.GlobalFree(room)
                raise Trouble("broken", "The clipboard didn't take it. Try it again.")


class Cannot(Exception):
    """This can't be drawn here. The words say why."""


class Hurry:
    """A picture must not take for ever: what is there by then is shown."""
    def __init__(self, seconds, halt=None):
        self.end, self.halt = time.monotonic() + seconds, halt

    def over(self):
        if self.halt and self.halt.is_set():
            raise Cannot("")
        return time.monotonic() > self.end


def shrink(rows, w, h, most_w, most_h):
    """From rows of (r, g, b, r, g, b ...) to a small picture of colours. Each new dot is the middle of many old ones."""
    k = min(1, most_w / w, most_h / h)
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    out = []
    for y in range(nh):
        some = rows[y * h // nh:max(y * h // nh + 1, (y + 1) * h // nh)]
        some = [r for r in some[::max(1, len(some) // 4)] if r]
        if not some:
            out.append([None] * nw)
            continue
        line = []
        for x in range(nw):
            a, b = x * w // nw, max(x * w // nw + 1, (x + 1) * w // nw)
            step = max(1, (b - a) // 4) * 3
            c = [0, 0, 0]
            for r in some:
                for i in (0, 1, 2):
                    piece = r[a * 3 + i:b * 3:step]
                    c[i] += sum(piece) / len(piece)
            line.append(int(c[0] / len(some)) << 16 | int(c[1] / len(some)) << 8 | int(c[2] / len(some)))
        out.append(line)
    return out


GROUND = (0x15, 0x10, 0x16)                     # behind what one can see through


def flat(values, alpha):
    """Colours over our ground."""
    out = bytearray(len(alpha) * 3)
    for i in (0, 1, 2):
        g = GROUND[i]
        out[i::3] = bytes([(v * a + g * (255 - a)) // 255 for v, a in zip(values[i], alpha)])
    return bytes(out)


def add(a, b, n, low, high):
    """Adds n bytes to n bytes, each for itself, in one go."""
    return ((a & low) + (b & low)) ^ ((a ^ b) & high)


def png(data, hurry):
    if data[12:16] != b"IHDR":
        raise Cannot("This picture is damaged.")
    w, h, depth, colour, _, _, laced = struct.unpack(">IIBBBBB", data[16:29])
    parts = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(colour)
    if not parts or not w or not h or depth not in (1, 2, 4, 8, 16):
        raise Cannot("This picture is damaged.")
    if w * h > 80e6:
        raise Cannot(f"This picture is too big to be drawn here ({w} x {h}).")
    at, body, table, clear = 8, [], b"", b""
    while at + 8 <= len(data):
        n, name = struct.unpack(">I4s", data[at:at + 8])
        piece = data[at + 8:at + 8 + n]
        if name == b"IDAT":
            body.append(piece)
        elif name == b"PLTE":
            table = piece
        elif name == b"tRNS":
            clear = piece
        elif name == b"IEND":
            break
        at += 12 + n
    if laced:
        w8, h8 = (w + 7) // 8, (h + 7) // 8     # the first of its seven passes is a small picture of the whole
        w, h = w8, h8
        if w * h < 400:
            raise Cannot("This kind of picture can't be drawn here.")
    bits = parts * depth
    line, step = (w * bits + 7) // 8, max(1, bits // 8)
    unpack = zlib.decompressobj()
    raw = bytearray()
    for piece in body:                          # never more than the picture can hold
        with contextlib.suppress(zlib.error):
            raw += unpack.decompress(piece, (line + 1) * h - len(raw) + 1)
        if len(raw) >= (line + 1) * h or hurry.over():
            break
    low, high = int.from_bytes(b"\x7f" * line, "little"), int.from_bytes(b"\x80" * line, "little")
    whole = (1 << 8 * line) - 1
    before, rows = 0, []
    palette = [(tuple(table[i * 3:i * 3 + 3]) or (0, 0, 0)) for i in range(256)] if colour == 3 else []
    palette = [p if len(p) == 3 else (0, 0, 0) for p in palette]
    see = clear + b"\xff" * 256
    if palette and clear:
        palette = [tuple((p[i] * see[n] + GROUND[i] * (255 - see[n])) // 255 for i in (0, 1, 2)) for n, p in enumerate(palette)]
    looks = [bytes(p[i] for p in palette) for i in (0, 1, 2)] if palette else None
    skip = max(1, h // 400)                     # only every so many rows is looked at closely, but all have to be unpacked
    for y in range(h):
        start = y * (line + 1)
        if start + line + 1 > len(raw) or not y % 32 and hurry.over():
            break
        how, now = raw[start], raw[start + 1:start + 1 + line]
        if how == 0:
            value = int.from_bytes(now, "little")
        elif how == 1:                          # each dot from the one before it: sums that double their reach
            value, reach = int.from_bytes(now, "little"), step
            while reach < line:
                value = add(value, value << 8 * reach & whole, line, low, high); reach *= 2
        elif how == 2:
            value = add(int.from_bytes(now, "little"), before, line, low, high)
        elif how in (3, 4):
            up = before.to_bytes(line, "little")
            if how == 3:
                for i in range(min(step, line)):
                    now[i] = now[i] + (up[i] >> 1) & 255
                for i in range(step, line):
                    now[i] = now[i] + (now[i - step] + up[i] >> 1) & 255
            else:
                for k in range(step):
                    a = c = 0
                    for i in range(k, line, step):
                        b = up[i]
                        p = b - c; q = a - c
                        x, z = abs(p), abs(q)
                        o = abs(p + q)
                        now[i] = a = now[i] + (a if x <= z and x <= o else b if z <= o else c) & 255
                        c = b
            value = int.from_bytes(now, "little")
        else:
            break
        before = value
        if y % skip:
            rows.append(None)
            continue
        now = value.to_bytes(line, "little")
        if depth == 16:
            now = now[::2]
        elif depth < 8:
            each, mask, much = 8 // depth, (1 << depth) - 1, 1 if colour == 3 else 255 // ((1 << depth) - 1)
            now = bytes([(b >> 8 - depth * (i + 1) & mask) * much for b in now for i in range(each)][:w])
        if colour == 2:
            rows.append(bytes(now))
        elif colour == 6:
            rows.append(flat([now[i::4] for i in (0, 1, 2)], now[3::4]) if now[3::4].strip(b"\xff") else three(now[0::4], now[1::4], now[2::4]))
        elif colour == 0:
            rows.append(three(now, now, now))
        elif colour == 4:
            rows.append(flat([now[0::2]] * 3, now[1::2]))
        else:
            rows.append(three(*(now.translate(t) for t in looks)))
    if not rows:
        raise Cannot("This picture is damaged.")
    return rows + [None] * (h - len(rows)), w, h


def three(r, g, b):
    out = bytearray(len(r) * 3)
    out[0::3], out[1::3], out[2::3] = r, g, b
    return bytes(out)


def bmp(data, hurry):
    start, size, w, h, _, bits, packed = struct.unpack("<I I i i H H I", data[10:34])
    if size < 40 or bits not in (1, 4, 8, 24, 32) or packed not in (0, 3) or not 0 < w < 30000 or not 0 < abs(h) < 30000:
        raise Cannot("This kind of picture can't be drawn here.")
    line = (w * bits + 31) // 32 * 4
    table = data[14 + size:start]
    looks = [bytes((table[n * 4 + i] if n * 4 + i < len(table) else 0) for n in range(256)) for i in (2, 1, 0)]
    rows = []
    for y in range(abs(h)):
        now = data[start + y * line:start + (y + 1) * line]
        if len(now) < line or hurry.over():
            break
        if bits >= 24:
            n = bits // 8
            rows.append(three(now[2::n][:w], now[1::n][:w], now[0::n][:w]))
        else:
            if bits < 8:
                now = bytes(b >> 8 - bits * (i + 1) & (1 << bits) - 1 for b in now for i in range(8 // bits))
            rows.append(three(*(now[:w].translate(t) for t in looks)))
    rows += [None] * (abs(h) - len(rows))
    return rows[::-1] if h > 0 else rows, w, abs(h)


def gif(data, hurry):
    """The first picture of it."""
    whole_w, whole_h, flags = struct.unpack("<HHB", data[6:11])
    at = 13
    table = data[at:at + 3 * (2 << (flags & 7))] if flags & 128 else b""
    at += len(table)
    clear = None
    while at < len(data) and data[at] == 0x21:  # notes before it
        if data[at + 1] == 0xF9 and data[at + 3] & 1:
            clear = data[at + 6]
        at += 2
        while at < len(data) and data[at]:
            at += data[at] + 1
        at += 1
    if data[at:at + 1] != b"," or not whole_w or not whole_h:
        raise Cannot("This picture is damaged.")
    x, y, w, h, flags = struct.unpack("<HHHHB", data[at + 1:at + 10])
    at += 10
    if flags & 128:
        table = data[at:at + 3 * (2 << (flags & 7))]; at += len(table)
    first, at, body = data[at], at + 1, bytearray()
    while at < len(data) and data[at]:
        body += data[at + 1:at + 1 + data[at]]; at += data[at] + 1
    if not 1 < first < 12 or whole_w * whole_h > 60e6:
        raise Cannot("This picture is damaged.")
    stop, out = 1 << first, bytearray()
    book, size, buffer, have, last = [bytes([i & 255]) for i in range(stop)] + [b"", b""], first + 1, 0, 0, None
    for n, b in enumerate(body):
        buffer |= b << have; have += 8
        while have >= size:
            code = buffer & (1 << size) - 1
            buffer >>= size; have -= size
            if code == stop:
                del book[stop + 2:]
                size, last = first + 1, None
                continue
            if code == stop + 1 or code > len(book) or code == len(book) and last is None:
                have = 0
                break
            now = book[code] if code < len(book) else last + last[:1]
            out += now
            if last is not None and len(book) < 4096:
                book.append(last + now[:1])
                if len(book) == 1 << size and size < 12:
                    size += 1
            last = now
        if len(out) >= w * h or not n % 4096 and hurry.over():
            break
    looks = [bytes((table[n * 3 + i] if n * 3 + i < len(table) and n != clear else GROUND[i]) for n in range(256)) for i in (0, 1, 2)]
    order = [*range(0, h, 8), *range(4, h, 8), *range(2, h, 4), *range(1, h, 2)] if flags & 64 else range(h)
    empty, rows = bytes(GROUND) * whole_w, [None] * whole_h
    for n, to in enumerate(order):
        now = bytes(out[n * w:(n + 1) * w])
        if len(now) == w and y + to < whole_h:
            now = three(*(now.translate(t) for t in looks))
            rows[y + to] = (empty[:x * 3] + now + empty[(x + w) * 3:])[:whole_w * 3]
    return [r or empty for r in rows], whole_w, whole_h


ZIGZAG = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38,
          31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63]


def photo(data):
    """What stands at the beginning of a JPEG: (which way up, the small picture inside it)."""
    at = 2
    while at + 4 <= len(data) and data[at] == 0xFF and data[at + 1] not in (0xDA, 0xD9):
        n = struct.unpack(">H", data[at + 2:at + 4])[0]
        if data[at + 1] == 0xE1 and data[at + 4:at + 10] == b"Exif\0\0":
            tiff = data[at + 10:at + 2 + n]
            with contextlib.suppress(struct.error, IndexError):
                e = "<" if tiff[:2] == b"II" else ">"
                def notes(start):
                    many = struct.unpack_from(e + "H", tiff, start)[0]
                    found = {}
                    for i in range(min(many, 200)):
                        tag, form, _, value = struct.unpack_from(e + "HHII", tiff, start + 2 + 12 * i)
                        found[tag] = struct.unpack_from(e + "H", tiff, start + 10 + 12 * i)[0] if form == 3 else value
                    return found, struct.unpack_from(e + "I", tiff, start + 2 + 12 * many)[0]
                first, second = notes(struct.unpack_from(e + "I", tiff, 4)[0])
                turn, small = first.get(0x112, 1), b""
                if second:
                    more = notes(second)[0]
                    small = tiff[more.get(0x201, 0):][:more.get(0x202, 0)]
                return turn if 1 <= turn <= 8 else 1, small if small[:2] == b"\xff\xd8" else b""
        at += 2 + n
    return 1, b""


def turned(rows, turn):
    """The right way up. rows are colours."""
    if turn in (2, 4):
        rows = [r[::-1] for r in rows]
    if turn in (3, 4):
        rows = [r[::-1] for r in rows[::-1]]
    if turn in (5, 6, 7, 8):
        rows = [list(r) for r in zip(*rows)]    # over the corner
        if turn in (6, 7):
            rows = [r[::-1] for r in rows]
        if turn in (8, 7):
            rows = rows[::-1]
    return rows


def jpeg(data, hurry, want=160):
    """Photos. Only as fine as it is needed: of every 8 x 8 dots 1, 2, 4 or 8 are worked out."""
    at, tables, quants, parts, every, size = 2, {}, {}, [], 0, None
    late = False
    while at + 4 <= len(data):
        if data[at] != 0xFF:
            at += 1
            continue
        mark = data[at + 1]
        if mark in (0xFF, 0) or 0xD0 <= mark <= 0xD8 or mark == 1:
            at += 1 if mark == 0xFF else 2
            continue
        n = struct.unpack(">H", data[at + 2:at + 4])[0]
        body = data[at + 4:at + 2 + n]
        at += 2 + n
        if mark == 0xDB:
            while body:
                fine = body[0] >> 4
                quants[body[0] & 15] = struct.unpack(">64H", body[1:129]) if fine else body[1:65]
                body = body[129 if fine else 65:]
        elif mark == 0xC4:
            while len(body) > 17:
                lengths, values = body[1:17], body[17:17 + sum(body[1:17])]
                table, code, i = [0] * 65536, 0, 0
                for bits, many in enumerate(lengths, 1):
                    for _ in range(many):
                        start = code << 16 - bits
                        table[start:start + (1 << 16 - bits)] = [bits << 8 | values[i]] * (1 << 16 - bits)
                        code += 1; i += 1
                    code <<= 1
                tables[body[0]] = table[:65536]
                body = body[17 + len(values):]
        elif mark in (0xC0, 0xC1, 0xC2):
            fine, h, w, many = struct.unpack(">BHHB", body[:6])
            if fine != 8 or not w or not h or many not in (1, 3, 4):
                raise Cannot("This kind of picture can't be drawn here.")
            size, late = (w, h), mark == 0xC2
            parts = [{"id": body[6 + 3 * i], "x": body[7 + 3 * i] >> 4, "y": body[7 + 3 * i] & 15, "q": body[8 + 3 * i]} for i in range(many)]
            if any(not 1 <= p["x"] <= 4 or not 1 <= p["y"] <= 4 for p in parts):
                raise Cannot("This picture is damaged.")
        elif 0xC3 <= mark <= 0xCF:
            raise Cannot("This kind of picture can't be drawn here.")
        elif mark == 0xDD:
            every = struct.unpack(">H", body[:2])[0]
        elif mark == 0xDA:
            break
        elif mark == 0xD9:
            raise Cannot("This picture is damaged.")
    else:
        raise Cannot("This picture is damaged.")
    if not size:
        raise Cannot("This picture is damaged.")
    w, h = size
    use = {body[1 + 2 * i]: body[2 + 2 * i] for i in range(body[0])}
    shift = body[3 + 2 * body[0]] & 15 if late else 0
    if len(use) < len(parts) and not (late and parts[0]["id"] in use):
        raise Cannot("This kind of picture can't be drawn here.")
    scan = [p for p in parts if p["id"] in use]
    most_x, most_y = max(p["x"] for p in parts), max(p["y"] for p in parts)
    if len(scan) == 1:                          # one colour alone comes block by block
        scan[0]["x"] = scan[0]["y"] = most_x = most_y = 1
    n = 1 if late else next(n for n in (1, 2, 4, 8) if n == 8 or max(w, h) * n // 8 >= want)
    wave = [[(.5 if u else math.sqrt(.125)) * math.cos((2 * x + 1) * u * math.pi / (2 * n)) for u in range(n)] for x in range(n)]
    across, down = -(-w // (8 * most_x)), -(-h // (8 * most_y))
    if across * down > 2e6:
        raise Cannot(f"This picture is too big to be drawn here ({w} x {h}).")
    for p in scan:
        q = quants.get(p["q"]) or [1] * 64
        p["dc"], p["ac"] = tables.get(use[p["id"]] >> 4), tables.get(16 | use[p["id"]] & 15)
        if p["dc"] is None or p["ac"] is None and not late:
            raise Cannot("This picture is damaged.")
        p["wide"] = across * p["x"] * n
        p["dots"] = [bytearray(b"\x80" * p["wide"]) for _ in range(down * p["y"] * n)]
        p["quant"] = q
        p["take"] = {k: (z // 8, z % 8, q[k]) for k, z in enumerate(ZIGZAG) if k and z // 8 < n and z % 8 < n}
    end = data.find(b"\xff\xd9", at)
    body = re.split(rb"\xff[\xd0-\xd7]", re.split(rb"\xff[\x01-\xcf\xd8-\xfe]", data[at:end if end > 0 else len(data)], maxsplit=1)[0])
    here, reached = 0, 0
    each = every or across * down
    for piece in body:
        if here >= across * down or hurry.over():
            break
        piece = piece.replace(b"\xff\0", b"\xff") + b"\0" * 16
        buffer = have = next_ = 0
        for p in scan:
            p["last"] = 0
        try:
            for mcu in range(here, min(here + each, across * down)):
                if not mcu % 512 and hurry.over():
                    raise EOFError
                my, mx = divmod(mcu, across)
                for p in scan:
                    dc, ac, take = p["dc"], p["ac"], p["take"]
                    for v in range(p["y"]):
                        for u in range(p["x"]):
                            if have < 32:
                                if next_ >= len(piece):
                                    raise EOFError
                                new = piece[next_:next_ + 24]; next_ += 24
                                buffer = (buffer & (1 << have) - 1) << 8 * len(new) | int.from_bytes(new, "big"); have += 8 * len(new)
                            e = dc[buffer >> have - 16 & 65535]
                            have -= e >> 8; bits = e & 15
                            if bits:
                                have -= bits; value = buffer >> have & (1 << bits) - 1
                                p["last"] += value if value >> bits - 1 else value - (1 << bits) + 1
                            some = None
                            if not late:
                                k = 1
                                while k < 64:
                                    if have < 32:
                                        if next_ >= len(piece):
                                            raise EOFError
                                        new = piece[next_:next_ + 24]; next_ += 24
                                        buffer = (buffer & (1 << have) - 1) << 8 * len(new) | int.from_bytes(new, "big"); have += 8 * len(new)
                                    e = ac[buffer >> have - 16 & 65535]
                                    have -= e >> 8
                                    bits = e & 15
                                    if not bits:
                                        if e & 240 != 240:
                                            break
                                        k += 16
                                        continue
                                    k += e >> 4 & 15
                                    have -= bits
                                    if k in take:
                                        value = buffer >> have & (1 << bits) - 1
                                        y_, x_, q = take[k]
                                        some = some or []
                                        some.append((y_, x_, (value if value >> bits - 1 else value - (1 << bits) + 1) * q))
                                    k += 1
                            first = (p["last"] << shift) * p["quant"][0] / 8 + 128
                            ox, oy = (mx * p["x"] + u) * n, (my * p["y"] + v) * n
                            if n == 1:
                                p["dots"][oy][ox] = 0 if first < 0 else 255 if first > 255 else int(first)
                            elif not some:
                                value = bytes([0 if first < 0 else 255 if first > 255 else int(first)]) * n
                                for r in p["dots"][oy:oy + n]:
                                    r[ox:ox + n] = value
                            else:
                                grid = [[0.] * n for _ in range(n)]
                                for y_, x_, value in some:
                                    for x, one in enumerate(grid[y_]):
                                        grid[y_][x] = one + value * wave[x][x_]
                                for y in range(n):
                                    line = wave[y]
                                    p["dots"][oy + y][ox:ox + n] = bytes([0 if s < 0 else 255 if s > 255 else int(s) for s in (
                                        first + sum(line[a] * grid[a][x] for a in range(n)) for x in range(n))])
                reached = mcu + 1
        except (EOFError, IndexError, ValueError):
            pass
        here += each
    if not reached:
        raise Cannot("This picture is damaged.")
    out_w, out_h = max(1, w * n // 8), max(1, h * n // 8)
    rows = []
    for y in range(min(out_h, (reached + across - 1) // across * most_y * n)):
        flat_ = []
        for p in scan[:3]:
            r = p["dots"][y * p["y"] // most_y]
            k = most_x // p["x"]
            if k > 1:
                r2 = bytearray(len(r) * k)
                for i in range(k):
                    r2[i::k] = r
                r = r2
            flat_.append(r[:out_w])
        if len(flat_) < 3 or len(parts) == 4:
            rows.append(three(flat_[0], flat_[0], flat_[0]))
            continue
        out = bytearray(out_w * 3)
        lum, cb, cr = flat_
        out[0::3] = bytes([0 if v < 0 else 255 if v > 255 else int(v) for v in (a + 1.402 * (c - 128) for a, c in zip(lum, cr))])
        out[1::3] = bytes([0 if v < 0 else 255 if v > 255 else int(v) for v in (a - .344 * (b - 128) - .714 * (c - 128) for a, b, c in zip(lum, cb, cr))])
        out[2::3] = bytes([0 if v < 0 else 255 if v > 255 else int(v) for v in (a + 1.772 * (b - 128) for a, b in zip(lum, cb))])
        rows.append(bytes(out))
    return rows + [None] * (out_h - len(rows)), out_w, out_h


def draw(data, most_w, most_h, seconds=8, halt=None, most=8):
    """A picture as rows of colours, not bigger than that. Raises Cannot."""
    hurry = Hurry(seconds, halt)
    try:
        if data[:8] == b"\x89PNG\r\n\x1a\n":
            rows, w, h = png(data, hurry)
        elif data[:2] == b"\xff\xd8":
            turn, small = photo(data)
            want = max(most_w, most_h)
            if small and want <= 170 and len(data) > 300000:
                with contextlib.suppress(Cannot, struct.error, IndexError, StopIteration):
                    rows, w, h = jpeg(small, hurry, want)
                    return turned(shrink(rows, w, h, *((most_h, most_w) if turn > 4 else (most_w, most_h))), turn)
            rows, w, h = jpeg(data, hurry, want)
            return turned(shrink(rows, w, h, *((most_h, most_w) if turn > 4 else (most_w, most_h))), turn)
        elif data[:6] in (b"GIF87a", b"GIF89a"):
            rows, w, h = gif(data, hurry)
        elif data[:2] == b"BM":
            rows, w, h = bmp(data, hurry)
        else:
            raise Cannot("This kind of picture can't be drawn in a terminal.")
        small, k = shrink(rows, w, h, most_w, most_h), min(most, most_w // w, most_h // h)
        return [[c for c in row for _ in range(k)] for row in small for _ in range(k)] if k > 1 else small         # a tiny one in big blocks
    except (struct.error, IndexError, ValueError, KeyError, zlib.error, StopIteration, MemoryError, OverflowError):
        raise Cannot("This picture is damaged.") from None


# ------------------------------------------------------------------ the bat, the marks of the devices, the letters
CHORD = (6.2, 6.4, 6.0, 5.6, 5.6, 4.9, 4.2, 3.9, 2.7)       # his wing from the body to the tip, as in src/bat.cpp
NOTCH = (.2, -.5, .2, 1.1, -.35, .1, 1.05, -.25, .6)
BODY, WING, ARM, EAR, EYE, THROAT, TOOTH = 0x211E28, 0x211E28, 0x706784, 0x862036, 0xFF2F49, 0xB81A33, 0xFFFFFF    # as in the cave: black, and a thin pale line where a wing ends
TINY = ("a...b.....b...a|aa..bi...ib..aa|asa.bbbbbbb.asa|ssaabebbbebaass|.sssbbbbbbbsss.|..ssbbmmmbbss..|...s.bbbbb.s...|.....b...b.....",
        "....b.....b....|....bi...ib....|aa..bbbbbbb..aa|ssaabebbbebaass|sssabbbbbbbasss|.s.sbbmmmbbs.s.|.....bbbbb.....|.....b...b.....",
        "....b.....b....|....bi...ib....|....bbbbbbb....|..aabebbbebaa..|.assbbbbbbbssa.|asssbbmmmbbsssa|s.s..bbbbb..s.s|s....b...b....s")
HANGS = "...b...b...|...b...b...|..abbnbba..|.abbbnbbba.|.abbbnbbba.|..bbbnbbb..|..bbbbbbb..|..beebeeb..|..bibbbib..|..b.....b.."      # asleep, head down: wings closed, eyes shut. Fangs would look like eyes, so small
LETTER = "ppppppppppp|pdpppppppdp|ppdpppppdpp|pppdlwwdppp|ppppwwwpppp|ppppppppppp"            # an old envelope, closed with wax
BUNDLE = "ddpppppkpppppdd|dpppppkkkpppppd|ppppppplppppppp|kkkkkkwwwkkkkkk|ppppppwwwpppppp|pppppppkppppppp"      # several, tied with string
TINT = {"a": ARM, "s": WING, "b": BODY, "i": EAR, "e": EYE, "t": THROAT, "f": TOOTH, "#": BONE, "+": BLOOD, "p": PAPER, "d": FOLD, "k": STRING, "n": BLACK}


def pixels(rows, **other):
    return [[{**TINT, **other}.get(c) for c in row] for row in (rows.split("|") if isinstance(rows, str) else rows)]


def bat(phase, mouth=0., shut=False):
    """Naberius' standard bat, block by block as the real one: 28 wide, 15 high. phase: where his wings are."""
    out = [[None] * 28 for _ in range(15)]

    def block(x, y, w, h, c):
        x0, y0, x1, y1 = math.floor(x + 9.5), math.floor(y + .5), math.floor(x + w + 9.5), math.floor(y + h + .5)
        for row in out[max(0, y0):max(0, y1)]:
            for n in range(max(0, x0), min(28, x1)):
                row[n] = c
    tuck, x, y = max(0, math.cos(phase)) * .26, 0., 0.
    for i in range(9):
        s = (i + .5) / 9
        open_ = .16 * (1 - s * .9) + .78 * math.sin(phase - 1.15 * s) * (1 - .25 * s)
        w = (1 - tuck * (.5 + s)) * max(.35, math.cos(open_))
        y -= math.sin(open_)
        deep = max(1.4, CHORD[i] + NOTCH[i] - .55 * math.cos(phase - .8 - 1.2 * s) * s)
        for at in (9.6 + x, .4 - x - w):
            block(at, 5.4 + y, w, deep, WING); block(at, 5.4 + y, w, 1.15, ARM)
        x += w
    for x in (1, 3, 6, 8):
        block(x, 11, 1, 1, BODY)
    for x, y, w, h, c in ((0, 0, 2, 5, BODY), (2, 1, 1, 4, BODY), (3, 2, 1, 3, BODY), (1, 1, 1, 3, EAR), (2, 2, 1, 2, EAR)):
        block(x, y, w, h, c); block(10 - x - w, y, w, h, c)
    block(0, 5, 10, 6, BODY); block(1, 4, 8, 1, BODY)
    for x in (2, 7):
        block(x, 7 if shut else 6, 1, 1 if shut else 2, WINE if shut else EYE)
    if mouth > .2:
        block(3, 9, 4, 1, THROAT); block(3, 9, 1, 1, TOOTH); block(6, 9, 1, 1, TOOTH)
        if mouth > .6:
            block(4, 10, 2, 1, THROAT)
    return out


def tiny(beat, mouth=False, tint=None):
    """The same one, 15 wide and 8 high."""
    rows = TINY[(0, 1, 2, 1)[beat % 4]].replace("mmm", "ftf" if mouth else "bbb")
    return pixels(rows, **(tint or {}))


def flame(t, fire, w=7, h=8):
    """A fire, w wide and h high. t: seconds."""
    out = [[None] * w for _ in range(h)]
    for x in range(w):
        off = abs(x - (w - 1) / 2) / (w / 2)
        tall = h * (1 - off ** 1.7) * (.72 + .2 * math.sin(t * 11 + x * 1.9) + .14 * math.sin(t * 17.3 + x * 4.1))
        for y in range(h):
            if (up := h - 1 - y) < tall:
                k = 1 - up / max(1, tall) - off * .45
                out[y][x] = fire[4 if k > .78 else 3 if k > .5 else 2 if k > .2 else 1]
    return out


CHAR = 0x1C0E0A                                    # paper that has just gone black


def burnt(rows, part, fire, t):
    """A letter that the fire has eaten so far: a black edge that goes on burning, and nothing where it has been."""
    w, h = len(rows[0]), len(rows)
    out = []
    for y, row in enumerate(rows):
        line = []
        for x, c in enumerate(row):
            rank = x / w * .3 + (h - 1 - y) / h * .7 + .05 * (math.sin(x * 2.1 + y) + 1)           # from below, a little askew
            far = rank - (part * 1.3 - .2)
            line.append(c if c is None or far > .2 else mix(c, fire[0], .45) if far > .13 else CHAR if far > .02 else fire[3 if math.sin(t * 11 + x * 1.9) > .2 else 2] if far > -.12 and part < 1 else None)
        out.append(line)
    return out


def candle(t, fire=None, high=False):
    """A red wax candle, 5 wide and 11 high. fire: the colours it burns in, nothing: it is out."""
    out = [[None] * 5 for _ in range(4)] + pixels("..k..|.aba.|.abb.|.abb.|cabb.|cabbc|ccbbc", a=0xD1364E, b=0x8E1A2E, c=0x5F1020, k=0x2A1A1A)
    if fire:
        tall = 5 if high else 4
        for y, row in enumerate(flame(t, fire, 5 if high else 3, tall)):
            for x, c in enumerate(row):
                if c is not None and (high or y != tall - 1 or x == 1):
                    out[5 - tall + y][x + (0 if high else 1)] = c
    return out


def power(head, d):
    """How its battery is, in one word, for whoever draws it: "charging" (current goes in), "resting" (it doesn't: off the cord, full, or held at its limit), "unknown" (it's away, or its Legion is older and doesn't say). "": the PC has none."""
    return "" if head == "box" else {True: "charging", False: "resting"}.get((d or {}).get("charging"), "unknown")


def wax(t, part, fire=None):
    """A thick candle on a ledge, 13 wide and 16 high: it burns while a device is on, and it is as high as its battery."""
    out = [[None] * 13 for _ in range(16)]
    high = 3 + round(max(0., min(1., part)) * 6)
    top = 15 - high
    for y in range(top, 15):
        for x, c in zip(range(3, 10), (0x8E1A2E, 0xC22A42, 0xB2243A, 0x9A1E32, 0x7C1828, 0x5F1020, 0x480C18)):
            out[y][x] = c if fire else mix(BLACK, c, .4)
    for x, n in ((3, 4), (5, 2), (8, 5)):                                       # what has run down it
        for y in range(top, min(15, top + n)):
            out[y][x] = (0xE0485E if y == min(14, top + n - 1) else 0xD1364E) if fire else mix(BLACK, 0xB2243A, .45)
    for x in range(1, 12):
        out[15][x] = (0x7C1828 if 2 < x < 10 else 0x480C18) if fire else mix(BLACK, 0x5F1020, .5)
    out[top - 1][6] = 0x3A2622
    if fire:
        for y, row in enumerate(flame(t, fire, 5, 5)):
            for x, c in enumerate(row):
                if c is not None and (y < 4 or x == 2):
                    out[top - 5 + y][4 + x] = c
    return out


def echo(t, size=3, colour=COLD, ground=BLACK):
    """Three curved bars like the sign for Wi-Fi, leaving to the upper right at a slant, one after the other. t from 0 to 1. Its corner is his mouth, at the bottom left."""
    far = 3 * size + 1
    out = [[None] * far for _ in range(far)]
    for n in range(3):
        k = t * 1.6 - n * .25                   # when this bar is on its way
        if not 0 < k < 1:
            continue
        r = (n + 1) * size
        for step in range(8, 83):
            a = math.radians(step)
            x, y = round(math.cos(a) * r), far - 1 - round(math.sin(a) * r)
            out[y][x] = mix(ground, colour, .3 + .7 * math.sin(k * math.pi))
    return out


MARKS = {                                       # drawn after the book of 1904: Naberius' seal, the brass vessel, and for the Thor the seal of Furfur, who raises thunder and lightning
    "go": ("....##.....#..##.|.##.##.....#.#..#|#..#..###..##.##.|.##....#...#.....|.+#############..|#......#...#..#..|+############..#.|.......#...##..#.|################.|#......#...##..#.|+############..#.|"
           ".......#...#..#..|.+#############..|#......#...#.....|......##...##.##.|......##....##..#", ".#..#...#|#####..#.|..#.#.#..|########.|..#.#.#.#|########.|..#.#..#.|.##..##.#"),
    "box": (".##...#####...##.|#..#.#+++++#.#..#|.#.##.......##.#.|...#.........#...|.##...........##.|#.#...........#.#|.##+.........+##.|..#.++.....++.#..|..##..+++++..##..|..#.##.....##.#..|...#..#####..#...|"
            "....#.......#....|.....#######.....|....#..#.#..#....|...#..#.#.#..#...|..#############..", ".#.....#.|#.#####.#|.#.....#.|.#+...+#.|.#.+++.#.|..#...#..|...###...|.#######."),
    "thor": (".##.##.....##.##.|#..#..#...#..#..#|.#.#.#.....#.#.#.|...#.........#...|...#.#.#.#.#.#...|...#.#.#.#.#.#...|...###########...|...#.#.#.#.#.#...|...#.#.#.#.#.#...|...#...#.#...#...|"
             ".#.#...#.#...#.#.|#..#.#######.#..#|.##...#...#...##.|......#...#......|.......#.#.......|........#........", "#.#...#.#|.#.....#.|.#.#.#.#.|.#######.|.#.#.#.#.|#.#####.#|...#.#...|....#....")}
_MARKS, _DRAWN = {}, {}


def lines_of(head):
    """The mark as lines, if they lie beside this file: big windows get them finely drawn."""
    if not _MARKS:
        _MARKS[""] = None
        for at in (os.path.join(HERE, "marks.js"), os.path.join(HERE, "app", "ui", "marks.js")):
            with contextlib.suppress(OSError, ValueError):
                import json
                with open(at, encoding="utf-8") as f:
                    text = f.read()
                _MARKS.update(json.loads(text[text.index("{"):text.rindex("}") + 1]))
                break
    return _MARKS.get(head)


def engrave(head, size, upto=1.):
    """A mark, size x size dots, drawn as by a pen as far as upto. Gives how much ink is on every dot, 0 to 1, and of which kind."""
    key = head, size
    if key not in _DRAWN:
        fine, what = 3, lines_of(head)
        small = what.get("small") if size < 130 else None                       # the traced lines would run shut at this size: fewer of them, and only the outer ring
        rows = MARKS[head][0].split("|") if small and size < 37 else []         # and here even those: the hand-set one stands in the ring
        grid, all_ = {}, [] if rows else [(s, 0) for s in small or what["strokes"]] + ([(s, 1) for s in what.get("name") or []] if size >= 44 else [])
        for r in (what.get("rings") or []) if size >= (24 if small else 30) else []:
            if small and r < .9:
                continue
            n = max(40, size * 4)
            all_.append(([[r * math.sin(2 * math.pi * i / n), -r * math.cos(2 * math.pi * i / n), .02] for i in range(n + 1)], 1))
        total = max(1, sum(len(s) for s, _ in all_))
        half, least, done = size * fine / 2, 1.1 * fine / 2, 0
        for stroke, ink in all_:
            before = None
            for n, (x, y, w) in enumerate(stroke):
                done += 1
                r = max(least * (.8 if ink else 1), w * half / 2)
                px, py = half + x * half * .97, half + y * half * .97
                if small and not ink:                                           # what is upright or level lies on whole dots, or it would be two grey ones
                    px, py = (fine * (math.floor(v / fine) + .5) if any(p[i] == stroke[n][i] for p in stroke[max(0, n - 1):n] + stroke[n + 1:n + 2]) else v for i, v in enumerate((px, py)))
                steps = 1 if before is None else max(1, int(math.hypot(px - before[0], py - before[1]) / max(1, r * .7)))
                for k in range(1, steps + 1):
                    cx, cy = (px, py) if before is None else (before[0] + (px - before[0]) * k / steps, before[1] + (py - before[1]) * k / steps)
                    for gy in range(int(cy - r), int(cy + r) + 1):
                        for gx in range(int(cx - r), int(cx + r) + 1):
                            if (gx + .5 - cx) ** 2 + (gy + .5 - cy) ** 2 <= r * r and 0 <= gx < size * fine and 0 <= gy < size * fine and (gx, gy) not in grid:
                                grid[gx, gy] = done / total, ink
                before = px, py
        if len(_DRAWN) > 24:
            _DRAWN.clear()
        dots = collections.defaultdict(list)
        for (gx, gy), v in grid.items():
            dots[gx // fine, gy // fine].append(v)
        drawn = _DRAWN[key] = {at: (min(1, len(v) / fine ** 2 * 1.35), min(v)[0], min(v)[1]) for at, v in dots.items()}
        if small and size < 45:                                                 # soft edges would fill his curls: a dot is there or it isn't
            for at in [at for at, (_, _, ink) in drawn.items() if not ink]:
                much, turn, ink = drawn.pop(at)
                if much > .6:
                    drawn[at] = 1, turn, ink
        for y, row in enumerate(rows):
            for x, c in enumerate(row):
                if c != ".":
                    drawn[(size - len(row)) // 2 + x, (size - len(rows)) // 2 + y] = 1, (math.atan2(x - 8, 8 - y) / math.pi + 1) / 2, 0
    return {at: (much, ink) for at, (much, turn, ink) in _DRAWN[key].items() if turn <= upto}


def mark(head, size, ink=BONE, second=BLOOD, ground=BLACK, upto=1.):
    """The mark of a device as dots. Small ones are set by hand, big ones drawn from their lines."""
    if size >= 24 and lines_of(head):
        out = [[None] * size for _ in range(size)]
        for (x, y), (much, kind_) in engrave(head, size, upto).items():
            out[y][x] = mix(ground, second if kind_ else ink, much)
        return out
    rows = pixels(MARKS[head][0 if size >= 16 else 1], **{"#": ink, "+": second})
    if upto < 1:
        middle = len(rows) / 2
        rows = [[c if (math.atan2(x - len(row) / 2, middle - y) / math.pi + 1) / 2 <= upto else None for x, c in enumerate(row)] for y, row in enumerate(rows)]
    return rows


LETTERS = {"L": "#....|#....|#....|#....|#####", "E": "#####|#....|####.|#....|#####", "G": ".####|#....|#..##|#...#|.####", "I": "###|.#.|.#.|.#.|###", "O": ".###.|#...#|#...#|#...#|.###.", "N": "#...#|##..#|#.#.#|#..##|#...#"}


def title(ink=BLOOD, low=WINE):
    """LEGION, 34 wide and 6 high, darker towards the bottom."""
    rows = ["" for _ in range(5)]
    for c in "LEGION":
        for n, r in enumerate(LETTERS[c].split("|")):
            rows[n] += r + "."
    return [[mix(ink, low, y / 5) if c == "#" else None for c in row[:-1]] for y, row in enumerate(rows)] + [[None] * (len(rows[0]) - 1)]


# ------------------------------------------------------------------ his cave
RATE = 24                                       # drawn moments in a second, as in the app
LEVELS = 16                                     # how finely the letter burns as far as the copy is
LIVE = "\x02"                                   # a cell that belongs to the cave: it is told what to show by the cave itself
Film = collections.namedtuple("Film", "half like family long round first ticks free page then skip ways branch")
Half = collections.namedtuple("Half", "runs news on long new")
_SIGNS, _TIMES, _SPREAD = {}, {}, {}
_EMPTY = re.compile(r"\$?#\d+[!\d?]+(?![^$])")          # a colour without a dot in this line


def times_(sign, n):
    if (sign, n) not in _TIMES:
        _TIMES[sign, n] = sign * n if n < 4 else f"!{n}{sign}"
    return _TIMES[sign, n]


def spread(line, k, rows=6):
    """A line of six rows of points, each row k dots high, for a terminal that only knows dots as high as wide: k lines, or fewer if not all six rows are there."""
    if k not in _SPREAD:
        _SPREAD[k] = [{63 + bits: 63 + sum(1 << i for i in range(6) if bits >> (6 * n + i) // k & 1) for bits in range(64)} for n in range(k)]
    return "-".join([_EMPTY.sub("", line.translate(table)).removeprefix("$") for table in _SPREAD[k][:-(-rows * k // 6)]])


def big_dots(lines, k, tall, said):
    """Rows of points as Sixel, each point k dots wide. tall: how many dots high the terminal makes each row by itself, so that six of them go in one line instead of two."""
    out = [f'\x1bP0;1;0q"{tall};1;{len(lines[0]) * k};{len(lines)}', *[said[c] for c in set().union(*lines)]]
    for top in range(0, len(lines), 6):
        runs, begin, at, before = {}, 0, 0, None
        for column in itertools.chain(zip(*lines[top:top + 6]), (None,)):
            if column == before:
                at += 1
                continue
            if before is not None:
                signs = _SIGNS.get(before)
                if signs is None:
                    signs = _SIGNS[before] = [(c, chr(63 + sum(1 << n for n, d in enumerate(before) if d == c))) for c in set(before)]
                n = at - begin
                for c, sign in signs:
                    run = runs.get(c)
                    if run is None:
                        runs[c] = [at, sign, n * k, times_("?", begin * k) if begin else ""]             # how far it is written, its last sign, how often, what is written
                    elif run[0] == begin and run[1] == sign:
                        run[0] = at; run[2] += n * k
                    else:
                        run[3] += times_(run[1], run[2]) + (times_("?", (begin - run[0]) * k) if begin > run[0] else "")
                        run[0], run[1], run[2] = at, sign, n * k
            before, begin = column, at
            at += 1
        out.append("$".join([f"#{c}{text}{times_(sign, n)}" for c, (_, sign, n, text) in runs.items()]))
        out.append("-")
    out[-1] = "\x1b\\"
    return "".join(out)


class Cave:
    """Naberius in his cave, just as the app on the Thor moves him: its own moments, 24 in a second, recorded piece by piece. cave.bin is made from it by cave/make.sh.

    Of each moment only that is kept which differs from the one before (or from the same one of the piece it is like). A way back begins where the piece it leaves is at that moment.
    The file has two halves: what belongs to a copy, and what he does when nobody asks for anything. The second one is only unpacked when the first page stands."""
    def __init__(self):
        with open(os.path.join(HERE, "cave.bin"), "rb") as f:
            raw = f.read()
        if raw[:8] != b"LEGCAVE3":
            raise ValueError("not a cave")
        n = 12 + struct.unpack(">I", raw[8:12])[0]
        self.films, self.rest, self.whole = {}, raw[n:], False
        about, raw, at = self.unpack(raw[12:n])
        self.w, self.h, self.pace = about["w"], about["h"], about["pace"]
        inks, self.base = raw[at:at + about["inks"]], raw[at + about["inks"]:at + about["inks"] + self.w * self.h]
        self.inks = [[int.from_bytes(inks[n + 3 * i:n + 3 * i + 3], "big") for i in range(256)] for n in range(0, len(inks), 768)]          # each kind of piece in the three colours of the fire
        self.takes(about, raw, at + len(inks) + len(self.base))
        if {"read", "lays", "call", "away", "letter", "done", "wake", *(f"{n}{i}" for n, many in (("shut", 4), ("nod", 4), ("burn", LEVELS), ("broke", len(Tale.STUBS))) for i in range(many))} - set(self.films):
            raise ValueError("pieces are missing")          # one of another version, in the middle of an update: then without him
        self.chain, self.left, self.waste = ("", -1, b"", b""), ("", -1, b"", b""), bytearray(self.w * self.h)

    def more(self):
        """The second half. Without it he only reads."""
        about, raw, at = self.unpack(self.rest)
        self.rest = b""
        self.takes(about, raw, at)
        self.whole = True

    @staticmethod
    def unpack(raw):
        import json, lzma
        raw = lzma.decompress(raw)
        at = 4 + struct.unpack(">I", raw[:4])[0]
        return json.loads(raw[4:at]), raw, at

    def takes(self, about, raw, at):
        parts = []
        for n in about["sizes"]:
            parts.append(raw[at:at + n]); at += n
        many, runs, news, films, at = parts[0], [0], [0], {}, 0
        half = Half(runs, news, *parts[1:])
        for name, like, family, long_, round_, n, then, skip, ways, branch in about["films"]:
            for a, b in struct.iter_unpack("<HH", many[at:at + 4 * n]):
                runs.append(runs[-1] + a); news.append(news[-1] + b)
            at += 4 * n
            steps, flags = many[at:at + 2 * n:2], many[at + 1:at + 2 * n:2]
            at += 2 * n
            films[name] = Film(half, like, family, long_, round_, len(runs) - 1 - n, [t - 1 for t in itertools.accumulate(steps)], [bool(f & 1) for f in flags], [f >> 1 for f in flags], then, skip, ways, branch)
        self.films = {**self.films, **films}

    def step(self, half, m, now, before):
        """From one moment to the next. A point often only goes back to what it was before: the light of a candle does that."""
        at, v, new = 0, half.news[m], half.new
        a, b = half.runs[m], half.runs[m + 1]
        for gap, n in zip(half.on[a:b], half.long[a:b]):
            at += gap
            if n == 3:
                now[at], before[at] = before[at], now[at]; at += 1
            elif n == 2:
                before[at] = now[at]; now[at] = new[v]; at += 1; v += 1
            elif n > 1:
                end = at + (n >> 1)
                if n & 1:
                    now[at:end], before[at:end] = before[at:end], now[at:end]
                else:
                    before[at:end] = now[at:end]; now[at:end] = new[v:v + end - at]; v += end - at
                at = end

    def frame(self, name, k):
        """All points of a moment, as numbers of colours."""
        f = self.films[name]
        if f.like:
            now = self.frame(f.like, k)
            self.step(f.half, f.first + k, now, self.waste)
            return now
        if self.chain[0] != name or self.chain[1] > k:
            if self.left[0] == name and self.left[1] <= k:         # back in the piece he had left
                self.chain, self.left = self.left, ("", -1, b"", b"")
            elif f.branch:
                self.frame(*f.branch)
                self.left = self.chain
                self.chain = name, -1, bytearray(self.left[2]), bytearray(self.left[3])
            else:
                self.chain = name, -1, bytearray(self.base), bytearray(self.base)
        _, n, now, before = self.chain
        for m in range(n + 1, k + 1):
            self.step(f.half, f.first + m, now, before)
        self.chain = name, k, now, before
        return bytearray(now)


class Picture:
    """The cave in so many cells of the screen: it knows what stands there, and says only what has changed.

    Where the terminal draws real pictures it's shown point by point, each a few dots large. In blocks each cell has two colours, one over the other or one beside the other, whichever is closer."""
    def __init__(self, cave, x, y, w, h, cell=None, tall=False, over=False, code=None):
        self.form = x, y, w, h, cell, tall, over
        self.lay = over                         # whether the terminal leaves what stands there where a new picture has no dots
        self.cave, self.left, self.top, self.w, self.h, self.cell, self.tall, self.code = cave, x, y, w, h, cell, tall, code
        self.shown, self.space, self.at, self.kept, self.weight, self.late = None, None, None, {}, 0, set()          # what stands there, in which colours, which moment it is; what has been said before, for the next round
        W, H = cave.w, cave.h
        if cell:
            (cw, ch), k = cell, self.times(cave, h, cell)
            self.k, across, down = k, k // math.gcd(cw, k), k // math.gcd(ch, k)          # so many letters hold whole points
            self.tw, self.th, points = across, down, cw * across // k
            n = w // across
            x, y = max(0, W - n * points) * 3 // 5, max(0, H - h * ch // k) * 2 // 5
            self.columns = [(x + i * points, x + (i + 1) * points) for i in range(n)]
            self.rows, high = [], ch * down // k             # each: the first line of letters, how many, its lines of points, how high each is drawn
            for r in range(0, h - down + 1, down):
                a = y + r * ch // k
                self.rows.append((r, down, range(a, a + high), k if tall else 1))
            if rest := h % down:
                r = h - rest
                self.rows.append((r, rest, [y + (r * ch + i) // k for i in range(rest * ch)], 1))
            self.edge = [[(0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)[n % 4 * 4 + i % 4] < i for i in range(16)] for n in range(4)]
            self.said = [inks_of(inks) for inks in cave.inks]
            # Where each point goes: which six lines, which place, which of the six. And which points are to be seen at all
            self.first, self.high = (x, y), h * ch // k
            lines, end = range(y, y + self.high), self.columns[-1][1]           # only whole points: what is too low for one more stays dark
            self.band = [(p // W - y) // 6 * 256 for p in range(W * H)]
            self.bit = [1 << (p // W - y) % 6 for p in range(W * H)]
            self.seen = int.from_bytes(b"".join([bytes([255 if x <= i < end and not (i >= end - 16 and self.edge[n % 4][i - end + 16]) else 0 for i in range(W)]) if n in lines else bytes(W) for n in range(H)]), "big")
        else:
            step, one = self.step(cave, h), H / 216
            wide_, high = min(W, w * step), 2 * h * step
            x, y = max(0, min(W - wide_, 71 * one - (wide_ - 134 * one) / 2)), max(0, min(H - high, 52 * one - (high - 108 * one) * .46))
            halves = lambda begin, n, most, step: [[range(int(begin + (2 * i + k) * step), max(int(begin + (2 * i + k) * step) + 1, min(most, int(begin + (2 * i + k + 1) * step)))) for k in (0, 1)] for i in range(n)]
            self.halves = halves(x, w, W, wide_ / (2 * w)), halves(y, h, H, step)
            self.tw = self.th = 1
            self.columns = [(l.start, r.stop) for l, r in self.halves[0]]
            self.rows = [(r, 1, range(a.start, b.stop), 1) for r, (a, b) in enumerate(self.halves[1])]
            self.grid, self.same = [[None] * w for _ in range(h)], {}
            self.loud = []
            for inks in cave.inks:              # eyes, teeth, gold and flames win against what is dark around them
                three = [(c >> 16, c >> 8 & 255, c & 255) for c in inks]
                self.loud.append([1 if v < 130 else 2 if v < 215 else 5 for v in (max(c) + (max(c) - min(c)) // 2 for c in three)])

    @staticmethod
    def times(cave, rows, cell):
        """How many dots of the screen one point gets, each side: always whole ones, so it stays what it is."""
        return max(1, math.ceil(rows * cell[1] / cave.h))

    @staticmethod
    def step(cave, rows):
        """In blocks: how many points half a cell stands for. The whole cave would be a blur, so it's him, and more of it the bigger the window is."""
        return min(cave.h, (77 + 1.7 * rows) * cave.h / 216) / (2 * rows)

    @classmethod
    def wide(cls, cave, rows, cell, most):
        """How many cells across so nothing is missing at the sides, if there's room."""
        if not cell:
            return min(most, int(cave.w / cls.step(cave, rows)))
        k = cls.times(cave, rows, cell)
        some = k // math.gcd(cell[0], k)
        return min(most, cave.w * k // cell[0]) // some * some

    def next(self, name, k, fire=0, spoilt=(), covered=()):
        """What the terminal has to be told so that it shows this moment. spoilt: cells (x, y) where something else has been written, covered: cells where something lies over it right now."""
        W, films = self.cave.w, self.cave.films
        space = films[name].family * 3 + fire
        key = self.at, (name, k), space
        if spoilt or covered or self.late:
            key = None
        elif self.shown is not None and self.space == space and self.at == (name, k):
            return ""
        now = self.cave.frame(name, k)
        if self.shown is None:
            self.shown, self.space, key = bytearray(b"\xff" * len(now)), space, None
        elif key in self.kept:
            self.shown, self.at = now, (name, k)
            return self.kept[key]
        if self.space != space:                 # the same colour can have another number there
            old, new = self.cave.inks[self.space], {c: n for n, c in reversed(list(enumerate(self.cave.inks[space][:255])))}
            same = bytes([n if n < 255 and self.cave.inks[space][n] == c else new.get(c, 255) if n < 255 else 255 for n, c in enumerate(old)])
            self.shown = self.shown.translate(same)
        if self.cell and self.lay:
            differs = int.from_bytes(now, "big") ^ int.from_bytes(self.shown, "big")
            if spoilt:
                differs |= self.under(spoilt)
            differs &= self.seen & ~self.under(covered) if covered else self.seen
            differs = differs.to_bytes(len(now), "big")
            if covered or len(now) - differs.count(0) < 30000:
                return self.done(self.only(now, space, differs), now, space, key, (name, k))
        hidden = {(x // self.tw, y // self.th) for x, y in covered}
        wrong = {(x // self.tw, y // self.th) for x, y in spoilt} | self.late
        was, changed = self.shown, []
        for r, (_, _, lines, _) in enumerate(self.rows):
            differs, last = 0, None
            for y in lines:
                if y != last and now[y * W:y * W + W] != was[y * W:y * W + W]:
                    differs |= int.from_bytes(now[y * W:y * W + W], "big") ^ int.from_bytes(was[y * W:y * W + W], "big")
                last = y
            row = differs.to_bytes(W, "big") if differs else b""
            some = [c for c, (a, b) in enumerate(self.columns) if row and any(row[a:b]) or wrong and (c, r) in wrong]
            changed.append(some)
        if not self.cell:
            for c, r in wrong:
                if c < self.w and r < self.h:
                    self.grid[r][c] = None
        self.late = set()
        if hidden:                              # what lies under something else is drawn when that is gone
            for r, some in enumerate(changed):
                self.late |= {(c, r) for c in some if (c, r) in hidden}
                changed[r] = [c for c in some if (c, r) not in hidden]
        out = self.points(now, space, changed) if self.cell else self.blocks(now, space, changed)
        return self.done(out, now, space, key, (name, k))

    def done(self, out, now, space, key, at):
        self.shown, self.space, self.at = now, space, at
        if key and self.weight < 40 << 20 and self.cave.films[at[0]].round >= 0:      # the next time round it's only said again
            self.kept[key] = out; self.weight += len(out)
        return out

    def under(self, cells):
        """The points that lie in these cells, if only by a corner."""
        W, (cw, ch), k, (x0, y0) = self.cave.w, self.cell, self.k, self.first
        lines = {}
        for x, y in cells:
            lines.setdefault(y, bytearray(W))[x0 + x * cw // k:x0 + ((x + 1) * cw - 1) // k + 1] = b"\xff" * (((x + 1) * cw - 1) // k + 1 - x * cw // k)
        out = [0] * self.cave.h
        for y, line in lines.items():
            line = int.from_bytes(line[:W], "big")
            for n in range(y0 + y * ch // k, min(self.cave.h, y0 + ((y + 1) * ch - 1) // k + 1)):
                out[n] |= line
        return int.from_bytes(b"".join([n.to_bytes(W, "big") for n in out]), "big")

    def only(self, now, space, differs):
        """Just the points that have changed, as a picture without the others. It lies over what stands there."""
        W, band, bit, (x0, _), k, signs, tall = self.cave.w, self.band, self.bit, self.first, self.k, {}, self.tall or self.k == 1
        for m in re.finditer(rb"[^\0]+", differs):
            for p in range(*m.span()):
                line = signs.setdefault(band[p] + now[p], {})
                x = p % W
                line[x] = line.get(x, 0) | bit[p]
        if not signs:
            return ""
        said, lines = self.said[space], [[] for _ in range((self.high + 5) // 6)]
        for key in sorted(signs):
            out = lines[key >> 8]
            out.append(f"{'$' if out else ''}#{key & 255}")
            at, n, last = x0, 0, 0              # how far it is written, and what comes again
            for x, bits in sorted(signs[key].items()):
                if bits == last and x == at + n:
                    n += 1
                    continue
                if n:
                    out.append(times_(chr(63 + last), n * k))
                if x > at + n:
                    out.append(times_("?", (x - at - n) * k))
                at, n, last = x, 1, bits
            out.append(times_(chr(63 + last), n * k))
        lines = ["".join(line) for line in lines]
        if not tall:
            lines = [spread(line, k, min(6, self.high - 6 * n)) for n, line in enumerate(lines)]
        return (f'\x1b[{self.top + 1};{self.left + 1}H\x1bP0;1;0q"{k if tall else 1};1;{(self.columns[-1][1] - x0) * k};{self.high * (1 if tall else k)}' +
                "".join([said[c] for c in {key & 255 for key in signs}]) + "-".join(lines).rstrip("-") + "\x1b\\")

    def points(self, now, space, changed):
        """Pieces of the picture, whole points each. Pieces that lie one under the other and are about as wide become one: the colours are said once for each."""
        W, right, some = self.cave.w, self.columns[-1][1], []
        for r, columns in enumerate(changed):
            row, _, _, tall = self.rows[r]
            pieces = []
            for c in columns:
                if pieces and c - pieces[-1][1] < 4:
                    pieces[-1][1] = c
                else:
                    pieces.append([c, c])
            for a, b in pieces:
                for p in some:
                    if p[3] == r - 1 and p[4] == tall and (max(b, p[1]) - min(a, p[0]) + 1) * (r - p[2] + 1) < 1.35 * ((p[1] - p[0] + 1) * (r - p[2]) + b - a + 1) + 3:
                        p[0], p[1], p[3] = min(a, p[0]), max(b, p[1]), r
                        break
                else:
                    some.append([a, b, r, r, tall])
        out = []
        for a, b, first, last, tall in some:
            x, end = self.columns[a][0], self.columns[b][1]
            lines = []
            for r in range(first, last + 1):
                for y in self.rows[r][2]:
                    line = now[y * W + x:y * W + end] if y < self.first[1] + self.high else bytearray(b"\xfe") * (end - x)
                    if end > right - 16:            # it goes over into the dark beside it point by point
                        for i, gone in enumerate(self.edge[y % 4]):
                            if gone and right - 16 + i >= x and right - 16 + i < end:
                                line[right - 16 + i - x] = 254
                    lines += [line] if tall > 1 or not isinstance(self.rows[r][2], range) else [line] * self.k
            out.append(f"\x1b[{self.top + self.rows[first][0] + 1};{self.left + a * self.tw + 1}H" + big_dots(lines, self.k, tall, self.said[space]))
        return "".join(out)

    def blocks(self, now, space, changed):
        W, inks, loud, same, out = self.cave.w, self.cave.inks[space], self.loud[space], self.same.setdefault(space, {}), []

        def wins(some):
            """The colour that matters here, and how much is lost with it."""
            votes = {}
            for c in some:
                votes[c] = votes.get(c, 0) + loud[c]
            best = max(votes, key=votes.get)
            return best, sum(votes.values()) - votes[best]
        for r, columns in enumerate(changed):
            if not columns:
                continue
            upper, lower = ([now[y * W:y * W + W] for y in some] for some in self.halves[1][r])
            at = style = None
            for c in columns:
                l, m = self.halves[0][c]
                key = b"".join([line[l.start:l.stop] for line in upper]), b"".join([line[m.start:m.stop] for line in upper]), b"".join([line[l.start:l.stop] for line in lower]), b"".join([line[m.start:m.stop] for line in lower])
                cell = same.get(key)
                if cell is None:
                    a, b, d, e = key
                    (p, lost), (q, more) = wins(a + b), wins(d + e)
                    (u, gone), (v, too) = wins(a + d), wins(b + e)
                    sign, p, q = ("▀", p, q) if lost + more <= gone + too else ("▌", u, v)
                    if len(same) > 60000:
                        same.clear()
                    cell = same[key] = (" ", BONE, inks[p], 0) if inks[p] == inks[q] else (sign, inks[p], inks[q], 0)
                if cell == self.grid[r][c]:
                    continue
                self.grid[r][c] = cell
                if at != c:
                    out.append(f"\x1b[{self.top + r + 1};{self.left + c + 1}H")
                if style != cell[1:]:
                    style = cell[1:]; out.append(self.code(*style))
                out.append(cell[0])
                at = c + 1
        return "".join(out)


class Tale:
    """What he does, told by the clock and never by counted pictures: he reads, and when something is copied he sends one of the flock for it, and burns the letter as far as the copy is. The app tells the same (app/ui/below.js)."""
    HURRY, STUBS = 2.75 / RATE, (1, 5, 9, 13)   # how fast the fire may go from one step to the next; how far the letter is in each of the pieces in which it breaks off
    # When nobody asks for anything he has habits, and now and then he gets up and goes about his cave. How often says the recording: it has the numbers from the app (app/ui/pace.js).
    # Whatever is sent goes first. From every second of these pieces there's a way back, and what lies before the next one goes four times as fast

    def __init__(self, cave, jobs, share, sleepy):
        self.cave, self.jobs, self.share, self.sleepy = cave, jobs, share, sleepy         # the last three are asked: what is copied, how far one is, whether he may sleep
        self.told, self.last = set(), {}        # the copies he has fetched, and how those in his hand were when they were last seen
        self.name, self.at, self.k, self.level, self.level_at, self.fire, self.seen = "", 0, 0, 0, 0, 0, -99
        self.sat, self.rests, self.poke, self.past, self.tended = 0, 0, -99, [], ""      # how long he has read by now, until when he does nothing of his own, when somebody touched him, and what he has done last
        self.next, self.walked = None, False
        self.habit, self.walk = self.when("SOON", 0), None       # when it's time for the next habit, by what he has read; when he gets up, by the clock

    def when(self, pace, now):
        a, b = self.cave.pace[pace]
        return now + a, now + random.uniform(a, b), now + b

    def begin(self, name, at, skip=0):
        if self.name and name == "read":
            self.rests = at + self.cave.pace["APART"]
        if name == "tend0":                     # another thing at the candles each time
            name = self.tended = random.choice([n for n in self.cave.films if n.startswith("tend") and "." not in n and n != self.tended])
        self.name, self.at, self.k = name, at - skip / RATE, skip
        if name == "letter":
            self.take()
        if name.startswith(("shut", "nod", "rises")):
            self.walk, self.walked = None, self.walked or name == "rises"

    def habits(self):
        return [n for n, f in self.cave.films.items() if f.ways and not re.match("read|rises|tend|walks|lost", n)]

    def whim(self, now):
        """What he does of his own now, if anything: get up, or one of his habits, rather one that hasn't been for long."""
        self.walk = self.walk or self.when("LATER" if self.walked else "FIRST", now)
        if now < self.rests:
            return None
        long_ = self.cave.films["read"].long / RATE              # it only begins on its own page, and that comes once in a round
        due = lambda t, x: x >= t[1] or x >= t[0] and x + long_ > t[2]
        if "rises" in self.cave.films and due(self.walk, now):
            return "rises"
        if due(self.habit, self.sat) and (all_ := self.habits()):
            late = [n for n in all_ if n not in self.past[-(len(all_) // 2):]]
            if self.next not in late:
                self.next = random.choice(late)
            return self.next
        return None

    def take(self):
        """One letter stands for everything that is under way from the same device."""
        some = [j for j in self.jobs().values() if j["id"] not in self.told and j["state"] != "waiting"] or [j for j in self.jobs().values() if j["id"] not in self.told]
        from_ = {split(j["from"])[0] for j in some[:1]}
        some = [j for j in some if split(j["from"])[0] in from_]
        self.last = {j["id"]: j for j in some}
        self.told |= set(self.last)
        self.fire = tuple(FIRE).index(head) if (head := next(iter(from_), "")) in FIRE else 2

    def wanted(self):
        return any(j["id"] not in self.told and j["state"] in ("going", "done") for j in self.jobs().values())

    def far(self):
        """How far they are together, 0 to 1. None: nothing of it moves any more."""
        jobs = self.jobs()
        self.last = {i: jobs.get(i) or {**j, "state": "stopped" if j["state"] in BUSY else j["state"]} for i, j in self.last.items()}
        some = list(self.last.values())
        if all(j["state"] not in BUSY for j in some):
            return 1 if any(j["state"] == "done" for j in some) else None
        weigh = [j.get("size") or 0 for j in some] if all(j.get("size") for j in some) else [1] * len(some)
        return min(.999, sum(n * (self.share(j) if j["state"] in BUSY else 1) for n, j in zip(weigh, some)) / sum(weigh))

    def goal(self, tick, now):
        """Where he goes from a piece that goes round and round, if anywhere. {}: on whatever page he is."""
        if self.name == "read":
            return "shut{}" if self.wanted() else "nod{}" if self.sleepy() else "lost{}" if now - self.poke < 4 and "lost0" in self.cave.films else self.whim(now)
        if self.name == "away":                 # it's away until something has really begun
            return "letter" if tick >= 20 and self.begun() else None
        far = self.far()
        if far is None:
            return f"broke{min(range(len(self.STUBS)), key=lambda n: abs(self.STUBS[n] - self.level))}"
        aim = min(LEVELS - 1, int(far * LEVELS))
        while self.level < aim and now - self.level_at >= self.HURRY:
            self.level += 1; self.level_at = max(self.level_at + self.HURRY, now - .2)
        return "done" if far == 1 and self.level == LEVELS - 1 else None

    def begun(self):
        some = [j for j in self.jobs().values() if j["id"] not in self.told]
        return not some or any(j["state"] not in BUSY or j["state"] == "going" and self.share(j) > 0 for j in some)

    def after(self, f):
        """What comes when a piece is over, or was left. Touched while he was at something of his own: he looks up."""
        then, begun = (f, 0) if isinstance(f, str) else (f.then, f.skip)
        if then.startswith("shut") and not begun and not self.wanted() and then.replace("shut", "lost") in self.cave.films:
            return then.replace("shut", "lost")
        return then or {"shut": "lays", "lays": "call", "call": "away", "letter": "burn", "nod": "asleep"}.get(self.name.rstrip("0123456789"), "read")

    def film(self):
        return f"burn{self.level}" if self.name == "burn" else "nod0" if self.name == "asleep" else self.name

    def now(self, now):
        """The piece, which of its moments, and the colour of the fire."""
        gone, self.seen = now - self.seen, now
        if gone > 2:                            # nobody has looked for a while: if a copy is under way he has been at it, else he goes on where he was
            if any(j["state"] == "going" and self.share(j) > .1 for j in self.jobs().values()) and self.name != "burn":
                self.take()
                self.begin("burn", now)
                self.level, self.level_at = min(LEVELS - 1, int((self.far() or 0) * LEVELS)), now
            elif not self.name:
                self.begin("asleep" if self.sleepy() else "read", now)
            else:
                self.at += gone; self.rests = max(self.rests, now + 9)
            gone = 0
        self.sat += gone if self.name == "read" else 0
        for _ in range(99):
            if self.name == "asleep":
                if not self.wanted() and self.sleepy():
                    return "nod0", len(self.cave.films["nod0"].ticks) - 1, self.fire
                self.begin("wake", now)
                continue
            f, tick = self.cave.films[self.film()], (now - self.at) * RATE
            if gone and self.name.startswith("nod") and (self.wanted() or not self.sleepy()):         # called or touched while he nods off: the rest of it goes four times as fast
                self.at -= 3 * gone; gone = 0
                continue
            if tick >= f.long:
                if f.round < 0:
                    name = self.after(f)
                    if self.name in self.habits():
                        self.over()
                    self.begin(name, self.at + f.long / RATE, f.skip)
                    if name == "burn":
                        self.level, self.level_at = 0, self.at
                    continue
                self.at += (f.long - f.round) / RATE; self.k = f.round
                continue
            k = bisect.bisect_right(f.ticks, tick) - 1
            new = range(min(self.k, k), k + 1)  # the moments since he was last looked at: a slow window may have left some out
            if self.cave.whole and f.ways and (self.wanted() or now - self.poke < 4 and self.name in self.habits()):
                if way := next((w for w in f.ways if w[0] in new and (w[2] != "shut4" or self.wanted())), None):
                    if self.name in self.habits():
                        self.over()
                    self.begin(way[1] or self.after(way[2]), now)
                    continue
                if gone:
                    self.at -= 3 * gone; gone = 0
                    continue
            if f.round >= 0:
                goal = self.goal(tick, now)
                if self.name == "burn":
                    f = self.cave.films[self.film()]
                own = goal and self.name == "read" and "{" not in goal
                here = [n for n in new if f.free[n] and (not own or f.page[n] == self.cave.films[goal].page[0])] if goal else []
                if here:
                    self.begin(goal.format(f.page[here[-1]]), now)
                    continue
                if goal and gone and not own:   # he finishes his page first, twice as quickly
                    self.at -= gone * (3 if goal == "lost{}" else 1); gone = 0
                    continue
            break
        self.k = k
        return self.film(), k, self.fire

    def over(self):
        """That was one of his habits. The next one comes when he has read for a while."""
        self.past, self.habit = [*self.past, self.name][-9:], self.when("HABITS", self.sat)

    def due(self):
        """When the next moment begins."""
        if self.name == "asleep":
            return math.inf
        f = self.cave.films[self.film()]
        k = bisect.bisect_right(f.ticks, (self.seen - self.at) * RATE + .001)
        return self.at + (f.ticks[k] if k < len(f.ticks) else f.long) / RATE


# ------------------------------------------------------------------ what the screens are about
ORDER = ("go", "box", "thor")                   # the PC in the middle: everything goes through it
CALLED = {"go": "Legion Go", "box": "Mother Box", "thor": "Thor", "app": "Thor", "phone": "phone"}
TYPED = {"go": "go", "legion go": "go", "thor": "thor", "pc": "box", "box": "box", "computer": "box", "mother box": "box", "motherbox": "box", "here": ""}
START = "Legion isn't running on this PC. Open Legion in the Start menu and pick 5, that starts it."


class Trouble(Exception):
    """Something didn't work: one word for the program, a sentence for the owner."""
    def __init__(self, what, words):
        super().__init__(what)
        self.what, self.words = what, words


def trouble(problem, look=None):
    """What went wrong, in words."""
    legion = line_()
    if isinstance(problem, Trouble):
        return problem
    if isinstance(problem, legion.Away):
        me = getattr(look, "me", "box")
        words = START if me == "box" else "I can't reach the mother box right now."
        if me != "box":
            with contextlib.suppress(Exception):
                words = legion.why_away(look.line, problem.why)
        return Trouble("away", words)
    if isinstance(problem, legion.No):
        return Trouble(str(problem.what or "no"), safe(problem.words) or "That didn't work.")
    if isinstance(problem, OSError):
        return Trouble("broken", "That can't be read or written here right now.")
    return Trouble("broken", f"Something went wrong in here ({type(problem).__name__}).")


def join(at, name):
    return at + ("" if at.endswith("/") else "/") + name


def split(at):
    """The device and the parts of the way."""
    head, _, path = at.partition(":")
    return head, [p for p in path.split("/") if p]


def above(at):
    """One up, or nothing at the top. And the name one comes from."""
    head, parts = split(at)
    if not parts:
        return "", ""
    return f"{head}:/" + "/".join(parts[:-1]), parts[-1]


def trail(at, most=999):
    """Legion Go ► Downloads ► Games, without its beginning if there is no room."""
    head, parts = split(at)
    parts = [safe(p[1:] if n == 0 and p[:1] == "+" else p) for n, p in enumerate(parts)]
    said = " ► ".join([CALLED.get(head, head), *parts])
    while parts and long(said) > most and len(parts) > 1:
        parts.pop(0)
        said = " ► ".join([CALLED.get(head, head), MORE, *parts])
    return said if long(said) <= most else squeeze(said, most)


def shown(item):
    return safe(item.get("show") or item.get("name") or "?")


def renamed(j):
    """What a copy is called where it lies, if that isn't what it was called here: the name was taken, or can't be used there."""
    new = above(j.get("at") or "")[1]
    return f", as {safe(new)}" if new and unicodedata.normalize("NFC", new) != unicodedata.normalize("NFC", j.get("name") or new) else ""


def is_folder(item):
    return item.get("kind") in ("folder", "disk")


def runs(name):
    """Whether opening it would start something, whatever it calls itself."""
    name = "".join(c for c in name if unicodedata.category(c) not in ("Cf", "Cc")).rstrip(". ")
    return "." in name and name.rpartition(".")[2].casefold() in RUNS


def words_in(data, whole=True):
    """The text in these bytes, or None if it isn't text."""
    for mark, name in ((b"\xef\xbb\xbf", "utf-8"), (b"\xff\xfe", "utf-16-le"), (b"\xfe\xff", "utf-16-be")):
        if data.startswith(mark):
            return data[len(mark):].decode(name, "replace")
    some = data[:4096]
    if some.count(0) > len(some) * .3 and not any(some[1::2][:200]):
        return data.decode("utf-16-le", "replace")
    if b"\0" in some or sum(c < 32 and c not in (9, 10, 12, 13, 27) for c in some) > len(some) * .02:
        return None
    try:
        return codecs.getincrementaldecoder("utf-8")().decode(data, whole)
    except UnicodeDecodeError:
        return data.decode("cp1252", "replace")


def folded(text, width):
    """Lines that fit, broken between words where that works."""
    out = []
    for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        line = re.sub(r"(?<=\d) (?=[AP]M\b)", "\u00a0", safe(line.expandtabs(4)[:20000]))      # a time stays together
        while long(line) > width:
            n = width if line.isascii() else len(cut(line, width + 1)) - 1
            space = line.rfind(" ", max(1, n // 2), n + 1)
            n = max(1, space if space > 0 else n)
            out.append(line[:n]); line = line[n:].lstrip(" ") if space > 0 else line[n:]
        out.append(line)
    return [line.replace("\u00a0", " ") for line in out]


def none(wish, everywhere):
    """Nothing was found, said so that one sees how it was understood."""
    where, wish = "anywhere" if everywhere else "here", safe(str(wish))
    return f"Nothing {where} is called {wish}." if re.fullmatch(r'"[^·]*"', wish) else f"Nothing {where} fits: {wish}. A name in \"...\" is taken as it is."


class Pane:
    """One side: a folder somewhere."""
    def __init__(self):
        self.at, self.wish, self.items, self.shown, self.info = "", "", [], [], {}
        self.cursor = self.top = self.turn = 0
        self.marks, self.find, self.hits, self.trouble, self.loading, self.want = set(), "", None, None, 0., None
        self.sort, self.down, self.last, self.quick, self.tail = "name", False, {}, {}, False
        self.known, self.everywhere, self.fresh, self.arranged = (None, 0, ()), False, False, False
        self.halt = threading.Event()

    def item(self):
        return self.shown[self.cursor] if 0 <= self.cursor < len(self.shown) else None

    def place(self, item):
        return item.get("at") or join(self.at, item["name"])

    def chosen(self):
        """The marked ones, or the one under the cursor."""
        return [i for i in self.shown if self.place(i) in self.marks] or ([self.item()] if self.item() else [])

    def sift(self):
        """Only what fits the letters typed so far."""
        now, words = self.item(), self.find.casefold().split()
        all_ = self.items if self.hits is None else self.hits
        self.shown = [i for i in all_ if all(w in shown(i).casefold() for w in words)] if words and self.hits is None else list(all_)
        self.cursor = next((n for n, i in enumerate(self.shown) if i is now), 0) if now else 0

    def move(self, n, room):
        self.cursor = max(0, min(len(self.shown) - 1, n))
        self.keep(room)

    def keep(self, room):
        """The cursor stays in sight."""
        self.top = max(0, min(self.top, self.cursor, max(0, len(self.shown) - room)))
        self.top = max(self.top, self.cursor - max(1, room) + 1)


class Sheet:
    """A box over everything else: a question, a choice, a line to type into, a list of what the keys do."""
    def __init__(self, head, lines=(), options=(), line=None, done=None, change=None, wide_=0, note="", low=False):
        self.low = low
        self.head, self.lines, self.options, self.line, self.done, self.change, self.wide, self.note = head, list(lines), list(options), line, done, change, wide_, note
        self.cursor = self.top = 0
        self.caret = len(line or "")


FRAME = 1 / 30                                  # between two pictures, while a bar grows or the bat flies
CANDLE, CALM = 1 / 12, 300                      # the flames on the small first page, and how long after the last key they still burn and he still reads
BUSY = ("waiting", "going")
# There is only one of him for all devices
THERE = {"go": "on the Legion Go", "thor": "on the Thor", "box": "on the mother box", "desktop": "on your desktop"}
READ = 2 << 20                                  # so much of a text is shown
WAYS = (("", "in and out"), ("to", "came in"), ("from", "went out"))
SORTS = (("name", False, "By name."), ("time", True, "Newest first."), ("size", True, "Biggest first."), ("kind", False, "By kind."))
BY = {"app": "in the app", "terminal": "in the terminal", "files": "in the file manager", "send": "with Naberius", "errand": "an errand", "phone": "on the phone"}


class Work:
    """What the browser does, without a word about how it looks: folders, copies, a look at a file, the list."""
    def __init__(self, look, term, screen, start="", here=""):
        self.look, self.term, self.screen = look, term, screen
        self.me = look.me
        self.panes, self.active = [Pane(), Pane()], 0
        self.view, self.sheet, self.over = "home", None, False
        self.done, self.lock = queue.SimpleQueue(), threading.Semaphore(8)
        self.bye = threading.Event()
        self.devices, self.known, self.away, self.asked = {}, False, None, -1e9
        self.jobs, self.past, self.ended, self.first, self.seen_job, self.over_at = {}, {}, {}, True, {}, -1e9
        self.note, self.note_ink, self.note_from, self.note_until = "", BONE, 0, 0
        self.spots, self.click, self.drag, self.pointer = [], (0, None), None, (0, 0)
        self.born = time.monotonic()
        self.pick, self.echoes, self.calls = 0 if start == "" else ORDER.index(split(start)[0]) if start else 0, {}, {}
        self.book, self.peek, self.opening, self.at_job = None, None, None, ""
        self.warned = False                     # that what is opened from another device is a copy
        self.stale_at, self.touched = 0, time.monotonic()
        self.backlog, self.sending, self.next_try, self.stale = [], False, 0, {}
        self.recent, self.errands, self.cave = [], [], None
        self.tale, self.picture, self.tall, self.over_it, self.cell_at = None, None, False, False, None        # what he does, the cave on the screen, whether the terminal knows dots that are higher than wide, and until when that is being asked
        self.full_at, self.slow = 0, 1 / 12 if look.me == "go" or os.environ.get("SSH_CONNECTION") or os.environ.get("SSH_TTY") else 0         # on a battery or a long line half of the moments are enough
        self.was_away, self.back_at = False, -99
        self.cell = None                        # how big a letter is, once the terminal has said that it can draw real pictures
        self.dots, self.fine_marks = CELL, {}
        self.row, self.lines = None, 0            # which line of the list on the first page is chosen
        self.absent, self.mine, self.calling = "", False, False       # where he is when he isn't here; whether the others know that this window has him
        self.bar = "0;0" if os.environ.get("WT_SESSION") else None
        self.clip, self.taking = Clip() if WINDOWS else None, None
        self.panes[1].at = here or f"{self.me}:/"
        if start:
            self.view = "files"
            self.visit(self.panes[0], start)
            self.visit(self.panes[1], self.panes[1].at)

    # ---- working beside the drawing
    def go(self, do, then):
        """Does something in the background, then tells it to the one who draws: then(what came out, what went wrong)."""
        def run():
            try:
                with self.lock:
                    got = do(), None
            except Exception as problem:
                got = None, trouble(problem, self.look)
            self.done.put((then, got))
            self.term.wake()
        threading.Thread(target=run, daemon=True).start()

    def say(self, words, ink=BONE, seconds=6):
        self.note, self.note_ink, self.note_from, self.note_until = safe(words), ink, time.monotonic(), time.monotonic() + seconds

    def oops(self, t, seconds=9):
        if t.words:
            self.say(t.words, RED, seconds)

    def ask_devices(self):
        self.asked = time.monotonic()

        def then(got, bad):
            self.away = bad
            if bad:
                self.devices, self.was_away = {}, True
                return
            before, self.devices, self.known = self.devices, {d["head"]: d for d in got if d.get("head") in ORDER}, True
            if self.was_away:                   # the mother box is back, and the others need a moment to find it again
                self.back_at, self.was_away = time.monotonic(), False
            for h, d in self.devices.items():
                if d.get("state") == "on" and before.get(h, {}).get("state") != "on":
                    self.call(h)
                    for p in self.panes:        # it's back: what was asked for comes by itself
                        if before and p.trouble and p.at and split(p.at)[0] == h and self.view == "files":
                            self.visit(p, p.at)
            for p in self.panes:                # it was gone so briefly that nobody saw it: the bat calls, and an echo opens it
                if p.trouble and p.trouble.what in ("off", "asleep"):
                    self.call(split(p.at)[0])
        self.go(self.look.devices, then)
        if self.view == "home":
            self.go(self.news, self.told_news)

    def told_news(self, got, bad):
        if not bad:
            if self.row is not None:            # something new came: the chosen one stays chosen
                self.row = next((n for n, e in enumerate(got[0]) if e["n"] == self.recent[self.row]["n"]), None)
            self.recent, self.errands = got

    def news(self):
        """For the first page: what passed through last, and what the mother box is at or asks."""
        errands = []
        with contextlib.suppress(Exception):    # an old mother box, or none: then only that part is missing
            errands = [e for e in line_().state_of(self.look.line, self.me == "box")["errands"] if e.get("state") in ("working", "asking")]
        return self.look.ledger(most=24).get("entries", []), errands

    def call(self, head):
        """The bat calls, and the time until the echo is back is shown."""
        now = time.monotonic()
        if head == self.me or head not in self.devices or self.devices[head].get("state") != "on" or now - self.calls.get(head, -99) < 1.5:
            return
        self.calls[head] = now

        def then(got, bad):
            self.echoes[head] = None if bad else got
            for p in () if bad or self.view != "files" else self.panes:
                if p.trouble and p.trouble.what in ("off", "asleep") and not p.loading and split(p.at)[0] == head:
                    self.visit(p, p.at)
        self.go(lambda: float(self.look.echo(head)), then)

    def touch(self):
        """A click on him: he looks up, and then he has lost his place."""
        self.tale.poke = time.monotonic()
        self.call_all()

    def call_all(self):
        for h in ORDER:
            self.calls.pop(h, None); self.echoes.pop(h, None)
            self.call(h)
        self.ask_devices()

    def follow(self):
        """Watches the copies. They are the mother box's work: they go on when this window is closed."""
        after, of, fed = 0, "", None
        while not self.bye.is_set():
            try:
                got = self.look.copies(after=after, of=of, hold=bool(of), one=True)
                if of and got["of"] != of:
                    after, of = 0, ""
                    continue
                fresh, after, of = not of, got["now"], got["of"]
                self.done.put((lambda jobs, _, fresh=fresh: (self.letter(jobs), self.moved(jobs, fresh)), (got["copies"], None)))
                self.done.put((lambda one, _: self.whereabouts(one), ({k: got[k] for k in ("he", "in") if k in got}, None)))
                if fed is not None and got.get("fed") != fed:   # somewhere a battery begins to be charged, or it's over. An older mother box doesn't say
                    self.done.put((lambda *_: self.ask_devices(), (None, None)))
                fed = got.get("fed")
                self.term.wake()
            except Exception:                   # this line is always open, so it notices first that the mother box is gone
                if self.absent:                 # nobody there who could say that he's somewhere else
                    self.done.put((lambda *_: self.turn_up(""), (None, None)))
                    self.term.wake()
                if of and not self.away:
                    self.done.put((lambda *_: self.ask_devices(), (None, None)))
                    self.term.wake()
                if self.bye.wait(2):
                    return

    # ---- there is only one Naberius
    def whereabouts(self, one):
        """What the mother box says about him: who has him. An older one says nothing, and then he's here."""
        at = one.get("he") or ""
        if self.calling:                        # he's here already, and it may not have heard it yet
            return
        if at == self.me and (self.me == "box" or one.get("in") == "window"):
            self.mine, at = True, ""
        elif self.mine and "he" in one and not at:      # the line was gone for a while, or the mother box has started anew: he's still here
            return self.call_him()
        else:
            self.mine = False
        self.turn_up("desktop" if at == self.me else at if at in THERE else "")

    def turn_up(self, at):
        """He's here (""), or there: then the first page is the one without a throne, never him in two places."""
        self.absent = at

    def call_him(self):
        """He's here at once, nobody waits for the others to hear it."""
        self.calling = True
        self.turn_up("")

        def then(got, bad):
            self.calling = False
            if not bad:                         # an older mother box, or none: then he's here anyway
                self.whereabouts(got)
        self.go(lambda: self.look.he(True), then)

    def letter(self, jobs):
        """Somebody begins a copy here: there's a letter to burn, and that's his work."""
        if self.absent and not self.first and any(j["id"] not in self.jobs and j.get("state") in BUSY and j.get("asked") == self.me and j.get("by") == "terminal" for j in jobs):
            self.call_him()

    def let_go(self):
        """The window closes, so the others may have him."""
        if self.mine:
            with contextlib.suppress(Exception):
                self.look.he(False, patience=1)

    def moved(self, jobs, all_=False):
        fresh, self.first = not self.first, False
        if all_:                                # what the mother box doesn't know any more isn't under way
            here = {j["id"] for j in jobs}
            self.jobs = {i: j for i, j in self.jobs.items() if i in here or j["state"] not in BUSY or time.monotonic() - j["told"] < 3}
        for j in jobs:
            old = self.jobs.get(j["id"])
            if j.get("ended") and self.past.get(j["id"]) == j["ended"]:       # how it broke off before G was pressed: old news
                continue
            if j["state"] in BUSY and time.monotonic() - self.ended.get(j["id"], -99) < 2:         # how it was before X was pressed
                continue
            self.jobs[j["id"]] = {**j, "told": time.monotonic()}
            if j["state"] in BUSY or old and old["state"] == j["state"] or not old and not fresh:
                continue
            self.over_at = time.monotonic()
            name = shown(j)
            if self.view == "home":
                self.go(self.news, self.told_news)
            if j["state"] == "done":
                self.say(f"{name} is on the {CALLED.get(split(j['to'])[0], 'device')} now{renamed(j)}. " + (safe(j["words"]) if j.get("words") else f"The original is still on the {CALLED.get(split(j['from'])[0], 'other device')}."), COLD, 8)
            elif j["state"] == "failed":
                self.say(f"{name}: {safe(j.get('words') or 'the copy broke off.')} J, then G tries it again.", RED, 12)
            else:
                self.say(f"Stopped. Nothing of {name} was left behind. In the copies (J), G begins it again.")
            for p in self.panes:                # a folder that is open here got something
                if j["state"] == "done" and p.at and p.hits is None and self.view != "home" and p.at.rstrip("/") in (above(str(j.get("at") or ""))[0].rstrip("/"), str(j.get("to", "")).rstrip("/")):
                    self.stale.setdefault(id(p), max(time.monotonic(), self.stale_at + 1.5))
        self.taken()
        for old in sorted((i for i in self.jobs if self.jobs[i]["state"] not in BUSY), key=lambda i: self.jobs[i].get("ended") or 0)[:-40]:
            del self.jobs[old]

    def look_again(self):
        """What is due by now: folders that got something, and the next files of a long row."""
        now = time.monotonic()
        for p in self.panes:
            if now >= self.stale.get(id(p), now + 1) and not p.loading:
                del self.stale[id(p)]
                self.stale_at = now
                if p.hits is None and not (self.sheet and self.sheet.change) and self.view != "home":
                    self.visit(p, p.at)
        if self.backlog and now >= self.next_try:
            self.send()

    def busy(self):
        return [j for j in self.jobs.values() if j["state"] in BUSY]

    # ---- folders
    def visit(self, pane, at, name=None):
        """Opens a folder on this side."""
        same_ = at == pane.at
        if pane.at and pane.item() and pane.hits is None:
            pane.last.pop(pane.at, None)        # the latest one stands last
            pane.last[pane.at] = shown(pane.item()), pane.top
        if not same_:
            pane.marks, pane.items, pane.shown, pane.info, pane.cursor, pane.top = set(), [], [], {}, 0, 0
        pane.halt.set(); pane.halt = halt = threading.Event()
        pane.at, pane.find, pane.hits, pane.trouble, pane.loading, pane.everywhere, pane.fresh = at, "", None, None, time.monotonic(), False, False
        pane.turn += 1
        turn, sort, down = pane.turn, pane.sort, pane.down
        pane.want = name or pane.last.get(at, (None,))[0]

        def page(first):
            def then(got, bad):
                if turn != pane.turn:
                    return
                if bad:
                    pane.loading, pane.trouble = 0, bad if not first else pane.trouble
                    if first:
                        self.oops(bad)
                    return
                items = [i for i in got.get("items", []) if i.get("name")]
                if not first:
                    pane.info, pane.at = got, got.get("at") or at
                    known = {pane.place(i): i for i in items}       # at the top the usual folders come first, wherever they really are
                    pane.quick = {q["at"]: {**known.get(q["at"], {}), **q, "kind": "folder"} for q in got.get("quick") or [] if q.get("at")}
                    pane.items = [*pane.quick.values(), *({**d, "kind": "disk"} for d in got.get("disks") or []), *(i for i in items if pane.place(i) not in pane.quick)]
                else:
                    pane.items += [i for i in items if pane.place(i) not in pane.quick]
                old = pane.item()
                pane.sift()
                if pane.want:
                    n = next((n for n, i in enumerate(pane.shown) if pane.want in (i["name"], shown(i))), None)
                    if n is not None:
                        pane.cursor, pane.want = n, None
                    elif not first:
                        pane.cursor = 0
                elif old:
                    pane.cursor = next((n for n, i in enumerate(pane.shown) if i is old), 0)
                if pane.tail:                   # End was pressed before all of it was here
                    pane.cursor = max(0, len(pane.shown) - 1)
                there = first + len(got.get("items", []))
                if got.get("items") and there < got.get("total", 0) and there < 50000:
                    page(there)
                else:
                    pane.loading, pane.want = 0, None
                    pane.marks &= {pane.place(i) for i in pane.items}
            self.go(lambda: self.look.list(at, first=first, most=1000, sort=sort, down=down) if not halt.is_set() else {}, then)
        page(0)

    def enter(self, pane):
        item = pane.item()
        if not item:
            return
        if is_folder(item):
            self.visit(pane, pane.place(item))
        else:
            self.look_at(pane, pane.cursor)

    def leave(self, pane):
        """One up. From the top to the devices."""
        if pane.hits is not None or pane.find:
            pane.halt.set(); pane.hits, pane.find, pane.loading, pane.everywhere = None, "", 0, False
            pane.turn += 1
            pane.sift()
            if pane.fresh:                      # the search came before any folder
                pane.fresh = False
                self.show_home()
            return
        up, name = above(pane.at)
        if not up:
            self.show_home(split(pane.at)[0])
        else:
            self.visit(pane, up, name)

    def show_home(self, head=""):
        if head in ORDER:
            self.pick = ORDER.index(head)
        self.view, self.born = "home", time.monotonic()
        self.ask_devices()

    def device(self, n):
        """1, 2, 3: that device on this side. 4: what has passed through."""
        if n == 3:
            return self.show_book()
        head = ORDER[n]
        if head not in self.devices:
            if self.away:
                return self.oops(self.away)
            words = "Open Legion in the Start menu and pick 1, that shows the code." if self.me == "box" else "On the PC, Legion in the Start menu links it."
            return self.say(f"The {CALLED[head]} isn't linked yet. {words}", RED, 10)
        pane = self.panes[self.active]
        fresh = self.view == "home" and not any(p.items or p.trouble or p.loading for p in self.panes)
        if fresh:
            self.active, pane = 0, self.panes[0]
        self.view, self.pick = "files", n
        self.call(head)
        if fresh and self.panes[1].at:
            self.visit(self.panes[1], self.panes[1].at)
        if not pane.at or split(pane.at)[0] != head or pane.trouble or not pane.items:
            self.visit(pane, next((at for at in reversed(pane.last) if split(at)[0] == head), f"{head}:/"))

    def search(self, pane, words, everywhere=False):
        """By name: below this folder, or on every device that is on. The hits come in one after the other."""
        if not words.strip():
            pane.find = ""; pane.sift()
            return
        wish = Wish(words)
        pane.halt.set(); pane.halt = halt = threading.Event()
        pane.turn += 1
        turn, ats = pane.turn, [f"{h}:/" for h in self.goals() if self.devices[h].get("state") == "on" and (not wish.heads or h in wish.heads)] if everywhere else [pane.at]
        pane.find, pane.wish, pane.hits, pane.shown, pane.cursor, pane.top, pane.trouble, pane.loading, pane.everywhere = wish.words, str(wish), [], [], 0, 0, None, time.monotonic(), everywhere
        pane.marks, pane.info, pane.arranged, open_ = set(), {**pane.info, "looked": 0}, False, set(ats)
        silent = [f"the {CALLED[h]}" for h in ORDER if h in self.devices and f"{h}:/" not in open_ and (not wish.heads or h in wish.heads)] if everywhere else []
        looked = {}

        def add_(at, got, bad):
            if turn != pane.turn:
                return
            if got:
                looked[at] = max(looked.get(at, 0), got.get("looked") or 0)
                pane.info["looked"] = sum(looked.values())
                pane.hits += got["hits"]
                pane.sift()
                if got.get("cut"):
                    self.say("These are the first 1,000. More words find it sooner.")
                return
            open_.discard(at)
            if bad and everywhere:
                silent.append(f"the {CALLED[split(at)[0]]}")
            if open_:
                return
            pane.loading = 0
            if bad and not everywhere:
                return self.oops(bad)
            left_ = f" Not looked at: {' and '.join(silent)}." if silent else ""
            self.say((f"{count(len(pane.hits), 'hit')} for {wish}." if pane.hits else none(wish, everywhere)) + left_, SKIN, 8)

        def run(at):
            try:
                for got in wish.ask(self.look, at):
                    if halt.is_set() or self.bye.is_set():
                        return
                    self.done.put((lambda *_, got=got: add_(at, got, None), (None, None))); self.term.wake()
                self.done.put((lambda *_: add_(at, None, None), (None, None)))
            except Exception as problem:
                bad = trouble(problem, self.look)
                self.done.put((lambda *_: add_(at, None, bad), (None, None)))
            self.term.wake()
        for at in ats:
            threading.Thread(target=run, args=(at,), daemon=True).start()
        if not ats:
            pane.loading = 0
            self.say(f"Not looked at: {' and '.join(silent)}." if silent else none(wish, everywhere), SKIN, 8)

    def find_all(self):
        """One question to every device."""
        def go(words):
            if not words.strip():
                return
            pane = self.panes[self.active]
            for p in self.panes:
                if not p.at:
                    p.at = f"{self.me}:/"
                if p is not pane and not (p.items or p.trouble or p.loading):
                    self.visit(p, p.at)
            pane.fresh = not pane.items
            self.view = "files"
            for h in self.goals():
                self.calls.pop(h, None); self.call(h)
            self.search(pane, words, True)
        self.sheet = Sheet("Find on every device", ["A name, or parts of it, in any order.", "Or as you'd say it: clip from yesterday, over 1 GB, on the Thor"], line="", done=go, note=", ".join(CALLED[h] for h in ORDER if self.devices.get(h, {}).get("state") == "on") + ": all their folders.", low=True)

    # ---- copying
    def goals(self, away_from=""):
        return [h for h in ORDER if h in self.devices and h != away_from and self.devices[h].get("state") not in ("closed", "old")]

    def copy(self, pane, items, to=None):
        """To the other side, or to where the owner says."""
        if not items:
            return self.say("There is nothing to copy here.")
        items = [i for i in items if i.get("kind") != "disk"]
        if not items:
            return self.say("That's a whole disk. Open it and pick what you want.")
        other = self.panes[1 - self.panes.index(pane)]
        ats = [pane.place(i) for i in items]
        if to is None:
            if not other.at or other.trouble or other.at == pane.at or other.hits is not None:
                return self.copy_to(pane, items)
            to = other.at
        pane.marks -= set(ats)
        what = shown(items[0]) if len(ats) == 1 else count(len(ats), "file" if not any(map(is_folder, items)) else "thing")

        self.backlog += [(at, to) for at in ats]
        self.send()
        self.say(f"Copying {what} to {trail(to) if to[-1:] != ':' else CALLED[split(to)[0]]}. You can go on here.", SKIN)

    def send(self):
        """Hands over what is to be copied, up to 100 at once and never too many: the mother box takes 300 at most."""
        if not self.backlog or self.sending or len(self.busy()) > 100:
            return
        to = self.backlog[0][1]
        some = [at for at, goal in itertools.takewhile(lambda b: b[1] == to, self.backlog[:100])]
        self.sending = True

        def then(got, bad):
            self.sending = False
            if bad and bad.what in ("busy", "many"):
                self.next_try = time.monotonic() + 2
                return
            del self.backlog[:len(some)]
            if bad:
                left_, self.backlog = len(self.backlog), []
                self.oops(bad)
                if left_:
                    self.say(f"{bad.words} {count(left_, 'more file')} didn't begin either.", RED, 12)
                return
            self.letter(got)
            for j in got:
                self.jobs.setdefault(j["id"], {**j, "told": time.monotonic()})
        self.go(lambda: self.look.copy(some, to, by="terminal"), then)

    def copy_to(self, pane, items):
        other = self.panes[1 - self.panes.index(pane)]
        options = [(f"{CALLED[h]}: its folder for Legion", lambda h=h: self.copy(pane, items, f"{h}:")) for h in self.goals(split(pane.place(items[0]))[0])]
        if other.at and not other.trouble and other.at != pane.at and other.hits is None:
            options.insert(0, (f"The other side: {trail(other.at, 40)}", lambda: self.copy(pane, items, other.at)))
        name = shown(items[0]) if len(items) == 1 else count(len(items), "thing")
        self.sheet = Sheet("Copy to", [f"Where should {squeeze(name, 40)} go?"], options, note="It's a copy. The original stays where it is.")

    def take(self, pane, items):
        """Puts files on the clipboard, for Ctrl+V in Explorer. What lies on another device is copied to this PC first."""
        if not self.clip:
            return self.say("That's for the PC, where Ctrl+V in Explorer puts them down.")
        ats = [pane.place(i) for i in items if i.get("kind") != "disk"][:100]
        if not ats:
            return self.say("There is nothing to take here.")
        what = shown(items[0]) if len(ats) == 1 else count(len(ats), "thing")

        def there(paths):
            def then(got, bad):
                self.oops(bad) if bad else self.say(f"{what}: Ctrl+V in Explorer puts {'it' if len(ats) == 1 else 'them'} down now, wherever you want.", COLD, 12)
            self.go(lambda: self.clip.put(paths), then)
        if split(ats[0])[0] == self.me:
            return there([self.look.path(at) for at in ats])

        def begun(got, bad):
            if bad:
                return self.oops(bad)
            self.taking = {"ids": {j["id"] for j in got}, "then": there}
            self.letter(got)
            for j in got:
                self.jobs.setdefault(j["id"], {**j, "told": time.monotonic()})
            self.taken()
        pane.marks -= set(ats)
        self.say(f"Fetching {what} for Explorer. I'll say when it's ready.", SKIN)
        self.go(lambda: self.look.copy(ats, f"{self.me}:", by="terminal"), begun)

    def taken(self):
        """Whether everything that is wanted for Explorer is here."""
        if self.taking and all(self.jobs.get(i, {"state": "stopped"})["state"] not in BUSY for i in self.taking["ids"]):
            jobs, self.taking, then = [self.jobs[i] for i in self.taking["ids"] if i in self.jobs], None, self.taking["then"]
            if paths := [self.look.path(j["at"]) for j in jobs if j["state"] == "done" and j.get("at")]:
                then(paths)

    def bring(self, ways, ask=True):
        """Files of this device, from Explorer or dragged in, go to the folder that is open here, or to the chosen device."""
        ways = [p for p in ways if os.path.isabs(p) and os.path.exists(p)]
        if not ways:
            return False
        if self.view == "files":
            goal = self.panes[self.active]
            if split(goal.at)[0] == self.me:
                goal = self.panes[1 - self.active]
            to = "" if not goal.at or goal.trouble or goal.hits is not None else goal.at
        else:
            there = [h for h in self.goals(self.me)]
            to = f"{next((h for h in there if h == ORDER[self.pick % 3]), there[0])}:" if there else ""
        if not to:
            return bool(self.say("Open a folder of another device first, that's where it goes."))

        def yes():
            def then(got, bad):
                if bad:
                    return self.oops(bad)
                self.letter(got)
                for j in got:
                    self.jobs.setdefault(j["id"], {**j, "told": time.monotonic()})
                self.say(f"Copying {what} to {where}.", SKIN)
            self.go(lambda: self.look.copy([self.look.place(p) for p in ways[:100]], to, by="terminal"), then)
        what = safe(os.path.basename(ways[0].rstrip("/\\"))) if len(ways) == 1 else count(len(ways[:100]), "thing")
        where = trail(to) if to[-1:] != ":" else "the " + CALLED[split(to)[0]]
        if ask:
            self.sheet = Sheet("Copy it?" if len(ways) == 1 else "Copy them?", [f"{squeeze(what, 60)}", f"to {squeeze(where, 60)}"], [("Yes, copy it" if len(ways) == 1 else "Yes, copy them", yes), ("No", lambda: None)])
        else:
            yes()
        return True

    def paste(self):
        """V: what was copied in Explorer."""
        if not self.clip:
            return self.say("That's for the PC: it copies what you copied in Explorer.")

        def then(got, bad):
            if bad:
                return self.oops(bad)
            if not got:
                self.say("There are no files on the clipboard. Mark some in Explorer and press Ctrl+C there.")
            else:
                self.bring(got, False)
        self.go(self.clip.get, then)

    def new_folder(self, pane):
        if not pane.at or pane.trouble or pane.hits is not None:
            return self.say("Open a folder first.")

        def done(name):
            def then(got, bad):
                if bad:
                    return self.oops(bad)
                self.say(f"{safe(got['name'])} is there.", COLD)
                self.visit(pane, pane.at, got["name"])
            if name.strip():
                self.go(lambda: self.look.folder(pane.at, name.strip()), then)
        self.sheet = Sheet("New folder", [f"In {trail(pane.at, 48)}"], line="", done=done)

    def stop(self, job):
        def then(got, bad):
            if bad:
                return self.oops(bad)
            self.ended[job["id"]] = time.monotonic()
            self.moved([got] if isinstance(got, dict) and got.get("id") else [])
        self.go(lambda: self.look.stop(job["id"]), then)

    def again(self, job):
        """A copy that broke off goes on."""
        if job["state"] not in ("failed", "stopped"):
            return self.say("That one is still under way." if job["state"] in BUSY else "That one has arrived.", SKIN, 3)

        def then(got, bad):
            if bad:
                return self.oops(bad)
            self.jobs[got["id"]] = {**got, "told": time.monotonic()}
            self.past[got["id"]] = job.get("ended"); self.ended.pop(got["id"], None)
            self.say(f"{shown(got)} goes on.", SKIN)
        self.go(lambda: self.look.again(job["id"]), then)

    # ---- opening on this device
    def open_here(self, at, name, size=0):
        """With the program that belongs to it. From another device it is fetched first, into a folder that empties itself."""
        if runs(name):
            return self.say(f"{squeeze(safe(name), 40)} could start something, so I don't open it. C copies it.", RED, 10)
        if self.opening:
            return self.say("One is on its way already.")
        head = split(at)[0]

        def do():
            if head == self.me:
                return self.look.path(at)
            folder = own_folder()
            path = os.path.join(folder, line_().clean(name))
            self.look.save(at, path, tell)
            return path

        def tell(done, whole):
            if self.opening:
                self.opening = {**self.opening, "done": done, "size": whole or size}
                self.term.wake()
            return not (self.bye.is_set() or self.opening is None)

        def then(path, bad):
            stopped, self.opening = self.opening is None, None
            if stopped:
                return self.say("Stopped.")
            if bad:
                return self.oops(bad)
            if runs(path):                      # the name it really has now
                return self.say("That could start something, so I don't open it.", RED)
            try:
                start(path)
                self.say(f"{squeeze(safe(name), 50)} is open" + (" on this PC." if self.me == "box" else "."), COLD)
                if not self.warned and (words := only_copy(at, name, self.me)):
                    self.warned = True
                    if self.sheet:              # something is being asked just now
                        self.say(" ".join(words), COLD, 20)
                    else:                       # the program lies in front now, so it stays until somebody has read it
                        self.sheet = Sheet(words[0].rstrip("."), words[1:])
            except OSError:
                self.say("There is no program here for this kind of file.", RED)
        self.opening = {"name": shown({"name": name}), "done": 0, "size": size}
        self.go(do, then)

    # ---- looking at a file
    def look_at(self, pane, n):
        item = pane.shown[n]
        if self.peek:
            self.peek["halt"].set()
        halt = threading.Event()
        self.view = "look"
        self.peek = p = {"pane": pane, "n": n, "item": item, "at": pane.place(item), "halt": halt, "kind": "", "since": time.monotonic(), "data": None, "text": None, "lines": [], "top": 0, "more": 0,
                         "dots": None, "for": None, "words": "", "small": False, "inside": None, "drawing": False, "size": item.get("size") or 0, "got": 0, "stamp": ""}
        if item.get("cloud") and not item.get("asked"):
            p["kind"], p["words"] = "card", "It lies in OneDrive and isn't on the PC yet. F fetches it."
            return
        self.fetch(p)

    def fetch(self, p):
        """What is needed to show it, no more."""
        at, halt, kind_, size, what = p["at"], p["halt"], p["item"].get("kind"), p["size"], ending(p["item"]["name"])
        picture = what in ("jpg", "jpeg", "jfif", "png", "gif", "bmp", "dib")

        def tell(**new):
            def then(_, __):
                if self.peek is p:
                    p.update(new)
            self.done.put((then, (None, None))); self.term.wake()

        def do():
            if halt.wait(.09):                  # flipping quickly through many asks for none of them
                return
            if kind_ == "picture" or kind_ == "video" or picture:
                small = None
                with contextlib.suppress(line_().No):
                    small = self.look.small(at)
                if small and not halt.is_set():
                    tell(data=small, small=True, kind="picture")
                if picture and size <= 48 << 20 and not (small and kind_ == "video"):
                    data = bytearray()
                    for block in self.look.stream(at):
                        if halt.is_set() or self.bye.is_set():
                            return
                        data += block
                        if len(data) > 48 << 20:
                            raise Trouble("big", "This picture is too big to be drawn here.")
                        if not small:
                            tell(got=len(data))
                    tell(data=bytes(data), small=False, kind="picture", dots=None if not small else p["dots"], words="")
                elif not small:
                    tell(kind="card", words="This picture is too big to be drawn here." if picture else "" if kind_ == "video" else "This kind of picture can't be drawn in a terminal.")
                return
            if what in ("zip", "cbz") and size > 20:
                with contextlib.suppress(Exception):
                    inside = zipped(self.look, at, size, halt)
                    return tell(kind="card", inside=inside)
            if kind_ in ("text", "document", "other", "file", "program", None) or KIND.get(what) == "document":
                data, info = self.look.read(at, 0, 1 << 18)
                text = words_in(data, len(data) >= info["size"])
                if text is not None and (text or not info["size"]):
                    return tell(kind="text", text=text, raw=data, stamp=info.get("stamp", ""), more=info["size"] - len(data), size=info["size"], **{"for": None})
            tell(kind="card")

        def then(_, bad):
            if self.peek is p and bad and not halt.is_set():
                p["kind"] = p["kind"] or "card"
                p["words"] = bad.words
        self.go(do, then)

    def read_on(self, p):
        """The next piece of a long text, when the end comes into sight."""
        if p["more"] <= 0 or p.get("reading") or len(p["raw"]) >= READ:
            return
        p["reading"] = True

        def then(got, bad):
            p["reading"] = False
            if bad:
                p["more"] = 0
                return self.oops(bad)
            data, info = got
            p["raw"] += data; p["more"] = info["size"] - len(p["raw"]) if data else 0
            p["text"], p["for"] = words_in(p["raw"], p["more"] <= 0) or p["text"], None
        self.go(lambda: self.look.read(p["at"], len(p["raw"]), 1 << 19, p["stamp"]), then)

    def next_look(self, step):
        p, pane = self.peek, self.peek["pane"]
        n = p["n"] + step
        while 0 <= n < len(pane.shown) and is_folder(pane.shown[n]):
            n += step
        if 0 <= n < len(pane.shown):
            pane.cursor = n
            self.look_at(pane, n)
        else:
            self.say("That was the last one." if step > 0 else "That was the first one.", SKIN, 3)

    def end_look(self):
        if self.peek:
            self.peek["halt"].set()
        self.view, self.peek = "files", None

    # ---- what has passed through Legion
    def show_book(self, **change):
        b = self.book or {"rows": [], "entries": [], "cursor": 0, "top": 0, "words": "", "head": 0, "way": 0, "kind": 0, "turn": 0, "says": "", "late": 0, "more": False, "trouble": None, "loading": 0}
        b.update(change)
        b.update(turn=b["turn"] + 1, loading=time.monotonic(), entries=[], rows=[], cursor=0, top=0, trouble=None)
        self.book, self.view = b, "book"
        self.more_book()

    def more_book(self):
        b, turn = self.book, self.book["turn"]
        ask = {"most": 200, "before": min((e["n"] for e in b["entries"]), default=None), "words": b["words"], "head": ("", *ORDER, "phone")[b["head"]], "way": WAYS[b["way"]][0] if b["head"] else "", "kind": ("", *FILTER)[b["kind"]]}
        b["loading"] = b["loading"] or time.monotonic()

        def then(got, bad):
            if self.book is not b or b["turn"] != turn:
                return
            b["loading"] = 0
            if bad:
                b["trouble"] = bad
                return
            b.update(says=safe(got.get("says", "")), late=got.get("late") or 0, more=bool(got.get("more")), total=got.get("total", 0))
            b["entries"] += got.get("entries", [])
            b["rows"], last = [], None
            for e in b["entries"]:
                if (d := day(e.get("time"))) != last:
                    b["rows"].append(d); last = d
                b["rows"].append(e)
            self.book_to(b["cursor"])
        self.go(lambda: self.look.ledger(**ask), then)

    def book_to(self, n, step=1):
        """The cursor never stands on a day."""
        b = self.book
        rows = b["rows"]
        n = max(0, min(len(rows) - 1, n))
        while 0 <= n < len(rows) and isinstance(rows[n], str):
            n += step
        if not 0 <= n < len(rows):
            n = next((n for n, r in enumerate(rows) if not isinstance(r, str)), 0)
        b["cursor"] = n
        if b["more"] and not b["loading"] and n > len(rows) - 60:
            self.more_book()

    def book_entry(self, e):
        """Where is it now?"""
        def show(end):
            def then(got, bad):
                if bad:
                    return self.oops(bad)
                pane = self.panes[self.active]
                self.view = "files"
                other = self.panes[1 - self.active]
                if not other.items and other.at:
                    self.visit(other, other.at)
                if is_folder(got):
                    self.visit(pane, got["at"])
                else:
                    up, name = above(got["at"])
                    self.visit(pane, up or got["at"], name)
            self.go(lambda: self.look.where(e["id"], end), then)
        options = []
        if e.get("to_at"):
            options.append((f"Show it on the {CALLED.get(e.get('to'), 'device')}", lambda: show("to")))
        if e.get("from_at"):
            options.append((f"Show it where it came from, on the {CALLED.get(e.get('from'), 'device')}", lambda: show("from")))
        lines = [safe(told(e)), " ".join(filter(None, [big(e.get("size")), f"in {count(e['files'], 'file')}" if (e.get("files") or 1) > 1 else ""]))]
        lines += [f"To: {trail(e['to_at'], 60)}"] if e.get("to_at") else []
        self.sheet = Sheet("Passed through Legion", [t for t in lines if t], options, note="" if options else "Nobody told where it lies.")

    def clear_book(self):
        def yes():
            def then(got, bad):
                if bad:
                    return self.oops(bad)
                self.say(got if isinstance(got, str) else (got or {}).get("words") or "The list is empty. No file was touched.", COLD)
                self.show_book()
            self.go(self.look.clear, then)
        self.sheet = Sheet("Clear the list?", ["All entries go, on every device. No file is touched."], [("No, keep it", lambda: None), ("Yes, clear the list", yes)])


FILTER = ("picture", "video", "sound", "document", "archive", "folder", "other")


def told(entry):
    """One line of the list, in words."""
    legion = line_()
    if hasattr(legion, "said"):
        with contextlib.suppress(Exception):
            return legion.said(entry)
    return f"{entry.get('say', '')}, {day(entry.get('time')).lower()} {oclock(clock(entry.get('time')) or time.localtime(0))}"


def own_folder():
    """Where files from other devices wait while they are open here. What is older than a day goes."""
    top = os.path.join(tempfile.gettempdir(), "Legion looking")
    os.makedirs(top, mode=0o700, exist_ok=True)
    if not WINDOWS and (os.stat(top).st_uid != os.getuid() or os.path.islink(top)):
        return tempfile.mkdtemp(prefix="legion-")
    with contextlib.suppress(OSError):
        for name in os.listdir(top):
            old = os.path.join(top, name)
            with contextlib.suppress(OSError):
                if time.time() - os.path.getmtime(old) > 86400:
                    shutil.rmtree(old, ignore_errors=True)
    return tempfile.mkdtemp(dir=top)


def only_copy(at, name, me):
    """What has to be said of a file from another device that was opened here. Nobody changes a picture or a film."""
    if split(at)[0] == me or kind(name) in ("picture", "video"):
        return ()
    return "This is a copy.", f"What you change in it stays on this {'PC' if me == 'box' else CALLED[me].split()[-1]} and is gone after a day.", "Save it somewhere else to keep it."


def start(path):
    """With the program that belongs to it."""
    if opener := os.environ.get("LEGION_OPENER"):       # tests
        subprocess.Popen([opener, path], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    elif WINDOWS:
        os.startfile(path)
    else:
        subprocess.Popen(["xdg-open", path], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)


def zipped(look, at, size, halt):
    """What is in a .zip: only its list of contents comes over the line."""
    import io
    import zipfile

    class Far(io.RawIOBase):
        def __init__(self):
            self.pos, self.kept = 0, {}

        def seekable(self):
            return True

        def readable(self):
            return True

        def tell(self):
            return self.pos

        def seek(self, n, how=0):
            self.pos = n + (0, self.pos, size)[how]
            return self.pos

        def read(self, n=-1):
            n = size - self.pos if n is None or n < 0 else min(n, size - self.pos)
            out = b""
            while n > 0:
                if halt.is_set():
                    raise OSError
                block = self.pos >> 17
                if block not in self.kept:
                    if len(self.kept) > 64:
                        raise OSError
                    self.kept[block] = look.read(at, block << 17, 1 << 17)[0]
                piece = self.kept[block][self.pos - (block << 17):][:n]
                if not piece:
                    break
                out += piece; self.pos += len(piece); n -= len(piece)
            return out
    with zipfile.ZipFile(Far()) as z:
        all_ = z.infolist()
        return [(safe(i.filename), i.file_size) for i in all_[:500]], len(all_), sum(i.file_size for i in all_)


class Beat:
    """Sends pictures to the terminal, and never more than it can show: after each one it is asked whether it has got there. LEGION_NUMBERS=<file> writes down how that went."""
    def __init__(self, term):
        self.term, self.last, self.open, self.answers, self.missed, self.until, self.took, self.born = term, -99, collections.deque(), None, 0, 0, collections.deque(maxlen=20000), time.monotonic()

    def ready(self, now):
        if self.open and now - self.open[0][0] > 1:    # it doesn't answer such questions, or it has got stuck
            self.missed += 1
            self.answers = bool(self.answers) and self.missed < 3
            self.open.clear()
        return len(self.open) < 2 and now >= self.until

    def write(self, out, began):
        if not out:
            return
        self.last, ask = began, self.answers is not False
        made = time.monotonic()
        self.term.write("\x1b[?2026h" + out + "\x1b[?2026l" + (STILL if ask else ""))
        end = time.monotonic()
        self.until = end + min(.5, (end - made) / 2)            # a slow one gets time for the keys in between
        self.took.append([made, made - began, end - made, 0, len(out)])
        if ask:
            self.open.append(self.took[-1])

    def still(self):
        self.answers, self.missed = True, 0
        if self.open:
            one = self.open.popleft()
            one[3] = time.monotonic() - one[0]

    def numbers(self, path, about):
        """What each picture cost: to make, to hand over, until the terminal had shown it."""
        some = list(self.took)
        if not some:
            return
        long_ = max(.001, some[-1][0] - some[0][0])
        def say(what, values, unit, times):
            values = sorted(v * times for v in values)
            return f"{what}: {values[len(values) // 2]:.1f} {unit} in the middle, {values[len(values) * 95 // 100]:.1f} for the slowest twentieth, {values[-1]:.1f} at most"
        gaps = [b[0] - a[0] for a, b in zip(some, some[1:])]
        with open(path, "a", encoding="utf-8") as f:
            f.write("\n".join([f"{time.strftime('%H:%M:%S')}  {about}", f"{len(some)} pictures in {long_:.0f} s: {len(some) / long_:.1f} a second, {sum(o[4] for o in some) / long_ / 1000:.0f} kB a second, {100 * time.process_time() / max(.001, time.monotonic() - self.born):.1f} % of a core",
                               say("made in", [o[1] for o in some], "ms", 1000), say("handed over in", [o[2] for o in some], "ms", 1000), say("shown after", [o[3] for o in some if o[3]] or [0], "ms", 1000),
                               say("size", [o[4] for o in some], "kB", .001), say("from one to the next", gaps or [0], "ms", 1000), ""]) + "\n")


class App(Work):
    """What is to be seen, and what the keys and the mouse do."""

    # ---- small things to draw with
    def spot(self, x, y, w, h, do):
        """Something the mouse can hit. do(button, x, y)."""
        self.spots.append((x, y, w, h, do))

    def middle(self, y, text, ink=BONE, how=0, x=0, w=None, back=None):
        w = self.screen.w if w is None else w
        text = cut(text, w)
        return self.screen.put(x + (w - long(text)) // 2, y, text, ink, back, how, x + w)

    def rule(self, x, y, w, ink=LINE):
        self.screen.put(x, y, "─" * w, ink)

    def since(self):
        return time.monotonic() - self.born

    # ---- everything
    def draw(self):
        s = self.screen
        s.clear()
        self.spots = []
        w, h = s.w, s.h
        if w < 40 or h < 12:
            self.middle(h // 2, "A little bigger, please.", DUST)
            return
        self.top_line()
        moving = self.busy() or time.monotonic() - self.over_at < 6
        throne = self.view == "home" and self.has_throne()
        strip = 0 if throne else 7 if moving and h >= 28 else 6 if moving and h >= 24 else 5 if moving and h >= 16 or h >= 34 and self.view == "files" else 0
        self.body = 1, h - 3 - strip            # the first row and how many
        {"home": self.throne if throne else self.home, "files": self.files, "look": self.peeking, "book": self.booking, "jobs": self.copying}[self.view]()
        if strip:
            self.flight(h - 2 - strip, strip)
        if self.away and self.view != "home":
            self.gone_box()
        self.message(h - 2)
        self.keys_line(h - 1)
        if self.sheet:
            self.show_sheet()
        if self.drag and self.drag.get("moving"):
            x, y = self.pointer
            words = f" {squeeze(self.drag['what'], 30)} "
            s.put(min(x + 1, w - long(words)), y, words, BLACK, COLD, PICK)

    def top_line(self):
        s = self.screen
        s.fill(0, 0, s.w, 1, DEEP)
        x = s.put(0, 0, " LEGION ", BONE, BLOOD, BOLD | PICK)
        self.spot(0, 0, x, 1, lambda b, *_: self.show_home())
        now = "" if self.view == "home" or self.view == "files" and self.panes[self.active].everywhere else "book" if self.view == "book" else split(self.panes[self.active].at)[0]
        short = s.w < 120
        for n, head in enumerate((*ORDER, "book")):
            d = self.devices.get(head, {})
            words = f" {n + 1} " + ("Passed through" if head == "book" else CALLED[head]) + " "
            on = head == now
            begin = x
            x = s.put(x, 0, words, BONE if on else SKIN if d or head == "book" else DUST, WINE if on else None, BOLD | PICK if on else 0)
            if head != "book":
                state = d.get("state")
                x = s.put(x, 0, (ON if state == "on" else OFF) + " ", COLD if state == "on" else DUST, WINE if on else None)
                if state in ("on", "unlinked") and d.get("battery") is not None and not short:       # unlinked: only the Thor's app is. It says how full it is all the same
                    x = s.put(x, 0, f"battery {d['battery']} % ", RED if d["battery"] < 15 else DUST, WINE if on else None)
            self.spot(begin, 0, x - begin, 1, lambda b, *_, n=n: self.device(n))
            if x < s.w:
                x = s.put(x, 0, "│", LINE)

    def message(self, y):
        """What just happened, or what the cursor stands on."""
        s = self.screen
        if self.opening:
            o = self.opening
            part = f" {100 * o['done'] // o['size']} %" if o["size"] else ""
            return s.put(1, y, cut(f"Fetching {squeeze(o['name'], 40)}{part} to open it here. Esc stops.", s.w - 2), COLD)
        if self.note and time.monotonic() < self.note_until:
            return s.put(1, y, cut(self.note, s.w - 2), self.note_ink)
        if self.view == "home" and self.absent and not self.has_throne() and not self.away:
            return s.put(1, y, cut(f"Naberius is {THERE[self.absent]}. N calls him here.", s.w - 2), SKIN)
        if self.view == "files" and (i := self.panes[self.active].item()):
            p = self.panes[self.active]
            if marked := [i for i in p.items if p.place(i) in p.marks] if p.marks else []:
                return s.put(1, y, cut(f"{len(marked):,} marked" + (f", {big(sum(i.get('size') or 0 for i in marked))}" if any(i.get("size") for i in marked) else "") + ". C copies them.", s.w - 2), SKIN)
            said = " · ".join(filter(None, ["" if is_folder(i) else big(i.get("size")), self.full_time(i.get("time")), "also on the other side" if self.twin(i) in self.twins(p) else "", "lies in OneDrive, not on the PC" if i.get("cloud") else ""]))
            if self.panes[self.active].hits is not None:
                said = "in " + trail(above(self.panes[self.active].place(i))[0], max(20, s.w // 2 - 4)) + ". G goes there"
            x = s.put(1, y, squeeze(shown(i), max(10, s.w - long(said) - 5)), BONE)
            x = s.put(x + 2, y, said, DUST)
            if hint := self.lacking(p):
                if x + long(hint) + 4 < s.w:
                    s.put(s.w - long(hint) - 1, y, hint, COLD)
                    self.spot(s.w - long(hint) - 1, y, long(hint), 1, lambda *_: self.key("m"))

    def gone_box(self):
        """Over the lists, which may not be true any more."""
        s = self.screen
        lines = folded(self.gone_words("Enter"), min(60, s.w - 10)) + folded("What you see is from before. It goes on by itself when Legion is back.", min(60, s.w - 10))
        w, (top, room) = max(map(long, lines)) + 6, self.body
        x, y = (s.w - w) // 2, top + max(0, (room - len(lines) - 2) // 2)
        for n in range(top, top + room):        # the old lists step back
            s.tint(0, n, s.w, BLACK, mix(BLACK, DUST, .5))
        s.fill(x, y, w, len(lines) + 2, WINE)
        for n, line in enumerate(lines):
            self.middle(y + 1 + n, line, BONE if n == 0 else SKIN, PICK, x=x, w=w)
        self.spot(x, y, w, len(lines) + 2, lambda *_: self.key("enter"))

    def full_time(self, t):
        at = clock(t)
        return f"{day(t)}, {oclock(at)}" if t and at else ""

    KEYS = {
        "home": (("←→", "choose", "right"), ("Enter", "open", "enter"), ("Space", "call it", "space"), ("F", "find a file", "f"), ("4", "passed through", "4"), ("?", "all keys", "?"), ("Q", "quit", "q")),
        "files": (("Enter", "open", "enter"), ("C", "copy", "c"), ("Back", "up", "back"), ("Tab", "side", "tab"), ("/", "search", "/"), ("Space", "mark", "space"), ("S", "sort", "s"), ("O", "open here", "o"), ("F", "find everywhere", "f"), ("T", "copy to ...", "t"),
                  ("N", "new folder", "n"), ("?", "keys", "?"), ("Q", "quit", "q")),
        "look": (("←→", "next one", "right"), ("↑↓", "scroll", "pgdn"), ("O", "open here", "o"), ("C", "copy", "c"), ("Esc", "back", "esc"), ("Q", "quit", "q")),
        "book": (("Enter", "where is it", "enter"), ("/", "search", "/"), ("D", "device", "d"), ("I", "in or out", "i"), ("K", "kind", "k"), ("X", "clear", "x"), ("Esc", "back", "esc"), ("Q", "quit", "q")),
        "jobs": (("↑↓", "choose", "down"), ("X", "stop it", "x"), ("G", "go on", "g"), ("Esc", "back", "esc"), ("Q", "quit", "q"))}

    HITS = ("Enter", "open", "enter"), ("C", "copy", "c"), ("G", "go there", "g"), ("Esc", "back", "esc"), ("Space", "mark", "space"), ("Tab", "side", "tab"), ("S", "sort", "s"), ("O", "open here", "o"), ("?", "keys", "?"), ("Q", "quit", "q")

    def keys_line(self, y):
        s = self.screen
        s.fill(0, y, s.w, 1, DEEP)
        sheet = self.sheet
        keys = self.KEYS[self.view]
        if sheet:
            keys = (("Enter", "go on", "enter"), ("Esc", "leave it", "esc")) if sheet.line is not None else (("↑↓", "choose", "down"), ("Enter", "take it", "enter"), ("Esc", "leave it", "esc")) if sheet.options else (("Esc", "back", "esc"),)
        elif self.view == "files" and self.panes[self.active].hits is not None:
            keys = self.HITS
        elif self.view == "files" and self.jobs and (self.busy() or time.monotonic() - self.over_at < 60):
            keys = keys[:2] + (("J", "copies", "j"),) + keys[2:]
        elif self.view == "home" and self.pick < 3 and ORDER[self.pick] != self.me:
            keys = keys[:2] + (("S", "see its screen", "s"),) + keys[2:]
        if not sheet and self.view == "home" and any(e["state"] == "asking" for e in self.errands):
            keys = (("A", "answer", "a"),) + keys
        elif not sheet and self.view == "home" and self.absent:
            keys = (("N", "call him", "n"),) + keys
        elif not sheet and self.view == "look" and self.peek["kind"] != "text":
            keys = keys[:1] + keys[2:]
        need = [long(k) + long(t) + 4 for k, t, _ in keys]
        keep = list(range(len(keys)))
        while keep and sum(need[n] for n in keep) > s.w:        # the last two always stay: help and the way out
            del keep[-3 if len(keep) > 2 else -1]
        x = 0
        for n in keep:
            k, t, do = keys[n]
            begin = x
            x = s.put(s.put(x, y, f" {k}", BONE, WINE, BOLD | PICK), y, " ", BONE, WINE, PICK)
            x = s.put(x, y, f" {t} ", SKIN)
            self.spot(begin, y, x - begin, 1, lambda b, *_, do=do: self.key(do))

    # ---- the devices, and he in his cave
    def has_throne(self):
        return bool(self.cave and not self.absent and self.screen.w >= 96 and self.screen.h >= 27 and self.screen.colours and not self.screen.plain)

    def sleepy(self):
        return bool(self.away) or time.monotonic() - self.touched > CALM

    def throne(self):
        """The first page of a window with room: he sits there, and beside him stands what is going on."""
        s, (top, room), w, now = self.screen, self.body, self.screen.w, time.monotonic()
        wide_ = Picture.wide(self.cave, room, self.cell, w - 53)
        form = 0, top, wide_, room, self.cell, self.tall, self.over_it
        if not self.picture or self.picture.form != form:
            self.picture = Picture(self.cave, *form, s.code)
        s.live(self.picture, self.tale.now(now))
        self.spot(0, top, wide_, room, lambda *_: self.touch())
        side = min(84, w - wide_ - 3)
        x = wide_ + 2 + (w - wide_ - 3 - side) // 2
        wide_, end = side, x + side
        seals = bool(self.cell and lines_of("go"))
        tall = room >= 38 and seals
        high = 8 if tall else 4 if seals else 3
        # What it has to say comes first, then the copies, and what is left of the room goes to the list
        says = self.telling(wide_)
        jobs = [j for j in self.listed() if j["state"] in BUSY or now - self.over_at < 6 and j["state"] == "failed"][:3 if room >= 38 else 2]
        fixed = 3 + 1 + 3 * high + 2 + 1
        left_ = room - fixed - (len(says) + 1 if says else 0) - (2 * len(jobs) + 1 if jobs else 0)
        list_ = max(0, min(22 if room >= 38 else 6, left_ - 2, max(1, len(self.recent))))
        gap = max(0, left_ - list_)             # rows that nobody needs: first one above, then one under the devices
        y = top + (gap > 0) + (gap > 4)
        calling = [h for h in self.calls if now - self.calls[h] < 1.1]
        s.dots(x, y, title())
        if wide_ >= 53:
            s.dots(x + 37, y - 1, tiny(int(now * 7) if calling else 1, bool(calling)))
            if calling:
                s.dots(x + 48, y - 1, echo(now * .9 % 1, 2), (x + 48, top, 5, 4))
            self.spot(x + 37, y - 1, 15, 4, lambda *_: self.call_all())
        y += 4 + (gap > 2)
        for n, head in enumerate(ORDER):
            d, on = self.devices.get(head), self.pick == n and self.row is None
            good = (d or {}).get("state") == "on"
            if on:
                s.fill(x - 1, y, wide_ + 1, high, NIGHT)
                for k in range(high):
                    s.put(x - 1, y + k, "▌", RED)
            if seals:
                one = self.seal(head, high, good, on)
                s.picture(x + 1, y, one.cells, one.paint)
            at, row = x + (20 if tall else 12 if seals else 1), y + max(0, high - 4) // 2
            s.put(at, row, f" {n + 1}  {CALLED[head]} ", BONE if good or on else DUST, WINE if on else None, BOLD | PICK)
            said = self.about(head, d)
            if not seals and len(said) == 3:    # without them the names have the room, and the rest stands in two lines
                said = [((said[0][0], said[0][1]), (" · " + said[1][0], said[1][1])), (said[2],)]
            else:
                said = [(one,) for one in said]
            for k, line in enumerate(said):
                c = at + 1
                for words, colour in line:
                    c = s.put(c, row + 1 + k, words, colour, end=end)
            self.spot(x - 1, y, wide_ + 1, high, lambda b, *_, n=n: self.device(n) if self.pick == n else self.choose(n))
            y += high + (n < 2)
        y += (gap > 1) + (gap > 3)
        for words, ink, do in says:
            s.put(x, y, words, ink, end=end)
            self.spot(x, y, wide_, 1, lambda *_, do=do: self.key(do))
            y += 1
        y += bool(says)
        for j in jobs:
            route = " ► ".join(CALLED.get(split(j[k])[0], "?") for k in ("from", "to"))
            s.put(x, y, squeeze(shown(j), max(8, wide_ - long(route) - 2)), BONE, None, BOLD)
            s.put(end - long(route), y, route, DUST)
            self.progress(j, x, y + 1, wide_)
            self.spot(x, y, wide_, 2, lambda *_: self.show_jobs())
            y += 2
        y += bool(jobs)
        on = self.pick == 3 and self.row is None
        self.rule(x, y, wide_)
        s.put(x + 1, y, " 4  Passed through Legion ", BONE if on else SKIN, WINE if on else BLACK, BOLD | PICK if on else 0)
        self.spot(x, y, wide_, 1, lambda *_: self.device(3))
        if not self.recent and list_ > 0:
            s.put(x, y + 1, cut("Nothing yet. What you copy or send shows up here." if self.known else "", wide_), DUST)
        self.lines = list_
        for n, e in enumerate(self.recent[:list_]):
            y += 1
            if self.row == n:
                s.fill(x - 1, y, wide_ + 1, 1, WINE)
                s.put(x - 1, y, "▌", RED)
            a, b = (CALLED.get(e.get(k), "?") for k in ("from", "to"))
            way = long(a) + long(b) + 3
            s.put(x, y, pad(when(e.get("time")), 8, True), DUST)
            s.put(x + 9, y, FOLDER if (e.get("files") or 1) > 1 or e.get("kind") == "folder" else SIGN.get(kind(e.get("name", "")), DOT), BLOOD)
            s.put(x + 11, y, squeeze(shown(e), max(8, wide_ - way - 13)), SKIN if e.get("state") == "done" else DUST)
            k = s.put(end - way, y, a, FIRE.get(e.get("from"), FIRE["thor"])[2])
            s.put(s.put(k, y, " ► ", DUST), y, b, SKIN)
            self.spot(x, y, wide_, 1, lambda *_, e=e: self.book_entry(e))

    def seal(self, head, rows, good, on=False):
        """The mark of a device in all its dots, as high as so many rows."""
        key = head, rows, good, on, self.cell
        if key not in self.fine_marks:
            k, ground = 3 if rows > 5 else 2, NIGHT if on else BLACK
            size = rows * self.cell[1] // k // 2 * 2 - 1
            self.fine_marks[key] = Dots(mark(head, size, (BONE if on else SKIN) if good else mix(BLACK, DUST, .5), BLOOD if good else mix(BLACK, BLOOD, .4), ground), self.cell, k, ground)
        return self.fine_marks[key]

    def telling(self, w):
        """What somebody should know who only opens the window: (words, colour, the key that answers it)."""
        if self.away:
            return [(line, RED, "enter") for line in folded(self.gone_words("Enter"), w)[:3]]
        if ask := next((e for e in self.errands if e["state"] == "asking" and e.get("question")), None):
            return [("The mother box asks. A answers.", RED, "a")] + [(line, BONE, "a") for line in folded(safe(str(ask["question"].get("what", ""))), w)[:3]]
        absent = [(cut(f"Naberius is {THERE[self.absent]}. N calls him here.", w), SKIN, "n")] if self.absent else []
        if at := [e for e in self.errands if e["state"] == "working"]:
            return [(cut(f"The mother box is at it: \"{safe(str(at[0].get('words', '')))}\"", w), SKIN, "")] + absent
        return absent

    def gone_words(self, key):
        """Why there is nothing to see, and what helps."""
        return f"Legion isn't running on this PC. {key} starts it." if WINDOWS and self.away.words == START else self.away.words

    def reply(self):
        """Answers what the mother box asks, as "legion answer" does."""
        ask = next((e for e in self.errands if e["state"] == "asking" and e.get("question")), None)
        if not ask:
            return self.say("The mother box isn't asking anything right now.", SKIN, 3)

        def give(words):
            def then(got, bad):
                if bad:
                    return self.oops(bad)
                self.say(got.get("words") or "It knows.", COLD)
                self.errands = [e for e in self.errands if e is not ask]
                self.ask_devices()
            if words.strip():
                item = {"kind": "answer", "id": ask["id"], "question": ask["question"]["id"], "words": words.strip()[:2000]}
                self.go(lambda: self.look.line.deliver(item, 5), then)
        self.sheet = Sheet("The mother box asks", [safe(str(ask["question"].get("what", ""))), "", f"It's about \"{squeeze(safe(str(ask.get('words', ''))), 60)}\"."],
                           [("Yes", lambda: give("yes")), ("No", lambda: give("no")), ("Something else ...", lambda: setattr(self, "sheet", Sheet("Your answer", line="", done=give, wide_=64)))])

    def home(self):
        s, (top, room), w = self.screen, self.body, self.screen.w
        t = self.since()
        upto = min(1, t / .7)                   # a pen draws the marks when it opens
        third = w // 3
        big_ = next((n for n in (72, 64, 56, 50) if n <= third - 2 and n // 2 + 19 <= room and all(map(lines_of, ORDER))), 16)
        hero = room >= big_ // 2 + 19
        y = top + max(0, (room - (9 if hero else 5) - big_ // 2 - 6) // 2)
        # The bat calls, the name of it all stands beside him
        name, calling = title(), [h for h in self.calls if time.monotonic() - self.calls[h] < 1.1]
        talk = bool(calling) and self.echoes.get(calling[-1]) is None or t < 1.4
        beat = time.monotonic() * 7
        if hero:
            wide_ = 28 + 12 + 2 + 34
            x = (w - wide_) // 2
            s.dots(x + 42, y + 3, name)
            if talk or not self.absent:
                s.dots(x, y, bat(beat if self.lively() else 1.2, 1 if talk else 0))
            self.spot(x, y, 28, 8, lambda *_: self.call_all())
            if talk:
                s.dots(x + 27, y, echo((time.monotonic() * .9) % 1))
            y += 9
        else:
            x = (w - 15 - 12 - 34) // 2
            s.dots(x + 27, y, name)
            if talk or not self.absent:
                s.dots(x, y, tiny(int(beat) if self.lively() else 1, talk))
            self.spot(x, y, 15, 4, lambda *_: self.call_all())
            if talk:
                s.dots(x + 11, y - 1 if y > top else y, echo((time.monotonic() * .9) % 1, 2))
            y += 5
        rows, low = big_ // 2, 4 if third < 34 else 3
        for n, head in enumerate(ORDER):
            d, x, on = self.devices.get(head), n * third + (w - 3 * third) // 2, self.pick == n
            state = (d or {}).get("state")
            good = state == "on"
            ink = BONE if good and on else SKIN if good else mix(BLACK, DUST, .55) if d else mix(BLACK, DUST, .3)
            gives = any(split(j["from"])[0] == head and j["state"] == "going" for j in self.jobs.values())
            fire = (FIRE[head] if gives else WARM) if good else None
            real = self.seal(head, rows, good) if self.cell and big_ == 16 and lines_of(head) else None
            own = time.monotonic() * (.83 + .13 * n) + n * 1.7          # each flame has its own clock, so no two go in step
            m = None if real else wax(own if state == "on" else 0, (100 if (d or {}).get("battery") is None else d["battery"]) / 100, fire) if big_ == 16 else mark(head, big_, ink, BLOOD if good else mix(BLACK, BLOOD, .4), upto=upto)
            wide_ = real.w if real else len(m[0])
            if n < 2:                           # a line engraved between them, and the echo runs along it
                a, b = x + (third + wide_) // 2 + (9 if third - wide_ >= 14 else 2), x + third + (third - wide_) // 2 - 2
                self.rule(a, y + rows // 2, b - a)
                other = ORDER[2 if n else 0]
                gone = time.monotonic() - self.calls.get(other, -99)
                if gone < 1 and b > a:
                    k = 1 - abs(1 - 2 * gone)
                    at = int((b - a - 1) * (k if n else 1 - k))
                    s.put(a + at, y + rows // 2, "■", COLD)
            under = y + rows
            if real:
                s.picture(x + (third - wide_) // 2, y, real.cells, real.paint)
            else:                               # in blocks a candle each: it burns while the device is on, and in its own fire while something leaves it
                s.dots(x + (third - wide_) // 2, y, m)
                if big_ > 40:
                    s.dots(x + (third + wide_) // 2 + (-6 if third - wide_ < 14 else 2), under - 6, candle(own * 1.07, fire, gives), (0, top, w, room))
            label = f" {n + 1}  {CALLED[head]} "
            self.middle(under, label, BONE if good or on else DUST, BOLD | PICK if on else 0, x, third, WINE if on else None)
            if on:
                l, r = x + 1, x + third - 2
                for px, py, c in ((l, y - 1, "┌"), (r, y - 1, "┐"), (l, y + rows + low, "└"), (r, y + rows + low, "┘")):
                    if py > 0:
                        s.put(px, py, c, BLOOD)
            for row, (words, colour) in enumerate(self.about(head, d, third < 34)):
                self.middle(under + 1 + row, words, colour, x=x + 1, w=third - 2)
            self.spot(x, max(1, y - 1), third, rows + 5, lambda b, *_, n=n: self.device(n) if self.pick == n else self.choose(n))
        y += rows + (5 if third < 34 else 4)
        words = " 4  Passed through Legion "
        on = self.pick == 3
        if y + 1 < top + room:
            self.rule(2, y, w - 4)
            self.middle(y, words, BONE if on else SKIN, BOLD | PICK if on else 0, back=WINE if on else BLACK)
            self.spot(0, y, w, 2, lambda b, *_: self.device(3))
            if y + 1 < top + room:
                self.middle(y + 1, "what went from here to there, and when", DUST)
        if self.away:
            words = folded(self.gone_words("Enter"), min(76, w - 4))
            at = max(top, min(y + 2, top + room - len(words)))
            for n, line in enumerate(words):
                s.fill(0, at + n, w, 1, BLACK)
                self.middle(at + n, line, RED)

    def about(self, head, d, narrow=False):
        """The lines under a mark."""
        if not d:
            return [("" if self.away else "not linked yet" if self.known else "asking ...", DUST)]
        state = d.get("state")
        if state == "on":
            free = f"{big(d['free'])} free" if d.get("free") else ""
            power = f"battery {d['battery']} %" if d.get("battery") is not None else ""
            ms = self.echoes.get(head)
            back = f"answers in {max(1, round(ms))} ms" if ms is not None else "listening ..." if time.monotonic() - self.calls.get(head, -99) < 1.1 else ""
            return [(ON + (" on" if head != self.me else " on, you are here"), COLD)] + [(one, DUST) for one in ((free, power) if narrow and power else (" · ".join(filter(None, [free, power])),))] + [(back, COLD if ms is not None else DUST)]
        if state == "off" and time.monotonic() - self.back_at < 15:
            return [(f"looking for it {MORE}", DUST), ("the mother box has only just started", DUST)]
        if state == "old":                      # true, and nothing that has to be done here: a device gets its new Legion by itself or with its own update
            return [(f"{OFF} an older Legion on it", SKIN), ("opens here once it's newer", DUST)]
        said = {"off": "off or asleep", "closed": "closed to looking"}.get(state, state or "")
        less = "seen " + self.ago(d["seen"]) if state == "off" and d.get("seen") else f"battery {d['battery']} %" if state == "unlinked" and d.get("battery") is not None else ""
        return [(f"{OFF} {said}", SKIN if state != "off" else DUST), (less, DUST)]

    def ago(self, t):
        gone = max(0, time.time() - t)
        return "a moment ago" if gone < 90 else f"{round(gone / 60)} min ago" if gone < 3570 else f"{count(round(gone / 3600), 'hour')} ago" if gone < 86400 else day(t).replace("Yesterday", "yesterday")

    def choose(self, n):
        self.pick, self.row = n % 4, None
        if self.pick < 3:
            self.call(ORDER[self.pick])

    # ---- the two sides
    def files(self):
        s, (top, room), w = self.screen, self.body, self.screen.w
        if w < 72:
            self.side(self.panes[self.active], 0, top, w, room)
            return
        half = (w - 1) // 2
        self.side(self.panes[0], 0, top, half, room)
        self.side(self.panes[1], half + 1, top, w - half - 1, room)
        for y in range(top, top + room):
            s.put(half, y, "│", LINE)

    def side(self, pane, x, y, w, room):
        s, mine = self.screen, pane is self.panes[self.active]
        back = WINE if mine else NIGHT
        s.fill(x, y, w, 1, back)
        many = f"{len(pane.shown)} of {len(pane.items)}" if pane.find and pane.hits is None else count(len(pane.hits), "hit") if pane.hits is not None else f"{n:,}" if (n := max(pane.info.get("total", 0), len(pane.items))) and not pane.trouble else ""
        if pane.marks:
            many = f"{len(pane.marks):,} marked · {many}"
        where = safe(pane.wish) + ("" if "on the " in pane.wish else " on every device") if pane.everywhere else f"{safe(pane.wish)} in {trail(pane.at, max(10, w - 24 - long(pane.wish)))}" if pane.hits is not None else trail(pane.at, w - long(many) - 4)
        s.put(x + 1, y, where, BONE if mine else SKIN, None, (BOLD | PICK) if mine else 0, x + w - long(many) - 2)
        s.put(x + w - long(many) - 1, y, many, SKIN if mine else DUST)
        self.spot(x, y, w, room, lambda b, *_: self.to_side(pane))
        self.spot(x, y, w, 1, lambda b, *_: (self.to_side(pane), self.leave(pane)))
        y += 1; room -= 1
        # Columns: as many as there is room for
        cols = ([("size", 8)] if w >= (52 if pane.everywhere else 28) else []) + ([("where", 12)] if pane.everywhere else [("time", 9)] if w >= 42 else [])
        name_w = w - 5 - sum(c for _, c in cols)
        for key, words, at, n in (("name", "Name", x + 4, name_w), *((k, {"size": "Size", "time": "Changed", "where": "Where"}[k], None, c) for k, c in cols)):
            if at is None:
                at = x + 4 + name_w + sum(c for k, c in cols[:[k for k, _ in cols].index(key)])
            on = pane.sort == key and (pane.hits is None or pane.arranged)
            text = words + ((UP if not pane.down else DOWN) if on else "")
            s.put(at, y, pad(text, n - 1, key != "name"), SKIN if on else DUST)
            self.spot(at, y, n, 1, lambda b, *_, key=key: self.order(pane, key))
        y += 1; room -= 1
        pane.room = room
        pane.keep(room)
        if not pane.shown:
            return self.arriving(pane, x, y, w, room, name_w) or self.nothing(pane, x, y, w, room)
        typing = pane.find.casefold().split() if pane.find else []
        burns = {j["from"]: j for j in self.jobs.values() if j["state"] == "going"}
        twins = self.twins(pane)
        for n in range(pane.top, min(len(pane.shown), pane.top + room)):
            i, at = pane.shown[n], y + n - pane.top
            on, marked = n == pane.cursor, pane.place(i) in pane.marks
            folder = is_folder(i)
            if on:
                s.fill(x, at, w, 1, WINE if mine else NIGHT)
            how = (PICK if on and mine else 0) | (BOLD if folder else 0)
            s.put(x, at, "▌" if on and mine else " ", RED, None, how & PICK)
            s.put(x + 1, at, MARK if marked else "=" if twins and self.twin(i) in twins else " ", RED if marked else DUST, None, (BOLD if marked else 0) | how & PICK)
            s.put(x + 2, at, OFF if i.get("kind") == "disk" else FOLDER if folder else SIGN.get(kind(i["name"]), DOT), BLOOD if folder and not on else RED if folder else DUST, None, how)
            ink = RED if marked and not on else BONE if folder or on else SKIN
            name = squeeze(shown(i), name_w - 1)
            begin = x + 4
            s.put(begin, at, name, ink, None, how, begin + name_w - 1)
            if pane.place(i) in burns:
                self.burn(begin, at, name, burns[pane.place(i)], how)
            for word in typing:                 # what was typed lights up in the name
                k = name.casefold().find(word)
                if k >= 0 and len(name.casefold()) == len(name):
                    s.put(begin + long(name[:k]), at, name[k:k + len(word)], COLD, None, how | BOLD, begin + name_w - 1)
            c = x + 4 + name_w
            for key, wide_ in cols:
                if key == "where":
                    head = split(pane.place(i))[0]
                    s.put(c, at, pad(CALLED.get(head, ""), wide_ - 1, True), FIRE.get(head, FIRE["thor"])[2] if not on else BONE, None, how & PICK)
                    c += wide_
                    continue
                text = big(i.get("size")) if key == "size" and not folder else when(i.get("time")) if key == "time" else f"{big(i['free'])}" if key == "size" and i.get("free") else ""
                s.put(c, at, pad(text, wide_ - 1, True), SKIN if on else DUST, None, how & PICK)
                c += wide_
            self.spot(x, at, w, 1, lambda b, px, py, n=n: self.hit(pane, n, b))
        self.arriving(pane, x, y, w, room, name_w)
        if len(pane.shown) > room:              # how far down one is
            size = max(1, room * room // len(pane.shown))
            at = (room - size) * pane.top // max(1, len(pane.shown) - room)
            for n in range(size):
                s.put(x + w - 1, y + at + n, "█", LINE if not mine else BLOOD)

    def burn(self, x, y, name, j, how=0, comes=False):
        """The name is the bar: here it burns away from the left, over there it is written in embers. As much of it as is really copied, and the letter in the fire goes through all its colours, so three letters are enough."""
        fire, s, at = self.fire(j), self.screen, 0
        edge, glow = self.share(j) * long(name), .5 + .5 * math.sin(time.monotonic() * 11)
        for c in name:
            wide_ = max(1, long(c))
            part = (edge - at) / wide_
            ground = s.rows[y][x + at][2] if x + at < s.w else BLACK
            hot = fire[1:] if comes else (BONE, fire[3], fire[4], fire[3], fire[2])
            if part >= 1:                       # burnt letters stay as ash that can still be read, written ones cool down to the colour of their fire
                far = min(1, (part - 1) / 5)
                ink = mix(fire[4], fire[2], far) if comes else mix(fire[2], DUST if ground == WINE else mix(BLACK, DUST, .72), min(1, far * 3))
            elif part > 0:
                k = part * (len(hot) - 1)
                ink = mix(mix(hot[int(k)], hot[int(k) + 1], k % 1), fire[4], .35 * glow)
            else:
                ink = mix(BLACK, DUST, .4) if comes else None
            if ink is not None:
                s.put(x + at, y, c if part > 0 or c == " " or not comes else DOT, ink, None, how | (BOLD if 0 < part < 1 else 0))
            at += long(c)

    def arriving(self, pane, x, y, w, room, name_w):
        """What is on its way into this folder writes itself under the others."""
        if pane.hits is not None or pane.find or pane.loading and not pane.items:
            return False
        here, now = pane.at.rstrip("/"), time.monotonic()
        there = {i["name"] for i in pane.items}
        new = lambda j: j["state"] == "done" and now - j.get("told", 0) < 4 and (split(j.get("at") or "")[1] or [""])[-1] not in there | {""}
        comes = [j for j in self.listed() if j["to"].rstrip("/") == here and j["to"][-1:] != ":" and (j["state"] == "going" or new(j))][:max(2, room // 3)]
        for n, j in enumerate(comes):
            at = y + min(len(pane.shown) + n, room - len(comes) + n)
            self.screen.fill(x, at, w, 1, BLACK)
            self.screen.put(x + 2, at, FOLDER if (j.get("files") or 1) > 1 or is_folder(j) else SIGN.get(kind(j["name"]), DOT), self.fire(j)[2])
            self.burn(x + 4, at, squeeze(shown(j), name_w - 1), j, 0, True)
            words = f"{int(100 * self.share(j))} %"
            self.screen.put(x + w - long(words) - 1, at, words, self.fire(j)[2])
        return bool(comes)

    def twin(self, i):
        """What makes two of them the same, as far as one can tell from outside."""
        return i["name"].casefold(), None if is_folder(i) else i.get("size")

    def twins(self, pane):
        """What lies on the other side, too."""
        other = self.panes[1 - self.panes.index(pane)]
        if other.at == pane.at or not other.items or other.hits is not None or not split(other.at)[1] or not (pane.hits is not None or split(pane.at)[1]):
            return ()
        if other.known[0] is not other.items or other.known[1] != len(other.items):
            other.known = other.items, len(other.items), {self.twin(i) for i in other.items}
        return other.known[2]

    def lacking(self, pane):
        """The same folder on both sides, and something is missing over there: that says itself."""
        other = self.panes[1 - self.panes.index(pane)]
        twins = self.twins(pane)
        if not twins or pane.loading or other.loading or pane.hits is not None or pane.find:
            return ""
        key = id(pane.items), len(pane.items), id(other.items), len(other.items)
        if getattr(pane, "lacks", (None,))[0] != key:
            real = [self.twin(i) for i in pane.items if i.get("kind") != "disk"]
            many = sum(t not in twins for t in real)
            alike = many < len(real) or [p.lower() for p in split(pane.at)[1][-1:]] == [p.lower() for p in split(other.at)[1][-1:]]
            pane.lacks = key, many if alike else 0
        many = pane.lacks[1]
        return f"{many:,} here that the {CALLED.get(split(other.at)[0], 'other side')} doesn't have. M marks {'it' if many == 1 else 'them'}" if many else ""

    def missing(self, pane):
        """Marks what the other side doesn't have yet."""
        other = self.panes[1 - self.panes.index(pane)]
        if not other.at or other.trouble or other.loading or other.hits is not None or other.at == pane.at:
            return self.say("Open the folder to compare with on the other side first.")
        there = {self.twin(i) for i in other.items}
        pane.marks = {pane.place(i) for i in pane.shown if i.get("kind") != "disk" and self.twin(i) not in there}
        self.say(f"{count(len(pane.marks), 'thing')} marked that the other side doesn't have. C copies {'it' if len(pane.marks) == 1 else 'them'}." if pane.marks else "The other side has all of it.", COLD if not pane.marks else SKIN)

    def nothing(self, pane, x, y, w, room):
        """An empty side says why."""
        s, mid = self.screen, y + max(0, room // 2 - 1)
        slow = pane.loading and time.monotonic() - pane.loading > .25
        head = split(pane.at)[0] if pane.at else ""
        lines, ink = [], DUST
        if pane.loading:
            if not slow:
                return
            lines = [f"Searching{MORE}" + (f" {pane.info['looked']:,} names so far" if pane.info.get("looked") else "") if pane.hits is not None else f"Asking the {CALLED.get(head, 'device')}{MORE}"]
            if room >= 9 and w >= 30:
                left_ = x + (w - 26) // 2
                s.dots(left_, mid - 4, tiny(int(time.monotonic() * 7), True))
                s.dots(left_ + 12, mid - 5, echo(time.monotonic() * .9 % 1, 2))
                mid += 1
        elif pane.trouble:
            lines, ink = folded(pane.trouble.words, min(w - 4, 46)), SKIN
            if pane.trouble.what in ("off", "asleep", "away", "busy", "broken"):
                lines += ["", "R tries again. It also opens by itself when it's back." if pane.trouble.what in ("off", "asleep") else "R tries again."]
            elif pane.trouble.what in ("nothing", "gone"):
                lines += ["", "Back goes one up."]
            if room >= 13 and pane.trouble.what in ("off", "asleep"):
                y += max(0, (room - 12) // 3)
                s.dots(x + (w - 11) // 2, y, pixels(HANGS, e=mix(BODY, ARM, .75)))      # he sleeps, head down
                self.rule(x + (w - 15) // 2, y - 1, 15) if y > 3 else None
                mid = y + 7; y -= 1
        elif pane.hits is not None:
            lines = [none(pane.wish, pane.everywhere)]
        elif pane.find:
            lines = [f"Nothing begins or goes on like \"{safe(pane.find)}\" here.", "Enter searches the folders below, too."]
        elif pane.info.get("odd"):
            lines = [f"{count(pane.info['odd'], 'name')} here can't be read."]
        elif pane.at:
            lines = ["Nothing to show in here."]
        lines = [f for line in lines for f in (folded(line, w - 4) if line else [""])]
        for n, line in enumerate(lines):
            if y <= mid + n < y + room:
                self.middle(mid + n, line, ink if n == 0 or ink == SKIN and line else DUST, x=x + 1, w=w - 2)

    def to_side(self, pane):
        self.active = self.panes.index(pane)

    def order(self, pane, key):
        self.to_side(pane)
        if key == "where":
            pane.hits.sort(key=lambda i: ORDER.index(split(pane.place(i))[0]) if split(pane.place(i))[0] in ORDER else 9)
            return pane.sift()
        self.sorted_(pane, key, not pane.down if pane.sort == key else dict((k, d) for k, d, _ in SORTS)[key])

    def sorted_(self, pane, key, down):
        pane.sort, pane.down = key, down
        if pane.hits is None:
            return self.visit(pane, pane.at, pane.item() and pane.item()["name"])
        rank = {"name": lambda i: shown(i).casefold(), "time": lambda i: i.get("time") or 0, "size": lambda i: i.get("size") or 0, "kind": lambda i: str(i.get("kind"))}[key]     # hits are sorted here
        pane.hits.sort(key=rank, reverse=down)
        pane.arranged = True
        pane.sift()

    def hit(self, pane, n, button):
        """A click on a name. Twice opens it, the right button marks it."""
        now = time.monotonic()
        again = button == 0 and now - self.click[0] < .45 and self.click[1] == (id(pane), n, pane.at)
        self.to_side(pane)
        pane.move(n, pane.room)
        if button == 2:
            return self.toggle(pane)
        self.click = (0, None) if again else (now, (id(pane), n, pane.at))
        if again:
            self.drag = None
            self.enter(pane)
        else:
            items = pane.chosen() if pane.place(pane.item()) in pane.marks else [pane.item()]
            self.drag = {"pane": pane, "items": items, "what": shown(items[0]) if len(items) == 1 else count(len(items), "thing"), "from": self.pointer}

    def toggle(self, pane):
        if i := pane.item():
            if i.get("kind") != "disk":
                pane.marks ^= {pane.place(i)}

    # ---- a look at a file
    def peeking(self):
        s, (y, room), p = self.screen, self.body, self.peek
        w = s.w
        s.fill(0, y, w, 1, WINE)
        files = [n for n, i in enumerate(p["pane"].shown) if not is_folder(i)]
        many = f"{files.index(p['n']) + 1} of {len(files)}" if p["n"] in files else ""
        said = " · ".join(filter(None, [big(p["size"]), self.full_time(p["item"].get("time")), many]))
        s.put(1, y, squeeze(shown(p["item"]), max(12, w - long(said) - 5)), BONE, None, BOLD | PICK)
        s.put(w - long(said) - 1, y, said, SKIN)
        y += 1; room -= 1
        kind_ = p["kind"]
        if kind_ == "text":
            if p["for"] != w:
                p["lines"], p["for"] = folded(p["text"], w - 3), w
                if p["more"] > 0 and len(p["raw"]) >= READ:
                    p["lines"] += ["", f"{MORE} and {big(p['more'])} more. O opens all of it."]
            p["room"] = room
            last = max(0, len(p["lines"]) - room)
            p["top"] = max(0, min(p["top"], last))
            for n, line in enumerate(p["lines"][p["top"]:p["top"] + room]):
                s.put(1, y + n, line, SKIN, end=w - 1)
            if p["text"] == "":
                self.middle(y + room // 2, "This file is empty.", DUST)
            if len(p["lines"]) > room:
                size = max(1, room * room // len(p["lines"]))
                for n in range(size):
                    s.put(w - 1, y + (room - size) * p["top"] // max(1, last) + n, "█", BLOOD)
            if p["more"] > 0 and p["top"] >= last - room:
                self.read_on(p)
            return
        if kind_ == "picture":
            dots = p["dots"]
            if p["for"] != (w, room, p["small"]) and not p["drawing"]:
                self.paint(p, w, room)
            if (one := p.get("fine")) and p["fine_for"] == (w, room, self.cell):
                s.picture((w - one.w) // 2, y + (room - one.h) // 2, one.cells, one.paint)
                if p["words"] and one.h < room:
                    self.middle(y + room - 1, p["words"], DUST)
                return
            if dots and self.cell and not p["drawing"] and not p["small"] and p.get("fine_for") != (w, room, self.cell):
                self.sharpen(p, w, room)
            if dots:
                x, up = (w - len(dots[0])) // 2, (room - (len(dots) + 1) // 2) // 2
                s.dots(x, y + up, dots)
                if p["words"]:
                    self.middle(y + room - 1, p["words"], DUST)
                return
        if kind_ == "card":
            return self.card(p, y, room)
        # It is on its way
        if time.monotonic() - p["since"] > .3:
            part = f" {100 * p['got'] // p['size']} %" if p["got"] and p["size"] else ""
            left_, mid = (w - 28) // 2, y + max(5, room // 2)
            if room >= 14 and w > 60:
                s.dots(left_ - 6, mid - 9, bat(time.monotonic() * 7, 1)); s.dots(left_ + 13, mid - 10, echo(time.monotonic() * .9 % 1))
            self.middle(mid + 1, f"Fetching it from the {CALLED.get(split(p['at'])[0], 'device')}{MORE}{part}" if not p["drawing"] else f"Drawing it{MORE}", DUST)

    def paint(self, p, w, room):
        """Works out the picture beside the drawing."""
        data, form = p["data"], (w, room, p["small"])
        p["drawing"], halt = True, p["halt"]

        def do():
            return draw(data, w - 2, room * 2, 8, halt)

        def then(dots, bad):
            p["drawing"] = False
            if self.peek is not p:
                return
            p["for"] = form
            if dots:
                p["dots"] = dots
            elif not p["dots"] and (not p["small"] or form[2] == p["small"]):
                p["kind"], p["words"] = "card", bad.words if bad else "This picture is damaged."

        def safe_do():
            try:
                return do()
            except Cannot as c:
                raise Trouble("cannot", str(c)) from None
        self.go(safe_do, then)

    def sharpen(self, p, w, room):
        """The blocks were there at once. Now the same picture in all its dots, first half as fine, then as fine as the window is."""
        cell, data, halt = self.cell, p["data"], p["halt"]
        form = p["fine_for"] = w, room, cell

        def step(times):
            def do():
                try:
                    rows = draw(data, (w - 2) * cell[0] // times, room * cell[1] // times, 25, halt, 8 * cell[0] // times)
                except Cannot as c:
                    raise Trouble("cannot", str(c)) from None
                if times == 1 and (not p.get("fine") or len(rows) <= len(p["fine"].lines) + 40):
                    return None                 # it has no more than that
                one = Dots(rows, cell, times)
                for y in range(one.h):
                    if halt.is_set():
                        break
                    one.paint(y, 0, one.w)
                return one

            def then(one, bad):
                if self.peek is p and p["fine_for"] == form and one:
                    p["fine"] = one
                    if times > 1:
                        step(1)
            self.go(do, then)
        step(2)

    def card(self, p, y, room):
        """What can't be shown here still has a face."""
        s, i, w = self.screen, p["item"], self.screen.w
        k = kind(i["name"])
        inside = p["inside"]
        lines = [(shown(i), BONE), (" · ".join(filter(None, [{"file": "", "music": "sound"}.get(k, k) or i.get("kind", ""), big(p["size"]), self.full_time(i.get("time"))])), DUST), (trail(above(p["at"])[0], w - 6), DUST)]
        if p["words"]:
            lines += [("", DUST)] + [(line, SKIN) for line in folded(p["words"], min(70, w - 6))]
        if runs(i["name"]):
            lines += [("", DUST), ("This could start something, so it isn't opened from here. C copies it.", SKIN)]
        elif not i.get("cloud") or i.get("asked"):
            lines += [("", DUST), ("O opens it on this PC." if self.me == "box" else "O opens it here.", SKIN)]
        many = min(len(inside[0]), max(0, room - len(lines) - 4)) if inside else 0
        at = y + max(0, (room - len(lines) - (many + 2 if inside else 0)) // 2)
        if not inside and room >= len(lines) + 11:
            s.dots((w - 28) // 2, at - 5, bat(1.2)); at += 4
        for n, (line, ink) in enumerate(lines):
            self.middle(at + n, squeeze(line, w - 4), ink, BOLD if n == 0 else 0)
        if inside:
            at += len(lines) + 1
            self.middle(at, f"{count(inside[1], 'file')} inside, {big(inside[2])} unpacked", SKIN)
            for n, (name, size) in enumerate(inside[0][:many]):
                x = max(2, w // 2 - 34)
                s.put(x, at + 1 + n, squeeze(name, min(56, w - x - 12)), DUST); s.put(min(w - 10, x + 58), at + 1 + n, pad(big(size) if not name.endswith("/") else "", 8, True), DUST)

    # ---- what has passed through Legion
    def booking(self):
        s, (y, room), b, w = self.screen, self.body, self.book, self.screen.w
        s.fill(0, y, w, 1, WINE)
        s.put(1, y, "Passed through Legion", BONE, None, BOLD | PICK)
        many = count(b.get("total", 0), "entry", "entries") if b.get("total") else ""
        s.put(w - long(many) - 1, y, many, SKIN)
        x = 1
        head = ("", *ORDER, "phone")[b["head"]]
        for key, words, on in (("d", "every device" if not head else CALLED[head], bool(head)), ("i", WAYS[b["way"]][1] if head else "in and out", bool(b["way"] and head)),
                               ("k", "every kind" if not b["kind"] else FILTER[b["kind"] - 1], bool(b["kind"])), ("/", f"\"{safe(b['words'])}\"" if b["words"] else "search", bool(b["words"]))):
            begin = x
            x = s.put(x, y + 1, f"{key.upper()} ", RED, None, BOLD)
            x = s.put(x, y + 1, words, COLD if on else SKIN) + 3
            self.spot(begin, y + 1, x - begin - 1, 1, lambda _, *__, key=key: self.key(key))
        y += 3; room -= 4
        rows = b["rows"]
        late = f"The mother box is away. This list is from {self.ago(time.time() - b['late'])}." if b["late"] > 120 else ""
        s.put(1, y + room, cut(late or b["says"], w - 2), RED if late else DUST)
        if not rows:
            if b["loading"]:
                words = f"Opening the book{MORE}" if time.monotonic() - b["loading"] > .25 else ""
            else:
                words = b["trouble"].words if b["trouble"] else "Nothing like that has passed through." if b["words"] or b["head"] or b["kind"] else "Nothing has passed through yet. What you copy or send shows up here."
            for n, line in enumerate(folded(words, min(64, w - 4))):
                self.middle(y + room // 2 + n, line, SKIN if b["trouble"] else DUST)
            return
        b["room"] = room
        b["top"] = max(0, min(b["top"], b["cursor"] - (1 if b["cursor"] and isinstance(rows[b["cursor"] - 1], str) else 0), max(0, len(rows) - room)))
        b["top"] = max(b["top"], b["cursor"] - room + 1)
        way_w = 26 if w >= 76 else 0
        who_w = 21 if w >= 110 else 0
        name_w = w - 12 - way_w - 9 - who_w - 2
        for n, e in enumerate(rows[b["top"]:b["top"] + room], b["top"]):
            at = y + n - b["top"]
            if isinstance(e, str):
                self.rule(1, at, w - 2)
                s.put(3, at, f" {e or 'Some day'} ", BONE)
                continue
            on, good = n == b["cursor"], e.get("state") == "done"
            if on:
                s.fill(0, at, w, 1, WINE)
            how = PICK if on else 0
            s.put(0, at, "▌" if on else " ", RED, None, how)
            s.put(1, at, pad(oclock(clock(e.get("time")) or time.localtime(0)), 8, True), DUST if not on else SKIN, None, how)
            s.put(10, at, FOLDER if (e.get("files") or 1) > 1 or e.get("kind") == "folder" else SIGN.get(kind(e.get("name", "")), DOT), BLOOD if not on else RED, None, how)
            bad = "" if good else {"going": " (on its way)", "waiting": " (waiting)", "stopped": " (stopped)"}.get(e.get("state"), " (broke off)")
            s.put(12, at, squeeze(shown(e), name_w - 1 - len(bad)) + bad, (BONE if on else SKIN) if good else RED if not bad.startswith((" (on", " (w")) else COLD, None, how, 12 + name_w)
            c = 12 + name_w
            short = lambda h: {"phone": "phone", "app": "Thor"}.get(h, CALLED.get(h, "?"))
            if way_w:
                k = s.put(c, at, pad(short(e.get("from")), 11, True), DUST if not on else SKIN, None, how)
                k = s.put(k, at, " ► ", RED, None, how)
                s.put(k, at, pad(short(e.get("to")), 11), SKIN, None, how)
                c += way_w
            s.put(c, at, pad(big(e.get("size")), 8, True), DUST if not on else SKIN, None, how)
            if who_w:
                s.put(c + 10, at, cut(BY.get(e.get("by")) or safe(e.get("who", "")), who_w), DUST, None, how)
            self.spot(0, at, w, 1, lambda _, *__, n=n: self.hit_book(n))

    def hit_book(self, n):
        now = time.monotonic()
        again = now - self.click[0] < .45 and self.click[1] == ("book", n)
        self.click = now, ("book", n)
        self.book_to(n)
        if again:
            self.key("enter")

    # ---- the copies
    def listed(self):
        """What goes on first, then what waits, then what is over."""
        return sorted(self.jobs.values(), key=lambda j: (j["state"] not in BUSY, j["state"] == "waiting", -(j.get("made") or 0)))

    def route(self, j, most=60):
        """From where to where, in words."""
        goal = trail(j["to"], max(12, most - 14)) if j["to"][-1:] != ":" else CALLED.get(split(j["to"])[0], "?")
        return f"{CALLED.get(split(j['from'])[0], '?')} ► {goal}"

    def fire(self, j):
        """The colour of the device it comes from."""
        return FIRE.get(split(j["from"])[0], FIRE["thor"])

    def copying(self):
        s, (y, room), w = self.screen, self.body, self.screen.w
        s.fill(0, y, w, 1, WINE)
        s.put(1, y, "Copies", BONE, None, BOLD | PICK)
        if self.backlog:
            words = f"{len(self.backlog):,} more after these"
            s.put(w - long(words) - 1, y, words, SKIN)
        all_ = self.listed()
        if not all_:
            return self.middle(y + room // 2, "Nothing is being copied.", DUST)
        now = self.job_now(all_)
        fit = max(1, (room - 1) // 2)
        first = max(0, now - fit + 1)
        for n, j in enumerate(all_[first:first + fit], first):
            at, on = y + 1 + 2 * (n - first), n == now
            if on:
                s.fill(0, at, w, 2, NIGHT)
            for k in (0, 1):
                s.put(0, at + k, "▌" if on else " ", RED, None, PICK if on else 0)
            route = self.route(j, max(24, w // 2))
            s.put(2, at, squeeze(shown(j), max(8, w - long(route) - 5)), BONE, None, BOLD)
            s.put(w - long(route) - 1, at, route, DUST)
            self.progress(j, 2, at + 1, w - 3)
            self.spot(0, at, w, 2, lambda _, *__, j=j: setattr(self, "at_job", j["id"]))

    def job_now(self, all_):
        """Where the chosen one stands: the list may have been sorted anew."""
        n = next((n for n, j in enumerate(all_) if j["id"] == self.at_job), 0)
        self.at_job = all_[n]["id"]
        return n

    def share(self, j):
        """How far it is, also between two reports."""
        size, done = j.get("size") or 0, j.get("done") or 0
        if j["state"] == "going" and j.get("speed"):
            done += j["speed"] * min(1.5, time.monotonic() - j.get("told", 0))
        return 1. if j["state"] == "done" else min(.995, done / size) if size > 0 else 0.

    def progress(self, j, x, y, w):
        """A bar and what is to say about it."""
        s, state = self.screen, j["state"]
        words = {"waiting": safe(j.get("words")) or "Waiting for its turn.", "done": "Done. " + safe(j.get("words")), "failed": safe(j.get("words")) or "It broke off.", "stopped": "Stopped."}.get(state)
        if state == "going":
            rest = ((j.get("size") or 0) - (j.get("done") or 0)) / j["speed"] if j.get("speed") else 0
            words = " · ".join(filter(None, [f"{int(100 * self.share(j))} %", f"{big(j.get('done') or 0)} of {big(j.get('size'))}" if w > 60 else "", f"{big(j['speed'])}/s" if j.get("speed") else "", left(rest) if rest > 0 else "",
                                             f"file {j.get('here', 0) + 1} of {j['files']}" if (j.get("files") or 1) > 1 and w > 50 else ""]))
        if state == "going" and w >= 30 or state == "waiting" and w >= 70:
            bar, fire = max(8, min(40, w - long(words) - 2)), self.fire(j)
            full, beat = self.share(j) * bar, time.monotonic()
            for n in range(bar):
                hot = max(0, 1 - (full - n) / 7)            # it burns where it is right now
                hot *= .75 + .25 * math.sin(beat * 13 + n * 2)
                colour = mix(mix(fire[1], fire[2], n / bar), fire[3], hot) if full > n else LINE
                s.put(x + n, y, "█" if full >= n + 1 else "▓" if full > n + .5 else "▒" if full > n else "░", colour)
            x += bar + 2; w -= bar + 2
        s.put(x, y, cut(words.strip(), w), {"failed": RED, "done": COLD, "going": SKIN}.get(state, DUST))

    def flight(self, y, rows):
        """The bat carries what is being copied from one device to the other: a letter, its wax in the colour of where it comes from."""
        s, w = self.screen, self.screen.w
        self.rule(0, y, w)
        all_ = self.listed()
        y += 1; rows -= 1
        gone = time.monotonic() - self.over_at
        if not all_ or all_[0]["state"] not in BUSY and gone > 6:
            s.dots(w - 13, y - 1, pixels(HANGS, e=mix(BODY, ARM, .75)))
            if self.view == "files":
                s.put(2, y + 1, "Nothing is being copied.", DUST); s.put(2, y + 2, "C copies to the other side. You can also drag it over with the mouse." if w > 86 else "C copies to the other side.", DUST)
            return
        j = all_[0] if all_[0]["state"] in BUSY else max(all_, key=lambda j: j.get("ended") or 0)
        fire = self.fire(j)
        self.spot(0, y, w, rows, lambda *_: self.show_jobs())
        words, up = max(40, w * 2 // 5) if w >= 72 else w, y
        more = len(self.busy()) - (j["state"] in BUSY) + len(self.backlog)
        s.put(1, y, squeeze(shown(j), words - 3), BONE, None, BOLD)
        said = folded(safe(j.get("words") or ""), words - 3)
        if j["state"] in ("waiting", "failed") and len(said) > 1:       # why it doesn't go on: all of it, not only its beginning
            for n, line in enumerate(said[:2]):
                s.put(1, y + 1 + n, line, RED if j["state"] == "failed" else SKIN)
            y += 1
        else:
            self.progress(j, 1, y + 1, words - 3)
        s.put(1, y + 2, cut(self.route(j, words - 3), words - 3), DUST)
        if y + 3 < up + rows:
            s.put(1, y + 3, f"{more:,} more. J shows them all." if more else "", DUST)
        y = up
        if w < 72:
            return
        a, b = (h if h in ORDER else "thor" for h in (split(j["from"])[0], split(j["to"])[0]))
        x0, x1, state = words + 1, w - 11, j["state"]
        l, r = x0 + (11 if w >= 100 else 0), x1 - 2
        for at, head, on in ((x0, a, w >= 100), (x1, b, True)):
            if on and self.cell and lines_of(head) and rows >= 4:
                one = self.seal(head, 4, True)
                s.picture(at + (9 - one.w) // 2, y, one.cells, one.paint)
            elif on:
                s.put(at if head == b else at + 10 - long(CALLED[head]), y + 1, CALLED[head], BONE if state == "done" or head == a else SKIN)
        two = 14 if (j.get("size") or 0) >= 4e9 and r - l > 44 else 0            # a heavy one takes two of them
        at, going, now = l + round((r - l - 15 - two) * self.share(j)), state == "going", time.monotonic()
        for n in range(l, r):
            behind = n < l + round((r - l) * self.share(j))
            s.put(n, y + 1, "─" if behind else DOT if n % 2 else " ", (fire[2] if state in ("going", "done") else LINE) if behind else DUST)
        part, place = self.share(j), (0, y, x1 - 1, rows)
        s.fill(at + 3, y + 1, 9, 1, BLACK)
        for n in range(0, two + 1, 14):
            s.dots(at + n, y, tiny(int(now * 9) + n // 14 if going else 1, going and (int(now * 9) + n // 5) % 6 < 4, {"e": WINE} if state == "waiting" else None), place)
        if rows > 4 and (state in BUSY or state == "done" and gone < 1.5):
            many = BUNDLE if (j.get("files") or 1) > 1 or is_folder(j) else LETTER
            paper = pixels(many, w=fire[1], l=mix(fire[1], fire[3], .7))[:2 * rows - 6]
            s.dots(at + 7 + two // 2 - many.index("|") // 2, y + 3, burnt(paper, 0 if state == "waiting" else 1 if state == "done" else part, fire, now), place)
            for n in (5, 9) if not two else (9, 19):
                s.dots(at + n, y + 3, [[None], [BODY]], place)          # his claws
        if going:
            s.dots(at + 13 + two, y - 1, echo(now * .9 % 1, 2), place)

    def show_jobs(self):
        self.view, self.at_job, self.sheet = "jobs", "", None

    # ---- what lies over everything
    def show_sheet(self):
        s, t = self.screen, self.sheet
        w = min(s.w - 4, max([46, t.wide, long(t.head) + 8, *(long(line) + 6 for line in t.lines), *(long(o[0]) + 10 for o in t.options), long(t.note) + 6]))
        lines = [f for line in t.lines for f in (folded(line, w - 6) if line else [""])]
        note = folded(t.note, w - 6) if t.note else []
        extra = (2 if t.line is not None else 0) + (len(t.options) + 1 if t.options else 0) + (len(note) + 1 if note else 0)
        h = min(s.h - 2, len(lines) + extra + 4)
        x, y = (s.w - w) // 2, max(1, s.h - h - 2 if t.low else (s.h - h) // 2)
        self.spots = []
        self.spot(0, 0, s.w, s.h, lambda *_: self.key("esc"))
        self.spot(x, y, w, h, lambda *_: None)
        s.fill(x, y, w, h, NIGHT)
        s.put(x, y, "┌" + "─" * (w - 2) + "┐", BLOOD); s.put(x, y + h - 1, "└" + "─" * (w - 2) + "┘", BLOOD)
        for n in range(1, h - 1):
            s.put(x, y + n, "│", BLOOD); s.put(x + w - 1, y + n, "│", BLOOD)
        s.put(x + 2, y, f" {t.head} ", BONE, WINE, BOLD | PICK)
        room = max(1, h - 4 - extra)
        t.top = max(0, min(t.top, len(lines) - room))
        at = y + 2
        for line in lines[t.top:t.top + room]:
            s.put(x + 3, at, line, SKIN); at += 1
        if len(lines) > room:
            s.put(x + w - 12, y + h - 1, " ↑↓ more ".replace("↑↓", UP + DOWN), DUST)
        if t.line is not None:
            at += 1
            wide_ = w - 6
            s.fill(x + 3, at, wide_, 1, BLACK)
            before, after = safe(t.line[:t.caret]), safe(t.line[t.caret:])
            while long(before) > wide_ - 2:
                before = before[1:]
            e = s.put(x + 3, at, before, BONE, None, 0, x + 3 + wide_)
            s.put(e, at, after or " ", BONE, None, 0, x + 3 + wide_)
            s.tint(e, at, 1, RED, BLACK, PICK)
            at += 1
        if t.options:
            at += 1 if lines else 0
            for n, (words, _) in enumerate(t.options):
                on = n == t.cursor
                if on:
                    s.fill(x + 2, at, w - 4, 1, WINE)
                s.put(x + 3, at, ("► " if on else "  ") + cut(words, w - 10), BONE if on else SKIN, None, PICK if on else 0)
                self.spot(x + 1, at, w - 2, 1, lambda *_, n=n: (setattr(t, "cursor", n), self.key("enter")))
                at += 1
        for n, line in enumerate(note):
            s.put(x + 3, at + 1 + n, line, DUST)

    def help(self):
        wide_ = max(len(k) for k, _ in HELP)
        self.sheet = Sheet("All keys", [f"{k:<{wide_}}  {t}" if k else t for k, t in HELP], wide_=68)

    # ---- keys and the mouse
    def lively(self):
        """Whether something moves on the screen."""
        now = time.monotonic()
        if any(j["state"] == "going" for j in self.jobs.values()) or self.opening:
            return True
        if self.view == "home" and (self.since() < (.8 if self.has_throne() else 2) or any(now - t < 1.2 for t in self.calls.values())):
            return True
        if self.view == "files":
            return any(p.loading and not p.shown and now - p.loading > .1 for p in self.panes)
        if self.view == "look":
            return not self.peek["kind"] or self.peek["drawing"] and not self.peek["dots"]
        return bool(self.view == "book" and self.book["loading"] and not self.book["rows"])

    def pause(self):
        """Seconds until it is asked again who is there."""
        return 4 if self.away else 5 if self.view == "home" else 15

    def rest(self):
        """How long nothing has to be drawn."""
        now = time.monotonic()
        if self.lively():
            return FRAME if self.view != "home" or not self.has_throne() else 1 / 12         # beside him it's bars and words, and he has his own beat
        ends = [t for t in (self.note_until, self.over_at + 6, self.asked + self.pause(), self.next_try, *self.stale.values()) if t > now]
        if self.view == "home" and not self.has_throne() and not self.sheet and now - self.touched < CALM and any(d.get("state") == "on" for d in self.devices.values()):
            return CANDLE                       # the flames, until nobody has touched anything for a while
        return max(.05, min(ends, default=now + 15) - now)

    def key(self, k):
        if time.monotonic() - self.note_from > 1.2:     # it has been read
            self.note_until = 0
        if k == "ctrl+c" or k == "ctrl+q":              # the hard way out always works
            self.over = True
            return
        if self.sheet:
            return self.sheet_key(k)
        if self.opening and k == "esc":
            self.opening = None
            return
        k = k.lower() if len(k) == 1 else {"f1": "?", "f5": "c", "f7": "n", "f10": "q", "f3": "enter", "h": "?"}.get(k, k)
        if k == " ":
            k = "space"
        if k == "q":
            return self.quit()
        if k in ("?", "h"):
            return self.help()
        if k in "1234" and k:
            if self.peek:
                self.end_look()
            return self.device(int(k) - 1)
        if k == "l":
            return self.show_book()
        if k in ("v", "ctrl+v") and self.view in ("home", "files"):
            return self.paste()
        if k == "enter" and self.away and WINDOWS and self.away.words == START and (self.view != "home" or self.pick < 3):
            return self.wake_up()
        if k == "j":
            return self.show_jobs()
        getattr(self, "keys_" + self.view)(k)

    def keys_home(self, k):
        if k == "n":
            return self.call_him() if self.absent else None
        if self.has_throne():                   # here all of it stands in one column: the devices, the list, its lines
            if self.row is not None:
                if k in ("up", "down"):
                    n = self.row + (1 if k == "down" else -1)
                    self.row = None if n < 0 else min(n, len(self.recent) - 1, self.lines - 1)
                    return
                if k == "enter":
                    return self.book_entry(self.recent[self.row])
                self.row = None
                if k in ("esc", "back"):
                    return
            elif k == "up":
                return self.choose(max(0, self.pick - 1))
            elif k == "down":
                if self.pick < 3:
                    return self.choose(self.pick + 1)
                self.row = 0 if self.recent and self.lines else None
                return
        if k in ("right", "tab", "down") or k in ("left", "backtab", "up"):
            step = 1 if k in ("right", "tab", "down") else -1
            if k == "down" and self.pick < 3:
                return self.choose(3)
            if k == "up":
                return self.choose(1) if self.pick == 3 else None
            self.choose(self.pick + step)
        elif k == "enter":
            self.device(self.pick)
        elif k == "space" and self.pick < 3:
            head = ORDER[self.pick]
            if head == self.me:
                self.say("That's this PC. Here I am." if self.me == "box" else "That's this one. Here I am.")
            elif self.devices.get(head, {}).get("state") == "on":
                self.calls.pop(head, None); self.echoes.pop(head, None)
                self.call(head)
            else:
                self.say(f"No echo from the {CALLED[head]}." if head in self.devices else f"The {CALLED[head]} isn't linked yet.")
        elif k == "s" and self.pick < 3:
            self.see_screen(ORDER[self.pick])
        elif k == "a":
            self.reply()
        elif k == "r":
            self.ask_devices()
        elif k in ("/", "f"):
            self.find_all() if self.known else self.oops(self.away or Trouble("", "One moment, I'm still asking who is there."))
        elif k in ("esc", "back") and any(p.items or p.trouble for p in self.panes):
            self.view = "files"

    @staticmethod
    def program():
        return getattr(line_(), "__file__", None) or os.path.join(HERE, "legion.py")

    def see_screen(self, head):
        """Another device's screen, in a window of its own. legion.py does all of it, as a program for itself: the window stays when this here is closed."""
        if head == self.me:
            return self.say("That's the one you're sitting at.")

        def tell(words, bad=False):
            self.done.put((lambda *_: self.say(words, RED if bad else COLD, 9), (None, None))); self.term.wake()

        def run():
            put, at = tempfile.mkstemp(prefix="legion-")        # no pipe: that would break when this ends, and the window with it
            try:
                with open(at, encoding="utf-8", errors="replace") as said:
                    p = subprocess.Popen([sys.executable, "-I", "-X", "utf8", self.program(), "sight", head], stdin=subprocess.DEVNULL, stdout=put, stderr=subprocess.DEVNULL,
                                         **({"creationflags": 0x08000200} if WINDOWS else {"start_new_session": True}))
                    os.close(put); put, last, calm, open_ = None, "", 0, True
                    while open_:
                        open_ = p.poll() is None
                        for words in said.read().splitlines():
                            if words.strip():
                                last, bad = words.strip(), p.returncode not in (None, 0); tell(last, bad); calm = 0 if bad else time.monotonic()
                        time.sleep(.2 if open_ else 0)
                    if p.returncode and not last:
                        tell("It didn't open. Try it once more.", True)
                    elif p.returncode and calm and time.monotonic() - calm < 1:      # it had just said why, and was still there while it was read
                        tell(last, True)
            except OSError:
                tell("It didn't open. Try it once more.", True)
            finally:
                if put is not None:
                    os.close(put)
                with contextlib.suppress(OSError):
                    os.unlink(at)
        self.say(f"The {CALLED[head]}'s screen opens …", COLD, 12)
        threading.Thread(target=run, daemon=True).start()

    def wake_up(self):
        """Legion doesn't run on this PC: starts it, as signing in does."""
        def do():
            keep = os.path.join(HERE, "keep.py")
            quiet = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")
            if not WINDOWS or not os.path.isfile(quiet):
                raise Trouble("away", START)
            subprocess.Popen([quiet, "-I", keep], cwd=os.path.dirname(HERE), close_fds=True, creationflags=0x208)
            for _ in range(20):
                time.sleep(.5)
                with contextlib.suppress(Exception):
                    return self.look.devices()
            raise Trouble("away", START)

        def then(got, bad):
            self.oops(bad) if bad else self.say("Legion is running.", COLD)
            self.ask_devices()
        self.say("Starting Legion on this PC …", COLD, 12)
        self.go(do, then)

    def keys_files(self, k):
        p = self.panes[self.active]
        room = getattr(p, "room", 10)
        moves = {"up": p.cursor - 1, "down": p.cursor + 1, "pgup": p.cursor - room + 1, "pgdn": p.cursor + room - 1, "home": 0, "end": len(p.shown) - 1}
        p.tail = k == "end" and bool(p.loading)
        if k in moves:
            p.move(moves[k], room)
        elif k in ("tab", "backtab"):
            self.active = 1 - self.active
            if self.screen.w < 72:
                self.say(f"The other side: {trail(self.panes[self.active].at, 50)}", SKIN, 3)
        elif k in ("enter", "right"):
            if k == "enter" or p.item() and is_folder(p.item()):
                self.enter(p)
        elif k in ("back", "left"):
            self.leave(p)
        elif k == "esc":
            if p.hits is not None or p.find:
                self.leave(p)
            elif p.marks:
                p.marks = set()
            else:
                self.show_home(split(p.at)[0])
        elif k in ("space", "ins"):
            self.toggle(p)
            p.move(p.cursor + 1, room)
        elif k == "a":
            all_ = {p.place(i) for i in p.shown if i.get("kind") != "disk"}
            p.marks = set() if p.marks >= all_ else all_
        elif k == "m":
            self.missing(p)
        elif k == "c":
            self.copy(p, p.chosen())
        elif k == "t":
            if (items := [i for i in p.chosen() if i.get("kind") != "disk"]):
                self.copy_to(p, items)
        elif k == "y":
            self.take(p, p.chosen())
        elif k == "n":
            self.new_folder(p)
        elif k == "s":
            n = next((n for n, x in enumerate(SORTS) if x[0] == p.sort), 0)
            key, down, words = SORTS[(n + 1) % len(SORTS)]
            self.sorted_(p, key, down)
            self.say(words, SKIN, 3)
        elif k == "r":
            self.visit(p, p.at, p.item() and p.item()["name"]); self.ask_devices()
        elif k == "o":
            if p.item():
                self.open_here(p.place(p.item()), p.item()["name"], p.item().get("size") or 0) if not is_folder(p.item()) else self.enter(p)
        elif k == "f":
            self.find_all()
        elif k == "g" and p.hits is not None and p.item():
            up, name = above(p.place(p.item()))
            self.visit(p, up or p.place(p.item()), name)
        elif k == "/":
            if p.trouble or not p.at:
                return self.say("Open a folder first.")
            if p.hits is not None:
                self.leave(p)

            def change(line):
                p.find = line
                p.sift()
            self.sheet = Sheet("Search", [f"In {trail(p.at, 50)}, while you type."], line="", done=lambda words: self.search(p, words), change=change, note="Enter searches all folders below, too.", low=True)

    def keys_look(self, k):
        p, pane = self.peek, self.peek["pane"]
        room = p.get("room", 10)
        text = p["kind"] == "text"
        moves = {"up": -1, "down": 1, "pgup": 1 - room, "pgdn": room - 1, "space": room - 1, "home": -1 << 30, "end": 1 << 30}
        if text and k in moves:
            p["top"] = max(0, p["top"] + moves[k])
        elif k in ("right", "down", "pgdn", "space"):
            self.next_look(1)
        elif k in ("left", "up", "pgup"):
            self.next_look(-1)
        elif k in ("esc", "back", "enter"):
            self.end_look()
        elif k == "c":
            self.copy(pane, [p["item"]])
        elif k == "t":
            self.copy_to(pane, [p["item"]])
        elif k == "o":
            self.open_here(p["at"], p["item"]["name"], p["size"])
        elif k == "f" and p["item"].get("cloud"):
            p["item"]["asked"] = True
            self.look_at(pane, p["n"])

    def keys_book(self, k):
        b = self.book
        room = b.get("room", 10)
        moves = {"up": -1, "down": 1, "pgup": 1 - room, "pgdn": room - 1, "home": -1 << 30, "end": 1 << 30}
        if k in moves:
            self.book_to(b["cursor"] + moves[k], -1 if moves[k] < 0 else 1)
        elif k == "enter":
            if b["rows"] and not isinstance(b["rows"][b["cursor"]], str):
                self.book_entry(b["rows"][b["cursor"]])
        elif k in ("esc", "back"):
            if b["words"] or b["head"] or b["kind"]:
                self.show_book(words="", head=0, way=0, kind=0)
            else:
                self.view = "files" if any(p.items or p.trouble for p in self.panes) else "home"
        elif k == "d":
            self.show_book(head=(b["head"] + 1) % 5)
        elif k == "i":
            self.show_book(way=(b["way"] + 1) % 3) if b["head"] else self.say("Pick a device first with D.")
        elif k == "k":
            self.show_book(kind=(b["kind"] + 1) % (len(FILTER) + 1))
        elif k == "r":
            self.show_book()
        elif k in ("/", "f"):
            self.sheet = Sheet("Search the list", ["Words of the name, all of them in any order."], line=b["words"], done=lambda words: self.show_book(words=words.strip()))
        elif k == "x":
            self.clear_book()

    def keys_jobs(self, k):
        all_ = self.listed()
        n = self.job_now(all_) if all_ else 0
        if k in ("up", "down"):
            self.at_job = all_[max(0, min(len(all_) - 1, n + (1 if k == "down" else -1)))]["id"] if all_ else ""
        elif k in ("x", "del") and all_:
            j = all_[n]
            self.stop(j) if j["state"] in BUSY else self.say("That one is over already.", SKIN, 3)
        elif k in ("g", "r") and all_:
            self.again(all_[n])
        elif k in ("esc", "back", "enter"):
            self.view = "files" if any(p.items or p.trouble for p in self.panes) else "home"

    def sheet_key(self, k):
        t = self.sheet
        if k == "esc":
            self.sheet = None
            if t.change:
                t.change("")
        elif t.line is not None:
            if k == "enter":
                self.sheet = None
                t.done(t.line)
                return
            if k == "back":
                t.line, t.caret = t.line[:max(0, t.caret - 1)] + t.line[t.caret:], max(0, t.caret - 1)
            elif k == "del":
                t.line = t.line[:t.caret] + t.line[t.caret + 1:]
            elif k in ("left", "right", "home", "end"):
                t.caret = max(0, min(len(t.line), {"left": t.caret - 1, "right": t.caret + 1, "home": 0, "end": len(t.line)}[k]))
            elif k == "ctrl+u":
                t.line, t.caret = "", 0
            elif k == "space" or len(k) == 1 and k.isprintable():
                self.type(" " if k == "space" else k)
                return
            else:
                return
            if t.change:
                t.change(t.line)
        elif k in ("up", "down", "tab", "backtab", "pgup", "pgdn"):
            step = {"up": -1, "backtab": -1, "pgup": -8, "pgdn": 8}.get(k, 1)
            if t.options:
                t.cursor = (t.cursor + (1 if step > 0 else -1)) % len(t.options)
            else:
                t.top += step
        elif k in ("enter", "space", " "):
            self.sheet = None
            if t.options:
                t.options[t.cursor][1]()
        elif not t.options:
            self.sheet = None

    def type(self, text):
        t = self.sheet
        text = "".join(c for c in text.replace("\n", " ") if c.isprintable())[:300]
        t.line = (t.line[:t.caret] + text + t.line[t.caret:])[:300]
        t.caret = min(300, t.caret + len(text))
        if t.change:
            t.change(t.line)

    def pasted(self, text):
        """Text goes into the line. A file dragged into the window comes as its path: then it can be copied."""
        if self.sheet:
            if self.sheet.line is not None:
                self.type(text)
            return
        text = text.strip()[:32000]
        one = text.strip("\"'")
        ways = [one] if os.path.exists(one) else [a or b for a, b in re.findall(r"[\"']([^\"']+)[\"']|(\S+)", text)]
        if self.view not in ("files", "home"):
            return

        def then(got, bad):                     # Ctrl+V with files from Explorer: the terminal only says the first one's path
            self.bring(got if not bad and ways[0] in got else ways)
        if self.clip and len(ways) == 1:
            self.go(self.clip.get, then)
        elif ways:
            self.bring(ways)

    def mouse(self, what, x, y, button):
        self.pointer = x, y
        if what == "wheel":
            step = 3 * button
            if self.sheet:
                self.sheet.top = max(0, self.sheet.top + step)
            elif self.view == "files":
                p = self.panes[0 if x < self.screen.w // 2 else 1] if self.screen.w >= 72 else self.panes[self.active]
                room = getattr(p, "room", 10)
                p.top = max(0, min(max(0, len(p.shown) - room), p.top + step))
                p.cursor = max(p.top, min(p.top + room - 1, p.cursor))
                p.cursor = max(0, min(len(p.shown) - 1, p.cursor))
            elif self.view == "book":
                self.book_to(self.book["cursor"] + step, 1 if step > 0 else -1)
            elif self.view == "look":
                if self.peek["kind"] == "text":
                    self.peek["top"] = max(0, self.peek["top"] + step)
                else:
                    self.next_look(1 if step > 0 else -1)
            return
        if what == "drag":
            if self.drag and (self.drag.get("moving") or abs(x - self.drag["from"][0]) > 2 or abs(y - self.drag["from"][1]) > 1):
                self.drag["moving"] = True
            return
        if what == "up":
            drag, self.drag = self.drag, None
            if drag and drag.get("moving"):
                self.drop(drag, x, y)
            return
        self.drag = None
        for sx, sy, sw, sh, do in reversed(self.spots):
            if sx <= x < sx + sw and sy <= y < sy + sh:
                return do(button, x, y)

    def drop(self, drag, x, y):
        """Let go over the other side or over a device: a copy goes there."""
        if self.view != "files":
            return
        if y == 0:
            at = 8
            for n, head in enumerate(ORDER):
                spot = next(sp for sp in self.spots if sp[1] == 0 and sp[0] >= at)
                if spot[0] <= x < spot[0] + spot[2]:
                    return self.copy(drag["pane"], drag["items"], f"{head}:") if head in self.devices else self.say(f"The {CALLED[head]} isn't linked yet.", RED)
                at = spot[0] + spot[2]
            return
        over = self.panes[0 if x <= (self.screen.w - 1) // 2 else 1] if self.screen.w >= 72 else drag["pane"]
        if over is drag["pane"] or not over.at or over.trouble:
            return
        to = over.at
        row = over.top + y - self.body[0] - 2
        if over.hits is None and 0 <= row < len(over.shown) and is_folder(over.shown[row]):
            to = over.place(over.shown[row])    # right into that folder
        self.copy(drag["pane"], drag["items"], to)

    def taskbar(self, now=None):
        """Windows Terminal shows on its icon how far the copies are."""
        going = [j for j in self.jobs.values() if j["state"] == "going" and (j.get("size") or 0) > 0]
        now = now or (f"1;{100 * sum(j.get('done') or 0 for j in going) // sum(j['size'] for j in going)}" if going else "0;0")
        if self.bar not in (None, now):
            self.bar = now
            self.term.write(f"\x1b]9;4;{now}\x07")

    def has_cell(self, tall):
        """The terminal draws real pictures. tall: also of dots that are higher than wide."""
        how = os.environ.get("LEGION_PICTURES")                                     # whole, holes, tall: for trying a terminal out
        self.cell, self.tall, self.cell_at, self.screen.out = self.dots, (tall or how == "tall") and how != "holes", None, None
        # Whether it leaves alone what a picture doesn't say: one that takes the dots so seriously does, and so does Windows Terminal
        self.over_it = how != "whole" and (self.tall or how == "holes" or bool(os.environ.get("WT_SESSION") and not os.environ.get("TERM_PROGRAM")))

    def has_cave(self, cave, bad):
        """Without the drawing the first page is the plain one."""
        if cave:
            self.cave, self.tale = cave, Tale(cave, lambda: self.jobs, self.share, self.sleepy)
            self.tale.told |= {i for i, j in self.jobs.items() if j["state"] not in BUSY}
            self.go(cave.more, lambda *_: None)

    def quit(self):
        if not self.backlog:
            self.over = True
            return
        n = len(self.backlog)
        self.sheet = Sheet("Leave?", [f"{count(n, 'file')} of the row {'has' if n == 1 else 'have'}n't begun yet. They only go while this is open. What has begun goes on by itself."],
                           [("Stay", lambda: None), (f"Leave, without {'it' if n == 1 else 'them'}", lambda: setattr(self, "over", True))])

    # ---- from the beginning to the end
    def run(self):
        threading.Thread(target=self.follow, daemon=True).start()
        self.ask_devices()
        self.call_him()                         # like opening the app on the Thor
        self.go(Cave, self.has_cave)
        self.term.write(ASK)
        fresh, beat, begun = True, Beat(self.term), time.monotonic()
        try:
            while not self.over:
                w, h = self.term.size()
                if (w, h) != (self.screen.w, self.screen.h):
                    self.screen.size(w, h)
                now = time.monotonic()
                if self.cell_at and now > self.cell_at:         # no answer: then with dots as wide as high
                    self.has_cell(False)
                due = max(self.tale.due(), beat.last + self.slow) if self.screen.film else math.inf
                until = 0
                if not beat.ready(now):                         # the terminal is still busy with what it got: no more until it has shown that
                    until = now + .02
                elif fresh or self.screen.out is None or now >= self.full_at - (.02 if now >= due else 0):
                    fresh = False
                    self.draw()
                    self.taskbar()
                    beat.write(self.screen.changes(), now)
                    self.full_at = now + self.rest()
                    due = max(self.tale.due(), beat.last + self.slow) if self.screen.film else math.inf
                elif now >= due:                                # only he has moved
                    beat.write(self.screen.goes_on(self.tale.now(now)), now)
                    due = max(self.tale.due(), beat.last + self.slow)
                if time.monotonic() - self.asked > self.pause():
                    self.ask_devices()
                for e in self.term.wait((until or min(due, self.full_at)) - time.monotonic()):
                    if e[0] == "still":
                        beat.still()
                        continue
                    if e[0] == "cell":
                        self.dots = e[1:] if 4 <= e[1] <= 64 and 8 <= e[2] <= 128 else CELL
                        continue
                    if e[0] == "can":
                        if 4 in e[1] and self.screen.colours == 24 and os.environ.get("LEGION_PICTURES", "1") != "0":
                            self.cell_at = now + .5
                            self.term.write(TALL + ("" if WINDOWS or os.environ.get("SSH_CONNECTION") else "\x1b[6n"))
                        continue
                    if e[0] == "tall":
                        if self.cell_at or self.cell and e[1] > 6 and not self.tall:
                            self.has_cell(e[1] > 6)
                        continue
                    if e == ("key", "f3") and now < begun + 3:      # still an answer, not somebody's finger
                        continue
                    fresh, self.touched = True, time.monotonic()
                    if e[0] == "bye":
                        self.over = True
                    elif e[0] == "key":
                        if self.view == "home" and self.since() < .7:
                            self.born -= 1      # no show for somebody who knows what they want
                        self.key(e[1])
                    elif e[0] == "text":
                        self.pasted(e[1])
                    elif e[0] == "mouse":
                        self.mouse(*e[1:])
                    if self.over:
                        break
                while not self.done.empty():
                    then, got = self.done.get()
                    then(*got)
                    if due < math.inf:                          # news can wait for his next moment, a key can't
                        self.full_at = min(self.full_at, due)
                    else:
                        fresh = True
                self.look_again()
        finally:
            self.bye.set()
            if path := os.environ.get("LEGION_NUMBERS"):
                with contextlib.suppress(OSError):
                    beat.numbers(path, f"{self.screen.w}x{self.screen.h}, " + ("in blocks" if not self.cell else f"real pictures, a letter {self.cell[0]}x{self.cell[1]}, " + ("dots as high as they should be" if self.tall else "dots as wide as high") + (", only what has changed" if self.over_it else ", whole pieces")))
            with contextlib.suppress(OSError):
                self.taskbar("0;0")
            self.let_go()
            for p in self.panes:
                p.halt.set()
            if self.peek:
                self.peek["halt"].set()
        return len(self.busy())


HELP = (
    ("", "Two sides. C copies what is on this side to the other one."),
    ("", "It's always a copy: the original stays, and nothing is overwritten."),
    ("", ""),
    ("1  2  3", "the Go, the mother box, the Thor on this side"),
    ("4 or L", "what has passed through Legion"),
    ("Tab", "to the other side"),
    ("Enter", "opens a folder, looks at a file"),
    ("Backspace", "one folder up, and from the top to the devices"),
    ("Space", "marks, for copying several. A marks all"),
    ("M", "marks what the other side doesn't have. = is what it has"),
    ("C", "copies to the other side"),
    ("T", "copies to somewhere else"),
    *((("V", "copies to here what you copied in Explorer with Ctrl+C"),
       ("Y", "takes it to Explorer: Ctrl+V there puts it down")) if WINDOWS else ()),
    ("J", "the copies. X stops one, G goes on with one that broke off"),
    ("O", "opens a file with a program on this device"),
    ("/", "searches: this folder while you type, all below with Enter"),
    ("F", "finds on every device: a name, or \"videos from yesterday\". G goes there"),
    ("N", "makes a folder. On the first page: calls Naberius here"),
    ("A", "on the first page: answers what the mother box asks"),
    ("S", "on the first page: that device's screen, to look at and to use"),
    ("", "in a folder: sorts by name, newest, biggest, kind"),
    ("R", "looks again"),
    ("Q", "leaves. Copies go on by themselves"),
    ("", ""),
    ("Mouse", "click, twice to open, right button marks, wheel scrolls."),
    ("", "Drag a file to the other side, or onto a device at the top."),
    ("", "A file dragged in from " + ("a Windows folder" if WINDOWS else "the file manager") + " can be copied, too."))


# ------------------------------------------------------------------ the plain commands
def colours():
    """How many this terminal has."""
    if os.environ.get("NO_COLOR"):
        return 0
    if WINDOWS or os.environ.get("COLORTERM", "").lower() in ("truecolor", "24bit"):
        return 24
    term = os.environ.get("TERM", "")
    return 0 if term in ("", "dumb") else 24 if re.search(r"direct|kitty|foot|alacritty|ghostty", term) else 8


def knows_signs():
    """Whether blocks and lines arrive. On Windows we write letters, not bytes, so they always do."""
    if WINDOWS:
        return True
    try:
        "▀─►√".encode(sys.stdout.encoding or "ascii")
        return True
    except (UnicodeEncodeError, LookupError):
        return False


def tell(*words, end="\n"):
    """Prints, whatever letters the other end knows."""
    text = " ".join(words)
    try:
        text.encode(sys.stdout.encoding or "ascii")
    except (UnicodeEncodeError, LookupError):
        text = text.translate(PLAIN).encode(sys.stdout.encoding or "ascii", "replace").decode(sys.stdout.encoding or "ascii")
    sys.stdout.write(text + end)
    sys.stdout.flush()


INKS = [0]


def ready():
    """Makes the plain commands' way out fit: colours only for eyes, and letters that whoever reads along knows."""
    INKS[0] = 0
    if not sys.stdout:
        return
    seen = sys.stdout.isatty()
    if WINDOWS:
        with contextlib.suppress(Exception):
            import ctypes
            k, n = ctypes.WinDLL("kernel32"), ctypes.c_uint32()
            k.GetStdHandle.restype = ctypes.c_void_p
            if not seen:                        # into a file or another program: the letters this console is set to
                sys.stdout.reconfigure(encoding=f"cp{k.GetConsoleOutputCP() or 65001}", errors="replace")
            else:
                h = ctypes.c_void_p(k.GetStdHandle(0xFFFFFFF5))
                seen = k.GetConsoleMode(h, ctypes.byref(n)) and k.SetConsoleMode(h, n.value | 5)
    INKS[0] = colours() if seen else 0


def dye(text, ink, bold=False):
    if not INKS[0] or not text:
        return text
    return f"\x1b[{'1;' * bold}38;" + (f"2;{ink >> 16};{ink >> 8 & 255};{ink & 255}m" if INKS[0] == 24 else f"5;{near(ink)}m") + f"{text}\x1b[0m"


def place_of(look, words, goal=False):
    """What somebody typed: "go:/Downloads", "pc", "Downloads/x.zip" on this device, "."."""
    m = re.match(r"(?i)\s*([a-z ]{2,})\s*(?::(.*))?$", words, re.S)
    if m and m[1].strip().lower() in TYPED:
        head = TYPED[m[1].strip().lower()] or look.me
        if m[2] is None or not m[2].strip():
            return f"{head}:" if goal else f"{head}:/"
        path = m[2] if m[2][:1] == "/" else "/" + m[2]
        return f"{head}:" + ("/" + path.replace("\\", "/").strip("/") if head == "box" else "/" + path.strip("/"))
    return look.place(os.path.abspath(os.path.expanduser(words)))


def row(i, name):
    """One line of a list."""
    folder = is_folder(i)
    tell(f"{pad(big(i.get('size')) if not folder else '', 8, True)}  " + dye(pad(when(i.get("time")) if i.get("time") else "", 8), DUST) + "  " + (dye(name + "/", RED, True) if folder else name))


def do_list(look, at):
    try:
        first = look.list(at, first=0, most=1000)
    except line_().No as n:
        if n.what != "nothing":
            raise
        what = look.about(at)                   # one file
        if is_folder(what):
            raise
        row(what, safe(at))
        return 0
    tell(dye(trail(at), BONE, True) + (dye(f"   {big(first['free'])} free", DUST) if first.get("free") else ""))
    disks, items, n = first.get("disks") or [], first.get("items", []), 0
    for i in disks:
        row({**i, "kind": "disk"}, f"{shown(i)}  ({safe(i.get('at', ''))})")
    while items:
        for i in items:
            row(i, shown(i))
        n += len(items)
        if n >= first.get("total", 0):
            break
        items = look.list(at, first=n, most=1000).get("items", [])
    if not disks and not n:
        tell("Nothing to show in here.")
    if first.get("odd"):
        tell(f"{count(first['odd'], 'name')} here can't be read.")
    return 0


def meant(look, words):
    """The places behind what was typed. With * and ? it can be many, here and on the other devices."""
    import fnmatch
    import glob
    if not re.search(r"[*?]", words):           # a device is never copied as a whole, so a folder that is called "go" is meant here
        return [look.place(os.path.abspath(words)) if ":" not in words and os.path.exists(words) else place_of(look, words)]
    if not re.match(r"(?i)\s*[a-z ]{2,}:", words):
        return [look.place(os.path.abspath(p)) for p in sorted(glob.glob(os.path.expanduser(words)))]
    at = place_of(look, words)
    up, name = above(at)
    if re.search(r"[*?]", up):
        return [at]
    found, n = [], 0
    while True:
        got = look.list(up, first=n, most=1000)
        found += [join(up, i["name"]) for i in got.get("items", []) if fnmatch.fnmatch(i["name"].casefold(), name.casefold())]
        n += len(got.get("items", []))
        if not got.get("items") or n >= got.get("total", 0):
            return found


class Typed:
    """The line somebody has just typed, still standing above: its letters burn as far as the copy is.
    Only when the console itself says that exactly this line stands right above, and only colours change, never a letter."""
    def __init__(self, words, kernel=None):
        self.con, self.words = Windows(kernel), words
        k, c = self.con.k, self.con.c
        if not kernel:
            for ask, room in ((k.ReadConsoleOutputCharacterW, c.c_wchar_p), (k.ReadConsoleOutputAttribute, c.c_void_p)):
                ask.argtypes = [c.c_void_p, room, c.c_uint32, c.c_uint32, c.c_void_p]
        self.con.o = k.GetStdHandle(0xFFFFFFF5)
        self.size, self.line, self.sure = self.shape(), None, False
        quote = "[\"']?"
        found = list(re.finditer(r"legion(?:\.cmd)?\"?\s+copy\s+" + r"\s+".join(f"{quote}({re.escape(w)}){quote}" for w in words) + r"\s*$", self.above()[0], re.I))
        if not found or any(long(ch) != 1 or ord(ch) > 0xFFFF for w in words for ch in w):
            raise OSError("not certain")
        self.line, start, self.back = found[-1][0].rstrip(), found[-1].start(), 8
        self.parts = [(found[-1].start(n + 1) - start, found[-1].end(n + 1) - start) for n in range(len(words))]

    def shape(self):
        b = self.con.info()
        return b and b[5] == 0 and (b[0], b[7], b[8] - b[6])

    def above(self, reach=1 << 15):
        """What stands in the window above the cursor, so many rows in one string, and which row it begins with. Empty: it can't be told."""
        b = self.con.info()
        if not b or not self.size or self.shape() != self.size or not b[6] <= b[3] <= b[8]:
            return "", 0
        c, wide_, rows, got, first = self.con.c, b[0], [], self.con.c.c_uint32(), max(b[6], b[3] - reach)
        for y in range(first, b[3]):
            room = c.create_unicode_buffer(wide_ + 1)
            if not self.con.k.ReadConsoleOutputCharacterW(self.con.o, room, wide_, y << 16, c.byref(got)):
                return "", 0
            text = "".join(room[n] for n in range(wide_))
            rows.append(text if got.value == wide_ and all(long(ch) == 1 for ch in text) else "\0" * wide_)        # with wide letters the places can't be counted
        return "".join(rows), first - b[6]

    def look(self, row, x):
        """The colour of one cell, as the console counts them."""
        b, n, got = self.con.info(), self.con.c.c_uint16(), self.con.c.c_uint32()
        return self.con.k.ReadConsoleOutputAttribute(self.con.o, self.con.c.byref(n), 1, (b[6] + row) << 16 | x, self.con.c.byref(got)) and n.value

    def paint(self, words):
        """{which word: the colour of each letter}, None is the ordinary one. False: that's not possible (any more), and nothing was touched."""
        at = -1
        for reach in (self.back, 1 << 15) if self.line else ():
            text, first = self.above(reach)
            if (at := text.rfind(self.line)) >= 0:
                break
        if at < 0:
            self.line = None
            return False
        wide_, out = self.size[0], ""
        self.back = (len(text) - at) // wide_ + 3
        at += first * wide_
        cell = lambda k, end, ink: "\x1b[{};{};{};{};{}$r".format(k // wide_ + 1, k % wide_ + 1, k // wide_ + 1, k % wide_ + end - k, ink)
        for n, inks in words.items():
            k, start = 0, at + self.parts[n][0]
            while k < len(inks):
                end = k + 1
                while end < len(inks) and inks[end] == inks[k] and (start + end) % wide_:
                    end += 1
                out += cell(start + k, start + end, "39" if inks[k] is None else f"38;2;{inks[k] >> 16};{inks[k] >> 8 & 255};{inks[k] & 255}")
                k = end
        if not self.sure:                       # the first time: does this console know how to change a colour?
            y, x = divmod(at, wide_)
            before = self.look(y, x)
            tell(cell(at, at + 1, "38;2;255;255;255;48;2;128;0;0"), end="")
            self.sure = self.look(y, x) != before
            tell(cell(at, at + 1, "39;49"), end="")
            if not self.sure:
                self.line = None
                return False
        tell(out, end="")
        return True


def typed(words):
    """The line above, if it's certain where it stands."""
    if WINDOWS and INKS[0] == 24 and sys.stdout.isatty() and sys.stdin and sys.stdin.isatty():
        with contextlib.suppress(Exception):
            return Typed(words)
    return None


def embers(many, part, fire, t):
    """The colours of so many letters when so much of them has burnt. None: not yet."""
    edge, out = part * many, []
    for n in range(many):
        far = edge - n
        hot = BONE, fire[3], fire[4], fire[3], fire[2]
        out.append(None if far <= 0 else mix(fire[2], mix(fire[1], DUST, .7), min(1, (far - 1) / 4)) if far >= 1 else mix(mix(hot[int(far * 4)], hot[int(far * 4) + 1], far * 4 % 1), fire[4], .2 + .2 * math.sin(t * 11)))
    return out


def do_copy(look, froms, to, line=None):
    """Copies, and shows how far it is: the names burn, in the line that was typed if that's possible. Ctrl+C stops it. A window that is simply closed doesn't."""
    goal, wait, origin = place_of(look, to, goal=True), [], {}
    for n, f in enumerate(froms):
        some = meant(look, f)
        origin.update((i, n) for i in some)
        if not some:
            tell(f"Nothing is called {safe(f)}.")
            return 1
        wait += some
    seen = look.copies()
    after, of, jobs, last, bad, live = seen["now"], seen["of"], {}, "", 0, sys.stdout.isatty()

    def burning(end=False):
        """The letters above, as far as their files are. When all is through they keep the colour of the device they came from."""
        nonlocal line
        words = {}
        for n, f in enumerate(froms if line else ()):
            of_it = [j for j in jobs.values() if origin.get(j["from"]) == n]
            many, fire = sum(k == n for k in origin.values()), FIRE.get(split(of_it[0]["from"])[0], FIRE["thor"]) if of_it else FIRE["thor"]
            part = sum(1 if j["state"] == "done" else min(1, (j.get("done") or 0) / j["size"]) if j.get("size") else 0 for j in of_it) / max(1, many)
            words[n] = [fire[2] if len(of_it) == many and all(j["state"] == "done" for j in of_it) else None] * len(f) if end else embers(len(f), part, fire, time.monotonic())
        if line and not line.paint(words):
            line = None

    def over(j):
        """One is through."""
        nonlocal last
        if live and last:
            tell("\r" + " " * long(last) + "\r", end="")
        last = ""
        lies = j.get("at") or to
        if j["state"] == "done":
            tell(f"{shown(j)} is in {trail(above(lies)[0] or lies)} now{renamed(j)}." + (f" {safe(j['words'])}" if j.get("words") else ""))
        else:
            tell(f"{shown(j)}: {safe(j.get('words') or 'stopped.')}")
        return j["state"] != "done"
    try:
        while True:
            going = [j for j in jobs.values() if j["state"] in BUSY]
            if wait and len(going) < 100:
                try:
                    jobs.update({j["id"]: j for j in look.copy(wait[:100], goal, by="terminal")})
                    del wait[:100]
                except line_().No as n:
                    if n.what not in ("many", "busy"):
                        raise
            got = look.copies(after=after, of=of)
            after, of = got["now"], got["of"]
            for j in got["copies"]:
                if j["id"] in jobs:
                    before, jobs[j["id"]] = jobs[j["id"]], j
                    if j["state"] not in BUSY and not before.get("told"):
                        bad += over(j)
                        j["told"] = True
            going = [j for j in jobs.values() if j["state"] in BUSY]
            if not going and not wait:
                burning(True)
                return 1 if bad else 0
            for tick in range(3 if live and going else 0):
                burning()
                j = min(going, key=lambda j: (j["state"] != "going", j.get("made") or 0))
                size, done, more = j.get("size") or 0, j.get("done") or 0, len(going) + len(wait) - 1
                part, fire = min(1, done / size) if size > 0 else 0, FIRE.get(split(j["from"])[0], FIRE["thor"])
                words = safe(j.get("words")) or "waiting" if j["state"] == "waiting" else f"{int(100 * part)} %  {big(j.get('speed') or 0)}/s"
                words += f"  and {more:,} more" if more else ""
                wide_ = shutil.get_terminal_size().columns - 2
                name = squeeze(shown(j), max(10, wide_ - long(words) - 4))
                now = cut(f"{name}  {words}", wide_)
                paint = now
                if now.startswith(name) and not line:       # here the name is the bar
                    paint = "".join(dye(c, ink, n == int(part * len(name))) if ink else c for n, (c, ink) in enumerate(zip(name, embers(len(name), part, fire, time.monotonic())))) + now[len(name):]
                tell("\r" + paint + " " * max(0, long(last) - long(now)), end="")
                last = now
                time.sleep(.1)
            if not (live and going):
                time.sleep(.3)
    except KeyboardInterrupt:
        for j in jobs.values():
            if j["state"] in BUSY:
                look.stop(j["id"])
        burning(True)
        tell("\nStopped. What wasn't there yet is gone, the original is untouched.")
        return 1


def do_find(look, words):
    """Every device that is on, each in its own time."""
    if not words.strip():
        tell("What should I look for? For example: legion find holiday")
        return 1
    came, waiting, many, silent, wish = queue.SimpleQueue(), 0, 0, [], Wish(words)
    if wish.sifts and sys.stdout.isatty():
        tell(dye(f"Looking for {safe(str(wish))}", DUST))

    def one(head):
        try:
            for got in wish.ask(look, f"{head}:/"):
                came.put((head, got, None))
            came.put((head, None, None))
        except Exception as problem:
            came.put((head, None, trouble(problem, look)))
    for d in look.devices():
        if d.get("head") not in ORDER or wish.heads and d["head"] not in wish.heads:
            continue
        if d.get("state") != "on":
            silent.append(safe(d.get("words")) or f"The {CALLED[d['head']]} is off.")
            continue
        waiting += 1
        threading.Thread(target=one, args=(d["head"],), daemon=True).start()
    while waiting:
        try:
            head, got, bad = came.get(timeout=.3)           # so Ctrl+C gets through on Windows, too
        except queue.Empty:
            continue
        for i in (got or {}).get("hits", []):
            many += 1
            row(i, safe(i.get("at") or ""))
        if not got:
            waiting -= 1
            silent += [bad.words] if bad else []
    if not many:
        tell(none(wish, True))
    for words in silent:
        tell(words)
    return 0 if many else 1


def nearest(look, head, words):
    """The folder of that name which lies nearest to the top, so nobody has to remember the way."""
    wish, looked, live = Wish(f'"{words}"'), 0, sys.stdout.isatty()
    wish.kind, first = "folder", None
    for got in wish.ask(look, f"{head}:/"):
        for i in got["hits"]:
            depth = i["at"].count("/"), i["name"].casefold() != words.casefold(), len(i["name"])
            if first is None or (depth[1], depth[0], depth[2]) < first[0]:
                first = (depth[1], depth[0], depth[2]), i["at"]
        if first and not first[0][0] or got.get("looked", 0) > 20000 and first:           # called exactly so: the nearest ones come first
            break
        if live and got.get("looked", 0) > looked + 2000:
            looked = got["looked"]
            tell(f"\rLooking for {squeeze(safe(words), 40)} {MORE} {looked:,}", end="")
    if live and looked:
        tell("\r" + " " * 70 + "\r", end="")
    if not first:
        tell(f"No folder on {'this PC' if head == look.me == 'box' else 'the ' + CALLED[head]} is called \"{safe(words)}\".")
    return first and first[1]


def do_open(look, at):
    """Opens a file here, with the program that belongs to it. A folder opens in the window."""
    what = look.about(at)
    if is_folder(what):
        return browse(look, at)
    name = what["name"]
    if runs(name):
        tell(f"{safe(name)} could start something, so I don't open it. legion copy brings it here.")
        return 1
    if split(at)[0] == look.me:
        path = look.path(at)
    else:
        path, live = os.path.join(own_folder(), line_().clean(name)), sys.stdout.isatty()
        look.save(at, path, lambda done, size: tell(f"\rFetching {squeeze(safe(name), 40)}  {100 * done // size if size else 100} %", end="") if live else None)
        tell() if live else None
    if runs(path):
        tell("That could start something, so I don't open it.")
        return 1
    try:
        start(path)
    except OSError:
        tell("There is no program here for this kind of file.")
        return 1
    if words := only_copy(at, name, look.me):
        tell(" ".join(words))
    return 0


def do_log(look, words):
    got = look.ledger(most=40, words=words)
    for e in reversed(got.get("entries", [])):
        tell(safe(told(e)) + ("" if e.get("state") == "done" else {"going": " (on its way)", "waiting": " (waiting)", "stopped": " (stopped)"}.get(e.get("state"), " (broke off)")))
    if not got.get("entries"):
        tell("Nothing like that has passed through Legion." if words else "Nothing has passed through Legion yet.")
    elif got.get("says"):
        tell(safe(got["says"]))
    return 0


def browse(look, start_="", here=""):
    """The whole window."""
    if not (sys.stdin and sys.stdin.isatty() and sys.stdout.isatty()):
        tell("This needs a window with a keyboard. \"legion help\" shows the plain commands.")
        return 1
    term = Windows() if WINDOWS else Unix()
    screen = Screen(80, 24, colours(), not knows_signs())
    going, crash = 0, ""
    try:
        term.open()
        going = App(look, term, screen, start_, here).run()
    except OSError:
        crash = "" if term.gone else "This window can't show it. Try it in Windows Terminal." if WINDOWS else "This terminal can't show it."
    except Exception as problem:                # never leave a terminal that nobody can use
        where = traceback.extract_tb(problem.__traceback__)[-1]
        crash = f"Something in here broke, that's a bug: {type(problem).__name__} in line {where.lineno}. Your files are fine."
    finally:
        with contextlib.suppress(Exception):
            term.close()
        if isinstance(term, Windows):
            term.finished.set()
    if term.gone:
        return 0
    if crash:
        tell(crash)
        return 1
    if going:
        tell(f"{count(going, 'copy is', 'copies are')} still going on. {'It goes' if going == 1 else 'They go'} on without this window. Type legion to look again.")
    return 0


def main(args):
    for stream in (sys.stdout, sys.stderr):
        if stream and hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")
    what = args[0].lower() if args else ""
    if what in ("help", "-h", "--help", "/?"):
        legion = line_()
        tell(legion.__doc__.strip() if args[1:2] == ["all"] else __doc__.strip().rpartition("\n\n")[0])
        return 0
    legion = line_()
    folder = re.fullmatch(r"(?i)((?:legion )?go|thor|pc|box|computer|mother ?box) +([^:]+)", " ".join(args))       # "legion thor saves"
    mine = folder or what in ("", "look", "copy", "log", "ledger", "find", "open") or re.split(":", " ".join(args).lower())[0].strip() in TYPED
    if not mine or what == "look" and args[1:2] in (["on"], ["off"]):
        return legion.main(args)
    if not hasattr(legion, "Look"):
        tell("Legion on this device needs an update first." + (" Open Legion in the Start menu and pick 3." if WINDOWS else ""))
        return 1
    look = None
    try:
        ready()
        look = legion.Look()
        rest = args[1:]
        if what == "look" and rest:
            return do_list(look, place_of(look, " ".join(rest)))
        if what == "copy":
            if len(rest) < 2:
                tell("What, and where to? For example: legion copy \"go:/Downloads/x.zip\" .")
                return 1
            return do_copy(look, rest[:-1], rest[-1], typed(rest))
        if what in ("log", "ledger"):
            return do_log(look, " ".join(rest))
        if what == "find":
            return do_find(look, " ".join(rest))
        if what == "open" and rest:
            return do_open(look, place_of(look, " ".join(rest)))
        if folder:
            begin = nearest(look, TYPED[folder[1].lower()], folder[2])
            return browse(look, begin, "") if begin else 1
        begin = place_of(look, " ".join(args)) if what not in ("", "look", "open") else ""
        here = ""
        with contextlib.suppress(Exception):
            here = look.place(os.getcwd())
        return browse(look, begin, here)
    except (legion.No, legion.Away, Trouble, OSError) as problem:
        if isinstance(problem, BrokenPipeError):
            raise
        tell(trouble(problem, look).words)
        return 1


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except KeyboardInterrupt:
        sys.exit(1)
    except BrokenPipeError:                     # "legion log | more", and enough of it
        os.dup2(os.open(os.devnull, os.O_WRONLY), 1)
        sys.exit(1)
