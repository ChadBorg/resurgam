#!/usr/bin/bash
# The Go's screen, which nobody sees: Game Mode (gamescope) or the desktop (kwin), made of this Go's own programs, with the real legion-eye in it. Runs in a container (legion-app.sh go), as a stranger who can open neither the screen nor a thing to press.
#   world.sh gamescope|kwin   /shared: what the tests read and write. A word of steamosctl's in /shared/to changes from one to the other
export HOME=/tmp/home XDG_RUNTIME_DIR=/tmp/run LANG=C.UTF-8 LEGION_EYE_HANDS=/shared/hands NABERIUS_LOUD=1; umask 0
mkdir -p $HOME $XDG_RUNTIME_DIR /tmp/bin; mkdir -m 1777 -p /tmp/.X11-unix; chmod 700 $XDG_RUNTIME_DIR; export DBUS_SESSION_BUS_ADDRESS=unix:path=$XDG_RUNTIME_DIR/bus
dbus-daemon --session --address=$DBUS_SESSION_BUS_ADDRESS --nofork --nopidfile >/tmp/dbus.log 2>&1 &
sleep .3; pipewire >/tmp/pipewire.log 2>&1 & sleep .5; wireplumber >/tmp/wireplumber.log 2>&1 & sleep .5
for p in gamescope kwin_wayland; do cp /usr/bin/$p /tmp/bin/; done; export PATH=/tmp/bin:$PATH        # without the right to go first, which a container doesn't give
there=(python3 -I /tests/go/there.py)
begin() {
    if [[ $1 == gamescope ]]; then           # the words that count here are those of Bazzite's own session
        gamescope --backend headless -W 1920 -H 1200 -w 1920 -h 1200 -r 60 --xwayland-count 1 --hide-cursor-delay 3000 -- "${there[@]}" window /shared >>/shared/gamescope.log 2>&1 &
    else
        # one KDE in the window of another: a screen that KDE only pretends takes on whatever size the one who looks asks for, and a real one doesn't
        export KWIN_WAYLAND_NO_PERMISSION_CHECKS=1; kwin_wayland --virtual --width 1920 --height 1200 --no-lockscreen --socket outer >>/tmp/outer.log 2>&1 &
        for i in $(seq 100); do [[ -S $XDG_RUNTIME_DIR/outer ]] && break; sleep .1; done; sleep 1
        kwin_wayland --wayland-display outer --width 1920 --height 1200 --no-lockscreen --socket wayland-0 --xwayland >>/shared/kwin.log 2>&1 &
        for i in $(seq 100); do x=$(ls /tmp/.X11-unix 2>/dev/null | head -1); [[ $x ]] && break; sleep .1; done; sleep 1; export DISPLAY=":${x#X}"; KEY=$(ls -t $XDG_RUNTIME_DIR/xauth_* 2>/dev/null | head -1); [[ $KEY ]] && export XAUTHORITY=$KEY
        "${there[@]}" window /shared >>/shared/window.log 2>&1 &
        "${there[@]}" programs /shared /nab/tools/legion_sight.py >>/shared/programs.log 2>&1 &
    fi
    for i in $(seq 100); do [[ -s /shared/now.json ]] && break; sleep .1; done; sleep 1
    "${there[@]}" plug /shared/hands "$1" >>/shared/plug.log 2>&1 &
}
# as SteamOS Manager and systemd do it: everything of the one world is ended at once, asked by nobody, and the other one begins. Only what an X server leaves lying about goes as well, there would be another one's
changes() {
    pkill -9 -x 'gamescope|gamescope-wl|gamescopereaper|kwin_wayland|Xwayland'; pkill -9 -f 'there.py (window|plug)'; sleep .3
    rm -rf /tmp/.X11-unix/* /tmp/.X*-lock /shared/now.json $XDG_RUNTIME_DIR/outer*; mv /shared/hands /shared/hands.before; : > /shared/hands; unset DISPLAY XAUTHORITY; begin "$1"
}
begin "$1"
"${there[@]}" eyes /shared /eye/legion-eye >/shared/eyes.log 2>&1 &
while [[ ! -e /shared/over ]]; do
    [[ -e /shared/beats ]] && { rm /shared/beats; "${there[@]}" beats /shared /nab/tests /eye/legion-eye 2>/shared/beats.err & }
    sleep .2; to=$(cat /shared/to 2>/dev/null); rm -f /shared/to
    case $to in *switch-to-game-mode) changes gamescope ;; *switch-to-desktop-mode) changes kwin ;; esac
done
cp /tmp/eye.log /shared/ 2>/dev/null; exit 0
