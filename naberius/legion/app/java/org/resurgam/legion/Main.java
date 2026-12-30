package org.resurgam.legion;

import android.content.Intent;
import android.os.Bundle;

/** The app as Android starts it, and where "Share" of other apps arrives (.Share in the manifest). Nothing that stands in what started it does anything by itself. */
public final class Main extends Screen {
    @Override Stage.Side side() {
        return droid.shell.stage.first;
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        droid.front(this);
        if (getIntent().getBooleanExtra(Put.RETURNED, false)) droid.returned();
        // out of the list of recent apps Android starts it with the same words as back then: that isn't a new "Share"
        if (saved == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) came(getIntent());
    }

    /** legion://sight: somebody wants to see this screen. That only opens the app; who it is, the PC says. */
    private void came(Intent i) {
        if (Intent.ACTION_VIEW.equals(i.getAction())) droid.rung();
        else droid.shared(i);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (Droid.FOCUS.equals(intent.getAction())) return;
        droid.wanted();
        came(intent);
    }

    @Override protected void onStart() {
        super.onStart();
        droid.settle();
    }

    @Override protected void onStop() {
        super.onStop();
        droid.settle();
    }

    @Override protected void onDestroy() {
        droid.back(this);
        super.onDestroy();
    }
}
