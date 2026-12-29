#!/bin/bash
# Makes ../cave.bin anew: he in his cave as the app moves him (../app/ui), 24 moments a second, for the terminal on the PC.
# To be run after his drawing or his ways have changed. Some 10 minutes and 700 MB of pictures. APP=<another app folder>, STILLS=<folder for the pictures>, OUT=<another file> if wanted.
# IMAGE is a container with node, playwright-core and Chromium, and Pillow is needed here. What is there already isn't recorded again.
set -e
cd "$(dirname "$(realpath "$0")")"
made=; [[ ${STILLS} ]] || made=$(mktemp -d -p "${XDG_CACHE_HOME:-${HOME}/.cache}" legion-cave-XXXXXX)
out=${STILLS:-${made}}; mkdir -p "${out}"
films=()
for f in read shut{0..3} call away letter burn{0..15} done broke{0..3} nod{0..3} wake; do [[ -f ${out}/${f}.json ]] || films+=("${f}"); done
if ((${#films[@]})); then
    podman run --rm --network=none --security-opt label=disable --userns=keep-id --memory=2g --cpus=4 --shm-size=256m -v "${PWD}:/cave:ro" -v "$(realpath "${APP:-../app}"):/app:ro" -v "$(realpath "${out}"):/out" \
        -e HOME=/tmp -e NODE_PATH="${NODE_PATH:-/opt/pw/node_modules}" "${IMAGE:-localhost/legion-art}" node /cave/shots.js /out "${films[@]}"
fi
python3 -I pack.py "${out}" "${OUT:-../cave.bin}"
[[ -z ${made} ]] || echo "The pictures are in ${made}. They can go."
