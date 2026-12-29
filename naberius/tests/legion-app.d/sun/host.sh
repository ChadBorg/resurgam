#!/usr/bin/bash
# Inside the container (--network none, no devices): a pretend screen with a running picture, sound, and a real Sunshine that shows it.
# Its page takes the digits: curl -k -u legion:legion -d '{"pin":"1234","name":"x"}' https://localhost:47990/api/pin
export HOME=/tmp/home DISPLAY=:7 XDG_RUNTIME_DIR=/tmp/run; mkdir -p $HOME/.config/sunshine $XDG_RUNTIME_DIR; chmod 700 $XDG_RUNTIME_DIR
Xvfb :7 -screen 0 ${SCREEN:-1280x720x24} >/tmp/xvfb.log 2>&1 &
sleep .7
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
(SDL_AUDIODRIVER=dummy ffplay -an -v error -f lavfi "testsrc2=size=1280x720:rate=60" -left 0 -top 0 -noborder >/tmp/play.log 2>&1 &)
sunshine --creds legion legion >/tmp/creds.log 2>&1
sunshine > /tmp/sunshine.log 2>&1 &
for i in $(seq 60); do curl -sk -o /dev/null https://localhost:47990/ && break; sleep .25; done
