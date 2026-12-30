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

import java.util.ArrayDeque;
import java.util.ArrayList;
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
    private final ArrayDeque<int[]> later = new ArrayDeque<>();       // from a finger on that comes down again before Android has heard that it was lifted
    private boolean moving;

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
    }

    private void finger(int what, int id, int x, int y) {
        Finger was = fingers.get(id);
        if (what == 3) later.clear();
        else if (!later.isEmpty() || what == 0 && was != null && was.up) {
            later.add(new int[] {what, id, x, y});
            return;
        }
        Point p = Wide.of(getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY));
        if (p.x == 0) return;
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
                ArrayList<int[]> all = new ArrayList<>(later);
                later.clear();
                for (int[] e : all) finger(e[0], e[1], e[2], e[3]);
            }

            @Override public void onCancelled(GestureDescription g) {       // the owner touched the screen themselves: that counts
                moving = false;
                fingers.clear();
                later.clear();
            }
        }, MAIN);
        if (!moving) {
            fingers.clear();
            later.clear();
        }
    }

    // ---------------------------------------------------------------- keys and letters

    /** Back, Home, and all open apps. Whatever else is typed comes as letters. */
    static void press(int code, boolean down) {
        MAIN.post(() -> {
            Touch t = here;
            int own = code == 158 ? GLOBAL_ACTION_BACK : code == 172 ? GLOBAL_ACTION_HOME : code == 580 ? GLOBAL_ACTION_RECENTS : 0;
            if (t != null && own != 0 && down) t.performGlobalAction(own);
        });
    }

    /** Letters as they are. Enter is a new line in it, Backspace a \b: those two are keys here, so that a search begins and a letter goes. */
    static void type(String words) {
        MAIN.post(() -> {
            Touch t = here;
            if (t == null || Build.VERSION.SDK_INT < 33 || t.getInputMethod() == null) return;
            android.accessibilityservice.InputMethod.AccessibilityInputConnection to = t.getInputMethod().getCurrentInputConnection();
            if (to == null) return;
            for (String part : words.split("(?<=[\n\b])|(?=[\n\b])")) {
                int key = part.equals("\n") ? KeyEvent.KEYCODE_ENTER : part.equals("\b") ? KeyEvent.KEYCODE_DEL : 0;
                if (key == 0) to.commitText(part, 1, null);
                else for (int down = 0; down < 2; down++) to.sendKeyEvent(new KeyEvent(down == 0 ? KeyEvent.ACTION_DOWN : KeyEvent.ACTION_UP, key));
            }
        });
    }
}
