package org.resurgam.legion;

import android.os.Handler;
import android.os.Looper;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;

/** A tile in Android's quick settings that wakes the PC. Nothing runs until it is pressed. */
public final class Wake extends TileService {
    private Droid droid() {
        return ((App) getApplication()).droid();
    }

    @Override public void onStartListening() {
        Tile t = getQsTile();
        if (t == null) return;
        t.setState(droid().shell.line.linked() ? Tile.STATE_INACTIVE : Tile.STATE_UNAVAILABLE);
        t.setSubtitle("");
        t.updateTile();
    }

    @Override public void onClick() {
        if (isLocked()) unlockAndRun(this::wake);
        else wake();
    }

    private void wake() {
        final Droid d = droid();
        d.shell.hands.execute(() -> {
            String words = d.shell.wake().optString("words");
            new Handler(Looper.getMainLooper()).post(() -> d.say(words));
        });
    }
}
