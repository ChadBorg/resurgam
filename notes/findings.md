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

## 7. TV over HDMI (tested 2026-12-27 on a 4K Samsung through his dock)

- **What he saw before:** connecting to the TV often failed, with the shape going wrong.
- **This time:** worked. Game Mode moved to the TV by itself at 4K 60 with HDR, upright and full screen. After a one second dropout it came back by itself. Game Mode to desktop with the TV connected worked, and so did TV only on the desktop (4K 120).
- **Ruled out:** gamescope logs "Display is real internal" and "rotating" for the TV, but the picture is not rotated.
- **Not tested:** a game on the TV (the games display was still 2560x1600 while Steam's was 1920x1080), unplugging, and desktop to Game Mode with the TV connected, which hangs for others: https://github.com/ublue-os/bazzite/issues/2497
