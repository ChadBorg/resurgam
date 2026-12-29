#!/usr/bin/env bash
# The app for the Thor, as far as it can be proved without one: legion-app.sh [apk]. Needs podman and the pieces that app/build.sh fetches, so it isn't part of run.sh.
#   shell   the parts without Android as plain Java against the real legion.py on 127.0.0.1
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; nab="$(dirname "${here}")"
parts="${LEGION_PARTS:-${HOME}/.cache/legion-app}"; bad=0
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-app-test-XXXXXX")"; trap 'rm -rf "${work}"' EXIT
run() { podman run --rm --init --name "legion-app-$1-$$" --network none --security-opt label=disable --cap-drop all -e LC_ALL=C.UTF-8 -e PARTS -v "${nab}:/nab:ro" -v "${nab}/legion/app:/app:ro" -v "${here}/legion-app.d:/tests:ro" -v "${parts}:/parts:ro" -v "${work}:/work" "${@:2}"; }

run shell localhost/legion-app-build bash /tests/inside.sh Check /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world || bad=1
exit "${bad}"
