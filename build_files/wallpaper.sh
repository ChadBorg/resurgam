#!/usr/bin/env bash
# Lets the desktop show wallpapers from Wallpaper Engine (Steam). Fan-made, not by Valve or Wallpaper Engine.
# https://github.com/CaptSilver/wallpaper-engine-kde-plugin
set -euo pipefail

# One exact version, so nothing new from this source gets in without us choosing it.
VERSION="1.5.4^20261217.2.g4a7d91b-1.fc45"
SOURCE="https://download.copr.fedorainfracloud.org/results/captsilver666/wallpaper-engine-kde-plugin"
REPO=/etc/yum.repos.d/resurgam-wallpaper.repo

cat > "${REPO}" <<EOF
[resurgam-wallpaper]
name=Wallpaper Engine for KDE
baseurl=${SOURCE}/fedora-45-x86_64/
gpgkey=${SOURCE}/pubkey.gpg
gpgcheck=1
enabled=1
EOF

# A wallpaper must never hold back system updates.
dnf5 -y --setopt=install_weak_deps=False install "wallpaper-engine-kde-plugin-qt6-${VERSION}" ||
    echo "::warning::The wallpaper add-on no longer fits this Bazzite version and was left out."

rm -f "${REPO}"

# No flash of the add-on's name while the wallpaper loads.
ADDON="${ROOT:-}/usr/share/plasma/wallpapers/com.github.captsilver.wallpaperEngineKde"
if [[ -d "${ADDON}" ]]; then
    "$(dirname "$(readlink -f "$0")")/wallpaper-start.py" "${ADDON}" ||
        echo "::warning::The wallpaper add-on changed, so its name flashes by again when the desktop starts."
fi
