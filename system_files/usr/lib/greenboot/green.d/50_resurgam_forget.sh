#!/usr/bin/bash
# If a remembered version starts properly after all, it is fine.
bad=/var/lib/resurgam/bad-version
[[ -s "${bad}" ]] || exit 0
now="$(rpm-ostree status --json | jq -r '.deployments[] | select(.booted) | ."container-image-reference-digest"')"
if [[ "${now}" == "$(<"${bad}")" ]]; then rm -f "${bad}"; fi
