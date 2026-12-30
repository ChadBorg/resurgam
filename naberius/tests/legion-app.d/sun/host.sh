#!/usr/bin/bash
# Inside the container (--network none, no devices): a pretend screen with a running picture, sound, and a real Sunshine that shows it.
# Its page takes the digits: curl -k -u legion:legion -d '{"pin":"1234","name":"x"}' https://localhost:47990/api/pin
export HOME=/tmp/home DISPLAY=:7 XDG_RUNTIME_DIR=/tmp/run; mkdir -p $HOME/.config/sunshine $XDG_RUNTIME_DIR; chmod 700 $XDG_RUNTIME_DIR
mode() { xrandr --newmode "$@" 2>/dev/null; }
if [[ ${TWO:-} ]]; then             # two monitors, the main one is red, the other one blue
    Xorg :7 -config /tests/sun/two.conf -noreset -logfile /tmp/xorg.log -sharevts -novtswitch >/tmp/xorg.out 2>&1 & sleep 2
    mode 1280x720 74.5 1280 1344 1472 1664 720 723 728 748; mode 800x1000 60 800 840 920 1040 1000 1003 1013 1038; mode 2560x1440 241.5 2560 2608 2640 2720 1440 1443 1448 1481; mode 1920x1080 148.5 1920 2008 2052 2200 1080 1084 1089 1125
    for m in 1280x720 800x1000 2560x1440 1920x1080; do for o in DUMMY0 DUMMY1; do xrandr --addmode "$o" "$m"; done; done
    if [[ ${TWO} == real ]]; then one=DUMMY1 two=DUMMY0 red=(2560x1440 0 0) blue=(1920x1080 2560 86); else one=DUMMY0 two=DUMMY1 red=(1280x720 0 0) blue=(800x1000 1280 0); fi          # real: Sunshine begins with DUMMY0, so with the one that isn't the main one
    xrandr --fb 4480x2200 --output "${one}" --primary --mode "${red[0]}" --pos 0x0 --output "${two}" --mode "${blue[0]}" --pos "${blue[1]}x${blue[2]}"
    # the whole desk keeps its size from here on: Sunshine measures it once, and would lay the pointer beside otherwise. Windows is asked anew each time
    (stdbuf -oL xinput test-xi2 --root >/tmp/keys.log 2>&1 &)
else
    Xvfb :7 -screen 0 ${SCREEN:-1280x720x24} >/tmp/xvfb.log 2>&1 &
    sleep .7
fi
dbus-daemon --session --address=unix:path=$XDG_RUNTIME_DIR/bus --fork; export DBUS_SESSION_BUS_ADDRESS=unix:path=$XDG_RUNTIME_DIR/bus
(pipewire & sleep .3; wireplumber & sleep .3; pipewire-pulse &) >/tmp/pw.log 2>&1; sleep 1
pactl load-module module-null-sink sink_name=sink >/dev/null 2>&1; pactl set-default-sink sink
cat > $HOME/.config/sunshine/sunshine.conf <<C
capture = x11
encoder = software
sw_preset = ultrafast
min_log_level = ${TELLS:-info}
upnp = disabled
origin_web_ui_allowed = pc
audio_sink = sink
${EXTRA:-}
C
ffmpeg -v error -y -f lavfi -i sine=frequency=440:sample_rate=48000:duration=300 -af volume=6 -ac 2 -f s16le /tmp/tone.raw; (pacat -p --device=sink --format=s16le --rate=48000 --channels=2 /tmp/tone.raw >/dev/null 2>&1 &)
play() { (SDL_AUDIODRIVER=dummy ffplay -an -v error -f lavfi "$1" -left "$2" -top "$3" -noborder >"/tmp/play$2.log" 2>&1 &); }
if [[ ${TWO:-} ]]; then play "color=c=red:size=${red[0]}:rate=30" 0 0; play "color=c=blue:size=${blue[0]}:rate=30" "${blue[1]}" "${blue[2]}"; else play "${FILM:-testsrc2=size=1280x720:rate=60}" 0 0; fi
sunshine --creds legion legion >/tmp/creds.log 2>&1
sunshine > /tmp/sunshine.log 2>&1 &
for i in $(seq 60); do curl -sk -o /dev/null https://localhost:47990/ && break; sleep .25; done
