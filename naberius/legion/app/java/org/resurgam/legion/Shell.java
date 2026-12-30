package org.resurgam.legion;

import java.io.Closeable;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** What the pages can ask for, and what they hear. The contract is SHELL.md. Knows nothing of Android: that is behind Phone. */
final class Shell implements Carrier.Home {
    static final int VERSION = 3;
    static final String OLD = "The mother box needs an update first. On the PC, open Legion in the Start menu and pick Update.";
    private static final int HOLD = 50, MANY = 100;
    private static final long WATCH = 30 * 60 * 1000;           // so long it looks after what the owner has begun, when they have gone

    final Stage stage = new Stage();
    final Line line = new Line();
    final Turns turns = new Turns();
    final Far.All fars = new Far.All();
    final ExecutorService hands = Executors.newCachedThreadPool(r -> {
        Thread t = new Thread(r, "legion");
        t.setDaemon(true);
        return t;
    });
    /** Everything about the pages happens here, one after the other. Nothing on it waits for the network. */
    private final ScheduledExecutorService one = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "legion-pages");
        t.setDaemon(true);
        return t;
    });
    final Phone phone;
    final Files files;
    final Jobs jobs;
    final Carrier carrier;
    final Buttons buttons;
    final Sounds sounds;
    final Fresh fresh;
    final Sight sight;
    final Shown shown;
    final Fire fire;
    final Slips slips;
    volatile boolean veiled;                            // the page has something of its own over the picture: the hands are for that
    private String later = "";                          // whose screen was looked at when they went
    private long gone;
    private final AtomicBoolean beating = new AtomicBoolean();
    volatile boolean covered;                           // the last touch went through another app's window
    private volatile JSONObject facts;

    private volatile Halt listening;                             // the one long question, while the app is seen
    private Halt asking;                                         // the same as it's open just now: ended, it's only asked anew
    private String fed = "";                                     // whether this device charges, as the PC has heard it, and since when
    private long fedAt = -1000000;
    private boolean fedLater, powered;                           // powered: Android tells us when it changes
    static int apart = 15000;                                    // ms at least between two questions that are asked anew only for that. A battery at its limit can't decide
    private boolean quiet;                              // or while something the owner began here is still under way: then it asks with long pauses
    private volatile long left;                         // when they went
    private final Map<String, JSONObject> errands = new HashMap<>(), begun = new HashMap<>();      // of this device, not over yet · copies told to others from here
    private final Map<String, JSONObject[]> shares = new LinkedHashMap<>();    // what other apps gave, until the owner says where to: as the pages see it, and with the way to the files
    private final Map<Stage.Side, List<String>> rows = new HashMap<>();      // what was sent and waits for its turn in each page, in the page's own words (row.js)
    private final List<String> behind = new ArrayList<>();        // the same of pages that are gone, and of the app before this one: the next page that asks takes it over. Under rows
    private volatile boolean online;
    private boolean look = true, whole = true;
    private volatile String why = "";
    private String told = "";
    private volatile String round = "";                 // what Naberius's last way through the room cost, as the page has said it
    private final Map<String, Word> lately = new LinkedHashMap<>();         // what the PC's news told last of each copy
    private long turn;                                  // so many news with copies have come. Under lately
    String mac = "", lan = "";                          // the PC's, for waking it

    Shell(Phone phone, Files.Shelf shelf, Pictures pictures) {
        this.phone = phone;
        facts = phone.facts();
        slips = new Slips(phone, facts.optString("app"));
        files = new Files(line, turns, hands, shelf, pictures);
        sounds = new Sounds(shelf);
        phone.keep("volume", "");                       // up to 1.0.2, when 10 of 10 was as loud as 3 is now. Everybody begins at 7 again, so nobody gets a fright
        sounds.set(!phone.kept("sound").equals("off"), volume());
        jobs = new Jobs((job, when) -> all("copy", job, when));
        jobs.away(phone.kept("away"));
        try {
            JSONArray waits = Text.list(Text.parse(phone.kept("rows")), "rows");
            for (int i = 0; i < waits.length(); i++) behind.add(waits.optString(i));
        } catch (JSONException e) {
            // nothing waited
        }
        carrier = new Carrier(line, turns, hands, phone, jobs, this);
        Fire.Home ring = new Fire.Home() {
            @Override public String made(String name) {
                return phone.made(name);
            }

            @Override public String kept(String name) {
                return phone.kept(name);
            }

            @Override public void keep(String name, String value) {
                phone.keep(name, value);
            }

            @Override public void log(String words) {
                phone.log(words);
            }

            @Override public void shown(JSONObject what) {
                all("rings", what, 0);
            }

            @Override public void changed() {
                tellState();
            }
        };
        fire = new Fire(new Rings(phone.lamps(), ring), ring);
        fire.start(this::clock);
        sight = new Sight(line, hands, new Sight.Home() {
            @Override public void sight(JSONObject state) {
                if (state.optString("state").equals("calling")) veiled = false;
                fire.look(state.optString("state"));
                if (state.optString("state").equals("over") && state.optString("see").equals("box") && state.optString("why").matches("broken|unreached|engine"))
                    Shell.this.slips.add("sight", state.optString("why"), "", "", "box", System.currentTimeMillis());      // the others the PC sees by itself
                all("sight", state, 0);
                Shell.this.fresh.idle();
            }

            @Override public void numbers(JSONObject n) {
                all("numbers", n, 0);
            }

            @Override public Lens lens() {
                return phone.lens();
            }

            @Override public boolean silent() {
                return !online && why.equals("silent");
            }

            @Override public JSONObject wake() {
                return Shell.this.wake();
            }

            @Override public Apollo.Own own() throws java.security.GeneralSecurityException {
                return phone.own();
            }

            @Override public String kept(String name) {
                return phone.kept(name);
            }

            @Override public void keep(String name, String value) {
                phone.keep(name, value);
            }

            @Override public void log(String words) {
                phone.log(words);
            }

            @Override public void feel(String what) {
                if (!phone.kept("feel").equals("off")) phone.feel(what);
            }

            @Override public void types() {
                hands.execute(() -> all("keyboard", Text.object("away", phone.unfocus()), 0));
            }
        });
        shown = new Shown(line, hands, new Shown.Home() {
            @Override public Scene scene() {
                return phone.scene();
            }

            @Override public void shown(JSONObject state) {
                all("seen", state, 0);
                Shell.this.fresh.idle();
            }

            @Override public String kept(String name) {
                return phone.kept(name);
            }

            @Override public void log(String words) {
                phone.log(words);
            }
        });
        buttons = new Buttons((name, down, again) -> {
            Stage.Side s = stage.main();
            if (s != null && s.page != null && s.ready) s.page.send(event("button", Text.object("name", name, "down", down, "again", again), 0));
        });
        buttons.swapab = phone.kept("swapab").equals("1");
        stage.swapped = phone.kept("swapped").equals("1");
        mac = phone.kept("mac");
        lan = phone.kept("lan");
        Key key = phone.key();
        String[] at = phone.kept("box").split(":");
        if (key != null && at.length == 2) line.link(at[0], Integer.parseInt(at[1]), key);
        fresh = new Fresh(line, phone, hands, new Fresh.Home() {
            @Override public boolean seen() {
                return stage.seen();
            }

            @Override public boolean busy() {
                return Shell.this.busy() || phone.lent() || sight.busy() || shown.busy();     // whoever looks at a screen isn't cut off either
            }

            @Override public boolean there() {
                return online;
            }

            @Override public void changed() {
                tellState();
            }
        }, facts);
        hands.execute(fresh::begin);
    }

    /** Runs evenly, whatever is done to the clock of the device. */
    @Override public double clock() {
        return System.nanoTime() / 1e6;
    }

    // ---------------------------------------------------------------- to the pages

    private static String event(String name, Object with, double when) {
        JSONObject o = Text.object("on", name, "with", with);
        if (when > 0) Text.put(o, "when", when);
        return o.toString();
    }

    private void all(String name, Object with, double when) {
        String words = event(name, with, when);
        for (Stage.Side s : new Stage.Side[] {stage.first, stage.second}) if (s.page != null && s.ready) s.page.send(words);
    }

    JSONObject state() {
        boolean linked = line.linked();
        String why = !linked ? "unlinked" : online ? "" : this.why.isEmpty() ? "asking" : this.why;      // nobody has said yet that it doesn't answer
        return Text.object("linked", linked, "online", linked && online, "look", look, "why", why, "words", linked && online && !look ? OLD : why.isEmpty() ? "" : Away.words(why),
                "can", Text.object("speak", facts.optBoolean("speak"), "wake", canWake(), "far", tooFar(), "notify", facts.optBoolean("notify"), "tilt", facts.optBoolean("tilt"), "hold", facts.optBoolean("hold"), "fire", fire.there()),
                "set", Text.object("swapab", buttons.swapab, "feel", !phone.kept("feel").equals("off"), "sound", !phone.kept("sound").equals("off"), "volume", volume(), "drives", !phone.kept("drives").equals("off"), "shown", shown.open(), "sparing", sight.sparing(), "touch", facts.optBoolean("touch"), "hold", facts.optBoolean("held"), "fire", fire.there() ? fire.set() : null,
                        "second", phone.kept("second").isEmpty() ? "auto" : phone.kept("second")),
                "version", fresh.state(), "app", facts.optString("app"), "webview", facts.optString("webview"), "android", facts.optInt("android"), "fake", false);
    }

    private double volume() {
        String v = phone.kept("cave");
        return v.matches("[01](\\.\\d{1,3})?") ? Math.min(1, Double.parseDouble(v)) : 0.7;
    }

    private synchronized void tellState() {
        String now = state().toString();
        if (now.equals(told)) return;
        told = now;
        for (Stage.Side s : new Stage.Side[] {stage.first, stage.second}) if (s.page != null && s.ready) s.page.send("{\"on\":\"state\",\"with\":" + now + "}");
    }

    // ---------------------------------------------------------------- when it is seen

    @Override public boolean seen() {
        return stage.seen();
    }

    /** From the device, whichever thread it is on. */
    void on(Runnable what) {
        one.execute(() -> {
            try {
                what.run();
            } catch (RuntimeException e) {
                phone.log("pages: " + e.getClass().getSimpleName() + " in " + (e.getStackTrace().length > 0 ? e.getStackTrace()[0] : "?"));
            }
        });
    }

    /** One of the screens came or went. */
    void seen(Stage.Side side, boolean yes) {
        boolean before = stage.seen();
        side.seen = yes;
        if (!yes) buttons.none();
        stage.tell();
        if (yes) {                                      // the owner may come from Android's settings. They lie over one screen, and the other one may have been there all the time
            facts = phone.facts();
            tellState();
        }
        if (before == stage.seen()) return;
        sounds.seen(!before);
        phone.hear(sounds);
        if (before) {
            left = gone = ms();
            later = sight.what();                       // nobody looks: then nothing has to come, and nobody over there is shown for nothing
            sight.end();
            call(false);
            fresh.left();
        } else {
            call(true);
            if (!later.isEmpty() && ms() - gone < WATCH) sight.see(later);
            later = "";
            phone.untell();
        }
        again();
    }

    /** So many copies begun from here that the PC looks after are under way. */
    synchronized int begun() {
        return begun.size();
    }

    private synchronized int asked() {
        return errands.size();
    }

    /** Whether something is under way that the owner began here and would want to hear about. */
    private synchronized boolean watching() {
        return line.linked() && !stage.seen() && ms() - left < WATCH && !(errands.isEmpty() && begun.isEmpty());
    }

    /** Whether Android has a reason to let the app live. */
    // ---------------------------------------------------------------- for other apps, through Android's own "open a file" (Drives)

    boolean drives() {
        return line.linked() && !phone.kept("drives").equals("off");
    }

    /** As a page's question, for whoever may only look. */
    JSONObject look(String path, double patience) {
        return call(Text.object("method", "GET", "path", path, "patience", patience));
    }

    Far far(String where) throws Away, No {
        return new Far(line, turns, hands, fars, where);
    }

    boolean busy() {
        return carrier.busy() || quiet;
    }

    /** Nothing is carried here (any more). */
    @Override public void idle() {
        phone.carry(quiet ? 1 : 0, quiet ? "Looking after what you began" : "", -1);
        fresh.idle();
        if (listening == null) line.sheds();            // they left while it was still under way: only now nobody needs the lines any more
    }

    // ---------------------------------------------------------------- there is only one Naberius

    private JSONObject he = Text.object("here", true, "at", "");
    private boolean alone;                              // this PC doesn't know yet that he can be somewhere: then he is here
    private boolean mine;                               // the PC knows that this app has him
    private final java.util.Set<String> torn = new java.util.LinkedHashSet<>();

    /** Where he is. In doubt here: he may be away only while the PC says so, and is there to say it. */
    private void he(String at) {
        boolean here = !at.matches("go|box");
        JSONObject now = Text.object("here", here, "at", here ? "" : at);
        synchronized (this) {
            if (now.toString().equals(he.toString())) return;
            he = now;
        }
        all("he", now, 0);
    }

    /** He is called here, or this device has no more use for him. The others hear it from the PC. */
    private void call(boolean here) {
        if (here) he("");
        if (alone || !line.linked()) return;
        hands.execute(() -> {
            try {
                line.ask("POST", "/he", Text.object("at", here ? "thor" : ""), 8, new Halt());
            } catch (No n) {
                alone = n.status == 404;
            } catch (Away a) {
                // then he is here anyway
            }
        });
    }

    /** The same tear on two devices: the PC says the moment by its own clock, the pages get it by theirs. */
    private void tears(JSONObject n) {
        JSONArray tears = Text.list(n, "tears");
        double pc = n.optDouble("clock", System.currentTimeMillis() + line.skew());
        for (int i = 0; i < tears.length(); i++) {
            JSONObject t = tears.optJSONObject(i);
            if (t == null || !t.optString("id").matches("[0-9a-z]{8,40}") || !torn.add(t.optString("id"))) continue;
            while (torn.size() > 100) torn.remove(torn.iterator().next());
            double in = t.optDouble("at_ms", pc) - pc;
            if (in < -1500 || in > 10000) continue;     // that was long ago: nobody would see that they belong together
            String from = t.optString("from").equals("app") ? "thor" : t.optString("from"), to = t.optString("to").equals("app") ? "thor" : t.optString("to");
            if (from.equals(to) || !from.matches("go|thor|box") || !to.matches("go|thor|box")) continue;
            all("tear", Text.object("id", t.optString("id"), "from", from, "to", to, "at", Math.round(clock() + in)), 0);
        }
    }

    private static final class Word {
        final long turn;
        final JSONObject job;

        Word(long turn, JSONObject job) {
            this.turn = turn;
            this.job = job;
        }
    }

    @Override public long turn() {
        synchronized (lately) {
            return turn;
        }
    }

    /** From now on these are the PC's. */
    @Override public void begun(JSONArray made, long since) {
        taken(made, since, true);
        listen();
    }

    /**
     * An answer about copies. What the news have told since turn "since" is newer: a small file may have arrived before the answer to its order is here,
     * and would wait its turn on the pages for ever. Gives them as they are now. ours: the app has carried them until now, and that's over.
     */
    private JSONArray taken(JSONArray made, long since, boolean ours) {
        JSONArray now = new JSONArray();
        synchronized (lately) {
            for (int i = 0; i < made.length(); i++) {
                JSONObject job = made.optJSONObject(i);
                Word w = job == null ? null : lately.get(job.optString("id"));
                if (job != null) now.put(w != null && w.turn > since ? Text.copy(w.job) : job);
            }
            if (ours) for (int i = 0; i < now.length(); i++) jobs.put(now.optJSONObject(i), false, clock());
            else jobs.take(now, false, clock());
            news(new JSONArray(), now, false);
        }
        return now;
    }

    /** The second screen was asked for, or it didn't come. */
    void coming(boolean yes) {
        stage.coming = yes;
        stage.tell();
    }

    // ---------------------------------------------------------------- the device's buttons

    private boolean ticking;

    private long ms() {
        return System.nanoTime() / 1000000;
    }

    void key(String name, String from, boolean down) {
        covered = false;                                // a button can't be pressed through a window
        buttons.set(name, from, down, ms());
        tick();
    }

    /** hat and stick: four directions. l2 and r2: axes, too, 0 to 1. */
    void axes(String from, float x, float y) {
        buttons.axes(from, x, y, ms());
        tick();
    }

    void trigger(String name, float v) {
        buttons.axis(name, "axis", v, .5f, .3f, ms());
    }

    private void tick() {
        if (ticking) return;
        long next = buttons.tick(ms());
        if (next < 0) return;
        ticking = true;
        one.schedule(() -> {
            ticking = false;
            tick();
        }, next, TimeUnit.MILLISECONDS);
    }

    /** The right stick: only for the page that has the buttons. */
    void stick(double x, double y) {
        Stage.Side s = stage.main();
        if (s != null && s.page != null && s.ready) s.page.send(event("stick", Text.object("x", x, "y", y), 0));
    }

    void tilt(double x, double y) {
        all("tilt", Text.object("x", x, "y", y), 0);
    }

    void sense(JSONObject what) {
        fire.spare(what.optBoolean("saver") || !what.optBoolean("plugged") && what.optInt("battery", 100) < 16);
        all("sense", what, 0);
    }

    /** Android needs memory. */
    void tight() {
        all("tight", new JSONObject(), 0);
    }

    // ---------------------------------------------------------------- the news

    /** Keeps the one question open while somebody looks, or for a while after they have begun something. None otherwise. */
    synchronized void listen() {
        boolean watch = watching(), want = stage.seen() && line.linked() || watch;
        if (watch != quiet) {
            quiet = watch;
            if (!carrier.busy()) idle();
        }
        if (want != powered) phone.power(powered = want);
        if (want == (listening != null)) {
            if (!want && !carrier.busy()) line.sheds();          // they went away: the question is closed already, the lines beside it aren't
            return;
        }
        if (!want) {
            listening.stop();
            listening = null;
            line.rest();
            return;
        }
        final Halt halt = listening = new Halt();
        line.wake();
        whole = true;
        hands.execute(() -> hear(halt));
    }

    private void again() {
        synchronized (this) {
            if (listening != null) listening.stop();
            listening = null;
        }
        listen();
    }

    /** A page came that knows nothing yet: everything once more. */
    private void afresh() {
        synchronized (this) {
            whole = true;
        }
        again();
    }

    /** Current begins or ceases to go into the battery. The PC hears it with the next question, and that's asked now: what it has answered so far still counts. */
    synchronized void power() {
        if (asking == null || fedLater || phone.charging().equals(fed)) return;
        long left = fedAt + apart - ms();
        if (left <= 0) {
            asking.stop();
            return;
        }
        fedLater = true;
        one.schedule(() -> on(() -> {
            synchronized (this) {
                fedLater = false;
            }
            power();
        }), left, TimeUnit.MILLISECONDS);
    }

    /** What the PC is told about that, with a question that power() can end. */
    private synchronized String feeds(Halt once) {
        asking = once;
        String now = phone.charging();
        if (!now.equals(fed) && !fed.isEmpty()) fedAt = ms();
        return fed = now;
    }

    private synchronized void answered(Halt once) {
        if (asking == once) asking = null;
    }

    private void hear(Halt halt) {
        String of = "";
        long now = 0, ledger = -1;
        int lost = 0;
        while (!halt.on()) {
            boolean all;
            synchronized (this) {
                all = whole;
            }
            if (all) now = 0;
            Halt once = new Halt();
            Closeable ends = once::stop;
            halt.holds(ends);
            try {
                long free = phone.free(false) / 1000000000L;
                int battery = phone.battery();
                String charging = feeds(once);
                JSONObject n = line.ask("GET", "/wait?after=" + now + "&of=" + Text.encode(of) + "&v=1&live=1&sight=" + (shown.open() ? 1 : 0) + (ledger < 0 ? "" : "&ledger=" + ledger) + (battery >= 0 ? "&battery=" + battery : "") + (charging.isEmpty() ? "" : "&charging=" + charging) + "&free=" + free + "&clock=" + System.currentTimeMillis() / 1000 + "&version=" + Text.encode(facts.optString("app")) + (lost > 0 && stage.seen() ? "&back=1" : ""), (JSONObject) null, now == 0 ? 15 : HOLD + 15, once);
                answered(once);
                if (halt.on()) return;
                all |= !n.optString("of").equals(of);
                of = n.optString("of");
                now = n.optLong("now");
                ledger = n.optLong("ledger", -1);
                lost = 0;
                heard(n, all);
                listen();                               // it may have been the last thing to wait for
                slips.hand(line, of, halt);
                halt.sleep(all ? 1 : stage.seen() ? 60 : 8000);         // many small changes come together
            } catch (Away a) {
                if (halt.on()) return;
                if (once.on()) continue;                // only to say that it charges now, or doesn't any more
                lost++;
                boolean sure = a.why.equals("unknown") || a.why.equals("tailscale");
                if (lost > 1 || sure || !online) set(false, a.why);
                now = 0;
                listen();
                halt.sleep(a.why.equals("unknown") ? 20000 : lost == 1 ? 300 : Math.min(stage.seen() ? 8000 : 60000, 500L << Math.min(lost, 7)));
            } catch (No n) {
                if (n.status != 503) set(false, "silent");
                now = 0;
                halt.sleep(Math.min(15000, 1000L << Math.min(++lost, 4)));
            } catch (RuntimeException e) {
                phone.log("news: " + e.getClass().getSimpleName());
                String[] what = Slips.place(e);
                slips.add("other", "broke", what[0], what[1], "", System.currentTimeMillis());
                halt.sleep(5000);
            } finally {
                answered(once);
                halt.drops(ends);
            }
        }
    }

    void heard(JSONObject n, boolean all) {
        JSONArray jobs = Text.list(n, "jobs"), waiting = Text.list(n, "files");
        JSONObject wake = n.optJSONObject("wake");
        synchronized (this) {
            look = n.has("ledger") || n.has("jobs");
            if (all) whole = false;
            if (wake != null && !wake.optString("mac").isEmpty() && !(mac + lan).equals(wake.optString("mac") + wake.optString("lan"))) {
                phone.keep("mac", mac = wake.optString("mac"));
                phone.keep("lan", lan = wake.optString("lan"));
            }
        }
        boolean back = !online;
        set(true, "");
        n.remove("jobs");
        Text.put(n, "all", all);
        synchronized (lately) {
            turn++;
            for (int i = 0; i < jobs.length(); i++) if (jobs.optJSONObject(i) != null) {
                String id = jobs.optJSONObject(i).optString("id");
                lately.remove(id);                      // to the end of the line
                lately.put(id, new Word(turn, jobs.optJSONObject(i)));
            }
            for (Iterator<String> i = lately.keySet().iterator(); lately.size() > 600; ) {
                i.next();
                i.remove();
            }
            news(Text.list(n, "errands"), jobs, all);
            all("news", n, 0);
            this.jobs.take(jobs, all, clock());
        }
        changed();
        carrier.look(jobs);
        carrier.files(waiting);
        shown.take(Text.list(n, "sights"));
        String has = n.optString("he");
        he(has);
        boolean lost = mine && has.isEmpty() && n.has("he") && stage.seen();        // the PC has started anew, after a renewal, say, and forgot
        mine = has.matches("thor|app");
        if (lost) call(true);
        tears(n);
        if (back || all) carrier.go();                          // all: somebody looks again
        fresh.heard(n.optInt("fresh"));
    }

    /** Keeps in mind what is under way, and says what the owner should know when they aren't looking. */
    private synchronized void news(JSONArray errands, JSONArray jobs, boolean all) {
        boolean away = !stage.seen();
        if (all) for (Iterator<String> i = this.errands.keySet().iterator(); i.hasNext(); ) {
            String id = i.next();
            boolean there = false;
            for (int k = 0; k < errands.length(); k++) there |= errands.optJSONObject(k) != null && id.equals(errands.optJSONObject(k).optString("id"));
            if (!there) i.remove();
        }
        for (int i = 0; i < errands.length(); i++) {
            JSONObject e = errands.optJSONObject(i), before, q;
            if (e == null || !e.optString("from").equals("thor")) continue;
            String id = e.optString("id"), state = e.optString("state");
            before = this.errands.get(id);
            if (state.equals("done") || state.equals("failed") || state.equals("stopped")) this.errands.remove(id);
            else this.errands.put(id, e);
            if (!away) continue;
            q = e.optJSONObject("question");
            if (state.equals("asking") && q != null) {
                JSONObject old = before == null ? null : before.optJSONObject("question");
                if (old == null || !old.optString("id").equals(q.optString("id"))) phone.tell("e" + id, "The mother box asks", Text.line(q.optString("what")));
            } else if (before != null && state.equals("done")) phone.tell("e" + id, "The mother box is done", Text.line(e.optString("answer")));
            else if (before != null && state.equals("failed")) phone.tell("e" + id, "The mother box couldn't do it", Text.line(e.optString("problem")));
        }
        java.util.Set<String> there = new java.util.HashSet<>();
        for (int i = 0; i < jobs.length(); i++) {
            JSONObject j = jobs.optJSONObject(i);
            if (j == null || !j.optString("by").equals("app") || j.optString("to").startsWith("app:")) continue;
            String id = j.optString("id");
            there.add(id);
            if (!Jobs.over(j)) begun.put(id, j);
            else if (begun.remove(id) != null && away) over(j);
        }
        if (all) begun.keySet().retainAll(there);       // the PC doesn't know the others any more
    }

    /** Where something is that came here, in words. */
    private static String lies(String at) {
        return "Download, Legion" + (at.startsWith("thor:/Download/Legion/Workshop/") ? ", Workshop." : ".");
    }

    /** A copy ended while nobody looked. */
    @Override public void over(JSONObject j) {
        if (stage.seen() || j.optString("state").equals("stopped") || j.has("opens")) return;
        String to = j.optString("to");
        boolean done = j.optString("state").equals("done");
        phone.tell("c" + j.optString("id"), Text.line(j.optString("name")), !done ? "It didn't get there. " + Text.line(j.optString("words"))
                : to.startsWith("app:") ? "It's here now, in " + lies(j.optString("at")) : "It's on " + (to.startsWith("box:") ? "your PC" : to.startsWith("go:") ? "your Go" : "your Thor") + " now.");
    }

    @Override public void forget(String id) {
        jobs.forget(id);
        all("forgot", new JSONArray().put(id), 0);
    }

    private void set(boolean online, String why) {
        fire.line(online, !online && line.linked() && !why.isEmpty() && !why.equals("asking"));
        synchronized (this) {
            this.online = online;
            this.why = why;
        }
        if (!online) he("");
        tellState();
    }

    /** Somebody noticed that the PC doesn't answer. The long question may not know yet: it is asked anew. */
    @Override public void lost() {
        if (online) again();
    }

    /** The even steps of the copies: only while something moves and somebody looks. */
    @Override public void changed() {
        if (!beating.compareAndSet(false, true)) return;
        one.schedule(this::steps, Jobs.STEP, TimeUnit.MILLISECONDS);
    }

    private void steps() {
        beating.set(false);
        try {
            if (jobs.step(clock())) changed();
        } catch (RuntimeException e) {
            phone.log("steps: " + e.getClass().getSimpleName());
        }
    }

    // ---------------------------------------------------------------- from the pages

    /** A message of a page. Always on the same thread. */
    void hear(final Stage.Side from, String words) {
        final JSONObject m, w;
        try {
            m = new JSONObject(words);
            w = m.optJSONObject("with") == null ? new JSONObject() : m.getJSONObject("with");
        } catch (JSONException e) {
            return;
        }
        final int n = m.optInt("n");
        final Phone.Later then = what -> {
            if (from.page != null && n > 0) from.page.send(Text.object("n", n, "got", what).toString());
        };
        String what = m.optString("do");
        if (covered && (what.matches("copy|again|give|link|unlink|forget|update") || what.equals("call") && !w.optString("method").equals("GET"))) {
            then.got(Text.object("ok", false, "status", 403, "problem", "covered", "copies", new JSONArray(), "words", "Another app lies over Legion there, so that touch didn't count. Press the button A instead."));
            return;
        }
        switch (what) {
            case "clock": then.got(Text.object("clock", clock())); break;
            case "hello":
                from.ready = true;
                from.caves = 0;
                stays(from);                            // of the one that was here before
                sounds.gone(from.page);
                stage.fresh(from);
                then.got(Text.object("version", VERSION, "state", state(), "screens", stage.view(from), "copies", jobs.list(clock()), "sight", sight.state(), "seen", shown.state(), "he", he, "has", phone.kept("has")));
                stage.tell();
                synchronized (shares) {                 // "Share" often is what started the app, long before there is a page
                    for (JSONObject[] s : shares.values()) from.page.send(event("shared", s[0], 0));
                }
                afresh();
                break;
            case "tell":
                Stage.Side other = stage.other(from);
                boolean there = other.seen && other.ready && other.page != null && words.length() < 300000;
                if (there) other.page.send(Text.object("on", "tell", "with", w.opt("what"), "when", w.optDouble("when")).toString());
                break;
            case "call": hands.execute(() -> then.got(call(w))); break;
            case "has":                             // what he has, ui/has.js: only kept here, word for word
                String has = w.optString("has");
                if (has.length() > 400) then.got(Text.object("ok", false));
                else hands.execute(() -> then.got(Text.object("ok", phone.keeps("has", has))));
                break;
            case "copy": hands.execute(() -> then.got(copy(w.optJSONArray("from"), w.optString("to"), w.optString("id")))); break;
            case "stop": hands.execute(() -> then.got(stop(w.optString("id"), w.optBoolean("all")))); break;
            case "again": hands.execute(() -> then.got(repeat(w.optString("id")))); break;
            case "forget":
                List<String> gone = jobs.forget(w.optString("id"));
                phone.keep("away", jobs.away());
                all("forgot", new JSONArray(gone), 0);
                then.got(Text.object("ok", !gone.isEmpty()));
                break;
            case "row": waits(from, w.optString("row")); break;
            case "rows": then.got(Text.object("rows", new JSONArray(takes(from)))); break;
            case "open": hands.execute(() -> then.got(open(w.optString("what"), w.optBoolean("share")))); break;
            case "pick": pick(w.optString("to"), then); break;
            case "speak": phone.speak(then); break;
            case "assistant": phone.assistant(then); break;
            case "see": then.got(see(w.optString("head"))); break;
            case "unsee": sight.end(); break;
            case "hide": shown.end(); break;
            case "show": hands.execute(() -> then.got(show(w.optString("head")))); break;
            case "come": call(true); break;
            case "allow":
                phone.allow(w.optString("what"), then);
                if (w.optString("what").equals("rings")) fire.expects();
                break;
            case "sight": sight.set(w); then.got(sight.state()); break;
            case "veil":
                veiled = w.optBoolean("on");
                if (veiled) sight.loose();              // whatever happens now, over there nobody hears of it
                break;
            case "steer": steer(w); break;
            case "give": hands.execute(() -> then.got(give(w.optString("id"), w.optString("to")))); break;
            case "refuse":
                synchronized (shares) {
                    JSONObject[] s = shares.remove(w.optString("id"));
                    drop(s);
                    then.got(Text.object("ok", s != null));
                }
                all("given", w.optString("id"), 0);
                break;
            case "feel":
                if (!phone.kept("feel").equals("off") && w.optString("what").matches("tap|thud|stamp|tear|crackle|pulse")) phone.feel(w.optString("what"));
                break;
            case "glows": fire.glows(w); break;
            case "flare": fire.flare(w.optString("what"), w); break;
            case "rings": fire.watch(w.optBoolean("on")); break;
            case "sounds":
                hands.execute(() -> {
                    JSONArray missing = new JSONArray(), names = Text.list(w, "names");
                    for (int i = 0; i < Math.min(200, names.length()); i++) if (!sounds.load(names.optString(i))) missing.put(names.optString(i));
                    then.got(Text.object("ok", missing.length() == 0, "missing", missing));
                });
                break;
            case "sound":
                if (sound(from.page, w)) break;
                final Object owner = from.page;         // not loaded yet: it comes a moment late, or not at all
                hands.execute(() -> {
                    if (sounds.load(w.optString("name"))) on(() -> {
                        if (from.page == owner) sound(owner, w);
                    });
                    else phone.log("sound: there is none like that");
                });
                break;
            case "tune": sounds.tune(w.optString("id"), w.optDouble("volume"), w.optDouble("pan"), w.optDouble("rate"), w.optDouble("over")); break;
            case "hush": sounds.hush(w.optString("id"), w.optDouble("fade")); break;
            case "vibrate": phone.vibrate(Math.max(1, Math.min(200, w.optInt("ms")))); break;
            case "log":
                String said = Text.clean(w.optString("words")).replaceAll("\\S*[/:]\\S*", "…");
                phone.log("page: " + said);
                if (said.matches("round [a-z0-9 .,]{1,200}")) round = said;
                break;
            case "leave": phone.leave(); break;
            case "focus": phone.focus(from == stage.first); break;
            case "link": hands.execute(() -> then.got(link(w.optString("code"), w.optString("at")))); break;
            case "unlink": hands.execute(() -> then.got(unlink())); break;
            case "wake": hands.execute(() -> then.got(wake())); break;
            case "echo": hands.execute(() -> then.got(echo(w.optString("head")))); break;
            case "update":
                String how = w.optString("what");
                if (how.equals("seen")) fresh.read();
                if (how.equals("opened")) fresh.opened();
                if (how.equals("may")) fresh.permit(then::got);
                else if (how.matches("look|now")) hands.execute(() -> then.got(how.equals("now") ? fresh.now() : fresh.look()));
                else then.got(Text.object("ok", how.matches("seen|opened"), "words", ""));
                break;
            case "tilt": phone.tilt(w.optBoolean("on")); break;
            case "sense":                               // each cave asks for it when it begins, and lets go when it ends
                from.caves = Math.max(0, from.caves + (w.optBoolean("on") ? 1 : -1));
                phone.sense(w.optBoolean("on"));
                break;
            case "swap":
                stage.swapped = !stage.swapped;
                phone.keep("swapped", stage.swapped ? "1" : "");
                buttons.none();
                stage.tell();
                break;
            case "set":
                if (w.has("swapab")) {
                    buttons.none();
                    buttons.swapab = w.optBoolean("swapab");
                    phone.keep("swapab", buttons.swapab ? "1" : "");
                    sight.loose();                      // its end would come under the other name, and what is held stay pressed over there
                }
                if (w.has("sound")) phone.keep("sound", w.optBoolean("sound") ? "" : "off");
                if (w.has("volume") && w.optDouble("volume") >= 0) phone.keep("cave", String.valueOf(Math.round(Math.min(1, w.optDouble("volume")) * 1000) / 1000.0));
                sounds.set(!phone.kept("sound").equals("off"), volume());
                phone.hear(sounds);
                if (w.has("drives")) {
                    phone.keep("drives", w.optBoolean("drives") ? "" : "off");
                    if (!drives()) fars.close();
                    phone.drives();
                }
                if (w.has("shown")) {
                    phone.keep("shown", w.optBoolean("shown") ? "" : "off");
                    if (!shown.open()) shown.end();
                    again();                            // the PC hears it with the next question
                }
                if (w.has("sparing")) sight.sparing(w.optBoolean("sparing"));
                if (w.optJSONObject("fire") != null) fire.set(w.optJSONObject("fire"));
                if (w.has("feel")) phone.keep("feel", w.optBoolean("feel") ? "" : "off");
                if (w.optString("second").matches("auto|activity|presentation|off")) {
                    phone.keep("second", w.optString("second"));
                    phone.arrange();
                }
                tellState();
                then.got(Text.object("ok", true));
                break;
            default: then.got(Text.object("status", 400, "problem", "call", "words", ""));
        }
    }

    /** The page is gone. */
    void gone(Stage.Side side) {
        sounds.gone(side.page);
        stays(side);
        side.ready = false;
        side.page = null;
        side.caves = 0;
        stage.tell();
    }

    /** What waits in this page from now on. A copy of it lies here, so that it outlives the page, and the app. */
    private void waits(Stage.Side of, String row) {
        synchronized (rows) {
            if (!line.linked()) return;                 // a last word of what was just forgotten
            rows.put(of, row.isEmpty() ? new ArrayList<>() : new ArrayList<>(java.util.Collections.singletonList(row)));
            keeps();
        }
    }

    /** This page goes on with what others have left behind. Until it has said how, it stays written down as it was. */
    private List<String> takes(Stage.Side by) {
        synchronized (rows) {
            List<String> got = new ArrayList<>(behind);
            behind.clear();
            if (!got.isEmpty()) rows.computeIfAbsent(by, s -> new ArrayList<>()).addAll(got);
            return got;
        }
    }

    private void stays(Stage.Side side) {
        synchronized (rows) {
            List<String> row = rows.remove(side);
            if (row != null) behind.addAll(row);
        }
    }

    private void keeps() {
        JSONArray all = new JSONArray(behind);
        for (List<String> r : rows.values()) for (String s : r) all.put(s);
        phone.keep("rows", all.length() == 0 ? "" : Text.object("rows", all).toString());
    }

    /** How it stands, for finding mistakes: adb shell dumpsys activity org.resurgam.legion. Numbers only, no names, no places. */
    String dump() {
        StringBuilder b = new StringBuilder("Legion: ");
        for (Stage.Side s : new Stage.Side[] {stage.first, stage.second})
            b.append(s.place).append(s.page == null ? " no page" : " " + stage.role(s)).append(s.seen ? " seen" : " not seen").append(", caves ").append(s.caves).append("; ");
        return b.append("loops ").append(sounds.loops()).append(", linked ").append(line.linked()).append(", online ").append(online).append(", copying ").append(carrier.busy()).append(", looks after ").append(begun()).append("+").append(asked()).append(", listens ").append(listening != null).append(", rings ").append(fire.found() ? fire.why().isEmpty() ? "burn" : fire.why() : "none").append(", lines ").append(line.free()).append(round.isEmpty() ? "" : ", " + round).toString();
    }

    private boolean sound(Object owner, JSONObject w) {
        boolean loop = w.optBoolean("loop");
        if (!sounds.play(owner, w.optString("id"), w.optString("name"), w.optDouble("at", 0), w.optDouble("volume"), w.optDouble("pan"), w.optDouble("rate"), loop, w.optDouble("fade", loop ? 400 : 2))) return false;
        phone.hear(sounds);
        return true;
    }

    private interface Asks {
        JSONObject ask() throws Away, No;
    }

    /** Every outcome is an answer. */
    private JSONObject answered(Asks asks) {
        try {
            JSONObject r = asks.ask();
            Text.put(r, "status", 200);
            return r;
        } catch (No n) {
            JSONObject r = Text.copy(n.all);
            Text.put(r, "status", n.status, "words", n.words.isEmpty() && n.status == 404 && (!look || n.what.equals("nothing")) ? OLD : n.words);
            return r;
        } catch (Away a) {
            if (a.why.equals("silent") || a.why.equals("slow") || a.why.equals("tailscale")) lost();
            return Text.object("status", 0, "problem", "away", "why", a.why, "words", Away.words(a.why));
        }
    }

    /** Every place of the PC's that the page may ask for, and nothing that could be mistaken for something else. */
    private static boolean good(String method, String path) {
        return (method.equals("GET") || method.equals("POST")) && path.matches("/[a-z]+(/[0-9A-Za-z_-]+)*(\\?[!-\"$-~]*)?") && path.length() < 12000 && !path.matches("/(pair|unpair|wait|file|phone|sight)\\b.*");
    }

    private JSONObject call(JSONObject w) {
        final String method = w.optString("method"), path = w.optString("path");
        if (!good(method, path)) return Text.object("status", 400, "problem", "call", "words", "");
        final double patience = Math.max(1, Math.min(120, w.optDouble("patience", 15)));
        return answered(() -> {
            Halt halt = new Halt();
            boolean list = path.startsWith("/look/") && method.equals("GET");
            if (list) Turns.take(turns.lists, halt);
            try {
                for (int go = 0; ; go++) {
                    try {
                        return line.ask(method, path, w.optJSONObject("body") == null && method.equals("GET") ? null : w.optJSONObject("body") == null ? new JSONObject() : w.optJSONObject("body"), patience, halt);
                    } catch (No n) {
                        if (n.status != 429 || !n.what.equals("busy") || go > 10) throw n;
                        halt.sleep(200);
                    }
                }
            } finally {
                if (list) turns.lists.release();
            }
        });
    }

    /** given: the page's own number for it, if it means to ask again when no answer came. */
    private JSONObject copy(JSONArray from, String to, String given) {
        final String id = given.matches("[0-9a-f]{16}") ? given : Text.number(16);
        long since = turn();
        JSONObject r = answered(() -> {
            for (int go = 0; ; go++) {
                try {
                    return line.ask("POST", "/look/copy", Text.object("from", from == null ? new JSONArray() : from, "to", to, "by", "app", "id", id), 15, new Halt());
                } catch (Away a) {                      // the same number twice is the same copy
                    if (go > 1 || !a.why.equals("silent")) throw a;
                }
            }
        });
        JSONArray made = taken(Text.list(r, "copies"), since, false);
        if (r.has("copies")) Text.put(r, "copies", made);
        changed();
        carrier.look(made);
        return r;
    }

    /** all: with everything that was asked for in the same go, also if that is still on its way to the PC. */
    private JSONObject stop(String id, boolean all) {
        if (!id.matches("[0-9a-z]{8,40}")) return Text.object("status", 400, "problem", "call", "words", "");
        if (carrier.stop(id)) return Text.object("status", 200);
        long since = turn();
        JSONObject r = answered(() -> line.ask("POST", "/look/copy/" + id + "/stop", all ? Text.object("all", true) : new JSONObject(), 10, new Halt()));
        JSONArray ids = Text.list(r, "ids");
        for (int i = 0; i < ids.length(); i++) carrier.stop(ids.optString(i));       // the news say it, too, but later
        if (r.optInt("status") == 200 && r.has("id")) {
            taken(new JSONArray().put(r), since, false);
            changed();
        }
        return r;
    }

    private JSONObject repeat(String id) {
        if (!id.matches("[0-9a-z]{8,40}")) return Text.object("status", 400, "problem", "call", "words", "");
        if (carrier.retry(id, true)) return Text.object("status", 200);
        JSONObject job = jobs.get(id);
        if (job != null && job.has("opens")) {
            carrier.open(job.optString("from"), false);
            forget(id);
            return Text.object("status", 200);
        }
        long since = turn();
        JSONObject r = answered(() -> line.ask("POST", "/look/copy/" + id + "/again", new JSONObject(), 10, new Halt()));
        if (r.optInt("status") == 200 && r.has("id")) {
            JSONArray made = taken(new JSONArray().put(r), since, false);
            changed();
            carrier.look(made);
        }
        return r;
    }

    private JSONObject open(String what, boolean share) {
        JSONObject here = carrier.landed(what);
        if (here != null) {
            String words = phone.have(here.optString("ref")) < 0 ? "It's no longer there." : Carrier.PROGRAMS.contains(Text.ending(here.optString("name"))) && !share ? "Programs aren't opened from here. It's in " + lies(here.optString("at"))
                    : phone.show(here.optString("ref"), here.optString("name"), share);
            return Text.object("ok", words.isEmpty(), "words", words);
        }
        if (!what.matches("(?s)(go|thor|box):/.*[^/]")) return Text.object("ok", false, "words", "It's no longer there.");
        if (Carrier.PROGRAMS.contains(Text.ending(what))) return Text.object("ok", false, "words", "Programs aren't opened from here. Copy it instead.");
        return Text.object("ok", true, "id", carrier.open(what, share), "words", "");
    }

    private void pick(String to, Phone.Later then) {
        if (!to.matches("(?s)(go|thor|box):.*")) {
            then.got(Text.object("ok", false, "copies", new JSONArray(), "words", "There is no such folder."));
            return;
        }
        phone.pick(got -> {
            JSONArray made = up(Text.list(got, "files"), to);
            then.got(Text.object("ok", made.length() > 0, "copies", made, "words", got.optString("words")));
        });
    }

    private JSONArray up(JSONArray files, String to) {
        JSONArray made = new JSONArray();
        List<String> refs = new ArrayList<>();
        for (int i = 0; i < Math.min(MANY, files.length()); i++) {
            JSONObject f = files.optJSONObject(i);
            made.put(carrier.give(f.optString("ref"), Text.clean(f.optString("name")), f.optLong("size"), to));
            refs.add(f.optString("ref"));
        }
        if (!refs.isEmpty()) phone.hold(refs);
        return made;
    }

    /** Something the owner should read now. False: there is no page that could show it. */
    boolean words(String words, boolean bad) {
        Stage.Side s = stage.main();
        if (s.page == null || !s.ready || !s.seen) return false;
        s.page.send(event("words", Text.object("words", words, "bad", bad), 0));
        return true;
    }

    // ---------------------------------------------------------------- "Share" in another app

    /** Shows the pages what another app wants to give. That is all that happens: whatever goes on from here, the owner says it. */
    void shared(JSONArray files) {
        if (files.length() == 0) return;
        final String id = Text.number(16);
        JSONArray out = new JSONArray();
        long size = 0;
        for (int i = 0; i < Math.min(MANY, files.length()); i++) {
            JSONObject f = files.optJSONObject(i);
            String name = Text.clean(f.optString("name"));
            out.put(Text.object("name", name, "size", f.optLong("size"), "kind", Carrier.kind(name), "at", "share:/" + id + "/" + i));
            size += Math.max(0, f.optLong("size"));
        }
        synchronized (shares) {
            while (shares.size() > 4) drop(shares.remove(shares.keySet().iterator().next()));
            shares.put(id, new JSONObject[] {Text.object("id", id, "files", out, "size", size, "more", Math.max(0, files.length() - MANY)), Text.object("files", files)});
        }
        this.files.share(id, files);
        all("shared", shares.get(id)[0], 0);
    }

    /** What was only written down here for that goes with it. */
    private void drop(JSONObject[] share) {
        JSONArray files = share == null ? new JSONArray() : Text.list(share[1], "files");
        for (int i = 0; i < files.length(); i++) if (files.optJSONObject(i).optString("ref").startsWith("open/")) phone.drop(files.optJSONObject(i).optString("ref"));
    }

    /** Without a question: the owner has pressed something with the name of that device on it. */
    void send(JSONArray files, String to) {
        synchronized (this) {
            if (!stage.seen()) left = ms();             // begun now, though the app itself isn't open: so it is looked after
        }
        up(files, to);
    }

    private JSONObject give(String id, String to) {
        if (!to.matches("(?s)(go|thor|box):.*")) return Text.object("ok", false, "copies", new JSONArray(), "words", "There is no such folder.");
        if (!line.linked()) return Text.object("ok", false, "copies", new JSONArray(), "words", Away.words("unlinked"));
        JSONArray files;
        synchronized (shares) {
            JSONObject[] s = shares.remove(id);
            files = s == null ? null : s[1].optJSONArray("files");
        }
        if (files == null) return Text.object("ok", false, "copies", new JSONArray(), "words", "That isn't there any more. Share it once more.");
        all("given", id, 0);                            // the other page needn't ask any more
        return Text.object("ok", true, "copies", up(files, to), "words", "");
    }

    // ---------------------------------------------------------------- another device's screen

    private JSONObject see(String head) {
        if (!Sight.known(head)) return Text.object("ok", false, "words", "There is no such screen.");
        if (!line.linked()) return Text.object("ok", false, "words", Away.words("unlinked"));
        sight.see(head);
        return Text.object("ok", true, "words", "");
    }

    /** What is pressed on the page itself, on the lower screen: the pointer, its buttons, the wheel, letters. */
    private void steer(JSONObject w) {
        int x = w.optInt("x"), y = w.optInt("y");
        switch (w.optString("what")) {
            case "move": sight.roll(0, x, y); break;
            case "wheel": sight.roll(1, x, y); break;
            case "click":
                int b = w.optInt("button");
                if (b >= 0 && b < 3) sight.click(b, w.optBoolean("down"));
                break;
            case "key":
                int code = w.optInt("key");
                if (code <= 0 || code > 767) break;
                if (w.optInt("down", -1) != 0) sight.key(code, true);
                if (w.optInt("down", -1) != 1) sight.key(code, false);
                break;
            case "text": sight.text(w.optString("text")); break;
            default:
        }
    }

    /** Back on the device: the one press that always ends it, whatever the page does. true: it did. */
    boolean leaves() {
        if (!sight.busy()) return false;
        on(sight::end);
        return true;
    }

    private JSONObject echo(String head) {
        if (!head.matches("go|thor|box")) return Text.object("ok", false, "ms", 0, "words", "");
        long best = -1;
        for (int i = 0; i < 2; i++) {                   // the first one opens the line, the second one is true
            long begun = System.nanoTime();
            JSONObject r = answered(() -> line.ask("GET", "/look/echo?head=" + head, (JSONObject) null, 8, new Halt()));
            if (r.optInt("status") != 200) return Text.object("ok", false, "ms", 0, "words", r.optString("words"));
            long took = (System.nanoTime() - begun) / 1000000;
            best = best < 0 ? took : Math.min(best, took);
        }
        return Text.object("ok", true, "ms", best, "words", "");
    }

    // ---------------------------------------------------------------- waking the PC

    static int KNOCK = 9;

    private boolean canWake() {
        return tooFar().isEmpty();
    }

    /** Why the PC can't be woken from here. "" if it can. */
    private String tooFar() {
        if (mac.replaceAll("[^0-9a-fA-F]", "").length() != 12 || !lan.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return "Your PC doesn't answer, and I don't know yet how to wake it. It has to be on once while this app is open.";
        InetAddress own = Line.way(lan);
        if (own == null) return "Your PC doesn't answer. To wake it, this device has to be in the Wi-Fi at home.";
        return own.getHostAddress().substring(0, own.getHostAddress().lastIndexOf('.') + 1).equals(lan.substring(0, lan.lastIndexOf('.') + 1)) ? "" : "Your PC doesn't answer, and it can only be woken from the Wi-Fi at home.";
    }

    /** From here on: "Show this screen on". The PC tells that device, and then asks for the picture as always. */
    private JSONObject show(String head) {
        if (!Sight.known(head)) return Text.object("ok", false, "words", "There is no such screen.");
        JSONObject r = answered(() -> line.ask("POST", "/sight/show", Text.object("on", head), 25, new Halt()));
        int status = r.optInt("status");
        return Text.object("ok", status == 200, "words", status == 404 && r.optString("words").isEmpty() ? OLD : r.optString("words"));
    }

    JSONObject wake() {
        String mac = this.mac.replaceAll("[^0-9a-fA-F]", ""), no = tooFar();
        if (!no.isEmpty()) return Text.object("ok", false, "words", no);
        byte[] call = new byte[102];
        for (int i = 0; i < 102; i++) call[i] = i < 6 ? (byte) 0xff : (byte) Integer.parseInt(mac.substring((i - 6) % 6 * 2, (i - 6) % 6 * 2 + 2), 16);
        boolean sent = false;
        for (String to : new String[] {"255.255.255.255", lan.substring(0, lan.lastIndexOf('.')) + ".255", lan}) {
            try (DatagramSocket s = new DatagramSocket()) {
                s.setBroadcast(true);
                s.send(new DatagramPacket(call, call.length, new InetSocketAddress(to, KNOCK)));
                sent = true;
            } catch (Exception e) {
                // one of the three is enough
            }
        }
        lost();
        return Text.object("ok", sent, "words", sent ? "I called it. That can take a minute." : "The call couldn't be sent. Is the Wi-Fi on?");
    }

    // ---------------------------------------------------------------- linking

    JSONObject link(String typed, String address) {
        Code code = Code.read(typed, address);
        if (!code.words.isEmpty()) return Text.object("ok", false, "words", code.words);
        String host = code.at.substring(0, code.at.lastIndexOf(':'));
        int port;
        try {
            port = Integer.parseInt(code.at.substring(host.length() + 1));
        } catch (NumberFormatException e) {
            port = 0;
        }
        if (port < 1 || port > 65535 || !Line.inside(host) && !(Line.alone && host.equals("127.0.0.1"))) return Text.object("ok", false, "words", "That isn't an address in Tailscale. It begins with 100 and is on the PC's screen.");
        if (!Line.open(host)) return Text.object("ok", false, "words", "Tailscale is off on this device. Turn it on, then try again.");
        boolean there = false;
        try {
            int[] status = new int[1];
            JSONObject hello = Line.plain(host, port, "GET", "/hello", null, status);
            if (!hello.has("legion")) return Text.object("ok", false, "words", "Something answers there, but it isn't Legion.");
            if (!hello.has("look")) return Text.object("ok", false, "words", OLD);
            there = true;
            JSONObject body = Text.object("code", code.code, "head", "app", "once", Text.number(16)), got = null;
            for (int go = 0; got == null; go++) {       // with "once" a lost answer can be asked for again
                try {
                    got = Line.plain(host, port, "POST", "/pair", body, status);
                } catch (Away a) {
                    if (go > 1) throw a;
                }
            }
            String key = got.optString("key");
            if (status[0] != 200 || !key.matches("[0-9a-f]{64}")) return Text.object("ok", false, "words", got.optString("words").isEmpty() ? "That didn't work." : got.optString("words"));
            Key kept;
            try {
                kept = phone.lock(Text.bytes(key));
                kept.sign(new byte[1]);
            } catch (Exception e) {
                phone.log("keystore: " + e.getClass().getSimpleName());
                return Text.object("ok", false, "words", "This device couldn't lock the key away, so nothing was linked.");
            }
            phone.keep("box", host + ":" + port);
            phone.keep("mark", Text.number(8));
            line.link(host, port, kept);
            synchronized (this) {
                online = false;
                why = "";
                look = true;
            }
            tellState();
            phone.drives();
            again();
            return Text.object("ok", true, "words", "Done. This app and the mother box are linked now.");
        } catch (Away a) {
            return Text.object("ok", false, "words", there ? "The connection to the mother box broke off. Try it once more." : a.why.equals("tailscale") ? "Tailscale is off on this device. Turn it on, then try again."
                    : "I can't reach Legion on the PC. Is it on, is somebody signed in there, and is Tailscale on here and there?");
        }
    }

    JSONObject unlink() {
        String words = "This app isn't linked with the mother box any more.";
        if (line.linked()) {
            try {
                line.ask("POST", "/unpair", Text.object("head", "app"), 5, new Halt());
            } catch (Away | No e) {
                if (!(e instanceof Away && ((Away) e).why.equals("unknown"))) words += " The mother box doesn't know yet. On the PC, take this app off its list, too.";
            }
        }
        synchronized (this) {
            if (listening != null) listening.stop();
            listening = null;
            alone = false;
            line.link("", 0, null);
            online = false;
            if (powered) phone.power(powered = false);
            why = mac = lan = "";
        }
        sight.end();
        shown.end();
        fars.close();
        carrier.end();
        jobs.clear();
        files.clear();
        synchronized (rows) {
            rows.clear();
            behind.clear();
            phone.forget();
        }
        phone.drives();
        tellState();
        return Text.object("ok", true, "words", words);
    }

}
