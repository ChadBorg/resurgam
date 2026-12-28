# Ideas he approved

Chosen on 2026-12-27. All nine were built in commit 70b34b3. Tested on the Go with stand-ins, not yet from the installed image.

| # | Idea | What it should do | Status |
| - | - | - | - |
| 1 | Save my spot before updates | Back up settings and emulator saves before each update | Built for background updates and by hand. Updates started from Steam's Settings do not save first |
| 2 | Automatic undo | If an update breaks Game Mode, go back to the last working version by itself | Built as a greenboot check. 12 pretend starts passed. Not tested with a really broken update |
| 3 | Self-healing after sleep | On wake, check controllers, sound and Wi-Fi, and restart what didn't come back | Built. Needs a real sleep and wake test |
| 4 | Update when not playing | Download only while charging with no game running, install at the next restart | Built. Needs a real overnight run |
| 5 | FPS mode sets itself up | Flipping the switch changes mouse speed, refresh rate and power mode together | Built: 144 Hz and flat aim on the desktop, 30 W on the charger. Lenovo's Performance mode is not used because it lowers the limit to 20 W. Needs a flip of the real switch |
| 6 | Quick resume for emulators | Save on quit or low battery, load back in where he left off | Built for DuckStation, PCSX2 and RetroArch. PPSSPP only loads the newest save. Dolphin, RPCS3 and Cemu not covered. No low-battery save |
| 7 | Crash helper | Save what went wrong when a game crashes | Built. Reports crashes Linux records, sudden power-offs, and on request. A Windows game that just closes may not be noticed |
| 8 | Remove what he doesn't need | Turn off extras for other devices and languages | Built: modem, disk array and virtual machine services off, Fcitx5 notice removed. Languages left alone. cardwired must stay, Game Mode starts Steam through it |
| 9 | Storage cleaner | Find leftover game files and old downloads, show what's safe to delete | Built in Resurgam Tools. Lists the biggest Steam games. Does not look for leftover files of removed games |

Not wanted: sending files from the PC over Wi-Fi. He is doing boot animations and looks himself.

# Second round (2026-12-27)

| Idea | Status |
| - | - |
| Cool tune: find the lowest power that keeps the same frame rate | Built on 2026-12-27 as part of Naberius. He wants it on request, by voice, adjusting while he plays |
| Desktop helper: a small bat that takes orders, looks at the screen when asked, and runs on Claude. Desktop only, never in Game Mode, rarely pops up | Approved. Three looks drawn, waiting for his pick |

Dropped: changing boot animation, one-tap looks, TV mode.

# Third round (2026-12-27)

| Idea | Status |
| - | - |
| Two-player mode: each arm is its own small controller | Approved. Not started. Needs a system service: only the system may read the arms' reports, and InputPlumber can't split them. The place of each button in the report is not known yet |
| Joystick lights that react (listening, low battery) | Approved. Not started. The Linux driver `hid-lenovo-go` only knows the newer controller firmware (`61eb` to `61ee`). This Go has the older one (`6182`), which needs other commands and system rights |
| Play PC games on the Go | Approved. Moonlight 6.2.0 is installed on the Go and sees Apollo on his PC. He forgot Apollo's password and resets it himself. Not paired yet |
| Snap sound, FPS loadouts, "Where was I?" | Offered. He didn't pick them |
