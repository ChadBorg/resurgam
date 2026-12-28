#!/usr/bin/bash
# After an update, makes sure Game Mode or the desktop really comes up.
# If it doesn't, greenboot restarts and, after three failed tries, goes back to the version before.
# On ordinary starts (no update waiting to be proven) it does nothing.
set -uo pipefail

WAIT="${WAIT:-300}"        # give up after this many seconds
STEADY="${STEADY:-45}"     # must stay up this long
STEP="${STEP:-3}"
TRACKER="${TRACKER:-/tmp/chimeraos-short-session-tracker}"  # Bazzite adds a line for each failed Game Mode start
MAX_FAILED=3

# The first is set on the first start after an update, the second while greenboot is retrying one.
update_pending() { grub2-editenv - list 2>/dev/null | grep -E '^(greenboot_next_deployment_id|boot_counter)=' >/dev/null; }
recovered() { journalctl -b -t gamescope-session-plus -o cat --no-pager 2>/dev/null | grep '^gamescope-session-plus: detected broken' >/dev/null; }
running() { pgrep -x "$1" >/dev/null; }

session() {
    if { running gamescope || running gamescope-wl; } && running steam; then
        echo game
    elif running kwin_wayland && running plasmashell; then
        echo desktop
    elif running sddm-greeter || running sddm-greeter-qt6; then
        echo login
    else
        echo none
    fi
}

if ! update_pending; then
    echo "No new update to prove."
    exit 0
fi

steady=0 last=none waited=0
while (( waited < WAIT )); do
    failed=0
    [[ -f "${TRACKER}" ]] && failed="$(wc -l < "${TRACKER}")"
    if (( failed >= MAX_FAILED )) || recovered; then
        echo "Game Mode failed to start again and again after this update."
        exit 1
    fi

    now="$(session)"
    if [[ "${now}" != none && "${now}" == "${last}" ]]; then
        (( steady += STEP ))
    else
        steady=0
    fi
    last="${now}"
    if (( steady >= STEADY )); then
        echo "The ${now} screen came up and stayed up."
        exit 0
    fi
    sleep "${STEP}"
    (( waited += STEP ))
done

echo "No working screen after ${WAIT} seconds."
exit 1
