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

Built on Bazzite by Universal Blue (Apache 2.0). Not affiliated with Universal Blue, Valve or Lenovo.
