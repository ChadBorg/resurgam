#!/usr/bin/env bash
# Touch keyboard: turn Shift off after one letter in terminals too.
#
# It stayed on there, so passwords typed on the touch screen came out in
# capitals (https://bugs.kde.org/show_bug.cgi?id=512137). Caps lock is kept.
set -euo pipefail

layout="${ROOT:-}/usr/share/plasma/keyboard/layouts/fallback/main.qml"
anchor='^    keyWeight: 160$'

# Don't hold back a whole update if KDE reworks this file.
if [[ ! -f "${layout}" ]] || [[ "$(grep -c "${anchor}" "${layout}")" != 1 ]]; then
    echo "::warning::Touch keyboard layout changed, Shift fix not applied"
    exit 0
fi

fix="$(mktemp)"
cat > "${fix}" <<'QML'

    // Resurgam: turn Shift off after one letter
    Connections {
        target: InputContext.inputEngine
        function onVirtualKeyClicked(key, text, modifiers, isAutoRepeat) {
            const shift = InputContext.priv.shiftHandler
            if (text.trim().length > 0 && shift.shiftActive && !shift.capsLockActive)
                shift.shiftActive = false
        }
    }
QML
sed -i "/${anchor}/r ${fix}" "${layout}"
rm "${fix}"
grep -q "Resurgam: turn Shift off" "${layout}"
echo "Touch keyboard Shift fix applied."
