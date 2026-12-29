"""Puts the APK together: the same bytes from the same source, everything that isn't compressed on a multiple of four."""
import struct
import sys
import zipfile

plain, dex, out = sys.argv[1:4]
items = {}
for at in (plain, dex):
    with zipfile.ZipFile(at) as z:
        for i in z.infolist():
            if i.filename in items:
                sys.exit(f"twice: {i.filename}")
            items[i.filename] = z.read(i)
STORED = (".arsc", ".png", ".jpg", ".webp", ".woff2", ".ogg", ".mp3")
with zipfile.ZipFile(out, "w") as z:
    for name in sorted(items, key=lambda n: (n != "AndroidManifest.xml", n)):
        i = zipfile.ZipInfo(name, (1981, 1, 1, 0, 0, 0))
        i.external_attr, i.create_system = 0, 0
        i.compress_type = zipfile.ZIP_STORED if name.endswith(STORED) else zipfile.ZIP_DEFLATED
        if i.compress_type == zipfile.ZIP_STORED:      # the padding stands in a field of its own, as Android's zipalign does it
            begin = z.fp.tell() + 30 + len(name.encode())
            pad = -(begin + 6) % 4
            i.extra = struct.pack("<HHH", 0xD935, 2 + pad, 4) + b"\0" * pad
        z.writestr(i, items[name], compresslevel=9)
