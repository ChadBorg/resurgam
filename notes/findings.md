# Findings from the Go

Tested on 2026-12-27 on official Bazzite (InputPlumber 0.86.1, Plasma 6.8.4, plasma-keyboard 6.8.4, Konsole 26.12.0), not on a Resurgam build yet.

## 1. Touch keyboard: Shift stays on in the terminal

- **What he saw:** correct password rejected again and again at a `sudo` prompt when typed on the touch screen. A plugged-in keyboard worked.
- **Evidence:** tapping Shift once, then `t` `e`, gave `TE` in Konsole. Same symptom as https://bugs.kde.org/show_bug.cgi?id=512137, which has no fix listed.
- **Cause:** Shift is not switched off after a letter in Konsole. Likely (not proven) because Qt's keyboard relies on the app reporting the cursor, which a terminal doesn't do.
- **Fix, tested on the Go:** in `/usr/share/plasma/keyboard/layouts/fallback/main.qml`, add inside `KeyboardLayout`:

```qml
Connections {
    target: InputContext.inputEngine
    function onVirtualKeyClicked(key, text, modifiers, isAutoRepeat) {
        const shift = InputContext.priv.shiftHandler
        if (text.trim().length > 0 && shift.shiftActive && !shift.capsLockActive)
            shift.shiftActive = false
    }
}
```

- **Result:** `Test` comes out right in visible and hidden input, and caps lock (quick double tap) still works. Only the `fallback` layout is changed. It covers US English; languages with their own `main.qml` are not covered. Not tested in ordinary apps.
- **Local copy to remove once this ships:** `~/.local/share/plasma/keyboard/layouts`. It overrides the system one and would hide the real fix.

## 2. Steam's on-screen keyboard is too wide on the desktop

- **What he saw:** the keyboard runs off both sides of the screen and looks rough.
- **Cause:** the default desktop scale is 220%, which leaves 1164 units across. Steam's keyboard appears to be 1280 wide.
- **Fix, tested on the Go:** 200% scale gives 1280x800 and the whole keyboard fits. Suggest making 200% the default for this model.
- **Still open:** it may still look a bit soft. Guess: Steam draws it at low resolution and the desktop enlarges it.
- **Local change:** scale set to 200% with `kscreen-doctor output.eDP-1.scale.2` (was 2.2).

## 3. Holding Legion L doesn't reach Steam

- **What he saw:** holding Legion L while sliding on the touchpad did nothing in Game Mode.
- **Evidence:** InputPlumber logs `Found matching intercept event: Gamepad(Button(Guide))`, then `Hold input`. Only on release does it send Guide down, then up 80 ms later. Seen on two holds of about 2 and 4 seconds.
- **Cause:** OpenGamepadUI's intercept shortcut (Guide plus another button) holds the press back, so Steam never sees it held.
- **Likely effect (not tested one by one):** all "hold Steam button + something" shortcuts fail.
- **Suggested fix:** none tested. Look at the intercept activation OpenGamepadUI sets, or pass Guide through while it is held.

## 4. Touchpad shows no pointer on the Steam home screen

- **What he saw:** no pointer, tap and press do nothing, slight buzz.
- **Cause:** not proven. Guess: normal, since the Go is presented as a Steam Deck controller. Can't be checked until bug 3 is fixed.
- **Priority:** low, he doesn't need it there.

## 5. Desktop screen turns off after 1 minute on battery

- **Cause:** Bazzite's `/etc/xdg/powerdevilrc` sets screen off at 60 seconds and sleep at 300 seconds on battery.
- **Local change at his request:** both turned off in `~/.config/powerdevilrc`.

## 6. Fcitx5 popup at every desktop start

- **What he saw:** a notice that Fcitx5 is no longer part of Bazzite.
- **Cause:** `/usr/share/ublue-os/announcements/fcitx5-flatpak.msg.json` shows until "Dont show me this again" is pressed.
- **Fix:** marked as seen on the Go, and removed from the image in 70b34b3.

## Test list so far

| # | Result |
| - | - |
| 1 | See finding 4 |
| 3 | Mode switch works: detected as 17ef:6185 (mouse and keyboard), and he says it works. Not tested in a game |
| 8 | Desktop to Game Mode and back worked once, no loop. The helper kept running |
| 2, 4, 5, 6, 7 | Not done |

## 7. TV over HDMI (tested 2026-12-27 on a 4K Samsung through his USB-C dock)

- **What he saw:** Steam came up on the TV, then the TV lost it: "Check Device Power", "No Signal", "Mode Not Supported".
- **Cause:** 4K at 60 Hz is more than this dock or cable carries reliably. It connects, then drops about 2 seconds later. The TV's own "Mode Not Supported" screen came up at 4K 60. Which of the two is weak, the dock or the cable, is not known.
- **Fix on this Go:** Game Mode uses 2560x1440 at 60 Hz for this TV, set in `~/.config/gamescope/modes.cfg`. One real unplug and replug passed, with no second dropout. This is a setting for his TV, so it does not belong in the image.
- **Did not work:** restarting the TV signal 4 seconds after it reconnects. Dropped.
- **Still there:** the TV asks "Setup" or "Later" at every plug-in. That is the TV's own question. The Go has no HDMI-CEC through this dock, so the TV can't recognise it (guess).
- **Ruled out:** gamescope logs "Display is real internal" and "rotating" for the TV, but the picture is not rotated.
- **2026-12-28, black TV on the desktop:** it ran at 4K 120 Hz for hours, then went black after four quick switches between the desktop and Game Mode. The Go kept drawing and the port said "on", so the signal was lost on the way (cause not proven). A replug brought the picture back.
- **After that replug the TV offered less:** no 4K 120, with either cord. Turning on the TV's Game Mode brought 4K 120 back.
- **Gray, muted colours on the desktop (cause proven):** Game Mode (gamescope) leaves its colour correction in the graphics chip: `AMD_CRTC_REGAMMA_TF`, and on the layers `AMD_PLANE_DEGAMMA_TF`, `SHAPER_LUT`, `SHAPER_TF`, `LUT3D` and `BLEND_TF`. KWin does not reset them, so the desktop is drawn through them. Screenshots look normal. Moving the TV to another output of the chip, with nothing left behind, made it "way better", and moving it back made it worse again.
- **Fix (tested):** `clean-colors` clears those settings just before KWin starts, through an `ExecStartPre` on `plasma-kwin_wayland.service`. After a restart into build `45.20261228.12` and one switch from Game Mode to the desktop it cleared 11 settings and left 0. The Go's own screen can stay off next to the TV again. In the image from the next build. **Remove the home copy after that update:** `~/.local/libexec/clean-colors` and `~/.config/systemd/user/plasma-kwin_wayland.service.d/clean-colors.conf`.
- **Newest cord:** the TV offers 4K 60 at most and names 340 MHz as its limit. Whether that is the cord or the TV's Game Mode being off after the replug is not known yet.
- **Not tested:** a game's shape on the TV, and desktop to Game Mode with the TV connected, which hangs for others: https://github.com/ublue-os/bazzite/issues/2497

## 8. "Switch to desktop" goes back to Game Mode after the time zone changes

- **What he saw:** switching to the desktop restarted Steam instead.
- **Logs:** `steamos-manager` wrote "Setting temporary session to plasma.desktop", but `sddm` started `gamescope-session-plus` again. The two switches earlier the same day worked. The only change was the time zone, from UTC-3 to UTC-5, while `sddm` was running.
- **Cause:** `sddm` 0.21.0 remembers its config file times in local time. After the clock moves back, new files look older than the remembered time, so it doesn't read them. It lasts until the clock catches up or the Go restarts. The clock change in autumn should cause it too, for an hour (guess). After a restart, switching to the desktop worked again.
- **Fixed upstream:** sddm commit `633c1bf`, 2026-10-20, issue 2226. Fedora 45 ships 0.21.0-16 without it.
- **Suggested fix:** wait for Fedora. Until then, restart after changing the time zone.

## 9. Undo check skipped the first start after an update

- **Cause:** it looked for `boot_counter`, which greenboot sets only once a check has failed. The first start after an update has `greenboot_next_deployment_id` instead.
- **Fix:** pushed to `main` in `d1fe901`. Four pretend cases pass. It also ran on a real update (build 9): the check ran, passed and cleared up after itself. A real broken update is still untested.

## 10. Wallpaper Engine scenes

- **Tested:** one scene (2609314607, 4K), first on a hidden desktop, then on the real desktop on his TV at 3840x2160. It moves, looks right and did not crash.
- **Correction:** an earlier version of this entry said the add-on draws at four times the pixels of the screen. That was wrong. The hidden test desktop itself was 5120x3200. On the real desktop, "Render resolution" 100% draws at exactly the screen's size.
- **Measured on the TV at 4K, desktop open:** 50% 12.2 W, 75% 12.4 W, 100% 13.1 W. So 100% is worth keeping. Not measured on the Go's own screen.
- **Not tested:** video and web wallpapers, and leaving a scene on for hours.

## 11. Animation Changer crashes on Decky 4.0.0

- **What he saw:** "An error occurred while rendering this content" when opening the add-on's page.
- **Error:** `Cannot destructure property 'TabCount' of 'deckyFrontendLib.findModule(...)' as it is undefined`. Known: https://github.com/TheLogicMaster/SDH-AnimationChanger/issues/99, no fixed version yet (1.3.2 is the newest).
- **Cause:** Steam's December update moved its style names. The old lookup finds nothing. Decky 4's `findClassModule` finds them.
- **Fixed on this Go:** `~/homebrew/plugins/SDH-AnimationChanger/dist/index.js` tries both lookups and can't crash if neither works. Card spacing changed too, because names were cut off. The page opens and lists 9,096 animations. The original is in `~/.local/state/claude-go/animation-changer-1.3.2-index.js`. Updating or reinstalling the add-on removes this fix.
- **Second problem:** the add-on writes `deck_startup.webm`, but on this Go Steam plays `steam_os_startup.webm`. That name and `bigpicture_startup.webm` are now links to `deck_startup.webm`. Steam can read a video through them. Links into `/usr` do not work, because Steam can't see the real `/usr`.
- **Tested 2026-12-28, going from the desktop to Game Mode, twice:** the picked animation plays from start to end on the TV (filmed). Not filmed: a full restart. Steam has no animation for the way back to the desktop.
- **Suggested for the image:** make the two links when the add-on is installed.

## Live wallpaper keeps the graphics chip half busy

- **What he saw:** he asked for less load, after Wallpaper Engine was closed when memory ran out. That shortage was caused by a picture model I ran on the Go, now removed.
- **Measured on a 4K TV, with nothing else open:** the wallpaper alone kept the graphics chip about 50% busy and used half a processor core, at 13.3 W. The Wallpaper Engine app costs about 7 W more while it is open, and the wallpaper doesn't need it.
- **Cause:** the add-on draws at the full 4K size (`RenderScale` 100) at 30 pictures a second.
- **Changed on the Go:** `RenderScale` 50 and `Fps` 24. Now about 26% busy and 10.8 W. No visible difference on his wallpaper, which is dark and grainy. A sharp, bright one may look softer.
- **Suggested for the image:** ship 50% as the default on 4K screens, and a 3 GB memory limit for the Wallpaper Engine app (`app-steam-app431960-.scope.d`).

## 12. Hades II: "Unrecognized Controller"

- **What he saw:** the message at the start, and the game kept showing keyboard buttons.
- **What the logs say:** `Hades II.log`: `Detected controller vid/pid that appears to be from Steam Input`, `Possibly unsupported controller (ESteamInputType: 15)`, `Couldn't identify GamePad with (vid = 28de, pid = 12fe)`. Steam's `virtualgamepadinfo.txt` says `PID=0x12fe`, `type=unknown`.
- **Cause:** with both arms on, InputPlumber 0.86.1 (`deck-uhid`) shows the Go as `28de:12fe`, "Legion Go Controller". A real Steam Deck is `28de:1205`. The game doesn't know the newer number and gives up. Other games that ask Steam for the controller type may do the same (a guess).
- **Ruled out:** the raw Lenovo controller is hidden correctly. Games only see Steam's virtual pad.
- **Fixed on this Go:** the `deck` type instead of `deck-uhid` (`28de:1205`). The log says `Steam Input controller identified (GamePadModel: 3)`, and the menu follows the controller.
- **Why it came back at first:** OpenGamepadUI sets the type to `deck-uhid` each time a game starts. In `~/.local/share/opengamepadui/settings.cfg`, `[input]` `gamepad_profile_target="deck"` changes that. Checked in a new Game Mode session with a new game start: it stays `deck`.
- **Suggested for the image:** ship that setting. First check sleep and wake with `deck`, not tested yet.

## 13. Big "Wallpaper Engine" letters when the desktop starts

- **What the owner saw:** a jarring flash of the words "Wallpaper Engine" and of our symbol, going from Game Mode to the desktop.
- **Filmed:** black, the seal for about 1.5 s, the letters across the whole screen for 1.7 s, then the wallpaper.
- **Cause:** the add-on's drawing part fills its picture with its own name until the first real frame. The seal is the desktop's loading screen.
- **Fix, in the image since `d680d13`:** a still of the same wallpaper from last time covers the letters and fades into the moving one. It is kept in `~/.cache/resurgam-wallpaper-<id>-<size>.png`. The loading screen is plain black. Filmed again: black, wallpaper, taskbar.
- **To remove from this Go once it runs that build,** or it hides later fixes: `~/.local/share/plasma/wallpapers/com.github.captsilver.wallpaperEngineKde`, `~/.local/share/plasma/look-and-feel/org.resurgam.calmtest` and `~/.config/ksplashrc`.

## 14. PC games on the Go (Apollo on the PC, Moonlight on the Go)

- **Works:** 2560x1600 at 120 FPS and 80 Mbit/s over 6 GHz Wi-Fi, HEVC decoded by the graphics chip. No lost pictures in two short tests of a still desktop. Average delay 1 ms in one and 20 ms in the other. Not tested yet: a game, and the controller.
- **Apollo 0.4.6 bug:** changing its login saves true/false values as text, and it then crashes at every start. Taking the quotes off in `sunshine_state.json` fixes it.
- **Pairing:** after one failed code Apollo also drops the next one, though its page says "Success". New devices may only look until launching and input are allowed on its PIN page.

## Battery limit: only full or 80%, and above 80 it uses the battery while plugged in (2026-12-28)

**What he wanted:** charging that stops at 90%, with a switch or slider in Decky, to spare the battery.

**What the Go offers:** `charge_types` with `Standard` and `Long_Life` (driver `lenovo-wmi-other`), nothing in between. `charge_behaviour` has only `auto` and `force-discharge`, no way to stop charging. UPower can switch it without a password (`EnableChargeThreshold` on `battery_BATT`) and remembers it. Steam's own charge limit doesn't show, because `steamos-manager` has no entry for the Go.

**Measured, plugged in:**
- `Long_Life` at 99%: after 5 seconds the Go ran from the battery at 15 to 40 W, although the charger was connected, and kept doing so down to 90%.
- `Standard` at 90%: charging started again within 5 seconds, at 1 to 4 W.

**So** a 90% limit made by switching between the two would use and refill the battery all the time while plugged in. From these numbers I estimate one extra full cycle for every 14 hours or so on the charger, where resting costs none. He agreed to 80% in that case.

**Measured at 80%:** it stays there, and the battery gives 0.7 to 1.1 W while the charger runs the rest.

**State:** `Long_Life` is on. Naberius switches it by voice ("charge to full", "protect the battery").

**For the image (suggestion):** an entry for the Go in `steamos-manager`'s device files won't do, since they write a percentage. A switch in the quick menu would have to set `charge_types`.

## FSR 4 on the Legion Go (2026-12-28)

- **What works:** Proton Experimental has AMD's FSR 4.1.1 in it (`contrib/amdxcffx64.dll`). `FSR4_UPGRADE=1` puts it in the place of a game's FSR 3.1 or newer, DirectX 12 only.
- **The trap:** Proton's log then says "Replaced FSR3 with FSR4!", but on the Go's chip (`0x15bf`) AMD's part goes back to FSR 3 without a word. Only AMD's own label shows it: `env "MLSR-WATERMARK=1" %command%`.
- **Fix, tested:** `DXVK_CONFIG=dxgi.customDeviceId=7480` tells the game it runs on a Radeon RX 7600, which is of the same family. The label then says `FSR4-I8 UPSCALE 4.1.1`.
- **Measured** in the Industria 2 demo, 1920x1080, one spot in the game, 8 s each, one run each: FSR 3 Performance 54.3 FPS, FSR 4 Performance 48.5, FSR 3 Quality 38.9. While turning, FSR 3 Performance has jagged edges, FSR 4 Performance doesn't and looks about like FSR 3 Quality.
- **Not covered:** games with only NVIDIA's DLSS. OptiScaler could do those, and has a lighter model for chips like this one. It puts files into the game's folder.
- **Could break:** if Valve or AMD change the check, it falls back to FSR 3 silently. `nab sharp label` shows which one runs.

## More frames from the same 30 W (2026-12-28)

Industria 2 demo, 1920x1080, FSR 3 Quality, everything else low, one spot, TV at 60 Hz, 30 W limit untouched.

| | FPS | Graphics clock |
| - | - | - |
| As it was | 44.5 | 1790 MHz |
| Steam's background recording off | 52.8 | 1900 MHz |
| Processor turbo off too | 55.2 | 2090 MHz |
| Turbo off alone | 45.6 | 1930 MHz |
| Recording at 720p instead of the default (1440 lines, see below) | 50.2 | 1820 MHz |

- 5 s each, settled, repeated several times on the same day with the same order; later runs started at 41 to 42 and ended at 50 to 52.
- **Worse, so not used:** doubled threads (SMT) off, 43.3 against 44.9. Graphics clock forced to "high": 36.7, and it drew 40 W at 88 °C, over the limit.
- Whether it helps depends on the game, so `nab-fast` tries it in the running game.

## Steam's CPU scheduler switch does nothing (2026-12-28)

- **What happens:** SteamOS Manager says `lavd` is on, `/sys/kernel/sched_ext/state` says `disabled`.
- **Cause, proven in the log:** it only starts `scx_loader.service`, and that has no `default_sched` in `/usr/share/scx_loader/config.toml`, so it loads nothing.
- **Fix:** set `default_sched = "scx_lavd"` there. On `main` since `0e29238`. **Checked after the restart into .17:** it runs. Bazzite has the same gap.
- **Slow start:** 4.7 s when idle, 12 to 13 s beside a heavy game. Whoever switches it must wait that long and ask the kernel.
- **Worth it?** Same demo, recorder off: 51.6 to 53.6 FPS with the turbo on (4 turns each, every one better). With the turbo off 52.1 against 51.0, so nothing on top. `nab-fast` therefore tries it only where running without turbo doesn't help. Found and kept by itself in the demo when turbo was taken out of its list: 42 to 50.

## The low-lag layer freezes the graphics (2026-12-28)

- `vulkan-low-latency-layer` 0.2.0 with `LOW_LATENCY_LAYER_REFLEX=1`, Industria 2 demo, Proton 11.0-3, Mesa 26.3.3. As soon as the game uses Reflex, a compute queue hangs and is reset (`comp_1.x.x ring reset`), and the picture stands still. 3 of 3 starts, one of them without any measuring tools. The same start without the layer runs.
- `dxgi.hideAmdGpu=True` alone brings up a hidden window, "Known issues with graphics driver", and the game waits for it forever. With `PROTON_FORCE_NVAPI=1` it doesn't.
- **Harmless tricks, no use:** `VKD3D_SWAPCHAIN_LATENCY_FRAMES=1` halves the frames, `2` costs 7 of 42 for 2 ms. Holding the frames just below the maximum: +1 ms ± 4, so nothing (56 nudges of the view, filmed by Steam's recorder).

## Game Mode crashed while its picture was being recorded (2026-12-28)

- `gamescope: ../src/pipewire.cpp:54: destroy_buffer: Assertion 'false' failed`, right after `stream state changed: streaming`. Once, the only gamescope crash in the Go's log.
- It came while a second program (`gst-launch-1.0 pipewiresrc`) kept connecting to the stream and was cut off. Steam's own recorder went off and on 15 times in a row without trouble.
- **Guess:** a picture buffer from the last connection is freed twice. Don't measure with `pipewiresrc`; let Steam record and read its files.

## Steam's recorder makes a 1080p game bigger before it records it (2026-12-28)

- **What happens:** Steam's background recording cost 15 to 16 percent of the frames in the Industria 2 demo.
- **Cause, seen in Steam's own files:** without a limit it records at the height of Game Mode's screen, 2560x1440 here, although the game and the TV are 1080p. The picture also goes through ordinary memory (`dmabuf: 0`) instead of staying on the graphics chip.
- **Measured, both orders:** 1440 lines 45.0 and 44.2 FPS, 1080 lines 47.6 and 48.4, 720 lines 50.6 and 50.4, off 52.8 twice.
- **Fix:** "clips on" now sets 1080 unless somebody picked a size in Steam. On `main` since `589fd9b`. A new size only counts after recording was off and on again.
- **Another recorder isn't worth it.** Only the video chip encoding 1080p60, no grabbing at all, already costs 3 percent (49.8 to 48.2, 4 turns each). Steam at 720p costs 4 to 5. GPU Screen Recorder could win a frame or two at best, needs admin rights to see the screen, and its manual says nothing about Game Mode.

## The energy setting stays on "performance" (2026-12-28)

- SteamOS Manager's governor switch (`CpuScaling1`) to `performance` and back to `powersave` leaves `energy_performance_preference` on `performance`. Before it was `balance_performance`. Only root or a restart brings that back.
- **Fair test after a restart into .20** (Industria 2 demo, camera swinging, turns of 4 to 5 s, a-b-b-a, `performance` against `balance_performance`), slowest 1 percent in FPS:

| | As it was | `performance` |
| - | - | - |
| Waiting for the graphics, turbo on | 40.8 | 42.6 |
| Waiting for the graphics, turbo off | 46.5 | 44.9 |
| Steady 60 | no late frame | no late frame |
| Game held to three processor threads, two runs | 33.3, 32.3 | 34.8, 34.2 |
| Game held to two threads, two runs | 27.3, 26.8 | 30.0, 26.1 |

- Single turns differ by 15 percent with nothing changed, the averages are the same. So **not built**. The 16 percent from a Steam Deck test did not show up here.
- **What does steady the slowest frames: the processor turbo off.** Same demo at its default, heavier settings, camera swinging, 4 turns each in both orders: average 26.2 and 25.9 to 26.7 and 26.5 FPS, slowest 1 percent 16.4 and 20.2 to 25.0 and 24.7, worst frame 66 and 57 to 41 ms. "Full speed" already switches it off where that helps.
- Don't run test games while the owner plays elsewhere on the same Steam account. Steam then shows "playing a game elsewhere", and its OK button would throw them out.

## A stopped game does everything you pressed meanwhile (2026-12-28)

- Freezing a game with SIGSTOP works well: 38 W down to 10 W, silent, the picture unchanged to the pixel, and it goes on as if nothing had happened. But keys and movements wait in a queue, and all of them arrive when it wakes.
- **Fix:** InputPlumber's `InterceptMode` 2 while it is frozen. Nothing reaches the game, held buttons are let go, and presses still come as `InputEvent` signals. Y1 and Y2 have no such signal. The state is written down first, so a crash can't leave the controller dead (`nab-freeze --thaw`, also at his start).
- `gamescopectl screenshot` leaves overlays out. `GAMESCOPECTRL_DEBUG_REQUEST_SCREENSHOT` = 3 on display `:0` shows them.

## Game Mode went down twice while a game was starting (2026-12-28), cause not proven

- **What happened:** the Industria 2 demo was started, and Game Mode restarted by itself (red start picture, about 15 s). Twice in five minutes, after more than a dozen starts that day without trouble. No such error in the six starts of the Go before that.
- **14:55:35:** kernel `amdgpu: Not enough memory for command submission!`, twice. Steam lost its graphics context and aborted, and the session with it.
- **14:59:57:** page fault of gamescope itself (compute ring 8, `TCP`, address `0x800100100000`), hard recovery, `vk.QueueSubmit failed (-4)`, gamescope aborts.
- **In the second case** the 3 GB of its own were full, 4.2 of 6.3 GB were borrowed, and 1.4 GB of normal memory were free, all at the moment the demo loads its menu. Nothing was measured in the first case. While playing it is about 5 GB in all.
- **Same in both:** Steam's recorder had the picture through PipeWire, a screenshot or pretend input from the tests ran within seconds, and `debug_set_fps_limit` had been used in that session. One start with that limit set went well, and Steam keeps a limit of 60 by itself. Which of them it is, or only the full memory: **not known**.
- **Test with a light game (owner's idea):** Hollow Knight's menu, 4 starts without and 4 with the limit moving between 60 and 30, no test helpers: Game Mode stayed up every time, no kernel errors, about 2 GB of graphics memory in use. More starts after that with the limit also went well. So **the limit alone isn't it**. The full memory of the heavy demo, or the test helpers, are left. Not proven.
- **To do, only with the owner's OK:** the same series with the heavy demo. More graphics memory in the BIOS takes the same amount from normal memory, so it may not help here (a guess).

## Holding the frame rate on the docked Go (2026-12-28)

- **Steam's frame limit does nothing here.** Steam's log takes it ("Set FPS limit: 30 external: 1"), the game goes on at 46 (60 Hz TV, 3.17.2-ogc1).
- **`gamescopectl debug_set_fps_limit N` works at once:** 33.4 ms ± 0.5 at 30. Only whole parts of the screen's speed come out right (60, 40, 30 at 120 Hz; at 60 Hz, 40 gives an uneven 34.5). **Never 0: no frame of the game is shown any more** until another number is set.
- **It makes a queue.** From finished to visible: free (47 FPS) 47 ms, held at 30 by gamescope 100 ms, held at 30 inside the game 65 ms.
- **Don't change MangoHud's settings file while a game runs.** After nine changes the game crashed (`malloc(): unaligned tcache chunk detected`, MangoHud 0.8.4). So there is no safe limit inside the game that can be changed live. Proton's own (`VKD3D_FRAME_RATE`, `DXVK_FRAME_RATE`) counts from the next start; its wait is not measured yet.

## The frame cap did nothing with Proton 11 (2026-12-28)

- Naberius' "limit this game to 40" set `DXVK_FRAME_RATE`. The DXVK in Proton 11.0 and Experimental doesn't have that switch any more (not in the files, and Hollow Knight stayed at 60 with it). DirectX 12 games were fine, `VKD3D_FRAME_RATE` is still there.
- **Fix:** `DXVK_CONFIG="dxgi.maxFrameRate=40;d3d9.maxFrameRate=40"`, joined with the graphics chip setting of the sharper picture. Measured 40 frames. On `main` since `89d3dbc`.
- When a cap is undone, Steam moves the game's cloud files aside and back within a second (its Proton choice is written again). A look in that second makes a save seem gone.

## Two agents went through the build (2026-12-28)

One searched for bugs in `c4d9c7b`, one fixed them, each checking the other. 27 bugs, 25 fixed, on `main` up to `9c179af` without the change to the build recipe below; every commit says what was wrong and has a check. Worth remembering:

- **InputPlumber leaves the FPS-mode mouse and keyboard (17ef:6185) alone,** so `InterceptMode` never held them back. "Hold on" now takes mice and keyboards for itself (`EVIOCGRAB`), the kernel gives them back even after a crash.
- **gamescope keeps a frame limit for each kind of screen.** 999 lets go of a TV, tried on the TV. The other screen's limit can be set through `gamescope_control` while it is off.
- **A program that puts settings back must not write its new note before the old one is dealt with,** or the low value counts as the owner's (cool tune, full speed).
- **What Naberius opens on the desktop shared his memory limit.** It gets a unit of its own now.

Tried on the Go in Hollow Knight's menu: "hold on" and back, also after killing the helper and after killing Naberius, "steady" on and off, cool tune on and off.

**Still open**
- **For the Builder:** `paths-ignore: ["**/*.md", ...]` in `.github/workflows/build.yml` also skips `naberius/tools/naberius.md` and `naberius-game.md`, which are part of the image. A push that only changes those builds nothing. Suggested: `["*.md", "naberius/README.md", "notes/**", "go/**"]`. The sign-in on the Go may not change workflows, so GitHub refused it from here.
- `nab brightness` in Game Mode probably does nothing (`kscreen-doctor`), and says nothing when it fails. Needs one try with the owner.
- If `fps-mode` is killed hard, nothing remembers the old power limit.
- A build that fails after a push isn't tried again by the daily run.
- An open Moonlight window is enough to refuse "hold on" and "take over", even without a stream.
- **Not tried live:** "hold on" and "take over" in FPS mode with the real mouse half, leaving FPS mode while cool tune runs, apps opened by voice on the desktop, a microphone that breaks off.

## Dead tiles, and a fine comb (2026-12-28)

What they saw: "Mother Box" and the five PC games in the Steam library did nothing. Cause, proven: the entries started a trial copy in the home folder that was removed after the move into the image. Put right through Steam, and `nab-play --mend` does it by itself from now on, also after an old save is put back.

Then two agents searched (the Go as it is; every promise to its end) and one repaired: 32 findings, 28 fixed on `main` (`7657e24`..`c8df88f`). The ones that mattered most:
- "Connect to the mother box" failed whenever the PC slept or the Go was away from home: looking up the PC's name took longer than he waited.
- Brightness did nothing in Game Mode.
- A setup that broke off, or signing out of Claude, left no way back in.
- No internet: three minutes of nothing.
- "Take over" with both controllers off gave a wrong reason.
- FPS mode looked at the charger and the desktop only once.
- Two-player mode ended with the wrong controller (`0732173`).

Still open: Steam's switch for Wi-Fi power saving fails (cause only visible as root); taking over with both controllers off; calling him in two-player mode. Not tried on the real Go: brightness, a sleeping PC, FPS mode with the charger pulled, "hold on" with a Bluetooth controller.

Steam talks to him only while its debugging port is open, which Decky's installer switches on. It is open to every program on the device, so `nab-setup` asks for it.

## 2026-12-29, 02:50: the Go helper went silent for eight minutes
- **What he saw:** the chat went offline while the Go itself went on working. He went to the desktop and restarted the service by hand.
- **Cause, proven:** one of our own jobs (packing a film in Python) wanted about 10 GB. The service had `MemoryHigh=5G` from Dec 27. That setting only brakes, and the chat sat in the same cgroup as its jobs, so it was braked too: memory pressure over 90 % from 02:51 until the restart at 02:57:37. Nothing had ended, so `Restart=always` had nothing to do.
- **Not known:** why `systemd-oomd` marked the service for killing more than twenty times and never killed it.
- **Fixed on the Go, 03:10, with his yes:** `go/claude-remote.sh` runs every command of the chat in a scope of its own (3 GB each, 5 GB together in `claudejobs.slice`, containers too), the service has `MemoryMax=3G`, `OOMPolicy=continue` and no `MemoryHigh`. Tried for real: a job of 4 GB is ended with 137 and the chat goes on; with a pretend chat, a killed one was back after 5.2 s.
- **For the repo:** both files in `go/` are changed on the branch `look` and come to `main` with it.
- **To know:** `systemd-run` fills in `${...}` in commands by itself; `--expand-environment=no` is needed.

## 2026-12-30, 00:04: the controls lock up for good, and the Go can't sleep

- **What was seen:** two tests of Naberius that had always passed ran out of time. Every newly started program that looks at the controllers hung and couldn't be ended. The power button had been pressed at 00:04:08; the Go tried to sleep twice, failed after 20 seconds each time, and stayed on.
- **What the logs say:**
  - 00:04:02 the Go's own controller drops off USB and comes back in another mode (17ef:6182, then 6184, then 6182 again at 00:04:08).
  - 00:05:29 and 00:05:49 "Freezing user space processes failed after 20 seconds (2 tasks refusing to freeze)", with the traces of both tasks:
    - Steam, thread "Controller Work": `hidraw_ioctl` > `hidraw_send_report` > `usbhid_raw_request` > `usb_kill_urb`. It sends a report to the made-up Steam Deck controller (28de:1205 on `vhci_hcd`) and waits for it to be given back.
    - InputPlumber, a worker thread: `hidraw_open` > down_write. It's opening the real controller, which has just come back.
- **Cause (proven by the two traces):** both wait for each other. Steam's call holds the lock that all `/dev/hidraw*` devices share, until the made-up controller answers. The made-up controller is InputPlumber, and InputPlumber waits for that same lock. Neither lets go, neither can be killed, and from then on every program that opens a hidraw device hangs too.
- **How to recognise it:** a thread of Steam in state D with `usb_kill_urb` in `/proc/<pid>/task/<tid>/wchan`, and a thread of InputPlumber in state D. InputPlumber still answers on D-Bus, but `TargetDevices` of the composite device says "device no longer exists". Our check after sleep only asks whether a composite device is listed, so it calls this healthy.
- **Way out today:** a restart.
- **Suggested fix, NOT tested yet:** a small system service that looks every few seconds for exactly this pair of stuck threads. When it has lasted for some seconds, it unplugs the made-up controller (`echo 0 > /sys/devices/platform/vhci_hcd.0/detach`), which should give Steam's report back and free the lock, and then restarts InputPlumber. That unplugging frees it is a guess from how the driver works.
- **The real fix belongs upstream:** InputPlumber shouldn't open real devices on a thread that its made-up controller depends on, or the kernel shouldn't hold the shared lock while it waits for a report.
- **Also for Naberius:** he opens the controller's device in his main thread, so in this state he can't start at all. It should happen in a thread of its own.
