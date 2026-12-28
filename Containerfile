# Resurgam: Bazzite for the original Lenovo Legion Go, plus our own changes.

FROM scratch AS ctx
COPY build_files /
COPY system_files /system_files

# Naberius, the helper, is built in a throwaway copy of the same system, so he fits it.
FROM ghcr.io/ublue-os/bazzite-deck:stable AS naberius
COPY naberius /naberius
RUN /naberius/image.sh

# The Go's official Bazzite image (KDE desktop, starts in Game Mode).
FROM ghcr.io/ublue-os/bazzite-deck:stable

ARG BUILD_NUMBER="0"
ARG IMAGE_REF="ghcr.io/chadborg/resurgam"

RUN --mount=type=bind,from=ctx,source=/,target=/ctx \
    --mount=type=bind,from=naberius,source=/out,target=/naberius \
    --mount=type=cache,dst=/var/cache \
    --mount=type=cache,dst=/var/log \
    --mount=type=tmpfs,dst=/tmp \
    BUILD_NUMBER="${BUILD_NUMBER}" IMAGE_REF="${IMAGE_REF}" /ctx/build.sh

RUN bootc container lint
