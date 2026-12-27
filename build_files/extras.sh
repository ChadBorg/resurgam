#!/usr/bin/env bash
# Turns off things the Go has no use for. Nothing is uninstalled.
# cardwired must stay on: Game Mode starts Steam through it.
set -euo pipefail

ROOT="${ROOT:-}"

# Notice about a language typing tool, shown at every desktop start.
rm -f "${ROOT}/usr/share/ublue-os/announcements/fcitx5-flatpak.msg.json"

# Mobile data modems, disk arrays, and helpers for running inside a virtual machine.
mkdir -p "${ROOT}/etc/systemd/system"
for unit in ModemManager.service raid-check.timer mdmonitor.service \
    vboxservice.service vmtoolsd.service vgauthd.service qemu-guest-agent.service; do
    ln -sfn /dev/null "${ROOT}/etc/systemd/system/${unit}"
done
