#!/usr/bin/bash
# libengine.so: build.sh arm64|here PARTS_FOLDER. Prints where it lies. Made once, and again only when something in this folder changes.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" parts="$(realpath -m "$2")"
sum="$(cat "$here"/{Containerfile,make.sh,names.txt,parts.txt,stubs.py,engine.c} | sha256sum | cut -c1-16)" out="$parts/engine/$1-"
out="$out$sum"
[ -s "$out/libengine.so" ] || {
    python3 -I "$here/fetch.py" "$here/parts.txt" "$parts/engine"
    podman image exists legion-app-engine || podman build -q -t legion-app-engine "$here" >/dev/null
    mkdir -p "$out"
    podman run --rm --name "legion-app-engine-$$" --network none --security-opt label=disable --cap-drop all -v "$here:/engine:ro" -v "$parts/engine:/parts:ro" -v "$out:/out" legion-app-engine bash /engine/make.sh "$1" >&2
}
echo "$out/libengine.so"
