# Naberius, the desktop helper

A small bat that lives on the desktop and is Claude Code underneath. Named after the 24th spirit of the Ars Goetia, who teaches arts and sciences and restores what was lost.

**Status (2026-12-27):** runs on this Go from the home folder. Not in the image yet.

> Since 2026-12-28 he is a part of the image. The source is `naberius/` on `main`, and its README is the current description. What follows is how he came about.

## What he asked for

- A blocky bat in the style of the Claude squid: black, red eyes, big ears. Smooth flying, never janky.
- Called with a shortcut (Meta+N, hold to talk) or a tap. Voice through the Go's own microphone.
- Runs on Claude Code. Can look at the screen when asked, open things, and fix things.
- Shows up by himself only when a job is done, when he needs a yes or no, or when the battery is low.
- Desktop only, never in Game Mode. Right size on both the Go's screen and a TV.

## Calling him from the controller

He picked Y1 (left controller, back, upper), held for five seconds, because a quick press would go off by accident.

- During the hold he falls to ash and is built up again: bones, red and blue veins with a beating heart, flesh and tendons, bare white skin, then the black soaks in. The moment he is whole he bursts out and listens. This is the user's own idea and replaced a plain arc of light.
- Holding Ctrl on a keyboard for five seconds does the same. Pressing anything else during the hold means it is a shortcut, and he stays out of it. Delete was tried first and dropped, because a long hold wipes text.
- The system filters the keyboard for him, so ordinary typing never reaches the program (checked).
- Letting go early: he pulls himself together and nothing else happens.
- Free picture models (Qwen-Image, FLUX.1 schnell) gave ideas for the look. The layers are drawn in code, so they fit his moving parts.
- Ignored while a Steam game or an emulator runs, so a held Y1 in a game never calls him.
- Works by reading along with the virtual Steam Deck controller (28DE:12FE). Nothing is taken away from Steam. On the desktop Steam also makes Y1 the Shift key, which is harmless.
- Tested with presses sent through InputPlumber. **Not tested:** the real button, FPS mode, controllers taken off, and starting straight into the desktop, where the virtual controller may be a different kind.

## During a game (Game Mode)

He asked for a small bat symbol with a face that stays out of the way and mouths the answer in a little bubble.

- Hold **Y1** for 5 seconds, then speak. The emblem builds up at the right edge the same way the big bat does. With nothing to say there is no window at all.
- He gets one picture of the game from the moment of the call, and the game's name. He answers in 45 words or fewer, without spoilers, and searches the web when unsure.
- He can only answer, search, and set volume or brightness. Anything else is refused during a game.
- Runs as the user service `naberius-game`, started and stopped with `gamescope-session-plus@ogui-steam` (or `@steam`). It draws on gamescope's own overlay layer, next to the performance overlay.
- On the desktop Y1 is still ignored while a game runs.

Tested in a practice gamescope window on the desktop, over Hollow Knight pictures, with a pretend Y1 press and a computer voice as the microphone:

- Service start, 5-second hold, listening, picture, spoken question, right answer in the bubble: passed.
- Typed questions took about 5 seconds without a web search and about 13 with one. That was before removing a step that cost about 2 seconds; not timed again.
- Frame rate of a spinning cube, same copy paused and running, 5 runs each: 2756 and 2735 FPS. That is within the spread between runs. Waiting uses 0.4% of one processor core. In his first seconds after starting it was about 2% lower.
- **Not tested:** the real Game Mode, a real game, his voice over game sound, and handheld or FPS mode with the controllers off.

## Taking the arms off

He wants the Go to act like a Switch: both controllers off means one Xbox controller, which also fits the grip connector he ordered (due 2026-12-29).

- **How the Go says it:** the USB number is 6182 with both on, 6184 with one off, 6185 in FPS mode, and 6182 again with both off. So the number is not enough.
- **Which arm:** in the `04 3c 74` report on USB interface 2, byte 12 is the left arm and byte 13 the right one. 2 means on the Go, 3 means on its own, and 1 shows for a second while it comes off. Bytes 6 and 8 look like the charging state (a guess).
- **What Naberius does:** with both off and FPS mode not on, he asks InputPlumber for `xbox-elite`, which keeps the back buttons. With one back on, or FPS mode, he asks for the old type again.
- **Only the system may read that report.** The image has a system service for it from commit `a9561aa` on: `resurgam-arms` writes `on` or `off` for the left and the right arm to `/run/resurgam/arms`, again each second. Running for real on the Go since build 10 (2026-12-27): it said `on on` with both arms on. Not yet watched while an arm comes off.
- **Tested for real on 2026-12-27:** both off gave an Xbox Elite controller about 2 seconds after the second arm came off, Steam recognised it, and presses arrived. Both back on returned to `deck-uhid`.
- **Not tested:** in a real game, a real Y1 hold on it, FPS mode with this version, and whether the arms count as off while charging in the grip.

**What he does with it (desktop, 2026-12-27):**

- One arm off, or FPS mode: that wing stretches, snaps off and crumbles. About 2 seconds later tendons haul it back up and it heals through flesh, white skin and black.
- Both off: both wings go, his seal lifts him, he comes apart into flesh, two more heads push out of the torn shoulders, he turns white, then black. Then he stays Cerberus.
- An arm back on: he is built up from bone into the bat again.
- Cerberus follows the 1863 engraving: three dog heads, a nobleman's coat, lace and a crow's feet. Drawn in code in blocks, like the bat. No model made either of them.
- 8.3 ms a frame on the TV during all of it, at 120 Hz. Tested with pretend arm signals.

**In a game (2026-12-27):**

- When an arm comes off or back on, he shows himself for a few seconds where the emblem is and does the same as on the desktop, smaller. Then the window is gone again.
- With both off, the emblem is the three heads of Cerberus, with the same bubble. All three mouths move when he talks. With an arm on it is the bat.
- If he is called in the middle of it, he is at once what he should be and listens. If an arm changes while he talks, only the emblem changes, built up from bone.
- For the first 4 seconds after starting he takes his shape without the animation.
- Tested in a practice gamescope window, with a stand-in for the arms file: both animations, a question in the middle of the change, and an arm back on during the answer. All passed.
- Frame rate of a spinning cube, mixed order, 3 runs each: 3532 without him, 3463 while a wing heals, 3454 while he turns. That is about 2% for those few seconds.
- **Not tested:** the real Game Mode with the real arms.

## Cool tune

Say "cool tune" during a game (hold Y1 first). "Stop cool tune" ends it, "how is cool tune doing" asks.

- `tools/nab-cool` tries lower power limits and compares each with full power in the same scene, right before and after. A try that costs more than 3% of the frames is taken back. Then it keeps watching: up at once when frames drop, down again after a quiet while.
- It only moves the power limit through `steamosctl`, between Lenovo's 5 and 30 watts. The old limit comes back when he stops it, the game closes, or Naberius ends.
- Frame times come from gamescope itself (`app_performance_stats`), one for each frame.
- **Measured on the TV at 60 Hz:** Hollow Knight held 60 FPS at every limit from 30 to 6 watts and used about 8 watts throughout. Hades II's menu held 60 down to a limit of 10 and fell to 52 at 7. So light games have little to save at 60 FPS.
- **Tested:** five made-up games, all as expected. 48 seconds on the real Hollow Knight: it said there was nothing to save and put the limit back. Starting, stopping and asking through Naberius, with a stand-in for the power switch.
- **Not tested:** asked by voice in a real game, a heavy game, and on battery.

## Fixing mode

He picked the seal lying flat under the bat, like a summoning circle (the other choice was the seal in front of him).

1. `nab cast` starts it. The speech bubble closes, and he hovers over his real seal and chants.
2. The seal fills with light and he turns white from the feet up. Both follow the progress he reports, and creep forward in between.
3. If he needs a yes or no, the seal dims and the bubble comes back for the question.
4. `nab mend` is only for a fix that was checked. The seal rushes into him and he is fully white. If the fix didn't work, the seal falls apart and he goes back to black.
5. When the bubble closes he fades back to black.

## What he may do

He asked for this on 2026-12-27: "Don't restrict him too much. When it comes to bug fixes, he has full clearance."

- **While fixing** (the spell is running) he looks, edits, runs, installs and tests without asking.
- **Still asks, even then:** deleting files that aren't his own temporary ones, restarting, admin rights, private folders such as saved passwords, and sending anything out, including to GitHub.
- **Not fixing:** looking is free, changes ask first, with the exact command shown.
- Nothing outside the bubble can answer a question for him, so he can't approve himself.

## How it is built

- C++ and Qt Quick with a small see-through window that travels with him. A full-screen one made a 4K TV miss frames.
- Speech to text runs on the Go with whisper.cpp and the `small.en` model.
- Measured without screenshots running: about 8.3 ms a frame on the TV at 120 Hz.

## Before it goes in the image

- Decide how to ship the speech model (about 190 MB) and whisper.cpp.

## Tested on 2026-12-27

- Fixed a broken script and checked that it ran, answering yes: passed.
- Fixed the boot animation names from entry 11 in his own copy, tested in a throwaway folder, and asked only before sending. Answered no, nothing was sent: passed.
- Stopped in the middle of a spell: passed.
- 57 commands and 6 file-writing cases sorted into "free" and "asks": all as expected.
- That boot animation fix is held back. It makes the links even when no animation is picked, which may blank the normal video (a guess). Needs a real start first.
- **Not tested:** the real Meta+N keys, dragging him, his menu, the low battery message, and starting by himself with the desktop.

## Leaving when nobody needs him (2026-12-28)

After 2 minutes without being called he is taken away, about 11 seconds, on the desktop only:

- A solid black block rises behind him and becomes two carved stone doors with the tree of life on them. The doors open on a white void with an eye.
- Arms come out of the gap, take hold of him and rip the skin off his skull. He gets angry and bites back, they tear his wings off, and he is pulled in.
- A big claw, part wolf and part crow, reaches out and holds on to the edge of the door. Tentacles wrap the hand and arm, one tears a finger off its hold, the others scrape three claw marks into the stone, and the hand falls back into the dark. The doors slam, the tree burns red, and everything melts away.
- Calling him during it saves him. He tears loose, his skin closes and the wings string themselves back on. Tested before and after the wings are torn.
- While he is away the button, the shortcut and the voice work as before. Holding Y1 builds him up from bone, and letting go early makes him vanish again.
- Cerberus has his own version, about 14 seconds: they tear one head off with the spine, the other two bite back, he braces against the doors with his hands and his coat is ripped open. Then both hands come back out and hold the doors, the doors break his fingers, and his arms are dragged in. Called back in time, the head is hauled back on.
- 8.3 ms a frame on the TV at 120 Hz before the changes above. After them it was measured at 60 Hz only: 16.7 ms, longest 19.3, drawing at most 5.2 ms.

## "Connect to the mother box" (2026-12-28)

- Shows the PC on the Go through Moonlight. "Disconnect from the mother box" closes it here, and the PC keeps running.
- In Game Mode it starts through a Steam library entry named exactly `Mother Box`, so Steam gives it the screen and the controller. The entry can also be started by hand. Its pictures come from the burning door.
- Tested on the desktop and in Game Mode: the PC's picture was there within about 8 seconds, and disconnecting went back.
- If the PC does not answer, it sends the wake-up signal every 3 seconds for up to 100 seconds. **Not tested** with a PC that is asleep.

## Fixed: a crash each time Game Mode started from the desktop (2026-12-28)

- **Saw:** `naberius-game` dumped core 2 seconds after switching, then came back by itself 3 seconds later.
- **Cause (proven):** the last Game Mode leaves its socket `gamescope-0` behind. The start check only looked for that file, so it passed before the new screen existed.
- **Fix:** also check that `gamescope-0.lock` is held. Only a running gamescope holds it. Switched again afterwards: no crash.
