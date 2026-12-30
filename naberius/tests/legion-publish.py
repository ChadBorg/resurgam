"""Giving out a new version (legion/app/publish.sh), with a key and a repo of its own and a pretend app: whoever can only write to the repo decides nothing there, not even the number."""
import json, os, re, shutil, subprocess, sys, tempfile, time
here = os.path.dirname(os.path.realpath(__file__)); near = os.path.join(here, "..")
if not shutil.which("git") or not shutil.which("openssl"):
    sys.exit("WRONG: publish.sh can't be tried, git or openssl is missing here")
top = tempfile.mkdtemp(prefix="legion-publish-"); bad = tried = 0
env = {"PATH": os.environ["PATH"], "HOME": top, "TMPDIR": top, "LEGION_KEY": f"{top}/key", "REMOTE": f"{top}/there", "OUT": f"{top}/out", "GIT_CONFIG_NOSYSTEM": "1",
       **{f"GIT_{who}_{k}": v for who in ("AUTHOR", "COMMITTER") for k, v in (("NAME", "Tester"), ("EMAIL", "tester@example.invalid"))}}
sys.dont_write_bytecode = True


def want(name, got, right=True):
    global bad, tried
    ok = got == right; tried += 1; bad += not ok
    if not ok or "-v" in sys.argv:
        print("ok   " if ok else "WRONG", name, "" if ok else f"\n      got  {got!r}\n      not  {right!r}", flush=True)


def run(*a, cwd=f"{top}/repo", data=None):
    r = subprocess.run(a, cwd=cwd, env=env, input=data, capture_output=True, text=True); assert r.returncode == 0, r.stderr
    return r.stdout.strip()


def publish(*words, **more):
    r = subprocess.run(["bash", f"{top}/repo/naberius/legion/app/publish.sh", *words], cwd=top, env={**env, **more}, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=120)
    return r.returncode == 0, r.stdout + r.stderr


def out(ref="updates"):
    """What is given out: (number the list says, whether every file is there as signed)."""
    blob = subprocess.run(["git", "show", ref + ":latest"], cwd=f"{top}/there", env=env, capture_output=True).stdout; what = keep.latest(blob)
    if not what:
        return None
    import hashlib
    same = all(hashlib.sha256(subprocess.run(["git", "show", f"{ref}:{what['number']}/{n}"], cwd=f"{top}/there", env=env, capture_output=True).stdout).hexdigest() == f["sha256"] for n, f in what["files"].items())
    return what["number"], same


def commit(who, says):
    run("git", "add", "-A"); run("git", "-c", f"user.name={who}", "commit", "-q", "--author", f"{who} <x@example.invalid>", "-m", says)


def notes(text):
    """What the page "Patch notes" says, as it is committed."""
    os.makedirs(f"{to}/legion/app/ui", exist_ok=True)
    with open(f"{to}/legion/app/ui/patch-notes.js", "w") as f:
        f.write(f"// a comment\nexport const NOTES = `\n{text}\n0.9.0  2026-01-01\nNew\n- The very first.\n`\n")


def mine(text):
    """What the committed tools/version.json says, from which Legion on the Go reads its own number. A right number has its patch notes, too."""
    if type(text) is int:
        notes(f"{text // 100 + 1}.{text // 10 % 10}.{text % 10}  {time.strftime('%Y-%m-%d')}\nNew\n- Something.\n")
    text = json.dumps({"number": text}) + "\n" if type(text) is int else text; os.makedirs(f"{to}/tools", exist_ok=True)
    with open(f"{to}/tools/version.json", "w") as f:
        f.write(text)
    if run("git", "status", "--porcelain"):
        commit("Builder", "the number")


def pcs(ref="updates"):
    """What the version.json says that goes to the PC."""
    n = out(ref)[0]; return json.loads(run("git", "show", f"{ref}:{n}/pc/version.json", cwd=f"{top}/there"))


# a repo with the real parts, but this test's key and an app that is only a few bytes
os.makedirs(f"{top}/key"); os.makedirs(f"{top}/repo"); run("git", "init", "-q", "-b", "main"); run("git", "init", "-q", "--bare", f"{top}/there")
with open(f"{top}/key/word", "w") as f:
    f.write("only-for-this-test")
run("openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", f"{top}/plain.pem", "-out", f"{top}/cert.pem", "-days", "9", "-subj", "/CN=test")
run("openssl", "pkcs12", "-export", "-inkey", f"{top}/plain.pem", "-in", f"{top}/cert.pem", "-out", f"{top}/key/legion.p12", "-passout", f"file:{top}/key/word")
n = int(run("openssl", "rsa", "-in", f"{top}/plain.pem", "-noout", "-modulus").partition("=")[2], 16)
to = f"{top}/repo/naberius"; shutil.copytree(f"{near}/legion", f"{to}/legion", ignore=shutil.ignore_patterns("app"))
with open(f"{near}/legion/setup.ps1", encoding="utf-8") as f:
    names = re.findall(r"'([^']+)'", re.search(r"(?m)^ +files += (.+)$", f.read())[1])
for name in names:
    if not os.path.exists(f"{to}/{name}"):
        os.makedirs(os.path.dirname(f"{to}/{name}"), exist_ok=True); shutil.copy(f"{near}/{name}", f"{to}/{name}")
with open(f"{to}/legion/keep.py", encoding="utf-8") as f:
    text, hits = re.subn(r"(?s)^KEY = int\(.*?, 16\)$", f"KEY = {n}", f.read(), flags=re.M); assert hits == 1
with open(f"{to}/legion/keep.py", "w", encoding="utf-8") as f:
    f.write(text)
os.makedirs(f"{to}/legion/app", exist_ok=True); shutil.copy(f"{near}/legion/app/publish.sh", f"{to}/legion/app/")
with open(f"{to}/legion/app/build.sh", "w") as f:
    f.write('printf "app %s" "$NUMBER" >"$1"\n')
commit("Builder", "all of it")
import importlib.util
made = importlib.util.spec_from_file_location("keep", f"{to}/legion/keep.py"); keep = importlib.util.module_from_spec(made); made.loader.exec_module(keep)

nothing = lambda said: ("Nothing was made" in said, os.path.exists(f"{top}/out"), run("git", "branch", cwd=f"{top}/there"))
ok, said = publish("--push", "Something."); want("the Go's own Legion has no number: it stops before anything is made, and says what to write", (ok, "version.json, as it is committed, says none" in said, '{"number": 1}' in said, *nothing(said)), (False, True, True, True, False, ""))
for text, says in ((7, "says 7."), ('{"number": "1"}\n', 'says "1".'), ("{", "says none."), ("[1]\n", "says none."), ('{"number": null}\n', "says null.")):
    mine(text); ok, said = publish("--push", "Something."); want(f"it says {text!r}: the same", (ok, says in said, *nothing(said)), (False, True, True, False, ""))
with open(f"{to}/tools/version.json", "w") as f:
    f.write('{"number": 1}\n')
ok, said = publish("--push", "Something."); want("right in the folder, but not committed: the same", (ok, "says null." in said, *nothing(said)), (False, True, True, False, "")); mine(1)
day = time.strftime("%Y-%m-%d")
for name, text in (("only an older version", ""), ("this one further down", f"1.0.2  {day}\nNew\n- Later.\n\n1.0.1  {day}\nNew\n- Now.\n"), ("this one without a single line", f"1.0.1  {day}\nNew\n"), ("a number that only looks like it", f"11.0.1  {day}\nNew\n- Another.\n")):
    notes(text); commit("Builder", "the notes"); ok, said = publish("--push", "Something."); want(f"in the patch notes stands {name}: nothing goes out, and it says where to write", (ok, "nothing about 1.0.1" in said, "ui/patch-notes.js" in said, *nothing(said)), (False, True, True, True, False, ""))
os.remove(f"{to}/legion/app/ui/patch-notes.js"); commit("Builder", "no notes"); ok, said = publish("--push", "Something."); want("no patch notes at all: the same", (ok, "nothing about 1.0.1" in said, *nothing(said)), (False, True, True, False, ""))
notes(f"1.0.1  {day}\nNew\n- Now.\n"); ok, said = publish("--push", "Something."); want("written, but not committed: the same", (ok, "nothing about 1.0.1" in said, *nothing(said)), (False, True, True, False, ""))
notes("1.0.1  2026-01-02\nFixed\n- Now.\n"); commit("Builder", "another day"); ok, said = publish("Something."); want("with another day in it, it says so and goes on", (ok, "give 2026-01-02 as the day of 1.0.1" in said, "Nothing is out yet" in said), (True, True, True))
shutil.rmtree(f"{top}/out"); mine(1)
want("the PC's setup doesn't fetch that file", "tools/version.json" in names, False)
ok, said = publish("Something."); want("without --push nothing goes out", (ok, "Nothing is out yet" in said, run("git", "branch", cwd=f"{top}/there")), (True, True, ""))
ok, said = publish("--push", "The first one."); want("the first one", (ok, out()), (True, (1, True))); ok or print(said)
want("the PC gets its own, with what is new", {k: v for k, v in pcs().items() if k != "date"}, {"number": 1, "new": ["The first one."]})
with open(f"{to}/legion/setup.ps1", encoding="utf-8") as f:
    text = f.read()
with open(f"{to}/legion/setup.ps1", "w", encoding="utf-8") as f:
    f.write(text.replace("= 'tools/legion.py',", "= 'tools/version.json', 'tools/legion.py',"))
mine(2)
with open(f"{to}/legion/page.html", "a") as f:
    f.write("<!-- -->\n")
commit("A stranger", "a small thing")
ok, said = publish("--push", "The next one."); want("the second", (ok, out()), (True, (2, True))); want("and it says whose changes get signed", "A stranger: a small thing" in said)
want("also when somebody puts the Go's into the list for the PC, that one doesn't win", (pcs()["new"], sorted(pcs())), (["The next one."], ["date", "new", "number"]))
want("the one before stays in the history", out("updates~1"), (1, True))

def theirs(latest):
    """Somebody who can write to the repo puts this there."""
    blob = run("git", "hash-object", "-w", "--stdin", cwd=f"{top}/there", data=latest); tree = run("git", "mktree", cwd=f"{top}/there", data=f"100644 blob {blob}\tlatest\n")
    run("git", "update-ref", "refs/heads/updates", run("git", "commit-tree", tree, "-m", "x", cwd=f"{top}/there"), cwd=f"{top}/there")


good, two = run("git", "rev-parse", "updates", cwd=f"{top}/there"), run("git", "show", "updates:latest", cwd=f"{top}/there")
for name, latest in (("a number close to the end, unsigned", "AAAA\n" + json.dumps({"number": 2099999998})), ("our signature over other words", two.replace('"number": 2', '"number": 7')), ("nothing at all", ""), ("no number but a command", 'x\n{"number": "$(touch /tmp/x)"}')):
    theirs(latest); was = run("git", "rev-parse", "updates", cwd=f"{top}/there"); ok, said = publish("--push", "Mine."); want(f"{name}: nothing goes out, and it says why", (ok, "never signed by us" in said, run("git", "rev-parse", "updates", cwd=f"{top}/there") == was), (False, True, True))
run("git", "update-ref", "refs/heads/updates", good + "~1", cwd=f"{top}/there")
mine(3); ok, said = publish("--push", "The third."); want("put back to the first: no number is given twice", (ok, "somebody has put it back" in said, out()), (True, True, (3, True)))
run("git", "update-ref", "-d", "refs/heads/updates", cwd=f"{top}/there")
mine(4); ok, said = publish("--push", "The fourth."); want("the branch is gone: also then", (ok, "is gone" in said, out()), (True, True, (4, True)))
was = run("git", "rev-parse", "updates", cwd=f"{top}/there")
for name, wish in (("one that is out already", "4"), ("an older one", "2"), ("far too high, which would end the updates for good", "44"), ("no number", "1.0.7"), ("with a zero before it", "08")):
    ok, said = publish("--push", "Skips.", AS=wish); want(f"asked for {name}: nothing goes out, and it says why", (ok, "AS=" in said, run("git", "rev-parse", "updates", cwd=f"{top}/there")), (False, True, was))
ok, said = publish("--push", "Something.", "AS=7"); want("the wish behind the command isn't taken for a sentence", (ok, "before the command" in said, run("git", "rev-parse", "updates", cwd=f"{top}/there")), (False, True, was))
mine(5); ok, said = publish("--push", "Skips two.", AS="7"); want("another number was asked for than the file says: nothing goes out", (ok, "says 5." in said, '{"number": 7}' in said, run("git", "rev-parse", "updates", cwd=f"{top}/there")), (False, True, True, was)); mine(7)
ok, said = publish("--push", "Skips two.", AS="7"); want("asked for 1.0.7 after 1.0.4: that's the one", (ok, "Version 1.0.7," in said, out()), (True, True, (7, True))); ok or print(said)
mine(8); ok, said = publish("--push", "The one after."); want("and the next one goes on from there", (ok, out()), (True, (8, True)))
mine(15); ok, said = publish("--push", "A greater step.", AS="15"); want("number 15 is read as 1.1.5", (ok, "Version 1.1.5," in said, "Legion-1.1.5.apk" in said, out()), (True, True, True, (15, True))); ok or print(said)
mine(20); ok, said = publish("--push", "A bundle.", AS="20"); want("number 20 is read as 1.2.0", (ok, "Version 1.2.0," in said, out()), (True, True, (20, True))); ok or print(said)
ok, said = publish("--push", "Too far.", AS="101"); want("past the next round hundred: no", (ok, "AS=" in said, out()), (False, True, (20, True)))
mine(100); ok, said = publish("--push", "A big one.", AS="100"); want("the next round hundred is the big step: 2.0.0", (ok, "Version 2.0.0," in said, "Legion-2.0.0.apk" in said, out()), (True, True, True, (100, True))); ok or print(said)
want("the key stays where it is", [p for p in run("git", "log", "--all", "--name-only", "--format=", cwd=f"{top}/there").split() if "p12" in p or "word" in p], [])

shutil.rmtree(top, ignore_errors=True)
print(f"Legion's publish.sh: {tried - bad} of {tried} right." if bad else f"Legion's publish.sh: {tried} checks, all right.")
sys.exit(bool(bad))
