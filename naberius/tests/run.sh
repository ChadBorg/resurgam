#!/usr/bin/env bash
# Everything that can be checked without a screen, a controller or Claude: tests/run.sh [program]. The image is only built if this passes.
set -uo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
bat="${1:-build/naberius}"; bad=0
export PATH="${PWD}/tests/apart:${PATH}"          # no test reaches the real services of whoever runs this
wrong() { echo "WRONG: $*"; bad=1; }

# What he understands: expected|spoken
while IFS='|' read -r want words; do
    got="$("${bat}" --check-orders <<< "${words}")" || wrong "\"${words}\" ended him"; got="${got:0:14}"; got="${got%"${got##*[![:space:]]}"}"
    [[ "${got}" == "${want}" ]] || wrong "\"${words}\" was taken as \"${got}\" instead of \"${want}\""
done < tests/orders.txt
# What counts as an answer to a question of the mother box: yes, no, later or nothing
diff <(cut -d'|' -f2- tests/answers.txt | "${bat}" --check-answers) <(while IFS='|' read -r want words; do printf '%-14s %s\n' "${want}" "${words}"; done < tests/answers.txt) || wrong "what counts as a yes"
python3 -I tests/sayings.py "${bat}" || wrong "the sheet of everything you can say"

# What he may do without asking: free or ask, then the command. In a repair he may do more.
for kind in rules mending; do
    diff <(cut -c7- "tests/${kind}.txt" | HOME=/var/home/somebody "${bat}" --check-rules "${kind}") "tests/${kind}.txt" || wrong "the ${kind} changed"
done

# Nothing in an answer may be fetched from the network
[[ "$("${bat}" --check-offline | tr '\n' ' ')" == "any: fetched his: stays away " ]] || wrong "a picture in an answer would be fetched"

for f in tools/nab tools/nab-* install.sh build.sh image.sh; do
    case "$(head -n1 "${f}")" in
        *bash*) bash -n "${f}" || wrong "${f}" ;;
        *python*) python3 -I -c 'import ast, sys; ast.parse(open(sys.argv[1]).read())' "${f}" || wrong "${f}" ;;
        *) wrong "${f} is neither" ;;
    esac
done
python3 -I tests/possess-moves.py || wrong "Possession"
tools/nab-cool --check >/dev/null || wrong "cool tune's decisions"
tools/nab-fast --check >/dev/null || wrong "full speed's decisions"
tools/nab-steady --check >/dev/null || wrong "steady beat's decisions"
tools/nab-two --check >/dev/null || wrong "the buttons for two players"
python3 -I tests/play.py >/dev/null || wrong "which game is meant"
python3 -I tests/box.py "${bat}" >/dev/null || wrong "finding the mother box"
python3 -I tests/cool.py || wrong "cool tune and full speed after a crash"
python3 -I tests/steady.py || wrong "steady beat beside the pretend Game Mode"
python3 -I tests/voice.py "${bat}" || wrong "listening never ends"
python3 -I tests/setup.py "${bat}" || wrong "setting up and signing in"
python3 -I tests/pad.py "${bat}" || wrong "a controller that hangs while it's being opened"
python3 -I tests/arms.py "${bat}" || wrong "the controller after two-player mode"
python3 -I tests/asked.py "${bat}" || wrong "orders that do not go together"
python3 -I tests/small.py || wrong "the small jobs"
python3 -I tests/open.py || wrong "opening things"
python3 -I tests/sharp.py || wrong "the sharper picture"
python3 -I tests/freeze.py || wrong "holding the game still"
for f in tools/legion.py tools/legion_door.py tools/legion_sight.py tools/legion_brain.py legion/look.py; do python3 -I -c 'import ast, sys; ast.parse(open(sys.argv[1]).read())' "${f}" || wrong "${f}"; done
python3 -I tests/legion.py || wrong "Legion: the line between the devices and the PC"
python3 -I tests/legion-hold.py || wrong "Legion: the PC when something isn't as it should be"
python3 -I tests/legion-see.py || wrong "Legion: looking into each other"
python3 -I tests/legion-sight.py || wrong "Legion: seeing each other's screens"
python3 -I tests/legion-eye.py "$(dirname "${bat}")/sight/legion-eye" >/dev/null || wrong "Legion: which screen this Go shows"
python3 -I tests/legion-one.py || wrong "Legion: only one Naberius"
python3 -I tests/legion-door.py || wrong "Legion: the door in the file manager"
python3 -I tests/legion-signs.py || wrong "Legion: the signs of the devices"
python3 -I tests/legion-look.py || wrong "Legion: the window on the PC"
python3 -I tests/legion-box.py || wrong "Legion: the brain on the PC and its guard"
python3 -I tests/legion-renew.py || wrong "Legion: it renews itself on the PC"
python3 -I tests/legion-publish.py || wrong "Legion: giving out a new version"
python3 -I tests/word.py "$(dirname "${bat}")" || wrong "Legion: the word \"legion\" on the Go"
python3 -I tests/legion-go.py "${bat}" || wrong "Legion: what he shows and hands over"
python3 -I tests/legion-bat.py "${bat}" || wrong "Legion: he comes and goes on the desktop"

(( bad == 0 )) && echo "Naberius: all checks passed."
exit "${bad}"
