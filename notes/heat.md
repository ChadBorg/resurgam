# Running cooler

Researched 2026-12-27. Nothing changed yet. He picks what to try. No undervolting (one 83E1 owner found the firmware refuses it).

## Seen on the Go

- 87 C (processor) at about 31 W while Steam unpacked files. About 45 seconds of light use brought it from 60 to 53 C at 6 W.
- Power limit is 30 W all the time. Fans are run by the firmware (`steamosctl get-fan-control-state` says BIOS). No fan speed can be read. BIOS is N3CN35WW.
- Processor boost is on.

## To try, one at a time, same game scene, writing down heat and fps

1. Make sure the fans really spin under load, and clear the vents. An open Bazzite report says one original Go's fans never spin: https://github.com/ublue-os/bazzite/issues/6390
2. Cap games at 60 fps when they already run faster.
3. Processor boost off, per game. Second-hand reports of big drops. Could slow emulators and processor-heavy games.
4. 25 W instead of 30 W. Notebookcheck saw the Go settle at 25 to 28 W by itself anyway. Similar chips lost 0 to 18% fps.
5. A stand that keeps the back vents clear.
6. Only if those fail: a faster fan curve with https://github.com/onullusoy/legion-decky (unofficial, runs as administrator, needs an extra kernel module). Ask him first.

## Don't

- Never install BIOS N3CN42WW. It broke original Gos and Lenovo pulled it: https://www.notebookcheck.net/Lenovo-finally-acknowledges-Legion-Go-BIOS-bricking-issues-and-confirms-affected-devices-should-be-repaired-free-of-charge.1377253.0.html
- Avoid legion-of-fans. It writes straight to hardware memory.
