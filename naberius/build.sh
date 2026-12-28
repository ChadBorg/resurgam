#!/usr/bin/bash
# Builds Naberius with the same Qt the Go has.
cd "$(dirname "$0")" && podman run --rm --security-opt label=disable -v "$PWD":/src -w /src naberius-build bash -c 'cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release >build.log 2>&1 && ninja -C build >>build.log 2>&1' || { grep -E "error|Error" -A3 build.log | head -40; exit 1; }
