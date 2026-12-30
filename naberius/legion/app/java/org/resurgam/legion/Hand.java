package org.resurgam.legion;

import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;

/** While another screen is on this one, what is pressed here belongs to it: buttons, sticks, fingers, a mouse, a keyboard. Only Back stays ours, and ends it. What the controller is over there, itself or a mouse, Mouse says. */
final class Hand {
    private final Shell shell;
    private final Sight sight;
    private int buttons, clicks, x, y;

    Hand(Shell shell) {
        this.shell = shell;
        sight = shell.sight;
    }

    /** The owner has said that the letters are printed the other way round here: then they are, over there as well. */
    private int bit(int code) {
        int b = bit(code, 0);
        return b != 0 && b < 16 && shell.buttons.swapab ? (b & 5) != 0 ? b << 1 : b >> 1 : b;
    }

    private static int bit(int code, int none) {
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: return 1;
            case KeyEvent.KEYCODE_BUTTON_B: return 1 << 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 1 << 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 1 << 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 1 << 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 1 << 5;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 1 << 6;
            case KeyEvent.KEYCODE_BUTTON_START: return 1 << 7;
            case KeyEvent.KEYCODE_BUTTON_MODE: return 1 << 8;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 1 << 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 1 << 10;
            case KeyEvent.KEYCODE_DPAD_UP: return 1 << 11;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 1 << 12;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 1 << 13;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 1 << 14;
            case KeyEvent.KEYCODE_BUTTON_L2: return 1 << 15;                    // not everybody has a trigger that says how far
            case KeyEvent.KEYCODE_BUTTON_R2: return 1 << 16;
            default: return none;
        }
    }

    private int lx, ly, rx, ry, lt, rt, hat, letGo;

    /** What was held when another look began, or when everything was let go of, is nothing any more: the end of it may have come while nobody here heard it. */
    private boolean on() {
        boolean on = sight.on();
        if (on && letGo == sight.letGo()) return true;
        letGo = sight.letGo();
        buttons = clicks = lx = ly = rx = ry = lt = rt = hat = 0;
        return on;
    }

    private void pad() {
        sight.pad((buttons | hat) & 0x7fff, lx, ly, rx, ry, Math.max(lt, (buttons & 1 << 15) != 0 ? 255 : 0), Math.max(rt, (buttons & 1 << 16) != 0 ? 255 : 0));
    }

    /** true: it went over there. */
    boolean key(KeyEvent e) {
        if (!on()) return false;
        boolean down = e.getAction() == KeyEvent.ACTION_DOWN;
        InputDevice d = e.getDevice();
        boolean letters = d != null && !d.isVirtual() && d.getKeyboardType() == InputDevice.KEYBOARD_TYPE_ALPHABETIC && !e.isFromSource(InputDevice.SOURCE_GAMEPAD);
        int bit = letters ? 0 : bit(e.getKeyCode());
        if (bit != 0) {
            if (e.getRepeatCount() > 0) return true;
            buttons = down ? buttons | bit : buttons & ~bit;
            pad();
            return true;
        }
        if (!letters || e.getScanCode() <= 0 || e.isSystem()) return false;     // as loud as this device is, that stays its own thing
        if (e.getRepeatCount() == 0) sight.key(e.getScanCode(), down);          // over there it repeats by itself
        return true;
    }

    private static int stick(MotionEvent e, int axis) {
        return Math.round(Math.max(-1, Math.min(1, e.getAxisValue(axis))) * 32767);
    }

    private static int trigger(MotionEvent e, int one, int other) {
        return Math.round(Math.max(0, Math.min(1, Math.max(e.getAxisValue(one), e.getAxisValue(other)))) * 255);
    }

    /** Sticks and triggers, or a mouse over the picture. */
    boolean motion(MotionEvent e, View picture) {
        if (!on()) return false;
        if (e.isFromSource(InputDevice.SOURCE_MOUSE)) return picture != null && mouse(e, picture);
        if (!e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.getActionMasked() != MotionEvent.ACTION_MOVE) return false;
        lx = stick(e, MotionEvent.AXIS_X);
        ly = stick(e, MotionEvent.AXIS_Y);
        rx = stick(e, MotionEvent.AXIS_Z);
        ry = stick(e, MotionEvent.AXIS_RZ);
        lt = trigger(e, MotionEvent.AXIS_LTRIGGER, MotionEvent.AXIS_BRAKE);
        rt = trigger(e, MotionEvent.AXIS_RTRIGGER, MotionEvent.AXIS_GAS);
        float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        hat = (hy < -.5 ? 1 << 11 : hy > .5 ? 1 << 12 : 0) | (hx < -.5 ? 1 << 13 : hx > .5 ? 1 << 14 : 0);
        pad();
        return true;
    }

    /** From the corner of the picture, over all of it: 0 to 65535. */
    private static int far(float at, int from, int size) {
        return Math.max(0, Math.min(65535, Math.round((at - from) * 65535 / Math.max(1, size))));
    }

    /** A finger on the picture. e: in the picture's parent. */
    boolean touch(MotionEvent e, View picture) {
        if (!on()) return false;
        if (e.getToolType(0) == MotionEvent.TOOL_TYPE_MOUSE) return mouse(e, picture);
        int what = e.getActionMasked(), one = e.getActionIndex();
        if (what == MotionEvent.ACTION_CANCEL) sight.point(3, 0, 0, 0);
        else if (what == MotionEvent.ACTION_MOVE) for (int i = 0; i < e.getPointerCount(); i++) finger(1, e, i, picture);
        else if (what == MotionEvent.ACTION_DOWN || what == MotionEvent.ACTION_POINTER_DOWN) finger(0, e, one, picture);
        else if (what == MotionEvent.ACTION_UP || what == MotionEvent.ACTION_POINTER_UP) finger(2, e, one, picture);
        return true;
    }

    private void finger(int what, MotionEvent e, int i, View p) {
        sight.point(what, e.getPointerId(i), far(e.getX(i), p.getLeft(), p.getWidth()), far(e.getY(i), p.getTop(), p.getHeight()));
    }

    private boolean mouse(MotionEvent e, View p) {
        if (e.getActionMasked() == MotionEvent.ACTION_SCROLL) {
            sight.roll(1, Math.round(e.getAxisValue(MotionEvent.AXIS_HSCROLL) * 120), Math.round(e.getAxisValue(MotionEvent.AXIS_VSCROLL) * 120));
            return true;
        }
        int nx = far(e.getX(), p.getLeft(), p.getWidth()), ny = far(e.getY(), p.getTop(), p.getHeight()), now = e.getButtonState();
        if (nx != x || ny != y) sight.point(8, 0, x = nx, y = ny);
        int[] bits = {MotionEvent.BUTTON_PRIMARY, MotionEvent.BUTTON_SECONDARY, MotionEvent.BUTTON_TERTIARY};
        for (int b = 0; b < 3; b++) if (((now ^ clicks) & bits[b]) != 0) sight.point(9 + 2 * b + ((now & bits[b]) != 0 ? 0 : 1), 0, x, y);
        clicks = now;
        return true;
    }
}
