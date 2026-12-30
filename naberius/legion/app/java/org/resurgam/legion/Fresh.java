package org.resurgam.legion;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * New versions of this app. They come from the PC over the signed line, nobody else is ever asked. One is fetched while the app is open, looked at here (whole, ours, newer), and put in when
 * nothing is under way and nobody looks, or at once when the owner says so. Whether it is really ours, Android checks once more: it takes only what the same key has signed.
 */
final class Fresh {
    static final long AGAIN = 10 * 60 * 1000;            // so long after something that didn't work
    private static final long SOON = 10 * 60 * 1000;     // so long "now" counts: Android ends the app when the owner has allowed it
    private static final int PIECE = 1 << 20;
    private static final long PAUSE = 2000;
    static long patience = 60 * 1000;                    // so long the PC may be silent in the middle of fetching: it ends for about seven seconds to put its own new version in. Half of it when it hasn't even answered: it may simply be off
    static final String BACK = "Your PC is putting its own new version in. One moment.", QUIET = "Your PC has gone quiet. It may be putting its own new version in. One moment.";

    interface Home {
        boolean seen();

        /** Something is being copied, was begun here and isn't over, or another app is just reading a file through this one: a game, say, whose file would be gone. */
        boolean busy();

        /** The PC has answered until just now. */
        boolean there();

        void changed();
    }

    private final Line line;
    private final Phone phone;
    private final ExecutorService hands;
    private final Home home;
    final int number;
    private final String date;
    private final JSONArray brought;                    // what this version brought, for as long as it is here
    private JSONArray news = new JSONArray();
    private int there, have, bad;                       // what the PC has, what lies here, what Android didn't take
    private volatile int percent;                       // how much of the one that comes is here
    private String step = "", words = "";               // "", fetching, ready, asks, putting
    private boolean away;                               // words are only about the PC being off or out of reach. Nothing is broken then
    private String moment = "";                         // the PC is away in the middle of it, and it's tried again by itself: that's what is said meanwhile, and not words
    private int failed;                                 // words are about putting this one in, and not about finding or fetching it
    private String why = "", reason = "";               // then: what that means for the owner, and what Android said
    private boolean wanted;                             // the owner said now, and something was still under way
    private long later;
    private boolean begun, waits;                       // waits: it lay here already when the app was opened, so leaving didn't bring it in
    private boolean open;                               // the owner has put this one in from the page "Version", and it hasn't been shown to them there yet
    private final Object one = new Object();

    Fresh(Line line, Phone phone, ExecutorService hands, Home home, JSONObject facts) {
        this.line = line;
        this.phone = phone;
        this.hands = hands;
        this.home = home;
        number = facts.optInt("number", 1);
        date = facts.optString("date");
        brought = Text.list(facts, "new");
        open = phone.kept("page").equals(String.valueOf(number));
        if (!open && !phone.kept("page").isEmpty()) phone.keep("page", "");     // another one was meant, and it didn't go in
        String was = phone.kept("version");
        if (was.isEmpty()) phone.keep("version", String.valueOf(number));       // put on by hand: nothing to tell
        else if (!was.equals(String.valueOf(number)) && facts.optJSONArray("new") != null) news = facts.optJSONArray("new");
    }

    /** What people read: 5 is 1.0.5, 15 is 1.1.5, 20 is 1.2.0, 100 is 2.0.0. The number itself is a whole one everywhere else. */
    static String name(int number) {
        return number / 100 + 1 + "." + number / 10 % 10 + "." + number % 10;
    }

    synchronized JSONObject state() {
        boolean calm = moment.isEmpty();
        return Text.object("number", number, "date", date, "there", Math.max(there, have), "may", phone.may(), "returns", phone.returns(), "proven", phone.kept("returned").equals("did"), "step", step, "part", step.equals("fetching") ? percent : 0, "wanted", wanted,
                "words", calm ? words : moment, "away", away || !calm, "moment", !calm, "failed", calm ? failed : 0, "why", calm ? why : "", "reason", calm ? reason : "", "waits", waits && step.equals("ready"), "new", news, "brought", brought, "open", open);
    }

    private void step(String step, String words) {
        step(step, words, false);
    }

    private void step(String step, String words, boolean away) {
        step(step, words, away, 0, "", "");
    }

    private void step(String step, String words, boolean away, int failed, String why, String reason) {
        synchronized (this) {
            this.failed = failed;
            this.why = why;
            this.reason = reason;
            this.step = step;
            this.words = words;
            this.away = away;
            moment = "";
        }
        home.changed();
    }

    /** The PC is silent in the middle of it. since: from when on, or 0 if that's new. Gives since, after a pause, or 0 if it's given up: it has been silent for too long, or it's something else. */
    private long silent(Away a, long since, long most, String words) {
        long now = ms();
        if (since == 0) since = now;
        if (!gone(a) || now - since >= most) return 0;
        moment(words);
        new Halt().sleep(Math.min(PAUSE, most / 4));
        return since;
    }

    private static boolean gone(Away a) {
        return a.why.matches("silent|slow");
    }

    private void moment(String words) {
        synchronized (this) {
            if (moment.equals(words)) return;
            moment = words;
        }
        home.changed();
    }

    private synchronized String step() {
        return step;
    }

    private static long ms() {
        return System.nanoTime() / 1000000;
    }

    private File file(int n) {
        return new File(phone.fresh(), "Legion-" + n + ".apk");
    }

    /** At the start: what lies here from the last time. */
    void begin() {
        synchronized (one) {
            if (begun) return;
            begun = true;
            File[] all = phone.fresh().listFiles();
            int best = 0;
            if (all != null) for (File f : all) {
                int n = f.getName().matches("Legion-\\d{1,9}\\.apk") ? Integer.parseInt(f.getName().replaceAll("\\D", "")) : 0;
                if (n > Math.max(number, best) && phone.fits(f, n).isEmpty()) best = n;
            }
            if (all != null) for (File f : all) if (best == 0 || !f.equals(file(best))) f.delete();
            if (best == 0) return;
            synchronized (this) {
                have = best;
                waits = true;
            }
            step("ready", "");
        }
        String now = phone.kept("now");
        if (now.matches("\\d{1,18}") && Math.abs(System.currentTimeMillis() - Long.parseLong(now)) < SOON && phone.may()) now();
    }

    // ---------------------------------------------------------------- fetching

    /** The PC says in its news which one it has. */
    void heard(int n) {
        synchronized (this) {
            if (n > there) there = n;
            if (n <= Math.max(number, have) || n == bad || step.equals("fetching") || step.equals("putting") || ms() < later) return;
            step = "fetching";
        }
        hands.execute(this::fetch);
    }

    /** The owner asks. Gives a sentence. If nobody knows, "why" is the reason alone, and away says that the PC is only off or out of reach: that's nobody's fault. */
    JSONObject look() {
        String own = "This is " + name(number) + ".", nobody = "Nobody knows if there is a newer one";
        long since = 0;
        boolean there = home.there();
        while (true) try {
            JSONObject a = line.ask("POST", "/renew", new JSONObject(), 120, new Halt());
            moment("");
            int n = a.optInt("number");
            synchronized (this) {
                if (n > this.there) this.there = n;
                bad = 0;
            }
            if (n <= number) {
                over();
                if (have > number) return Text.object("ok", true, "words", name(have) + " is ready.");       // the PC has lost its own copy of it
                if (a.optBoolean("looked", true)) return Text.object("ok", true, "words", "Nothing newer. " + own);
                String why = "The mother box doesn't get to the new versions. It may have no internet right now. Check again later.";
                return Text.object("ok", false, "words", nobody + ". " + why, "why", why, "away", true);
            }
            if (n > have && !fetch()) {
                JSONObject s = state();
                return Text.object("ok", false, "words", s.optString("words"), "why", s.optString("words"), "away", s.optBoolean("away"));
            }
            over();
            return Text.object("ok", true, "words", name(have) + " is ready.");
        } catch (Away a) {
            if (there && !a.why.equals("slow") && (since = silent(a, since, patience / 2, QUIET)) > 0) continue;
            moment("");
            String why = Away.words(a.why) + (a.why.equals("silent") ? " Wake it, then check again." : "");
            return Text.object("ok", false, "words", nobody + ". " + why, "why", why, "away", true);
        } catch (No n) {
            moment("");
            String why = n.status == 404 ? Shell.OLD : n.words;
            return Text.object("ok", false, "words", n.status == 404 ? why : nobody + ". " + why, "why", why, "away", false);
        }
    }

    /** The PC has answered well: what went wrong before that is over. */
    private void over() {
        if (step().matches("(ready)?") && !state().optString("words").isEmpty()) step(step(), "");
    }

    /** All of it, or nothing. When the PC falls silent in the middle, it goes on from there as soon as the PC is back. */
    private boolean fetch() {
        synchronized (one) {
            File part = new File(phone.fresh(), "part-" + Text.number(8));       // a name of its own each time, so nobody can remember what an earlier one was
            String why, which = "";                     // which: the sum of the one whose beginning is here
            java.security.MessageDigest sum = null;
            boolean away = false, gone = false;
            int n = 0;
            long at = 0, since = 0;
            while (true) {
                why = "";
                try {
                    JSONObject a = line.ask("GET", "/app", (JSONObject) null, 15, new Halt());
                    n = a.optInt("number");
                    long size = a.optLong("size");
                    if (n <= number || n <= have) {
                        part.delete();
                        step(have > number ? "ready" : "", "");
                        return n > number;
                    }
                    if (sum == null || !which.equals(a.optString("sha256"))) {
                        which = a.optString("sha256");
                        sum = Text.sha();
                        part.delete();
                        at = 0;
                    }
                    percent = size < 1 ? 0 : (int) (100 * at / size);
                    step("fetching", "");
                    if (size < 1 || phone.free(true) < 3 * size + (50 << 20)) why = "There isn't enough room here for the new version.";
                    else {
                        try (OutputStream out = new FileOutputStream(part, true)) {
                            while (at < size) {
                                Line.Piece p = line.app(at, (int) Math.min(PIECE, size - at), n, 30, new Halt());
                                if (p.size != size || p.length == 0) throw new Away("stranger");
                                sum.update(p.bytes, 0, p.length);
                                out.write(p.bytes, 0, p.length);
                                at += p.length;
                                since = 0;
                                percent = (int) (100 * at / size);
                                home.changed();
                            }
                        }
                        if (!Text.same(Text.hex(sum.digest()), which)) why = "The new version didn't arrive in one piece. It's fetched again later.";
                        else {
                            why = phone.fits(part, n);
                            if (!why.isEmpty()) synchronized (this) {
                                bad = n;
                            }
                        }
                    }
                    if (why.isEmpty() && !part.renameTo(file(n))) why = "The new version couldn't be kept here.";
                } catch (Away a) {
                    if ((since = silent(a, since, patience, BACK)) > 0) continue;
                    why = "The new version didn't come. " + Away.words(a.why);
                    away = true;
                    gone = gone(a);
                } catch (No no) {
                    why = no.status == 404 ? Shell.OLD : "The new version didn't come. " + no.words;
                } catch (IOException e) {
                    why = phone.free(true) < 50 << 20 ? "There isn't enough room here for the new version." : "The new version couldn't be kept here.";
                }
                break;
            }
            part.delete();
            if (!why.isEmpty()) {
                synchronized (this) {
                    later = gone ? 0 : ms() + AGAIN;    // the PC was only away: as soon as it is heard again
                }
                step(have > number ? "ready" : "", why, away);
                return false;
            }
            int old;
            synchronized (this) {
                old = have;
                have = n;
                waits = false;
                later = 0;
            }
            if (old > 0) file(old).delete();
            step("ready", "");
        }
        if (!home.seen()) phone.quiet();
        return true;
    }

    // ---------------------------------------------------------------- putting it in

    /** Nobody looks any more: then in a minute, if it stays like that. Whoever swipes the app out of the list before that stops it, and Android forgets the minute: they are asked at the next opening. */
    void left() {
        if (step().equals("ready")) phone.quiet();
    }

    /** That minute is over. Gives whether to ask again in a minute, because something was under way. */
    boolean quiet() {
        begin();                                        // Android may have started the app only for this
        if (home.seen() || !step().equals("ready") || !phone.may()) return false;
        if (home.busy()) return true;
        put(false);
        return false;
    }

    /** Whatever ran is done. If the owner has said "now" meanwhile, it's now. */
    void idle() {
        synchronized (this) {
            if (!wanted) return;
        }
        if (!home.busy()) hands.execute(this::now);
    }

    /** The one right this needs, asked for before there is anything to put in. Afterwards the PC is asked at once. */
    void permit(Phone.Later then) {
        phone.permit(got -> {
            home.changed();
            if (phone.may()) hands.execute(() -> then.got(look()));
            else then.got(Text.object("ok", false, "words", "Legion may not renew itself yet. The switch for it is on Android's page."));
        });
    }

    /** The owner says now. */
    JSONObject now() {
        synchronized (this) {
            wanted = false;
        }
        if (step().equals("putting")) return Text.object("ok", true, "words", "It's just going in.");
        if (step().equals("fetching")) return Text.object("ok", true, "words", "It's still coming.");
        if (have <= number) {
            JSONObject r = look();
            if (have <= number) return r;
        }
        if (home.busy()) {
            synchronized (this) {
                wanted = true;
            }
            home.changed();
            return Text.object("ok", true, "words", "Something is still under way. The new version goes in as soon as that is done.");
        }
        if (!phone.may()) {
            phone.keep("now", String.valueOf(System.currentTimeMillis()));      // Android may end the app over this
            phone.permit(got -> {
                if (phone.may()) hands.execute(this::now);
                else phone.keep("now", "");
            });
            return Text.object("ok", true, "words", "");
        }
        put(true);
        return Text.object("ok", step().matches("putting|asks"), "words", state().optString("words"));
    }

    private void put(boolean wished) {
        synchronized (one) {
            if (step().equals("putting")) return;       // pressed twice
            File f = file(have);
            phone.keep("now", "");
            String why = f.isFile() ? phone.fits(f, have) : "The new version isn't there any more.";
            if (!why.isEmpty()) {
                int n = have;
                f.delete();
                synchronized (this) {
                    have = 0;
                }
                step("", why, false, n, "", "");
                return;
            }
            step("putting", "");
            phone.keep("page", wished ? String.valueOf(have) : "");               // where the new one is to open
            try {
                phone.put(f, wished);
            } catch (IOException | RuntimeException e) {
                phone.log("fresh: " + e.getClass().getSimpleName());
                phone.keep("page", "");
                step("ready", "Android didn't take the new version. It's tried again later.", false, have, "", "");
            }
        }
    }

    /** What Android says to it. If all is well, this app isn't there any more to hear it. */
    void said(String what) {
        if (!what.equals("asks")) phone.keep("page", "");
        switch (what) {
            case "asks": step("asks", "Android asks whether the new version may go in."); break;
            case "no": step("ready", ""); break;
            case "full": step("ready", "There isn't enough room for " + name(have) + ".", false, have, "Make some room on this device, then press Apply again.", ""); break;
            default:
                int n = have;
                synchronized (this) {
                    bad = have;
                    file(have).delete();
                    have = 0;
                }
                step("", "Android refused " + name(n) + ". You still have " + name(number) + ".", false, n, "Nothing is lost, Legion runs as before. Check again fetches it once more. If Android refuses it again, tell Claude:", what);
        }
    }

    /** The page "Version" is open again. */
    void opened() {
        phone.keep("page", "");
        synchronized (this) {
            open = false;
        }
        home.changed();
    }

    /** The owner has read what's new. */
    void read() {
        phone.keep("version", String.valueOf(number));
        synchronized (this) {
            news = new JSONArray();
        }
        home.changed();
    }
}
