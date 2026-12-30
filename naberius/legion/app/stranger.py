"""Reads the finished APK as a stranger would who wants to get in: stranger.py APK AAPT2 PLAIN DEBUG. What isn't expected here isn't let out of the build."""
import re, struct, subprocess, sys, zipfile

apk, aapt2, plain = sys.argv[1], sys.argv[2], sys.argv[3] == "1"
MAY = {"INTERNET", "ACCESS_NETWORK_STATE", "FOREGROUND_SERVICE", "FOREGROUND_SERVICE_DATA_SYNC", "POST_NOTIFICATIONS", "WAKE_LOCK", "VIBRATE",
       # to renew itself. Android asks the owner once whether it may, takes only what the same key has signed, and puts other apps in only with a question each time
       "REQUEST_INSTALL_PACKAGES", "UPDATE_PACKAGES_WITHOUT_USER_ACTION",
       # to show this screen to the owner's other devices: Android asks each time, the open eye lies over everything meanwhile, and only what other apps play is heard, never the microphone
       "FOREGROUND_SERVICE_MEDIA_PROJECTION", "SYSTEM_ALERT_WINDOW", "RECORD_AUDIO"}
# what others can reach, and the right they need for it: Android's own ones, which no app gets
OPEN = {"org.resurgam.legion.Main": "", "org.resurgam.legion.Share": "", "org.resurgam.legion.Wake": "android.permission.BIND_QUICK_SETTINGS_TILE", "org.resurgam.legion.Drives": "android.permission.MANAGE_DOCUMENTS",
        "org.resurgam.legion.Touch": "android.permission.BIND_ACCESSIBILITY_SERVICE", "org.resurgam.legion.Hold": "android.permission.BIND_VOICE_INTERACTION", "org.resurgam.legion.Held": "android.permission.BIND_VOICE_INTERACTION"}
# what nobody else can reach. Android starts Quiet itself, and wants to see its right there all the same
SHUT = {"org.resurgam.legion.Cave": "", "org.resurgam.legion.Carry": "", "org.resurgam.legion.Give": "", "org.resurgam.legion.Put": "", "org.resurgam.legion.Quiet": "android.permission.BIND_JOB_SERVICE",
        "org.resurgam.legion.Open": "", "org.resurgam.legion.Deaf": ""}
bad = []


def want(what, ok, more=""):
    if not ok:
        bad.append(f"{what} {more}".strip())


tree = subprocess.run([aapt2, "dump", "xmltree", "--file", "AndroidManifest.xml", apk], capture_output=True, text=True, check=True).stdout
elements, path = [], []
for line in tree.splitlines():
    deep = len(line) - len(line.lstrip())
    if m := re.match(r"E: ([\w.-]+)", line.lstrip()):
        while path and path[-1][0] >= deep:
            path.pop()
        path.append((deep, m[1])); elements.append((m[1], {}, [p[1] for p in path[:-1]]))
    elif m := re.match(r'A: (?:http://schemas.android.com/apk/res/android:)?(\w+)(?:\(0x\w+\))?=(?:"(.*?)"|(\S+))', line.lstrip()):
        elements[-1][1][m[1]] = m[2] if m[2] is not None else m[3]
app = next(a for t, a, _ in elements if t == "application")
want("rights", {a["name"].removeprefix("android.permission.") for t, a, _ in elements if t.startswith("uses-permission")} == MAY, "are others than expected")
for flag in ("allowBackup", "fullBackupContent", "usesCleartextTraffic"):
    want(flag, app.get(flag) == "false", str(app.get(flag)))
want("debuggable", (app.get("debuggable", "false") == "true") == (sys.argv[4] == "1"))
want("the engine isn't unpacked", app.get("extractNativeLibs") == "false")
want("testOnly", app.get("testOnly", "false") == "false")
want("rules for the network and for backups", "networkSecurityConfig" in app and "dataExtractionRules" in app)
parts = {(a["name"] if a["name"].startswith("org.") else "org.resurgam.legion" + a["name"]): (t, a) for t, a, _ in elements if t in ("activity", "activity-alias", "service", "receiver", "provider")}
want("parts", set(parts) == set(OPEN) | set(SHUT), str(set(parts) ^ (set(OPEN) | set(SHUT))))
for name, (t, a) in parts.items():
    want("open or shut must be said:", "exported" in a, name)
    want("open to all:", (a.get("exported") == "true") == (name in OPEN), name)
    want("the right for it:", a.get("permission", "") == {**OPEN, **SHUT}.get(name, ""), name)
    want("single files only:", t != "provider" or a.get("grantUriPermissions") == "true", name)
sdk = next(a for t, a, _ in elements if t == "uses-sdk")
want("made for", (sdk.get("minSdkVersion"), sdk.get("targetSdkVersion")) == ("29", "33"), str(sdk))
want("addresses that open the app", [(a["scheme"], a.get("host")) for t, a, _ in elements if t == "data" and "scheme" in a] == [("legion", "sight")] and not any("BROWSABLE" in a.get("name", "") for t, a, _ in elements if t == "category"))

rules = subprocess.run([aapt2, "dump", "xmltree", "--file", "res/xml/network.xml", apk], capture_output=True, text=True, check=True).stdout
want("unencrypted lines", "cleartextTrafficPermitted" in rules and "true" not in rules)

with zipfile.ZipFile(apk) as z, open(apk, "rb") as raw:
    names = z.namelist()
    want("the same name twice:", len(names) == len(set(names)))
    for i in z.infolist():
        n = i.filename
        want("doesn't belong in it:", re.fullmatch(r"AndroidManifest\.xml|classes\d*\.dex|resources\.arsc|res/[\w./-]+|assets/shell\.js|assets/new\.json|assets/LICENSE|lib/arm64-v8a/libengine\.so|assets/ui/[\w./-]+", n) and not re.search(r"(^|/)(test|\.)|\.(java|p12|jks|pem|key|py|md|sh|psd|zip)$|pretend", n), n)
        if n == "resources.arsc":
            raw.seek(i.header_offset + 26); a, b = struct.unpack("<HH", raw.read(4))
            want("Android 11 and later want resources.arsc as it is, on a multiple of four", i.compress_type == zipfile.ZIP_STORED and (i.header_offset + 30 + a + b) % 4 == 0)
        if n.endswith(".so"):
            raw.seek(i.header_offset + 26); a, b = struct.unpack("<HH", raw.read(4))
            want("the engine is used where it lies: as it is, on a page of 16 KB", i.compress_type == zipfile.ZIP_STORED and (i.header_offset + 30 + a + b) % 16384 == 0)
        data = z.read(i)
        for what in (rb"PRIVATE KEY", rb"claude-go", rb"/var/home/", rb"/home/\w", rb"BEGIN CERTIFICATE-----\s*M"):
            want("a trace of where it was made:", not re.search(what, data), f"{n}: {what.decode()}")
        if n.endswith((".js", ".html", ".css")) and not plain:
            for far in re.findall(rb"(?:https?|wss?)://[\w.-]+", data):
                want("an address outside:", far in (b"https://legion.local", b"https://files.legion.local", b"http://www.w3.org"), f"{n}: {far.decode()}")
            want("the ways of the tests:", not re.search(rb"/desk/|localhost|127\.0\.0\.1", data), n)
    if not plain:
        # the cave was mute once and nobody noticed: every recording that heard.js names is in here, and no other
        ear = re.search(rb"const HOW = .*?const FILES", z.read("assets/ui/heard.js") if "assets/ui/heard.js" in names else b"", re.S)
        # GUN, GRAND and SWORD there are lists of what he does, not of recordings: which of it belongs to which big scene
        plays = {w.decode() for w in re.findall(rb'"([a-z0-9-]+)"', re.sub(rb"(?m)^const (?:GUN|GRAND|SWORD) = .*$", b"", ear[0]))} if ear else set()
        there = {n.removeprefix("assets/ui/sound/").removesuffix(".wav") for n in names if n.startswith("assets/ui/sound/")}
        want("the cave can't be heard:", bool(plays) and bool(there), f"{len(plays)} recordings are named, {len(there)} are here")
        want("recordings that are missing:", plays <= there, " ".join(sorted(plays - there)))
        want("recordings that nobody plays:", there <= plays, " ".join(sorted(there - plays)))
        want("nothing in a recording:", all(z.getinfo(f"assets/ui/sound/{n}.wav").file_size > 4000 for n in there & plays), "the shortest one that belongs there is falls.wav, 0.13 s")
        page = z.read("assets/ui/index.html")
        want("the page loads the shell first", b"/shell.js" in page and not re.search(rb"<script(?![^>]*\bsrc=)[^>]*>|\son\w+=", page), "and has no script of its own inside")

for b in bad:
    print("WRONG", b)
print(f"{len(names)} files, {len(parts)} parts, {len(MAY)} rights: " + ("something in it isn't as it should be. It isn't let out." if bad else "nothing a stranger could use."))
sys.exit(bool(bad))
