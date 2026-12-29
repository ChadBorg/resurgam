package org.resurgam.legion;

import android.content.Intent;
import android.os.Bundle;

/** The app as Android starts it. Nothing that stands in what started it is ever looked at. */
public final class Main extends Screen {
    @Override Stage.Side side() {
        return droid.shell.stage.first;
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        droid.front(this);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (!Droid.FOCUS.equals(intent.getAction())) droid.wanted();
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
