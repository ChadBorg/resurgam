#!/usr/bin/bash
# Builds and signs the app: build.sh [out.apk]. Needs podman and, once, the network. Nothing of Google's SDK or NDK, no licence to accept: see parts.txt and engine/.
# The app as a whole is GPL-3.0 (LICENSE), since Moonlight's engine is in it. Everything outside of this folder stays as it was
#   LEGION_PARTS   where the pieces are kept (default ~/.cache/legion-app)
#   PLAIN=1        with the small page of the tests instead of the real one
#   NUMBER=5 DATE=2026-12-29 NEW='["What is new.", ...]'   what publish.sh gives it. Without them it's number 1, for trying
#   LEGION_KEY     where the signing key lies (default ~/.local/state/claude-go/kept/app-key). Whoever loses it can't make updates any more:
#                  Android takes them only from the same one. So a new one is made only with NEWKEY=1, and signer.txt says which one it is
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="$(realpath -m "${1:-Legion.apk}")"
parts="${LEGION_PARTS:-$HOME/.cache/legion-app}" key="${LEGION_KEY:-$HOME/.local/state/claude-go/kept/app-key}"
image=legion-app-build
tests="$(realpath "$here/../../tests/legion-app.d")"
work="$(mktemp -d "${TMPDIR:-/var/tmp}/legion-app-XXXXXX")"
trap 'rm -rf "$work"' EXIT

mkdir -p "$parts" "$(dirname "$out")"
while read -r sum _ url; do
    [[ $sum =~ ^[0-9a-f]{64}$ ]] || continue
    at="$parts/${url##*/}"
    [ -s "$at" ] || { curl -fsSL --proto =https -o "$at.new" "$url" && mv "$at.new" "$at"; } || { echo "It can't be fetched: $url. Nothing was built." >&2; exit 1; }
    echo "$sum  $at" | sha256sum -c --quiet || { echo "Wrong checksum: $at. Nothing was built." >&2; exit 1; }
done <"$here/parts.txt"

engine="$(bash "$here/engine/build.sh" arm64 "$parts")"
podman image exists "$image" || podman build -q -t "$image" "$here" >/dev/null
run() { podman run --rm --name "legion-app-$1-$$" --network none --security-opt label=disable --cap-drop all -v "$here:/app:ro" -v "$tests:/tests:ro" -v "$parts:/parts:ro" -v "$(dirname "$engine"):/engine:ro" -v "$work:/work" "${@:3}" "$image" bash "/app/inside.sh" $2; }

if [ ! -s "$key/legion.p12" ]; then
    [ -n "${NEWKEY:-}" ] || { echo "The signing key isn't in $key. Nothing was built." >&2; exit 1; }
    mkdir -p "$key" && chmod 700 "$key"
    run key key -v "$key:/key"
    chmod 600 "$key"/*
fi
run make make -e "DEBUG=${DEBUG:-}" -e "PLAIN=${PLAIN:-}" -e "NUMBER=${NUMBER:-1}" -e "DATE=${DATE:-}" -e "NEW=${NEW:-[]}"
run sign sign -v "$key:/key:ro" -e "PLAIN=${PLAIN:-}" -e "DEBUG=${DEBUG:-}"
[ -z "${DEBUG:-}" ] || echo "DEBUG: whoever has this device on a cable can look into this one. Not for every day." >&2
cp "$work/Legion.apk" "$out"
echo "$out"
sha256sum "$out"
