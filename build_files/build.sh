#!/usr/bin/env bash
# Runs once inside the image while GitHub builds it.
set -euxo pipefail

# Files that replace or add to Bazzite's own.
cp -af --no-preserve=ownership /ctx/system_files/. /
cp -af --no-preserve=ownership /naberius/. /

/ctx/rebrand.sh
/ctx/symbol.sh
/ctx/touch-keyboard.sh
/ctx/extras.sh
/ctx/wallpaper.sh

# Stop the build here if anything is wrong, so a bad update never reaches the Go.
/ctx/check.sh
