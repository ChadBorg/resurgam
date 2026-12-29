package org.resurgam.legion;

import android.os.Bundle;

/** The page on the other screen, as an activity of its own. */
public final class Cave extends Screen {
    private boolean told;

    @Override Stage.Side side() {
        return droid.shell.stage.second;
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        droid.cave(this);
    }

    @Override protected void onStart() {
        super.onStart();
        droid.came(this);
    }

    @Override protected void onStop() {
        super.onStop();
        droid.went(this);
    }

    /** The buttons and the keyboard belong to the page with the work, so the first time it gets them back. */
    @Override public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has && !told) {
            told = true;
            droid.refocus();
        }
    }

    @Override protected void onDestroy() {
        droid.uncave(this);
        super.onDestroy();
    }
}
