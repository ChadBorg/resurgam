#!/usr/bin/bash
# The PC's window onto the other screens, in a real browser: legion-sight.sh [folder for pictures]. Needs podman and ffmpeg; the browser comes from the app's tests.
set -e
here="$(dirname "$(realpath "$0")")"; out="$(realpath -m "${1:-$(mktemp -d)}")"; mkdir -p "${out}"
podman image exists legion-app-desk || podman build -q -t legion-app-desk -f "${here}/legion-app.d/Containerfile" "${here}/legion-app.d" >/dev/null
ffmpeg -v error -y -f lavfi -i testsrc2=size=1280x720:rate=60 -t 4 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset ultrafast -tune zerolatency -profile:v main -g 60 -b:v 6M -bsf:v dump_extra=freq=keyframe,h264_metadata=aud=insert -f h264 "${out}/film.h264"
podman run --rm --name legion-sight-page --network none --security-opt label=disable --shm-size 512m -v "${here}/..:/n:ro" -v "${out}:/out" -v "${out}/film.h264:/film:ro" legion-app-desk node /n/tests/legion-sight.d/page.js
