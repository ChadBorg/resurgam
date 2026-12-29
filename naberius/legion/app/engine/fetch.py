"""Brings the sources of the engine and looks whether they are the right ones: fetch.py parts.txt FOLDER

file: the sum of the file. tree: Google packs its archives anew each time, so the sum is over the names and contents in it. text: one file, as Google shows it."""
import base64, hashlib, io, os, sys, tarfile, urllib.request


def tree(data):
    all_ = hashlib.sha256()
    with tarfile.open(fileobj=io.BytesIO(data)) as t:
        for m in sorted((m for m in t if m.isfile()), key=lambda m: m.name):
            all_.update(f"{m.name}\0{hashlib.sha256(t.extractfile(m).read()).hexdigest()}\n".encode())
    return all_.hexdigest()


folder = sys.argv[2]
os.makedirs(folder, exist_ok=True)
for line in open(sys.argv[1]):
    if line.startswith("#") or not line.strip():
        continue
    want, kind, name, url = line.split()[:4]
    at = os.path.join(folder, name)
    if not os.path.exists(at):
        with urllib.request.urlopen(url, timeout=60) as r:
            data = r.read()
        if kind == "text":
            data = base64.b64decode(data)
        with open(at + ".new", "wb") as f:
            f.write(data)
        os.replace(at + ".new", at)
    data = open(at, "rb").read()
    got = tree(data) if kind == "tree" else hashlib.sha256(data).hexdigest()
    if got != want:
        sys.exit(f"Wrong checksum: {at}. Nothing was built.\n{got} {kind} {name}")
