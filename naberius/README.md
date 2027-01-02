# Naberius

A small black bat who helps on the desktop and in games. He is [Claude Code](https://claude.com/claude-code) underneath, named after the 24th spirit of the Ars Goetia, who teaches arts and sciences and restores what was lost.

He comes with Resurgam but does nothing until you set him up: click **Naberius** in the app menu. You need a Claude account with a paid plan. Your voice is turned into text on the device. The text, and a picture of your screen when he needs one, goes to Claude.

## Calling him

- Desktop: hold **Ctrl** for 5 seconds, press **Meta+N**, or tap him.
- Legion Go: press the back button **Y1** three times for just his small icon, or hold it for 5 seconds for the whole entrance. Works in games too.

## What you can say

<!-- from tools/sayings.json -->
| Say | What happens |
| - | - |
| "Where do I go?", "How do I beat this boss?" | He looks at the game on the screen and answers, without spoilers |
| "Hold on", "Freeze", "Give me a second" | The game stands still, even in a cutscene. Nothing you press reaches it. Any button counts you back in: 3, 2, 1. Not for online games |
| "Clip that", "Clip the last thirty seconds", "Clip that and send it to my phone" | Saves it as a video. Up to the last 15 minutes |
| "Take over", "Beat this boss for me" | He plays until you touch the controller. Single-player games only |
| "Watch me", "Do that again ten times" | Do something once and call him. He does it again as often as you say: "ten times", "until I have 500 gold", "all night". He keeps to your path by what he sees, and where things go differently, such as a fight, he plays it himself. Single-player games only |
| "Set this up", "Put it back" | Picks sensible settings for a new game |
| "Full speed", "Full speed off" | More frames from the same power: Steam's recorder rests, the graphics get a bigger share, and the gaming scheduler is tried. Keeps only what helps in this game and puts everything back when you quit. A heavy shooter went from 41 to 51 frames |
| "Steady", "Steady off" | Every frame stays on the screen equally long. He watches the game for a few seconds and holds it at the fastest even speed it can keep: 60, 40 or 30 on a 120 Hz screen, only 30 on a 60 Hz one. Goes down in heavy scenes and up again after, and leaves the game alone when it would cost too many frames. A held frame waits longer until you see it, so aiming can feel slower |
| "Cool tune", "Stop cool tune" | Finds the lowest power that keeps the frame rate |
| "Make this sharper", "Turn off the sharper picture" | Swaps the game's AMD FSR 3.1 for the newer FSR 4, which AMD doesn't offer for the Legion Go's chip. Edges stay clean while you turn, and its Performance setting looks about like Quality did before. Needs a game with FSR 3.1 or newer and no anti-cheat |
| "Make this smoother", "Smoother off" | Shows twice the frames (needs Lossless Scaling) |
| "Use the mother box to find my resume and send it to my Thor", "Find my tax papers on the mother box", "Mother box, look up the best route" | Your PC does it by itself: finds files, looks things up, makes something. The result comes to where you are, or to the one you name. It asks before it changes or deletes anything (needs Legion) |
| "What's the mother box doing?", "What did the mother box say?" | How far your errand is, and what it did last (needs Legion) |
| "Stop the errand", "Cancel the errand" | The PC drops it. What it made so far stays on the PC (needs Legion) |
| "Connect to the mother box", "Mother box" | Shows your PC here, through Moonlight. Wakes it up if it sleeps at home |
| "Leave the mother box", "Disconnect from the mother box" | Ends the picture. The PC keeps running |
| "Show me my Thor", "Connect to my Thor" | Shows your Thor's screen here, and you can use it from here. Say yes on the Thor if it asks (needs Legion) |
| "Leave my Thor", "Disconnect from my Thor" | Ends the picture. The Thor keeps running (needs Legion) |
| "Send that to my Thor", "Send that to the mother box", "Send that everywhere" | The newest result or clip goes there. The Go, the mother box, "both" and "everywhere" work too. A device that is off gets it when it wakes up (needs Legion) |
| "Send that to my phone", "Show my clips" | Shows a code that opens your clips on the phone |
| "Remember that my sister's birthday is on May 3rd", "What do you remember?", "Forget that my sister's birthday is on May 3rd" | Every Naberius knows it from then on. No passwords or codes (needs Legion) |
| "Open Legion on my phone" | Shows a code. With it your phone can give the PC errands too (needs Legion) |
| "Play Hades", "Play Hades on the mother box" | Starts a game here, or streams it from your PC |
| "Will this run?", "Does Elden Ring run on this?" | Judges a game before you buy it |
| "Two-player mode", "One player" | Each controller of the Go becomes one player's. Clip one back on to stop. Until then he can't be called with Y1 |
| "Protect the battery", "Charge to full" | Stops charging at 80%, or not |
| "Louder", "Make the screen darker", "How much battery is left?" | Volume, brightness, and how much battery is left |
| "Stick lights off", "Lights on" | Turns off the rings around the sticks |
| "What can I say?", "What can I say about clips?", "Help" | Shows this list on the screen, with what fits right now first. Any button closes it. You don't need the exact words: say it your way and he works out what you mean |
| "Fix the sound", "Why is it so slow?" | Finds the cause and repairs it, on the desktop. Asks before deleting your files, restarting or sending anything |
| "Open Discord", "Open my downloads" | Opens an app, a folder or a file, on the desktop |
| "Fly" | He flies a lap around the screen, on the desktop |
<!-- end -->

## Legion: your PC does the work

Several of him can share one memory and hand work to your PC, the mother box. Nothing of it is there until you link them.

1. On the PC, open PowerShell and paste `irm https://raw.githubusercontent.com/ChadBorg/resurgam/main/naberius/legion/setup.ps1 | iex`. It tells you if something is missing, and then shows a code.
2. On the Go's desktop, type "join" and the code to him.
3. Say "use the mother box to ..." from then on, also in a game. What it finds or makes lands in Downloads, in the folder Legion.

It finds and reads by itself. Before it changes, moves or deletes something, it asks you, and shows exactly what it would do. The devices talk only through your own Tailscale. On the PC, "Legion" in the Start menu links, unlinks, updates and removes it.

### There is only one of him

Once Go, PC and Thor are linked, Naberius is on one of them at a time. Open the app on the Thor or the window on the PC, and he leaves the Go's desktop through his door. Call him on the Go as always, and he comes back out of it. If the PC is off, he is simply where you are.

### Looking into each other

Go, PC and Thor can see each other's files once they are linked. You can look, open and copy. Nothing on another device is ever deleted, moved or written over, and folders with passwords, keys and private data stay hidden. To hide something of your own as well, type `legion look hide "Tax papers"` in a terminal on that device, or give a path; only you can show it again, with `legion look unhide "Tax papers"`.

- **On the Go,** open Dolphin on the desktop: Mother Box and Thor stand on the left. Drag files in and out as usual. A film plays from over there without being copied first.
- **On the PC,** type `legion` in any terminal, or take number 8 of "Legion" in the Start menu. Two sides, keys and mouse. `legion copy "go:/Downloads/x.zip" .` works too, and `legion help` shows the rest. If the PC was linked before this came, take number 3, Update, first. On the Go's desktop the same word opens the same window.
- **On the Thor,** the Legion app. Files on the top screen, and Naberius at home on the bottom one. To link it, take number 1 of "Legion" in the PC's Start menu and type the twelve letters it shows for the app. "Share" in other apps can send to it.

Everything that was copied stands in "Passed through Legion", on all of them, for up to a year. Clearing that list never touches a file.

A file that changes while it's copied arrives as it was before or as it is after, never as a mixture. One exception, only for files on the PC: a program that writes into a file and sets its date back, as VeraCrypt does with an open container. Windows doesn't tell us that. Close it before you copy it.

The PC and the app on the Thor fetch new versions by themselves and put them in when nothing is under way. `legion update` on the PC looks at once, `legion update off` keeps the PC as it is. The Go gets its part with the system.

### Seeing each other's screens

Each of the three can show the screen of the other two, and you can use that device from there.

- **On the Go,** say "show me my Thor" or "connect to the mother box", on the desktop or in Game Mode. Holding both small menu buttons, or Esc, leaves. On the Thor's screen the right stick moves the pointer, B or RT touches (hold it to drag), X or LT goes back, the left stick scrolls.
- **On the PC,** type `legion`, choose the Go or the Thor and press S. `legion sight go` or `legion sight thor` does it in one line.
- **On the Thor,** open the Legion app, pick the PC or the Go and press "See its screen". Back closes it. The lower screen has a pad for the pointer and a line to type in. On the Thor's own page, "Show this screen on your PC" or "on your Go" goes the other way.
- **Mouse or Xbox controller:** while the Thor shows the PC or the Go, two big buttons on its lower screen say what its controller is over there. As a mouse the right stick moves the pointer, B or R2 clicks (hold it to drag), X or L2 is the right click, the left stick scrolls, L1 or R1 held makes the pointer slow and exact, the D-pad is the arrow keys. With the mouse comes our own keyboard on the lower screen, with F1 to F12, Esc, Ctrl, Alt and Windows: hold them, or tap them and then the key, as in Alt and F4; tapped twice they stay. Y puts it away and brings it back. "Type here" opens it as well, also while the controller is a controller. While it's open all other buttons are gone; a touch above the keys, or its own key at the lower right, brings them back. Android's own keyboard never comes up in Legion: where something is written on the upper screen, a search or a new folder, ours lies on the lower one for it. The F keys alone are behind the button "F1-F12". Holding Start for a moment changes it, too. On a desktop it begins as a mouse, in a game as a controller; what you choose yourself stays until you leave.
- **Game Mode or the desktop:** while the Go is being looked at, a button changes it from one to the other and says where it leads. On the Thor it's on the lower screen, on the PC it comes when the mouse touches the upper edge, or hold F12. The new picture comes by itself. The Go closes everything that is open when it changes and doesn't save it, so if a game runs or a window is open it names it and asks first. The Go needs its update for that. After a restart it begins where it always did.
- **If the PC sleeps,** "See its screen" wakes it, waits, and goes on by itself. "Wake it" beside it only wakes it. That works in the Wi-Fi at home, and once the PC has been on while the app was open. Where it can't work, the page says why.

Good to know:

- **Go and PC can be seen from the first day,** without a question on them, by your linked devices only. A small open eye on the screen that is being seen says who looks, all the time. A press on it (on the Go's desktop) or `legion sight stop` ends it. `legion sight off` closes a device until `legion sight on`, and `legion look off` closes the screen together with the files.
- **The Thor asks each time.** That's Android's rule. It can be seen, touched and typed on. Its games can't be played from afar with a controller, and its small lower screen can't be seen.
- **The PC's screen comes from Apollo,** through Moonlight on the Go and inside the app on the Thor. Apollo keeps its own list of devices. When you unlink a device that you no longer have, Legion opens that list, and you take it out there too. Until then it could still get in.
- No Claude steers a screen this way, and none sees one, unless you allow the pictures below. While another device's screen is on your Go, Naberius gets no picture of it.
- Go and Thor find each other through the PC, so it has to be on. Pictures and sound then go straight from one to the other.

#### Letting Claude see, to find a fault

This is off until you turn it on. Then a Claude you talk to, on any of the three, can take a picture of a screen with `legion sight picture go` (or `thor`, or `box`), or a short row of them for something that moves: `--every 2 --for 20`, at most 30.

- **On:** only on your PC, by you: number 10 of "Legion" in the Start menu, or `legion sight claude on` in a terminal. It counts for all three devices and ends by itself after five months.
- **Off:** `legion sight claude off`, on any device, by anybody, at once. `legion sight off` on one device closes only that one, whatever the PC says.
- **What it sees goes into that chat, so to Anthropic,** like a picture you attach yourself. So have nothing private on the screens while it's on.
- **It only sees.** No pressing, no typing, no sound, no microphone, and your files stay closed to it as before.
- The screen says "Claude is looking" for at least three seconds, or as long as the row runs. No sign, no picture. Each look stands in `legion log`. The Thor asks you each time as well, and its Legion app has to be open.
- A locked Go shows its lock screen and nothing behind it, a locked PC gives no picture. There are none either while a code for linking, a link for the phone or a sign-in to Claude is open.
- The pictures stay on the device where that Claude is, in Legion's own folder. They're gone after a day, or when Legion starts again there.
- On the PC it's the main screen only. A game in exclusive full screen may come out black.
- Naberius isn't meant by this. He keeps his own eyes and rules.

An honest word: a Claude that may run any command on a device works with your own rights there, like every program you start. The switch and the sign are what our programs keep to, not a wall against a Claude that is out to get around them. The one thing it can't do from the Go or the Thor is turn the switch on: the PC takes that only from itself.

## Working on him

`./build.sh` builds him in a container (once: `podman build -t naberius-build .`), `tests/run.sh` checks him, and `./install.sh` puts him into the home folder to try. There he takes the place of the one in the system until `./install.sh remove`.

- `src/`: the program. The bat is drawn by code, in `bat.cpp` and `anatomy.h`. `eye.cpp` is the quick part of seeing.
- `tools/`: his helpers. `nab` is what Claude may call. `naberius.md` and `naberius-game.md` tell Claude who he is.
- `tools/nab-possess` plays, `tools/nab-show` repeats what you showed him, and `spirit.py` is what both share: seeing, pressing, following.
- `tools/sayings.json` is the one list of what you can say. The sheet on the screen and the table above come from it: `tests/sayings.py build/naberius --write`.
- `src/legion.cpp` is the Go's side of Legion, `tools/legion.py` the line between the devices, `tools/legion_brain.py` and `legion/` are for the PC.
- Where he is: the PC knows (`One` in `tools/legion.py`), the Go's service writes it to `legion/one.json` in his state folder, and the bat reads it there. In doubt he is here. `tests/legion-one.py` checks the line, `tests/legion-bat.py` the desktop.
- `tools/legion_door.py` and `legion/door/` are the way in for the Go's file manager, `legion/look.py` is the window on the PC, `legion/app/` the app for the Thor (`legion/app/SHELL.md`, `tests/legion-app.sh`). `legion/carcass/` draws the bat that carries the Thor's blood during a look; `node legion/carcass/bake.mjs` paints all its pictures into `legion/app/ui/carcass.bin`, and `tests/legion-app.d/gauge.mjs` says when that has to be done again.
- `legion/app/publish.sh "What is new."` gives out a new version of the PC's half and the app, signed, on the branch `updates`. Before that `tools/version.json` gets the new number and is committed, for Legion on the Go reads its own there; if it says another one, publish.sh stops. It also stops when `legion/app/ui/patch-notes.js`, the page "Patch notes" in the settings, doesn't begin with what this version brings. `legion/renew.py` fetches it, `legion/keep.py` checks the signature and puts it in.
- `tools/legion_sight.py` introduces the one who looks to the one who is seen. `sight/eye.cpp` shows the Go's screen, `sight/glass.cpp` is the Go's window onto another one, `legion/sight.html` the PC's. `tests/legion-sight.py` checks them with pretend screens, `tests/legion-sight.sh` the PC's window in a real browser.
- `tests/possess*.py` let him play pretend games. They need a container with `vizdoom`, `numpy` and `pillow`. `possess-walks.py` is the quick one: a stroll through a level, repeated from other starting points, with its own clock.
- `image.sh` builds him for Resurgam, called from the `Containerfile`.

## What comes from others

- How fingers type on our keyboard on the Thor's lower screen follows Android's own, LatinIME: its rules, its states of Shift and its times are carried over in `legion/app/ui/typing.js`, and changed for a PC at the other end. `legion/app/ui/board.js` follows its rules and numbers, not its code: the whole cell counts for the finger, a finger keeps its key until it's clearly over the next one, how wide the keys are, and how large and how long what is pressed is shown. Copyright The Android Open Source Project, Apache License 2.0 (the text is this repository's `LICENSE`): https://android.googlesource.com/platform/packages/inputmethods/LatinIME.
- The app's fonts, Chakra Petch and Jacquard 24: SIL Open Font License 1.1, the texts lie beside them in `legion/app/ui/fonts/`.
- The sounds of his cave are made by our own code. Some of them grow out of three recordings on Wikimedia Commons, all public domain: "Dry grass burning in open fireplace.ogg", "Looking up a word in the dictionary.ogg" and "Pausoak harrizko korridore batean.wav". Which sound comes from which: `legion/app/ui/sound/SOURCES.md`.
