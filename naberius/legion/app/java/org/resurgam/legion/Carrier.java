package org.resurgam.legion;

import java.io.Closeable;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;

import org.json.JSONArray;
import org.json.JSONObject;

/** Brings files from the other devices to this one, and takes files from here to them. Whole or not at all; after a break it goes on where it was. */
final class Carrier {
    private static final int ATONCE = 2;
    static long WRITES = 1500;                                  // milliseconds, twice as long each time: for whoever writes to a file that is being copied
    static long LONG = 20 * 60 * 1000;                          // so long it waits for the PC, or for the device it comes from, while nobody is looking
    static long REST = 60000;                                   // milliseconds, twice as long each time: until a file that couldn't be saved is fetched once more
    private static final int TRIES = 2;                         // so often it is fetched for nothing. After that the owner says when: each time may cost the whole file
    private static final long SPARE = 200 << 20;                // so much stays free
    private static final int LANDED = 60, UNTOLD = 300;         // of what is here, so many are kept in mind; so many the PC hasn't heard of yet. It has 300 open ones itself at most
    private static final int TELLS = 8;                         // so often it is told in a row, 1, 2, 4 ... 60 seconds apart. Then again when the PC is back, when the app is opened, or with the next one
    private static final long DAYS = 30L * 24 * 3600 * 1000;    // after that nobody waits for it any more
    static final Set<String> PROGRAMS = new HashSet<>(java.util.Arrays.asList(("apk apks xapk aab exe msi bat cmd com scr pif ps1 psm1 vbs vbe js jse wsf wsh hta lnk url reg dll cpl jar "
            + "sh bash desktop appimage flatpakref run").split(" ")));

    /** kind: copy (a job of the PC to "app:"), old (a file that waits for the Thor), open (only to be looked at), give (from here to another device). */
    private static final class Load {
        String id, kind, where, name, sha = "", ref = "", stamp = "", to = "app:", why = "", words = "";       // why, words: what an old one waits here for
        long size, done, next, time;                    // time: the file's own, in milliseconds, 0 if nobody knows it
        double made;
        boolean share, reported, work;                  // work: a Claude sent it for its work, so it goes to the workshop
        int changed, tries;                             // so often it became another file while it was copied; so often it was fetched for nothing
        final Halt halt = new Halt();

        JSONObject note() {
            return Text.object("id", id, "kind", kind, "where", where, "name", name, "sha", sha, "ref", ref, "stamp", stamp, "to", to, "size", size, "made", made, "share", share, "why", why, "words", words, "tries", tries, "next", next, "time", time, "work", work);
        }

        static Load read(JSONObject o) {
            Load l = new Load();
            l.id = o.optString("id");
            l.kind = o.optString("kind");
            l.where = o.optString("where");
            l.name = o.optString("name");
            l.sha = o.optString("sha");
            l.ref = o.optString("ref");
            l.stamp = o.optString("stamp");
            l.to = o.optString("to", "app:");
            l.size = o.optLong("size");
            l.made = o.optDouble("made", 0);
            l.share = o.optBoolean("share");
            l.why = o.optString("why");
            l.words = o.optString("words");
            l.tries = o.optInt("tries");
            l.next = o.optLong("next");
            l.time = o.optLong("time");
            l.work = o.optBoolean("work");
            return l;
        }
    }

    interface Home {
        boolean seen();

        double clock();

        void changed();                                 // something moves: the steps have to run

        void lost();                                    // the PC didn't answer

        void idle();                                    // nothing is carried any more

        long turn();                                    // how far the PC's news are

        void begun(JSONArray jobs, long since);         // copies the PC looks after from now on. since: how far the news were when it was asked

        void over(JSONObject job);                      // one of ours ended

        void forget(String id);                         // one of ours is no matter of ours any more
    }

    private final Line line;
    private final Turns turns;
    private final ExecutorService hands;
    private final Phone phone;
    private final Jobs jobs;
    private final Home home;
    private final Map<String, Load> loads = new LinkedHashMap<>();      // waiting and running
    private final Map<String, JSONObject> landed = new LinkedHashMap<>();       // what is here, for opening it
    private final Set<String> telling = java.util.concurrent.ConcurrentHashMap.newKeySet();      // what the PC is just being told
    private Halt teller;                                        // whoever tells it what it hasn't heard yet. null: nobody
    private final Map<String, Load> rests = new LinkedHashMap<>();      // old ones that couldn't be fetched. The PC goes on telling of them
    private final ArrayDeque<Load> queue = new ArrayDeque<>(), parked = new ArrayDeque<>();
    private int running;
    private boolean unlinked;
    private final Set<String> ends = new java.util.LinkedHashSet<>();   // copies that were stopped here, and the PC hasn't heard it yet

    Carrier(Line line, Turns turns, ExecutorService hands, Phone phone, Jobs jobs, Home home) {
        this.line = line;
        this.turns = turns;
        this.hands = hands;
        this.phone = phone;
        this.jobs = jobs;
        this.home = home;
        java.util.List<Load> cut = new java.util.ArrayList<>();
        try {
            JSONObject all = Text.parse(phone.kept("carry"));
            for (int i = 0; i < Text.list(all, "loads").length(); i++) {
                Load l = Load.read(Text.list(all, "loads").getJSONObject(i));
                if (l.kind.equals("copy") || l.kind.equals("old")) loads.put(l.id, l);
                else if (l.kind.equals("give")) cut.add(l);
                if (l.kind.equals("open") || l.kind.equals("give") && l.ref.startsWith("open/")) phone.drop(l.ref);     // a look isn't worth going on with, and what was picked may not be read any more. But that is the owner's own file
            }
            for (int i = 0; i < Text.list(all, "rests").length(); i++) {
                Load l = Load.read(Text.list(all, "rests").getJSONObject(i));
                rests.put(l.id, l);
            }
            for (int i = 0; i < Text.list(all, "landed").length(); i++) landed.put(Text.list(all, "landed").getJSONObject(i).getString("id"), Text.list(all, "landed").getJSONObject(i));
            for (int i = 0; i < Text.list(all, "ends").length(); i++) ends.add(Text.list(all, "ends").getString(i));
        } catch (Exception e) {
            // the first start
        }
        String why = ", because the app was ended meanwhile. Send ";
        for (Load l : cut) jobs.put(job(l, "failed", "broken", l.name + " wasn't sent" + why + "it once more."), true, home.clock());
        if (!cut.isEmpty()) {
            write();                                    // said once
            phone.tell("cut", cut.size() == 1 ? Text.line(cut.get(0).name) : cut.size() + " files", cut.size() == 1 ? "It wasn't sent" + why + "it once more." : "They weren't sent" + why + "them once more.");
        }
        Set<String> keep = new HashSet<>();
        for (Load l : loads.values()) {
            queue.add(l);
            if (!l.ref.isEmpty()) keep.add(l.ref);
        }
        hands.execute(() -> phone.sweep(keep));
    }

    /** A date that is missing, still to come or from before 1980 isn't taken: then the file is from today. */
    private static long own(long time) {
        return time > 315619200000L && time <= System.currentTimeMillis() ? time : 0;
    }

    /** How old the file is over there, in milliseconds, or 0. */
    private long date(String where) {
        try {
            return line.ask("GET", "/look/about?at=" + Text.encode(where), (JSONObject) null, 5, new Halt()).optLong("time") * 1000;
        } catch (Away | No e) {
            return 0;                                   // whole is whole, with or without its date
        }
    }

    private synchronized void write() {
        JSONArray a = new JSONArray(), b = new JSONArray(), c = new JSONArray();
        for (Load l : loads.values()) a.put(l.note());
        for (Load l : rests.values()) c.put(l.note());
        int told = 0, untold = 0;
        for (JSONObject o : landed.values()) if (waits(o)) untold++; else told++;
        for (java.util.Iterator<JSONObject> i = landed.values().iterator(); i.hasNext(); ) {
            JSONObject o = i.next();                    // the oldest first
            if (o.optBoolean("untold") ? untold <= UNTOLD : told <= LANDED) b.put(o);
            else {
                i.remove();
                if (o.optBoolean("untold")) untold--; else told--;
            }
        }
        while (ends.size() > 60) ends.remove(ends.iterator().next());
        phone.keep("carry", Text.object("loads", a, "landed", b, "rests", c, "ends", new JSONArray(ends)).toString());
    }

    // ---------------------------------------------------------------- what comes in

    /** Jobs of the PC. Those that go to the app are ours. */
    void look(JSONArray all) {
        for (int i = 0; i < all.length(); i++) {
            JSONObject j = all.optJSONObject(i);
            if (j == null || !j.optString("to").startsWith("app:") || j.optString("id").isEmpty()) continue;
            synchronized (this) {
                Load l = loads.get(j.optString("id"));
                final String id = j.optString("id");
                if (Jobs.over(j)) {
                    if (ends.remove(id)) write();
                    if (l != null && j.optString("state").equals("stopped")) halt(l);
                    continue;
                }
                if (l != null) continue;
                if (ends.contains(id)) {                // the PC was away when it was stopped
                    if (telling.add(id)) hands.execute(() -> {
                        try {
                            ended(id);
                        } finally {
                            telling.remove(id);
                        }
                    });
                    continue;
                }
                if (landed.containsKey(id)) {
                    unheard(landed.get(id), false);
                    continue;
                }
                l = new Load();
                l.kind = "copy";
                l.id = j.optString("id");
                l.where = j.optString("from");
                l.name = j.optString("name");
                l.size = j.optLong("size");
                l.made = j.optDouble("made", 0);
                add(l);
            }
        }
    }

    /** It's here, and the PC goes on taking it for one that is still to come. */
    private void unheard(JSONObject o, boolean old) {
        if (telling.contains(o.optString("id"))) return;
        synchronized (this) {
            if (!o.optBoolean("untold")) Text.put(o, "untold", true, "old", old, "since", System.currentTimeMillis());
        }
        tells();
    }

    /** The PC is told of what is here until it has said that it knows. If it never heard, it would have it fetched once more after the next start. */
    private synchronized void tells() {
        if (teller != null) {
            teller.nudge();
            return;
        }
        if (unlinked || untold() == null) return;
        final Halt halt = teller = new Halt();
        hands.execute(() -> {
            int tries = 0;
            for (JSONObject o; (o = next(halt, tries)) != null; ) {
                if (told(o)) tries = 0;
                else halt.sleep(Math.min(60000, 1000L << tries++));
            }
        });
    }

    /** Which one it is told of now. null: none any more, or not now. */
    private synchronized JSONObject next(Halt halt, int tries) {
        JSONObject o = unlinked || tries >= TELLS ? null : untold();
        if (o != null) return o;
        if (teller == halt) teller = null;
        if (!unlinked && loads.isEmpty()) write();
        return null;
    }

    private JSONObject untold() {
        for (JSONObject o : landed.values()) if (waits(o) && !telling.contains(o.optString("id"))) return o;
        return null;
    }

    /** Whether the PC still has to hear of this one. */
    private static boolean waits(JSONObject o) {
        long since = o.optLong("since"), now = System.currentTimeMillis();
        if (o.optBoolean("untold") && since > now) Text.put(o, "since", now);           // the clock was put back
        else if (now - since > DAYS) o.remove("untold");
        return o.optBoolean("untold");
    }

    /** Tells the PC that this one is here. false: it hasn't heard it, or has no time for it just now. */
    private boolean told(JSONObject o) {
        String id, path;
        JSONObject what;
        synchronized (this) {
            id = o.optString("id");
            path = (o.optBoolean("old") ? "/took/" : "/look/copy/") + id;
            what = o.optBoolean("old") ? Text.object("at", o.optString("at")) : Text.object("done", o.optLong("size"), "state", "done", "at", o.optString("at"));
        }
        telling.add(id);
        try {
            line.ask("POST", path, what, 10, new Halt());
        } catch (Away e) {
            return false;
        } catch (No n) {
            if (n.status >= 500 || n.status == 401 || n.status == 426 || n.status == 429) return false;        // any other no is its last word: it doesn't know this one any more
        } finally {
            telling.remove(id);
        }
        synchronized (this) {
            o.remove("untold");                         // written down with the next one. If the app ends before that, the PC hears it twice, and that does nothing
        }
        return true;
    }

    /** Files that wait for the Thor and that Termux doesn't fetch: always all of them. */
    void files(JSONArray all) {
        Set<String> there = new HashSet<>();
        for (int i = 0; i < all.length(); i++) {
            JSONObject f = all.optJSONObject(i);
            if (f == null || !f.optString("id").matches("[0-9a-z]{12,40}") || f.optBoolean("gone")) continue;
            synchronized (this) {
                String id = f.optString("id");
                there.add(id);
                if (loads.containsKey(id)) continue;
                if (landed.containsKey(id)) {
                    unheard(landed.get(id), true);
                    continue;
                }
                final Load rest = rests.get(id);
                if (rest != null) {
                    JSONObject known = f.optJSONObject("stuck");
                    if (rests(rest) && !rest.why.equals("stopped") && (known == null || !known.has("thor"))) hands.execute(() -> stuck(rest));
                    continue;
                }
                Load l = new Load();
                l.kind = "old";
                l.id = id;
                l.where = f.optString("from", "box") + ":";
                l.name = f.optString("name");
                l.size = f.optLong("size");
                l.sha = f.optString("sha");
                l.time = (long) (f.optDouble("time", 0) * 1000);
                l.work = !f.optString("work").isEmpty();
                l.made = System.currentTimeMillis() / 1000.0;
                add(l);
            }
        }
        Set<String> gone = new HashSet<>();
        synchronized (this) {                           // fetched by Termux meanwhile, or nobody keeps it any more: then it doesn't come by itself either
            for (Load l : rests.values()) if (!there.contains(l.id) && l.why.matches("full|broken")) gone.add(l.id);
            if (rests.keySet().retainAll(there)) write();
        }
        for (String id : gone) home.forget(id);
    }

    /** What couldn't be fetched, and why it isn't now. False: now it is. Nothing is said anew, but the words are about the room there is now. */
    private boolean rests(Load l) {
        long missing = l.why.equals("full") ? missing(l, false) : 0, now = System.currentTimeMillis();
        if (l.tries < TRIES && !l.why.equals("stopped") && missing <= 0 && (now >= l.next || l.next - now > REST << TRIES)) {      // or the clock was put back
            retry(l.id, false);
            return false;
        }
        if (l.why.equals("full")) l.words = missing > 0 ? full(l, missing) : "There wasn't enough room on your Thor for " + l.name + "." + further(l);
        JSONObject j = jobs.get(l.id);
        if (j == null || Jobs.over(j) && !j.optString("words").equals(l.words)) say(l, l.why.equals("stopped") ? "stopped" : "failed", l.why.equals("stopped") ? "" : l.why, l.words);
        return true;
    }

    /** Fetches one that couldn't be fetched. false: there is no such one. hand: because the owner says so. */
    synchronized boolean retry(String id, boolean hand) {
        if (hand && ends.remove(id)) write();
        Load l = rests.remove(id);
        if (l == null) return false;
        l = Load.read(l.note());
        if (hand) l.tries = 0;
        add(l);
        return true;
    }

    /** So many bytes have to go before it has room here. */
    private long missing(Load l, boolean hidden) {
        return l.size - l.done + SPARE - phone.free(hidden);
    }

    /** This is read on the device it was asked from, too. */
    private static String full(Load l, long missing) {
        long step = missing < 1000000000L ? 10000000 : 100000000;
        return "Your Thor has no room for " + l.name + ". Make " + Text.size((Math.max(1, missing) + step - 1) / step * step) + " more room on it, then " + (l.kind.equals("old") && l.tries < TRIES ? "it comes by itself." : "start it again.");
    }

    private static String further(Load l) {
        return l.tries < TRIES ? " It's tried again by itself." : " It's still on the mother box. Start it again when you like.";
    }

    /** Whoever sent it hears why it isn't here. short: so much room is missing for this one alone. */
    private void stuck(Load l) {
        quietly("/took/" + l.id, Text.object("problem", l.why, "short", l.why.equals("full") ? missing(l, false) : 0));
    }

    /** Fetches it to be opened or shared. */
    String open(String where, boolean share) {
        Load l = new Load();
        l.kind = "open";
        l.id = Text.number(16);
        l.where = where;
        l.name = Text.name(where);
        l.made = System.currentTimeMillis() / 1000.0;
        l.share = share;
        synchronized (this) {
            add(l);
        }
        return l.id;
    }

    JSONObject landed(String id) {
        synchronized (this) {
            return landed.get(id);
        }
    }

    /** Takes a file from here to a folder of another device. */
    JSONObject give(String ref, String name, long size, String to) {
        Load l = new Load();
        l.kind = "give";
        l.id = Text.number(16);
        l.name = name;
        l.where = "app:/" + name;
        l.ref = ref;
        l.size = size;
        l.to = to;
        l.made = System.currentTimeMillis() / 1000.0;
        synchronized (this) {
            add(l);
        }
        return job(l, "waiting", "", "");
    }

    /** Stops one of ours. false: it isn't. */
    boolean stop(String id) {
        Load l;
        synchronized (this) {
            l = loads.get(id);
            if (l == null) return false;
            halt(l);
        }
        return !l.kind.equals("copy");
    }

    /** At once, also when it waits for its turn, or for the PC. */
    private void halt(Load l) {
        l.halt.stop();
        if (queue.remove(l) | parked.remove(l)) hands.execute(() -> carry(l));
    }

    synchronized boolean busy() {
        return running > 0;
    }

    /** The PC is there (again): what waited goes on. */
    synchronized void go() {
        unlinked = false;
        queue.addAll(parked);
        parked.clear();
        for (Load l : loads.values()) l.halt.nudge();
        tells();
        next();
    }

    /** The app was unlinked: everything ends and nothing half stays. */
    synchronized void end() {
        unlinked = true;
        if (teller != null) teller.stop();
        for (Load l : loads.values()) l.halt.stop();
        queue.addAll(parked);
        for (Load l : queue) if (!l.ref.isEmpty() && !l.kind.equals("give")) phone.drop(l.ref);
        queue.clear();
        parked.clear();
        loads.clear();
        landed.clear();
        rests.clear();
        ends.clear();
        write();
    }

    // ---------------------------------------------------------------- the work

    private void add(Load l) {
        loads.put(l.id, l);
        queue.add(l);
        write();
        say(l, "waiting", "", "");
        next();
    }

    private synchronized void next() {
        while (running < ATONCE && !queue.isEmpty() && !unlinked) {
            final Load l = queue.poll();
            running++;
            hands.execute(() -> {
                try {
                    carry(l);
                } finally {
                    synchronized (Carrier.this) {
                        running--;
                        next();
                        if (running == 0) home.idle();
                    }
                }
            });
        }
    }

    private JSONObject job(Load l, String state, String problem, String words) {
        JSONObject before = jobs.get(l.id);
        JSONObject j = before == null ? Text.object("id", l.id, "kind", kind(l.name), "from", l.where, "to", l.to, "files", 1, "here", 0, "asked", "app", "by", "app", "made", l.made) : before;
        Text.put(j, "name", l.name, "size", l.size, "done", l.done, "state", state, "problem", problem, "words", words, "at", state.equals("done") ? l.where : "", "ended", state.equals("going") || state.equals("waiting") ? null : System.currentTimeMillis() / 1000.0);
        if (!j.has("speed")) Text.put(j, "speed", 0);
        if (l.kind.equals("open")) Text.put(j, "opens", true);
        return j;
    }

    static String kind(String name) {
        String t = Files.type(name);
        return t.startsWith("image/") ? "picture" : t.startsWith("video/") ? "video" : t.startsWith("audio/") ? "sound" : PROGRAMS.contains(Text.ending(name)) ? "program" : "other";
    }

    private void say(Load l, String state, String problem, String words) {
        jobs.put(job(l, state, problem, words), true, home.clock());
        home.changed();
    }

    /** false: it was stopped just now. */
    private synchronized boolean parks(Load l) {
        return !l.halt.on() && parked.add(l);
    }

    private void carry(Load l) {
        long waited = 0, pause = 1000;
        String why = "", words = "";
        try {
            while (true) {
                long had = l.done;
                try {
                    if (l.kind.equals("give")) up(l);
                    else down(l);
                    return;
                } catch (Away a) {
                    if (l.halt.on() || a.why.equals("stopped")) break;
                    if (a.why.equals("unlinked") && !line.linked()) break;
                    say(l, "waiting", "", Away.words(a.why) + " It goes on by itself.");
                    phone.carry(1, "Waiting for the mother box", -1);
                    home.lost();
                    if (l.done > had) {                 // it got on in between: this is another break, and not still the same one
                        waited = 0;
                        pause = 1000;
                    }
                    if (!home.seen() && waited > LONG || a.why.equals("unlinked") || a.why.equals("unknown")) {
                        if (!l.kind.equals("copy") && !l.kind.equals("old")) {
                            why = "away";
                            words = "The mother box didn't come back.";
                            break;
                        }
                        if (parks(l)) return;           // again when the PC is back and the app is open
                        break;
                    }
                    l.halt.sleep(pause);
                    waited += pause;
                    pause = Math.min(15000, pause * 2);
                } catch (No n) {
                    boolean writes = n.status == 409 && n.what.equals("changed");
                    if (writes && !l.kind.equals("give") && ++l.changed < 4) {      // somebody writes to it: once more from the beginning, when they may be done
                        again(l);
                        say(l, "waiting", "changed", "It changed while it was being copied. It goes on by itself.");
                        l.halt.sleep(WRITES << l.changed);
                        continue;
                    }
                    if (n.status == 503 || n.status == 429 || n.status == 502 && waited < 5000) {
                        say(l, "waiting", n.what, n.words.isEmpty() ? "The other device doesn't answer." : n.words + (n.words.endsWith(".") ? "" : ".") + " It goes on by itself.");
                        if (l.done > had) {
                            waited = 0;
                            pause = 1000;
                        }
                        if (waited > LONG && !home.seen()) {
                            if (l.kind.equals("copy") || l.kind.equals("old")) {    // the other device is off for the night: no reason to forget it
                                if (parks(l)) return;
                                break;
                            }
                            why = n.what;
                            words = n.words;
                            break;
                        }
                        l.halt.sleep(pause);
                        waited += pause;
                        pause = Math.min(15000, pause * 2);
                        continue;
                    }
                    why = n.status == 404 || n.status == 410 ? "gone" : n.status == 507 ? "full" : "broken";
                    words = writes ? l.kind.equals("give") ? l.name + " changed while it was being sent. Send it once more." : "Something still writes to that file. " + (l.kind.equals("copy") ? "Copy it again" : "Try again") + " when that's over."
                            : n.words.isEmpty() ? n.status == 404 ? "It isn't there any more." : "That didn't work." : n.words;
                    break;
                } catch (IOException e) {
                    boolean hidden = l.kind.equals("open"), here = !l.kind.equals("give"), full = here && phone.free(hidden) < Math.max(1, l.size - l.done) + (50 << 20);
                    why = full ? "full" : "broken";
                    words = full ? full(l, missing(l, hidden)) : l.name + (here ? " couldn't be saved here." : " couldn't be read on your Thor. Send it once more.");
                    break;
                }
            }
        } catch (RuntimeException e) {
            why = "broken";
            words = "Something in the app broke.";
            phone.log("carrier: " + e.getClass().getSimpleName());
        }
        if (!l.kind.equals("give") && !l.ref.isEmpty() || l.ref.startsWith("open/")) phone.drop(l.ref);
        boolean stopped = l.halt.on(), old = l.kind.equals("old");
        if (old) {                                      // it stays on the PC, and the PC goes on telling of it
            boolean cost = l.done > 0 || !why.equals("full");
            l.why = stopped ? "stopped" : why;
            if (cost) l.tries++;
            l.next = cost ? System.currentTimeMillis() + (REST << l.tries) : 0;
            l.ref = l.stamp = "";
            l.done = 0;
            if (why.equals("full")) words = full(l, missing(l, false));
            if (why.equals("broken")) words += further(l);
            l.words = stopped ? "" : words;
        }
        synchronized (this) {
            loads.remove(l.id);
            if (unlinked) return;
            if (old) rests.put(l.id, l);
            if (stopped && l.kind.equals("copy")) ends.add(l.id);
            write();
        }
        JSONObject end = job(l, stopped ? "stopped" : "failed", stopped ? "" : why, stopped ? "" : words);
        home.over(end);
        jobs.put(end, l.kind.equals("open") || l.kind.equals("give") || old, home.clock());
        home.changed();
        if (l.kind.equals("copy")) tell(l, Text.object("state", stopped ? "stopped" : "failed", "why", why, "words", words, "done", l.done));
        if (old && !stopped) stuck(l);
    }

    private void tell(Load l, JSONObject what) {
        if (l.halt.on()) ended(l.id);
        else quietly("/look/copy/" + l.id, what);
    }

    private void ended(String id) {
        if (quietly("/look/copy/" + id + "/stop", new JSONObject())) synchronized (this) {
            if (ends.remove(id)) write();
        }
    }

    /** Whether the PC has heard it. If not, it hears it with the next one. */
    private boolean quietly(String path, JSONObject what) {
        try {
            line.ask("POST", path, what, 10, new Halt());
            return true;
        } catch (Away e) {
            return false;
        } catch (No n) {
            return n.status == 404;                     // it has forgotten it
        }
    }

    private void again(Load l) {
        if (!l.ref.isEmpty()) phone.drop(l.ref);
        l.ref = l.stamp = "";
        l.done = 0;
    }

    /** From another device to here. */
    private void down(Load l) throws Away, No, IOException {
        boolean hidden = l.kind.equals("open"), old = l.kind.equals("old");
        if (hidden && PROGRAMS.contains(Text.ending(l.name))) throw new No(422, "program", "Programs aren't opened from here. Copy it instead.");
        l.done = l.ref.isEmpty() ? 0 : Math.max(0, phone.have(l.ref));
        if (!l.ref.isEmpty() && phone.have(l.ref) < 0) again(l);
        if (!l.stamp.isEmpty() && l.done > l.size) again(l);
        Halt halt = new Halt();                         // of this one try; l.halt ends the whole thing
        Closeable both = halt::stop;
        l.halt.holds(both);
        MessageDigest sum = old ? Text.sha() : null;
        Pull pull = null;
        try {
            if (old) {
                if (l.done > 0) try (InputStream in = phone.open(l.ref)) {
                    byte[] b = new byte[1 << 16];
                    for (int n; (n = in.read(b)) > 0; ) sum.update(b, 0, n);
                }
            } else {
                pull = l.done > 0 && l.done == l.size ? null : new Pull(line, turns, hands, halt, l.where, l.stamp, l.done, -1, 3, 65);
                if (pull != null) {
                    if (pull.size == 0 && l.size > 0) throw new No(409, "changed", "");           // just emptied: whoever did that is about to fill it
                    l.size = pull.size;
                    l.stamp = pull.stamp;
                }
            }
            long missing = missing(l, hidden);
            if (missing > 0) throw new No(507, "full", full(l, missing));
            if (l.ref.isEmpty()) l.ref = phone.begin(Text.clean(l.name), hidden, l.work);
            synchronized (this) {
                write();
            }
            if (l.kind.equals("copy")) report(l, "going");
            say(l, "going", "", "");
            Pace pace = new Pace(l.done);
            try (OutputStream out = phone.append(l.ref)) {
                while (l.done < l.size) {
                    if (l.halt.on()) throw new Away("stopped");
                    byte[] b;
                    int n;
                    if (old) {
                        b = line.file(l.id, l.done, (int) Math.min(Pull.BIG, l.size - l.done), 65, halt);
                        n = b.length;
                        sum.update(b, 0, n);
                    } else {
                        Line.Piece p = pull.next();
                        b = p == null ? null : p.bytes;
                        n = p == null ? 0 : p.length;
                    }
                    if (n == 0) throw new Away("silent");
                    out.write(b, 0, n);
                    l.done += n;
                    if (!pace.on(l.done)) continue;
                    say(l, pace);
                    if (l.kind.equals("copy") && pace.report() && report(l, "going").equals("stopped")) {
                        l.halt.stop();
                        throw new Away("stopped");
                    }
                }
            }
            if (phone.have(l.ref) != l.size) throw new IOException("size");
            if (l.changed > 0 && !old) line.piece(l.where, 0, 1, l.stamp, 20, halt);        // still the same one as when it began?
            if (old && !Text.same(Text.hex(sum.digest()), l.sha)) {
                again(l);
                if (l.reported) throw new No(422, "sum", l.name + " arrived broken.");
                l.reported = true;
                throw new Away("silent");
            }
        } finally {
            l.halt.drops(both);
            halt.stop();
            if (pull != null) pull.stop();
        }
        String name = phone.finish(l.ref, Text.clean(l.name), hidden ? 0 : old ? own(l.time) : date(l.where)), at = hidden ? "" : "thor:/Download/Legion/" + (l.work ? "Workshop/" : "") + name;
        JSONObject here = Text.object("id", l.id, "ref", l.ref, "name", name, "size", l.size, "at", at);
        if (!hidden) Text.put(here, "untold", true, "old", old, "since", System.currentTimeMillis());
        synchronized (this) {
            loads.remove(l.id);
            if (unlinked) return;
            landed.remove(l.id);
            landed.put(l.id, here);
            write();
        }
        l.name = name;
        l.done = l.size;
        String where = l.where;
        l.where = at;
        JSONObject j = job(l, "done", "", "");
        l.where = where;
        jobs.put(j, hidden || old, home.clock());
        home.changed();
        home.over(j);
        if (!hidden && !told(here)) tells();
        if (hidden && home.seen()) {
            String words = phone.show(l.ref, name, l.share);
            if (!words.isEmpty()) {
                Text.put(j, "words", words);
                jobs.put(j, true, home.clock());
                home.changed();
            }
        }
    }

    /** How far it is. "stopped": then it isn't wanted any more. */
    private String report(Load l, String state) throws Away, No {
        try {
            return line.ask("POST", "/look/copy/" + l.id, Text.object("done", l.done, "state", state), 10, l.halt).optString("state");
        } catch (No n) {
            if (n.status == 404) return "stopped";      // the PC has forgotten it
            throw n;
        }
    }

    private void say(Load l, Pace pace) {
        JSONObject j = job(l, "going", "", "");
        Text.put(j, "speed", (long) pace.speed);
        jobs.put(j, true, home.clock());
        home.changed();
        if (pace.report) phone.carry(1, l.name, l.size > 0 ? (int) (l.done * 100 / l.size) : 0);
    }

    /** From here to a folder of another device. */
    private void up(Load l) throws Away, No, IOException {
        long at = l.done;
        Pace pace = new Pace(at);
        while (true) {
            try (InputStream in = phone.open(l.ref)) {
                for (long left = at, n; left > 0; left -= n) if ((n = in.skip(left)) <= 0) throw new IOException("short");
                byte[] b = new byte[1 << 20];
                while (true) {
                    if (l.halt.on()) throw new Away("stopped");
                    int n = 0;
                    for (int m; n < b.length && (m = in.read(b, n, b.length - n)) > 0; ) n += m;
                    if (l.size < 0) throw new IOException("size");
                    String now = phone.version(in);                 // of what was just read, so nothing that changes meanwhile is ever put together from two
                    if (l.stamp.isEmpty() && !now.isEmpty()) {
                        l.stamp = now;
                        synchronized (this) {
                            write();
                        }
                    }
                    if (!now.isEmpty() && !now.equals(l.stamp)) throw new No(409, "changed", "");
                    long since = home.turn();
                    JSONObject r = line.ask("POST", "/look/give?id=" + l.id + "&at=" + at + "&size=" + l.size + "&name=" + Text.encode(l.name) + "&to=" + Text.encode(l.to) + (l.stamp.matches("\\d+\\..*") && !l.ref.startsWith("open/") ? "&time=" + l.stamp.substring(0, l.stamp.indexOf('.')) : ""), java.util.Arrays.copyOf(b, n), 60, l.halt);
                    at = l.done = r.optLong("have", at + n);
                    if (r.optBoolean("done")) {
                        if (l.ref.startsWith("open/")) phone.drop(l.ref);          // only written down here to be sent
                        synchronized (this) {
                            loads.remove(l.id);
                            write();
                        }
                        home.begun(Text.list(r, "copies"), since);
                        home.changed();
                        return;
                    }
                    if (n == 0) throw new IOException("short");
                    if (pace.on(at)) say(l, pace);
                }
            } catch (No n) {
                long have = n.all.optLong("have", -1);
                if (n.status != 409 || have < 0 || have == at || have > l.size) throw n;
                at = l.done = have;
            }
        }
    }

    /** How fast, and when to say so. */
    private static final class Pace {
        private long said = System.nanoTime(), told = said, last;
        double speed;
        private double heard = said;
        boolean report;

        Pace(long at) {
            last = at;
        }

        /** Ten times a second is enough. */
        boolean on(long at) {
            long now = System.nanoTime();
            if (now - said < 90000000) return false;
            double one = (at - last) / ((now - heard) / 1e9);
            speed = speed == 0 ? one : speed * .8 + one * .2;
            heard = now;
            last = at;
            said = now;
            report = now - told > 500000000;
            if (report) told = now;
            return true;
        }

        boolean report() {
            return report;
        }
    }
}
