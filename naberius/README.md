# Naberius

A small black bat who helps on the desktop and in games. He is [Claude Code](https://claude.com/claude-code) underneath, named after the 24th spirit of the Ars Goetia, who teaches arts and sciences and restores what was lost.

He comes with Resurgam but does nothing until you set him up: click **Naberius** in the app menu. You need a Claude account with a paid plan. Your voice is turned into text on the device. The text, and a picture of your screen when he needs one, goes to Claude.

## Calling him

- Desktop: hold **Ctrl** for 5 seconds, press **Meta+N**, or tap him.
- Legion Go: press the back button **Y1** three times for just his small icon, or hold it for 5 seconds for the whole entrance. Works in games too.

## What you can say

| Say | What happens |
| - | - |
| Anything about the game on the screen | He looks at it and answers, without spoilers |
| "Clip that", "clip the last thirty seconds" | Saves it as a video |
| "Hold on", "freeze" | The game stands still, even in a cutscene. Nothing you press reaches it. Any button counts you back in: 3, 2, 1. Not for online games |
| "Send that to my phone" | Shows a code that opens your clips on the phone |
| "Take over", "beat this boss for me" | He plays until you touch the controller. Single-player games only |
| "Watch me", then do something once and call him | He does it again as often as you say: "ten times", "until I have 500 gold", "all night". He keeps to your path by what he sees, and where things go differently, such as a fight, he plays it himself. Single-player games only |
| "Cool tune" | Finds the lowest power that keeps the frame rate |
| "Full speed" | More frames from the same power: Steam's recorder rests, the graphics get a bigger share, and the gaming scheduler is tried. Keeps only what helps in this game and puts everything back when you quit. A heavy shooter went from 41 to 51 frames |
| "Steady" | Every frame stays on the screen equally long. He watches the game for a few seconds and holds it at the fastest even speed it can keep: 60, 40 or 30 on a 120 Hz screen, only 30 on a 60 Hz one. Goes down in heavy scenes and up again after, and leaves the game alone when it would cost too many frames. A held frame waits longer until you see it, so aiming can feel slower |
| "Make this smoother" | Shows twice the frames (needs Lossless Scaling) |
| "Make this sharper" | Swaps the game's AMD FSR 3.1 for the newer FSR 4, which AMD doesn't offer for the Legion Go's chip. Edges stay clean while you turn, and its Performance setting looks about like Quality did before. Needs a game with FSR 3.1 or newer and no anti-cheat |
| "Set this up" | Picks sensible settings for a new game |
| "Will this run?" | Judges a game before you buy it |
| "Play Hades", "connect to the mother box" | Starts a game here, or streams from your PC through Moonlight |
| "Two-player mode" | Each controller of the Go becomes one player's. Clip one back on to stop. Until then he can't be called with Y1 |
| "Protect the battery", "charge to full" | Stops charging at 80%, or not |
| "Fix …" on the desktop | Finds the cause and repairs it. Asks before deleting your files, restarting or sending anything |

## Working on him

`./build.sh` builds him in a container (once: `podman build -t naberius-build .`), `tests/run.sh` checks him, and `./install.sh` puts him into the home folder to try. There he takes the place of the one in the system until `./install.sh remove`.

- `src/`: the program. The bat is drawn by code, in `bat.cpp` and `anatomy.h`. `eye.cpp` is the quick part of seeing.
- `tools/`: his helpers. `nab` is what Claude may call. `naberius.md` and `naberius-game.md` tell Claude who he is.
- `tools/nab-possess` plays, `tools/nab-show` repeats what you showed him, and `spirit.py` is what both share: seeing, pressing, following.
- `tests/possess*.py` let him play pretend games. They need a container with `vizdoom`, `numpy` and `pillow`. `possess-walks.py` is the quick one: a stroll through a level, repeated from other starting points, with its own clock.
- `image.sh` builds him for Resurgam, called from the `Containerfile`.
