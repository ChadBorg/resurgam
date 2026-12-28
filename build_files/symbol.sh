#!/usr/bin/env bash
# Put the Resurgam seal where Bazzite shows its own symbol.
#   full.svg   whole seal with the runes, for large places
#   small.svg  seal and one ring, so it stays clear on the taskbar
#   white.svg  one-colour version
set -euo pipefail

ROOT="${ROOT:-}"
art="$(dirname "$(readlink -f "$0")")/symbol"
icons="${ROOT}/usr/share/icons/hicolor"

put() {
    # Some of these are links to each other, so replace instead of writing through.
    rm -f "$2"
    install -Dm644 "${art}/$1" "$2"
}

put small.svg "${icons}/scalable/places/distributor-logo.svg"
put white.svg "${icons}/scalable/places/distributor-logo-white.svg"
put full.svg "${icons}/scalable/places/bazzite-logo.svg"
put full.svg "${ROOT}/usr/share/ublue-os/bazzite/logo.svg"
for size in 16 22 24 32 36 48 96 256; do
    put "icon-${size}.png" "${icons}/${size}x${size}/bazzite-logo-icon.png"
done

# Going to the desktop: plain black until it is there, so no symbol flashes by.
for look in vapor vgui; do
    splash="${ROOT}/usr/share/plasma/look-and-feel/com.valve.${look}.desktop/contents/splash"
    [[ -d "${splash}" ]] || continue
    install -Dm644 "${art}/calm-start.qml" "${splash}/Splash.qml"
done

if command -v gtk-update-icon-cache > /dev/null; then
    gtk-update-icon-cache --force --quiet "${icons}" || true
fi
echo "Resurgam symbol installed."
