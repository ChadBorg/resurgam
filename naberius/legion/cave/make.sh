#!/bin/bash
# Makes ../cave.bin anew: he in his cave as the app draws him (../app/ui), moment by moment, for the terminal on the PC.
# To be run after the drawing has changed. APP=<another app folder>, STILLS=<folder for the pictures>, OUT=<another file> if wanted. IMAGE is a container with node, playwright-core and Chromium, and Pillow is needed here.
set -e
cd "$(dirname "$(realpath "$0")")"
out=${STILLS:-$(mktemp -d)}; mkdir -p "${out}"
moments=(read-{0..2}-{0,1}-{0..2} turn-{0..2}-{0..2} you-{0,1} wake-{0..8}-{0,1} yawn-{0,1} peek-{0,1} asleep shut-{0,1} perch-{0,1} lift-{0,1} home-{0..3} rift-{0..2} wait-{0,1} fire-{box,go,thor}-{0..4}-{0..2} gone-{0..2} tear-{0..2})
nice -n 19 podman run --rm --network=none --security-opt label=disable --userns=keep-id --cpus=4 --shm-size=512m -v "${PWD}:/cave:ro" -v "$(realpath "${APP:-../app}"):/app:ro" -v "${out}:/out" \
    -e HOME=/tmp -e NODE_PATH="${NODE_PATH:-/opt/pw/node_modules}" "${IMAGE:-localhost/legion-art}" node /cave/shots.js /out "${moments[@]}"
python3 -I pack.py "${out}" "${OUT:-../cave.bin}"
