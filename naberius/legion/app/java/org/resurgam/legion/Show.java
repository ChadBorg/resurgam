package org.resurgam.legion;

import android.app.Presentation;
import android.content.Context;
import android.os.Bundle;
import android.view.Display;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.WindowManager;

/** The other way to a page on the second screen: a window of the app that Android only shows there. Used where an activity doesn't come up. */
final class Show extends Presentation {
    private final Droid droid;
    final Sheet sheet;
    private boolean seen;

    Show(Context c, Display on, Droid droid) {
        super(c, on, R.style.Legion);
        this.droid = droid;
        sheet = new Sheet(getContext(), droid, droid.shell.stage.second);
        setCancelable(false);
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setContentView(sheet);
        if (getWindow() == null) return;
        // touching it doesn't take the buttons away from the page on top
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT);
    }

    void seen(boolean yes) {
        if (yes == seen) return;
        seen = yes;
        if (yes) {
            show();
            sheet.whole();
        } else hide();
        sheet.seen(yes);
    }

    void end() {
        sheet.end();
        dismiss();
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        return droid.pad.key(e, sheet) || super.dispatchKeyEvent(e);
    }

    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        return droid.pad.motion(e, sheet) || super.dispatchGenericMotionEvent(e);
    }
}
