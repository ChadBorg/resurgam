#!/usr/bin/env bash
set -euo pipefail

ROOT="${ROOT:-}"
fail() { echo "CHECK FAILED: $*" >&2; exit 1; }

(
    . "${ROOT}/usr/lib/os-release"
    [[ "${NAME}" == "Resurgam" ]] || fail "name is '${NAME}'"
    [[ "${ID}" == "bazzite" ]] || fail "ID must stay bazzite, got '${ID}'"
    [[ -n "${VERSION_ID}" ]] || fail "VERSION_ID is empty"
)

info="${ROOT}/usr/share/ublue-os/image-info.json"
[[ "$(jq -r '."image-name"' "${info}")" == "bazzite-deck" ]] || fail "image-name must stay bazzite-deck"

for script in os-branch-select ogc/os-update; do
    [[ -x "${ROOT}/usr/libexec/${script}" ]] || fail "${script} is missing or not runnable"
    bash -n "${ROOT}/usr/libexec/${script}" || fail "${script} has a syntax error"
done

echo "All checks passed."
