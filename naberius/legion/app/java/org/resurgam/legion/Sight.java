package org.resurgam.legion;

import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.BitSet;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Looks at the screen of another device, and gives it what is pressed here. The PC's comes with Moonlight's engine out of Apollo, the Go's over our own
 * line (Ray). One look at a time. Nothing here knows Android: pictures and sound go to a Lens.
 */
final class Sight {
    interface Home {
        /** Something changed: for the pages. */
        void sight(JSONObject state);

        /** Once a second: {hz, ms, mbit, want, still}. want: pictures a second that were asked for. still: nothing moves over there, so few pictures aren't a fault. */
        void numbers(JSONObject n);

        Lens lens();

        /** Whether it's known already that the PC doesn't answer. */
        boolean silent();

        /** Calls the sleeping PC: {ok, words}. Not ok: it can't be woken from here, and why. */
        JSONObject wake();

        Apollo.Own own() throws GeneralSecurityException;

        String kept(String name);

        void keep(String name, String value);

        void log(String words);

        /** Something to be felt in the hand: Phone.feel. */
        void feel(String what);

        /** The controller asks for the keyboard, or wants it away again. */
        void types();
    }

    /** How long a broken line is tried again. */
    private static final int AGAIN = 10000, QUICK = 5000;
    /** So long a PC may take to wake up, and what's on it may take after that. */
    static int WAKE = 100000, STIR = 30000;
    /** The Go changes between Game Mode and the desktop: how long it may take until it is seen again, and how long until it says something to the press. */
    static int CHANGING = 45000, ANSWERS = 10000;
    /** So long a question has to stand there before A counts as an answer. Whoever plays just then has pressed it for the game. */
    private static final int READ = 600;
    private static final int GOODBYE = 3000;
    /** So long the PC may take for a first picture of another monitor, then until the pointer is there, and so long a short sentence about that stays. */
    private static final int TURN = 2500, SEEN = 1000, SAY = 6000;
    /** So long after the opening Apollo may still be setting the PC's monitors. */
    private static final int EARLY = 8000;
    /** So often the PC is asked whether a game fills its screen, in s, and so long it has to say no before that counts: a game that loads or changes its size leaves the screen for a moment. */
    private static final int ASKS = 2, OVER = 3000;
    /** How fast the stick moves the pointer at its edge, in points a second. The Go's desktop makes quick ones quicker by itself, Game Mode and the PC don't. */
    private static final int FAST = 1300, GO = 850;
    private static final int DESKTOP = 1, GAME = 2;
    private static final String ALLOW = " On the PC, on Apollo's page, pick Thor under the devices and allow it everything.", LOOK = "You can look, but not touch yet." + ALLOW;
    private static final String NO_KEYS = "Your PC takes no keys from this Thor yet, so the monitor can't be changed from here." + ALLOW,
            STAYS = "Your PC stays on this monitor. Perhaps the other one is switched off.", ONE = "Your PC has only one monitor.", DEAF = "Legion on your PC doesn't answer just now, so the monitor stays. Try again in a moment.",
            BLIND = "I've asked your PC for its other monitor. If you still see the same one, Legion on the PC needs its update first.";
    private static final String LESS = ", so it begins with \"fastest\". You can choose another one below.";
    private static final SecureRandom CHANCE = new SecureRandom();
    private final Line line;
    private final ExecutorService hands;
    private final Home home;
    private final Semaphore one = new Semaphore(1);     // the engine can only do one at a time, and the old one has to be gone first
    private volatile Look now;
    private volatile boolean free;                      // on such a line the owner has chosen themselves: that holds until they're home again
    private volatile JSONObject told = Text.object("state", "none");

    Sight(Line line, ExecutorService hands, Home home) {
        this.line = line;
        this.hands = hands;
        this.home = home;
        mouse = new Mouse(hands, new Mouse.Does() {
            @Override public boolean there() {
                return on();
            }

            @Override public void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
                Look l = now;
                if (l != null && l.on) l.pad(buttons, lx, ly, rx, ry, lt, rt);
            }

            @Override public void moves(int x, int y) {
                roll(0, x, y);
            }

            @Override public void rolls(int x, int y) {
                roll(1, x, y);
            }

            @Override public void clicks(int button, boolean down) {
                click(button, down);
            }

            @Override public void keys(int code, boolean down) {
                key(code, down);
            }

            @Override public void types() {
                home.types();
            }

            @Override public void other() {
                hand(!mouse.is());
            }
        });
    }

    // ---------------------------------------------------------------- from the pages

    JSONObject state() {
        return told;
    }

    void see(String head) {
        Lens lens = home.lens();                        // outside the lock: the main thread makes it, and may be waiting for that lock
        final Look l;
        synchronized (this) {
            if (now != null) now.leave();
            l = now = new Look(head, lens);
        }
        l.tell("calling", "", "Calling your " + name(head) + ".");
        hands.execute(() -> {
            one.acquireUninterruptibly();
            try {
                l.run();
            } finally {
                one.release();
            }
        });
    }

    static String name(String head) {
        return head.equals("box") ? "PC" : head.equals("go") ? "Go" : "Thor";
    }

    /** They have seen enough. */
    synchronized void end() {
        if (now != null) now.leave();
        if (told.optString("state").equals("none")) return;
        told = Text.object("state", "none");
        home.sight(told);
    }

    /** Whether hands and buttons belong to the other screen now. */
    boolean on() {
        Look l = now;
        return l != null && l.on;
    }

    String quality() {
        String q = home.kept("sharp");
        return q.matches("sharp|quick") ? q : "even";
    }

    /** {quality: "sharp" "even" "quick", sound: true, loud: false, hand: "mouse" "pad", monitor: true, to: "game" "desktop" "", sure: true}. monitor isn't a switch: it goes on to the PC's next one.
     * Nor is to: the Go changes to its other world, or asks something first. Then the same with sure is Switch, and "" is Stay. */
    void set(JSONObject w) {
        Look l = now;
        boolean open = l != null && !l.ended.get();
        String q = w.optString("quality");
        if (q.matches("sharp|even|quick") && !q.equals(open ? l.quality() : quality())) {
            home.keep("sharp", q.equals("even") ? "" : q);
            if (open) l.chosen();
        }
        if (w.has("sound")) {
            home.keep("mute", w.optBoolean("sound") ? "" : "1");
            if (open) l.wish(Text.object("sound", w.optBoolean("sound")));
        }
        if (w.has("loud")) home.keep("loud", w.optBoolean("loud") ? "1" : "");
        if (w.optString("hand").matches("mouse|pad")) hand(w.optString("hand").equals("mouse"));
        if (w.optBoolean("monitor") && open) l.monitor();
        if (w.has("to") && open) l.change(w.optString("to"), w.optBoolean("sure"));
        if (l != null) l.again();
    }

    // ---------------------------------------------------------------- what is pressed here

    private int buttons, lx, ly, rx, ry, lt, rt, clicked;     // clicked: the mouse's buttons that are down over there, whoever has pressed them
    private final BitSet held = new BitSet();           // and the keys
    private final Mouse mouse;                          // what the controller is over there: itself, or a mouse
    private volatile int letGo;                         // how often everything was let go of

    /** Whoever keeps in mind what is held here: another number than before means that nothing of it counts any more. */
    int letGo() {
        return letGo;
    }

    /** What the PC lets itself be steered with, by the rights Apollo has given this device: it drops the rest without a word. -1: it doesn't say, then everything. */
    static JSONArray steers(int rights) {
        JSONArray all = new JSONArray();
        Object[][] each = {{"pad", Apollo.PAD}, {"touch", Apollo.TOUCH}, {"mouse", Apollo.MOUSE}, {"keys", Apollo.KEYS}, {"text", Apollo.KEYS}};
        for (Object[] e : each) if (rights < 0 || (rights & (int) e[1]) != 0) all.put(e[0]);
        return all;
    }

    /** What is said about it. "": nothing is missed. A finger can be a mouse as well, and nobody here has a pen. */
    static String lacks(int rights) {
        if (rights < 0) return "";
        if ((rights & Apollo.HANDS) == 0) return LOOK;
        List<String> no = new ArrayList<>();
        if ((rights & Apollo.PAD) == 0) no.add("the controller");
        if ((rights & Apollo.MOUSE) == 0) no.add("the mouse");
        if ((rights & Apollo.KEYS) == 0) no.add("keys");
        if (no.isEmpty()) return "";
        if (no.size() > 1) return "Your PC doesn't take " + String.join(" and ", no) + " from this Thor yet." + ALLOW;
        return no.get(0).equals("keys") ? "Keys don't reach your PC yet: no typing, no arrows." + ALLOW : "T" + no.get(0).substring(1) + " doesn't reach your PC yet." + ALLOW;
    }

    /** The owner wants the controller to be a mouse over there, or a controller again. */
    private void hand(boolean asMouse) {
        Look l = now;
        if (l == null || !l.on) return;
        l.own = asMouse;
        hand(l);
        l.again();
    }

    /**
     * What the controller should be over there, looked at anew: what the owner has pressed. Else a mouse on a desktop, and a controller in a game or as long as nobody
     * knows. If that is what the owner has pressed anyway, it goes by itself again from there on: so the next game has its controller.
     */
    private synchronized void hand(Look l) {
        if (l != now) return;
        boolean m = l.may("mouse"), p = l.may("pad"), self = l.place == DESKTOP, was = mouse.is();
        Boolean own = l.own;
        if (own != null && own == self && l.settled()) l.own = own = null;     // not in the first moments: the Go says only a little later that a game runs on its desktop
        boolean want = m && (!p || (own != null ? own : self));
        mouse.both(m && p);
        mouse.fast(l.see.equals("go") && !l.where.equals("game") ? GO : FAST);
        l.choice = m && p;
        mouse.turn(want);
        l.points = want;
        if (want != was && l.on && l.settled()) home.feel(want ? "tap" : "thud");
    }

    /** Everything at once, each time something changes. The numbers of the buttons are those of the line; up and left are negative. */
    synchronized void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
        Look l = now;
        if (l == null || !l.on) return;
        if (buttons == this.buttons && lx == this.lx && ly == this.ly && rx == this.rx && ry == this.ry && lt == this.lt && rt == this.rt) return;
        if (l.asks()) {                                 // B is Stay, and A is Switch as soon as one can have read what it asks
            int fresh = buttons & ~this.buttons;
            this.buttons = buttons;
            if ((fresh & 2) != 0 || (fresh & 1) != 0 && l.read()) {
                l.answer((fresh & 2) == 0);
                loose();                                // so the press ends here, too
                home.feel("tap");
                l.again();
            }
            return;
        }
        this.buttons = buttons;
        this.lx = lx;
        this.ly = ly;
        this.rx = rx;
        this.ry = ry;
        this.lt = lt;
        this.rt = rt;
        l.touched = true;
        mouse.feed(buttons, lx, ly, rx, ry, lt, rt);
    }

    /** x and y: 0 to 65535 over the picture. what: as in the line (0 finger down, 1 moves, 2 up, 3 all up, 8 mouse, 9 to 14 its buttons). */
    void point(int what, int finger, int x, int y) {
        Look l = now;
        if (l != null && l.on && (what == 2 || what == 3 || what > 9 && what % 2 == 0 || !l.asks())) {
            l.touched = true;
            l.point(what, finger, Math.max(0, Math.min(65535, x)), Math.max(0, Math.min(65535, y)));
        }
    }

    /** what 0: the pointer moves by so much. 1: the wheel, in 1/120. */
    void roll(int what, int x, int y) {
        Look l = now;
        if (l != null && l.on && !l.asks() && (x != 0 || y != 0)) {
            l.touched = true;
            l.roll(what, Math.max(-32000, Math.min(32000, x)), Math.max(-32000, Math.min(32000, y)));
        }
    }

    /** A button of the mouse, wherever its pointer is now. button: 0 left, 1 right, 2 middle. */
    void click(int button, boolean down) {
        Look l = now;
        if (l != null && l.on && !(down && l.asks())) {
            l.touched = true;
            l.click(button, down);
        }
    }

    void key(int code, boolean down) {
        Look l = now;
        if (l != null && l.on && !(down && l.asks())) {
            l.touched = true;
            l.key(code, down);
        }
    }

    void text(String words) {
        Look l = now;
        if (l != null && l.on && !l.asks()) {
            l.touched = true;
            l.text(words);
        }
    }

    /** Nothing stays pressed over there. */
    synchronized void loose() {
        letGo++;
        mouse.loose();
        buttons = lx = ly = rx = ry = lt = rt = 0;
        point(3, 0, 0, 0);
        for (int code = held.nextSetBit(0); code >= 0; code = held.nextSetBit(code + 1)) if (Codes.with(code) == 0) key(code, false);
        for (int code = held.nextSetBit(0); code >= 0; code = held.nextSetBit(code + 1)) key(code, false);         // Shift and its like last: nothing was meant without them
        for (int b = 0; b < 3; b++) if ((clicked >> b & 1) != 0) click(b, false);
        held.clear();
        clicked = 0;
    }

    /** Whether anything is held here just now, a stick as well. */
    private synchronized boolean holds() {
        return buttons != 0 || clicked != 0 || !held.isEmpty() || Math.max(lt, rt) > 20 || Math.max(Math.max(Math.abs(lx), Math.abs(ly)), Math.max(Math.abs(rx), Math.abs(ry))) > 4000;
    }

    /** Shift, Ctrl, Alt and Windows, as far as they're held. */
    private int with() {
        int all = 0;
        for (int code = held.nextSetBit(0); code >= 0; code = held.nextSetBit(code + 1)) all |= Codes.with(code);
        return all;
    }

    /** "Save data on a hotspot", in the settings. Off: nobody looks what kind of line it is, neither when this device looks nor when it is looked at (Shown). */
    boolean sparing() {
        return !home.kept("sparing").equals("off");
    }

    /** It holds from the next look on. In an open one only the words about it go. */
    void sparing(boolean on) {
        home.keep("sparing", on ? "" : "off");
        free = false;
        Look l = now;
        if (l != null) l.again();
    }

    // ---------------------------------------------------------------- one look

    /** The Go is under way to its other world: the sentence for it, and since when. */
    private static final class Change {
        final String words;
        final long since = System.nanoTime() / 1000000;

        Change(String words) {
            this.words = words;
        }
    }

    private final class Look implements Engine.Eye, Ray.Ear {
        final String see;
        final Halt halt = new Halt();
        private Halt round = new Halt();                // this try
        private final Lens lens;
        private final AtomicBoolean ended = new AtomicBoolean();
        volatile boolean on;
        private String id = "", state = "calling", why = "", words = "", note = "", digits = "", engine = "", codec = "", where = "";
        private int w, h, fps, ms = -1, number = -1;
        private long since = System.nanoTime();
        private volatile Tally tally = new Tally("", false);
        private volatile String thin;                   // Road's word for this line: why a look should begin with less. "": nothing special. Nothing: not known yet
        private volatile Road road;
        private volatile boolean picked;                // the owner has chosen a quality themselves: then that counts, whatever the line is like
        private boolean gone;                           // the owner has left it: no page hears of it any more
        private boolean poor, sound, broke, fingers, fresh, needs, came, renew;
        private Apollo ours;                            // we have begun the desktop there, so we end it
        private final Halt bye = new Halt();
        private volatile long began;                    // when the picture came
        private long awake;                             // when the PC was awake after it was called
        private boolean called;
        private volatile int anew;                              // how often the PC was asked once more since the line broke
        private volatile JSONArray steer = new JSONArray();     // what may be pressed over there. Is replaced as a whole and never changed: whoever presses looks at it at any time
        volatile int place;                             // where one is over there: DESKTOP, GAME, or 0 as long as nobody knows
        private boolean plays;                          // a game surely runs over there. Whoever isn't sure says no
        volatile Boolean own;                           // what the owner has pressed: a mouse, or a controller. Nothing: it goes by the place
        volatile boolean points, choice;                // what the controller is over there now, and whether it could be the other one
        private boolean modes;                          // the Go can change between Game Mode and the desktop
        private volatile String asks = "";              // what the Go wants to be sure of before that. Until it's answered nothing that is pressed here goes over there
        private volatile long askedAt;
        private long pressed;                           // when that was wanted, as long as the Go hasn't answered. 0: nothing waits
        private volatile Change change;                 // the Go is just changing: its line breaks, and that's no fault
        private long calm;                              // since when the PC says that no game fills its screen any more
        private final AtomicBoolean asking = new AtomicBoolean();
        private final Object turning = new Object();    // one change of the monitor at a time
        private final AtomicInteger presses = new AtomicInteger();
        private final AtomicBoolean checks = new AtomicBoolean();
        private volatile Monitors known;                // what the PC said last about its monitors
        private volatile boolean pressing, asked, touched;      // a change is under way; a whole picture was asked for; somebody has touched something since it opened
        private int brought;                            // how often the monitor was brought back because Apollo had begun anew
        private int turn;                               // Apollo's key for the monitor that is seen, as far as we know: 0 is F1
        private volatile int[] frame;                   // how large that one is. Nothing: not proved, and then nobody guesses where the black beside it is
        private volatile int rights = -1;
        private int whole;                              // whole pictures from the PC so far
        private String said = "";                       // a sentence that stands in the note's place for a moment
        private long until;
        private int black;                              // fingers that went down beside the monitor. The mouse is number 31
        private volatile Ray ray;
        private long ear;
        private final short[] pcm = new short[5760 * 2];

        Look(String see, Lens lens) {
            this.see = see;
            this.lens = lens;
        }

        /** On such a line less is sent. */
        private boolean less() {
            String t = thin;
            return t != null && !t.isEmpty();
        }

        String quality() {
            return less() && !picked ? "quick" : Sight.this.quality();
        }

        /** "Fastest" is less on such a line than at home, whoever has chosen it. */
        private boolean least() {
            return less() && quality().equals("quick");
        }

        /** The owner has chosen a quality. On such a line it counts for the next looks, too; also when it isn't known yet that it is one. */
        void chosen() {
            synchronized (this) {
                picked = true;
                if (thin == null || less()) free = true;
            }
            sharper();
        }

        /** Once for each try: what kind of line it is. That can take a moment, and the rest goes on meanwhile. */
        private void weigh() {
            if (thin != null) return;
            if (sparing()) road = new Road(line, hands, round, home.kept("lan"), lens.costs());
            else thin = "";
        }

        /** Just before it has to be known. */
        private void settle() {
            Road r = road;
            if (thin != null || r == null) return;
            String why = r.why();
            synchronized (this) {
                if (!sparing()) why = "";               // switched off meanwhile
                if (thin != null || why == null) return;
                thin = why;
                if (why.isEmpty()) free = false;        // at home again
                else if (free) picked = true;
            }
        }

        // ------------------------------------------------------------ what the pages know

        synchronized void tell(String state, String why, String words) {
            if (now != this || this.state.equals("over")) return;
            this.state = state;
            this.why = why;
            this.words = words;
            again();
        }

        synchronized void again() {
            if (now != this || gone) return;
            JSONObject s = Text.object("see", see, "state", state, "why", why, "words", words, "note", change != null ? change.words : !said.isEmpty() ? said : note.isEmpty() && on && less() && !picked && sparing() ? thin + LESS : note, "digits", digits, "engine", engine, "codec", codec, "where", where, "w", w, "h", h, "fps", fps, "steer", steer, "hand", !choice ? "" : points ? "mouse" : "pad", "sound", sound && home.kept("mute").isEmpty(),
                    "quality", quality(), "loud", home.kept("loud").equals("1"), "poor", poor, "to", !modes || where.equals("top") ? "" : where.equals("game") ? "desktop" : "game", "asks", asks, "changes", change != null || pressed > 0, "plays", plays);
            told = s;
            home.sight(s);
        }

        /** Once a second, so that somebody who wants numbers has some. */
        synchronized void numbers() {
            double passed = (System.nanoTime() - since) / 1e9;
            since = System.nanoTime();
            if (now != this || !on || passed <= 0) return;
            if (engine.equals("moonlight")) ms = Engine.echo();
            long[] n = tally.second();
            home.numbers(Text.object("hz", Math.round(n[0] / passed), "ms", ms, "mbit", Math.round(n[1] * 8 / passed / 1e5) / 10.0, "want", fps, "still", n[2] == 1 && !poor));
        }

        void leave() {
            synchronized (this) {
                gone = true;
            }
            if (!ended.compareAndSet(false, true)) return;
            if (on) loose();
            on = false;
            synchronized (this) {
                state = "over";                         // nobody has to be told: they have pressed it themselves
            }
            halt.stop();
            stop();
        }

        /** Ends this try, and with it what waits for the network. */
        private synchronized void stop() {
            round.stop();
            if (engine.equals("moonlight") && Engine.THERE) Engine.halt();
            notifyAll();
        }

        // ------------------------------------------------------------ the way in

        void run() {
            long broken = 0;
            String quiet = "";
            hands.execute(this::clock);
            while (true) {
                synchronized (this) {
                    round = new Halt();
                    if (halt.on()) break;
                    if (!renew && !picked && change == null) thin = null;     // the line broke: it may be another one now
                    broke = needs = renew = came = false;
                    note = asks = "";
                    pressed = 0;
                }
                tally = new Tally(name(see) + " seen here", false);
                String why = "broken", words = "";
                boolean worth = false;                  // whether another try could help
                if (!called && !came && home.silent() && !wake(false)) break;
                try {
                    if (see.equals("box")) pc();
                    else own();
                    worth = true;
                } catch (No n) {
                    why = n.what.isEmpty() ? "refused" : n.what;
                    words = n.words;
                    worth = n.status == 503;
                } catch (Away a) {
                    why = "away";
                    words = Away.words(a.why);
                    worth = true;
                    if (a.why.equals("silent") && !called && broken == 0 && !halt.on()) {        // it sleeps, and nobody has to press again for that
                        if (!wake(true)) break;
                        continue;
                    }
                } catch (IOException e) {
                    worth = true;
                    if (e instanceof java.net.SocketTimeoutException && !came) {
                        why = "unreached";
                        words = "Your " + name(see) + " didn't call back.";
                    }
                } catch (GeneralSecurityException | RuntimeException e) {
                    home.log("sight: " + e.getClass().getSimpleName());
                }
                on = false;
                String last = tally.line() + " Ended: " + (halt.on() ? "left" : renew ? "another quality" : change != null ? "the Go changes" : why) + ".";
                if (came) home.log(last);               // the others only when nothing follows: a PC that has just woken up is asked again and again
                quiet = came ? "" : last;
                over();
                if (halt.on()) break;
                if (renew) {                            // another quality was wanted: at once, without a word
                    broken = 0;
                    continue;
                }
                long t = System.nanoTime() / 1000000;
                if (awake > 0 && broken == 0 && !came && worth && t - awake < STIR) {       // the PC is up, but not everything on it yet, and the Go has to find it first
                    tell("waking", "", "Your PC is awake. One moment, the screen isn't ready yet.");
                    halt.sleep(1500);
                    continue;
                }
                Change c = change;
                if (c != null) {                        // nothing is broken: over there the one world ends and the other begins
                    if (!worth || t - c.since > CHANGING) {
                        finish("away", worth || words.isEmpty() ? "Your Go didn't come back after the change. Look at it there, then try again." : words);
                        break;
                    }
                    broken = t;
                    anew = 0;
                    tell("again", why, c.words);
                    halt.sleep(700);
                    continue;
                }
                if (came && (broken == 0 || t - began > QUICK)) {           // it did run: the line broke
                    broken = t;
                    anew = 0;
                }
                if (broken == 0 || !worth || anew >= 3 || t - broken > AGAIN) {     // the other end is asked three times at most: over there a sign comes up each time
                    finish(why, words.isEmpty() ? "The line to your " + name(see) + " broke." : words);
                    break;
                }
                tell("again", why, "The line broke. Trying once more.");
                halt.sleep(700);
            }
            if (!quiet.isEmpty()) home.log(quiet);
            lens.close();
            if (ours != null) quit();
        }

        /** Calls the PC and waits until it answers. False: it doesn't, and everything is said. sure: it was asked just now. */
        private boolean wake(boolean sure) {
            JSONObject r = home.wake();
            if (!r.optBoolean("ok") && !sure) return true;      // it may have been switched on since, so it's asked first
            called = true;
            if (!r.optBoolean("ok")) {
                finish("asleep", r.optString("words"));
                return false;
            }
            tell("waking", "", "Your PC is asleep. I'm waking it, that can take a minute. Then " + (see.equals("box") ? "its screen" : "the screen of your " + name(see)) + " comes by itself.");
            long begun = System.nanoTime() / 1000000, last = begun;
            while (!halt.on()) {
                long t = System.nanoTime() / 1000000;
                if (t - begun > WAKE) {
                    finish("asleep", "Your PC didn't wake up. Maybe it's switched off, somebody has to sign in there first, or this isn't the Wi-Fi at home.");
                    return false;
                }
                if (t - last > 10000) {                 // the first call can get lost
                    last = t;
                    home.wake();
                }
                try {
                    line.ask("GET", "/look/echo?head=box", (JSONObject) null, 4, halt);
                    break;
                } catch (No n) {
                    break;                              // whatever it says: it's awake
                } catch (Away a) {
                    halt.sleep(1000);
                }
            }
            awake = System.nanoTime() / 1000000;
            return !halt.on();
        }

        /** It ends by itself, or from over there. */
        private void finish(String why, String words) {
            if (!ended.compareAndSet(false, true)) return;
            on = false;
            tell("over", why, words);
            halt.stop();
            stop();
        }

        /** This try is over: the PC hears it, and everything that was opened for it goes. */
        private void over() {
            String id = this.id;
            this.id = "";
            round.stop();
            synchronized (this) {
                notifyAll();                            // whoever waits for another monitor's picture
            }
            Ray r = ray;
            ray = null;
            if (r != null) {
                try {
                    if (halt.on()) r.say(Ray.BYE, new byte[0]);
                } catch (IOException e) {
                    // it is gone already
                }
                r.close();
            }
            synchronized (pcm) {
                if (ear != 0) Engine.deaf(ear);
                ear = 0;
            }
            if (id.isEmpty()) return;
            hands.execute(() -> {
                try {
                    line.ask("POST", "/sight/" + id, Text.object("state", "over"), 5, new Halt());
                } catch (Away | No e) {
                    // the PC takes it away by itself after a while
                }
            });
        }

        private JSONObject ask(String path, JSONObject body, double seconds) throws Away, No {
            return line.ask(body == null ? "GET" : "POST", path, body, seconds, round);
        }

        private JSONObject begin(int port) throws Away, No {
            String id = Text.number(32);
            JSONObject can = lens.can();
            weigh();
            JSONObject q = Text.object("id", id, "see", see, "can", can);
            tally.asked(can.optInt("w"), can.optInt("h"), can.optInt("fps"), 0);
            if (port > 0) Text.put(q, "port", port);
            JSONObject r = ask("/sight", q, 12);
            this.id = id;
            if (state.equals("again")) anew++;
            hands.execute(() -> follow(id, round));
            return r;
        }

        /** What the PC says about it meanwhile: somebody has to say yes, or it's over from there. */
        private void follow(String id, Halt halt) {
            int turn = 0;
            while (!halt.on()) {
                try {
                    JSONObject s = line.ask("GET", "/sight/" + id + "?after=" + turn, (JSONObject) null, 30, halt);
                    turn = s.optInt("turn");
                    if (halt.on()) return;
                    if (s.optString("state").equals("asking") && !on) tell("asking", "", s.optString("words"));
                    if (!s.optString("state").equals("over")) continue;
                    String why = s.optString("why");
                    if (why.equals("left")) return;
                    if (why.equals("broken") || why.equals("unreached") && (came || change != null)) stop();       // tried once more, if there is still time
                    else finish(why, s.optString("words"));
                    return;
                } catch (No n) {
                    if (n.status == 404) return;
                    halt.sleep(2000);
                } catch (Away a) {
                    halt.sleep(2000);                   // the picture comes straight from there: the PC may be gone for a moment
                }
            }
        }

        private void there() {
            tally.second();
            synchronized (Sight.this) {
                letGo++;
                buttons = lx = ly = rx = ry = lt = rt = clicked = 0;
                held.clear();
                mouse.fresh();
            }
            synchronized (this) {
                began = System.nanoTime() / 1000000;
            }
            hand(this);
            synchronized (this) {
                since = System.nanoTime();
                came = on = true;
                change = null;                          // it's there, wherever that is now
            }
            tell("on", "", "");
            touched = false;
            brought = 0;
            if (see.equals("box")) hands.execute(() -> {
                synchronized (turning) {
                    back();
                }
            });
        }

        /** Every second: an echo, the numbers, and now and then a word to the PC that we still look. While something is held, a sign of life four times as often: when it stays away, the Go lets go of it. */
        private void clock() {
            for (long beat = 1, n; !halt.on(); beat++) {
                halt.sleep(250);
                if (halt.on()) return;
                Ray r = ray;
                if (r != null && (beat % 4 == 0 || holds())) try {
                    r.say(Ray.PING, System.nanoTime());
                } catch (IOException e) {
                    r.close();
                }
                if (beat % 4 != 0) continue;
                n = beat / 4;
                numbers();
                if (on) hand(this);                     // what was still open in the first moments
                synchronized (this) {
                    if (!said.isEmpty() && System.nanoTime() - until > 0) {
                        said = "";
                        again();
                    }
                    long t = System.nanoTime() / 1000000;
                    if (on && (pressed > 0 && t - pressed > ANSWERS || change != null && t - change.since > CHANGING)) {
                        String words = change == null ? "Your Go didn't answer that. Press it once more." : "Nothing has changed on your Go. Try it there.";
                        pressed = 0;
                        change = null;
                        say(words);
                    }
                }
                if (n % ASKS == 0 && on && see.equals("box") && !id.isEmpty() && asking.compareAndSet(false, true)) hands.execute(() -> {
                    try {
                        ask(halt);
                    } catch (Away | No e) {
                        // it says itself when it's over
                    } finally {
                        asking.set(false);
                    }
                });
            }
        }

        // ------------------------------------------------------------ the PC, with Moonlight's engine

        private void pc() throws Away, No, IOException, GeneralSecurityException {
            if (!Engine.THERE) throw new No(500, "engine", "The part of the app that shows the PC doesn't start on this device.");
            JSONObject r = begin(0);
            synchronized (this) {
                engine = "moonlight";
            }
            byte[] known = Text.unhex(home.kept("apollo"));
            Apollo.Own own = home.own();
            Apollo a = new Apollo(line.host(), r.optInt("port", 47989), own, known.length == 0 ? null : known, round);
            Apollo.Info i;
            settle();                                   // before Apollo says what runs there: that must not be old when we begin
            try {
                i = a.info();
            } catch (Away e) {
                if (e.why.equals("silent")) throw new No(503, "engine", "Apollo doesn't answer on your PC. It's what shows the PC's screen.");
                throw e;
            }
            if (!i.paired) {
                digits(a);
                i = a.info();
            }
            int app = i.running;
            if (!i.busy) {
                Map<String, Integer> apps = a.apps();
                Integer n = apps.get(r.optString("app", "Desktop"));
                if (n == null && apps.isEmpty()) throw new No(503, "engine", "Apollo on your PC has nothing to show. Its page needs an entry \"Desktop\".");
                app = n == null ? apps.values().iterator().next() : n;
            }
            JSONObject can = lens.can();
            int w = can.optInt("w", 1920), h = can.optInt("h", 1080), fps = can.optInt("fps", 60), formats = 0;
            // balanced: at home all the screen can show, elsewhere half of it, and each picture gets more of the line. It's settled when a look begins: another network in the middle of it changes nothing
            if (least() || quality().equals("even") && Road.away(home.kept("lan"))) fps = Math.min(60, fps);
            JSONArray codecs = Text.list(can, "codecs");
            for (int k = 0; k < codecs.length(); k++) {
                String c = codecs.optString(k);
                if (c.equals("h264")) formats |= Engine.H264;
                if (c.equals("hevc") && (i.codecs & Engine.CAN_HEVC) != 0) formats |= Engine.HEVC;
                if (c.equals("av1") && (i.codecs & Engine.CAN_AV1) != 0) formats |= Engine.AV1;
            }
            byte[] key = new byte[16], iv = new byte[16];
            CHANCE.nextBytes(key);
            int number = CHANCE.nextInt(Integer.MAX_VALUE);
            ByteBuffer.wrap(iv).putInt(number);
            tell("opening", "", "The tear opens.");
            String url;
            try {
                url = a.start(i.busy, app, w, h, fps, key, number, home.kept("loud").equals("1"), Engine.wishes());
            } catch (No n) {
                throw n.status == 403 || n.words.toLowerCase(java.util.Locale.ROOT).contains("permission") ? new No(403, "rights", "Apollo knows this Thor, but doesn't let it do anything yet. On the PC, on Apollo's page, pick Thor under the devices and allow it everything.") : n;
            }
            if (!i.busy) ours = a.again(bye);
            tally.asked(w, h, fps, kbps(w, h, fps));
            number = -1;
            int wrong = Engine.begin(this, line.host(), i.version, i.gfe.isEmpty() ? null : i.gfe, url.isEmpty() ? null : url, i.codecs, w, h, fps, kbps(w, h, fps), 1184, formats, 1, (formats & Engine.HEVC) != 0, key, iv);
            long up = System.nanoTime();
            try {
                if (round.on()) return;
                if (wrong != 0) throw new IOException("engine");
                Engine.arrive(0xffff, 3);
                synchronized (this) {
                    fingers = (Engine.can() & 1) != 0 && (i.rights < 0 || (i.rights & Apollo.TOUCH) != 0);
                    steer = steers(i.rights);
                    where = place == GAME ? "game" : "desktop";
                    if (!lacks(i.rights).isEmpty()) note = lacks(i.rights);
                    rights = i.rights;
                }
                hand(this);                             // the first picture may have been quicker than this
                again();
                synchronized (this) {                   // until it ends: over(), stop(), or another quality is wanted
                    while (!round.on() && !broke) wait(1000);
                }
            } catch (InterruptedException e) {
                // then it ends here
            } finally {
                on = false;
                // hung up before it has heard our second knock for the sound, Apollo waits ten seconds for that and answers nobody meanwhile
                if (wrong == 0) new Halt().sleep(700 - (System.nanoTime() - up) / 1000000);
                Engine.end();
            }
        }

        /**
         * We have begun it: nobody else finds it in their way. The next look waits until that is answered (see), or it would want to go on with what is just being
         * taken away, or be ended by a goodbye that comes late. Not for ever: a PC that is gone doesn't answer.
         */
        private void quit() {
            java.util.concurrent.Future<?> said = hands.submit(() -> {
                try {
                    ours.quit();
                } catch (Away | No e) {
                    // then it waits there for the next look
                }
            });
            try {
                said.get(GOODBYE, TimeUnit.MILLISECONDS);
            } catch (InterruptedException | java.util.concurrent.ExecutionException | java.util.concurrent.TimeoutException e) {
                bye.stop();
            }
        }

        private int kbps(int w, int h, int fps) {
            double much = w * (double) h / (1920 * 1080) * (fps > 60 ? 1 + (fps - 60) / 90.0 : fps / 60.0);
            return (int) Math.max(3000, Math.min(150000, much * (least() ? 8000 : quality().equals("sharp") ? 60000 : quality().equals("quick") ? 14000 : 30000)));
        }

        // ------------------------------------------------------------ the Go's Game Mode and its desktop

        /** One press on that button, or an answer to what the Go asks. Only who has read a question can be sure. */
        void change(String to, boolean sure) {
            synchronized (this) {
                boolean read = !asks.isEmpty();
                asks = "";
                if (!to.matches("game|desktop") || !modes || !on || change != null || pressed > 0) return;      // whoever has set it says it to the pages
                pressed = System.nanoTime() / 1000000;
                said = "";
                sure &= read;
            }
            wish(Text.object("to", to, "sure", sure));
        }

        private boolean asks() {
            return !asks.isEmpty();
        }

        /** Whether it has been asked for long enough that a press can be meant for it. */
        private boolean read() {
            return System.nanoTime() / 1000000 - askedAt > READ;
        }

        private void answer(boolean yes) {
            change(!yes ? "" : where.equals("game") ? "desktop" : "game", yes);
        }

        /** What the Go says to it. False: it's about something else. */
        private boolean changes(String state, String words) {
            synchronized (this) {
                if (!state.matches("asks|changes|stays")) return false;
                boolean waited = pressed > 0 || change != null;
                pressed = 0;
                change = state.equals("changes") ? new Change(words) : null;
                if (!waited && state.equals("asks")) return true;       // too late: they have been told that it didn't answer
                askedAt = System.nanoTime() / 1000000;
                asks = state.equals("asks") ? words : "";
            }
            if (asks()) loose();                        // whoever plays on lets go of it all for as long as they read
            if (state.equals("stays")) say(words);
            else again();
            return true;
        }

        // ------------------------------------------------------------ the PC's monitors

        private void say(String words) {
            synchronized (this) {
                said = words;
                until = System.nanoTime() + (words.length() > 100 ? 2 : 1) * SAY * 1000000L;       // the long ones tell somebody to do something
            }
            again();
        }

        /** The next one, please. Pressed quickly, two of them wait, and more would only be a surprise later on. */
        void monitor() {
            if (!see.equals("box") || !on) return;
            if (presses.incrementAndGet() > 2) presses.decrementAndGet();
            else hands.execute(() -> {
                synchronized (turning) {
                    try {
                        next();
                    } finally {
                        presses.decrementAndGet();
                    }
                }
            });
        }

        private boolean lets(int right) {
            return rights < 0 || (rights & right) != 0;
        }

        /** What its own Legion says about them. Nothing: it's older and doesn't know the question. */
        private Monitors ask(Halt round) throws Away, No {
            String id = this.id;
            if (id.isEmpty() || round.on()) throw new Away("broken");
            JSONObject r = line.ask("POST", "/sight/" + id, Text.object("state", "on", "monitors", true), 5, round);
            if (r.has("game")) game(r.optBoolean("game"));
            boolean news;
            synchronized (this) {
                news = plays != r.optBoolean("plays");
                plays = r.optBoolean("plays");
            }
            if (news) again();
            return Monitors.of(r);
        }

        /** The PC says whether something fills its whole screen. That it does counts at once, that it doesn't any more only after a while. */
        private void game(boolean yes) {
            long t = System.nanoTime() / 1000000;
            synchronized (this) {
                if (yes || place != GAME) calm = 0;
                else if (calm == 0) calm = Math.max(1, t);
                if (!yes && place == GAME && t - calm < OVER || place == (yes ? GAME : DESKTOP)) return;
                place = yes ? GAME : DESKTOP;
                where = yes ? "game" : "desktop";
            }
            hand(this);
            again();
        }

        /** Not in the first moments: there it only finds its place, and nobody has to feel that. */
        boolean settled() {
            return System.nanoTime() / 1000000 - began > 1500;
        }

        private void middle() {
            Engine.points(16383, 16383, 32767, 32767);
        }

        /** Lays the pointer into the middle of the picture and asks on which monitor that is. Nobody else knows which one Apollo shows. */
        private Monitors look(Halt round) throws Away, No {
            middle();
            round.sleep(60 + Math.max(0, Math.min(500, Engine.echo())));
            return ask(round);
        }

        private void next() {
            Halt round;
            synchronized (this) {
                round = this.round;
            }
            if (!on || round.on()) return;
            if (!lets(Apollo.KEYS)) {
                say(NO_KEYS);
                return;
            }
            boolean mouse = lets(Apollo.MOUSE);
            Monitors m;
            try {
                m = mouse ? look(round) : ask(round);
            } catch (Away | No e) {
                if (!round.on()) say(DEAF);
                return;
            }
            known = m;
            if (m != null && m.size() == 1) {
                frame = m.alike();
                say(ONE);
            } else if (m == null) {
                if (press(turn == 0 ? 1 : 0, round)) {
                    if (mouse) middle();
                    say(BLIND);
                } else if (!round.on()) say(STAYS);
            } else if (turns(m, -1, mouse, round)) keep();
            else if (!round.on()) say(STAYS);
        }

        /**
         * What is remembered about the PC's monitors: {last: the one seen last, begins: the one Apollo began with, keys: [2, 1]}. Those are Windows'
         * own numbers, and the first key is Apollo's F1. Which key is which one only shows when it's pressed: Apollo has an order of its own, and begins where it wants.
         */
        private JSONObject memory() {
            try {
                return new JSONObject(home.kept("monitor"));
            } catch (JSONException e) {
                return new JSONObject();
            }
        }

        /** The key of that monitor, or -1: it never was pressed. */
        private int key(int number) {
            JSONArray keys = Text.list(memory(), "keys");
            for (int k = 0; k < keys.length(); k++) if (number >= 0 && keys.optInt(k, -1) == number) return k;
            return -1;
        }

        private void learn(int k, int number) {
            if (number < 0 || key(number) == k) return;
            JSONArray old = Text.list(memory(), "keys"), keys = new JSONArray();
            for (int i = 0; i < Math.max(old.length(), k + 1); i++) keys.put(i == k ? number : old.optInt(i, -1) == number ? -1 : old.optInt(i, -1));
            remember("keys", keys);
        }

        private void remember(String what, Object how) {
            JSONObject w = memory();
            Text.put(w, what, how);
            home.keep("monitor", w.toString());
        }

        /** The next look begins there. */
        private void keep() {
            Monitors m = known;
            int number = m == null ? -1 : m.here();
            remember("last", number >= 0 ? number : Text.list(memory(), "keys").optInt(turn, -1));
        }

        /** The keys in the order in which they are worth a try. want -1: any other monitor, so round and round, and the one that's seen comes last. */
        private int[] order(Monitors m, int want) {
            int n = m.size(), here = key(m.here()), at = 0;
            int[] out = new int[n];
            if (want < 0) {
                for (int i = 1; i <= n; i++) out[at++] = ((here < 0 ? turn : here) + i) % n;
                return out;
            }
            int first = key(want);
            if (first >= 0 && first < n) out[at++] = first;
            for (int k = 0; k < n; k++) if (k != first && k != here) out[at++] = k;        // the main one is the first one in Apollo's list, as a rule
            if (here >= 0 && here < n && here != first) out[at] = here;                    // one was unplugged, and its key may belong to another one now
            return out;
        }

        /** Goes to another monitor, or to that one. m: what the PC said just now, with the pointer in the middle of the picture. False: it's the same as before. */
        private boolean turns(Monitors m, int want, boolean mouse, Halt round) {
            for (int k : order(m, want)) {
                boolean went = go(k, m, mouse, round);
                if (round.on()) return false;
                if (!went) continue;
                Monitors now = known;
                if (want < 0 || now == null || now.here() < 0 || now.here() == want) return true;
                m = now;
            }
            return false;
        }

        /** One key. True: it's another monitor than before. The frame is only what is proved: a tap must never be swallowed because of a guess. */
        private boolean go(int k, Monitors m, boolean mouse, Halt round) {
            pressing = true;
            try {
                boolean came = press(k, round);
                frame = m.alike();
                if (!mouse || m.here() < 0) {           // a game over there holds the pointer: then it has to be believed
                    if (came && mouse) middle();
                    return came;
                }
                try {
                    // a whole picture can also be one of the old monitor, just asked for: so the other one gets a moment
                    for (long end = System.nanoTime() + (came ? SEEN : 0) * 1000000L; !round.on(); round.sleep(100)) {
                        Monitors now = look(round);
                        if (now == null || now.here() != m.here()) {
                            known = now;
                            turn = k;
                            frame = now == null ? null : now.here() < 0 ? now.alike() : now.seen();
                            if (now != null) learn(k, now.here());
                            return true;
                        }
                        if (System.nanoTime() > end) break;
                    }
                } catch (Away | No e) {
                    return came;                        // if the picture did come, only its Legion says no more: nothing to complain about
                }
                if (round.on()) return false;
                frame = m.seen();
                if (came) learn(k, m.here());
                return false;
            } finally {
                pressing = false;
            }
        }

        /** A new stream begins where Apollo wants. Then the one that was seen last comes back, or else the main one. */
        private void back() {
            Halt round;
            synchronized (this) {
                round = this.round;
            }
            boolean mouse = lets(Apollo.MOUSE);
            frame = null;
            known = null;
            try {
                Monitors m = ask(round);
                if (m == null) return;
                known = m;
                frame = m.alike();
                if (m.size() == 1 || !lets(Apollo.KEYS)) return;
                int want = memory().optInt("last", -1), begins = memory().optInt("begins", -1);
                if (!m.has(want)) want = m.main();
                turn = Math.max(0, key(begins));
                if (m.game) return;                     // somebody may be playing there: they'd feel the pointer jump. Then it stays where Apollo begins
                if (mouse) m = look(round);
                if (m == null) return;
                known = m;
                if (m.here() < 0) {                     // nobody can prove it, so only what is known from before
                    int k = key(want);
                    if (begins >= 0 && begins != want && k >= 0 && k < m.size()) go(k, m, mouse, round);
                    return;
                }
                begins = m.here();
                remember("begins", begins);
                turn = Math.max(0, key(begins));
                frame = m.seen();
                if (begins != want) turns(m, want, mouse, round);
            } catch (Away | No e) {
                // then it begins where it is
            }
        }

        /**
         * The PC sent a whole picture that nobody here asked for: Apollo has begun anew over there, because a monitor has got another size (a game does that, and Apollo
         * itself at the beginning), and perhaps it shows another one now. As long as nobody has touched anything, it's brought back. Later on nobody moves the owner's
         * pointer for that: only what was known about the black goes. sure false: something was lost on the way, and that's why it came.
         */
        private void check(boolean sure) {
            synchronized (turning) {
                checks.set(false);
                Halt round;
                synchronized (this) {
                    round = this.round;
                }
                if (!on || round.on()) return;
                if (sure && !touched && brought < 3 && System.nanoTime() / 1000000 - began < EARLY) {
                    brought++;
                    back();
                    return;
                }
                Monitors before = known;
                try {
                    Monitors m = ask(round);
                    if (!sure && m != null && before != null && m.same(before)) return;
                    known = m;
                    frame = m == null ? null : m.alike();
                } catch (Away | No e) {
                    frame = null;
                }
            }
        }

        /**
         * Ctrl, Alt and Shift with F1, F2 ...: Apollo takes the last one for itself and shows that monitor. The other three do reach the PC, for a moment and let go
         * again: those on the right, which games leave alone. False: no picture came of it.
         */
        private boolean press(int k, Halt round) {
            int before, f = k < 10 ? 59 + k : 77 + k;
            synchronized (this) {
                before = whole;
            }
            if (!on || round.on()) return false;
            frame = null;                               // until it's known which one it is
            int[] with = {97, 54, 100};
            for (int code : with) key(code, true);
            key(f, true);
            key(f, false);
            for (int i = with.length - 1; i >= 0; i--) key(with[i], false);
            long end = System.nanoTime() + TURN * 1000000L, left;
            synchronized (this) {
                try {
                    while (whole == before && !round.on() && (left = (end - System.nanoTime()) / 1000000) > 0) wait(left);
                } catch (InterruptedException e) {
                    return false;
                }
                boolean came = whole != before && !round.on();
                if (came) turn = k;
                return came;
            }
        }

        /** Four digits, once in the life of this app: Apollo wants to know a new device. */
        private void digits(Apollo a) throws Away, No {
            for (int go = 0; ; go++) {
                String pin = Apollo.digits();
                final Halt halt = round;
                hands.execute(() -> {
                    halt.sleep(400);                    // Apollo has to know of us before its page is open
                    if (halt.on()) return;
                    try {
                        String words = line.ask("POST", "/sight/pair", Text.object("pin", pin), 10, halt).optString("words");
                        if (pin.equals(digits)) tell("digits", "", words);
                    } catch (Away | No e) {
                        // the page is open already, or the owner opens it
                    }
                });
                synchronized (this) {
                    digits = pin;
                }
                tell("digits", go == 0 ? "" : "wrong", (go == 0 ? "" : "Those weren't the digits. ") + "On the PC, open Apollo's page, PIN, and type " + pin + ".");
                try {
                    byte[] theirs = a.pair(pin);
                    home.keep("apollo", Text.hex(theirs));
                    synchronized (this) {
                        digits = "";
                    }
                    return;
                } catch (No n) {
                    if (!n.what.equals("digits") || go > 4) throw n.what.equals("digits") ? new No(403, "digits", "That didn't work five times. Close it and try again later.") : n;
                } catch (Away w) {
                    if (!w.why.equals("slow")) throw w;
                    throw new No(408, "digits", "Nobody typed the digits on the PC.");
                }
            }
        }

        // ------------------------------------------------------------ the Go, over our own line

        private void own() throws Away, No, IOException {
            InetAddress here = Line.way(line.host());
            if (here == null || !Line.open(line.host())) throw new Away("tailscale");
            ServerSocket door = Ray.door(here);
            Ray r;
            byte[] key;
            try {
                JSONObject a = begin(door.getLocalPort());
                synchronized (this) {
                    engine = "line";
                }
                if (!state.equals("again")) tell("calling", "", a.optString("words"));
                key = Ray.open(line.key(), id, "app", a.optString("seal"));
                r = Ray.await(door, id, key, change == null ? 60 : 15, round);
            } finally {
                Halt.shut(door);
            }
            ray = r;
            fresh = true;
            settle();
            r.say(Ray.WISH, Text.object("quality", quality(), "sound", home.kept("mute").isEmpty(), "beats", 1000000));
            try {
                r.hear(this);
            } finally {
                on = false;
                r.close();
            }
        }

        @Override public void got(int kind, int flags, long time, byte[] data, int size) throws IOException {
            switch (kind) {
                case Ray.SHAPE:
                    JSONObject s = words(data, size);
                    int w = s.optInt("w"), h = s.optInt("h"), fps = Math.max(1, Math.min(240, s.optInt("fps", 60)));
                    if (!s.optString("codec").matches("h264|hevc|av1") || w < 16 || h < 16 || w > 8192 || h > 8192) throw new IOException("shape");
                    boolean other = !s.optString("codec").equals(codec) || w != this.w || h != this.h || fresh;
                    JSONArray may = Text.list(s, "steer"), takes = new JSONArray();
                    for (int i = 0; i < Math.min(8, may.length()); i++) if (may.optString(i).matches("pad|touch|mouse|keys|text")) takes.put(may.optString(i));
                    synchronized (this) {
                        String was = where;
                        codec = s.optString("codec");
                        this.w = w;
                        this.h = h;
                        this.fps = fps;
                        where = s.optString("where").matches("desktop|game|top") ? s.optString("where") : "desktop";
                        place = where.equals("game") || s.optBoolean("playing") ? GAME : DESKTOP;       // playing: a game on its desktop
                        steer = takes;
                        sound = s.optBoolean("sound");
                        modes = s.optBoolean("modes");
                        plays = s.optBoolean("playing");
                        if (!where.equals(was)) asks = "";      // it's there already
                    }
                    tally.got(codec, w, h);
                    if (other) {
                        lens.open(codec, w, h, fps, s.optInt("turn"));
                        needs = true;
                    }
                    if (fresh) tell("opening", "", "The tear opens.");
                    else {
                        hand(this);
                        again();
                    }
                    break;
                case Ray.PICTURE:
                    boolean first = (flags & 1) != 0;
                    tally.came(time, size);
                    if (needs && !first) break;
                    ByteBuffer room = lens.room(size, first, time);
                    boolean taken = room != null && room.remaining() >= size;
                    if (taken) {
                        room.put(data, 0, size);
                        taken = lens.sent(size);
                    }
                    if (!taken) {
                        needs = true;
                        wish(Text.object("key", true));
                        break;
                    }
                    needs = false;
                    if (fresh) {
                        fresh = false;
                        there();
                    }
                    break;
                case Ray.SOUND:
                    if (!Engine.THERE || !home.kept("mute").isEmpty()) break;
                    synchronized (pcm) {
                        if (ear == 0) ear = Engine.ear();
                        int n = ear == 0 ? 0 : Engine.hear(ear, data, size, pcm);
                        tally.sound(Math.max(0, n));
                        if (n > 0) lens.sound(pcm, n);
                    }
                    break;
                case Ray.WORD:
                    JSONObject o = words(data, size);
                    if (o.optString("state").equals("bye")) {
                        String why = o.optString("why", "stopped");
                        finish(why.matches("[a-z]{1,20}") ? why : "stopped", o.optString("words").isEmpty() ? "Closed on your " + name(see) + "." : Text.line(o.optString("words")));
                        throw new IOException("bye");
                    }
                    if (changes(o.optString("state"), Text.line(o.optString("words")))) break;
                    synchronized (this) {
                        note = o.optString("state").equals("ok") ? "" : Text.line(o.optString("words"));
                        poor = o.optString("state").equals("slow");
                    }
                    again();
                    break;
                case Ray.ECHO:
                    if (size == 8) ms = (int) Math.max(0, Math.min(9999, (System.nanoTime() - ByteBuffer.wrap(data).getLong()) / 1000000));
                    break;
                default:
            }
        }

        private JSONObject words(byte[] data, int size) throws IOException {
            try {
                return new JSONObject(new String(data, 0, size, java.nio.charset.StandardCharsets.UTF_8));
            } catch (JSONException e) {
                throw new IOException("json");
            }
        }

        /** The picture of this time is on the screen. */
        void shown(long time) {
            tally.seen(time);
            Ray r = ray;
            if (r != null) r.later(Ray.SEEN, ByteBuffer.allocate(8).putLong(time).array());
        }

        void wish(JSONObject what) {
            Ray r = ray;
            if (r != null) r.later(Ray.WISH, Text.bytes(what.toString()));
            else if (engine.equals("moonlight") && on && what.optBoolean("key")) {
                asked = true;
                Engine.key();
            }
        }

        void sharper() {
            if (ray != null) wish(Text.object("quality", quality()));
            else if (engine.equals("moonlight") && on) synchronized (this) {       // Moonlight's engine can't change it on the way
                renew = broke = true;
                notifyAll();
            }
        }

        // ------------------------------------------------------------ what the engine says

        @Override public int setup(int format, int w, int h, int fps) {
            synchronized (this) {
                codec = (format & 0xf000) != 0 ? "av1" : (format & 0xf00) != 0 ? "hevc" : "h264";
                this.w = w;
                this.h = h;
                this.fps = fps;
                sound = true;
            }
            tally.got(codec, w, h);
            fresh = true;
            lens.open(codec, w, h, fps, 0);
            return 0;
        }

        @Override public ByteBuffer room(int size, boolean key, long us, int number) {
            boolean gap = this.number >= 0 && number - this.number > 1;
            if (this.number >= 0) tally.lost(number - this.number - 1);
            this.number = number;
            if (key) {
                synchronized (this) {
                    whole++;
                    notifyAll();
                }
                boolean sure = !asked && !gap;
                asked = false;
                if (!pressing && on && (sure || frame != null) && checks.compareAndSet(false, true)) hands.execute(() -> check(sure));
            }
            tally.came(us, size);
            return lens.room(size, key, us);
        }

        @Override public boolean sent(int size) {
            boolean taken = size > 0 && lens.sent(size);
            if (!taken) asked = true;                   // the engine asks for a whole one then
            if (taken && fresh) {
                fresh = false;
                there();
            }
            return taken;
        }

        @Override public void sound(short[] pcm, int frames) {
            tally.sound(frames);
            if (home.kept("mute").isEmpty() && Engine.waiting() < 60) lens.sound(pcm, frames);
        }

        @Override public void stage(String name, int wrong, boolean done) {
            if (wrong != 0) home.log("sight: " + name + " " + wrong);
        }

        @Override public void begun() {
            // the first picture counts, not this
        }

        @Override public void over(int why) {
            home.log("sight: ended " + why);
            if (why == 0) finish("stopped", "Closed on your PC.");
            synchronized (this) {
                broke = true;
                notifyAll();
            }
        }

        @Override public void rumble(int pad, int low, int high) {
            if (pad == 0) lens.rumble(low, high);
        }

        @Override public void poor(boolean yes) {
            synchronized (this) {
                poor = yes;
            }
            again();
        }

        @Override public void log(String words) {
            // its own chatter, with addresses in it: nobody needs that
        }

        // ------------------------------------------------------------ hands

        private boolean may(String what) {
            return steer.toString().contains("\"" + what + "\"");
        }

        private void send(int kind, byte[] data) {
            Ray r = ray;
            if (r != null) r.later(kind, data);
        }

        void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
            if (ray == null) {
                int m = 0;                              // Moonlight counts them in another order, and up is positive there
                int[] to = {0x1000, 0x2000, 0x4000, 0x8000, 0x100, 0x200, 0x20, 0x10, 0x400, 0x40, 0x80, 1, 2, 4, 8};
                for (int i = 0; i < to.length; i++) if ((buttons >> i & 1) != 0) m |= to[i];
                Engine.pad(m, lt, rt, lx, Math.min(32767, -ly), rx, Math.min(32767, -ry));
            } else if (may("pad")) send(Ray.PAD, ByteBuffer.allocate(14).putInt(buttons).putShort((short) lx).putShort((short) ly).putShort((short) rx).putShort((short) ry).put((byte) lt).put((byte) rt).array());
        }

        private int finger = -1;

        /** Is remembered, so that it can be let go of. */
        private void clicked(int button, boolean down) {
            synchronized (Sight.this) {
                clicked = down ? clicked | 1 << button : clicked & ~(1 << button);
            }
        }

        void point(int what, int which, int x, int y) {
            if (ray != null) {
                if (what > 8) clicked(what - 9 >> 1, what % 2 == 1);
                if (may(what > 7 ? "mouse" : "touch")) send(Ray.POINT, ByteBuffer.allocate(6).put((byte) what).put((byte) which).putShort((short) x).putShort((short) y).array());
                return;
            }
            int[] m = frame;                            // beside the monitor there is nothing to touch
            int[] at = m == null || what == 3 ? new int[] {x, y, 0} : Monitors.inside(x, y, w, h, m);
            x = at[0];
            y = at[1];
            boolean down = what == 0 || what > 8 && what % 2 == 1, up = what == 2 || what > 8 && !down;
            int bit = 1 << (what < 8 ? which & 15 : 31 - (what - 9 >> 1 & 3));
            synchronized (this) {
                if (what == 3) black &= ~0xffff;
                else if (down) black = at[2] != 0 ? black | bit : black & ~bit;
                boolean none = what != 3 && what != 8 && (black & bit) != 0;
                if (up) black &= ~bit;
                if (none) return;
            }
            if (what < 8 && fingers) {
                Engine.touch(what == 0 ? Engine.DOWN : what == 1 ? Engine.MOVE : what == 2 ? Engine.UP : Engine.NONE, which, x / 65535f, y / 65535f);
                return;
            }
            if (what < 8) {                             // an Apollo that knows no fingers: the first one is the mouse
                if (what == 0 && finger < 0) finger = which;
                if (what == 3 && finger < 0 || what != 3 && finger != which) return;
                if (what != 3) Engine.points(x >> 1, y >> 1, 32767, 32767);
                if (what != 1) Engine.clicks(1, what == 0);
                if (what > 1) finger = -1;
                return;
            }
            Engine.points(x >> 1, y >> 1, 32767, 32767);
            if (what > 8) click(what - 9 >> 1, what % 2 == 1);
        }

        void roll(int what, int x, int y) {
            if (ray != null) {
                if (may("mouse")) send(Ray.ROLL, ByteBuffer.allocate(6).put((byte) what).put((byte) 0).putShort((short) x).putShort((short) y).array());
            } else if (what == 0) Engine.moves(x, y);
            else {
                if (y != 0) Engine.rolls(0, y);
                if (x != 0) Engine.rolls(x, 0);
            }
        }

        void click(int button, boolean down) {
            clicked(button, down);
            if (ray == null) Engine.clicks(button == 0 ? 1 : button == 1 ? 3 : 2, down);
            else if (may("mouse")) send(Ray.ROLL, new byte[] {(byte) (2 + 2 * button + (down ? 0 : 1)), 0, 0, 0, 0, 0});
        }

        void key(int code, boolean down) {
            int with;
            synchronized (Sight.this) {
                held.set(code, down);
                with = with();
            }
            if (ray != null) {
                if (may("keys")) send(Ray.KEY, ByteBuffer.allocate(3).putShort((short) code).put((byte) (down ? 1 : 0)).array());
            } else if (Codes.windows(code) != 0) Engine.types(Codes.windows(code), down, with);
        }

        void text(String words) {
            byte[] b = Text.bytes(words);
            if (b.length == 0) return;
            if (ray != null) {
                if (may("text") && b.length <= 4096) send(Ray.TEXT, b);
                return;
            }
            int most = 512;
            for (int at = 0; at < words.length(); ) {   // in pieces the engine takes, never through the middle of a letter
                int end = Math.min(words.length(), at + most / 4);
                if (end < words.length() && Character.isHighSurrogate(words.charAt(end - 1))) end--;
                Engine.writes(Text.bytes(words.substring(at, end)));
                at = end;
            }
        }
    }

    /** From the Lens, on whatever thread. */
    void shown(long time) {
        Look l = now;
        if (l != null) l.shown(time);
    }

    /** So much of the sound has gone to the ear, in 1/48000 s. */
    void heard(int frames) {
        Look l = now;
        if (l != null) l.tally.heard(frames);
    }

    /** The glass was gone for a moment: the next picture has to be a whole one. */
    void blind() {
        Look l = now;
        if (l != null && l.on) l.wish(Text.object("key", true));
    }

    /** Whether there is something to come out of. */
    boolean busy() {
        Look l = now;
        return l != null && !l.ended.get();
    }

    String what() {
        Look l = now;
        return l != null && !l.ended.get() ? l.see : "";
    }

    /** The app isn't seen any more: nothing has to come here for a while. */
    void rest(boolean yes) {
        Look l = now;
        if (l != null) l.wish(Text.object("rest", yes));
    }

    static boolean known(String head) {
        return head.matches("go|box");
    }

    /** For whoever has to wait until everything is gone. */
    boolean gone(long ms) throws InterruptedException {
        boolean free = one.tryAcquire(ms, TimeUnit.MILLISECONDS);
        if (free) one.release();
        return free;
    }
}
