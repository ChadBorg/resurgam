#!/bin/bash
# Makes ../cave.bin anew: he in his cave as the app moves him (../app/ui), 24 moments a second, for the terminal on the PC.
# To be run after his drawing or his ways have changed. On a fast PC some 10 minutes, on the Go 40, and 1.5 GB in between. APP=<another app folder>, STILLS=<folder for what is recorded>, OUT=<another file> if wanted. STAYS=1: without his round through the cave.
# IMAGE is a container with node, playwright-core and Chromium. What is there already isn't recorded again.
# Without a container: node shots.js --out <folder> --workers 8, then python3 pack.py <folder> ../cave.bin 8. shots.js finds Chrome, or CHROME says where it is.
set -e
cd "$(dirname "$(realpath "$0")")"
made=; [[ ${STILLS} ]] || made=$(mktemp -d -p "${XDG_CACHE_HOME:-${HOME}/.cache}" legion-cave-XXXXXX)
out=${STILLS:-${made}}; mkdir -p "${out}"
podman run --rm --network=none --security-opt label=disable --userns=keep-id --memory=2g --cpus=4 --shm-size=256m -v "${PWD}:/cave:ro" -v "$(realpath "${APP:-../app}"):/app:ro" -v "$(realpath "${out}"):/out" \
    -e HOME=/tmp -e NODE_PATH="${NODE_PATH:-/opt/pw/node_modules}" "${IMAGE:-localhost/legion-art}" node /cave/shots.js --out /out ${STAYS:+--stays}
python3 -I pack.py "${out}" "${OUT:-../cave.bin}"
[[ -z ${made} ]] || echo "What was recorded is in ${made}. It can go."
