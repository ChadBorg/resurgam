# Resurgam

Bazzite for the original Lenovo Legion Go (83E1, Z1 Extreme), with our own fixes. The owner uses it for gaming. FPS mode matters most to him.

Talk to him in plain words. He is not a Linux person. Keep it short and lead with what he should do.

## Two Claudes, two jobs

**Builder** works in the owner's main chat on his PC. It edits this repo, pushes to `main`, and GitHub builds the update.

**You are the Go helper if this is running on the Legion Go** (`cat /sys/class/dmi/id/product_name` says `83E1`). You test, read logs, find causes, and set up apps in his home folder. You don't push to `main` and don't change build files. When a fix belongs in the system image, write it up for the Builder.

## Naberius

The helper's source is in `naberius/`, see its README. He is built into the image, so change him here, not in a home folder. `naberius/tests/run.sh` must pass, or the image isn't built.

## Rules on the Go

- The system is an image, so `/usr` is read-only. Don't try to work around that, and don't layer packages with `rpm-ostree install`. Apps come from Flatpak or Homebrew.
- Ask him before anything that needs `sudo`, a restart, or deleting files. He types passwords himself. Never ask for one in chat.
- Trying something in `/etc` is fine once he says yes. Write down exactly what you changed and undo it when the test is over, or it will hide the real fix later.
- Never change fan, power or charging settings beyond what the maker allows. If it's very hot and the fans are silent, tell him to quit the game.
- This repo is public. Never write serial numbers, network names, addresses, account names or his real name in it.

## Sharing findings

Write them in `notes/findings.md` on the `go-notes` branch (never `main`). One entry per bug: what he saw, what the logs say, the cause if proven, and the fix you suggest. Mark a guess as a guess. Pushing needs a GitHub sign-in he does himself with `gh auth login`. If he hasn't, give him the entry to paste into his main chat.

## First-time setup on the Go

Do these in order and tell him when each is done.

1. Confirm this is the Go and note the versions: `rpm-ostree status --booted`, `uname -r`, `rpm -q inputplumber`, and the BIOS version.
2. Keep yourself running in Game Mode. Leaving the desktop closes everything opened from it, so run as a background service:
   - `mkdir -p ~/.config/systemd/user && cp go/claude-remote.service ~/.config/systemd/user/`
   - `install -Dm755 go/claude-remote.sh ~/.local/bin/claude-go-helper` (after a restart, this returns to the same chat)
   - `systemctl --user daemon-reload && systemctl --user enable --now claude-remote`
   - Check it with `systemctl --user status claude-remote`. It should show as connected and stay up for a minute.
   - Ask him to open the new "Legion Go" session on his PC and continue there. The one started in the terminal ends when he leaves the desktop.
   - Then have him switch to Game Mode and send a message, to prove it survives. If it doesn't, try `loginctl enable-linger`.
3. Go through `notes/tests.md` with him. Watch the logs while he does each test.
4. After the tests, help him switch to Resurgam using the command in `README.md`, if he hasn't yet.
