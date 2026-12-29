"""Does the app call only what Android promises to have? android-all, which it is built against, also holds the inner parts, and Android refuses
some of those at run time. public.py FOLDER-WITH-CLASSES CURRENT.TXT...  (one list of the framework, one each of Wi-Fi, the store of files and Java's own part)"""
import os, re, struct, sys


def promised(path):
    """class -> (what it extends, {(name, number of words)}, {fields})"""
    out, pack, now = {}, "", None
    for line in open(path, encoding="utf-8"):
        s = line.strip()
        if m := re.match(r"package (?:@\S+ )*([\w.]+) \{", s):
            pack = m[1]
        elif line.startswith("  ") and not line.startswith("   ") and s.endswith("{"):
            bare = re.sub(r"<[^{]*?>(?=[ {.])", "", re.sub(r"<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>", "", re.sub(r"@[\w.]+(\([^)]*\))? ", "", s)))
            m = re.search(r"(?:class|interface|enum|@interface) ([\w.]+)(.*)\{", bare)
            if not m:
                continue
            now = (set(re.findall(r"[\w.]+", re.sub(r"\b(extends|implements)\b", " ", m[2]))), set(), set())
            out[f"{pack}.{m[1]}"] = now
        elif now and (m := re.match(r"(ctor|method) (.*)", s)):
            bare = re.sub(r"@[\w.]+(\([^()]*(\([^()]*\)[^()]*)*\))? ?", "", m[2])
            while "<" in bare and (less := re.sub(r"<[^<>]*>", "", bare)) != bare:
                bare = less
            if n := re.search(r"([\w.]+)\((.*?)\)", bare):
                now[1].add(("<init>" if m[1] == "ctor" else n[1], len([p for p in n[2].split(",") if p.strip()])))
        elif now and (m := re.match(r"(?:field|enum_constant) .*?([\w$]+)(?: = .*)?;", s)):
            now[2].add(m[1])
    return out


def pool(data):
    """What a class file refers to: (kind, class, name, type)."""
    n, at, all_, i = struct.unpack(">H", data[8:10])[0], 10, {}, 1
    while i < n:
        t = data[at]
        if t == 1:
            size = struct.unpack(">H", data[at + 1:at + 3])[0]; all_[i] = data[at + 3:at + 3 + size].decode("utf-8", "replace"); at += 3 + size
        elif t in (3, 4):
            at += 5
        elif t in (5, 6):
            at += 9; i += 1
        elif t in (7, 8, 16, 19, 20):
            all_[i] = (t, *struct.unpack(">H", data[at + 1:at + 3])); at += 3
        elif t == 15:
            at += 4
        else:
            all_[i] = (t, *struct.unpack(">HH", data[at + 1:at + 5])); at += 5
        i += 1
    for v in list(all_.values()):
        if isinstance(v, tuple) and v[0] in (9, 10, 11):
            name = all_[v[2]]
            yield "field" if v[0] == 9 else "method", all_[all_[v[1]][1]].replace("/", "."), all_[name[1]], all_[name[2]]


def words(kind):
    return len(re.findall(r"\[*(?:L[^;]*;|[BCDFIJSZ])", kind[1:kind.index(")")]))


api = {k: v for path in sys.argv[2:] for k, v in promised(path).items()}


def has(cls, kind, name, n, seen=()):
    if cls not in api or cls in seen:
        return None if cls not in api else False
    up, methods, fields = api[cls]
    if (name in fields) if kind == "field" else (name, n) in methods:
        return True
    if name == "<init>":
        return False
    return any(has(u if u in api else cls.rpartition(".")[0] + "." + u, kind, name, n, (*seen, cls)) for u in up | {"java.lang.Object"})


MICROPHONE = {"android.media.MediaRecorder", "android.speech.SpeechRecognizer"}      # nobody opens it. What apps play is heard by Tape alone, and only by way of the owner's yes
bad = count = 0
for top, _, files in os.walk(sys.argv[1]):
    for f in files:
        if f.endswith(".class"):
            with open(os.path.join(top, f), "rb") as c:
                data = c.read()
            for kind, cls, name, what in pool(data):
                if not cls.startswith(("android.", "com.android.", "dalvik.")):     # Java's own are held to Java 8 by the compiler
                    continue
                count += 1
                if cls in MICROPHONE or name in ("setAudioSource", "RECOGNIZE_SPEECH_ON_DEVICE") or cls.startswith("android.media.AudioRecord") and f[:-6].split("$")[0] != "Tape":
                    bad += 1; print(f"WRONG {f[:-6]}: {cls}.{name} could be the microphone")
                n = words(what) if kind == "method" else 0
                if not has(cls.replace("$", "."), kind, name, n):
                    bad += 1; print(f"WRONG {f[:-6]}: {cls}.{name}{what} isn't promised")
if len(api) < 3000 or count < 250:
    sys.exit(f"WRONG: that can't be right, {len(api)} classes known, {count} calls looked at")
want = b"setAudioPlaybackCaptureConfig" in open(os.path.join(sys.argv[1], "org/resurgam/legion/Tape.class"), "rb").read()
print("ok    the microphone is never opened" if want else "WRONG the sound of the apps isn't what is taken"); bad += not want
print(f"{'ok    ' if not bad else 'WRONG '}{count} calls of Android looked up, {bad} aren't promised")
sys.exit(bool(bad))
