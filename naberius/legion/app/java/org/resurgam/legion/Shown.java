package org.resurgam.legion;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicBoolean;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Somebody looks at this device's screen: the PC says who and where, the owner here says yes, then this one calls and shows itself. One at a time, never
 * without the sign, and when the line ends, everything ends. Knows nothing of Android: the screen itself is a Scene.
 */
final class Shown {
    interface Home {
        Scene scene();

        /** For the pages here: {state: none, asking, on; by, words}. */
        void shown(JSONObject state);

        String kept(String name);

        void log(String words);
    }

    private static final int ASK = 60000, LATE = 150, FIRST = 1000, AGAIN = 60000;     // ms: for a yes; a picture may be under way, and at the beginning; how long a broken line is remembered
    private static final int GOODBYE = 1000;            // ms: so long the word may take that it's over
    private static final int CROWD = 3;                 // so many under way are no jam, however old they are: a decoder may keep one back until the next one comes, through a whole still moment
    private final Line line;
    private final ExecutorService hands;
    private final Home home;
    private final Set<String> known = new LinkedHashSet<>();
    private volatile One now;
    private volatile String broke = "";                 // who saw this screen when the line broke, and when (ms)
    private volatile long brokeAt;
    private volatile JSONObject told = Text.object("state", "none");

    Shown(Line line, ExecutorService hands, Home home) {
        this.line = line;
        this.hands = hands;
        this.home = home;
    }

    /** Whether the owner lets others look at all. */
    boolean open() {
        return !home.kept("shown").equals("off");
    }

    JSONObject state() {
        return told;
    }

    boolean busy() {
        return now != null;
    }

    /** What the PC said in its news. Each look comes once. */
    synchronized void take(JSONArray sights) {
        for (int i = 0; i < sights.length(); i++) {
            JSONObject s = sights.optJSONObject(i);
            String id = s == null ? "" : s.optString("id");
            if (!id.matches("[0-9a-f]{32}")) continue;
            One n = now;
            if (s.optBoolean("over")) {
                if (n != null && n.id.equals(id)) n.finish("left", false);
                continue;
            }
            if (!known.add(id)) continue;
            while (known.size() > 50) known.remove(known.iterator().next());
            if (s.optDouble("age") > 60) continue;
            if (n != null) n.finish("taken", false);
            final One one = now = new One(id, s);
            hands.execute(one::run);
        }
    }

    /** The owner here has had enough. */
    void end() {
        One n = now;
        if (n != null) n.finish("stopped", true);
    }

    private static String your(String head) {
        return "your " + (head.equals("box") ? "PC" : head.equals("go") ? "Go" : "Thor");
    }

    private final class One implements Scene.Hears, Ray.Ear {
        final String id, by;
        private final JSONObject sight, can;
        private final Halt halt = new Halt();
        private final AtomicBoolean over = new AtomicBoolean();
        private final Scene scene = home.scene();
        private final Object pressing = new Object();   // what is pressed over there comes before the end, or not at all: nobody would lift it any more
        private volatile Ray ray;
        private boolean yes, going, held, resting;
        private byte[] room = new byte[1 << 18];
        private final ArrayDeque<long[]> way = new ArrayDeque<>();      // sent and not yet seen over there: the picture's time, and when it left (ms)
        private long begun, heldSince, calm;            // ms
        private final Tally tally;
        private int most, rate, area = 1920 * 1080;
        private String quality = "even";

        One(String id, JSONObject sight) {
            this.id = id;
            this.sight = sight;
            by = sight.optString("by");
            can = sight.optJSONObject("can") == null ? new JSONObject() : sight.optJSONObject("can");
            tally = new Tally("Thor shown to " + your(by), true);
        }

        private void tell(String state, String words) {
            if (now != this) return;
            home.shown(told = Text.object("state", state, "by", by, "words", words));
        }

        private void say(JSONObject what) {
            try {
                line.ask("POST", "/sight/" + id, what, 8, new Halt());
            } catch (Away | No e) {
                // it notices by itself
            }
        }

        void run() {
            String why = "broken";
            try {
                say(Text.object("state", "coming"));
                if (!open()) {
                    finish("refused", true);
                    return;
                }
                boolean again = broke.equals(by) && System.nanoTime() / 1000000 - brokeAt < AGAIN;      // a new line is a new look, and Android asks for each
                broke = "";
                tell("asking", again ? "The line to " + your(by) + " broke. Android asks once more, because every look needs your yes." : "Your" + your(by).substring(4) + " wants to see this screen.");
                hands.execute(() -> say(Text.object("state", "asking")));
                scene.ask(your(by), this);
                synchronized (this) {
                    for (long end = System.nanoTime() + ASK * 1000000L, left; !yes && !over.get() && (left = (end - System.nanoTime()) / 1000000) > 0; ) wait(left);
                    if (!yes) why = "late";
                }
                if (over.get() || !yes) return;
                Road road = home.kept("sparing").equals("off") ? null : new Road(line, hands, halt, home.kept("lan"), scene.costs());
                byte[] key = Ray.open(line.key(), id, "app", sight.optString("seal"));
                String at = sight.optString("at"), host = by.equals("box") ? line.host() : at.substring(0, Math.max(0, at.lastIndexOf(':')));
                int port = by.equals("box") ? line.port() : Integer.parseInt(at.substring(host.length() + 1));
                if (!Line.inside(host) && !(Line.alone && host.equals("127.0.0.1"))) throw new IOException("address");
                why = "unreached";
                Ray r = Ray.call(host, port, id, key, by.equals("box") ? "/sight/line?id=" + id : "", halt);
                ray = r;
                why = "broken";
                String thin = road == null ? "" : road.why();
                boolean less = thin != null && !thin.isEmpty() && !home.kept("sparing").equals("off");
                tell("on", "Seen on " + your(by) + "." + (less ? " " + thin + ", so the picture uses less." : ""));
                hands.execute(this::clock);
                synchronized (this) {
                    going = true;
                    if (less) quality = "quick";       // until the other one wishes for something else
                    rate = most = kbps();
                }
                tally.asked(can.optInt("w", 1920), can.optInt("h", 1080), can.optInt("fps", 60), rate);
                scene.go(can, rate);                    // only now, when the other one has proven itself
                r.hear(this);
            } catch (IOException | RuntimeException e) {
                if (!over.get()) home.log("shown: " + e.getClass().getSimpleName() + " " + why);
            } catch (InterruptedException e) {
                why = "stopped";
            } finally {
                finish(why, true);
            }
        }

        /** Once, whoever comes first. aloud: the other ends don't know it yet. */
        void finish(String why, boolean aloud) {
            synchronized (pressing) {
                if (!over.compareAndSet(false, true)) return;
                scene.end();
            }
            Ray r = ray;
            if (r != null && aloud && !why.equals("broken")) try {
                hands.submit(() -> {
                    r.say(Ray.WORD, Text.object("state", "bye", "why", why, "words", ""));
                    return null;
                }).get(GOODBYE, TimeUnit.MILLISECONDS);
            } catch (ExecutionException | TimeoutException | InterruptedException | RuntimeException e) {
                // gone already, or stuck: then closing it says so
            }
            halt.stop();
            if (r != null) r.close();
            if (r != null) home.log(tally.line() + " Ended: " + why + ".");
            if (r != null && why.equals("broken")) {
                brokeAt = System.nanoTime() / 1000000;
                broke = by;
            }
            synchronized (this) {
                notifyAll();
            }
            synchronized (Shown.this) {
                if (now == this) {
                    now = null;
                    home.shown(told = Text.object("state", "none"));
                }
            }
            if (aloud) hands.execute(() -> say(Text.object("state", "over", "why", why)));
        }

        // ------------------------------------------------------------ from here

        @Override public synchronized void yes() {
            yes = true;
            notifyAll();
        }

        @Override public void ended(String why) {
            hands.execute(() -> finish(why, true));
        }

        private void send(int kind, int flags, long us, byte[] data, int size) {
            Ray r = ray;
            if (r == null || over.get()) return;
            try {
                r.say(kind, flags, us, data, 0, size);
            } catch (IOException e) {
                r.close();                              // hear() notices, and ends it
            }
        }

        private void send(int kind, JSONObject what) {
            byte[] b = Text.bytes(what.toString());
            send(kind, 0, 0, b, b.length);
        }

        @Override public void shape(String codec, int w, int h, int fps, boolean sound, JSONArray steer) {
            send(Ray.SHAPE, Text.object("codec", codec, "w", w, "h", h, "fps", fps, "turn", 0, "sound", sound, "steer", steer, "where", "top"));
            tally.got(codec, w, h);
            synchronized (this) {
                area = w * h;
                if (most != (most = kbps())) scene.rate(rate = most);
            }
        }

        /** One after the other, from the thread of the encoder. */
        @Override public void picture(ByteBuffer data, boolean key, long us) {
            int size = data.remaining();
            if (size > room.length) room = new byte[size * 2];
            data.get(room, 0, size);
            tally.came(us, size);
            synchronized (this) {                       // before it goes: the answer may be here sooner than this thread
                long t = System.nanoTime() / 1000000;
                if (begun == 0) begun = t;
                way.add(new long[] {us, t});
            }
            send(Ray.PICTURE, key ? 1 : 0, us, room, size);
            synchronized (this) {
                long t = System.nanoTime() / 1000000;
                if (held || way.size() <= CROWD || t - way.peek()[1] <= (t - begun < 2 * FIRST ? FIRST : LATE)) return;
                held = true;                            // many are under way, and the oldest one for too long: nothing new until it has arrived, and less from then on
                heldSince = calm = t;
                rate = Math.max(most / 8, rate * 7 / 10);
                tally.held(true);
            }
            scene.hold(true);
            scene.rate(rate);
        }

        @Override public void sound(byte[] opus, int size, long us) {
            tally.sound(480);
            send(Ray.SOUND, 0, us, opus, size);
        }

        @Override public void word(String state, String words) {
            send(Ray.WORD, Text.object("state", state, "words", words));
        }

        private int kbps() {
            int full = quality.equals("sharp") ? 24000 : quality.equals("quick") ? 5000 : 12000;
            return (int) Math.max(1500, full * (double) area / (1920 * 1080));
        }

        private void clock() {
            for (int n = 1; !halt.on(); n++) {
                if (n % 50 == 1) say(Text.object("state", "on"));
                halt.sleep(200);
                boolean go = false, more = false;
                synchronized (this) {
                    long t = System.nanoTime() / 1000000;
                    if (held && !resting && t - heldSince > 1000) go = true;    // the last ones were lost over there: then that never comes
                    if (!held && rate < most && t - calm > 2500) {
                        rate = Math.min(most, rate * 5 / 4);
                        calm = t;
                        more = true;
                    }
                }
                if (go) free(true);
                if (more) scene.rate(rate);
            }
        }

        private void free(boolean key) {
            synchronized (this) {
                if (!held || resting) return;
                held = false;
                tally.held(false);
                if (key) way.clear();
                calm = System.nanoTime() / 1000000;
            }
            scene.hold(false);
            if (key) scene.key();
        }

        // ------------------------------------------------------------ from the other side

        private void pressed(int kind, ByteBuffer b, byte[] data, int size) {
            synchronized (pressing) {
                if (over.get()) return;
                if (kind == Ray.TEXT) scene.type(new String(data, 0, size, StandardCharsets.UTF_8));
                if (kind == Ray.KEY && size == 3) scene.press(b.getShort() & 0xffff, b.get() != 0);
                while (kind == Ray.POINT && b.remaining() >= 6) {
                    int what = b.get() & 255, finger = b.get() & 255, x = b.getShort() & 0xffff, y = b.getShort() & 0xffff;
                    if (what < 4) scene.touch(what, finger, x, y);
                }
            }
        }

        @Override public void got(int kind, int flags, long time, byte[] data, int size) throws IOException {
            ByteBuffer b = ByteBuffer.wrap(data, 0, size);
            switch (kind) {
                case Ray.PING:
                    send(Ray.ECHO, 0, 0, data, size);
                    break;
                case Ray.SEEN:
                    if (size != 8) break;
                    boolean free;
                    synchronized (this) {
                        long t = b.getLong();
                        tally.seen(t);
                        while (!way.isEmpty() && way.peek()[0] <= t) way.poll();
                        free = held && (way.isEmpty() || System.nanoTime() / 1000000 - way.peek()[1] < LATE / 2);
                    }
                    if (free) free(false);
                    break;
                case Ray.POINT:
                case Ray.KEY:
                case Ray.TEXT:
                    pressed(kind, b, data, size);
                    break;
                case Ray.WISH:
                    wish(data, size);
                    break;
                case Ray.BYE:
                    finish("left", true);
                    throw new IOException("bye");
                default:                                // a pad or a mouse: Android lets no app be one
            }
        }

        private void wish(byte[] data, int size) throws IOException {
            JSONObject w;
            try {
                w = new JSONObject(new String(data, 0, size, StandardCharsets.UTF_8));
            } catch (JSONException e) {
                throw new IOException("json");
            }
            if (w.optBoolean("key")) scene.key();
            if (w.has("sound")) scene.hush(!w.optBoolean("sound"));
            if (w.optString("quality").matches("sharp|even|quick")) {
                synchronized (this) {
                    quality = w.optString("quality");
                    most = rate = kbps();
                }
                scene.rate(rate);
            }
            if (w.has("rest")) {
                boolean rest = w.optBoolean("rest");
                synchronized (this) {
                    if (rest == resting) return;
                    resting = rest;
                    held = true;
                }
                if (rest) scene.hold(true);
                else free(true);
            }
        }
    }
}
