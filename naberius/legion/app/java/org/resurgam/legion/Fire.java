package org.resurgam.legion;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.DoubleSupplier;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * His fire in the rings round the sticks. One flame, not two: the cave says how the candles stand that one sees left and right beside the sticks, and the rings follow them. Each ring is one light.
 * What happens in Legion lies on top of that and ends by itself, so nothing can stay bright because somebody forgot it. When nothing happens the fire breathes: down to the red before it would go out, and slowly up again.
 * While Legion is what the owner has before them it never goes dark. It runs on a thread of its own, only while something changes.
 */
class Fire {
    interface Home extends Rings.Home {
        /** Exactly what was written, for the two small rings on the page. */
        void shown(JSONObject what);

        /** Something about it is different: for the settings. */
        void changed();
    }

    // What was tried on the device with the owner stands here, and only here.
    /** The darkest red there is: the strongest lamp of the three, 0 to 255. */
    static final double LOW = 14;
    /** So long a breath takes, in ms, for each "How quickly". The owner has seen 7 s. Asleep it's slower. */
    static final double[] BREATH = {9000, 7000, 5000};
    static final double SLOWER = 1.4;
    /** So far the right stick breathes behind the left one, in ms. */
    static final double APART = 0;
    /** So long nothing has to happen before it breathes, and so long it takes from the owner's colour to ours and back: never at once, and never through the dark. */
    static final double REST = 10000, HANDS = 500;
    /** How long a round is at least, in ms: while something happens, while the candles only burn. A breath has rounds as short as FRAME, but only those in which it changes. */
    static final double ROUND = 33, CALM = 50, FRAME = 1000 / 60.;

    /** So much of a change counts as one between bright and dark, and so many of them there may be in a second. It's right in the corner of the eye. */
    private static final double MUCH = .2, DARK = .012;
    private static final int TURNS = 3;
    private static final double[] EYE = {.2126, .7152, .0722};      // how bright the three lamps are for an eye by day
    private static final double[] DIM = {.17, .87, .18};            // and between day and night, as it is where such rings are looked at: green counts far more there
    private static final double SECOND = 1300;                      // a little more than one: whoever counts from another point finds no more either
    /** Less than so much of a difference isn't written: the eye has nothing of it, and the device has work. */
    private static final double STEP = .03;
    /** How deep a fire can sink: to this part of a candle that stands still. */
    private static final double DEEP = .226;
    /** No more than this part of the light comes or goes in one round. SOFT: after the brake has made it wait. */
    private static final double HOP = .22, SOFT = .1;
    /** From one fire to another, orange to green: mixed that's khaki, and nothing burns like that. So a ring sinks in its own colour down to this weight, or to where the embers of both can still be seen, turns over there, a third of it in a round at most, and rises in the new one. */
    private static final double GATE = 7.5, TURNOVER = 1 / 3.;
    /** So long it stays at its last ember before a letter lights it anew, in ms. And so much later the PC's fire goes from one side to the other than any other one: red on red would only be more of the same, so both sink first. */
    private static final double STAYS = 250, LEAD = 480;

    /** The fires from the embers to the hottest, without the white core, as they're seen on the screen (light.js). The ones below are the owner's to choose. */
    static final Map<String, String[]> TONES = new LinkedHashMap<>();
    private static final Map<String, double[][]> LIGHT = new LinkedHashMap<>();
    /** How high a flame is where it has each of these. The red comes early on the way down: the last green goes while there's still much red, further down it would be seen as a jump. */
    private static final double[] HEAT = {.33, .62, 1, 1.7};
    private static final List<String> HEADS = Arrays.asList("box", "go", "thor"), HUES = Arrays.asList("auto", "ember", "gold", "blue", "violet"), TO = Arrays.asList("candles", "rest", "menu", "him", "looks", "files", "warns", "game");

    static {
        TONES.put("candle", new String[] {"7a1d08", "e0581a", "ffa033", "ffd772"});
        TONES.put("box", new String[] {"4a0614", "a80a28", "ff1f38", "ff7a70"});
        TONES.put("go", new String[] {"0b1550", "1c3fd0", "3a8dff", "96d8ff"});
        TONES.put("thor", new String[] {"06321f", "0c8450", "2fd884", "a8ffc6"});
        TONES.put("ember", new String[] {"3a0804", "8a1a08", "d84a14", "ff8a2a"});
        TONES.put("gold", new String[] {"6a2a06", "d07a14", "ffb83a", "ffe08a"});
        TONES.put("blue", new String[] {"101c4a", "3a62c8", "86b8ff", "cfe6ff"});          // sulphur, or gas
        TONES.put("violet", new String[] {"26083a", "6a1cb0", "a850f0", "dca0ff"});         // potash
        for (Map.Entry<String, String[]> t : TONES.entrySet()) {
            double[][] c = new double[4][3];
            for (int i = 0; i < 4; i++) {
                double most = 0;
                for (int k = 0; k < 3; k++) {           // the light itself: a lamp isn't a picture of one
                    double v = Integer.parseInt(t.getValue()[i].substring(2 * k, 2 * k + 2), 16) / 255.;
                    c[i][k] = v > .04045 ? Math.pow((v + .055) / 1.055, 2.4) : v / 12.92;
                    if (k == 2 && i < (t.getKey().matches("candle|ember") ? 3 : t.getKey().equals("box") ? 2 : 0)) {
                        if (i == 2) c[i][1] -= .9 * c[i][2];            // without the blue it would be mustard: this much less green, and it's the orange the drawn one has
                        c[i][2] = 0;            // the drawn ones have a little blue, so that they stand out from the stone. Only what shoots up has any: in the others it would come and go in one step, and the colour with it
                    }
                    if (k > 0 && t.getKey().equals("box")) c[i][k] = Math.min(c[i][k], .04 * c[i][0]);          // its hottest is pale in the drawing, among dark stone. A lamp stands alone, there it would be pink
                    most = Math.max(most, c[i][k]);
                }
                for (int k = 0; k < 3; k++) c[i][k] /= most;
            }
            LIGHT.put(t.getKey(), c);
        }
    }

    private static final double TRIP = 5 * 60000, LOOK = 1000;                      // so long it looks after the other app when the owner has gone to stop it, and how often
    private static final double SELDOM = 10000;                                     // and so often as long as the fire only waits for that app to go

    /** Something that happens: from when on, how long, which device it's about and which way it goes. */
    private static final class Flare {
        String what, head, way;
        double at, over, until, lead;
    }

    /** Whether an eye may be shown that now. If not, everything stays as it is for a moment, instead of flashing. */
    private static final class Steady {
        private final double[] turns = new double[TURNS];
        private double top;                             // the brightest since it began to rise, or the darkest since it began to fall
        private int way, next;

        Steady() {
            Arrays.fill(turns, -1e9);
        }

        boolean may(double v, double now) {
            double much = Math.max(DARK, way < 0 ? top * MUCH / (1 - MUCH) : top * MUCH);        // a fifth of the brighter one
            if (way == 0 || (way > 0 ? v >= top : v <= top)) {
                if (way == 0) begins(1, now);
                else if (v != top) turns[(next + TURNS - 1) % TURNS] = now;        // a change lasts until it's over
                top = v;
                return true;
            }
            if (Math.abs(v - top) <= much) return true;
            if (now - turns[next] < SECOND) return false;
            begins(-way, now);
            top = v;
            return true;
        }

        private void begins(int way, double now) {
            this.way = way;
            turns[next] = now;
            next = (next + 1) % TURNS;
        }
    }

    private final Rings rings;
    private final Home home;
    private DoubleSupplier clock;
    private Thread thread;
    private boolean over;

    // the owner's
    private boolean on;
    private int bright = 5, wild = 3, quick = 2;
    private String hue = "auto";
    private final java.util.Set<String> to = new java.util.LinkedHashSet<>(TO);

    // what goes on
    private boolean front, dark, spare, asleep, watched, again, peeks, other, met, cut;    // again: the maker's menu may say something else. peeks: only the other app may have come or gone. met, cut: the PC has answered, and doesn't any more
    private volatile boolean broken;
    private String look = "none", of = "thor";
    private final double[] stand = {1, 1}, more = {0, 0}, own = {0, 0};            // the candles, left and right. Other light there, and how much of it burns for a device
    private double full = -1;                                                       // a letter that burns: how far
    private final List<Flare> flares = new ArrayList<>();
    private double stirred = -1e9;                                                  // when something happened last
    private double trip = -1e9, peeked = -1e9;                                      // until when it looks after the other app by itself, and when it did last
    private String said;                                                            // why it burns or doesn't, as it was said last

    // what burns
    private final double[] level = new double[2], share = new double[2];
    private final String[] head = {"thor", "thor"};
    private final Steady[] steady = {new Steady(), new Steady()};
    private final double[][] held = new double[2][];                               // what was allowed last
    private final String[] fire = {"candle", "candle"};                           // which one burns there, and how far it has turned over into the next
    private final double[] turning = {0, 0}, begun = {0, 0}, stays = {0, 0};      // stays: so long it has been at its last ember already
    private double shade = 1;                                                       // over a game, for whoever wants nothing there: 0 is out
    private final boolean[] waits = new boolean[2];                                // the brake has held it, and it hasn't caught up yet
    private double sunk, phase, top, sway, hush = DEEP, red;                        // how far it's down from the candles into the breath. Of that: where it is, how high it goes, whether it moves, if not how high it stands, how red it is

    // what is shown
    private static final int THEIRS = 0, OURS = 1, NOBODYS = 2;
    private int whose = THEIRS;
    private double since = -1e9, last, due;                                         // since when they're whose they are
    private final double[][] from = new double[2][3], out = new double[2][3], told = new double[2][3];
    private int[] seen;                                                             // what the page was told last
    private double tellAt;
    private int tells;                                  // so many times it's told once more: the maker writes its own when the screen comes on or its menu is used, and whoever is last is seen
    private boolean moved = true, idle, pure;           // idle: nothing moved in the last round. pure: nothing but the breath, so it's known when it changes next

    Fire(Rings rings, Home home) {
        this.rings = rings;
        this.home = home;
        rings.begin();
        String was = home.kept("fire");
        other = other();
        on = was.isEmpty() ? !other : was.equals("on");                 // two that colour them would fight. Whoever wants ours says so
        bright = number(home.kept("firebright"), 1, 10, bright);
        wild = number(home.kept("firewild"), 1, 5, wild);
        quick = number(home.kept("firequick"), 1, 3, quick);
        if (HUES.contains(home.kept("firehue"))) hue = home.kept("firehue");
        if (!home.kept("fireto").isEmpty()) to.retainAll(Arrays.asList(home.kept("fireto").split(" ")));
    }

    private static double within(double x, double least, double most, double else_) {
        return Double.isNaN(x) || Double.isInfinite(x) ? else_ : Math.max(least, Math.min(most, x));
    }

    private static int number(String s, int least, int most, int else_) {
        return s.matches("\\d{1,2}") && Integer.parseInt(s) >= least && Integer.parseInt(s) <= most ? Integer.parseInt(s) : else_;
    }

    /** Whether another app that colours the rings may be at it. Android says only that it's there and hasn't been stopped. */
    private boolean other() {
        return "1".equals(home.made("other"));
    }

    // ---------------------------------------------------------------- the owner's settings

    boolean there() {
        return !broken && rings.there();
    }

    /** Whether this device has any, whatever is the matter with them. */
    boolean found() {
        return rings.found();
    }

    synchronized JSONObject set() {
        return Text.object("on", on, "bright", bright, "hue", hue, "wild", wild, "quick", quick, "to", new JSONArray(to), "other", other, "card", other && home.kept("fire").isEmpty() && home.kept("firecard").isEmpty(), "why", why());
    }

    /** One word for why nothing burns. "": it does. */
    synchronized String why() {
        return broken || rings.shut() ? "shut" : !rings.known() ? "own" : !on ? other && home.kept("fire").isEmpty() ? "other" : "off" : !rings.on() ? "menu" : spare ? "battery" : front && !over ? "" : "away";
    }

    /** The same for the log. */
    private static String words(String why) {
        switch (why) {
            case "": return "rings: his fire burns";
            case "off": return "rings: no fire, it's switched off in Legion";
            case "other": return "rings: no fire, Bifrost is on this device and may colour them";
            case "menu": return "rings: no fire, both are switched off in the maker's own menu";
            case "battery": return "rings: no fire, the battery is nearly empty or is being saved";
            case "away": return "rings: no fire, Legion isn't in front or the screen is off";
            case "own": return "rings: no fire, nobody can read what the owner has there, so it couldn't be given back";
            default: return "rings: no fire, this app may not write to them";
        }
    }

    /** One line in the log whenever that is different, and the page hears of it. Otherwise nobody could see from outside what is the matter. */
    private void says() {
        String now = why(), before = said;
        if (now.equals(before)) return;
        said = now;
        if (!rings.found()) return;
        home.log(words(now));
        if (before != null) home.changed();             // the first time there's no page yet, and the shell itself may still be in the making
    }

    /** Only what is in it, and only what makes sense. */
    synchronized void set(JSONObject w) {
        if (w.has("card")) home.keep("firecard", "seen");
        if (w.opt("on") instanceof Boolean) home.keep("fire", (on = w.optBoolean("on")) ? "on" : "off");
        home.keep("firebright", String.valueOf(bright = number(w.optString("bright"), 1, 10, bright)));
        home.keep("firewild", String.valueOf(wild = number(w.optString("wild"), 1, 5, wild)));
        home.keep("firequick", String.valueOf(quick = number(w.optString("quick"), 1, 3, quick)));
        if (HUES.contains(w.optString("hue"))) home.keep("firehue", hue = w.optString("hue"));
        JSONArray list = w.optJSONArray("to");
        if (list != null) {
            List<String> all = new ArrayList<>();
            for (int i = 0; i < list.length(); i++) all.add(list.optString(i));
            to.clear();
            for (String t : TO) if (all.contains(t)) to.add(t);
            home.keep("fireto", to.isEmpty() ? "none" : String.join(" ", to));
        }
        stirs();
        wakes();
    }

    /** The two small rings are to be seen, and want to know. */
    synchronized void watch(boolean yes) {
        watched = yes;
        seen = null;
        wakes();
    }

    // ---------------------------------------------------------------- what goes on

    /** Whether Legion is what the owner has before them. off: the screen went dark with it. */
    synchronized void front(boolean yes, boolean off) {
        again |= yes && !front;
        front = yes;
        dark = !yes && off;
        wakes();
    }

    /** The screen is on again, and somebody else is on it. */
    synchronized void light() {
        dark = false;
        wakes();
    }

    /** The battery is nearly empty, or the owner saves it. */
    synchronized void spare(boolean yes) {
        if (spare == yes) return;
        spare = yes;
        wakes();
    }

    /** Another device's screen: as long as one looks at it nothing moves at the thumbs. */
    synchronized void look(String state) {
        look = state;
        stirs();
        wakes();
    }

    /** Whether the PC answers. there: it does. gone: it should and doesn't, and as long as that is so the breath is redder. */
    synchronized void line(boolean there, boolean gone) {
        if (gone && met && !cut) flare("lost", new JSONObject());
        met |= there;
        if (cut == gone) return;
        cut = gone;
        wakes();
    }

    /** The maker's menu may say something else. */
    synchronized void owns() {
        again = true;
        wakes();
    }

    /** One of our windows comes up or gets the buttons. The other app may have been stopped meanwhile, or started: where each screen has a focus of its own the other window may have had the buttons all the time, and nothing else says so. */
    synchronized void looks() {
        peeks = true;
        wakes();
    }

    /** The owner goes to where the other app can be stopped: for a few minutes it's looked at every second, as long as Legion is in front. */
    synchronized void expects() {
        trip = now() + TRIP;
        wakes();
    }

    /** How long until it looks after the other app by itself, in ms. Below 0: it doesn't. That app can be stopped where none of our windows notices anything. */
    private synchronized double looksIn(double now) {
        if (!other || !front) return -1;
        double every = now < trip ? LOOK : !on && home.kept("fire").isEmpty() ? SELDOM : -1;       // has the owner said on or off, nothing waits for it
        return every < 0 ? -1 : Math.max(0, peeked + every - now);
    }

    /** Somebody is there: it burns with the candles, and breathes when nothing has happened for a while. */
    synchronized void stirs() {
        stirred = now();
        if (sunk > 0) wakes();
    }

    /** What isn't ours to decide: the maker's menu, and whether somebody else may be at the rings. */
    private void asks(double at) {
        boolean all;
        synchronized (this) {
            all = again;
            if (!all && !peeks && looksIn(at) != 0) return;
            again = peeks = false;
            peeked = at;
        }
        boolean now = other(), was = rings.there(), before = other;
        if (!all && now == before) return;
        rings.owns();                                   // the new colour is the one that's given back
        synchronized (this) {
            other = now;
            tells = 2;
            tellAt = at + 700;
            if (home.kept("fire").isEmpty()) on = !other;
        }
        if (was != rings.there() || before != now) home.changed();
    }

    /** From the cave, for every picture of it that is different: {l: 1, r: 1, more: [l, r], own: [l, r], of: "go", full: 0 to 1, asleep}. 1 is a candle that stands still. */
    synchronized void glows(JSONObject w) {
        boolean slept = asleep;
        stand[0] = within(w.optDouble("l", 1), 0, 2, 1);
        stand[1] = within(w.optDouble("r", 1), 0, 2, 1);
        take(w.optJSONArray("more"), more, 2);
        take(w.optJSONArray("own"), own, 1);
        full = within(w.optDouble("full", -1), -1, 1, -1);
        if (HEADS.contains(w.optString("of"))) of = w.optString("of");
        asleep = w.optBoolean("asleep");
        if (full >= 0 || catches(0) > .6 || catches(1) > .6 || slept && !asleep) stirs();         // he wakes because somebody is there
        if (!pure || slept != asleep) wakes();          // while it only breathes nobody asks the candles
    }

    /** How far another device's fire is what one sees at this side. A coloured seal among many candles isn't a fire of that colour yet, only a yellow that nobody understands. In the hand that holds a burning letter there's nothing else. */
    private double catches(int side) {
        return !to.contains("files") ? 0 : full >= 0 && more[side] > .5 ? 1 : ease(2 * own[side] - .7);
    }

    private static void take(JSONArray a, double[] to, double most) {
        for (int i = 0; i < 2; i++) to[i] = a == null ? 0 : within(a.optDouble(i, 0), 0, most, 0);
    }

    /**
     * Something happens. "move": one step in the menu, {way: up, down, left, right}. "send": something leaves in the fire of {of}, from the left to the right, or back with {back: true}, in {over} ms.
     * "asks": somebody has to say something. "fails": it didn't work. "lost": the line to the PC is gone. "rises": he gets up.
     */
    synchronized void flare(String what, JSONObject w) {
        String why = what.equals("move") ? "menu" : what.equals("send") ? "files" : what.equals("rises") ? "him" : what.matches("asks|fails") ? "warns" : what.equals("lost") ? "looks" : "";
        if (!why.isEmpty()) stirs();
        if (!to.contains(why) || !awake() || still()) return;
        double now = now();
        Flare f = null;
        for (Flare old : flares) if (old.what.equals(what)) f = old;
        if (f != null && what.equals("move") && now <= f.until + ROUND && f.way.equals(w.optString("way"))) {         // the button is held: it leans on, it doesn't begin anew
            f.until = now + 90;
            wakes();
            return;
        }
        if (f != null && now < f.until && !what.equals("move")) return;
        f = new Flare();
        f.what = what;
        f.way = what.equals("send") ? w.optBoolean("back") ? "back" : "" : w.optString("way");
        f.head = HEADS.contains(w.optString("of")) ? w.optString("of") : "";
        f.at = now;
        f.over = within(w.optDouble("over", 900), 500, 2500, 900);
        f.lead = what.equals("send") && hue.equals("auto") && f.head.equals("box") ? LEAD : 0;
        f.until = now + (what.equals("move") ? 90 : what.equals("send") ? f.lead + f.over : 700);
        flares.add(f);
        waits[0] = waits[1] = false;                    // something new is answered at once
        while (flares.size() > 6) flares.remove(0);
        wakes();
    }

    // ---------------------------------------------------------------- the thread

    /** false: there are no rings here, so there's nothing to do. Are there some and nobody knows yet what the owner has there, it waits for that. */
    synchronized boolean start(DoubleSupplier clock) {
        this.clock = clock;
        if (thread != null) return true;
        if (broken || !rings.built()) {
            if (rings.found()) home.log(words("shut"));
            broken |= rings.found();
            return false;
        }
        thread = new Thread(this::runs, "legion-fire");
        thread.setDaemon(true);
        thread.start();
        return true;
    }

    /** What time it is, in ms. */
    double now() {
        return clock == null ? 0 : clock.getAsDouble();
    }

    synchronized void end() {
        over = true;
        front = false;
        dark = false;
        wakes();
    }

    /** The app falls over: see Rings. */
    void falls() {
        broken = true;
        rings.falls();
    }

    private void wakes() {
        moved = true;
        notifyAll();
    }

    private void runs() {
        try {
            for (;;) {
                double wait = turn(now());
                synchronized (this) {
                    if (over && !moved) return;
                    if (moved) continue;
                    if (wait < 0) wait();
                    else wait(Math.max(1, (long) Math.ceil(wait)));
                }
            }
        } catch (InterruptedException e) {
            rings.back(false);
        } catch (RuntimeException e) {                  // a mistake of ours: then the owner has their colour, and no fire
            broken = true;
            rings.back(false);
            home.log("fire: " + e.getClass().getSimpleName());
            home.changed();
        }
    }

    private boolean still() {
        return look.matches("on|again");
    }

    private boolean awake() {
        return on && front && !spare && !over && !broken;
    }

    // ---------------------------------------------------------------- one round

    /** What is to be done at this moment. How long until the next one may come, in ms; below 0: when something changes. */
    double turn(double now) {
        asks(now);
        double wait = goesOn(now), look = looksIn(now);
        says();
        return look < 0 ? wait : wait < 0 ? look : Math.min(wait, look);
    }

    private double goesOn(double now) {
        boolean lit = rings.on(), black;
        double wait;
        synchronized (this) {
            int want = awake() && lit ? OURS : dark || over || broken ? NOBODYS : THEIRS;
            if (moved) due = Math.min(due, last + (flares.isEmpty() ? CALM : ROUND));          // something is different: not when it was planned, but not at once either if there has just been a round
            moved = false;
            if (want != whose) {
                boolean had = rings.ours();             // if not, the light is as the maker has it, and nobody saw it go dark
                for (int i = 0; i < 2; i++) for (int k = 0; k < 3; k++) from[i][k] = whose == NOBODYS && had ? 0 : had ? out[i][k] : rings.theirs()[i] >> 16 - 8 * k & 255;
                since = want == OURS || had ? now : -1e9;
                whose = want;
                due = last = now;
                if (want == OURS) begins(now);
            }
            if (now < due) return due - now;
            double hand = (now - since) / HANDS, gone = Math.max(0, Math.min(pure ? 1000 : idle ? CALM : 200, now - last));          // after a rest it goes on as if there had been none
            black = whose == NOBODYS && dark;
            last = now;
            pure = false;
            idle = true;
            if (whose == NOBODYS || whose == THEIRS && hand >= 1) wait = -1;
            else {
                boolean moves = false;
                double[][] to = new double[2][];
                if (whose == OURS) {
                    if (tells > 0 && now >= tellAt) {
                        rings.anew();
                        tells--;
                        tellAt = now + 1800;
                    }
                    moves = burns(now, gone, to);
                } else for (int i = 0; i < 2; i++) to[i] = three(rings.theirs()[i]);
                for (int i = 0; i < 2; i++) {
                    out[i] = from[i].clone();
                    if (whose == OURS && shade < 1) mix(to[i] = to[i].clone(), new double[3], 1 - ease(shade));
                    mix(out[i], to[i], ease(hand));
                    if (hand < 1 || differs(out[i], told[i])) told[i] = out[i].clone();
                }
                pure &= hand >= 1;
                idle = !moves && hand >= 1;
                wait = hand < 1 || !flares.isEmpty() || sunk > 0 && sunk < 1 || stays[0] + stays[1] + turning[0] + turning[1] > 0 ? ROUND : pure ? next(now) : moves ? CALM : -1;
                if (whose == OURS && !pure && !still() && this.to.contains("rest") && !resting(now) && full < 0 && (wait < 0 || wait > stirred + REST - now)) wait = Math.max(1, stirred + REST - now);
                if (whose == OURS && tells > 0 && (wait < 0 || wait > tellAt - now)) wait = Math.max(1, tellAt - now);
            }
            due = wait < 0 ? now : now + wait;
        }
        if (wait < 0 && whose != OURS) {
            rings.back(black);
            shows(black ? new int[2] : rings.theirs());
            return -1;
        }
        int[] put = {whole(told[0]), whole(told[1])};
        rings.put(put);
        shows(put);
        return wait;
    }

    /** For the two small rings on the page: what the real ones show just now. */
    private void shows(int[] c) {
        synchronized (this) {
            if (!watched || !front || Arrays.equals(c, seen)) return;
            seen = c;
        }
        home.shown(Text.object("l", list(c[0]), "r", list(c[1])));
    }

    private static JSONArray list(int c) {
        return new JSONArray().put(c >> 16).put(c >> 8 & 255).put(c & 255);
    }

    private static double[] three(int c) {
        return new double[] {c >> 16, c >> 8 & 255, c & 255};
    }

    /** Between 0 and 1: up in so many ms, stays, and then goes like something that cools. */
    private static double hill(double u, double up, double stay, double cools) {
        return u < 0 ? 0 : u < up ? ease(u / up) : u < up + stay ? 1 : Math.exp(-(u - up - stay) / cools);
    }

    private static double ease(double k) {
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    }

    // ---------------------------------------------------------------- the fire

    /** They become ours: a flame catches, small at first. */
    private void begins(double now) {
        Arrays.fill(level, .4);
        Arrays.fill(share, 0);
        flares.clear();
        for (int i = 0; i < 2; i++) {
            steady[i] = new Steady();
            held[i] = null;
            waits[i] = false;
            fire[i] = hue.equals("auto") ? "candle" : hue;
            turning[i] = stays[i] = 0;
        }
        shade = 1;
        sunk = red = 0;
        stirred = now;
    }

    /** Whether nothing has happened for so long that it breathes. */
    private boolean resting(double now) {
        return asleep && to.contains("him") || full < 0 && now - stirred >= REST - .5 && to.contains("rest");
    }

    /** What the two lamps would show now, in to. true: something still moves. */
    private boolean burns(double now, double gone, double[][] to) {
        boolean still = still(), gives = this.to.contains("looks"), lost = gives && (look.equals("again") || cut && !still), low = still || flares.isEmpty() && resting(now), moves = false;
        double much = new double[] {.4, .7, 1, 1.35, 1.8}[wild - 1];
        if (still) flares.clear();
        for (Iterator<Flare> i = flares.iterator(); i.hasNext(); ) if (now - i.next().at > 9000) i.remove();
        // down into the breath, and out of it: slowly there, and quickly back when somebody comes
        // over a game it stands still on its lowest step, and nothing moves in it: whatever flickers at the edge of the eye costs something there. Is the line lost, the game stands too, and it gets redder, once and slowly
        double high = still ? top : asleep ? .6 : lost ? .75 : 1, stands = lost ? .42 : DEEP, sways = still ? 0 : 1, reds = lost ? 1 : 0;
        double out = still && !this.to.contains("game") ? 0 : 1;
        shade = shade < out ? Math.min(out, shade + gone / HANDS) : Math.max(out, shade - gone / HANDS);
        if (low && sunk == 0) {
            phase = 0;
            top = still ? 1 : high;
            sway = sways;
            hush = stands;
            red = reds;
        } else {
            double k = 1 - Math.exp(-gone / (still ? 1100 : 700));
            top = near(top, high, k, .004);
            sway = near(sway, sways, still ? 1 - Math.exp(-gone / 500) : k, .01);
            hush = near(hush, stands, k, .004);
            red = near(red, reds, k, .01);
            if (!still) phase += gone / breath();
        }
        boolean calls = false;                          // a letter catches just now: the breath doesn't rise first, only to go down again for it
        for (int side = 0; side < 2; side++) calls |= catches(side) > .6 && (share[side] <= .6 || !head[side].equals(of));
        if (low) sunk = Math.min(1, sunk + gone / 1500);
        else if (!calls) sunk = Math.max(0, sunk - Math.min(gone, ROUND) / 400);
        pure = sunk == 1 && (still || top == high) && sway == sways && hush == stands && red == reds;
        boolean[] busy = new boolean[flares.size()];
        for (int side = 0; side < 2; side++) {
            double goal = 1, burnt = catches(side);
            if (this.to.contains("candles")) {
                double d = stand[side] - 1;            // a real one ducks deeper than it leaps, to about .57 and 1.16 of its light
                goal = Math.max(.3, Math.min(1.5, 1 + d * much * (d < 0 ? 1.85 : .65)));
            }
            if (this.to.contains("files")) {
                if (full >= 0) goal *= (.42 + ease(full / .85) - .35 * ease((full - .85) / .15)) * (.75 + .25 * Math.min(1, more[side]));          // paper: an ember that catches, flares, and sinks when it's eaten up. Most of it in the hand that holds it
                else goal += .45 * more[side];
            }
            // a flame is quick, and what catches begins small
            level[side] = near(level[side], goal, 1 - Math.exp(-gone / (level[side] < .3 * goal ? 420 : new double[] {260, 120, 60}[quick - 1])), .008);
            if (!head[side].equals(of) && share[side] < .04) head[side] = of;
            share[side] = near(share[side], head[side].equals(of) ? burnt : 0, 1 - Math.exp(-gone / 160), .02);
            boolean coloured = share[side] != (head[side].equals(of) ? burnt : 0) || !head[side].equals(of) && burnt > 0;
            pure &= share[side] == 0 && !coloured;
            moves |= level[side] != goal && sunk < 1 || coloured;
            // what happens lies on top
            double times = 1, add = 0;
            String whom = "";
            for (int i = 0; i < flares.size(); i++) {
                Flare f = flares.get(i);
                double u = now - f.at, a = 0, m = 1;
                switch (f.what) {
                    case "move":                        // as the candle on the screen that shows where one is: carried down it's drawn out, carried up it ducks. To the side: there it stands up, on the other side it ducks
                        double hold = Math.max(0, f.until - f.at - 130), k = hill(u, 130, hold, 210);
                        boolean ducks = f.way.equals("up") || f.way.equals(side == 0 ? "right" : "left");
                        a = ducks ? .08 * much * hill(u - hold - 230, 140, 0, 260) : .26 * much * k;
                        m = ducks ? 1 - Math.min(.5, .28 * much) * k : 1;
                        busy[i] |= u < 130 + hold + 1000;
                        break;
                    case "send":
                        boolean first = side == (f.way.equals("back") ? 1 : 0);
                        double h = hill(u - f.lead - (first ? .1 : .8) * f.over, .28 * f.over, .26 * f.over, .3 * f.over);
                        a = (f.lead > 0 ? 1.6 : .9) * h;
                        m = f.lead > 0 ? 1 - .9 * hill(u, 150, f.lead + 1.3 * f.over - 150, .3 * f.over) : 1 - .7 * hill(u - (first ? .1 * f.over : 0), .2 * f.over, first ? .5 * f.over : .7 * f.over, .3 * f.over);
                        double since = u - f.lead - (first ? 0 : .7) * f.over;
                        if (!f.head.isEmpty() && since >= 0 && (h > .3 || since < .3 * f.over)) whom = f.head;
                        busy[i] |= u < f.lead + (f.lead > 0 ? 3 : 2.6) * f.over;
                        break;
                    case "asks":                        // it ducks, as in a draught from the door, and stands up
                        m = 1 - .6 * hill(u, 130, 40, 120);
                        a = .8 * much * hill(u - 210, 120, 160, 420);
                        busy[i] |= u < 3000;
                        break;
                    case "fails":                       // it has no air: it shrinks, hangs on for a moment, and dies down to the embers. Then it catches again
                        double left = u < 260 ? 1 - .5 * ease(u / 260) : u < 560 ? .5 : Math.max(.07, .5 * Math.exp(-(u - 560) / 500));
                        m = u < 2000 ? left : .07 + .93 * ease((u - 2000) / 1200) + .16 * hill(u - 2700, 400, 0, 350);
                        busy[i] |= u < 5200;
                        break;
                    case "lost":                        // blown out: the flame is gone at once, the embers go on for two seconds. Then it catches, small at first
                        m = u < 2600 ? Math.max(.07, u < 160 ? 1 - .45 * ease(u / 160) : .55 * Math.exp(-(u - 160) / 1250)) : .07 + .93 * ease((u - 2600) / 1200) + .16 * hill(u - 3300, 400, 0, 350);
                        busy[i] |= u < 5800;
                        break;
                    default:                            // "rises": he gets up, and it swells with him
                        a = .5 * much * hill(u, 420, 80, 420);
                        busy[i] |= u < 3300;
                }
                add += a;
                times *= m;
            }
            double v = Math.max(DEEP, level[side] * times + add);
            String ours = hue.equals("auto") ? "candle" : hue, next = fire[side];
            String burning = !hue.equals("auto") ? hue : !whom.isEmpty() ? whom : !low && share[side] > (fire[side].equals(head[side]) ? .3 : .6) ? head[side] : ours;
            double[] c = glow(burning, v);
            if (sunk > 0 && burning.equals(ours)) c = between(c, breathes(phase - side * APART / breath()), sunk);
            double turned = 0;
            Boolean may = null;                         // whether the brake lets it. While it turns over nobody is asked: it doesn't stop halfway
            if (held[side] == null || fire[side].equals(burning)) stays[side] = 0;
            if (held[side] == null) next = burning;
            else if (whom.isEmpty() && !burning.equals(ours) && turning[side] == 0 && stays[side] < STAYS) {        // a letter that catches is in no hurry: down first, and a moment there, or one only sees it get brighter
                if (fire[side].equals(burning)) next = burning;
                else {
                    moves = true;
                    pure = false;
                    c = glow(fire[side], DEEP);
                    if (weighs(held[side]) <= 1.05 * weighs(c)) stays[side] += gone;
                }
            } else if (!fire[side].equals(burning)) {        // another one burns there now
                moves = true;
                pure = false;
                double was = weighs(held[side]), gate = Math.max(GATE, Math.max(weighs(glow(fire[side], DEEP)), weighs(glow(burning, DEEP))));
                boolean leaps = strongest(glow(fire[side], DEEP)) + strongest(glow(burning, DEEP)) == 2;      // between red and blue lies violet, so there it's one step, and only the colour is another one
                double least = weighs(glow(burning, DEEP));
                if (turning[side] == 0 && was > gate * 1.05) c = weighing(glow(fire[side], DEEP), gate);
                else if (leaps && was < least * (1 - HOP)) c = weighing(glow(fire[side], DEEP), least * (1 - HOP) * 1.02);
                else if (leaps) {
                    c = weighing(glow(burning, DEEP), Math.max(was, least));
                    may = steady[side].may(eye(c), now);
                    next = burning;
                } else if (turning[side] == 0 && was < least * (1 - HOP) * (1 - HOP) * .98) c = weighing(glow(fire[side], DEEP), least * (1 - HOP) * (1 - HOP));       // green's last ember is far lighter than a red one. So it catches in its own colour first, or it would have to turn over slowly, and that's khaki
                else {
                    if (turning[side] == 0) begun[side] = was;
                    double step = TURNOVER;
                    do {
                        turned = Math.min(1, turning[side] + step);
                        c = turns(fire[side], burning, begun[side], turned);
                        step /= 1.25;
                    } while (Math.abs(weighs(c) - was) > HOP * Math.max(weighs(c), was) && step > .04);
                    may = turning[side] > 0 || steady[side].may(eye(turns(fire[side], burning, begun[side], 1)), now);
                    if (turned > .99) {
                        next = burning;
                        turned = 0;
                    }
                }
            }
            if (held[side] != null && may == null) {      // nothing hops: it walks there, also when it has been made to wait
                double was = weighs(held[side]), far = 0;
                for (int i = 0; i < 3; i++) far += DIM[i] * Math.abs(c[i] - held[side][i]);
                double hop = waits[side] ? SOFT : HOP, k = hop * was / (weighs(c) > was ? 1 - hop : 1) / Math.max(1e-9, far);
                if (k >= 1) waits[side] = false;
                else {
                    double[] there = c;
                    c = held[side].clone();
                    mix(c, there, k);
                    moves = true;
                    pure = false;
                }
            }
            double most = Math.max(c[0], Math.max(c[1], c[2]));
            if (most < LOW) for (int i = 0; i < 3; i++) c[i] *= LOW / most;           // between two colours there's less of each
            if (may != null ? may : steady[side].may(eye(c), now)) {
                to[side] = held[side] = c;
                fire[side] = next;
                turning[side] = turned;
            }
            else {
                to[side] = held[side];
                waits[side] = true;                     // when it may again it goes on softly: a flame that was held back doesn't snap
                moves = true;
            }
        }
        for (int i = flares.size() - 1; i >= 0; i--) if (!busy[i]) flares.remove(i);
        return moves || shade != out || sunk > 0 && sunk < 1 || low != sunk > 0 || sunk > 0 && !pure || !flares.isEmpty();
    }

    private double breath() {
        return BREATH[quick - 1] * (asleep ? SLOWER : 1);
    }

    /** The breath at this place in it: 0 and 1 are above, a half is below. Even for the eye, so it goes in parts of what is there, not in equal steps. */
    private double[] breathes(double phase) {
        double v = Math.pow(DEEP * Math.pow(top / DEEP, .5 + .5 * Math.cos(2 * Math.PI * phase)), sway) * Math.pow(hush, 1 - sway);
        String fire = hue.equals("auto") ? "candle" : hue;
        double[] c = glow(fire, v);
        if (red > 0 && fire.matches("candle|gold")) mix(c, glow("ember", v), red);
        return c;
    }

    /** Only the breath is left, so it's known beforehand when one of the two shows something else: nobody has to look until then. */
    private double next(double now) {
        if (sway == 0) return -1;
        for (int n = 1; n < 60; n++) for (int side = 0; side < 2; side++) if (whole(breathes(phase + (n * FRAME - side * APART) / breath())) != whole(told[side]) && differs(breathes(phase + (n * FRAME - side * APART) / breath()), told[side])) return n * FRAME;
        return 60 * FRAME;
    }

    private static double near(double v, double goal, double step, double enough) {
        v += (goal - v) * step;
        return Math.abs(goal - v) < enough ? goal : v;          // the last bit isn't crept
    }

    /** From one to the other in parts, as an eye sees light. */
    private static double[] between(double[] a, double[] b, double k) {
        double[] c = new double[3];
        for (int i = 0; i < 3; i++) c[i] = Math.exp(Math.log(Math.max(.1, a[i])) * (1 - ease(k)) + Math.log(Math.max(.1, b[i])) * ease(k));
        return c;
    }

    // ---------------------------------------------------------------- the lamps

    /** What the three lamps would show, 0 to 255 but not in whole numbers, for a flame of this height: 1 is a candle that stands still, DEEP the last ember. The hotter the yellower, and what goes out goes red first. */
    double[] glow(String fire, double v) {
        double much = .2 + .8 * Math.pow((bright - 1) / 9., 1.6), calm = 255 * .58 * much, low = Math.max(LOW, DEEP * calm);
        double m = v >= 1 ? 255 * Math.min(1, .58 * v) * much : low * Math.pow(calm / low, Math.max(0, 1 - Math.log(v) / Math.log(DEEP)));
        double[] c = light(fire, v);
        double most = Math.max(c[0], Math.max(c[1], c[2]));
        for (int i = 0; i < 3; i++) c[i] *= m / most;
        return c;
    }

    /**
     * In whole numbers. Down where the owner has it the lamps know only few steps: green from 2 to 1 is half of it, and that was seen as a flicker. So what rounding takes from the weak lamps the strong one gets,
     * and the light stays the same while the colour goes one step on.
     */
    static int whole(double[] c) {
        int s = strongest(c), out = 0;
        double owed = 0;
        long[] n = new long[3];
        for (int i = 0; i < 3; i++) if (i != s) owed += DIM[i] * (c[i] - (n[i] = Math.round(c[i])));
        n[s] = Math.max(Math.round(Math.min(c[s], LOW)), Math.round(c[s] + Math.max(-3, Math.min(3, owed / DIM[s]))));
        for (int i = 0; i < 3; i++) out = out << 8 | (int) Math.max(0, Math.min(255, n[i]));
        return out;
    }

    /** On the way from the embers of one fire to those of another: how far, 0 to 1. For the eye it stays as light as it was, or gets as light as the new embers have to be. */
    private double[] turns(String from, String to, double light, double k) {
        double[] old = weighing(glow(from, DEEP), light), c = glow(to, DEEP);
        double end = weighs(c) * Math.max(1, eye(old) / eye(c));
        c = weighing(c, 1);
        mix(c, weighing(old, 1), 1 - k);
        double grey = Math.min(c[0], Math.min(c[1], c[2])) * (k < 1 ? 1 : 0);
        for (int i = 0; i < 3; i++) c[i] -= grey;        // what all three lamps have in common is grey, and grey makes orange brown
        c = weighing(c, Math.pow(light, 1 - k) * Math.pow(end, k));
        double most = Math.max(c[0], Math.max(c[1], c[2]));
        return most < LOW ? weighing(c, weighs(c) * LOW / most) : c;
    }

    private static int strongest(double[] c) {
        return c[0] >= c[1] && c[0] >= c[2] ? 0 : c[1] >= c[2] ? 1 : 2;
    }

    private static double eye(double[] c) {
        return (EYE[0] * c[0] + EYE[1] * c[1] + EYE[2] * c[2]) / 255;
    }

    /** The same colour, as light or as dark as that. */
    private static double[] weighing(double[] c, double weight) {
        double k = weight / weighs(c);
        for (int i = 0; i < 3; i++) c[i] *= k;
        return c;
    }

    private static double weighs(double[] c) {
        return Math.max(.01, DIM[0] * c[0] + DIM[1] * c[1] + DIM[2] * c[2]);
    }

    /** Whether an eye has anything of the difference. */
    private static boolean differs(double[] a, double[] b) {
        double all = 0;
        for (int i = 0; i < 3; i++) all += DIM[i] * Math.abs(a[i] - b[i]);
        return all >= STEP * weighs(b);
    }

    private static void mix(double[] a, double[] b, double k) {
        for (int i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k;
    }

    static double[] light(String fire, double v) {
        double[][] t = LIGHT.get(fire);
        int i = v < HEAT[1] ? 0 : v < HEAT[2] ? 1 : 2;
        double k = ease((v - HEAT[i]) / (HEAT[i + 1] - HEAT[i]));
        double[] out = t[i].clone();
        mix(out, t[i + 1], k);
        return out;
    }
}
