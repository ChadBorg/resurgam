# Resurgam

*"I shall rise again."* [Bazzite](https://bazzite.gg) for the original Lenovo Legion Go (83E1), with our own fixes and changes on top.

## How updates work

1. A change lands on `main`.
2. GitHub builds a new version and checks it. If a check fails, nothing is published.
3. The Go picks it up in **Settings > System > Update**.

GitHub also looks for a new Bazzite release every day and rebuilds when there is one.

## Install (once, from Bazzite on the Go)

```bash
sudo bootc switch ghcr.io/chadborg/resurgam:stable
systemctl reboot
```

Games, saves and settings stay.

## Undo

- Go back to the version before the last update: `sudo bootc rollback`, then restart.
- Go back to official Bazzite: `sudo bootc switch ghcr.io/ublue-os/bazzite-deck:stable`, then restart.

## What's different from Bazzite

- Named Resurgam, with its own symbol.
- The update channel setting stays on Resurgam instead of switching back to official Bazzite.
- The touch keyboard turns Shift off after one letter in the terminal, so passwords come out right.
- If an update breaks Game Mode, the Go goes back to the version before by itself, and won't install the broken one again on its own.
- After sleep, the controllers, Wi-Fi and sound are checked and restarted only if they didn't come back.
- Updates install in the background while charging with no game open. They start working at the next restart.
- Settings and emulator saves are kept in `~/Resurgam/Saves` before each background update (newest five).
- FPS mode sets full screen speed and steady aim on the desktop, and full power on the charger.
- Steam's switch for the gaming CPU scheduler really starts it now. Before, it said "on" and nothing ran.
- [Naberius](naberius/README.md), a small bat who helps on the desktop and in games, clips, sets games up and can even play for you. Asleep until you set him up from the app menu.
- The system tells him which controller is off the Go, sets the light rings around the sticks, and passes on the buttons in two-player mode.
- DuckStation, PCSX2 and RetroArch save your place when you close them.
- If something crashes, a report without private details lands in `~/Resurgam/Reports`.
- **Resurgam Tools** in the app menu: save or restore, make a report, free up space.
- Background services for modems, disk arrays and virtual machines are off.
- Wallpapers from Wallpaper Engine work on the desktop, through a [fan-made add-on](https://github.com/CaptSilver/wallpaper-engine-kde-plugin). If one keeps crashing the desktop, your normal wallpaper comes back by itself. The desktop starts straight into your wallpaper, without loading words or a flashing symbol.

Built on Bazzite by Universal Blue (Apache 2.0). Not affiliated with Universal Blue, Valve or Lenovo.
