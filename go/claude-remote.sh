#!/usr/bin/bash
# Starts the Go helper and returns to the same chat after a restart.
# If that chat can't be reopened, it starts a new one.
#
# Claude also runs each of its commands through this file (CLAUDE_CODE_SHELL_PREFIX, "claude-go-helper <command>"). Then the command
# gets a box of its own beside the chat: one that wants too much memory is ended, and the chat and the games never notice.
claude="${CLAUDE_BIN:-$HOME/.local/bin/claude}"
state="${XDG_STATE_HOME:-$HOME/.local/state}/claude-go"
boxes=claudejobs.slice

if (( $# )); then
    (( $# == 1 )) && set -- /bin/bash -c "$1"
    if systemctl --user --quiet is-active "$boxes" 2>/dev/null || systemctl --user start "$boxes" 2>/dev/null; then
        [[ -e "$state/containers.conf" ]] && export CONTAINERS_CONF_OVERRIDE="$state/containers.conf"
        exec systemd-run --user --scope --quiet --collect --expand-environment=no --slice="$boxes" -p Delegate=yes -p MemoryMax="${BOX_MEMORY:-3G}" -p MemorySwapMax=512M "$@"
    fi
    exec "$@"   # no boxes to be had: better without one than not at all
fi

saved="$state/session"
quick="${QUICK_SECONDS:-60}"   # stopping sooner than this counts as a failed start
mkdir -p "$state"

# All boxes together. The Go has 12 GB for everything, and the owner's games and desktop go first.
systemctl --user set-property --runtime "$boxes" MemoryMax=5G MemorySwapMax=1G CPUWeight=20 IOWeight=20 || true
printf '[containers]\ncgroups="split"\n' > "$state/containers.conf"     # containers stay in the box of the command that started them
self="$(readlink -f "$0")"
[[ -x "$self" ]] && export CLAUDE_CODE_SHELL_PREFIX="$self"

# Claude notes its current chat here while it runs.
here="$(pwd -P)"
pointer="$HOME/.claude/projects/${here//[^A-Za-z0-9]/-}/bridge-pointer.json"
remember() {
    local id
    id="$(jq -r '.sessionId // empty' "$pointer" 2>/dev/null)"
    [[ "$id" =~ ^[A-Za-z0-9_-]+$ ]] && echo "$id" > "$saved.new" && mv "$saved.new" "$saved"
}

nm-online -q -t 60 || true   # Wi-Fi can take a moment after a restart

while true; do sleep "${REMEMBER_SECONDS:-20}"; remember; done &
trap 'kill %1 2>/dev/null' EXIT

if [[ -s "$saved" ]]; then
    for try in 1 2 3; do
        echo "Returning to the last chat (try $try)"
        SECONDS=0
        "$claude" remote-control --session-id "$(< "$saved")"
        code=$?
        (( SECONDS >= quick )) && exit "$code"   # it was running fine; systemd starts it again
        sleep "${RETRY_SECONDS:-10}"
    done
    echo "Couldn't reopen it. Starting a new chat."
    rm -f "$saved"
fi
"$claude" remote-control --name "Legion Go"
