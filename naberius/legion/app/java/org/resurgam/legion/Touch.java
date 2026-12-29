package org.resurgam.legion;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.graphics.Path;
import android.graphics.Point;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.Display;
import android.view.KeyEvent;
import android.view.accessibility.AccessibilityEvent;

import java.util.Map;
import java.util.TreeMap;

/**
 * Presses on this screen what the one who looks presses over there. The owner turns it on once in Android's settings. It only does something while somebody
 * looks, with the sign on the screen; it can't read what is on the screen, and hasn't asked Android for that.
 */
public final class Touch extends AccessibilityService {
    private static final int STEP = 12;                 // ms a piece of the way takes
    private static volatile Touch here;
    static volatile Runnable changed;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    private static final class Finger {
        float x, y, toX, toY;
        boolean up;
        GestureDescription.StrokeDescription last;
    }

    private final Map<Integer, Finger> fingers = new TreeMap<>();
    private boolean moving;
    private int held;                                   // shift and ctrl

    static boolean on() {
        return here != null;
    }

    private static void tell() {
        Runnable r = changed;
        if (r != null) r.run();
    }

    @Override protected void onServiceConnected() {
        here = this;
        tell();
    }

    @Override public boolean onUnbind(android.content.Intent i) {
        here = null;
        tell();
        return false;
    }

    @Override public void onAccessibilityEvent(AccessibilityEvent e) { }

    @Override public void onInterrupt() { }

    // ---------------------------------------------------------------- fingers

    static void point(int what, int finger, int x, int y) {
        MAIN.post(() -> {
            Touch t = here;
            if (t != null) t.finger(what, finger, x, y);
        });
    }

    static void loose() {
        point(3, 0, 0, 0);
        MAIN.post(() -> {
            if (here != null) here.held = 0;
        });
    }

    private void finger(int what, int id, int x, int y) {
        Point p = new Point();
        Display d = getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY);
        if (d == null) return;
        d.getRealSize(p);
        float px = Math.min(p.x - 1, x * p.x / 65536f), py = Math.min(p.y - 1, y * p.y / 65536f);
        if (what == 3) {
            for (Finger f : fingers.values()) f.up = true;
        } else if (what == 0) {
            if (fingers.size() > 9 || fingers.containsKey(id)) return;
            Finger f = new Finger();
            f.x = f.toX = px;
            f.y = f.toY = py;
            fingers.put(id, f);
        } else {
            Finger f = fingers.get(id);
            if (f == null || f.up) return;
            f.toX = px;
            f.toY = py;
            f.up = what == 2;
        }
        if (!moving) go();
    }

    /** Android takes whole gestures: so the way of the fingers goes there piece by piece, each going on where the last one ended. */
    private void go() {
        if (fingers.isEmpty()) return;
        boolean news = false;
        for (Finger f : fingers.values()) news |= f.last == null || f.up || f.x != f.toX || f.y != f.toY;
        if (!news) return;                              // they lie still: Android keeps them down
        GestureDescription.Builder all = new GestureDescription.Builder();
        for (Finger f : fingers.values()) {
            Path way = new Path();
            way.moveTo(f.x, f.y);
            if (f.x != f.toX || f.y != f.toY) way.lineTo(f.toX, f.toY);
            f.last = f.last == null ? new GestureDescription.StrokeDescription(way, 0, STEP, !f.up) : f.last.continueStroke(way, 0, STEP, !f.up);
            f.x = f.toX;
            f.y = f.toY;
            all.addStroke(f.last);
        }
        fingers.values().removeIf(f -> f.up);
        moving = dispatchGesture(all.build(), new GestureResultCallback() {
            @Override public void onCompleted(GestureDescription g) {
                moving = false;
                go();
            }

            @Override public void onCancelled(GestureDescription g) {       // the owner touched the screen themselves: that counts
                moving = false;
                fingers.clear();
            }
        }, MAIN);
        if (!moving) fingers.clear();
    }

    // ---------------------------------------------------------------- keys and letters

    static void press(int code, boolean down) {
        MAIN.post(() -> {
            Touch t = here;
            if (t == null) return;
            int own = code == 158 ? GLOBAL_ACTION_BACK : code == 172 ? GLOBAL_ACTION_HOME : code == 580 ? GLOBAL_ACTION_RECENTS : 0;
            if (own != 0) {
                if (down) t.performGlobalAction(own);
                return;
            }
            int with = Codes.with(code), key = key(code);
            t.held = down ? t.held | with : t.held & ~with;
            if (key == 0 || Build.VERSION.SDK_INT < 33 || t.getInputMethod() == null || t.getInputMethod().getCurrentInputConnection() == null) return;
            t.getInputMethod().getCurrentInputConnection().sendKeyEvent(new KeyEvent(0, 0, down ? KeyEvent.ACTION_DOWN : KeyEvent.ACTION_UP, key, 0, ((t.held & 1) != 0 ? KeyEvent.META_SHIFT_ON | KeyEvent.META_SHIFT_LEFT_ON : 0) | ((t.held & 2) != 0 ? KeyEvent.META_CTRL_ON | KeyEvent.META_CTRL_LEFT_ON : 0)));
        });
    }

    /** The keys that letters don't cover. Never the power key, and none that Android itself listens to. */
    private static int key(int code) {
        switch (code) {
            case 1: return KeyEvent.KEYCODE_ESCAPE;
            case 14: return KeyEvent.KEYCODE_DEL;
            case 15: return KeyEvent.KEYCODE_TAB;
            case 28: case 96: return KeyEvent.KEYCODE_ENTER;
            case 57: return KeyEvent.KEYCODE_SPACE;
            case 102: return KeyEvent.KEYCODE_MOVE_HOME;
            case 103: return KeyEvent.KEYCODE_DPAD_UP;
            case 104: return KeyEvent.KEYCODE_PAGE_UP;
            case 105: return KeyEvent.KEYCODE_DPAD_LEFT;
            case 106: return KeyEvent.KEYCODE_DPAD_RIGHT;
            case 107: return KeyEvent.KEYCODE_MOVE_END;
            case 108: return KeyEvent.KEYCODE_DPAD_DOWN;
            case 109: return KeyEvent.KEYCODE_PAGE_DOWN;
            case 111: return KeyEvent.KEYCODE_FORWARD_DEL;
            default:
                int c = code < 89 ? Codes.windows(code) : 0;        // letters and numbers have the same names there
                return c >= 'A' && c <= 'Z' ? KeyEvent.KEYCODE_A + c - 'A' : c >= '0' && c <= '9' ? KeyEvent.KEYCODE_0 + c - '0' : code == 51 ? KeyEvent.KEYCODE_COMMA : code == 52 ? KeyEvent.KEYCODE_PERIOD : code == 12 ? KeyEvent.KEYCODE_MINUS : 0;
        }
    }

    static void type(String words) {
        MAIN.post(() -> {
            Touch t = here;
            if (t == null || Build.VERSION.SDK_INT < 33 || t.getInputMethod() == null || t.getInputMethod().getCurrentInputConnection() == null) return;
            t.getInputMethod().getCurrentInputConnection().commitText(words, 1, null);
        });
    }
}
