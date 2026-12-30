#!/usr/bin/bash
# Gives out a new version of Legion, for the PC and the Thor:  publish.sh [--push] "What is new." ["One more thing." ["And a third."]]
# The sentences are for the owner, shown once after the renewal. It takes what is committed here (HEAD), builds the app with the next number, puts the PC's files beside it,
# signs the list of all of it, looks at it the way a PC will, and makes one commit of it for the branch "updates". Without --push it stays here.
# With --push it's out: every PC fetches it within three hours and puts it in when nothing is under way, and the Thor gets its app from there.
#   LEGION_KEY     where the signing key lies, as in build.sh. The same key signs the app and the list
#   LEGION_PARTS   as in build.sh
#   OUT            where the app is left for a look or for putting it on by hand (default: here)
#   What people read is made of the number: 5 is 1.0.5, 20 is 1.2.0, 100 is 2.0.0. The owner: a bundle of repairs turns the middle number, a big update the first one. Inside it stays a whole number that is never given twice
#   AS             the number it shall have, 20 for 1.2.0, when some are to be left out. Only upwards, at most ten at once or to the next round ten or hundred: a slip far up couldn't be taken back
#   REMOTE         instead of origin, for trying this. Then with a key of its own, since the last number is kept beside the key
set -euo pipefail
push=; [ "${1:-}" != --push ] || { push=1; shift; }
[ $# -ge 1 ] && [ $# -le 3 ] || { sed -n '2,4p' "$0" >&2; exit 1; }
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; repo="$(git -C "$here" rev-parse --show-toplevel)"
remote="${REMOTE:-origin}" out="$(realpath -m "${OUT:-.}")" key="${LEGION_KEY:-$HOME/.local/state/claude-go/kept/app-key}"
[ -s "$key/legion.p12" ] || { echo "The signing key isn't in $key. Nothing was made." >&2; exit 1; }
for s; do [ -n "$s" ] && [ ${#s} -lt 200 ] || { echo "Each sentence needs fewer than 200 letters. Nothing was made." >&2; exit 1; }; done
for s; do [[ ! $s =~ ^[A-Z_]+= ]] || { echo "\"$s\" belongs before the command, not behind it. Nothing was made." >&2; exit 1; }; done
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-publish-XXXXXX")"; trap 'rm -rf "$work"' EXIT
g() { git -C "$repo" "$@"; }
called() { echo "$(($1 / 100 + 1)).$(($1 / 10 % 10)).$(($1 % 10))"; }

# which number: one more than the last one that is out. What lies there counts only if we have signed it, else whoever can write to the repo would choose our numbers:
# one too high ends all updates for good, one that was there before is never taken by anybody. So the last one is also kept beside the key
parent=; number=1; got=0; was=0; of=
[ ! -s "$key/out" ] || read -r was of <"$key/out"
[[ $was =~ ^[0-9]{1,9}$ ]] || { echo "$key/out should hold the last number that was given out. Nothing was made." >&2; exit 1; }
g ls-remote --exit-code "$remote" refs/heads/updates >/dev/null || got=$?
if [ "$got" = 0 ]; then
    g fetch -q "$remote" refs/heads/updates; parent="$(g rev-parse FETCH_HEAD)"
    there="$({ g show "$parent:latest" 2>/dev/null || :; } | python3 -I -c 'import importlib.util, sys
made = importlib.util.spec_from_file_location("keep", sys.argv[1]); keep = importlib.util.module_from_spec(made); made.loader.exec_module(keep)
what = keep.latest(sys.stdin.buffer.read()); sys.exit("What lies on the branch updates was never signed by us. Somebody else has written there. Nothing was made.") if not what else print(what["number"])' "$here/../keep.py")"
    [ "$there" -ge "$was" ] || echo "$(called "$was") was given out from here, but $(called "$there") lies on the branch updates: somebody has put it back." >&2
    number=$(((there > was ? there : was) + 1))
elif [ "$got" != 2 ]; then echo "I can't ask $remote what is out already. Nothing was made." >&2; exit 1
elif [ "$was" -gt 0 ]; then number=$((was + 1)); echo "$(called "$was") was given out from here, but the branch updates is gone." >&2; fi
if [ -n "${AS:-}" ]; then
    [[ $AS =~ ^[1-9][0-9]{0,8}$ ]] && [ "$AS" -ge "$number" ] && { [ "$AS" -le $((number + 9)) ] || [ "$AS" -eq $(((number + 99) / 100 * 100)) ]; } || { echo "AS=$AS can't be: the next one is $number, and it goes up to $((number + 9)), or to $(((number + 99) / 100 * 100)) for a big one. Nothing was made." >&2; exit 1; }
    number=$AS
fi
# Legion on the Go reads its own number from a committed file, and that has to be the same one. The PC's own version.json is made further down
says="$({ g show HEAD:naberius/tools/version.json 2>/dev/null || :; } | python3 -I -c 'import json, sys
try: print(json.dumps(json.load(sys.stdin)["number"]))
except (ValueError, LookupError, TypeError): pass')"
[ "$says" = "$number" ] || { echo "This is going to be $(called "$number"), number $number, but naberius/tools/version.json, as it is committed, says ${says:-none}. Its only line has to be {\"number\": $number}: change it, commit it and start again. Nothing was made." >&2; exit 1; }
new="$(python3 -I -c 'import json, sys; print(json.dumps(sys.argv[1:], ensure_ascii=False))' "$@")" date="$(date +%F)"
# and people read in the settings what each version brought: the page "Patch notes" has to begin with this one
{ g show HEAD:naberius/legion/app/ui/patch-notes.js 2>/dev/null || :; } | python3 -I -c 'import re, sys
number, today = sys.argv[1:]; top = re.search(r"(?m)^(\d+\.\d+\.\d+) +(\d{4}-\d\d-\d\d)\n((?:.+\n)*)", sys.stdin.read())
if not top or top[1] != number or not re.search(r"(?m)^- \S", top[3]):
    sys.exit(f"The patch notes, as they are committed, have nothing about {number} at the top. Write in naberius/legion/app/ui/patch-notes.js what is new, better and fixed, commit it and start again. Nothing was made.")
if top[2] != today: print(f"By the way: the patch notes give {top[2]} as the day of {number}, and today is {today}.")' "$(called "$number")" "$date"
echo "Version $(called "$number"), from $(g log -1 --format='%h %s' HEAD)"
# whoever has the key signs what others have written, too: so these want to be looked at
if [ -n "$of" ] && g merge-base --is-ancestor "$of" HEAD 2>/dev/null; then echo "Since $(called "$was"):"; g log --format='  %h %an: %s' "$of..HEAD" -- naberius; fi
left="$(g status --porcelain -- naberius)"; [ -z "$left" ] || printf 'Not in it, since it is not committed:\n%s\n' "$left"

# exactly what is committed, nothing that lies around
g archive HEAD naberius | tar -x -C "$work"
nab="$work/naberius" to="$work/to/$number"; mkdir -p "$to/pc" "$out"
NUMBER="$number" DATE="$date" NEW="$new" LEGION_KEY="$key" bash "$nab/legion/app/build.sh" "$to/Legion.apk"
python3 -I - "$nab" "$work/to" "$number" "$date" "$new" <<'END'
import hashlib, json, os, re, shutil, sys
nab, to, number, date, new = *sys.argv[1:3], int(sys.argv[3]), sys.argv[4], json.loads(sys.argv[5])
with open(nab + "/legion/setup.ps1") as f:
    setup = f.read()
files = re.findall(r"'([^']+)'", re.search(r"(?m)^ +files += (.+)$", setup)[1])        # the one list of what belongs on the PC
python = re.search(r"(?m)^ +version += '([\d.]+)'", setup)[1]
for name in files:
    if name.endswith(".py"):
        with open(f"{nab}/{name}", encoding="utf-8") as f:
            compile(f.read(), name, "exec")
    shutil.copy(f"{nab}/{name}", f"{to}/{number}/pc/")
with open(f"{to}/{number}/pc/version.json", "w") as f:
    json.dump({"number": number, "date": date, "new": new}, f)
out = {}
for folder, _, names in os.walk(f"{to}/{number}"):
    for name in names:
        at = os.path.join(folder, name)
        with open(at, "rb") as f:
            data = f.read()
        out[os.path.relpath(at, f"{to}/{number}")] = {"size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
with open(to + "/list", "w") as f:
    json.dump({"what": "legion-updates", "number": number, "date": date, "python": python, "new": new, "files": dict(sorted(out.items()))}, f, indent=1)
END
# the signature is the first line, all the rest is what is signed
{ openssl dgst -sha256 -sign <(openssl pkcs12 -in "$key/legion.p12" -passin "file:$key/word" -nocerts -nodes 2>/dev/null) "$work/to/list" | base64 -w0; echo; cat "$work/to/list"; } >"$work/to/latest"
rm "$work/to/list"

# as a PC will see it: the key built into keep.py, every file, and whether the new keeper runs
cp -r "$to/pc" "$work/pc"; cp "$work/to/latest" "$work/pc/"
python3 -I -c 'import importlib.util, sys
made = importlib.util.spec_from_file_location("keep", sys.argv[1] + "/keep.py"); keep = importlib.util.module_from_spec(made); made.loader.exec_module(keep)
what = keep.whole(sys.argv[1]); sys.exit(0 if what and what["number"] == int(sys.argv[2]) else "A PC would not take this. Nothing was made.")' "$work/pc" "$number"
[ "$(python3 -I "$work/pc/keep.py" check)" = "keeper $number" ] || { echo "The new keeper doesn't run. Nothing was made." >&2; exit 1; }

# one commit, without touching what is checked out
export GIT_INDEX_FILE="$work/index"
(cd "$work/to" && find . -type f -printf '%P\0') | while IFS= read -r -d '' f; do g update-index --add --cacheinfo "100644,$(g hash-object -w --no-filters "$work/to/$f"),$f"; done
commit="$(g -c user.name="Go helper" -c user.email="go-helper@users.noreply.github.com" commit-tree "$(g write-tree)" ${parent:+-p "$parent"} -m "Legion $(called "$number")" -m "$(printf '%s\n' "$@")")"
unset GIT_INDEX_FILE
cp "$to/Legion.apk" "$out/Legion-$(called "$number").apk"
echo "In the commit $commit: latest, $number/Legion.apk and $(find "$to/pc" -type f | wc -l) files for the PC"
sha256sum "$out/Legion-$(called "$number").apk"
if [ -z "$push" ]; then echo "Nothing is out yet. The same with --push gives it out."; exit; fi
printf '%s %s\n' "$number" "$(g rev-parse HEAD)" >"$key/out"
g push -q "$remote" "$commit:refs/heads/updates"
echo "It's out."
[ "$remote" = origin ] || exit 0
echo "Looking at it from outside, that can take a few minutes: GitHub remembers the last list for a while."
python3 -I - "$nab/legion/renew.py" "$number" <<'END'
import hashlib, importlib.util, sys, time
made = importlib.util.spec_from_file_location("renew", sys.argv[1]); renew = importlib.util.module_from_spec(made); made.loader.exec_module(renew)
get, number, end = lambda name, most: renew.Renew.get(None, name, most), int(sys.argv[2]), time.monotonic() + 600
while True:
    try:
        what = renew.keep.latest(get("latest", 1 << 20))
        if what and what["number"] == number and all(hashlib.sha256(get(f"{number}/{name}", f["size"])).hexdigest() == f["sha256"] for name, f in what["files"].items()):
            print(f"Every PC can fetch version {renew.keep.called(number)} now."); break
    except renew.Not:
        pass
    if time.monotonic() > end:
        sys.exit("After ten minutes it can't be fetched from outside as it was signed. Look at the branch updates.")
    time.sleep(20)
END
