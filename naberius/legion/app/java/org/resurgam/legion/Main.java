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
        if (saved == null) droid.shared(getIntent());
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (Droid.FOCUS.equals(intent.getAction())) return;
        droid.wanted();
        droid.shared(intent);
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
