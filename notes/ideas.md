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
| Two-player mode: each arm is its own small controller | Built in commit 4d322ed, as part of the `resurgam-arms` system service. Passed with a pretend Go. **Not tested on the real controllers:** stick directions and the place of each button |
| Joystick lights that react (listening, low battery) | Built in commit 4d322ed for the older controller firmware (`6182`). Passed with a pretend Go. **Not tested on the real lights** |
| Play PC games on the Go | Works. Paired with Apollo, 2560x1600 at 120 FPS. A game with the controller is not tested yet |
| "Connect to the mother box": the PC on the Go by asking Naberius | Works on the desktop and in Game Mode, see `naberius.md`. Waking a sleeping PC is not tested |
| Snap sound, FPS loadouts, "Where was I?" | Offered. He didn't pick them |

Dropped: stick rings that fill from the bottom like a bottle. The rings only take one color or effect for the whole ring, and a plain fade was not wanted.

# Fourth round (2026-12-28)

| Idea | Status |
| - | - |
| "Clip that": saves the last minute of the game | Built. Steam's own recording is now set to always, 15 minutes per game. The clip is joined from Steam's pieces without converting, one minute takes 0.4 s. Tested with a real recording made on the desktop. **Not tested:** in Game Mode, and what the recording costs in frame rate |
| "Will it run?": judges a game before buying | Built. Uses Valve's tests, players' reports, needs and price, and a web search for anti-cheat. Answers checked for two games |
| His phone (an iPhone 17) | Clips open on the phone through a code on the screen, no app needed. The code was read by a program, not yet by the phone. Texts and calls need Bluetooth pairing (Apple's notification service for accessories): not started |
| Three quick presses of Y1: only the emblem, already listening | Built for Game Mode and the desktop. Passed nine ways of pressing a pretend button. **Not tested on the real button** |
| Play on the PC from outside the house | Tailscale switched on for this Go (`systemctl enable --now tailscaled`, his user as operator, `--accept-dns=false`) and signed in on 2026-12-28. "Connect to the mother box" finds the PC through it when away and asks for 1920x1200 at 60 FPS, 15 Mbps. From home, Moonlight answered over the private link. **Not tested:** a real stream from another network. The PC no longer sleeps by itself on mains, with his OK |

Not wanted: saves that follow him, achievements for old games, achievement hunter, TV control, Discord, music, room lights.

# Fifth round (2026-12-28)

| Idea | Status |
| - | - |
| One library: the PC's games in the Go's Steam library, "play <game>" by voice | Built for the 5 games Apollo offers, with artwork, on a shelf called Mother Box. Asked for by name it starts here if installed here, otherwise from the PC. **Not tested:** a real stream of one of them. 20 more Steam games are installed on the PC but not in Apollo |
| Twice the frames ("make this smoother") | Built. `ujust get-lsfg install` put lsfg-vk 2.1.0 in the home folder, and Lossless Scaling is installed from his library in the version `lsfg-vk`. Worked in Hollow Knight on the desktop, including 2x to 3x while it ran. It only switches on at a game's start. Measured cost at 1920x1200: 2.8 to 5.7 ms a frame. **Not tested:** Game Mode, how it feels, emulators from Flatpak |
| Set a new game up ("set this up") | Built. Reads what is known, does one web search, sets a frame limit, resolution or Proton version for that game in Steam, and names the settings for the game's own menu. Undo puts it back exactly. Offered once when a game is first opened in Game Mode. Tried with Alice, Elden Ring and Cyberpunk. **Not tested:** the offer in Game Mode, and whether the results feel right in play |
| Naberius talks back | Not wanted |

Not wanted: HDR on the TV.

# Sixth round (2026-12-28)

| Idea | Status |
| - | - |
| Possession: Naberius takes the controller and plays, his eyes burning in the small Game Mode icon | Built (`nab-possess` in Naberius). "Possess", "take over and …", "beat this for me". Touching anything ends it. Runs on Claude Opus, about 3 s a move. Never in games with other people or anti-cheat, nor over the stream. **Not tested:** real button presses in Game Mode with a real game |
| Battery limit he can choose, wanted at 90% | The Go only knows full or 80%, see findings. 80% is on since 2026-12-28, switched by voice ("charge to full", "protect the battery") |

How Possession was tested, without touching his games: a small turn-based fight (won, using weaknesses, shield and potions), a point-and-click safe (opened twice), a maze in a 3D shooter (found the goal in 75 s) and the first level of Freedoom (6 minutes alive, 5 enemies, not finished). Moves that follow what he sees: 22 of 24 turns and cursor moves right on target, the misses are first moves in a new game. Taking the controller back: 5,600 of his own presses, none taken for the user's; all 16 buttons and both sticks noticed. Stopping time: Hollow Knight stood still and went on five times.

Not wanted: Heartbeat (the game reacting to danger through rumble and lights; might cause trouble in some games), Rise Again (rewind), The Crypt, Pacts.

# Seventh round (2026-12-28)

| Idea | Status |
| - | - |
| Naberius as a part of Resurgam | In the image since `6bdeba3`, asleep until set up from the app menu. His source is `naberius/` on `main`. Installed on the Go on 2026-12-28 and works; the copy in the home folder is gone |
| Show him once: he watches the user do something and does it again as often as told | On `main` since `4ea5ba5` (`nab-show`). "Watch me", do it, press Y1 three times, answer "How many times?" with a number, a goal or "all night". **Not tested:** in Game Mode with a real game and real presses |
| Aim that fits his hand (FPS mode) | "Interesting", not picked yet |

Not picked: Conjure a game.

**How the repeating works:** he presses what the user pressed at the same moments, and compares eight pictures a second with the ones from then. He only corrects where he looks, slowly, like robots that drive a road they were shown once; that also brings him back onto the path. Before the first round he looks to the sides for about 3 seconds, to learn how that game's stick turns the view. In menus he presses only when the screen looks like right before that press, so loading may take any time. Fights and other parts that go differently are played by Claude, and so is the way back when he is lost.

**Tested in pretend games only:**
- Strolls of 14 s through six levels of Freedoom, four starting points each, with a shove every few seconds: typically 4 units from the path (a player is 32 wide), 18 of 24 runs never more than 60 away. Pressing the same buttons blindly: 10 units, 12 of 24. In real time: 0 to 35 units away at the end, four runs.
- A town, a crypt with a different monster each time and an inn: "three times" gave three rounds, gold 24 to 100.
- The voice chain in a hidden Game Mode, with pretend presses.

**Found on the way:** gamescope tells every program about every screenshot. He took somebody else's for his own and was one picture behind from then on. Fixed in `spirit.py`, which Possession uses too.

# Eighth and ninth round (2026-12-28)

| Idea | Status |
| - | - |
| Sharper picture (FSR 4) | On `main` since `8d7bdfe` (`nab-sharp`). "Sharper", "sharper off". Tested on the Go in the Industria 2 demo, through the tool and through Naberius. **Not tested:** by voice, and in the user's own games |

Offered, not picked: same aim in every shooter, "How did I die?", race yourself, weekly reel, Naberius as player two, Hollow Knight shuffled, rebuilt console classics, iPhone as second screen, mods by voice, translating game text, other stores in the library, Naberius on the desktop's windows.

# Tenth round (2026-12-28)

| Idea | Status |
| - | - |
| Faster trigger: the low-lag layer, which the image already has but nothing switches on (`LOW_LATENCY_LAYER=1`) | Go given, measured, **not built**: it freezes the graphics (see `findings.md`). Games with AMD Anti-Lag 2 in their own menu can use that instead, Mesa 26.3 has it |
| Party night: "party" shows a code on the TV, the friends' phones become controllers, up to 8 (gamingcouch.com, free, early version) | Liked, **only noted, not to be started** |
| Announcer on clips: "clip that" becomes a tall video with captions and a commentator, made on the PC (AutoShorts does something like it) | Liked, **only noted, not to be started** |

# More frames (2026-12-28)

All five were picked ("do them all").

| Idea | Status |
| - | - |
| 16 The graphics get more of the 30 W | On `main` since `0e29238`, part of "full speed" (`nab-fast`) |
| 17 Gaming scheduler | Same. Steam's switch for it did nothing until now, fixed in the image. Works since `835c23f`, tried only where turbo off doesn't help |
| 18 More graphics memory (BIOS) | He changes it himself, at the Go |
| 19 Steam's recorder rests | Part of "full speed". The biggest gain of all |
| 20 A lighter FSR 4 for small chips | Waiting. AMD has it since 4.1.2 (October 2026), Valve's Proton doesn't, not even the preview branch of 2026-12-27 (same file as before). OptiScaler 0.9.5 brings it along; not downloaded |

# Eleventh round (2026-12-28)

"1, 2, 5 are great, forget the rest."

| Idea | Status |
| - | - |
| 1 Clips without the brake | On `main` since `589fd9b`: clips at 1080 lines, 48 instead of 45 frames. No other recorder, see `findings.md` |
| 2 Fewer stutters (energy setting) | Measured, **not built**: no reliable gain, see `findings.md` |
| 5 "Hold on" | On `main` since `589fd9b` (`nab-freeze`, `Still.qml`). Tested on the Go in the Industria 2 demo, by order and with pretend presses. Also in the middle of a story that runs by itself: silent, the same sentence, and on from there. **Not tested:** by voice, with real buttons, in FPS mode, in the user's own games, in a filmed (video) cutscene |

Turned down: test night, slow time, sigils, a Quake level, bat sonar, "what did he say", hush, feel it, a friend takes over by link, thermal printer, light gun.

## Twelfth round (2026-12-28)

| Idea | Status |
| - | - |
| 3 Steady beat | On `main` since `c4d9c7b` (`nab-steady`). Tried in Hollow Knight held at 37 frames: an even 30, free again after "stop" and after a hard kill. **Not tested:** 120 Hz (the TV, with the owner in front of it), voice, a heavy game, changing the screen while it holds. Held frames wait longer (100 ms instead of 47 at 30), see `findings.md` |
| 4 PyroWave for Steam Remote Play | Not measured. The PC wants the Go approved with a code first, which the owner types in there. The setting is `enable_video_pyrowave` (field 35) in `SetStreamingClientConfig` |

## Workbench: for later, don't start (2026-12-28)

- **Hear me from across the room.** The Go sits in the dock at the TV, the owner lies in bed with the controllers and doesn't want to shout. Wanted: he notices by himself whether they are near or far and listens harder when they are far.
  - How it is now (`voice.cpp`): he already goes by the room's own noise, but anything under a fixed loudness never counts (`.008`), and the recording goes to the speech program as quiet as it is. The microphone's own gain is at 100 percent.
  - Ideas, all guesses until measured: drop the fixed floor and make quiet speech louder before it is written down; take the game's own sound out of the microphone (PipeWire's echo cancel), since the TV is probably louder than a voice from the bed; turn the game down while he listens; a second try with the bigger speech model when the first understood nothing.
  - Measure first, with the owner: the same five sentences from the bed and from the couch, TV on and off.
  - The phone page of Legion would do it too: the phone is in bed with them.

## Legion (2026-12-28)

The owner's own idea: every Naberius shares one memory, and the PC works for all of them. All six extras liked (fetch, errands, watchdogs, council, make room, get it ready).

On `main` since `055f84d`: errands for the PC, results and files to the right device, the shared memory, the phone page, "What can I say?", and the installer for the PC (`naberius/legion/setup.ps1`). Four agents built it, one of them only broke and fixed: 17 bugs, all fixed.

- **Only proven with pretend devices** on one computer, three real Claude runs with made-up files, and Windows programs under Wine. Not tried: a real Windows PC, Tailscale between the devices, the Thor, an iPhone, his voice.
- The Thor has no setup yet; the Thor chat makes it.
- Later, on the same line: the hound that fetches, watchdogs, council, make room, get it ready.

## Legion, second part: looking into each other (since 2026-12-28, evening)

Being built on a local branch, not on `main` yet. PC, Go and Thor have really been linked since that evening; one file went from the Go to the Thor.

- **What it is:** an app "Legion" only for the Thor (files of Go and PC on the big screen, Naberius' cave on the lower one), `legion` in any terminal on the PC, the other devices in the Go's normal file manager (no app there), and a list "Passed through Legion": entries only, one year or 10,000, never a file touched.
- **How:** not FTP. Only the PC listens, inside Tailscale, every request signed; looking goes through the PC live. Private places are never listed, and no Claude on any device gets a command for it.
- **State:** connection, copying, list, the Go's file manager and the PC's terminal are built and tested with pretend devices on one computer. **Not tried:** a real Windows PC, a real Android, real Wi-Fi.
- **The cave:** the owner decides picture by picture. Approved: the look, the hand with the book, the living staff (born from a bat, cracks that glow at intervals), the body, the light (the fire's colour only in flame and glow: PC red, Go blue, Thor green). Not yet: the whole send in motion, the big screen, sounds, icon.
- **Third part, after that:** every device sees and steers the screen of every other, inside the same app. PC by Moonlight's engine from the Apollo that is there, Go and Thor by a line of our own. Decision written, being built. Turned down: a bat that watches a spot, the Thor as a second monitor, flicking a file out of a seen screen.
- **Also wanted:** only one Naberius for all devices (he leaves one and comes out on the other), and holding Home on the Thor to call him.
- **Later, only after the app is finished and known to work, and only after asking again:** Wallpaper Engine on the Thor.

What the owner taught us about pictures: study a real reference first (hand, shoulders), judge in solid black, then show old and new side by side. Realistic was "hideous", brighter and finer was "far more AI".
