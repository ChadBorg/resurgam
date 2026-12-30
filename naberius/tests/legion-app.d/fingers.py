#!/usr/bin/python3 -I
"""What is held and let go of while another screen is seen: nothing may stay pressed over there, and no press may get lost.

fingers.py APP JARS [SEED [RUNS [RUN]]]    APP: legion/app. JARS: what has org.json, as Android's own jar does. It needs a JDK.
The app's real Hand, Sight, Mouse and Ray get pretend buttons, a pretend keyboard, mouse and fingers, and behind them is a pretend PC or Go that only notes what is
pressed: nothing is ever pressed on this computer. First the cases somebody has thought of, then runs in any order, RUNS of each of four kinds: 150 is for the suite,
5000 a long one. A wrong run says its number: the same SEED and RUNS with that RUN play it alone and say what happens in it."""
import glob, os, re, shutil, subprocess, sys, tempfile

SOURCES = {}
SOURCES["android/view/View"] = r"""package android.view;

public class View {
    public int getLeft() { return 0; }
    public int getTop() { return 0; }
    public int getWidth() { return 1920; }
    public int getHeight() { return 1080; }
}
"""

SOURCES["android/view/InputDevice"] = r"""package android.view;

public class InputDevice {
    public static final int KEYBOARD_TYPE_ALPHABETIC = 2, SOURCE_KEYBOARD = 0x101, SOURCE_GAMEPAD = 0x401, SOURCE_TOUCHSCREEN = 0x1002, SOURCE_MOUSE = 0x2002, SOURCE_JOYSTICK = 0x1000010;
    final boolean letters;

    public InputDevice(boolean letters) { this.letters = letters; }
    public boolean isVirtual() { return false; }
    public int getKeyboardType() { return letters ? KEYBOARD_TYPE_ALPHABETIC : 1; }
}
"""

SOURCES["android/view/KeyEvent"] = r"""package android.view;

public class KeyEvent {
    public static final int ACTION_DOWN = 0, ACTION_UP = 1, KEYCODE_BACK = 4, KEYCODE_DPAD_UP = 19, KEYCODE_DPAD_DOWN = 20, KEYCODE_DPAD_LEFT = 21, KEYCODE_DPAD_RIGHT = 22, KEYCODE_BUTTON_A = 96, KEYCODE_BUTTON_B = 97,
        KEYCODE_BUTTON_X = 99, KEYCODE_BUTTON_Y = 100, KEYCODE_BUTTON_L1 = 102, KEYCODE_BUTTON_R1 = 103, KEYCODE_BUTTON_L2 = 104, KEYCODE_BUTTON_R2 = 105, KEYCODE_BUTTON_THUMBL = 106, KEYCODE_BUTTON_THUMBR = 107,
        KEYCODE_BUTTON_START = 108, KEYCODE_BUTTON_SELECT = 109, KEYCODE_BUTTON_MODE = 110;
    private final int action, code, scan;
    private final InputDevice from;

    public KeyEvent(int action, int code, int scan, InputDevice from) {
        this.action = action;
        this.code = code;
        this.scan = scan;
        this.from = from;
    }

    public int getAction() { return action; }
    public int getKeyCode() { return code; }
    public int getScanCode() { return scan; }
    public InputDevice getDevice() { return from; }
    public int getRepeatCount() { return 0; }
    public boolean isSystem() { return false; }
    public boolean isFromSource(int s) { return s == InputDevice.SOURCE_GAMEPAD && !from.letters; }
}
"""

SOURCES["android/view/MotionEvent"] = r"""package android.view;

public class MotionEvent {
    public static final int ACTION_DOWN = 0, ACTION_UP = 1, ACTION_MOVE = 2, ACTION_CANCEL = 3, ACTION_POINTER_DOWN = 5, ACTION_POINTER_UP = 6, ACTION_SCROLL = 8, TOOL_TYPE_FINGER = 1, TOOL_TYPE_MOUSE = 3,
        BUTTON_PRIMARY = 1, BUTTON_SECONDARY = 2, BUTTON_TERTIARY = 4, AXIS_X = 0, AXIS_Y = 1, AXIS_VSCROLL = 9, AXIS_HSCROLL = 10, AXIS_Z = 11, AXIS_RZ = 14, AXIS_HAT_X = 15, AXIS_HAT_Y = 16,
        AXIS_LTRIGGER = 17, AXIS_RTRIGGER = 18, AXIS_GAS = 22, AXIS_BRAKE = 23;
    public final float[] axes = new float[48];
    public int tool = TOOL_TYPE_FINGER, state, index;
    public int[] ids = {0};
    private final int source, action;

    public MotionEvent(int source, int action) {
        this.source = source;
        this.action = action;
    }

    public boolean isFromSource(int s) { return source == s; }
    public int getActionMasked() { return action; }
    public int getActionIndex() { return index; }
    public float getAxisValue(int axis) { return axes[axis]; }
    public int getToolType(int i) { return tool; }
    public int getPointerCount() { return ids.length; }
    public int getPointerId(int i) { return ids[i]; }
    public float getX(int i) { return 500; }
    public float getY(int i) { return 500; }
    public float getX() { return 500; }
    public float getY() { return 500; }
    public int getButtonState() { return state; }
}
"""

SOURCES["org/resurgam/legion/Pressed"] = r"""package org.resurgam.legion;

import java.util.*;

/** What is pressed over there, as the PC or the Go would have it. */
final class Pressed {
    private final TreeSet<String> held = new TreeSet<>();
    private int buttons;
    private boolean out;

    synchronized void pad(int b, int lx, int ly, int rx, int ry, int lt, int rt) {
        buttons = b;
        out = (lx | ly | rx | ry | lt | rt) != 0;
    }

    synchronized void finger(int what, int f) {
        if (what == 3) held.removeIf(x -> x.startsWith("finger"));
        else set("finger " + f, what != 2);
    }

    synchronized void click(int b, boolean down) {
        set("mouse button " + b, down);
    }

    synchronized void key(int code, boolean down) {
        set("key " + code, down);
    }

    private void set(String what, boolean down) {
        if (down) held.add(what);
        else held.remove(what);
    }

    synchronized void none() {
        held.clear();
        buttons = 0;
        out = false;
    }

    synchronized String what() {
        List<String> all = new ArrayList<>(held);
        if (buttons != 0) all.add("pad " + Integer.toHexString(buttons));
        if (out) all.add("a stick or trigger");
        return String.join(", ", all);
    }
}
"""

SOURCES["org/resurgam/legion/Engine"] = r"""package org.resurgam.legion;

import java.nio.ByteBuffer;

/** In the place of Moonlight's engine: only notes what would be pressed on the PC. */
final class Engine {
    @EYE@
    static final int H264 = 1, HEVC = 0x100, AV1 = 0x1000, CAN_H264 = 1, CAN_HEVC = 0x100, CAN_AV1 = 0x10000, DOWN = 1, UP = 2, MOVE = 3, NONE = 7, UNSUPPORTED = -5501;
    static final boolean THERE = true;
    static volatile Pressed far = new Pressed();
@CALLS@
}
"""

SOURCES["org/resurgam/legion/Fingers"] = r"""package org.resurgam.legion;

import android.view.*;
import java.io.File;
import java.lang.reflect.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.util.*;
import org.json.*;

/** The real Hand, Sight, Mouse and Ray, with pretend fingers before them and a pretend PC or Go behind them. */
public final class Fingers implements AutoCloseable {
    static final int A = 96, B = 97, START = 108;
    static final int[] CODES = {A, B, 99, 100, 102, 103, 109, 19, 20, 21, 22};
    static final InputDevice PAD = new InputDevice(false), KEYS = new InputDevice(true);
    static final View PICTURE = new View();
    static final String[] TAKES = {"pad", "touch", "mouse", "keys", "text"};

    private static Field field(Object o, String n) throws Exception {
        Field f = o.getClass().getDeclaredField(n);
        f.setAccessible(true);
        return f;
    }

    private static void set(Object o, String n, Object v) throws Exception {
        field(o, n).set(o, v);
    }

    private static void call(Object o, String n, Class<?>[] with, Object... what) throws Exception {
        Method m = o.getClass().getDeclaredMethod(n, with);
        m.setAccessible(true);
        m.invoke(o, what);
    }

    static Fake fake;
    static Shell shell;
    static Object home;
    final Sight sight;
    final Hand hand;
    final Object look;
    final boolean go;
    volatile Pressed far;
    private Ray near;
    private volatile long echoed;
    boolean focus = true;
    // what the fingers really hold
    final TreeSet<Integer> buttons = new TreeSet<>(), letters = new TreeSet<>(), fingers = new TreeSet<>();
    float lt, rt, rx;
    int clicks;

    /** A look that has begun, in an app that has just started: nothing is left of the one before. */
    Fingers(boolean go) throws Exception {
        this.go = go;
        Constructor<?> s = Sight.class.getDeclaredConstructors()[0], l = Class.forName("org.resurgam.legion.Sight$Look").getDeclaredConstructors()[0];
        l.setAccessible(true);
        sight = (Sight) s.newInstance(shell.line, shell.hands, home);
        set(shell, "sight", sight);
        shell.veiled = shell.buttons.swapab = false;
        hand = new Hand(shell);
        look = l.newInstance(sight, go ? "go" : "box", fake.lens());
        set(sight, "now", look);
        comes("desktop");
    }

    /** The line is there, or there again, with a first picture. */
    void comes(String where) throws Exception {
        if (go) {
            ServerSocket door = Ray.door(InetAddress.getByName("127.0.0.1"));
            byte[] key = new byte[32];
            java.util.concurrent.FutureTask<Ray> calls = new java.util.concurrent.FutureTask<>(() -> Ray.call("127.0.0.1", door.getLocalPort(), "ab", key, "", new Halt()));
            new Thread(calls).start();
            near = Ray.await(door, "ab", key, 5, new Halt());
            Ray there = calls.get();
            Pressed p = far = new Pressed();
            Thread hears = new Thread(() -> {
                try {
                    there.hear((kind, flags, time, data, size) -> heard(p, kind, ByteBuffer.wrap(data, 0, size)));
                } catch (Exception e) {
                    p.none();                           // as legion-eye does it
                    there.close();
                }
            });
            hears.setDaemon(true);
            hears.start();
            set(look, "ray", near);
        } else {
            set(look, "engine", "moonlight");
            set(look, "steer", new JSONArray(Arrays.asList(TAKES)));
            set(look, "fingers", true);
            far = Engine.far = new Pressed();
        }
        place(where);
        call(look, "there", new Class<?>[0]);
    }

    @Override public void close() {
        if (near != null) near.close();
    }

    /** Where one is over there now: "desktop" or "game". */
    void place(String where) throws Exception {
        if (go) {
            byte[] b = Text.bytes(Text.object("codec", "h264", "w", 1280, "h", 720, "fps", 60, "where", where, "steer", new JSONArray(Arrays.asList(TAKES))).toString());
            call(look, "got", new Class<?>[] {int.class, int.class, long.class, byte[].class, int.class}, Ray.SHAPE, 0, 0L, b, b.length);
        } else {
            set(look, "place", where.equals("game") ? 2 : 1);
            call(sight, "hand", new Class<?>[] {look.getClass()}, look);
        }
    }

    private void heard(Pressed p, int kind, ByteBuffer b) {
        int what = kind == Ray.POINT || kind == Ray.ROLL ? b.get() : 0;
        if (kind == Ray.PAD) p.pad(b.getInt(), b.getShort(), b.getShort(), b.getShort(), b.getShort(), b.get() & 255, b.get() & 255);
        else if (kind == Ray.POINT && what <= 3) p.finger(what, b.get());
        else if (kind == Ray.POINT && what > 8) p.click((what - 9) / 2, what % 2 == 1);
        else if (kind == Ray.ROLL && what > 1) p.click((what - 2) / 2, what % 2 == 0);
        else if (kind == Ray.KEY) p.key(b.getShort(), b.get() != 0);
        else if (kind == Ray.PING) echoed = b.getLong();
    }

    /** The line is gone, and over there everything is let go of. */
    void tears() throws Exception {
        set(look, "on", false);
        if (go) {
            near.close();
            set(look, "ray", null);
        }
        far.none();
    }

    /** What is pressed over there once everything has arrived. */
    String there() throws Exception {
        if (go) {
            long n = System.nanoTime(), until = n + 5_000_000_000L;
            near.later(Ray.PING, ByteBuffer.allocate(8).putLong(n).array());
            while (echoed != n) {
                if (System.nanoTime() > until) return "nothing arrives any more";
                Thread.sleep(0, 100000);
            }
        }
        return far.what();
    }

    private boolean ours() {
        return focus && !shell.veiled;
    }

    void key(int code, boolean down) {
        if (down) buttons.add(code);
        else buttons.remove(code);
        if (ours()) hand.key(new KeyEvent(down ? 0 : 1, code, 0, PAD));
    }

    void letter(int scan, boolean down) {
        if (down) letters.add(scan);
        else letters.remove(scan);
        if (ours()) hand.key(new KeyEvent(down ? 0 : 1, 29, scan, KEYS));
    }

    /** A trigger says how far it is on its way, too. */
    void axes(float lt, float rt, float rx) {
        for (int i = 1; i <= 16; i++) {
            MotionEvent e = new MotionEvent(InputDevice.SOURCE_JOYSTICK, MotionEvent.ACTION_MOVE);
            e.axes[MotionEvent.AXIS_BRAKE] = this.lt + (lt - this.lt) * i / 16;
            e.axes[MotionEvent.AXIS_GAS] = this.rt + (rt - this.rt) * i / 16;
            e.axes[MotionEvent.AXIS_Z] = this.rx + (rx - this.rx) * i / 16;
            if (ours()) hand.motion(e, PICTURE);
        }
        this.lt = lt;
        this.rt = rt;
        this.rx = rx;
    }

    void mouse(int state) {
        clicks = state;
        MotionEvent e = new MotionEvent(InputDevice.SOURCE_MOUSE, MotionEvent.ACTION_MOVE);
        e.tool = MotionEvent.TOOL_TYPE_MOUSE;
        e.state = state;
        if (ours()) hand.motion(e, PICTURE);
    }

    void finger(int id, boolean down) {
        if (down) fingers.add(id);
        boolean one = fingers.size() == 1;
        MotionEvent e = new MotionEvent(InputDevice.SOURCE_TOUCHSCREEN, down ? one ? MotionEvent.ACTION_DOWN : MotionEvent.ACTION_POINTER_DOWN : one ? MotionEvent.ACTION_UP : MotionEvent.ACTION_POINTER_UP);
        e.ids = fingers.stream().mapToInt(i -> i).toArray();
        e.index = fingers.headSet(id).size();
        if (!down) fingers.remove(id);
        if (ours()) hand.touch(e, PICTURE);
    }

    /** Another window has the buttons: nobody here hears any more what is let go of. */
    void behind() {
        if (!fingers.isEmpty() && ours()) hand.touch(new MotionEvent(InputDevice.SOURCE_TOUCHSCREEN, MotionEvent.ACTION_CANCEL), PICTURE);
        focus = false;
        sight.loose();
    }

    /** As a page says it. */
    void says(String what, Object... with) throws Exception {
        java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
        shell.on(() -> {
            shell.hear(shell.stage.first, Text.object("do", what, "with", Text.object(with)).toString());
            done.countDown();
        });
        done.await();
    }

    void nothing() {
        for (int c : buttons.toArray(new Integer[0])) key(c, false);
        for (int c : letters.toArray(new Integer[0])) letter(c, false);
        for (int f : fingers.toArray(new Integer[0])) finger(f, false);
        if (clicks != 0) mouse(0);
        if (lt != 0 || rt != 0 || rx != 0) axes(0, 0, 0);
    }

    /** Everything is let go of, wherever that is heard, and the app is in front again. */
    void again() throws Exception {
        nothing();
        focus = true;
        if (shell.veiled) says("veil", "on", false);
    }

    String as() {
        return sight.state().optString("hand");
    }

    static int tried, wrong;

    static void want(boolean go, String what, String got, String want) {
        tried++;
        if (got.equals(want)) return;
        wrong++;
        System.out.println("WRONG " + (go ? "Go: " : "PC: ") + what + "\n      got  [" + got + "]\n      not  [" + want + "]");
    }

    static void cases(boolean go) throws Exception {
        String left = "mouse button 0", a = go ? "pad 1" : "pad 1000", b = go ? "pad 2" : "pad 2000", s = go ? "pad 80" : "pad 10", as = go ? "pad 81" : "pad 1010";
        Fingers p = new Fingers(go);
        p.key(B, true);
        want(go, "B drags", p.there(), left);
        p.sight.set(Text.object("hand", "pad"));
        want(go, "switched in the middle of a drag", p.there(), "");
        p.key(B, false);
        want(go, "and B let go of", p.there(), "");

        p = new Fingers(go);
        p.key(B, true);
        p.behind();
        want(go, "the app goes behind another one with B held", p.there(), "");
        p.again();
        p.key(B, true);
        want(go, "back again: the first press of B counts", p.there(), left);
        p.nothing();
        want(go, "and it's let go of", p.there(), "");

        p = new Fingers(go);
        p.axes(0, 1, 0);
        want(go, "RT drags", p.there(), left);
        p.behind();
        want(go, "behind another one with RT held", p.there(), "");
        p.again();
        p.axes(0, 1, 0);
        want(go, "back again: RT counts", p.there(), left);

        p = new Fingers(go);
        p.place("game");
        p.key(A, true);
        want(go, "A in a game", p.there(), a);
        p.behind();
        want(go, "behind another one with A held", p.there(), "");
        p.again();
        p.axes(0, 0, .5f);
        p.axes(0, 0, 0);
        want(go, "back again, and a stick is moved: that doesn't press A", p.there(), "");
        p.key(A, true);
        want(go, "the first press of A counts", p.there(), a);

        p = new Fingers(go);
        p.key(B, true);
        p.tears();
        p.nothing();
        p.comes("desktop");
        p.key(B, true);
        want(go, "the line tears in a drag, and B is let go of meanwhile: the first press counts", p.there(), left);
        p.nothing();
        want(go, "and it's let go of", p.there(), "");
        p.key(B, true);
        p.tears();
        p.comes("desktop");
        want(go, "the line tears in a drag, and B is held on: nothing is pressed", p.there(), "");
        p.axes(0, 0, .5f);
        want(go, "nor when a stick is moved", p.there(), "");
        p.nothing();
        want(go, "nor after it", p.there(), "");

        p = new Fingers(go);
        p.letter(30, true);
        want(go, "a letter of a real keyboard", p.there(), go ? "key 30" : "key 65");
        p.behind();
        want(go, "behind another one with that letter held", p.there(), "");
        p = new Fingers(go);
        p.letter(42, true);
        p.letter(30, true);
        p.says("veil", "on", true);
        want(go, "a question comes up with Shift and a letter held", p.there(), "");

        p = new Fingers(go);
        p.mouse(1);
        want(go, "the button of a real mouse", p.there(), left);
        p.behind();
        want(go, "behind another one with that button held", p.there(), "");
        p = new Fingers(go);
        p.finger(0, true);
        p.finger(1, true);
        p.behind();
        want(go, "behind another one with two fingers on it", p.there(), "");

        p = new Fingers(go);
        p.key(B, true);
        p.says("veil", "on", true);
        want(go, "a question comes up in a drag", p.there(), "");
        p.again();
        p.key(B, true);
        want(go, "answered: the first press of B counts", p.there(), left);
        p.nothing();
        p.key(B, true);
        p.place("game");
        want(go, "a game begins in a drag", p.there(), "");
        p.nothing();
        want(go, "and B let go of", p.there(), "");
        p.key(B, true);
        p.says("set", "swapab", true);
        p.key(B, false);
        want(go, "A and B change places in the settings while one is held", p.there(), "");

        p = new Fingers(go);
        p.key(START, true);
        p.key(B, true);
        Thread.sleep(Mouse.HOLD + 100);
        want(go, "START and B held together: no change", p.there() + ", " + p.as(), left + ", mouse");
        p.nothing();
        want(go, "and let go of", p.there(), "");
        p.key(START, true);
        Thread.sleep(Mouse.HOLD + 200);
        p.key(B, true);
        want(go, "START held until it changes, then B", p.there() + ", " + p.as(), b + ", pad");
        p.nothing();
        want(go, "and let go of", p.there(), "");
        p.key(START, true);
        Thread.sleep(Mouse.HOLD - 150);
        p.key(A, true);
        Thread.sleep(250);
        want(go, "START, and A just before it changes: both", p.there() + ", " + p.as(), as + ", pad");
        p.key(A, false);
        want(go, "A let go of", p.there(), s);
        p.key(START, false);
        want(go, "and START", p.there(), "");
        p.key(START, true);
        p.key(START, false);
        p.behind();
        Thread.sleep(2 * Mouse.TAP);
        want(go, "START tapped, and the app goes behind another one in that moment", p.there(), "");
        p.again();
        p.key(START, true);
        p.key(START, false);
        p.tears();
        p.comes("game");
        Thread.sleep(2 * Mouse.TAP);
        want(go, "START tapped, and the line tears in that moment", p.there(), "");
        if (go) words();
    }

    /** The Go may say at any time what it takes, for instance when a game begins there. That comes on another thread than the fingers. */
    static void words() throws Exception {
        Fingers p = new Fingers(true);
        java.util.concurrent.atomic.AtomicBoolean enough = new java.util.concurrent.atomic.AtomicBoolean();
        Thread says = new Thread(() -> {
            try {
                while (!enough.get()) p.place("desktop");
            } catch (Exception e) {
                System.out.println(e);
            }
        });
        says.start();
        int lost = 0;
        for (int i = 0; i < 4000; i++) {
            boolean down = i % 2 == 0;
            try {
                p.letter(30, down);
            } catch (RuntimeException e) {                              // on Android that would be the end of the app
                lost++;
            }
            if (!p.there().equals(down ? "key 30" : "")) lost++;
        }
        enough.set(true);
        says.join();
        want(true, "a letter pressed and let go of 2000 times while the Go keeps saying what it takes: so often something got lost", String.valueOf(lost), "0");
        p.close();
    }

    /** Anything in any order, then nothing is held here: nothing may be pressed there, and the next press has to count. */
    static String run(boolean go, boolean all, long seed, List<String> did) throws Exception {
        try (Fingers p = new Fingers(go)) {
            return run(p, all, new Random(seed), did);
        }
    }

    private static String run(Fingers p, boolean all, Random r, List<String> did) throws Exception {
        for (int i = 3 + r.nextInt(12); i > 0; i--) {
            int c = CODES[r.nextInt(CODES.length)], k = r.nextInt(3), which = r.nextInt(all ? 14 : 11);
            String where = r.nextBoolean() ? "game" : "desktop";
            boolean yes = r.nextBoolean(), held = p.buttons.contains(c);
            if (which < 3) {
                did.add((held ? "lets go of " : "presses ") + c);
                p.key(c, !held);
            } else if (which == 3) {
                did.add("RT " + k);
                p.axes(p.lt, k / 2f, p.rx);
            } else if (which == 4) {
                did.add("LT " + k);
                p.axes(k / 2f, p.rt, p.rx);
            } else if (which == 5) {
                did.add("right stick " + k);
                p.axes(p.lt, p.rt, k / 2f);
            } else if (which == 6) {
                did.add(yes ? "mouse" : "controller");
                p.sight.set(Text.object("hand", yes ? "mouse" : "pad"));
            } else if (which == 7) {
                did.add(p.focus ? "behind another one" : "in front");
                if (p.focus) p.behind();
                else p.focus = true;
                if (!p.focus && !p.there().isEmpty()) return "behind another one, still pressed: " + p.there();
            } else if (which == 8) {
                did.add("over there: " + where);
                p.place(where);
            } else if (which == 9) {
                did.add("the line tears" + (yes ? held ? ", lets go of " + c : ", presses " + c : "") + ", and is back: " + where);
                p.tears();
                if (yes) p.key(c, !held);
                p.comes(where);
            } else if (which == 10) {
                did.add(shell.veiled ? "answered" : "a question");
                p.says("veil", "on", !shell.veiled);
                if (shell.veiled && !p.there().isEmpty()) return "a question comes up, still pressed: " + p.there();
            } else if (which == 11) {
                int l = new int[] {30, 42, 57}[k];
                boolean on = p.letters.contains(l);
                did.add((on ? "lets go of letter " : "letter ") + l);
                p.letter(l, !on);
            } else if (which == 12) {
                did.add("a real mouse's buttons: " + (k = r.nextInt(4)));
                p.mouse(k);
            } else {
                boolean on = p.fingers.contains(k);
                did.add((on ? "lifts finger " : "finger ") + k);
                p.finger(k, !on);
            }
        }
        did.add("everything let go of");
        p.again();
        if (!p.there().isEmpty()) return "stays pressed: " + p.there();
        int c = r.nextBoolean() ? A : B;
        did.add("presses " + c);
        p.key(c, true);
        if (p.there().isEmpty()) return "that press does nothing";
        p.key(c, false);
        return p.there().isEmpty() ? "" : "that one stays pressed: " + p.there();
    }

    public static void main(String[] args) throws Exception {
        // args: a folder for this test, the seed, how many runs of each kind, and only this one of them or -1
        File at = new File(args[0]);
        long seed = Long.parseLong(args[1]);
        int runs = Integer.parseInt(args[2]), only = Integer.parseInt(args[3]), bad = 0, all = 0;
        Line.alone = true;
        fake = new Fake(new File(at, "app"), at, at);
        shell = fake.shell = new Shell(fake, fake, fake);
        home = field(shell.sight, "home").get(shell.sight);
        if (only < 0) for (boolean go : new boolean[] {false, true}) cases(go);
        Map<String, Integer> how = new TreeMap<>();
        for (int n = 0; n < 4 * runs; n++) {            // the PC and the Go, each with the controller alone and with everything
            if (only >= 0 && n != only) continue;
            boolean go = n / runs > 1, with = n / runs % 2 == 1;
            List<String> did = new ArrayList<>();
            String r = run(go, with, seed * 1000003 + n, did);
            all++;
            if (only >= 0) System.out.println("Run " + n + " (" + (go ? "Go" : "PC") + "): " + String.join(", ", did));
            if (r.isEmpty()) continue;
            bad++;
            if (how.merge(r.replaceAll(":.*", ""), 1, Integer::sum) == 1) System.out.println("WRONG run " + n + " (" + (go ? "Go" : "PC") + "): " + r + "\n      " + String.join(", ", did));
        }
        System.out.println("What is held and let go of: " + tried + " cases, " + wrong + " wrong. In any order: " + all + " runs with the seed " + seed + ", " + bad + " wrong" + (bad == 0 ? "." : ": " + how));
        System.exit(wrong + bad == 0 ? 0 : 1);
    }
}
"""


def engine(app):
    """The engine as the app calls it, taken from the app itself. Only what presses something does anything."""
    with open(f"{app}/java/org/resurgam/legion/Engine.java", encoding="utf-8") as f: t = f.read()
    eye = t[t.index("interface Eye {"):]; eye = eye[:eye.index("\n    }") + 6]
    does = {"pad": "far.pad(buttons, lx, ly, rx, ry, lt, rt);", "touch": "far.finger(what == DOWN ? 0 : what == MOVE ? 1 : what == UP ? 2 : 3, finger);", "clicks": "far.click(button == 1 ? 0 : button == 3 ? 1 : 2, down);", "types": "far.key(code, down);"}
    calls = [f"    static {kind} {name}({takes}) {{ {does.pop(name, '')} {dict(void='', String='return new String();').get(kind, 'return 0;')} }}" for kind, name, takes in re.findall(r"static native (\w+) (\w+)\(([^)]*)\);", t)]
    assert not does, f"the engine has no {', '.join(does)} any more"
    return SOURCES["org/resurgam/legion/Engine"].replace("@EYE@", eye).replace("@CALLS@", "\n".join(calls))


def main(app, jars, seed="29", runs="150", run="-1"):
    app, here, work = os.path.abspath(app), os.path.dirname(os.path.abspath(__file__)), tempfile.mkdtemp(prefix="legion-fingers-")
    try:
        for name, text in {**SOURCES, "org/resurgam/legion/Engine": engine(app)}.items():
            os.makedirs(os.path.dirname(f"{work}/src/{name}"), exist_ok=True)
            with open(f"{work}/src/{name}.java", "w", encoding="utf-8") as f: f.write(text)
        files = [f"{here}/java/Fake.java", *glob.glob(f"{work}/src/**/*.java", recursive=True)]; own = set(map(os.path.basename, files))
        for p in sorted(glob.glob(f"{app}/java/org/resurgam/legion/*.java")):          # Hand, and everything that needs no Android
            with open(p, encoding="utf-8") as f: plain = not re.search(r"\bandroidx?\.|\bR\.", re.sub(r"/\*.*?\*/|//[^\n]*", "", f.read(), flags=re.S))
            if (plain or os.path.basename(p) == "Hand.java") and os.path.basename(p) not in own: files.append(p)
        with open(f"{work}/files", "w", encoding="utf-8") as f: f.writelines('"' + p.replace("\\", "/") + '"\n' for p in files)
        said = subprocess.run(["javac", "-encoding", "UTF-8", "-nowarn", "-Xlint:none", "-proc:none", "-cp", jars, "-d", f"{work}/classes", f"@{work}/files"], capture_output=True, text=True)
        if said.returncode: print(said.stderr[-6000:]); return 1
        return subprocess.run(["java", "-Xmx256m", "-Dfile.encoding=UTF-8", "-cp", f"{work}/classes{os.pathsep}{jars}", "org.resurgam.legion.Fingers", f"{work}/app", seed, runs, run], timeout=3600).returncode
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
