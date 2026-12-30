#!/usr/bin/env bash
# hands.sh: what a controller on the Go becomes on the Thor. The real legion-glass, with a pretend controller in it, in front of a pretend Thor. Only on a Go: it runs with this Go's own programs, in a container that sees neither its screen nor its buttons.
# $BUILD: an image with what sight/CMakeLists.txt asks for.
set -euo pipefail; here="$(cd "$(dirname "$0")" && pwd)"; out="$(mktemp -d /var/tmp/legion-hands-XXXXXX)"; trap 'rm -rf "${out}"' EXIT
podman run --rm --network none --security-opt label=disable -v "${here}/../..:/n:ro" -v "${out}:/out" "${BUILD:-legion-sight-build}" bash -c 'g++ -std=c++20 -O1 -D_GNU_SOURCE /n/tests/legion-sight.d/hands.cpp -o /out/hands $(pkg-config --cflags --libs gstreamer-1.0 gstreamer-app-1.0 gstreamer-video-1.0 sdl3 opus glib-2.0)'
ffmpeg -v error -y -vaapi_device /dev/dri/renderD128 -f lavfi -i testsrc2=size=1920x1080:rate=60 -t 4 -vf format=nv12,hwupload -c:v h264_vaapi -g 60 -b:v 6M -bsf:v dump_extra=freq=keyframe,h264_metadata=aud=insert -f h264 "${out}/film"
podman run --rm --network none --security-opt label=disable --device /dev/dri/renderD128 -v /usr:/usr:ro -v /etc/alternatives:/etc/alternatives:ro -v /etc/ld.so.cache:/etc/ld.so.cache:ro -v /etc/ld.so.conf.d:/etc/ld.so.conf.d:ro -v "${here}/../..:/n:ro" -v "${out}:/out:ro" \
    -e NABERIUS_RIG=/out/film -e XDG_RUNTIME_DIR=/tmp registry.fedoraproject.org/fedora:45 python3 -I /n/tests/legion-sight.d/hands.py /out/hands
