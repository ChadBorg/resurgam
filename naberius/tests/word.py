"""The word "legion" as somebody types it on the Go: from what really gets installed, against folders of its own.

    word.py <build folder>
"""
import json
import os
import pty
import select
import shutil
import subprocess
import sys
import tempfile
import time

build = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "build"); bad = 0
tmp = tempfile.mkdtemp(prefix="nab-word-")


def want(what, right, said=""):
    global bad
    if not right:
        bad = 1; print(f"WRONG: {what}: {said}")


try:
    if shutil.which("cmake"):
        how = ["cmake", "--install", build]
    else:                               # this Go has none, the container of build.sh does
        how = ["podman", "run", "--rm", "--security-opt", "label=disable", "-v", os.path.dirname(build) + ":/src", "-v", tmp + ":" + tmp, "-e", "DESTDIR=" + tmp + "/out", "naberius-build", "cmake", "--install", "/src/" + os.path.basename(build)]
    done = subprocess.run(how, env={**os.environ, "DESTDIR": tmp + "/out"}, capture_output=True, text=True)
    word = next((p for p in (tmp + "/out/usr/bin/legion", tmp + "/out/usr/local/bin/legion") if os.path.lexists(p)), "")
    want("there is a word \"legion\"", word and os.access(word, os.X_OK), done.stderr[-300:] or "no bin/legion in what gets installed")
    want("it leads into the image, not out of the build", word and not os.readlink(word).startswith("/"), word and os.readlink(word))
    # all the programs of this machine but the word itself: on a Go that has Legion already it lies in /usr/bin
    bare = tmp + "/bare"; os.makedirs(bare)
    for name in os.listdir("/usr/bin"):
        if name != "legion":
            os.symlink("/usr/bin/" + name, bare + "/" + name)
    at = tmp + "/legion"; os.makedirs(at); kept = at + "/settings.json"
    env = {"HOME": tmp + "/home", "PATH": os.path.join(os.path.dirname(os.path.realpath(__file__)), "apart") + ":" + bare, "NABERIUS_LEGION": at, "NABERIUS_LEGION_ALONE": "1", "XDG_RUNTIME_DIR": tmp, "TERM": "xterm-256color", "LANG": "C.UTF-8"}
    os.makedirs(env["HOME"])
    say = lambda *words: subprocess.run([word or "false", *words], env=env, cwd="/", capture_output=True, text=True, timeout=60)
    r = say("look", "off"); want("not linked yet: he says so", r.returncode == 2 and "isn't part of Legion yet" in r.stdout, r)
    with open(kept, "w") as f:
        json.dump({"head": "go", "key": "00" * 32, "at": ["127.0.0.1:9"]}, f)
    shut = lambda: json.load(open(kept)).get("look") is False
    r = say("look", "off"); want("legion look off closes this Go", shut() and "is closed" in r.stdout, r)
    want("without the word here it names a way that exists", "legion.py\" look on" in r.stdout and os.path.isfile(r.stdout.split('-I "')[-1].split('"')[0]), r.stdout)
    env["PATH"] = os.path.dirname(word or "/") + ":" + env["PATH"]; r = say("look", "off"); want("closing says how to open it again", "legion look on" in r.stdout and ".py" not in r.stdout, r.stdout)
    r = say("look", "on"); want("legion look on opens it again", not shut() and "is open again" in r.stdout, r)
    r = say("find", "holiday"); want("legion find works as on the PC", "Usage" not in r.stderr and "legion do" not in r.stderr + r.stdout and "mother box" in (r.stdout + r.stderr).lower(), r)

    # typed alone, in a terminal: his cave opens, as on the PC. q ends it
    me, there = pty.openpty(); p = subprocess.Popen([word or "false"], env={**env, "COLUMNS": "100", "LINES": "30"}, cwd="/", stdin=there, stdout=there, stderr=there, start_new_session=True); os.close(there)
    seen, end, sent = b"", time.monotonic() + 15, False
    while time.monotonic() < end and p.poll() is None:
        if select.select([me], [], [], .2)[0]:
            try:
                seen += os.read(me, 65536)
            except OSError:
                break
        if not sent and b"\x1b[?1049h" in seen and len(seen) > 3000:
            sent = True; os.write(me, b"q")
    try:
        p.wait(5)                       # its last picture is out a moment before it is
    except subprocess.TimeoutExpired:
        pass
    want("legion alone opens the window, and q closes it", sent and p.poll() is not None, seen[-300:])
    if p.poll() is None:
        p.kill()
    p.wait()
    r = say(); want("without a terminal it says what it can do", r.returncode == 1 and "legion status" in r.stdout, r)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
sys.exit(bad)
