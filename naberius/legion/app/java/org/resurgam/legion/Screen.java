package org.resurgam.legion;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.Display;
import android.view.KeyEvent;
import android.view.MotionEvent;

/** What both activities have in common: a page, its buttons, and saying when it can be seen. */
abstract class Screen extends Activity {
    Droid droid;
    Sheet sheet;
    volatile boolean started, dark;                       // dark: it only went because the screen did. Nothing else lies over it, a game for instance
    boolean top;                                          // Android calls it the top one of all windows on all screens. Only one is, and that one gets the buttons

    abstract Stage.Side side();

    /** adb shell dumpsys activity org.resurgam.legion: how it stands, in numbers. */
    @Override public void dump(String before, java.io.FileDescriptor to, java.io.PrintWriter out, String[] args) {
        super.dump(before, to, out, args);
        if (droid != null) out.println(before + droid.dump());
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        droid = ((App) getApplication()).droid();
        sheet = new Sheet(this, droid, side());
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_ALT_FOCUSABLE_IM);        // Android's keyboard has no way into this window, whatever is touched in it: Legion has its own (ui/pen.js, ui/hands.js)
        setContentView(sheet);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
    }

    @Override protected void onStart() {
        super.onStart();
        started = droid.opened = true;
        dark = false;
        droid.looks();
        sheet.whole();
        sheet.seen(true);
    }

    @Override protected void onStop() {
        started = false;
        dark = !getSystemService(android.os.PowerManager.class).isInteractive();
        sheet.seen(false);
        super.onStop();
    }

    @Override protected void onDestroy() {
        sheet.end();
        super.onDestroy();
    }

    @Override public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) {
            sheet.whole();
            droid.focused();
        } else {
            droid.shell.on(() -> droid.shell.buttons.none());
            droid.unfocused();
        }
    }

    /** On the Thor each screen has a focus of its own, and the lower window keeps its one whatever goes on above. Who has the buttons is only said here. */
    @Override public void onTopResumedActivityChanged(boolean is) {
        super.onTopResumedActivityChanged(is);
        top = is;
        if (!is) droid.unfocused();
        else {
            droid.tops = true;
            if (hasWindowFocus()) droid.focused();     // otherwise that comes by itself in a moment
        }
    }

    @Override public void onConfigurationChanged(Configuration now) {
        super.onConfigurationChanged(now);
        sheet.post(sheet::measure);
        droid.settle();
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        return droid.pad.key(e) || super.dispatchKeyEvent(e);
    }

    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        return droid.pad.motion(e, sheet) || super.dispatchGenericMotionEvent(e);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        droid.result(request, result == RESULT_OK ? data : null);
    }

    @Override protected void onResume() {
        super.onResume();
        droid.looks();
        droid.question();
    }

    @Override public void onRequestPermissionsResult(int request, String[] names, int[] results) {
        super.onRequestPermissionsResult(request, names, results);
        droid.answered(request, results);
    }

    /** The display it is on: "default" means this window's own here. */
    @SuppressWarnings("deprecation")
    Display where() {
        return getWindowManager().getDefaultDisplay();
    }
}
