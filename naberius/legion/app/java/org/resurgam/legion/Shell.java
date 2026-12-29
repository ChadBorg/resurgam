package org.resurgam.legion;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.util.ArrayList;
import java.util.List;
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
    private static final int HOLD = 50;

    final Stage stage = new Stage();
    final Line line = new Line();
    final Turns turns = new Turns();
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
    private final AtomicBoolean beating = new AtomicBoolean();
    private JSONObject facts;

    private Halt listening;                             // the one long question, while the app is seen
    private boolean online, refused, look = true, whole = true;
    private String why = "", told = "";
    private String mac = "", lan = "";

    Shell(Phone phone, Files.Shelf shelf, Pictures pictures) {
        this.phone = phone;
        facts = phone.facts();
        files = new Files(line, turns, hands, shelf, pictures);
        jobs = new Jobs((job, when) -> all("copy", job, when));
        jobs.away(phone.kept("away"));
        carrier = new Carrier(line, turns, hands, phone, jobs, this);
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
        String why = !linked || refused ? "unlinked" : online ? "" : this.why.isEmpty() ? "silent" : this.why;
        boolean fine = online && !refused;
        return Text.object("linked", linked && !refused, "online", linked && fine, "look", look, "why", why, "words", fine && !look ? OLD : refused && linked ? "This app isn't linked with the mother box any more. On the PC, ask for a new code." : why.isEmpty() ? "" : Away.words(why),
                "can", Text.object("speak", facts.optBoolean("speak"), "wake", canWake(), "notify", facts.optBoolean("notify"), "tilt", facts.optBoolean("tilt")),
                "set", Text.object("swapab", buttons.swapab, "second", phone.kept("second").isEmpty() ? "auto" : phone.kept("second")),
                "app", facts.optString("app"), "webview", facts.optString("webview"), "android", facts.optInt("android"), "fake", false);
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
        side.seen = yes;
        if (!yes) buttons.none();
        stage.tell();
        listen();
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

    // ---------------------------------------------------------------- the news

    /** Keeps the one question open while somebody looks, and none otherwise. */
    synchronized void listen() {
        boolean want = stage.seen() && line.linked();
        if (want == (listening != null)) return;
        if (!want) {
            listening.stop();
            listening = null;
            line.rest();
            return;
        }
        final Halt halt = listening = new Halt();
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

    private void hear(Halt halt) {
        String of = "";
        long now = 0;
        int lost = 0;
        while (!halt.on()) {
            boolean all;
            synchronized (this) {
                all = whole;
            }
            if (all) now = 0;
            try {
                long free = phone.free(false) / 1000000000L;
                int battery = phone.battery();
                JSONObject n = line.ask("GET", "/wait?after=" + now + "&of=" + Text.encode(of) + "&v=1&live=1" + (battery >= 0 ? "&battery=" + battery : "") + "&free=" + free, (JSONObject) null, now == 0 ? 15 : HOLD + 15, halt);
                if (halt.on()) return;
                all |= !n.optString("of").equals(of);
                of = n.optString("of");
                now = n.optLong("now");
                lost = 0;
                heard(n, all);
                halt.sleep(all ? 1 : 60);               // many small changes come together
            } catch (Away a) {
                if (halt.on()) return;
                lost++;
                if (a.why.equals("unlinked")) set(false, "unlinked", true);
                else if (lost > 1 || a.why.equals("tailscale") || !online) set(false, a.why, false);
                now = 0;
                halt.sleep(lost == 1 && !a.why.equals("unlinked") ? 300 : a.why.equals("unlinked") ? 20000 : Math.min(8000, 500L << Math.min(lost, 5)));
            } catch (No n) {
                if (n.status != 503) set(false, "silent", false);
                now = 0;
                halt.sleep(Math.min(15000, 1000L << Math.min(++lost, 4)));
            } catch (RuntimeException e) {
                phone.log("news: " + e.getClass().getSimpleName());
                halt.sleep(5000);
            }
        }
    }

    private void heard(JSONObject n, boolean all) {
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
        set(true, "", false);
        n.remove("jobs");
        Text.put(n, "all", all);
        all("news", n, 0);
        this.jobs.take(jobs, all, clock());
        changed();
        carrier.look(jobs);
        carrier.files(waiting);
        if (back) carrier.go();
    }

    private void set(boolean online, String why, boolean refused) {
        synchronized (this) {
            this.online = online;
            this.why = why;
            this.refused = refused;
        }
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
        switch (m.optString("do")) {
            case "clock": then.got(Text.object("clock", clock())); break;
            case "hello":
                from.ready = true;
                stage.fresh(from);
                then.got(Text.object("version", VERSION, "state", state(), "screens", stage.view(from), "copies", jobs.list(clock())));
                stage.tell();
                afresh();
                break;
            case "tell":
                Stage.Side other = stage.other(from);
                boolean there = other.seen && other.ready && other.page != null && words.length() < 300000;
                if (there) other.page.send(Text.object("on", "tell", "with", w.opt("what"), "when", w.optDouble("when")).toString());
                break;
            case "call": hands.execute(() -> then.got(call(w))); break;
            case "copy": hands.execute(() -> then.got(copy(w.optJSONArray("from"), w.optString("to")))); break;
            case "stop": hands.execute(() -> then.got(stop(w.optString("id")))); break;
            case "again": hands.execute(() -> then.got(repeat(w.optString("id")))); break;
            case "forget":
                List<String> gone = jobs.forget(w.optString("id"));
                phone.keep("away", jobs.away());
                all("forgot", new JSONArray(gone), 0);
                then.got(Text.object("ok", !gone.isEmpty()));
                break;
            case "open": hands.execute(() -> then.got(open(w.optString("what"), w.optBoolean("share")))); break;
            case "pick": pick(w.optString("to"), then); break;
            case "speak": phone.speak(then); break;
            case "vibrate": phone.vibrate(Math.max(1, Math.min(200, w.optInt("ms")))); break;
            case "log": phone.log("page: " + Text.clean(w.optString("words")).replaceAll("\\S*[/:]\\S*", "…")); break;
            case "leave": phone.leave(); break;
            case "focus": phone.focus(from == stage.first); break;
            case "link": hands.execute(() -> then.got(link(w.optString("code"), w.optString("at")))); break;
            case "unlink": hands.execute(() -> then.got(unlink())); break;
            case "wake": hands.execute(() -> then.got(wake())); break;
            case "echo": hands.execute(() -> then.got(echo(w.optString("head")))); break;
            case "tilt": phone.tilt(w.optBoolean("on")); break;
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
                }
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
        side.ready = false;
        side.page = null;
        stage.tell();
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
            Text.put(r, "status", n.status, "words", n.words.isEmpty() && !look && n.status == 404 ? OLD : n.words);
            return r;
        } catch (Away a) {
            if (a.why.equals("silent") || a.why.equals("slow") || a.why.equals("tailscale")) lost();
            return Text.object("status", 0, "problem", "away", "why", a.why, "words", Away.words(a.why));
        }
    }

    /** Every place of the PC's that the page may ask for, and nothing that could be mistaken for something else. */
    private static boolean good(String method, String path) {
        return (method.equals("GET") || method.equals("POST")) && path.matches("/[a-z]+(/[0-9A-Za-z_-]+)*(\\?[!-\"$-~]*)?") && path.length() < 12000 && !path.matches("/(pair|unpair|wait|file|phone)\\b.*");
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

    private JSONObject copy(JSONArray from, String to) {
        final String id = Text.number(16);
        JSONObject r = answered(() -> {
            for (int go = 0; ; go++) {
                try {
                    return line.ask("POST", "/look/copy", Text.object("from", from == null ? new JSONArray() : from, "to", to, "by", "app", "id", id), 15, new Halt());
                } catch (Away a) {                      // the same number twice is the same copy
                    if (go > 1 || !a.why.equals("silent")) throw a;
                }
            }
        });
        JSONArray made = Text.list(r, "copies");
        jobs.take(made, false, clock());
        changed();
        carrier.look(made);
        return r;
    }

    private JSONObject stop(String id) {
        if (!id.matches("[0-9a-z]{8,40}")) return Text.object("status", 400, "problem", "call", "words", "");
        if (carrier.stop(id)) return Text.object("status", 200);
        JSONObject r = answered(() -> line.ask("POST", "/look/copy/" + id + "/stop", new JSONObject(), 10, new Halt()));
        if (r.optInt("status") == 200 && r.has("id")) {
            jobs.take(new JSONArray().put(r), false, clock());
            changed();
        }
        return r;
    }

    private JSONObject repeat(String id) {
        if (!id.matches("[0-9a-z]{8,40}")) return Text.object("status", 400, "problem", "call", "words", "");
        JSONObject job = jobs.get(id);
        if (job != null && job.has("opens")) {
            carrier.open(job.optString("from"), false);
            jobs.forget(id);
            all("forgot", new JSONArray().put(id), 0);
            return Text.object("status", 200);
        }
        JSONObject r = answered(() -> line.ask("POST", "/look/copy/" + id + "/again", new JSONObject(), 10, new Halt()));
        if (r.optInt("status") == 200 && r.has("id")) {
            jobs.take(new JSONArray().put(r), false, clock());
            changed();
            carrier.look(new JSONArray().put(r));
        }
        return r;
    }

    private JSONObject open(String what, boolean share) {
        JSONObject here = carrier.landed(what);
        if (here != null) {
            String words = phone.have(here.optString("ref")) < 0 ? "It's no longer there." : Carrier.PROGRAMS.contains(Text.ending(here.optString("name"))) && !share ? "Programs aren't opened from here. It's in Download, Legion."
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
            JSONArray files = Text.list(got, "files"), made = new JSONArray();
            for (int i = 0; i < Math.min(100, files.length()); i++) {
                JSONObject f = files.optJSONObject(i);
                made.put(carrier.give(f.optString("ref"), Text.clean(f.optString("name")), f.optLong("size"), to));
            }
            then.got(Text.object("ok", made.length() > 0, "copies", made, "words", got.optString("words")));
        });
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

    private boolean canWake() {
        String mac = this.mac.replaceAll("[^0-9a-fA-F]", "");
        if (mac.length() != 12 || !lan.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return false;
        InetAddress own = Line.way(lan);
        return own != null && own.getHostAddress().substring(0, own.getHostAddress().lastIndexOf('.') + 1).equals(lan.substring(0, lan.lastIndexOf('.') + 1));
    }

    private JSONObject wake() {
        String mac = this.mac.replaceAll("[^0-9a-fA-F]", "");
        if (mac.length() != 12) return Text.object("ok", false, "words", "I don't know yet how to wake the mother box. It has to be on once while this app is open.");
        if (!canWake()) return Text.object("ok", false, "words", "The mother box can only be woken from the same Wi-Fi at home.");
        byte[] call = new byte[102];
        for (int i = 0; i < 102; i++) call[i] = i < 6 ? (byte) 0xff : (byte) Integer.parseInt(mac.substring((i - 6) % 6 * 2, (i - 6) % 6 * 2 + 2), 16);
        boolean sent = false;
        for (String to : new String[] {"255.255.255.255", lan.substring(0, lan.lastIndexOf('.')) + ".255", lan}) {
            try (DatagramSocket s = new DatagramSocket()) {
                s.setBroadcast(true);
                s.send(new DatagramPacket(call, call.length, new InetSocketAddress(to, 9)));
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
            line.link(host, port, kept);
            synchronized (this) {
                online = refused = false;
                why = "";
                look = true;
            }
            tellState();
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
                if (!(e instanceof Away && ((Away) e).why.equals("unlinked"))) words += " The mother box doesn't know yet. On the PC, take this app off its list, too.";
            }
        }
        synchronized (this) {
            if (listening != null) listening.stop();
            listening = null;
            line.link("", 0, null);
            online = refused = false;
            why = mac = lan = "";
        }
        carrier.end();
        jobs.clear();
        files.clear();
        phone.forget();
        tellState();
        return Text.object("ok", true, "words", words);
    }

}
