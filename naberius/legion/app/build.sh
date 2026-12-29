#!/usr/bin/bash
# Builds and signs the app: build.sh [out.apk]. Needs podman and, once, the network. Nothing of Google's SDK, no licence to accept: see parts.txt.
#   LEGION_PARTS   where the pieces are kept (default ~/.cache/legion-app)
#   LEGION_KEY     where the signing key lies (default ~/.local/share/legion-app-key). Made once. Whoever loses it can't make updates any more
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="$(realpath -m "${1:-Legion.apk}")"
parts="${LEGION_PARTS:-$HOME/.cache/legion-app}" key="${LEGION_KEY:-$HOME/.local/share/legion-app-key}"
image=legion-app-build
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-app-XXXXXX")"
trap 'rm -rf "$work"' EXIT

mkdir -p "$parts" "$(dirname "$out")"
while read -r sum _ url; do
    [[ $sum =~ ^[0-9a-f]{64}$ ]] || continue
    at="$parts/${url##*/}"
    [ -s "$at" ] || { curl -fsSL --proto =https -o "$at.new" "$url" && mv "$at.new" "$at"; }
    echo "$sum  $at" | sha256sum -c --quiet || { echo "Wrong checksum: $at. Nothing was built." >&2; exit 1; }
done <"$here/parts.txt"

podman image exists "$image" || podman build -q -t "$image" "$here" >/dev/null
run() { podman run --rm --name "legion-app-$1-$$" --network none --security-opt label=disable --cap-drop all -v "$here:/app:ro" -v "$parts:/parts:ro" -v "$work:/work" "${@:3}" "$image" bash "/app/inside.sh" $2; }

if [ ! -s "$key/legion.p12" ]; then
    mkdir -p "$key" && chmod 700 "$key"
    run key key -v "$key:/key"
    chmod 600 "$key"/*
fi
run make make -e "DEBUG=${DEBUG:-}"
run sign sign -v "$key:/key:ro"
cp "$work/Legion.apk" "$out"
echo "$out"
sha256sum "$out"
