#!/usr/bin/bash
# Inside the container (--network none, no devices): a pretend screen with a running picture, sound, and a real Sunshine that shows it.
# Its page takes the digits: curl -k -u legion:legion -d '{"pin":"1234","name":"x"}' https://localhost:47990/api/pin
export HOME=/tmp/home DISPLAY=:7 XDG_RUNTIME_DIR=/tmp/run; mkdir -p $HOME/.config/sunshine $XDG_RUNTIME_DIR; chmod 700 $XDG_RUNTIME_DIR
if [[ ${TWO:-} ]]; then             # two monitors, and the second one is upright: a red one of 1280x720, and right of it a blue one of 800x1000
    Xorg :7 -config /etc/two.conf -noreset -logfile /tmp/xorg.log -sharevts -novtswitch >/tmp/xorg.out 2>&1 & sleep 2
    xrandr --newmode 1280x720 74.5 1280 1344 1472 1664 720 723 728 748 2>/dev/null; xrandr --newmode 800x1000 60 800 840 920 1040 1000 1003 1013 1038 2>/dev/null
    xrandr --addmode DUMMY0 1280x720; xrandr --addmode DUMMY1 800x1000; xrandr --output DUMMY0 --mode 1280x720 --pos 0x0 --output DUMMY1 --mode 800x1000 --pos 1280x0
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
min_log_level = info
upnp = disabled
origin_web_ui_allowed = pc
audio_sink = sink
${EXTRA:-}
C
ffmpeg -v error -y -f lavfi -i sine=frequency=440:sample_rate=48000:duration=300 -af volume=6 -ac 2 -f s16le /tmp/tone.raw; (pacat -p --device=sink --format=s16le --rate=48000 --channels=2 /tmp/tone.raw >/dev/null 2>&1 &)
play() { (SDL_AUDIODRIVER=dummy ffplay -an -v error -f lavfi "$1" -left "$2" -top 0 -noborder >"/tmp/play$2.log" 2>&1 &); }
if [[ ${TWO:-} ]]; then play "color=c=red:size=1280x720:rate=30" 0; play "color=c=blue:size=800x1000:rate=30" 1280; else play "testsrc2=size=1280x720:rate=60" 0; fi
sunshine --creds legion legion >/tmp/creds.log 2>&1
sunshine > /tmp/sunshine.log 2>&1 &
for i in $(seq 60); do curl -sk -o /dev/null https://localhost:47990/ && break; sleep .25; done
