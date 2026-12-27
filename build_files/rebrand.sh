#!/usr/bin/env bash
# Swap the name Bazzite for Resurgam where people see it.
#
# ID stays "bazzite" and image-name stays "bazzite-deck" on purpose: Bazzite's
# own scripts look for those to know this is a handheld.
set -euo pipefail

ROOT="${ROOT:-}"
NAME="Resurgam"
BUILD_NUMBER="${BUILD_NUMBER:-0}"
IMAGE_REF="${IMAGE_REF:-ghcr.io/chadborg/resurgam}"

os_release="${ROOT}/usr/lib/os-release"
base_build="$(. "${os_release}" && echo "${BUILD_ID:-}")"

set_field() {
    local key="$1" value="$2"
    if grep -q "^${key}=" "${os_release}"; then
        sed -i "s|^${key}=.*|${key}=\"${value}\"|" "${os_release}"
    else
        echo "${key}=\"${value}\"" >> "${os_release}"
    fi
}

set_field NAME "${NAME}"
set_field PRETTY_NAME "${NAME}"
set_field DEFAULT_HOSTNAME "${NAME,,}"
set_field BUILD_ID "Build ${BUILD_NUMBER} on Bazzite ${base_build}"
set_field BOOTLOADER_NAME "${NAME} build ${BUILD_NUMBER}"
set_field HOME_URL "https://github.com/ChadBorg/resurgam"
set_field BUG_REPORT_URL "https://github.com/ChadBorg/resurgam/issues"

sed -i "s/^Bazzite /${NAME} /" "${ROOT}/etc/system-release"

# Shown in the terminal welcome message.
info="${ROOT}/usr/share/ublue-os/image-info.json"
jq --arg ref "${IMAGE_REF}" '."image-ref" = $ref' "${info}" > "${info}.new"
cat "${info}.new" > "${info}"
rm "${info}.new"
