#!/usr/bin/env bash
# The app for the Thor, as far as it can be proved without one: legion-app.sh [check|web|desk SCRIPT [words]]. Without a word: check and web.
# Needs podman and the pieces that app/build.sh fetches, so it isn't part of run.sh.
#   check   the parts without Android as plain Java against the real legion.py on 127.0.0.1
#   web     the line to the page in a real browser, with a small page
#   desk    app/ui in that browser with the real shell and the real legion.py, both screens: SCRIPT as in legion-app.d/look.js, pictures go to $OUT
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; nab="$(dirname "${here}")"
parts="${LEGION_PARTS:-${HOME}/.cache/legion-app}"; bad=0
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-app-test-XXXXXX")"; trap 'rm -rf "${work}"' EXIT
podman image exists legion-app-desk || podman build -q -t legion-app-desk -f "${here}/legion-app.d/Containerfile" "${here}/legion-app.d" >/dev/null || exit 1
run() {
    podman run --rm --init --name "legion-app-$1-$$" --network none --security-opt label=disable --cap-drop all -e LC_ALL=C.UTF-8 -e PARTS -e PAGE -e LOUD -e OUT=/out \
        -v "${nab}:/nab:ro" -v "${nab}/legion/app:/app:ro" -v "${here}/legion-app.d:/tests:ro" -v "${parts}:/parts:ro" -v "${work}:/work" "${@:2}"
}
[[ -s "$(echo "${parts}"/android-all-13-*.jar)" ]] || { echo "Run legion/app/build.sh once first: it fetches what this needs."; exit 1; }
case "${1:-all}" in
    check|all) run check legion-app-desk bash /tests/inside.sh check || bad=1 ;;&
    web|all) PAGE=/tests/page run web -v "${work}:/out" legion-app-desk bash /tests/inside.sh desk /tests/web.js || bad=1 ;;
    desk) out="$(realpath -m "${OUT:-legion-app-pictures}")"; mkdir -p "${out}"; script="$(realpath "${2:-${here}/legion-app.d/look.js}")"
        run desk -v "${out}:/out" -v "$(dirname "${script}"):/script:ro" legion-app-desk bash /tests/inside.sh desk "/script/$(basename "${script}")" "${@:3}" || bad=1 ;;
esac
exit "${bad}"
