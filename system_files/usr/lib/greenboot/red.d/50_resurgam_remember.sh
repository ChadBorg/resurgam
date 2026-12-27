#!/usr/bin/bash
# Remembers an update that did not start properly, so it isn't installed again by itself.
grub2-editenv - list 2>/dev/null | grep '^boot_counter=' >/dev/null || exit 0
mkdir -p /var/lib/resurgam
rpm-ostree status --json | jq -r '.deployments[] | select(.booted) | ."container-image-reference-digest"' \
    > /var/lib/resurgam/bad-version
