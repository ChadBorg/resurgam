#!/usr/bin/env bash
# Builds Naberius for the image, in a throwaway copy of it (see the Containerfile), so he fits its Qt. Leaves the files in /out.
set -euxo pipefail
cd "$(dirname "$(readlink -f "$0")")"

have="$(rpm -q --qf '%{VERSION}' qt6-qtbase)"
dnf5 -y --setopt=install_weak_deps=False install gcc-c++ cmake ninja-build extra-cmake-modules \
    qt6-qtbase-devel qt6-qtdeclarative-devel layer-shell-qt-devel kf6-kglobalaccel-devel kf6-kio-devel \
    wayland-devel wayland-protocols-devel wlr-protocols-devel plasma-wayland-protocols pipewire-devel gstreamer1-devel orc-devel libdrm-devel opus-devel libxcb-devel
# These two ask for Fedora's graphics packages, which Bazzite shuts out because it has its own. Only their headers are needed here, so they go in without.
dnf5 -y download --destdir=/tmp/headers --arch="$(uname -m)" gstreamer1-plugins-base-devel SDL3-devel
rpm -i --nodeps /tmp/headers/*.rpm
got="$(rpm -q --qf '%{VERSION}' qt6-qtbase)"
# Fedora can be a little ahead of Bazzite. A newer third number is fine, a newer second one wouldn't start.
[[ "${have%.*}" == "${got%.*}" ]] || { echo "::error::Naberius needs Qt ${have%.*}, but only ${got} is offered. Wait for the next Bazzite release."; exit 1; }

cmake -S . -B /tmp/build -G Ninja -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX=/usr
ninja -C /tmp/build
# As an ordinary user: for root no folder is locked, and some checks are about just that. This copy is thrown away afterwards
mkdir /tmp/tester && chown -R nobody: /tmp/tester . /tmp/build
setpriv --reuid=nobody --regid=nobody --clear-groups env HOME=/tmp/tester tests/run.sh /tmp/build/naberius
DESTDIR=/out cmake --install /tmp/build --strip
