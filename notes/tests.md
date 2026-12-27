# First tests

These are bugs other owners reported. Find out which ones this Go really has before fixing anything.

| # | Test | What bad looks like | Known report |
| - | - | - | - |
| 1 | Touchpad in Game Mode | No pointer, or no click | Changing the emulated controller in OpenGamepadUI (Legion L + B) has helped others |
| 2 | Pull both triggers many times in a game | Steam menu opens by itself | InputPlumber issue 803 |
| 3 | FPS mode: right controller off, switch to FPS, in the base | Movement, wheel or any button does nothing | Supported in InputPlumber's code for this model, but untested by us |
| 4 | Fans during 10 minutes of a heavy game, plugged in | Hot and silent. Stop the game | Bazzite issue 6390 |
| 5 | Same 10 minutes with the detailed performance overlay | Graphics clock keeps dropping, or processor stuck near 1400 MHz | Bazzite issue 6661, no known fix |
| 6 | Settings > Power | No battery charge limit option | |
| 7 | Sleep for a minute, then wake | Controls, sound or Wi-Fi don't come back | |
| 8 | Switch to desktop and back | Stuck in a loop | Bazzite issue 5998 |

For each one, record: good or broken, exactly what happened, and the matching log lines (`journalctl -b --since "5 min ago"`).
