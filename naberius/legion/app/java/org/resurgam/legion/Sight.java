package org.resurgam.legion;

import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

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
    }

    /** What an app says to the PC every so often while it looks, and how long a broken line is tried again. */
    private static final int STILL = 10000, AGAIN = 10000, QUICK = 5000;
    /** So long a PC may take to wake up, and what's on it may take after that. */
    static int WAKE = 100000, STIR = 30000;
    private static final String LOOK = "You can look, but not touch yet. On the PC, on Apollo's page, pick Thor under the devices and allow it everything.";
    private static final String COSTS = "This line costs data, so the picture begins with \"fastest\". You can choose another one below.", FAR = "The way to your PC is long, so the picture begins with \"fastest\". You can choose another one below.";
    /** From so many ms to the PC and back on it's a long way; and so often, so far apart, it is asked before that is believed. */
    static int LONG = 25, KNOCKS = 5, APART = 200;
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

    /** {quality: "sharp" "even" "quick", sound: true, loud: false}. */
    void set(JSONObject w) {
        Look l = now;
        if (w.optString("quality").matches("sharp|even|quick") && !w.optString("quality").equals(l == null ? quality() : l.quality())) {
            home.keep("sharp", w.optString("quality").equals("even") ? "" : w.optString("quality"));
            if (l != null) l.chosen();
        }
        if (w.has("sound")) {
            home.keep("mute", w.optBoolean("sound") ? "" : "1");
            if (l != null) l.wish(Text.object("sound", w.optBoolean("sound")));
        }
        if (w.has("loud")) home.keep("loud", w.optBoolean("loud") ? "1" : "");
        if (l != null) l.again();
    }

    // ---------------------------------------------------------------- what is pressed here

    private int buttons, lx, ly, rx, ry, lt, rt, held, clicked;

    /** Everything at once, each time something changes. The numbers of the buttons are those of the line; up and left are negative. */
    synchronized void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
        if (buttons == this.buttons && lx == this.lx && ly == this.ly && rx == this.rx && ry == this.ry && lt == this.lt && rt == this.rt) return;
        this.buttons = buttons;
        this.lx = lx;
        this.ly = ly;
        this.rx = rx;
        this.ry = ry;
        this.lt = lt;
        this.rt = rt;
        Look l = now;
        if (l != null && l.on) l.pad();
    }

    /** x and y: 0 to 65535 over the picture. what: as in the line (0 finger down, 1 moves, 2 up, 3 all up, 8 mouse, 9 to 14 its buttons). */
    void point(int what, int finger, int x, int y) {
        Look l = now;
        if (l != null && l.on) l.point(what, finger, Math.max(0, Math.min(65535, x)), Math.max(0, Math.min(65535, y)));
    }

    /** what 0: the pointer moves by so much. 1: the wheel, in 1/120. */
    void roll(int what, int x, int y) {
        Look l = now;
        if (l != null && l.on && (x != 0 || y != 0)) l.roll(what, Math.max(-32000, Math.min(32000, x)), Math.max(-32000, Math.min(32000, y)));
    }

    /** A button of the mouse, wherever its pointer is now. button: 0 left, 1 right, 2 middle. */
    void click(int button, boolean down) {
        Look l = now;
        if (l != null && l.on) l.click(button, down);
    }

    void key(int code, boolean down) {
        Look l = now;
        if (l != null && l.on) l.key(code, down);
    }

    void text(String words) {
        Look l = now;
        if (l != null && l.on) l.text(words);
    }

    /** Nothing stays pressed over there. */
    synchronized void loose() {
        pad(0, 0, 0, 0, 0, 0, 0);
        point(3, 0, 0, 0);
        for (int code : new int[] {42, 54, 29, 97, 56, 100, 125, 126}) if ((held & Codes.with(code)) != 0) key(code, false);
        for (int b = 0; b < 3; b++) if ((clicked >> b & 1) != 0) click(b, false);
        held = 0;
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

    /** Whether this device is in the PC's own Wi-Fi: then the way is never a long one, however slowly a PC answers that has just been asleep. */
    static boolean near(String lan) {
        InetAddress own = lan.matches("\\d{1,3}(\\.\\d{1,3}){3}") ? Line.way(lan) : null;
        return own != null && own.getHostAddress().replaceAll("\\d+$", "").equals(lan.replaceAll("\\d+$", ""));
    }

    // ---------------------------------------------------------------- one look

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
        private volatile String thin;                   // why this look begins with less. "": it doesn't. Nothing: not known yet
        private volatile java.util.concurrent.Future<Long> knocks;
        private boolean poor, sound, broke, fingers, fresh, needs, came, renew;
        private Apollo ours;                            // we have begun the desktop there, so we end it
        private long began, awake;                      // when the picture came; when the PC was awake after it was called
        private boolean called;
        private volatile int anew;                              // how often the PC was asked once more since the line broke
        private JSONArray steer = new JSONArray();
        private volatile Ray ray;
        private long ear;
        private final short[] pcm = new short[5760 * 2];

        Look(String see, Lens lens) {
            this.see = see;
            this.lens = lens;
        }

        /** It begins with less than the owner has set, because of the line. */
        private boolean less() {
            String t = thin;
            return t != null && !t.isEmpty();
        }

        String quality() {
            return less() ? "quick" : Sight.this.quality();
        }

        /** The owner has chosen a quality: then that counts, whatever the line is like. */
        void chosen() {
            synchronized (this) {
                if (less()) free = true;
                thin = "";
            }
            sharper();
        }

        /** Once for each look: whether it goes over a line that costs data, or a long one to the PC. The second takes a moment, and the rest goes on meanwhile. */
        private void weigh() {
            if (thin != null) return;
            if (!sparing() || Sight.this.quality().equals("quick")) {
                thin = "";
                return;
            }
            if (lens.costs()) {
                thin = free ? "" : COSTS;
                return;
            }
            boolean near = near(home.kept("lan"));
            if (near) free = false;
            if (near || !see.equals("box")) {
                thin = "";
                return;
            }
            final Halt halt = round;
            knocks = hands.submit(() -> knock(halt));
        }

        /** What the knocks have said, just before it has to be known. A PC that didn't answer isn't far: it sleeps, and the next try asks again. */
        private void settle() {
            java.util.concurrent.Future<Long> f = knocks;
            if (thin != null || f == null) return;
            long best = -1;
            try {
                best = f.get(KNOCKS * (APART + 1000L), java.util.concurrent.TimeUnit.MILLISECONDS);
            } catch (InterruptedException | java.util.concurrent.ExecutionException | java.util.concurrent.TimeoutException e) {
                // not known, so it begins as at home
            }
            synchronized (this) {
                if (thin != null || best < 0) return;
                if (best < LONG) free = false;
                thin = best < LONG || free ? "" : FAR;
            }
        }

        /** How many ms a knock at the PC's door takes at best; -1: nobody opened. One alone would call a Wi-Fi far that dozes, or a tunnel that hasn't found the short way yet. */
        private long knock(Halt halt) {
            long best = -1;
            for (int i = 0; i < KNOCKS && (best < 0 || best >= LONG); i++) {
                if (i > 0) halt.sleep(APART);
                if (halt.on()) return -1;
                long t = System.nanoTime();
                try (java.net.Socket s = new java.net.Socket()) {
                    s.connect(new java.net.InetSocketAddress(line.host(), line.port()), 1000);
                } catch (IOException | IllegalArgumentException e) {
                    return -1;
                }
                long ms = (System.nanoTime() - t) / 1000000;
                best = best < 0 ? ms : Math.min(best, ms);
            }
            return best;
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
            if (now != this) return;
            JSONObject s = Text.object("see", see, "state", state, "why", why, "words", words, "note", note.isEmpty() && on && less() && sparing() ? thin : note, "digits", digits, "engine", engine, "codec", codec, "where", where, "w", w, "h", h, "fps", fps, "steer", steer, "sound", sound && home.kept("mute").isEmpty(),
                    "quality", quality(), "loud", home.kept("loud").equals("1"), "poor", poor);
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
                    broke = needs = renew = came = false;
                    note = "";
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
                String last = tally.line() + " Ended: " + (halt.on() ? "left" : renew ? "another quality" : why) + ".";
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
            if (ours != null) quit(ours);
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
                    if (why.equals("broken") || why.equals("unreached") && came) stop();       // tried once more, if there is still time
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
            synchronized (this) {
                since = System.nanoTime();
                began = System.nanoTime() / 1000000;
                came = on = true;
            }
            tell("on", "", "");
            synchronized (Sight.this) {
                buttons = lx = ly = rx = ry = lt = rt = 0;
            }
        }

        /** Every second: an echo, the numbers, and now and then a word to the PC that we still look. */
        private void clock() {
            for (long n = 1; !halt.on(); n++) {
                halt.sleep(1000);
                if (halt.on()) return;
                Ray r = ray;
                if (r != null) try {
                    r.say(Ray.PING, System.nanoTime());
                } catch (IOException e) {
                    r.close();
                }
                numbers();
                String id = this.id;
                if (n % (STILL / 1000) == 0 && on && see.equals("box") && !id.isEmpty()) hands.execute(() -> {
                    try {
                        line.ask("POST", "/sight/" + id, Text.object("state", "on"), 5, halt);
                    } catch (Away | No e) {
                        // it says itself when it's over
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
            settle();
            if (less()) fps = Math.min(60, fps);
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
            if (!i.busy) ours = a.again(new Halt());
            tally.asked(w, h, fps, kbps(w, h, fps));
            number = -1;
            int wrong = Engine.begin(this, line.host(), i.version, i.gfe.isEmpty() ? null : i.gfe, url.isEmpty() ? null : url, i.codecs, w, h, fps, kbps(w, h, fps), 1184, formats, 1, (formats & Engine.HEVC) != 0, key, iv);
            long up = System.nanoTime();
            try {
                if (round.on()) return;
                if (wrong != 0) throw new IOException("engine");
                Engine.arrive(0xffff, 3);
                synchronized (this) {
                    fingers = (Engine.can() & 1) != 0;
                    steer = new JSONArray().put("pad").put("touch").put("mouse").put("keys").put("text");
                    where = "desktop";
                    if (i.rights >= 0 && (i.rights & Apollo.HANDS) == 0) note = LOOK;
                }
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

        private void quit(Apollo a) {
            hands.execute(() -> {
                try {
                    a.quit();                           // we have begun it: nobody else finds it in their way
                } catch (Away | No e) {
                    // then it waits there for the next look
                }
            });
        }

        private int kbps(int w, int h, int fps) {
            double much = w * (double) h / (1920 * 1080) * (fps > 60 ? 1 + (fps - 60) / 90.0 : fps / 60.0);
            return (int) Math.max(3000, Math.min(150000, much * (less() ? 8000 : quality().equals("sharp") ? 60000 : quality().equals("quick") ? 14000 : 30000)));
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
                r = Ray.await(door, id, key, 60, round);
            } finally {
                Halt.shut(door);
            }
            ray = r;
            fresh = true;
            r.say(Ray.WISH, Text.object("quality", quality(), "sound", home.kept("mute").isEmpty()));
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
                    synchronized (this) {
                        codec = s.optString("codec");
                        this.w = w;
                        this.h = h;
                        this.fps = fps;
                        where = s.optString("where").matches("desktop|game|top") ? s.optString("where") : "desktop";
                        steer = new JSONArray();
                        JSONArray may = Text.list(s, "steer");
                        for (int i = 0; i < Math.min(8, may.length()); i++) if (may.optString(i).matches("pad|touch|mouse|keys|text")) steer.put(may.optString(i));
                        sound = s.optBoolean("sound");
                    }
                    tally.got(codec, w, h);
                    if (other) {
                        lens.open(codec, w, h, fps, s.optInt("turn"));
                        needs = true;
                    }
                    if (fresh) tell("opening", "", "The tear opens.");
                    else again();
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
            if (r != null) try {
                r.say(Ray.SEEN, time);
            } catch (IOException e) {
                r.close();
            }
        }

        void wish(JSONObject what) {
            Ray r = ray;
            if (r != null) try {
                r.say(Ray.WISH, what);
            } catch (IOException e) {
                r.close();
            }
            else if (engine.equals("moonlight") && on && what.optBoolean("key")) Engine.key();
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
            if (this.number >= 0) tally.lost(number - this.number - 1);
            this.number = number;
            tally.came(us, size);
            return lens.room(size, key, us);
        }

        @Override public boolean sent(int size) {
            boolean taken = size > 0 && lens.sent(size);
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
            if (r != null) try {
                r.say(kind, data);
            } catch (IOException e) {
                r.close();
            }
        }

        void pad() {
            if (ray == null) {
                int m = 0;                              // Moonlight counts them in another order, and up is positive there
                int[] to = {0x1000, 0x2000, 0x4000, 0x8000, 0x100, 0x200, 0x20, 0x10, 0x400, 0x40, 0x80, 1, 2, 4, 8};
                for (int i = 0; i < to.length; i++) if ((buttons >> i & 1) != 0) m |= to[i];
                Engine.pad(m, lt, rt, lx, Math.min(32767, -ly), rx, Math.min(32767, -ry));
            } else if (may("pad")) send(Ray.PAD, ByteBuffer.allocate(14).putInt(buttons).putShort((short) lx).putShort((short) ly).putShort((short) rx).putShort((short) ry).put((byte) lt).put((byte) rt).array());
        }

        private int finger = -1;

        void point(int what, int which, int x, int y) {
            if (ray != null) {
                if (may(what > 7 ? "mouse" : "touch")) send(Ray.POINT, ByteBuffer.allocate(6).put((byte) what).put((byte) which).putShort((short) x).putShort((short) y).array());
                return;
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
            if (what > 8) Engine.clicks(what < 11 ? 1 : what < 13 ? 3 : 2, what % 2 == 1);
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
            synchronized (Sight.this) {
                clicked = down ? clicked | 1 << button : clicked & ~(1 << button);
            }
            if (ray == null) Engine.clicks(button == 0 ? 1 : button == 1 ? 3 : 2, down);
            else if (may("mouse")) send(Ray.ROLL, new byte[] {(byte) (2 + 2 * button + (down ? 0 : 1)), 0, 0, 0, 0, 0});
        }

        void key(int code, boolean down) {
            synchronized (Sight.this) {
                held = down ? held | Codes.with(code) : held & ~Codes.with(code);
            }
            if (ray != null) {
                if (may("keys")) send(Ray.KEY, ByteBuffer.allocate(3).putShort((short) code).put((byte) (down ? 1 : 0)).array());
            } else if (Codes.windows(code) != 0) Engine.types(Codes.windows(code), down, held);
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
