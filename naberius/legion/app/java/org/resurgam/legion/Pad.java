package org.resurgam.legion;

import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;

/** The device's buttons, as names. Whichever of our windows has them. */
final class Pad {
    private final Shell shell;
    private final Hand hand;
    private float x, y;
    private boolean moved;

    Pad(Shell shell) {
        this.shell = shell;
        hand = new Hand(shell.sight);
    }

    private static String name(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_DPAD_CENTER: return "a";
            case KeyEvent.KEYCODE_BUTTON_B: case KeyEvent.KEYCODE_BACK: return "b";
            case KeyEvent.KEYCODE_BUTTON_X: return "x";
            case KeyEvent.KEYCODE_BUTTON_Y: return "y";
            case KeyEvent.KEYCODE_BUTTON_L1: return "l1";
            case KeyEvent.KEYCODE_BUTTON_R1: return "r1";
            case KeyEvent.KEYCODE_BUTTON_L2: return "l2";
            case KeyEvent.KEYCODE_BUTTON_R2: return "r2";
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return "l3";
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return "r3";
            case KeyEvent.KEYCODE_BUTTON_START: return "start";
            case KeyEvent.KEYCODE_BUTTON_SELECT: return "select";
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "right";
            default: return null;
        }
    }

    /** true: it was one of ours, nobody else gets it. */
    boolean key(KeyEvent e, Sheet sheet) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && shell.sight.busy()) {
            if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled() && (sheet == null || !sheet.unkeyboard())) shell.leaves();
            return true;
        }
        if (!shell.veiled && hand.key(e)) return true;
        final String name = name(e.getKeyCode());
        if (name == null) return false;
        if (e.getRepeatCount() > 0 || e.getAction() == KeyEvent.ACTION_MULTIPLE) return true;
        final boolean down = e.getAction() == KeyEvent.ACTION_DOWN;
        final String from = e.getKeyCode() == KeyEvent.KEYCODE_BACK ? "back" : "key";
        if (down && name.equals(shell.buttons.swapab && !from.equals("back") ? "a" : "b") && sheet != null && sheet.unkeyboard()) return true;
        shell.on(() -> shell.key(name, from, down));
        return true;
    }

    private static float value(MotionEvent e, int axis) {
        InputDevice d = e.getDevice();
        InputDevice.MotionRange r = d == null ? null : d.getMotionRange(axis, e.getSource());
        float v = e.getAxisValue(axis);
        return r != null && Math.abs(v) <= r.getFlat() ? 0 : v;
    }

    /** A finger on the page. true: it was for the picture behind it. */
    boolean touch(MotionEvent e, android.view.View picture) {
        return !shell.veiled && hand.touch(e, picture);
    }

    boolean motion(MotionEvent e, Sheet sheet) {
        if (!shell.veiled && hand.motion(e, sheet.picture())) return true;
        if (!e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.getAction() != MotionEvent.ACTION_MOVE) return false;
        final float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y), sx = value(e, MotionEvent.AXIS_X), sy = value(e, MotionEvent.AXIS_Y);
        final float l = Math.max(value(e, MotionEvent.AXIS_BRAKE), value(e, MotionEvent.AXIS_LTRIGGER)), r = Math.max(value(e, MotionEvent.AXIS_GAS), value(e, MotionEvent.AXIS_RTRIGGER));
        final float zx = value(e, MotionEvent.AXIS_Z), zy = value(e, MotionEvent.AXIS_RZ);
        shell.on(() -> {
            shell.axes("hat", hx, hy);
            shell.axes("stick", sx, sy);
            shell.trigger("l2", l);
            shell.trigger("r2", r);
            boolean far = Math.hypot(zx, zy) > .15;
            if (far ? Math.abs(zx - x) + Math.abs(zy - y) > .01 : moved) shell.stick(Math.round((x = far ? zx : 0) * 100) / 100.0, Math.round((y = far ? zy : 0) * 100) / 100.0);
            moved = far;
        });
        return true;
    }
}
