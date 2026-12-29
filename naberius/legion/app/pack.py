"""Puts the APK together: the same bytes from the same source, everything that isn't compressed on a multiple of four, the engine on a page of 16 KB."""
import struct
import sys
import zipfile

plain, dex, out, engine, licence = sys.argv[1:6]
items = {"lib/arm64-v8a/libengine.so": open(engine, "rb").read(), "assets/LICENSE": open(licence, "rb").read()}
for at in (plain, dex):
    with zipfile.ZipFile(at) as z:
        for i in z.infolist():
            if i.filename in items:
                sys.exit(f"twice: {i.filename}")
            items[i.filename] = z.read(i)
STORED = (".arsc", ".png", ".jpg", ".webp", ".woff2", ".ogg", ".mp3", ".so")
with zipfile.ZipFile(out, "w") as z:
    for name in sorted(items, key=lambda n: (n != "AndroidManifest.xml", n)):
        i = zipfile.ZipInfo(name, (1981, 1, 1, 0, 0, 0))
        i.external_attr, i.create_system = 0, 0
        i.compress_type = zipfile.ZIP_STORED if name.endswith(STORED) else zipfile.ZIP_DEFLATED
        if i.compress_type == zipfile.ZIP_STORED:      # the padding stands in a field of its own, as Android's zipalign does it
            begin, page = z.fp.tell() + 30 + len(name.encode()), 16384 if name.endswith(".so") else 4
            pad = -(begin + 6) % page
            i.extra = struct.pack("<HHH", 0xD935, 2 + pad, page) + b"\0" * pad
        z.writestr(i, items[name], compresslevel=9)
