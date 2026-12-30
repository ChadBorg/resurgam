#!/usr/bin/env bash
set -euo pipefail

ROOT="${ROOT:-}"
fail() { echo "CHECK FAILED: $*" >&2; exit 1; }

(
    . "${ROOT}/usr/lib/os-release"
    [[ "${NAME}" == "Resurgam" ]] || fail "name is '${NAME}'"
    [[ "${ID}" == "bazzite" ]] || fail "ID must stay bazzite, got '${ID}'"
    [[ -n "${VERSION_ID}" ]] || fail "VERSION_ID is empty"
)

info="${ROOT}/usr/share/ublue-os/image-info.json"
[[ "$(jq -r '."image-name"' "${info}")" == "bazzite-deck" ]] || fail "image-name must stay bazzite-deck"

for script in os-branch-select ogc/os-update; do
    [[ -x "${ROOT}/usr/libexec/${script}" ]] || fail "${script} is missing or not runnable"
    bash -n "${ROOT}/usr/libexec/${script}" || fail "${script} has a syntax error"
done

places="${ROOT}/usr/share/icons/hicolor/scalable/places"
for icon in distributor-logo distributor-logo-steamdeck bazzite-logo bazzite-logo-white; do
    grep -q "<svg" "${places}/${icon}.svg" || fail "${icon}.svg is missing or broken"
done

for script in "${ROOT}"/usr/libexec/resurgam/{after-sleep,save-spot,update-when-idle,fps-mode,what-went-wrong,wallpaper-guard,controls-guard} \
    "${ROOT}"/usr/bin/resurgam-tools "${ROOT}"/usr/lib/greenboot/{check/required.d,red.d,green.d}/50_resurgam_*.sh; do
    [[ -x "${script}" ]] || fail "${script} is missing or not runnable"
    bash -n "${script}" || fail "${script} has a syntax error"
done
"${ROOT}/usr/libexec/resurgam/quick-resume" || fail "quick-resume does not run"
"${ROOT}/usr/libexec/resurgam/fps-mode" --check || fail "FPS mode doesn't give the power limit back"
"${ROOT}/usr/libexec/resurgam/what-went-wrong" --check || fail "crash reports would hold private details"
"${ROOT}/usr/libexec/resurgam/update-when-idle" --check || fail "updates would wait for the wrong programs"
"${ROOT}/usr/libexec/resurgam/controls-guard" --check || fail "stuck controls would stay stuck"
"${ROOT}/usr/libexec/resurgam/arms" --check || fail "arms reads the controller wrongly"
"${ROOT}/usr/libexec/resurgam/clean-colors" --check || fail "clean-colors does not run"

# Steam's switch for the gaming scheduler only starts this loader, which does nothing unless it is told what to load.
grep -q '^default_sched = "scx_lavd"' "${ROOT}/usr/share/scx_loader/config.toml" && [[ -x "${ROOT}/usr/bin/scx_lavd" && -x "${ROOT}/usr/bin/scx_loader" ]] || fail "the gaming scheduler can't be switched on"
[[ ! -e "${ROOT}/usr/lib/systemd/system/multi-user.target.wants/scx_loader.service" && ! -e "${ROOT}/etc/systemd/system/multi-user.target.wants/scx_loader.service" ]] || fail "the gaming scheduler would always run"

for link in system/suspend.target.wants/resurgam-after-sleep.service system/timers.target.wants/resurgam-update.timer \
    system/multi-user.target.wants/resurgam-arms.service system/multi-user.target.wants/resurgam-controls.service \
    user/default.target.wants/resurgam-start.service user/default.target.wants/resurgam-crash.path; do
    [[ -f "${ROOT}/usr/lib/systemd/${link}" ]] || fail "${link} is not switched on"
done

# Naberius must start with the Qt that is in this image. This much of him runs without a screen.
[[ "$("${ROOT}/usr/bin/naberius" --check-orders <<< "clip that")" == "clip 60"* ]] || fail "Naberius does not start"
for part in nab nab-possess nab-show nab-sharp nab-fast nab-steady nab-freeze spirit.py nab-setup naberius.md naberius-legion.md nab-legion nab-box legion.py legion_door.py legion_sight.py version.json legion-eye legion-glass libnabeye.so naberius-pad; do
    [[ -s "${ROOT}/usr/libexec/naberius/${part}" ]] || fail "Naberius misses ${part}"
done
[[ "$("${ROOT}/usr/bin/naberius" --check-orders <<< "use the mother box to find my resume")" == "errand do"* ]] || fail "Naberius would stream instead of handing out work"
# Legion stays silent until the Go is linked with the PC, but its service has to be there by then.
( cd / && HOME=/nowhere XDG_STATE_HOME=/nowhere "${ROOT}/usr/libexec/naberius/nab-legion" status >/dev/null 2>&1; [[ $? == 2 ]] ) || fail "Legion does not run"
( cd / && HOME=/nowhere XDG_STATE_HOME=/nowhere "${ROOT}/usr/bin/legion" status >/dev/null 2>&1; [[ $? == 2 ]] ) || fail "nobody could type \"legion\""
[[ -f "${ROOT}/usr/lib/systemd/user/default.target.wants/naberius-legion.service" ]] && grep -q "^ConditionPathExists=" "${ROOT}/usr/lib/systemd/user/naberius-legion.service" || fail "Legion's service is not switched on"
for part in legion_brain.py legion_sight.py sight.html box.md page.html setup.ps1 keep.py renew.py look.py cave.bin marks.js; do [[ -s "${ROOT}/usr/share/naberius/legion/${part}" ]] || fail "the PC's half of Legion misses ${part}"; done
# Seeing each other's screens. Both programs were built beside this image: with every library here, down to the last function, they start, get no job and end.
for part in legion-eye legion-glass; do ( LD_BIND_NOW=1 "${ROOT}/usr/libexec/naberius/${part}" </dev/null >/dev/null 2>&1; [[ $? == 1 ]] ) || fail "${part} does not run"; done
for sign in legion-box legion-thor legion-letter; do [[ -s "${ROOT}/usr/share/icons/hicolor/scalable/places/${sign}.svg" ]] || fail "the file manager misses the sign ${sign}"; done
[[ -s "${ROOT}/usr/lib64/qt6/plugins/kf6/kio/legion.so" ]] || fail "the file manager has no way to the other devices"
grep -q "^Exec=naberius" "${ROOT}/usr/share/applications/naberius.desktop" || fail "Naberius has no entry in the app menu"
[[ -f "${ROOT}/usr/lib/systemd/user/gamescope-session-plus@ogui-steam.service.wants/naberius-game.service" ]] || fail "Naberius is not switched on in Game Mode"

# The wallpaper guard is attached to this service. If Plasma renames it, the guard never runs.
[[ -f "${ROOT}/usr/lib/systemd/user/plasma-plasmashell.service" ]] || fail "Plasma's desktop service has a new name"

# The automatic undo judges a start by these. If Bazzite renames them, it could undo a good update.
[[ -x "${ROOT}/usr/bin/gamescope" && -x "${ROOT}/usr/bin/plasmashell" && -x "${ROOT}/usr/libexec/greenboot/greenboot" ]] ||
    fail "Game Mode, the desktop or greenboot has moved"
grep -q "detected broken" "${ROOT}/usr/share/gamescope-session-plus/gamescope-session-plus" || fail "Game Mode's failure message changed"

echo "All checks passed."
