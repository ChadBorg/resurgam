#!/usr/bin/env bash
# The app for the Thor, as far as it can be proved without one: legion-app.sh [check|web|screen|version|ear|android|sun|monitors|go|desk SCRIPT [words]]. Without a word: check, web, screen, version, ear, android.
# Needs podman and the pieces that app/build.sh fetches, so it isn't part of run.sh.
#   check   the parts without Android as plain Java against the real legion.py on 127.0.0.1
#   web     the line to the page in a real browser, with a small page
#   screen  "See its screen" as the owner presses it: the real page with the real shell, and a pretend Go. Then the lowest row of the files' page, with any name on every shape of screen, and more than a hundred files at once while the app, a page or the PC ends, and the page about the light round the sticks
#   version the page "Version" the same way: check for a new one, apply it, come back on it. $OUT: pictures of it
#   ear     whether the cave can be heard: the real page with the real shell, about two minutes in real time
#   android the whole app on Robolectric's pretend Android 13 with two screens, and whether it only calls what Android promises. With $OUT: what holding Home looks like
#   rare [step]  what he does once in a long while: each of them played to its end, taken away, and broken off at every 24th moment (or every STEP), about half an hour
#   sun     seeing the PC: the shell with Moonlight's engine against a real Sunshine in a container of its own (built the first time, 1.5 GB). $OUT: its logs, and what came. PRICE=1: only what each quality costs, with the film FILM
#   monitors  the same with a PC that has two of them, of different shape: which one is seen, and where a tap lands. Then two as on a real desk, where Apollo begins with the second one. $OUT as with sun
#   go      seeing the Go: the shell against the real legion-eye, made of this very source, in an invisible Game Mode, then on an invisible desktop, and with the button from each to the other and back, both made of this Go's own programs. So only on a Go. $BUILD: an image with what sight/CMakeLists.txt asks for. EYE: another legion-eye, for instance the installed one, /usr/libexec/naberius/legion-eye: an older one doesn't say that a game runs on the desktop, and then the check for that is wrong. $OUT: the logs
#   desk    app/ui in that browser with the real shell and the real legion.py, both screens: SCRIPT as in legion-app.d/look.js, pictures go to $OUT
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; nab="$(dirname "${here}")"
parts="${LEGION_PARTS:-${HOME}/.cache/legion-app}"; bad=0
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-app-test-XXXXXX")"; trap 'rm -rf "${work}"' EXIT
podman image exists legion-app-desk || podman build -q -t legion-app-desk -f "${here}/legion-app.d/Containerfile" "${here}/legion-app.d" >/dev/null || exit 1
engine="$(bash "${nab}/legion/app/engine/build.sh" here "${parts}")" || exit 1; engine="$(dirname "${engine}")"
run() {
    podman run --rm --init --name "legion-app-$1-$$" --network "${NET:-none}" --security-opt label=disable --cap-drop all -e LC_ALL=C.UTF-8 -e PARTS -e PAGE -e LOUD -e WIDE -e PRICE -e FILM -e OUT=/out \
        -v "${nab}:/nab:ro" -v "${nab}/legion/app:/app:ro" -v "${here}/legion-app.d:/tests:ro" -v "${parts}:/parts:ro" -v "${engine}:/engine:ro" -v "${work}:/work" "${@:2}"
}
fetch() {       # a list of parts, as app/build.sh does it; "?format=TEXT" is Google's way to show one file of the source
    while read -r sum _ url name; do
        [[ ${sum} =~ ^[0-9a-f]{64}$ ]] || continue
        at="${parts}/${name:-${url##*/}}"
        [[ -s "${at}" ]] || { if [[ ${url} == *format=TEXT ]]; then curl -fsSL --proto =https "${url}" | base64 -d >"${at}.new"; else curl -fsSL --proto =https -o "${at}.new" "${url}"; fi && mv "${at}.new" "${at}"; } || { echo "It can't be fetched: ${url}"; exit 1; }
        echo "${sum}  ${at}" | sha256sum -c --quiet || { echo "Wrong checksum: ${at}"; exit 1; }
    done <"$1"
}
[[ ${1:-all} == android || ${1:-all} == all ]] && fetch "${here}/legion-app.d/parts.txt"
[[ -s "$(echo "${parts}"/android-all-13-*.jar)" ]] || { echo "Run legion/app/build.sh once first: it fetches what this needs."; exit 1; }
case "${1:-all}" in
    check|all) run check legion-app-desk bash /tests/inside.sh check || bad=1 ;;&
    android|all) run android legion-app-desk bash /tests/inside.sh android || bad=1
        [[ -z ${OUT:-} ]] || { mkdir -p "${OUT}"; cp "${work}"/glass-*.png "${OUT}/" || bad=1; } ;;&
    web|all) PAGE=/tests/page run web -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/web.js || bad=1 ;;&
    screen|all) run screen -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/screen.js || bad=1
        run foot -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/foot.js || bad=1
        run sticks -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/sticks.js || bad=1
        run bifrost -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/bifrost.js || bad=1
        run hundreds -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/hundreds.js || bad=1
        run seen -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/seen.js || bad=1
        [[ -z ${OUT:-} ]] || { mkdir -p "${OUT}"; cp "${work}"/{hands,asleep,way,way-asks,way-between,way-between-low}.png "${OUT}/" || bad=1; } ;;&
    version|all) run version -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/version.js || bad=1
        run moment -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/moment.js || bad=1
        [[ -z ${OUT:-} ]] || { mkdir -p "${OUT}"; cp "${work}"/{{[1-9],10}-*,moment}.png "${OUT}/" || bad=1; } ;;&
    ear|all) run ear -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/ear.js || bad=1 ;;
    rare) run rare legion-app-desk bash /tests/inside.sh rare "${2:-24}" || bad=1 ;;
    desk) out="$(realpath -m "${OUT:-legion-app-pictures}")"; mkdir -p "${out}"; script="$(realpath "${2:-${here}/legion-app.d/look.js}")"
        run desk -v "${out}:/out" -v "$(dirname "${script}"):/script:ro" legion-app-desk bash /tests/inside.sh desk "/script/$(basename "${script}")" "${@:3}" || bad=1 ;;
    sun|monitors) out="$(realpath -m "${OUT:-${work}/out}")"; mkdir -p "${out}"; box=legion-app-sunshine
        podman image exists legion-app-sunshine || podman build -q -t legion-app-sunshine -f "${here}/legion-app.d/sun/Containerfile" "${here}/legion-app.d/sun" >/dev/null || exit 1
        [[ $1 == sun ]] || { box=legion-app-monitors; podman image exists "${box}" || podman build -q -t "${box}" -f "${here}/legion-app.d/sun/Monitors" "${here}/legion-app.d/sun" >/dev/null || exit 1; }
        [[ $1 == monitors ]] || { run sun -v "${out}:/out" "${box}" bash /tests/inside.sh sun || bad=1; }
        [[ $1 == sun ]] || for two in upright real; do echo "--- ${two}"; mkdir -p "${out}/${two}"; run "monitors-${two}" -e TWO="${two}" -v "${out}/${two}:/out" "${box}" bash /tests/inside.sh monitors || bad=1; done ;;
    go) out="$(realpath -m "${OUT:-${work}/out}")"; mkdir -p "${out}"; sum="$(cat "${nab}"/sight/{CMakeLists.txt,eye.cpp,line.h} | sha256sum)"; eye="${EYE:-${parts}/eye/${sum:0:16}/legion-eye}"
        # the installed one belongs to the system that runs here, not to this source. Made once, and again only when something in it changes
        [[ -n ${EYE:-} || -s "${eye}" ]] || { mkdir -p "$(dirname "${eye}")" && podman run --rm --name "legion-app-eye-$$" --network none --security-opt label=disable -v "${nab}/sight:/s:ro" -v "$(dirname "${eye}"):/o" "${BUILD:-legion-sight-build}" \
            bash -c 'cmake -S /s -B /tmp/b -DCMAKE_BUILD_TYPE=Release && cmake --build /tmp/b --target legion-eye -j2 && cp /tmp/b/legion-eye /o/new && mv /o/new /o/legion-eye' >"${work}/eye.log" 2>&1 || { tail -20 "${work}/eye.log"; echo "legion-eye wasn't built"; exit 1; }; }
        podman image exists legion-app-sunshine || podman build -q -t legion-app-sunshine -f "${here}/legion-app.d/sun/Containerfile" "${here}/legion-app.d/sun" >/dev/null || exit 1
        for world in ${WORLDS:-gamescope kwin}; do
            shared="${work}/${world}"; mkdir -m 777 "${shared}"; rm -rf "${work}/classes" "${work}/fake" "${work}/world"
            podman run --rm --init --name "legion-app-${world}-world-$$" --network none --security-opt label=disable --device /dev/dri/renderD128 --device /dev/dri/card1 --user 1234:1234 --ulimit core=1:1 --shm-size 512m \
                -v /usr:/usr:ro -v /etc/alternatives:/etc/alternatives:ro -v /etc/fonts:/etc/fonts:ro -v /etc/ld.so.cache:/etc/ld.so.cache:ro -v /etc/ld.so.conf.d:/etc/ld.so.conf.d:ro -v "${nab}:/nab:ro" -v "${here}/legion-app.d:/tests:ro" -v "$(dirname "$(realpath "${eye}")"):/eye:ro" -v "${shared}:/shared" registry.fedoraproject.org/fedora:45 bash /tests/go/world.sh "${world}" & seen=$!
            for _ in $(seq 100); do podman container exists "legion-app-${world}-world-$$" && break; sleep .1; done; sleep 1
            NET="container:legion-app-${world}-world-$$" run "${world}" -v "${shared}:/shared" legion-app-sunshine bash /tests/inside.sh go "${world}" || bad=1
            touch "${shared}/over"; wait "${seen}"; mkdir -p "${out}/${world}"; cp "${shared}"/{*.log,log,hands,film} "${out}/${world}/" 2>/dev/null
        done ;;
esac
exit "${bad}"
