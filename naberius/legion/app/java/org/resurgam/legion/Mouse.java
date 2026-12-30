package org.resurgam.legion;

import java.util.Arrays;
import java.util.concurrent.Executor;
import java.util.function.LongSupplier;

/**
 * What this device's controller is over there while another device's screen is seen: itself, or a mouse and a few keys. As a mouse the right stick moves the pointer,
 * B or R2 is the left button and X or L2 the right one, the left stick is the wheel, the D-pad the arrows, A is Enter, SELECT Escape, Y brings the keyboard, and with
 * L1 or R1 held the pointer is slow and exact. START held for a moment changes from one to the other. A stick only says something when it changes, so one that
 * is held needs a clock, and that runs only as long as there is something to do. Knows neither Android nor the network.
 */
final class Mouse {
    /** Whoever sends it. Called while this one is locked, but for other(). */
    interface Does {
        /** Whether there is somebody over there. If not, everything stops. */
        boolean there();

        void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt);

        /** Always by so much and never to a place: a game that holds the pointer takes nothing else. */
        void moves(int x, int y);

        void rolls(int x, int y);

        void clicks(int button, boolean down);

        void keys(int code, boolean down);

        /** Y: the keyboard, or away with it. */
        void types();

        /** START was held: the other one, please. */
        void other();
    }

    /** So long START has to be held, and so long the game sees it when it was only tapped. ms */
    static final int HOLD = 600, TAP = 70;
    private static final int A = 1, B = 1 << 1, X = 1 << 2, Y = 1 << 3, SLOW = 1 << 4 | 1 << 5, SELECT = 1 << 6, START = 1 << 7, UP = 1 << 11, DOWN = 1 << 12, LEFT = 1 << 13, RIGHT = 1 << 14, BUTTONS = 0x7fff;
    private static final int LT = 1 << 15, RT = 1 << 16, LS = 1 << 17, RS = 1 << 18;      // the triggers and sticks as if they were buttons: only for what is held
    private static final int[][] KEYS = {{A, 28}, {SELECT, 1}, {UP, 103}, {DOWN, 108}, {LEFT, 105}, {RIGHT, 106}};
    private static final int STEP = 8;                  // ms from one move to the next
    private static final double DEAD = .13, FULL = .97, LONGEST = .05, EXACT = .25;
    private static final int NOTCH = 120, NOTCHES = 14 * NOTCH;
    private final Executor by;
    private final Does does;
    private final LongSupplier clock;
    private int fast = 1300;

    private boolean both, mouse, runs, with;            // both: there is a choice. with: START was pressed together with something else, so it's what it always was
    private int down, old;                              // what is held down here. And what was held already at the change from one to the other: it counts again once it has been let go of here, too
    private int[] now = new int[7], sent = new int[7];  // buttons, lx, ly, rx, ry, lt, rt
    private int clicked, typed;                         // the mouse's buttons, and ours that are keys over there just now
    private long last, menu, tap;                       // ns. menu: since when START is held back. tap: until when it's given. 0: neither
    private double restX, restY, wheelX, wheelY;

    Mouse(Executor by, Does does) {
        this(by, does, System::nanoTime);
    }

    Mouse(Executor by, Does does, LongSupplier clock) {
        this.by = by;
        this.does = does;
        this.clock = clock;
    }

    /** How fast for a stick that is so far out of its middle, from 0 to 1. Near it slow and exact, half way out about a sixth, and all of it only at the edge. */
    static double speed(double out) {
        double t = (out - DEAD) / (FULL - DEAD);
        return t <= 0 ? 0 : t >= 1 ? 1 : .04 * t + .96 * Math.pow(t, 2.6);
    }

    synchronized boolean is() {
        return mouse;
    }

    synchronized boolean runs() {
        return runs;
    }

    /** A new screen: nothing is held, nobody has to be told, and it begins as a controller. */
    synchronized void fresh() {
        mouse = false;
        old = down = 0;
        blank();
        Arrays.fill(sent, 0);
        clicked = typed = 0;
    }

    /** So many points a second with the stick at its edge. */
    synchronized void fast(int points) {
        fast = points;
    }

    /** Whether it can be both over there. If not, START is an ordinary button. */
    synchronized void both(boolean yes) {
        both = yes;
    }

    /** From now on a mouse, or a controller. First everything is let go of. What is held in this moment counts only when it's pressed anew, on either side. */
    synchronized void turn(boolean mouse) {
        if (mouse == this.mouse) return;
        rest();
        old = down;
        this.mouse = mouse;
    }

    /** Nothing stays pressed over there, and nothing is remembered: whoever feeds this one may never hear that a finger has gone. What comes next counts, whatever it is. */
    synchronized void loose() {
        rest();
        old = down = 0;
    }

    private void blank() {
        Arrays.fill(now, 0);
        menu = tap = 0;
        with = false;
        restX = restY = wheelX = wheelY = 0;
    }

    private void rest() {
        blank();
        gives();
    }

    /** The whole controller as it is here now. The numbers of the buttons are those of the line; up and left are negative. */
    synchronized void feed(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
        boolean l = lt >= ((down & LT) != 0 ? 80 : 120), r = rt >= ((down & RT) != 0 ? 80 : 120);         // a finger that trembles there doesn't click twice
        down = buttons & BUTTONS | (l ? LT : 0) | (r ? RT : 0) | (Math.hypot(lx, ly) > 9000 ? LS : 0) | (Math.hypot(rx, ry) > 9000 ? RS : 0);
        // what was held at the change has to be let go of all the way: a trigger that is half way out would still be one for a game
        old &= down | (lt > 20 ? LT : 0) | (rt > 20 ? RT : 0);
        boolean ls = (old & LS) == 0, rs = (old & RS) == 0;
        now = new int[] {buttons & BUTTONS & ~old, ls ? lx : 0, ls ? ly : 0, rs ? rx : 0, rs ? ry : 0, (old & LT) != 0 ? 0 : lt, (old & RT) != 0 ? 0 : rt};
        menu();
        gives();
        if (!runs && busy()) {
            runs = true;
            last = clock.getAsLong();
            by.execute(this::run);
        }
    }

    /** START is held back until it's known what is meant. Tapped, the game gets it when it's let go of; together with something else, at once. */
    private void menu() {
        if ((now[0] & START) == 0) {
            if (menu != 0 && !mouse) tap = Math.max(1, clock.getAsLong() + TAP * 1000000L);
            menu = 0;
            with = false;
        } else if (!with) {
            if (!both || (now[0] & ~START) != 0 || (down & ~old & (LT | RT)) != 0) {
                with = true;
                menu = 0;
            } else if (menu == 0) menu = Math.max(1, clock.getAsLong());
        }
    }

    /** What is held now goes over, as far as it's new. */
    private void gives() {
        int b = now[0], keys = mouse ? b : 0;
        for (int i = 0; i < 2; i++) {
            boolean on = mouse && ((b & (i == 0 ? B : X)) != 0 || (down & ~old & (i == 0 ? RT : LT)) != 0 && now[i == 0 ? 6 : 5] > 0);
            if (on == ((clicked >> i & 1) != 0)) continue;
            clicked ^= 1 << i;
            does.clicks(i, on);
        }
        for (int[] k : KEYS) if (((keys ^ typed) & k[0]) != 0) does.keys(k[1], (keys & k[0]) != 0);
        if ((keys & ~typed & Y) != 0) does.types();
        typed = keys;
        int[] pad = mouse ? new int[7] : now.clone();
        if (!mouse && !with) pad[0] = pad[0] & ~START | (tap != 0 ? START : 0);
        if (Arrays.equals(pad, sent)) return;
        sent = pad;
        does.pad(pad[0], pad[1], pad[2], pad[3], pad[4], pad[5], pad[6]);
    }

    private boolean away(int x, int y, double from) {
        return Math.hypot(now[x], now[y]) / 32767 > from;
    }

    private boolean busy() {
        return menu != 0 || tap != 0 || mouse && (away(3, 4, DEAD) || away(1, 2, 2 * DEAD));
    }

    private void run() {
        boolean goes = true;
        while (goes) {
            try {
                Thread.sleep(STEP);
            } catch (InterruptedException e) {
                // then it's only a shorter one
            }
            boolean other;
            synchronized (this) {
                long t = clock.getAsLong();
                other = menu != 0 && t - menu >= HOLD * 1000000L;
                goes = step(t);
            }
            if (other) does.other();
        }
    }

    /** One step of the clock: as far as the time that has passed, however long that was. False: nothing is held any more, and it stops. */
    synchronized boolean step(long t) {
        double passed = Math.min(LONGEST, Math.max(0, t - last) / 1e9);
        last = t;
        if (!does.there()) blank();                     // and nobody is told: whoever was there has let go of everything by itself
        if (menu != 0 && t - menu >= HOLD * 1000000L) {
            menu = 0;                                   // said once, and it never was a START
            old |= START;
            now[0] &= ~START;
        }
        if (tap != 0 && t >= tap) {
            tap = 0;
            gives();
        }
        if (mouse) {
            double out = Math.hypot(now[3], now[4]), way = speed(out / 32767) * fast * passed * ((now[0] & SLOW) != 0 ? EXACT : 1);
            if (way > 0) {
                int x = (int) (restX += now[3] / out * way), y = (int) (restY += now[4] / out * way);
                restX -= x;                             // what is less than a point isn't lost
                restY -= y;
                if (x != 0 || y != 0) does.moves(x, y);
            }
            boolean flat = Math.abs(now[1]) > Math.abs(now[2]);       // one way at a time: nobody holds a stick quite straight
            double t1 = (Math.abs(now[flat ? 1 : 2]) / 32767. - 2 * DEAD) / (FULL - 2 * DEAD);
            if (t1 > 0) {
                double much = Math.min(1, t1) * Math.min(1, t1) * NOTCHES * passed;
                if (wheelX == 0 && wheelY == 0) much += NOTCH / 2.;         // the first notch comes soon
                if (flat) wheelX += now[1] > 0 ? much : -much;
                else wheelY += now[2] > 0 ? -much : much;           // the wheel counts up as positive
                int x = (int) (wheelX / NOTCH) * NOTCH, y = (int) (wheelY / NOTCH) * NOTCH;           // whole ones: many a game takes each word of the wheel for one, however small it is
                wheelX -= x;
                wheelY -= y;
                if (x != 0 || y != 0) does.rolls(x, y);
            } else wheelX = wheelY = 0;
        }
        return runs = busy();
    }
}
