"""Everything on the sheet does what it says: tests/sayings.py <naberius>. With --write it makes the README's table anew."""
import json, os, re, subprocess, sys
here = os.path.dirname(os.path.realpath(__file__)); top = os.path.join(here, ".."); bad = 0
with open(f"{top}/tools/sayings.json", encoding="utf-8") as f: book = json.load(f)
def wrong(*what):
    global bad; bad = 1; print("WRONG:", *what)
def table():
    lines = ["| Say | What happens |", "| - | - |"]
    for g in book["groups"]:
        for s in book["sayings"]:
            if s["group"] == g["id"]: lines.append("| " + ", ".join(f'"{w}"' for w in [s.get("like", s["say"]), *s["also"]]) + f' | {s["more"]}' + (" (needs Legion)" if "paired" in s.get("when", []) else "") + " |")
    return "\n".join(lines)
with open(f"{top}/README.md", encoding="utf-8") as f: readme = f.read()
START, END = "<!-- from tools/sayings.json -->\n", "\n<!-- end -->"
old = readme.split(START)[-1].split(END)[0]
if "--write" in sys.argv:
    with open(f"{top}/README.md", "w", encoding="utf-8") as f: f.write(readme.replace(START + old + END, START + table() + END))
    sys.exit()
if START not in readme or old != table(): wrong("the table in the README is old. Run python3 tests/sayings.py --write")
# every example goes through the orders
def ask(option, words): return subprocess.run([os.path.abspath(sys.argv[1]), option], input="\n".join(words) + "\n", capture_output=True, text=True, timeout=60).stdout.split("\n")
said = [(w, is_) for s in book["sayings"] for w, is_ in [(s.get("like", s["say"]), s["is"]), *s["also"].items()]]; words = [w for w, _ in said]
for (w, right), order, game in zip(said, ask("--check-orders", words), ask("--check-play", words)):
    got = order[:14].strip() or (f"play {game}" if game else "")
    if got != right: wrong(f'"{w}" is taken as "{got}", the list says "{right}"')
# short enough to read from the couch, and nothing named that isn't there
groups, topics = {g["id"] for g in book["groups"]}, book["topics"]
for s in book["sayings"]:
    if len(s["does"]) > 46 or len(s["say"]) > 28: wrong("too long for the sheet:", s["say"])
    if s["group"] not in groups or not set(s["about"]) <= set(topics) or not s["about"]: wrong("no such group or topic:", s["say"])
    if not set(s.get("when", [])) <= {"game", "game mode", "desktop", "paired"}: wrong("no such time:", s["say"])
    if "..." in s["say"] and "like" not in s: wrong("needs a whole example:", s["say"])
twice = [w for t in topics.values() for w in t["words"]]
for w in {w for w in twice if twice.count(w) > 1}: wrong("in two topics:", w)
for t in topics:
    if not any(t in s["about"] for s in book["sayings"]): wrong("nothing about", t)
# every helper has a line
with open(f"{top}/tools/nab") as f: helpers = {h for line in re.findall(r"^([a-z|]+)\)", f.read(), re.M) for h in line.split("|")}
covered = {h for s in book["sayings"] for h in s.get("nab", [])} | set(book["his own"])
for h in helpers - covered: wrong(f"nab {h} has no line in tools/sayings.json")
for h in covered - helpers: wrong(f"tools/sayings.json names nab {h}, which isn't there")
sys.exit(bad)
