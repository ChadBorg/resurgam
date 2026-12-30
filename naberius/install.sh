#!/usr/bin/bash
# Puts this Naberius in the home folder, to try a change before it goes into Resurgam. He then takes the place of the
# one in the system until `install.sh remove`.
set -e
here="$(dirname "$(readlink -f "$0")")"; p="$HOME/.local"
if [ "${1:-}" = remove ]; then
    rm -rf "$p/bin/naberius" "$p/bin/legion" "$p/libexec/naberius" "$p/share/icons/hicolor/256x256/apps/naberius.png" "$p/share/applications/naberius.desktop" "$HOME/.config/autostart/naberius.desktop" \
        "$HOME/.config/systemd/user/naberius-game.service" "$HOME"/.config/systemd/user/gamescope-session-plus@*.service.wants/naberius-game.service "$HOME/.config/systemd/user/app-naberius@autostart.service.d"
    systemctl --user --quiet disable --now naberius-legion.service 2>/dev/null || true; rm -f "$HOME/.config/systemd/user/naberius-legion.service"
    systemctl --user daemon-reload; systemctl --user start naberius-legion.service 2>/dev/null || true; echo "The one in the system is back."; exit
fi
install -Dm755 "$here/build/naberius" "$p/bin/naberius"
install -Dm755 -t "$p/libexec/naberius" "$here"/tools/nab "$here"/tools/nab-*
install -Dm755 -t "$p/libexec/naberius" "$here/build/naberius-pad" "$here/build/libnabeye.so" "$here/build/sight/legion-eye" "$here/build/sight/legion-glass"; ln -sf ../libexec/naberius/nab-legion "$p/bin/legion"
install -Dm644 -t "$p/libexec/naberius" "$here/tools/naberius.md" "$here/tools/naberius-game.md" "$here/tools/naberius-legion.md" "$here/tools/legion.py" "$here/tools/legion_door.py" "$here/tools/legion_sight.py" "$here/tools/version.json" "$here/tools/frames.py" "$here/tools/steamtalk.py" "$here/tools/spirit.py"
install -Dm644 "$here/data/naberius.png" "$p/share/icons/hicolor/256x256/apps/naberius.png"
mkdir -p "$p/share/applications" "$HOME/.config/autostart"
sed "s|^Exec=.*|Exec=$p/bin/naberius|" "$here/data/naberius.desktop" > "$p/share/applications/naberius.desktop"
{ cat "$p/share/applications/naberius.desktop"; echo "OnlyShowIn=KDE;"; } > "$HOME/.config/autostart/naberius.desktop"
mkdir -p "$HOME/.config/systemd/user"
sed "s|@BIN@|$p/bin/naberius|" "$here/data/naberius-game.service" > "$HOME/.config/systemd/user/naberius-game.service"
sed "s|@TOOLS@|$p/libexec/naberius|" "$here/data/naberius-legion.service" > "$HOME/.config/systemd/user/naberius-legion.service"
mkdir -p "$HOME/.config/systemd/user/app-naberius@autostart.service.d"
install -m644 "$here/data/limit.conf" "$HOME/.config/systemd/user/app-naberius@autostart.service.d/limit.conf"
systemctl --user daemon-reload
systemctl --user --quiet enable naberius-game.service naberius-legion.service
systemctl --user restart naberius-legion.service || true         # it ends by itself while this Go isn't linked
