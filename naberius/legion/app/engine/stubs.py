"""Makes the libraries to link against out of Android's own lists of what they hold: stubs.py OUT API NAME=LIST.map.txt... They're empty; on the device the real ones
are there. So the linker says at once if something is called that this Android doesn't have."""
import re, subprocess, sys

LETTER = {"N": 24, "O": 26, "P": 28, "Q": 29}
out, api = sys.argv[1], int(sys.argv[2])
for pair in sys.argv[3:]:
    name, path = pair.split("=", 1)
    versions, now, shown = [], None, False
    for line in open(path, encoding="utf-8"):
        code, _, tags = line.partition("#")
        code, tags = code.strip(), tags.split()
        if m := re.match(r"(\w+) \{", code):
            hidden = any(t in ("platform-only", "vndk", "apex", "llndk") for t in tags) or m[1].endswith(("_PRIVATE", "_PLATFORM"))
            now, shown = (m[1], [], hidden), True
        elif code.startswith("}"):
            if not now[2]:
                versions.append((now[0], now[1], code[1:].strip(" ;")))
            now = None
        elif now and code in ("global:", "local:"):
            shown = code == "global:"
        elif now and shown and (m := re.match(r"([\w.]+);", code)):
            arch = [t for t in tags if t in ("arm", "arm64", "x86", "x86_64", "mips", "mips64")]
            since = [LETTER.get(t.split("=")[1]) or int(t.split("=")[1]) for t in tags if re.fullmatch(r"introduced(-arm64)?=(\d+|[N-Q])", t)]
            if "platform-only" in tags or "apex" in tags or "vndk" in tags or "llndk" in tags or arch and "arm64" not in arch or since and max(since) > api:
                continue
            now[1].append((m[1], "var" in tags))
    code, script = [], []
    for v, names, up in versions:
        script.append(f"{v} {{\n  global:\n" + "".join(f"    {n};\n" for n, _ in names) + f"}} {up};\n")
        code += [f"int {n};" if var else f"void {n}(void) {{}}" for n, var in names]
    base = f"{out}/{name}"
    open(base + ".c", "w").write("\n".join(dict.fromkeys(code)) + "\n")
    open(base + ".map", "w").write("".join(script))
    subprocess.run(["clang", f"--target=aarch64-linux-android{api}", "-w", "-fno-builtin", "-nostdlib", "-shared", "-fPIC", "-fuse-ld=lld", f"-Wl,-soname,{name}.so", f"-Wl,--version-script,{base}.map", "-Wl,--undefined-version", "-o", f"{base}.so", base + ".c"], check=True)
    print(name, sum(len(n) for _, n, _ in versions), "names")
