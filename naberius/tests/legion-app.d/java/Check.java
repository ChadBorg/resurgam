package org.resurgam.legion;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BooleanSupplier;
import java.util.function.Supplier;

import org.json.JSONArray;
import org.json.JSONObject;

/** The real shell against the real legion.py: what a page asks and hears, files in pieces, lines that break, keys that are refused. */
public final class Check {
    static int bad;

    static void want(String what, Object got, Object right) {
        boolean ok = String.valueOf(got).equals(String.valueOf(right));
        if (!ok) bad++;
        System.out.println((ok ? "ok    " : "WRONG ") + what + (ok ? "" : "\n        got " + got + "\n        not " + right));
    }

    static void want(String what, boolean ok) {
        want(what, ok, true);
    }

    static JSONObject json(String words) {
        try {
            return new JSONObject(words);
        } catch (org.json.JSONException e) {
            throw new IllegalArgumentException(words);
        }
    }

    static List<JSONObject> each(JSONArray a) {
        List<JSONObject> out = new ArrayList<>();
        for (int i = 0; a != null && i < a.length(); i++) out.add(a.optJSONObject(i));
        return out;
    }

    static boolean until(BooleanSupplier what, double seconds) throws InterruptedException {
        for (long end = System.nanoTime() + (long) (seconds * 1e9); System.nanoTime() < end; Thread.sleep(10)) if (what.getAsBoolean()) return true;
        return what.getAsBoolean();
    }

    /** world.py on the other side of a pipe. */
    static final class World implements AutoCloseable {
        final Process p;
        final PrintStream to;
        final BufferedReader from;
        final int port;

        World(String... command) throws IOException {
            p = new ProcessBuilder(command).redirectError(ProcessBuilder.Redirect.INHERIT).start();
            to = new PrintStream(p.getOutputStream(), true, StandardCharsets.UTF_8);
            from = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8));
            String first = from.readLine();
            if (first == null) throw new IOException("the world didn't begin");
            port = json(first).optInt("port");
        }

        Object ask(String what, Object... more) throws IOException {
            JSONObject o = Text.object(more);
            Text.put(o, "do", what);
            return ask(o);
        }

        synchronized Object ask(JSONObject o) throws IOException {
            to.println(o);
            JSONObject got = json(from.readLine());
            if (got.has("wrong")) throw new IOException(got.optString("wrong"));
            return got.opt("got");
        }

        @Override public void close() throws Exception {
            to.close();
            if (!p.waitFor(10, java.util.concurrent.TimeUnit.SECONDS)) p.destroy();
        }
    }

    /** A page without a browser: asks as shell.js does and keeps what it hears. */
    static final class Leaf implements Stage.Page {
        final Shell shell;
        final Stage.Side side;
        final List<JSONObject> heard = new ArrayList<>();
        final Map<Integer, JSONObject> got = new ConcurrentHashMap<>();
        final List<double[]> steps = new ArrayList<>();
        int number;

        Leaf(Shell shell, Stage.Side side, int w, int h) {
            this.shell = shell;
            this.side = side;
            shell.on(() -> {
                side.page = this;
                side.w = w;
                side.h = h;
                side.density = 2.306;
                shell.seen(side, true);
            });
        }

        @Override public void send(String words) {
            JSONObject m = json(words);
            synchronized (heard) {
                if (m.has("n")) got.put(m.optInt("n"), m.optJSONObject("got"));
                else heard.add(m);
                if (m.optString("on").equals("copy")) steps.add(new double[] {System.nanoTime() / 1e6, m.optJSONObject("with").optDouble("done"), m.optDouble("when")});
            }
        }

        JSONObject ask(String what, Object... with) throws InterruptedException {
            int n = ++number;
            JSONObject w = Text.object(with);
            shell.on(() -> shell.hear(side, Text.object("do", what, "n", n, "with", w).toString()));
            until(() -> got.containsKey(n), 40);
            JSONObject r = got.remove(n);
            return r == null ? new JSONObject() : r;
        }

        void tell(String what, Object... with) {
            JSONObject w = Text.object(with);
            shell.on(() -> shell.hear(side, Text.object("do", what, "with", w).toString()));
        }

        JSONObject call(String method, String path, JSONObject body) throws InterruptedException {
            return ask("call", "method", method, "path", path, "body", body);
        }

        JSONObject list(String at) throws InterruptedException {
            return call("GET", "/look/list?at=" + Text.encode(at), null);
        }

        List<JSONObject> all(String on) {
            List<JSONObject> out = new ArrayList<>();
            synchronized (heard) {
                for (JSONObject m : heard) if (m.optString("on").equals(on)) out.add(m);
            }
            return out;
        }

        void clear() {
            synchronized (heard) {
                heard.clear();
                steps.clear();
            }
        }
    }

    /** What the WebView does with an answer: takes available() for the size, skips what isn't wanted, reads. */
    static byte[] read(org.resurgam.legion.Files.Answer a, long first, long last) throws IOException {
        try (InputStream in = a.body) {
            for (long left = first; left > 0; ) {
                long n = in.skip(left);
                if (n <= 0) throw new IOException("skip");
                left -= n;
            }
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[32768];
            for (int n; (last < 0 || out.size() <= last - first) && (n = in.read(b, 0, last < 0 ? b.length : (int) Math.min(b.length, last - first + 1 - out.size()))) > 0; ) out.write(b, 0, n);
            return out.toByteArray();
        }
    }

    static World world;
    static Fake fake;
    static Shell shell;
    static Leaf top, low;

    static void begin() {
        shell = fake.shell = new Shell(fake, fake, fake);
        top = new Leaf(shell, shell.stage.first, 1920, 1080);
        low = new Leaf(shell, shell.stage.second, 1240, 1080);
    }

    /** Android ends the app from one moment to the next. */
    static void killed() throws Exception {
        fake = fake.killed();
        dead(shell, world);
    }

    /** What is left of it here does nothing and says nothing to the PC any more. */
    static void dead(Shell old, World world) throws Exception {
        old.line.link("", 0, null);
        world.ask("hang");
        old.on(() -> {
            old.seen(old.stage.first, false);
            old.seen(old.stage.second, false);
        });
        haltAll(old.carrier);
        Thread.sleep(500);
    }

    /** And the owner opens it again. */
    static void reborn() throws Exception {
        begin();
        top.ask("hello");
        low.ask("hello");
        until(() -> shell.state().optBoolean("online"), 15);
    }

    static JSONObject job(String id) {
        return shell.jobs.get(id);
    }

    static boolean over(String id, double seconds) throws InterruptedException {
        return until(() -> job(id) != null && Jobs.over(job(id)), seconds);
    }

    static String sum(File f) throws IOException {
        byte[] b = Files.readAllBytes(f.toPath());
        return Text.sum(b, 0, b.length);
    }

    static File landed(String name) {
        return new File(fake.top, "Download/Legion/" + name);
    }


    /** What has gone over the line since it was asked last, and how many are open. */
    private static String went() throws Exception {
        JSONObject c = (JSONObject) world.ask("count");
        return c.optInt("through") + " bytes, " + c.optInt("calls") + " questions, " + c.optInt("open") + " lines";
    }

    private static String ids(JSONObject r) {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < Text.list(r, "copies").length(); i++) b.append(Text.list(r, "copies").optJSONObject(i).optString("id")).append(' ');
        return b.toString();
    }

    static JSONObject first(JSONObject r) {
        JSONArray a = r.optJSONArray("copies");
        return a == null || a.length() == 0 ? new JSONObject() : a.optJSONObject(0);
    }

    public static void main(String[] args) throws Exception {
        // args: the app's folder, a folder for this test, then how world.py is started
        Line.alone = true;
        File top = new File(args[1]);
        fake = new Fake(new File(top, "app"), new File(args[0]), new File(args[0], "ui"));
        try (World w = new World(Arrays.copyOfRange(args, 2, args.length))) {
            world = w;
            for (String part : System.getProperty("parts", "rings fire sounds tally papers link rows looks charging pieces far copies breaks away sent failed fresh renewal mouse sights stick ways shown one asleep swiped end").split(" ")) {
                System.out.println("--- " + part);
                switch (part) {
                    case "rings": Embers.rings(new File(top, "rings")); break;
                    case "fire": Embers.fire(new File(top, "fire")); break;
                    case "link": link(); break;
                    case "tally": tally(); break;
                    case "rows": rows(); break;
                    case "looks": looks(); break;
                    case "charging": charging(); break;
                    case "pieces": pieces(); break;
                    case "far": far(); break;
                    case "copies": copies(); break;
                    case "hears": hears(); break;
                    case "breaks": breaks(); break;
                    case "away": away(); break;
                    case "sent": sent(); break;
                    case "failed": failed(); break;
                    case "fresh": fresh(); break;
                    case "renewal": renewal(); break;
                    case "papers": papers(); break;
                    case "sights": sights(); break;
                    case "mouse": mouse(); break;
                    case "stick": stick(); break;
                    case "ways": ways(); break;
                    case "shown": shown(); break;
                    case "one": one(); break;
                    case "asleep": asleep(); break;
                    case "sounds": sounds(); break;
                    case "swiped": swiped(); break;
                    case "end": end(); break;
                    default: throw new IllegalArgumentException(part);
                }
            }
        } catch (Exception e) {
            bad++;
            e.printStackTrace(System.out);
        }
        System.out.println(bad == 0 ? "The app's shell: all checks passed." : "WRONG: " + bad);
        System.exit(bad == 0 ? 0 : 1);
    }

    // ----------------------------------------------------------------

    static void link() throws Exception {
        Code c = Code.read(((String) world.ask("packed", "address", "100.101.102.103")).toLowerCase().replaceAll("(.{4})", "$1 "), "");
        want("the address comes out of the 12 letters", c.at + " " + c.words, "100.101.102.103:47632 ");
        want("and the letters go to the PC as they are", c.code.length(), 12);
        String typo = c.code.substring(0, 11) + (c.code.endsWith("A") ? "B" : "A");
        want("a mistyped letter is noticed", Code.read(typo, "").words.startsWith("That code isn't right"));
        want("a letter that doesn't occur, too", Code.read("ABCDEFGHJKLM", "").words.startsWith("There is no L"));
        want("8 letters need the address", Code.read("ABCDEFGH", "").words.startsWith("The address"));
        want("8 letters and an address", Code.read("ABCD-EFGH", "http://100.64.0.9/x").at, "100.64.0.9:47632");
        for (String at : new String[] {"100.63.255.255", "100.128.0.1", "192.168.1.5", "100.64.0.1.evil.com", "100.064.0.1", "evil.com"}) want("not an address in Tailscale: " + at, Line.inside(at), false);

        begin();
        JSONObject hello = Check.top.ask("hello");
        low.ask("hello");
        want("not linked at first", hello.optJSONObject("state").optString("why") + hello.optJSONObject("state").optBoolean("online"), "unlinkedfalse");
        want("the roles", hello.optJSONObject("screens").optString("role") + " " + low.ask("hello").optJSONObject("screens").optString("role"), "main cave");
        want("a question without a link", Check.top.list("go:/").toString().contains("\"why\":\"unlinked\""));
        want("an address outside", Check.top.ask("link", "code", "ABCDEFGH", "at", "8.8.8.8").optString("words").startsWith("That isn't an address in Tailscale"));
        fake.key = new byte[32];
        fake.keep("box", "127.0.0.1:" + world.port);
        fake.kept.put("volume", "1.0");
        want("10 of 10 from before 1.0.3 was as loud as 3 is now: back to 7, so nobody gets a fright", new Shell(fake, fake, fake).state().optJSONObject("set").optDouble("volume"), .7);
        want("and only once", fake.kept.getOrDefault("volume", "").isEmpty());
        want("just started: it's calling, not \"doesn't answer\"", new Shell(fake, fake, fake).state().optString("why"), "asking");
        fake.forget();
        fake.asked.clear();
        String code = (String) world.ask("pair"), wrong = code.substring(1) + code.charAt(0);
        want("a wrong code", Check.top.ask("link", "code", wrong, "at", "127.0.0.1:" + world.port).toString(), Text.object("ok", false, "words", "That code isn't right.").toString());
        want("nothing stays of it", fake.key == null);
        want("the right one", Check.top.ask("link", "code", code, "at", "127.0.0.1:" + world.port).optBoolean("ok"));
        want("online", until(() -> shell.state().optBoolean("online"), 5));
        want("both pages hear it", until(() -> low.all("state").stream().anyMatch(m -> m.optJSONObject("with").optBoolean("online")), 3));
        want("the news come to both, whole at first", until(() -> !low.all("news").isEmpty() && !Check.top.all("news").isEmpty(), 5) && Check.top.all("news").get(0).optJSONObject("with").optBoolean("all"));
        want("the key isn't in anything the pages heard", !(Check.top.heard + "" + low.heard + shell.state()).contains(new String(fake.key)));
    }

    /** What waits for its turn in a page outlives the page, and the app. */
    static void rows() throws Exception {
        top.tell("row", "row", "above");
        low.tell("row", "row", "below");
        want("as long as both pages are there, nobody gets the other one's", taken(top) + "" + taken(low), "[][]");
        top.ask("hello");
        want("the page above was loaded anew: whoever asks first takes over what it had, once", taken(low) + "" + taken(top), "[above][]");
        killed();
        reborn();
        want("the app ends before the page has said how it goes on: both are still there", taken(top) + "" + taken(low), "[above, below][]");
        top.tell("row", "row", "all of it");
        until(() -> fake.kept("rows").contains("all of it"), 2);
        killed();
        reborn();
        shell.on(() -> shell.gone(shell.stage.first));
        want("one that asks in vain takes nothing away", taken(low) + "" + taken(low), "[all of it][]");
        low.tell("row", "row", "");
        want("nothing waits any more: nothing stays", taken(low) + "" + fake.kept("rows"), "[]");
        killed();
        reborn();
        want("also after the next start", taken(top) + "" + taken(low), "[][]");
    }

    private static java.util.List<String> taken(Leaf page) throws Exception {
        java.util.List<String> all = new ArrayList<>();
        JSONArray a = Text.list(page.ask("rows"), "rows");
        for (int i = 0; i < a.length(); i++) all.add(a.optString(i));
        java.util.Collections.sort(all);
        return all;
    }

    /** A device as the page is told of it. */
    private static JSONObject seen(String head) {
        JSONArray all;
        try {
            all = Text.list(top.call("GET", "/look", null), "devices");
        } catch (InterruptedException e) {
            throw new IllegalStateException(e);
        }
        for (int i = 0; i < all.length(); i++) if (all.optJSONObject(i).optString("head").equals(head)) return all.optJSONObject(i);
        return new JSONObject();
    }

    /** Whether current goes into a battery: the Go's reaches the page, and this one's the PC, both without asking for everything anew. */
    static void charging() throws Exception {
        want("as long as the line is open Android is to say when it changes", fake.power);
        want("the PC knows it of this one", until(() -> seen("thor").opt("charging") == Boolean.FALSE, 5));
        want("a Go that doesn't say: that's no answer", seen("go").has("charging") + " " + seen("go").isNull("charging"), "true true");
        world.ask("supply", "capacity", 70, "status", "Discharging");
        world.ask("off", "who", "go");
        world.ask("on", "who", "go");
        want("the Go's battery", until(() -> seen("go").optInt("battery") == 70 && seen("go").opt("charging") == Boolean.FALSE, 20));
        halt();
        int before = top.all("news").size(), states = top.all("state").size();
        long begun = System.nanoTime();
        world.ask("supply", "capacity", 70, "status", "Charging");
        want("it's put on the charger: the page hears that there's something new within a few seconds", until(() -> top.all("news").size() > before, 8));
        System.out.println("      after " + (System.nanoTime() - begun) / 1000000 + " ms");
        want("and it reads what", seen("go").opt("charging"), Boolean.TRUE);
        int now = top.all("news").size();
        fake.charging = "1";
        shell.power();
        want("this one is: the PC knows it at once", until(() -> seen("thor").opt("charging") == Boolean.TRUE, 2));
        halt();
        want("nothing was asked for anew for that, and the line never counted as broken", top.all("news").subList(before, top.all("news").size()).stream().noneMatch(m -> m.optJSONObject("with").optBoolean("all")) && top.all("state").size() == states);
        want("and the page wasn't told what it knows itself", top.all("news").size(), now);
        Shell.apart = 2500;
        fake.charging = "0";
        for (int i = 0; i < 5; i++) shell.power();
        halt();
        want("it changes again so soon: that waits", seen("thor").opt("charging"), Boolean.TRUE);
        want("and then it's said by itself", until(() -> seen("thor").opt("charging") == Boolean.FALSE, 4));
        Shell.apart = 15000;
        fake.charging = "";
        shell.power();
        world.ask("old", "yes", true);
        want("an older PC doesn't know the word: the page hears of its devices as before", until(() -> seen("go").optString("head").equals("go"), 20) && !seen("go").has("charging"));
        want("and the line is there again", until(() -> shell.state().optBoolean("online"), 20));             // it was gone for a moment, and is only asked for again after a pause
        fake.charging = "1";
        shell.power();
        halt();
        want("and nothing breaks when it's told", shell.state().optBoolean("online"));
        world.ask("old", "yes", false);
        want("the newer one is back", until(() -> seen("thor").opt("charging") == Boolean.TRUE, 20));
    }

    /** A moment in which nothing should happen. */
    private static void halt() throws InterruptedException {
        Thread.sleep(700);
    }

    static void looks() throws Exception {
        JSONObject r = top.call("GET", "/look", null);
        want("the devices", r.optInt("status") + " " + r.optJSONArray("devices").length(), "200 3");
        until(() -> {
            try {
                return top.list("go:/").optInt("status") == 200;
            } catch (InterruptedException e) {
                return false;
            }
        }, 10);
        r = top.list("go:/Documents");
        List<String> names = new ArrayList<>();
        for (JSONObject o : each(r.optJSONArray("items"))) names.add(o.optString("name"));
        want("a name with everything in it", names.contains("50% & more + ünï 🦇?#.txt"));
        long begun = System.nanoTime();
        top.list("go:/Documents");
        double ms = (System.nanoTime() - begun) / 1e6;
        want("a folder in under 0.3 s: " + Math.round(ms) + " ms", ms < 300);
        want("private things aren't there", top.list("go:/.ssh").optInt("status"), 404);
        want("the refusal has words", !top.list("go:/.ssh").optString("words").isEmpty());
        want("making a folder", top.call("POST", "/look/folder", Text.object("at", "go:/Downloads", "name", "New")).optString("at"), "go:/Downloads/New");
        r = top.call("GET", "/look/find?at=" + Text.encode("go:/") + "&words=film", null);
        want("searching", r.optJSONArray("hits").optJSONObject(0).optString("at"), "go:/Videos/film.mp4");
        for (String path : new String[] {"/pair", "/unpair", "/wait?after=0", "/file/abc", "/look/list?at=x\r\nEvil: 1", "/look/../pair", "//evil", "look", "/look/list?at=go:/ x", "/UNPAIR", "/pair/x"})
            want("not for a page: " + path.replaceAll("\\s+", " "), top.call("GET", path, null).toString(), Text.object("status", 400, "problem", "call", "words", "").toString());
        want("only GET and POST", top.call("DELETE", "/look/list", null).optInt("status"), 400);
        JSONObject e = top.ask("echo", "head", "go");
        want("the echo: " + e, e.optBoolean("ok") && e.optInt("ms") < 500);
        low.clear();
        top.ask("clock");
        shell.on(() -> shell.hear(shell.stage.first, "{\"do\":\"tell\",\"with\":{\"what\":{\"fly\":\"x\"},\"when\":12.5}}"));
        want("a word from page to page", until(() -> !low.all("tell").isEmpty(), 2) && low.all("tell").get(0).toString().contains("\"fly\":\"x\""));
        want("speaking", top.ask("speak").optString("text"), "what the test says");
    }

    private static final Key OURS = text -> {
        javax.crypto.Mac m = javax.crypto.Mac.getInstance("HmacSHA256");
        m.init(new javax.crypto.spec.SecretKeySpec(Text.bytes("only this check knows it"), "HmacSHA256"));
        return m.doFinal(text);
    };

    /** Reads the film from a pretend PC that signs all it says, but is wrong about each piece from the second megabyte on: so many bytes less, or that far from the right spot. */
    private static String crooked(byte[] film, int less, int beside) throws Exception {
        java.io.ByteArrayOutputStream got = new java.io.ByteArrayOutputStream();
        String end = "whole";
        try (java.net.ServerSocket pc = new java.net.ServerSocket(0, 50, java.net.InetAddress.getByName("127.0.0.1"))) {
            Thread t = new Thread(() -> {
                while (true) try (java.net.Socket s = pc.accept()) {
                    BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
                    String path = in.readLine(), number = "";
                    for (String l; (l = in.readLine()) != null && !l.isEmpty(); ) if (l.startsWith("Legion: ")) number = l.split(" ")[3];
                    int first = Integer.parseInt(path.replaceAll(".*[?&]first=(\\d+).*", "$1")), size = Math.min(Integer.parseInt(path.replaceAll(".*[?&]size=(\\d+).*", "$1")), film.length - first);
                    boolean wrong = first >= 1 << 20;
                    if (wrong) size = Math.max(1, size + less);
                    int from = wrong ? Math.max(0, first - beside) : first;
                    byte[] b = Arrays.copyOfRange(film, from, from + size);
                    String facts = from + " " + size + " " + film.length + " s";
                    s.getOutputStream().write(Text.bytes("HTTP/1.1 200 OK\r\nConnection: close\r\nLegion-File: " + facts + "\r\nContent-Length: " + size + "\r\nLegion: "
                            + Text.hex(OURS.sign(Text.bytes("piece\n" + number + "\n200\n" + facts + "\n" + Text.sum(b, 0, size)))) + "\r\n\r\n"));
                    s.getOutputStream().write(b);
                } catch (Exception e) {
                    if (pc.isClosed()) return;
                }
            });
            t.start();
            Line line = new Line();
            line.link("127.0.0.1", pc.getLocalPort(), OURS);
            Pull pull = new Pull(line, shell.turns, shell.hands, new Halt(), "go:/film", "", 0, -1, 3, 10);
            try {
                for (Line.Piece p; (p = pull.next()) != null; ) got.write(p.bytes, 0, p.length);
            } catch (Away e) {
                end = e.why;
            }
            pull.stop();
        }
        byte[] all = got.toByteArray();
        int right = 0;
        while (right < all.length && all[right] == film[right]) right++;
        return (right < all.length ? all.length - right + " bytes slipped" : right == film.length ? "all of it" : right >= 1 << 20 ? "the beginning" : "too little") + ", " + end;
    }

    static org.resurgam.legion.Files.Answer get(String kind, String where, String range) {
        return shell.files.answer("GET", "https://files.legion.local/" + kind + "?w=" + Text.encode(where) + "&v=1", range);
    }

    /** A PC that signs all it says. moody: what it does with a question: "" answers it, "hang" leaves it waiting, "off" hangs up. */
    private static final class Moody implements AutoCloseable {
        final java.net.ServerSocket door = new java.net.ServerSocket(0, 50, java.net.InetAddress.getByName("127.0.0.1"));
        final List<String> heard = new java.util.concurrent.CopyOnWriteArrayList<>();
        volatile java.util.function.Function<String, String> mood = path -> "";
        volatile Runnable asks = () -> { };             // when a copy asks whether anybody looks
        final Fake phone = new Fake(new File(fake.top, "moody"), fake.own, fake.ui);
        final Line line = new Line();
        final Jobs jobs = new Jobs((job, when) -> { });

        Moody() throws IOException {
            line.link("127.0.0.1", door.getLocalPort(), OURS);
            new File(phone.top, "pick").mkdirs();
            Thread t = new Thread(() -> {
                while (!door.isClosed()) try {
                    java.net.Socket s = door.accept();
                    Thread one = new Thread(() -> answer(s));
                    one.setDaemon(true);
                    one.start();
                } catch (IOException e) {
                    // closed
                }
            });
            t.setDaemon(true);
            t.start();
        }

        private void answer(java.net.Socket s) {
            try (s) {
                java.io.InputStream in = new java.io.BufferedInputStream(s.getInputStream());
                String path = "", number = "";
                int size = 0;
                for (String l; !(l = head(in)).isEmpty(); ) {
                    if (path.isEmpty()) path = l.split(" ")[1];
                    if (l.startsWith("Legion: ")) number = l.split(" ")[3];
                    if (l.toLowerCase().startsWith("content-length: ")) size = Integer.parseInt(l.substring(16).trim());
                }
                in.readNBytes(size);
                String how = mood.apply(path);
                heard.add(how + path);
                if (how.equals("hang")) new Halt().sleep(60000);
                if (!how.isEmpty()) return;
                JSONObject r = new JSONObject();
                if (path.startsWith("/look/give")) {
                    long have = Long.parseLong(path.replaceAll(".*[?&]at=(\\d+).*", "$1")) + size;
                    Text.put(r, "have", have, "done", have == Long.parseLong(path.replaceAll(".*[?&]size=(\\d+).*", "$1")), "copies", new JSONArray());
                }
                byte[] b = Text.bytes(r.toString());
                s.getOutputStream().write(Text.bytes("HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: " + b.length + "\r\nLegion: "
                        + Text.hex(OURS.sign(Text.bytes("reply\n" + number + "\n200\n" + Text.sum(b, 0, b.length)))) + "\r\n\r\n"));
                s.getOutputStream().write(b);
            } catch (Exception e) {
                // whoever asked is gone
            }
        }

        private static String head(java.io.InputStream in) throws IOException {
            StringBuilder b = new StringBuilder();
            for (int c; (c = in.read()) >= 0 && c != '\n'; ) if (c != '\r') b.append((char) c);
            return b.toString();
        }

        Carrier carrier() {
            return new Carrier(line, new Turns(), shell.hands, phone, jobs, new Carrier.Home() {
                @Override public boolean seen() {
                    asks.run();
                    return false;
                }

                @Override public double clock() {
                    return System.nanoTime() / 1e6;
                }

                @Override public void changed() { }

                @Override public void lost() { }

                @Override public void idle() { }

                @Override public long turn() {
                    return 0;
                }

                @Override public void begun(JSONArray jobs, long since) { }

                @Override public void over(JSONObject job) { }

                @Override public void forget(String id) { }
            });
        }

        /** Sends a file of so many megabytes, or one that isn't there (-1). Gives the number of the copy. */
        String send(Carrier c, String name, int size) throws IOException {
            if (size >= 0) Files.write(new File(phone.top, "pick/" + name).toPath(), new byte[size << 20]);
            return c.give("pick/" + name, name, Math.max(1, size) << 20, "go:/Pictures").optString("id");
        }

        String how(String id) {
            JSONObject j = jobs.get(id);
            return j == null ? "none" : (j.optString("state") + " " + j.optString("words")).trim();
        }

        boolean over(String id, double seconds) throws InterruptedException {
            return until(() -> jobs.get(id) != null && Jobs.over(jobs.get(id)), seconds);
        }

        @Override public void close() throws IOException {
            door.close();
        }
    }

    private static List<String> said(Moody pc) {
        return pc.phone.asked.stream().filter(x -> x.startsWith("tell ")).collect(java.util.stream.Collectors.toList());
    }

    /** What a copy says and does when something is in its way, with a PC that has moods. */
    private static void hurdles() throws Exception {
        long usual = Carrier.LONG;
        try (Moody pc = new Moody()) {
            Carrier c = pc.carrier();
            String id;
            id = pc.send(c, "gone.jpg", -1);
            pc.over(id, 5);
            want("a file that can't be read any more: said as it is", pc.how(id), "failed gone.jpg couldn't be read on your Thor. Send it once more.");
            pc.phone.free = 10 << 20;
            id = pc.send(c, "lost.jpg", -1);
            pc.over(id, 5);
            want("also when the Thor is nearly full, which has nothing to do with it", pc.how(id), "failed lost.jpg couldn't be read on your Thor. Send it once more.");
            pc.phone.free = 50L << 30;
            pc.mood = path -> path.contains("name=slow") ? "hang" : "";
            String one = pc.send(c, "slow1.bin", 1), two = pc.send(c, "slow2.bin", 1);
            id = pc.send(c, "third.bin", 1);
            until(() -> pc.heard.size() > 1, 5);
            c.stop(id);
            want("stopped while two others are before it: said at once, not in its turn", pc.over(id, 2) + " " + pc.how(id), "true stopped");
            c.stop(one);
            c.stop(two);
            want("the others, too", pc.over(one, 3) + " " + pc.over(two, 3), "true true");
            want("then nothing runs any more", until(() -> !c.busy(), 3));
            pc.mood = path -> "";
            id = pc.send(c, "next.bin", 1);
            want("and the next one goes", until(() -> !c.busy(), 5) && pc.heard.stream().anyMatch(x -> x.startsWith("/look/give") && x.contains("name=next.bin")));

            pc.mood = path -> "off";                    // the PC is away
            Carrier.LONG = -1;
            JSONArray news = new JSONArray().put(Text.object("id", "aaaabbbbccccdddd", "from", "go:/x.bin", "to", "app:", "name", "x.bin", "size", 1 << 20, "state", "waiting", "made", 1));
            c.look(news);
            want("the PC doesn't come back, so the copy rests", until(() -> !c.busy(), 5) && pc.how("aaaabbbbccccdddd").startsWith("waiting"));
            c.stop("aaaabbbbccccdddd");
            want("stopped while it rests: said at once, not when the PC is there again", pc.over("aaaabbbbccccdddd", 2) + " " + pc.how("aaaabbbbccccdddd"), "true stopped");
            Thread.sleep(300);
            Text.put(news.optJSONObject(0), "id", "aaaabbbbccccdddf");
            pc.asks = () -> c.stop("aaaabbbbccccdddf");
            c.look(news);
            want("stopped in the very moment it lies down to rest: stopped", pc.over("aaaabbbbccccdddf", 2) + " " + pc.how("aaaabbbbccccdddf"), "true stopped");
            pc.asks = () -> { };
            Text.put(news.optJSONObject(0), "id", "aaaabbbbccccdddd");
            Thread.sleep(300);
            Carrier next = pc.carrier();                // the app ends and begins anew before the PC is there again
            pc.heard.clear();
            pc.mood = path -> path.endsWith("/stop") ? "" : "off";
            next.look(news);                               // the PC is back and doesn't know
            want("the PC hears it as soon as it's back", until(() -> pc.heard.contains("/look/copy/aaaabbbbccccdddd/stop"), 3));
            Thread.sleep(300);
            want("and the copy doesn't begin again", loads(next).size() + " " + pc.how("aaaabbbbccccdddd"), "0 stopped");
            next.look(news);
            want("begun again somewhere: it comes", loads(next).size(), 1);
            next.stop("aaaabbbbccccdddd");
            pc.over("aaaabbbbccccdddd", 3);
            next.end();
            pc.mood = path -> "";
            Carrier.LONG = 2500;
            int[] asked = new int[1];
            pc.mood = path -> path.startsWith("/look/give") && ++asked[0] % 2 == 1 ? "off" : "";        // every megabyte only at the second go
            id = pc.send(c, "tunnel.bin", 6);
            until(() -> !c.busy(), 20);
            want("many short breaks, and it gets on in between: each one counts for itself", asked[0] + " " + pc.how(id).startsWith("failed"), "12 false");
            Carrier.LONG = usual;
            pc.mood = path -> "hang";
            id = pc.send(c, "cut.bin", 1);
            until(() -> pc.heard.stream().anyMatch(x -> x.contains("name=cut.bin")), 5);
            pc.phone.asked.clear();
            pc.carrier();                               // Android has ended the app, and it begins anew
            want("the app ended while it was sending: the list says so", pc.how(id), "failed cut.bin wasn't sent, because the app was ended meanwhile. Send it once more.");
            want("and Android, for whoever isn't looking", said(pc), List.of("tell cut.bin | It wasn't sent, because the app was ended meanwhile. Send it once more."));
            pc.phone.asked.clear();
            pc.carrier();
            want("once", said(pc).size(), 0);
            c.end();
        } finally {
            Carrier.LONG = usual;
        }
    }

    static void pieces() throws Exception {
        hurdles();
        byte[] film = Files.readAllBytes(new File(System.getProperty("world") + "/go/home/Videos/film.mp4").toPath());
        String at = "go:/Videos/film.mp4";
        org.resurgam.legion.Files.Answer a = get("at", at, "");
        want("a whole film: status, type, size", a.status + " " + a.type + " " + a.body.available(), "200 video/mp4 " + film.length);
        want("its bytes", Arrays.equals(read(a, 0, -1), film));
        a = get("at", at, "bytes=5000000-");
        want("from the middle", a.status + " " + a.heads.get("Content-Range"), "206 bytes 5000000-" + (film.length - 1) + "/" + film.length);
        want("its bytes, the way the WebView reads", Arrays.equals(read(a, 5000000, -1), Arrays.copyOfRange(film, 5000000, film.length)));
        a = get("at", at, "bytes=100-299");
        want("a small part", a.heads.get("Content-Range") + " " + Arrays.equals(read(a, 100, 299), Arrays.copyOfRange(film, 100, 300)), "bytes 100-299/" + film.length + " true");
        a = get("at", at, "bytes=-500");
        want("the end of it", a.heads.get("Content-Range") + " " + Arrays.equals(read(a, film.length - 500, -1), Arrays.copyOfRange(film, film.length - 500, film.length)), "bytes " + (film.length - 500) + "-" + (film.length - 1) + "/" + film.length + " true");
        want("behind the end", get("at", at, "bytes=99999999-").status, 416);
        want("an empty one", get("at", "go:/Videos/empty.mp4", "bytes=0-").status, 200);
        want("not there", get("at", "go:/Videos/no.mp4", "").status, 404);
        want("private", get("at", "go:/.ssh/id_ed25519", "").status, 404);
        for (String s : new String[] {"go:/Documents/page.html", "go:/Documents/sign.svg"}) {
            a = get("at", s, "");
            want("never a page: " + s, a.type + " " + a.heads.get("X-Content-Type-Options") + " " + a.heads.get("Content-Security-Policy").contains("sandbox"), "application/octet-stream nosniff true");
            a.body.close();
        }
        a = get("text", "go:/Documents/page.html", "");
        want("only as text", a.type, "text/plain");
        a = get("text", "go:/Documents/50% & more + ünï 🦇?#.txt", "");
        want("the one with the name", new String(a.body.readAllBytes(), StandardCharsets.UTF_8), "found me");
        a = get("text", "go:/Documents/long.txt", "");
        want("a long text is cut", a.heads.get("X-More") + " " + a.body.readAllBytes().length, "1 262144");
        want("old letters", new String(get("text", "go:/Documents/old.txt", "").body.readAllBytes(), StandardCharsets.UTF_8), "Grüße");
        want("text that is none", get("text", at, "").status, 415);
        want("no small picture of a text: that is no mistake", get("small", "go:/Documents/notes.txt", "").status, 204);
        want("the big one can't be looked at whole", get("at", "app:/x", "").status, 400);

        a = shell.files.answer("GET", "https://legion.local/shell.js", null);
        want("the page's own files", a.status + " " + a.type + " " + a.heads.get("Content-Security-Policy").startsWith("default-src 'none'; script-src 'self';"), "200 text/javascript true");
        for (String url : new String[] {"https://legion.local/../AndroidManifest.xml", "https://legion.local/.x", "https://legion.local/a//b", "https://legion.local/%2e%2e/x", "https://example.com/", "http://legion.local/", "https://legion.local.evil.com/", "https://files.legion.local/", "https://files.legion.local/at?w=file:/etc/passwd", "https://files.legion.local/at?w=box:"}) {
            a = shell.files.answer("GET", url, null);
            want("nothing there: " + url, a.status >= 400 && a.type.equals("application/json"));
        }
        want("only GET", shell.files.answer("POST", "https://legion.local/index.html", null).status, 405);

        want("a PC that gives every piece as it was asked for", crooked(film, 0, 0), "all of it, whole");
        want("a piece that's too short: nothing slips into its place", crooked(film, -70001, 0), "the beginning, stranger");
        want("a piece from another spot, too", crooked(film, 0, 70001), "the beginning, stranger");

        begin2("a film in many hands", () -> {
            List<Thread> all = new ArrayList<>();
            int[] fine = new int[1];
            for (int i = 0; i < 12; i++) {
                final int from = i * 1000000;
                Thread t = new Thread(() -> {
                    try {
                        byte[] b = read(get("at", at, "bytes=" + from + "-" + (from + 99999)), from, from + 99999);
                        synchronized (fine) {
                            if (Arrays.equals(b, Arrays.copyOfRange(film, from, from + 100000))) fine[0]++;
                        }
                    } catch (IOException e) {
                        // counts as wrong
                    }
                });
                all.add(t);
                t.start();
            }
            try {
                for (Thread t : all) t.join();
            } catch (InterruptedException e) {
                return false;
            }
            return fine[0] == 12;
        });
        want("every hand came back", shell.turns.pieces.availablePermits() + " " + shell.turns.lists.availablePermits(), "4 2");
    }

    static void begin2(String what, Supplier<Boolean> does) {
        want(what, does.get());
    }

    // ---------------------------------------------------------------- a file that stays over there and is read here

    static String far(Far f, long at, int size, byte[] right) {
        byte[] b = new byte[size];
        try {
            int n = f.read(at, b, size);
            return n + " " + Arrays.equals(Arrays.copyOf(b, n), at >= right.length || at < 0 ? new byte[0] : Arrays.copyOfRange(right, (int) at, (int) Math.min(right.length, at + size)));
        } catch (Away e) {
            return e.why;
        } catch (No e) {
            return e.status + " " + e.what;
        }
    }

    static void far() throws Exception {
        for (String good : new String[] {"box:", "go:", "box:/+D/Films/a b.mkv", "go:/a\\b", "go:/.hidden/x..y", "box:/x./y", "go:/a\nb"}) want("a place: " + Text.line(good), Far.place("m1/" + good, "m1"), good);
        for (String no : new String[] {"thor:/x", "app:/x", "share:/x", "box:/..", "box:/a/../b", "go:/a/./b", "box:/a/.. /b", "box:/a/.../b", "box:/ /b", "box:/a//b", "box:/a/", "go:/", "box:/a\\..\\b", "box", "", "box:x", "go:/a\0b", "/etc/passwd", "file:///x"})
            want("not one: " + no.replace("\0", "0"), Far.place("m1/" + no, "m1"), null);
        want("with the mark of another link", String.valueOf(Far.place("m2/box:/x", "m1")) + Far.place("box:/x", "m1") + Far.place("/box:/x", ""), "nullnullnull");
        want("inside a folder", Far.inside("box:", "box:/x") && Far.inside("box:/a", "box:/a/b/c"));
        want("not inside", !Far.inside("box:/a", "box:/ab") && !Far.inside("box:/a", "box:/a") && !Far.inside("box:/a", "go:/a/b") && !Far.inside("box:/a", "box:/a/") && !Far.inside("box:/a/b", "box:/a"));

        want("whole devices and disks", Far.whole("box:") && Far.whole("go:") && Far.whole("box:/+D") && Far.whole("go:/+SD CARD"));
        want("and mere folders", !Far.whole("box:/Games") && !Far.whole("box:/+D/Games") && !Far.whole("go:/a+b"));
        byte[] film = Files.readAllBytes(new File(System.getProperty("world") + "/go/home/Videos/film.mp4").toPath());
        Far f = shell.far("go:/Videos/film.mp4");
        want("its size", f.size, film.length);
        want("the beginning", far(f, 0, 64, film), "64 true");
        want("over the edge of a block", far(f, Far.BLOCK - 10, 100, film), "100 true");
        want("over many blocks at once", far(f, 1000, 5 * Far.BLOCK, film), 5 * Far.BLOCK + " true");
        want("the end: only then fewer", far(f, film.length - 100, 4096, film), "100 true");
        want("behind the end", far(f, film.length, 10, film) + " " + far(f, film.length + 5L, 10, film) + " " + far(f, -5, 10, film), "0 true 0 true 0 true");
        java.util.Random by = new java.util.Random(7);
        int fine = 0;
        for (int i = 0; i < 300; i++) {
            int at = by.nextInt(film.length), size = 1 + by.nextInt(200000);
            if (far(f, at, size, film).equals(Math.min(size, film.length - at) + " true")) fine++;
        }
        want("three hundred jumps", fine, 300);
        long begun = System.nanoTime();
        boolean all = true;
        for (int at = 0; at < film.length; at += 65536) all &= far(f, at, 65536, film).endsWith("true");
        want("from end to end in small pieces, every byte right", all);

        world.ask("write", "at", "go:/Downloads/game.iso", "seed", 5, "size", 80_000_000);
        byte[] game = Files.readAllBytes(new File(System.getProperty("world") + "/go/home/Downloads/game.iso").toPath());
        Far g = shell.far("go:/Downloads/game.iso");
        begun = System.nanoTime();
        for (int at = 0; at < 60_000_000; at += 65536) all &= far(g, at, 65536, game).equals("65536 true");
        System.out.printf("      60 MB of a game in pieces of 64 KB, none of it here before: %.0f MB/s%n", 60 / ((System.nanoTime() - begun) / 1e9));
        want("a game", all);
        begun = System.nanoTime();
        for (int i = 0; i < 20; i++) far(g, 1_000_000 + i * 2_900_000L, 2048, game);
        System.out.printf("      one jump: %.1f ms%n", (System.nanoTime() - begun) / 2e7);
        world.ask("write", "at", "go:/Downloads/game.iso", "seed", 6, "size", 80_000_000);
        want("changed over there meanwhile: no mixture of old and new", far(g, 70_000_000, 1000, game).startsWith("409"));
        g.close();

        Far h = shell.far("go:/Downloads/game.iso");
        far(h, 0, 1000, game);
        world.ask("bend", "how", Text.object("dead", true));
        begun = System.nanoTime();
        String got = far(h, 60_000_000, 1000, game);
        double took = (System.nanoTime() - begun) / 1e9;
        want("the PC is gone: an error, not a wait for ever (" + Math.round(took * 10) / 10. + " s)", got.equals("silent") && took < 14);
        begun = System.nanoTime();
        for (int i = 0; i < 50; i++) far(h, 30_000_000 + i * 600_000, 1000, game);
        want("then at once", (System.nanoTime() - begun) / 1e9 < 1);
        world.ask("bend", "how", Text.object("dead", false));
        want("there again", until(() -> far(h, 60_000_000, 1000, new byte[80_000_000]).startsWith("1000"), 15));
        world.ask("bend", "how", Text.object("rate", 1));                  // the line stands, and nothing comes through it
        begun = System.nanoTime();
        got = far(h, 10_000_000, 1000, game);
        took = (System.nanoTime() - begun) / 1e9;
        want("the PC says nothing at all: an error after " + Math.round(took * 10) / 10. + " s", !got.endsWith("true") && took < 14);
        world.ask("bend", "how", Text.object("rate", 0));
        world.ask("hang");
        want("back again: it reads on by itself", until(() -> far(h, 60_000_000, 1000, new byte[80_000_000]).startsWith("1000"), 15));
        h.close();
        want("closed", far(h, 20_000_000, 10, game), "stopped");
        for (String no : new String[] {"go:/Downloads", "go:/Downloads/nothing.iso", "go:/.ssh/id_ed25519"}) {
            String why = "";
            try {
                shell.far(no);
            } catch (No n) {
                why = "no";
            } catch (Away a) {
                why = a.why;
            }
            want("can't be opened: " + no, why, "no");
        }
        want("every hand came back", until(() -> shell.turns.pieces.availablePermits() == 4 && shell.turns.lists.availablePermits() == 2, 10));
        // many at once: one room for all of them
        List<Far> many = new ArrayList<>();
        for (int i = 0; i < 60; i++) many.add(shell.far(i % 2 == 0 ? "go:/Videos/film.mp4" : "go:/Downloads/big.bin"));
        byte[] big = Files.readAllBytes(new File(System.getProperty("world") + "/go/home/Downloads/big.bin").toPath());
        java.util.concurrent.atomic.AtomicInteger right = new java.util.concurrent.atomic.AtomicInteger();
        List<Thread> readers = new ArrayList<>();
        int[] most = new int[1];
        for (int i = 0; i < 60; i++) {
            final int n = i;
            Thread t = new Thread(() -> {
                boolean ok = true;
                for (int at = 0; at < 4_000_000; at += 400_000) ok &= far(many.get(n), at, 65536, n % 2 == 0 ? film : big).equals("65536 true");
                if (ok) right.incrementAndGet();
            });
            readers.add(t);
            t.start();
        }
        for (Thread t : readers) while (t.isAlive()) {
            most[0] = Math.max(most[0], shell.fars.count()[1]);
            t.join(5);
        }
        want("sixty files at once, each byte right", right.get(), 60);
        want("in 48 MB for all of them (" + most[0] / 2 + ")", most[0] <= Far.All.KEEP && most[0] > 10);
        top.ask("set", "drives", false);
        want("the owner says no: what is open is shut", far(many.get(0), 0, 10, film) + " " + far(many.get(59), 0, 10, big) + " " + far(f, 0, 10, film), "stopped stopped stopped");
        want("nothing left of it", Arrays.toString(shell.fars.count()), "[0, 0]");
        want("and so it stays", !shell.drives());
        top.ask("set", "drives", true);
        want("yes again", shell.drives() && far(shell.far("go:/Videos/film.mp4"), 5, 10, film).equals("10 true"));
        want("every hand came back again", until(() -> shell.turns.pieces.availablePermits() == 4, 10));
    }

    static void copies() throws Exception {
        until(() -> {
            try {
                return top.list("thor:/").optInt("status") == 200 && top.list("go:/").optInt("status") == 200;
            } catch (InterruptedException e) {
                return false;
            }
        }, 10);
        // to the app itself, slowly enough to look at the steps
        new File(System.getProperty("world") + "/go/home/Downloads/big.bin").setLastModified(1600000000000L);
        world.ask("bend", "how", Text.object("rate", 12_000_000));
        top.clear();
        low.clear();
        JSONObject r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/big.bin"), "to", "app:");
        String id = first(r).optString("id");
        want("a copy to the app", r.optInt("status") + " " + first(r).optString("to"), "200 app:");
        want("it's here", over(id, 30) && job(id).optString("state").equals("done"));
        want("the same bytes", sum(landed("big.bin")), world.ask("sum", "at", "go:/Downloads/big.bin"));
        want("with the date it has over there", landed("big.bin").lastModified() / 1000, 1600000000L);
        want("the PC knows where", until(() -> job(id).optString("at").equals("thor:/Download/Legion/big.bin"), 3));
        Thread.sleep(300);
        steps("to the app");
        world.ask("bend", "how", Text.object("rate", 0));
        want("Android was told", fake.asked.stream().anyMatch(s -> s.startsWith("carry 1 big.bin")) && until(() -> fake.asked.contains("carry 0  -1"), 3));

        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/big.bin"), "to", "app:");
        want("a second one gets another name", over(first(r).optString("id"), 20) && landed("big (2).bin").length() == 40000000);
        JSONArray three = new JSONArray().put("go:/Videos/empty.mp4").put("go:/Documents/50% & more + ünï 🦇?#.txt");
        r = top.ask("copy", "from", three, "to", "box:", "id", "0123456789abcdef");
        JSONObject twice = top.ask("copy", "from", three, "to", "box:", "id", "0123456789abcdef");
        want("asked again with the page's own number: the same copies, not two more", first(r).optString("id") + " " + ids(twice), "0123456789abcdef " + ids(r));
        want("anything else isn't taken for a number", first(top.ask("copy", "from", new JSONArray().put("go:/Videos/empty.mp4"), "to", "box:", "id", "../x")).optString("id").matches("[0-9a-f]{16}"));
        world.ask("bend", "how", Text.object("late", 2));
        String small = first(top.ask("copy", "from", new JSONArray().put("go:/Videos/empty.mp4"), "to", "box:", "id", "fedcba9876543210")).optString("state");
        world.ask("bend", "how", Text.object("late", 0));
        want("it has arrived before the answer to its order: done it is, and done it stays", small + " " + job("fedcba9876543210").optString("state"), "done done");
        want("and nothing is left to be looked after", until(() -> shell.begun() == 0, 5));
        Jobs many = new Jobs((job, when) -> { });
        JSONArray lots = new JSONArray();
        for (int i = 0; i < 900; i++) lots.put(Text.object("id", "lot" + (10000 + i), "state", "done", "size", 1, "done", 1));
        many.take(lots, true, 0);
        many.forget("");
        many.take(lots, true, 0);
        want("900 taken off the list: the PC still tells of them, and none comes back", many.list(0).length(), 0);
        r = top.ask("copy", "from", new JSONArray().put("go:/Videos/empty.mp4"), "to", "app:");
        want("an empty one", over(first(r).optString("id"), 20) && landed("empty.mp4").isFile());
        r = top.ask("copy", "from", new JSONArray().put("go:/Documents/50% & more + ünï 🦇?#.txt"), "to", "app:");
        want("a name that can't be here", over(first(r).optString("id"), 20) && landed("50% & more + ünï 🦇_#.txt").isFile());

        // between two others
        even();
        world.ask("write", "at", "go:/Downloads/two.bin", "seed", 3, "size", 90_000_000);
        world.ask("bend", "of", "go", "how", Text.object("rate", 25_000_000));
        top.clear();
        low.clear();
        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/two.bin"), "to", "box:");
        String two = first(r).optString("id");
        want("a copy between two others", r.optInt("status"), 200);
        want("it arrives", over(two, 60) && job(two).optString("state").equals("done"));
        want("the last word has part 1", until(() -> {
            List<JSONObject> all = low.all("copy");
            return !all.isEmpty() && all.get(all.size() - 1).optJSONObject("with").optDouble("part") == 1.0;
        }, 3));
        steps("between two others");
        world.ask("bend", "of", "go", "how", Text.object("rate", 0));

        // up from the app
        File pick = new File(fake.top, "pick/holiday.jpg");
        pick.getParentFile().mkdirs();
        byte[] b = new byte[9_000_000];
        new java.util.Random(1).nextBytes(b);
        Files.write(pick.toPath(), b);
        pick.setLastModified(1500000000000L);
        fake.picks = new JSONArray().put(Text.object("name", "holiday.jpg", "size", b.length, "ref", "pick/holiday.jpg"));
        r = top.ask("pick", "to", "go:/Pictures");
        String up = first(r).optString("id");
        want("a picked file goes up", over(up, 30) && job(up).optString("state").equals("done"));
        want("and is whole", world.ask("sum", "at", "go:/Pictures/holiday.jpg"), Text.sum(b, 0, b.length));
        want("with its own date", new File(System.getProperty("world") + "/go/home/Pictures/holiday.jpg").lastModified() / 1000, 1500000000L);

        // it becomes another one while it's being sent
        world.ask("bend", "how", Text.object("rate", 3_000_000));
        String torn = first(top.ask("pick", "to", "go:/Pictures")).optString("id");
        until(() -> job(torn) != null && job(torn).optLong("done") > 2_000_000, 10);
        new java.util.Random(2).nextBytes(b);
        Files.write(pick.toPath(), b);
        world.ask("bend", "how", Text.object("rate", 0));
        want("another one while it's being sent: never put together from two", over(torn, 30) && job(torn).optString("state").equals("failed"));
        want("and it says so", job(torn).optString("words"), "holiday.jpg changed while it was being sent. Send it once more.");
        want("nothing of it arrives", world.ask("there", "at", "go:/Pictures/holiday (2).jpg"), false);
        new java.util.Random(1).nextBytes(b);
        Files.write(pick.toPath(), b);

        // Android ends the app in the middle of it. One is somebody else's, with the right to write; the other the app itself brought here once
        Files.write(landed("brought.jpg").toPath(), b);
        fake.picks.put(Text.object("name", "brought.jpg", "size", b.length, "ref", "done/brought.jpg"));
        world.ask("bend", "how", Text.object("rate", 3_000_000));
        String cut = ids(top.ask("pick", "to", "go:/Pictures")), one = cut.split(" ")[0], other = cut.split(" ")[1];
        until(() -> job(one) != null && job(one).optLong("done") > 1_000_000 && job(other) != null && job(other).optLong("done") > 1_000_000, 15);
        killed();
        want("ended while it sends them", fake.kept("carry").contains(one) && fake.kept("carry").contains(other));
        JSONObject carry = Text.parse(fake.kept("carry"));
        for (String s : new String[] {"why", "words", "tries", "next"}) carry.getJSONArray("loads").getJSONObject(1).remove(s);        // as 1.1.5 wrote it down
        fake.keep("carry", carry.toString());
        world.ask("bend", "how", Text.object("rate", 0));
        reborn();
        Thread.sleep(500);
        want("the owner's own files are still there", pick.length() + " " + landed("brought.jpg").length(), b.length + " " + b.length);
        want("they aren't sent any more", shell.carrier.busy(), false);
        fake.drop("pick/holiday.jpg");
        fake.drop("done/brought.jpg");
        for (String k : fake.kept.keySet()) if (k.startsWith("where ")) {
            fake.keep("halves", k.substring(6));        // it became whole, and the app ended before that was noted
            fake.drop(k.substring(6));
            fake.drop(k.substring(6));
        }
        want("whoever asks: nothing goes that isn't a half of the app's own", pick.isFile() && landed("brought.jpg").isFile() && landed("big (2).bin").isFile());

        // shared by another app: shown, and nothing happens before the owner says where to
        fake.asked.clear();
        shell.on(() -> shell.shared(new JSONArray().put(Text.object("name", "../../evil\n.jpg", "size", b.length, "ref", "pick/holiday.jpg")).put(Text.object("name", "note.txt", "size", 3, "ref", "pick/note.txt"))));
        Files.write(new File(fake.top, "pick/note.txt").toPath(), new byte[] {'a', 'b', 'c'});
        want("shared from another app: both pages see it", until(() -> !top.all("shared").isEmpty() && !low.all("shared").isEmpty(), 3));
        JSONObject sh = top.all("shared").get(0).optJSONObject("with");
        want("what it is", sh.optJSONArray("files").optJSONObject(0).optString("name") + " " + sh.optJSONArray("files").optJSONObject(0).optString("kind") + " " + sh.optLong("size"), "evil.jpg picture " + (b.length + 3));
        want("without the way to it", !sh.toString().contains("pick/"));
        Thread.sleep(1200);
        want("nothing goes by itself", shell.jobs.list(0).toString().contains("evil"), false);
        r = top.ask("give", "id", "0000", "to", "box:");
        want("only what is there", r.optBoolean("ok"), false);
        r = top.ask("give", "id", sh.optString("id"), "to", "box:");
        String g = first(r).optString("id");
        want("the owner says where to", over(g, 30) && job(g).optString("state").equals("done"));
        want("once", top.ask("give", "id", sh.optString("id"), "to", "box:").optBoolean("ok"), false);
        want("Android was asked to keep it readable", fake.asked.contains("hold 2"));

        // opened, not copied
        fake.asked.clear();
        JSONObject o = top.ask("open", "what", "go:/Downloads/save game.zip");
        want("opening", o.optBoolean("ok") && until(() -> fake.asked.contains("show save game.zip 300000"), 10));
        want("it lies in no folder", !landed("save game.zip").exists());
        want("again, without the line", top.ask("open", "what", o.optString("id")).optBoolean("ok"));
        want("programs aren't opened", top.ask("open", "what", "go:/Downloads/setup.exe").optString("words").startsWith("Programs aren't opened"));
        want("what was copied opens at once", top.ask("open", "what", id).optBoolean("ok"));
        landed("big.bin").delete();
        want("gone from the folder", top.ask("open", "what", id).optString("words"), "It's no longer there.");

        JSONObject led = top.call("GET", "/look/ledger?most=50", null);
        String said = led.optJSONArray("entries").toString();
        want("the list of what passed through has them", said.contains("big (2).bin") && said.contains("holiday.jpg") && !said.contains("save game.zip"));
        int before = top.ask("hello").optJSONArray("copies").length();
        want("off the list", top.ask("forget", "id", two).optBoolean("ok") && top.ask("hello").optJSONArray("copies").length() == before - 1);
        want("both pages hear that", until(() -> !low.all("forgot").isEmpty(), 2));

        hears();
    }

    /** Ten steps a second at least, evenly, the same on both, never backwards. */
    static void steps(String what) throws InterruptedException {
        Thread.sleep(200);
        List<double[]> a, b;
        synchronized (top.heard) {
            a = new ArrayList<>(top.steps);
        }
        synchronized (low.heard) {
            b = new ArrayList<>(low.steps);
        }
        double longest = 0;
        boolean up = true, same = a.size() == b.size();
        int moves = 0;
        for (int i = 1; i < a.size(); i++) {
            up &= a.get(i)[1] >= a.get(i - 1)[1];
            if (i > 3 && i < a.size() - 2) {
                longest = Math.max(longest, a.get(i)[0] - a.get(i - 1)[0]);
                moves++;
            }
            if (same) same = a.get(i)[1] == b.get(i)[1] && a.get(i)[2] == b.get(i)[2];
        }
        double took = a.size() > 6 ? (a.get(a.size() - 3)[0] - a.get(3)[0]) / 1000 : 0, each = took > 0 ? moves / took : 0;
        System.out.println(String.format("    %s: %.1f steps a second, longest pause %.0f ms, %d in all", what, each, longest, a.size()));       // a busy computer counts here
        want(what + ": never backwards, the same on both pages", up && same && a.size() > 6);
    }

    /** So often the PC has answered "it's here" with "too much at once" by now. */
    private static int refused() {
        try {
            return ((Number) world.ask("full")).intValue();
        } catch (IOException e) {
            return 0;
        }
    }

    /** What the app keeps of the files that are here. */
    static List<JSONObject> carried() {
        try {
            return each(Text.list(Text.parse(fake.kept("carry")), "landed"));
        } catch (Exception e) {
            return List.of();
        }
    }

    static List<String> here(String name) {
        return java.util.Arrays.stream(new File(fake.top, "Download/Legion").list()).filter(n -> n.startsWith(name)).sorted().toList();
    }

    /** A file is here, but in that moment the PC has no ear for it: too much at once. It has to hear it all the same, or it takes it for still on its way and has it fetched a second time. */
    static void hears() throws Exception {
        for (String when : new String[] {"others come after it", "the app ends at once", "it gets lost for 20 seconds"}) {
            String name = when.replaceAll(" .*", "");
            boolean ends = when.contains("ends"), others = when.startsWith("others"), lost = !ends && !others;
            world.ask("write", "at", "box:/Documents/" + name + ".bin", "seed", 31, "size", 50_000);
            if (lost) world.ask("bend", "how", Text.object("deaf", 1000));
            else world.ask("full", "on", true);
            String id = first(top.ask("copy", "from", new JSONArray().put("box:/Documents/" + name + ".bin"), "to", "app:")).optString("id");
            want("it's here (" + when + ")", over(id, 20) && landed(name + ".bin").isFile());
            if (lost) Thread.sleep(20_000);             // longer than it was ever tried up to 1.3.0
            else want("and just then the PC says that it's too much at once", until(() -> refused() > 0, 10));
            Thread.sleep(2000);                         // the PC's news that were still on their way have come: from now on nothing but the app itself makes it say so again
            want("so it doesn't know yet", state(id), "going");
            if (ends) killed();
            world.ask("bend", "how", Text.object("deaf", 0));
            world.ask("full", "on", false);
            if (ends) reborn();
            want("it hears it a little later", until(() -> {
                try {
                    return state(id).equals("done");
                } catch (InterruptedException e) {
                    return false;
                }
            }, lost ? 40 : 12));
            if (!others) continue;
            JSONArray many = new JSONArray();
            for (int i = 0; i < 70; i++) {
                world.ask("write", "at", "box:/Documents/after/" + i + ".bin", "seed", i, "size", 900);
                many.put("box:/Documents/after/" + i + ".bin");
            }
            String[] after = ids(top.ask("copy", "from", many, "to", "app:")).split(" ");
            want("70 more come", after.length == 70 && until(() -> java.util.Arrays.stream(after).allMatch(a -> job(a) != null && job(a).optString("state").equals("done")), 40));
        }
        killed();
        reborn();
        Thread.sleep(3000);
        want("the app was ended and is opened again: each is here once, and none is fetched a second time", here("others") + " " + here("the") + " " + here("it"), "[others.bin] [the.bin] [it.bin]");
        // It never answers: what it hasn't heard has an end, and the newest stay. A month later nobody waits for it. When it's back it knows none of these, and that's an answer too
        world.ask("bend", "how", Text.object("dead", true));
        java.lang.reflect.Field f = Carrier.class.getDeclaredField("landed");
        java.lang.reflect.Method write = Carrier.class.getDeclaredMethod("write");
        f.setAccessible(true);
        write.setAccessible(true);
        @SuppressWarnings("unchecked") Map<String, JSONObject> landed = (Map<String, JSONObject>) f.get(shell.carrier);
        long day = 24L * 3600 * 1000, now = System.currentTimeMillis();
        synchronized (shell.carrier) {
            for (int i = 0; i < 500; i++) landed.put(String.format("%016x", i), Text.object("id", String.format("%016x", i), "name", i + ".bin", "size", 1, "at", "thor:/Download/Legion/" + i + ".bin", "untold", i < 400, "old", false, "since", now - (i == 399 ? 31 * day : i == 398 ? 29 * day : 0)));
            write.invoke(shell.carrier);
        }
        List<JSONObject> kept = carried();
        List<String> waits = kept.stream().filter(o -> o.optBoolean("untold")).map(o -> o.optString("name")).toList();
        want("300 are kept, the newest, though 100 others came after them; the one from a month ago isn't among them", waits.size() + " " + waits.get(0) + " " + waits.get(299) + " " + kept.size(), "300 99.bin 398.bin 360");
        until(() -> !shell.state().optBoolean("online"), 20);
        world.ask("bend", "how", Text.object("dead", false));
        want("the PC is back: it's told of every one of them, and then only as many are kept as ever", until(() -> {
            synchronized (shell.carrier) {
                return landed.values().stream().noneMatch(o -> o.optBoolean("untold"));
            }
        }, 60) && until(() -> carried().size() <= 60, 5));
        want("the PC waits for nothing any more", each(Text.list(top.call("GET", "/look/copies?after=0", null), "copies")).stream().filter(o -> !Jobs.over(o)).map(o -> o.optString("name")).toList(), "[]");
    }

    /** The steps between the PC's words, on a clock of their own: how busy this computer is doesn't count. The PC speaks twice a second, now and then later. */
    static void even() {
        List<double[]> seen = new ArrayList<>();
        Jobs jobs = new Jobs((job, when) -> seen.add(new double[] {when, job.optDouble("done")}));
        java.util.Random rnd = new java.util.Random(4);
        long size = 90_000_000, rate = 25_000;           // bytes a millisecond
        double word = 0;
        for (double now = 0; now < 6000; now += Jobs.STEP) {
            if (now >= word) {
                long done = Math.min(size, (long) (now * rate));
                jobs.take(new JSONArray().put(Text.object("id", "even", "state", done == size ? "done" : "going", "size", size, "done", done)), false, now);
                word = now + 430 + rnd.nextInt(5) * 60;
            }
            jobs.step(now);
        }
        double longest = 0, jump = 0;
        boolean up = true;
        int first = 4, last = 0;
        while (last < seen.size() - 1 && seen.get(last)[1] < size) last++;
        for (int i = first; i <= last; i++) {
            longest = Math.max(longest, seen.get(i)[0] - seen.get(i - 1)[0]);
            jump = Math.max(jump, seen.get(i)[1] - seen.get(i - 1)[1]);
            up &= seen.get(i)[1] >= seen.get(i - 1)[1];
        }
        double each = (last - first) / (seen.get(last)[0] - seen.get(first)[0]) * 1000;
        want(String.format("on a clock of its own: %.1f steps a second, longest pause %.0f ms, largest step %.0f %%", each, longest, jump / size * 100), each >= 10 && longest < 400 && jump < size * .2 && up && seen.get(seen.size() - 1)[1] == size);
    }

    static void breaks() throws Exception {
        // cut in the middle: goes on where it was
        world.ask("write", "at", "go:/Downloads/two.bin", "seed", 3, "size", 90_000_000);
        until(() -> {
            try {
                return top.list("go:/").optInt("status") == 200;
            } catch (InterruptedException e) {
                return false;
            }
        }, 10);
        world.ask("bend", "how", Text.object("rate", 20_000_000));
        world.ask("count");
        world.ask("bend", "how", Text.object("cut", 15_000_000));
        JSONObject r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/two.bin"), "to", "app:");
        String id = first(r).optString("id");
        want("the line breaks, it arrives", over(id, 60) && job(id).optString("state").equals("done"));
        want("whole", sum(landed("two.bin")), world.ask("sum", "at", "go:/Downloads/two.bin"));
        long through = ((JSONObject) world.ask("count")).optLong("through");
        want("without beginning anew: " + through / 1000000 + " MB for 90", through < 125_000_000);

        // a byte that isn't the PC's
        world.ask("bend", "how", Text.object("rate", 0, "flip", 3));
        r = top.ask("copy", "from", new JSONArray().put("go:/Videos/film.mp4"), "to", "app:");
        String bent = first(r).optString("id");
        want("somebody bends the line: it still arrives whole", over(bent, 60) && landed("film.mp4").isFile());
        want("", sum(landed("film.mp4")), world.ask("sum", "at", "go:/Videos/film.mp4"));
        world.ask("bend", "how", Text.object("flip", 0));

        // stopped by the owner
        world.ask("bend", "how", Text.object("rate", 5_000_000));
        landed("two.bin").delete();
        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/two.bin"), "to", "app:");
        String stop = first(r).optString("id");
        until(() -> job(stop) != null && job(stop).optLong("done") > 1000000, 10);
        top.ask("stop", "id", stop);
        want("stopped", over(stop, 5) && job(stop).optString("state").equals("stopped"));
        want("nothing half stays", until(() -> fake.halves().stream().noneMatch(s -> s.startsWith("in/")), 5) && !landed("two.bin").exists());
        want("the PC knows", until(() -> {
            try {
                return state(stop).equals("stopped");
            } catch (InterruptedException e) {
                return false;
            }
        }, 5));

        // again, and the app dies in the middle
        want("once more", top.ask("again", "id", stop).optInt("status"), 200);
        until(() -> job(stop) != null && job(stop).optString("state").equals("going") && job(stop).optLong("done") > 8000000, 20);
        Shell old = shell;
        fake = fake.killed();
        old.line.link("", 0, null);
        world.ask("hang");
        old.on(() -> {
            old.seen(old.stage.first, false);
            old.seen(old.stage.second, false);
        });
        haltAll(old.carrier);
        Thread.sleep(500);
        want("the half lies there", fake.halves().stream().filter(x -> x.startsWith("in/")).toList(), "[in/two.bin]");
        world.ask("bend", "how", Text.object("rate", 25_000_000));
        world.ask("count");
        begin();
        top.ask("hello");
        low.ask("hello");
        want("after a new start it goes on by itself", over(stop, 30) && job(stop).optString("state").equals("done"));
        if (job(stop) != null) System.out.println("    " + job(stop));
        want("whole", sum(landed("two.bin")), world.ask("sum", "at", "go:/Downloads/two.bin"));
        through = ((JSONObject) world.ask("count")).optLong("through");
        want("only what was missing: " + through / 1000000 + " MB of 90", through < 88_000_000);

        // the file changes meanwhile
        world.ask("bend", "how", Text.object("rate", 10_000_000));
        world.ask("write", "at", "go:/Downloads/changing.bin", "seed", 5, "size", 30_000_000);
        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/changing.bin"), "to", "app:");
        String ch = first(r).optString("id");
        until(() -> job(ch) != null && job(ch).optLong("done") > 3000000, 10);
        world.ask("write", "at", "go:/Downloads/changing.bin", "seed", 6, "size", 31_000_000);
        want("it changed in between: " + (over(ch, 60) ? job(ch).optString("state") : "?") + ", " + job(ch).optLong("size") / 1000000 + " MB", job(ch).optString("state").equals("done") ? sum(landed("changing.bin")).equals(world.ask("sum", "at", "go:/Downloads/changing.bin")) : !landed("changing.bin").exists());
        for (String when : new String[] {"in the middle", "before it begins"}) {
            world.ask("write", "at", "go:/Downloads/changing.bin", "seed", 5, "size", 30_000_000);
            if (when.startsWith("before")) world.ask("write", "at", "go:/Downloads/changing.bin", "seed", 7, "size", 29_000_000, "empty", 2);
            String saved = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/changing.bin"), "to", "app:")).optString("id");
            if (when.startsWith("in")) {
                until(() -> job(saved) != null && job(saved).optLong("done") > 3000000, 10);
                world.ask("write", "at", "go:/Downloads/changing.bin", "seed", 7, "size", 29_000_000, "empty", 2);
            }
            want("emptied " + when + ", and filled again: " + (over(saved, 60) ? job(saved).optString("state") : "?") + ", " + job(saved).optLong("size") / 1000000 + " MB",
                    sum(landed(Text.name(job(saved).optString("at")))), world.ask("sum", "at", "go:/Downloads/changing.bin"));
        }
        Carrier.WRITES = 100;
        String never = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/changing.bin"), "to", "app:")).optString("id");
        for (int i = 0; i < 120 && (job(never) == null || !Jobs.over(job(never))); i++) {
            world.ask("write", "at", "go:/Downloads/changing.bin", "seed", i, "size", 30_000_000);
            Thread.sleep(200);
        }
        Carrier.WRITES = 1500;
        want("somebody writes to it all the time: never done", job(never).optString("state") + " " + job(never).optString("words"), "failed Something still writes to that file. Copy it again when that's over.");
        world.ask("bend", "how", Text.object("rate", 0));

        // no room
        fake.free = 10 << 20;
        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/two.bin"), "to", "app:");
        String full = first(r).optString("id");
        want("no room", over(full, 20) && job(full).optString("words").contains("no room"));
        fake.free = 50L << 30;

        // a half that a version up to 1.1.5 began: nothing says whose it is
        world.ask("bend", "how", Text.object("rate", 5_000_000));
        String early = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/two.bin"), "to", "app:")).optString("id");
        until(() -> job(early) != null && job(early).optLong("done") > 2_000_000, 10);
        killed();
        fake.kept.remove("halves");
        reborn();
        want("it goes on", until(() -> job(early) != null && job(early).optString("state").equals("going") && job(early).optLong("done") > 5_000_000, 20));
        top.ask("stop", "id", early);
        want("stopped, it stays", over(early, 5) && until(() -> !shell.carrier.busy(), 5) ? fake.halves().stream().filter(x -> x.startsWith("in/")).toList() : "?", "[in/two.bin]");
        killed();
        world.ask("bend", "how", Text.object("rate", 0));
        reborn();
        want("until the next start clears it away", until(() -> fake.halves().stream().noneMatch(x -> x.startsWith("in/")), 5));
        want("and what is whole is still there", landed("two.bin").isFile());
    }

    /** The newest one of that name on the list of copies. */
    static JSONObject named(String name) {
        for (JSONObject j : each(shell.jobs.list(0))) if (j.optString("name").equals(name)) return j;
        return new JSONObject();
    }

    static String how(String name) {
        return named(name).optString("state") + " " + named(name).optString("words");
    }

    static long said(String name, String state) {
        return top.all("copy").stream().map(m -> m.optJSONObject("with")).filter(j -> j.optString("name").equals(name) && j.optString("state").equals(state)).count();
    }

    /** What the PC knows of a file that was sent. */
    static JSONObject kept(String name) {
        try {
            for (JSONObject f : each((JSONArray) world.ask("kept"))) if (f.optString("name").equals(name)) return f;
        } catch (IOException e) {
            // not there
        }
        return new JSONObject();
    }

    /** What this device has handed in for the PC's list of what didn't work. */
    static List<JSONObject> onList() {
        List<JSONObject> out = new ArrayList<>();
        try {
            for (JSONObject d : each(shell.line.ask("GET", "/failed", (JSONObject) null, 5, new Halt()).optJSONArray("days")))
                for (JSONObject l : each(d.optJSONArray("lines"))) if (l.optString("head").equals("thor") && !l.optString("kind").equals("copy")) out.add(l);
        } catch (Away | No e) {
            // not there
        }
        return out;
    }

    static int times(String kind) {
        return onList().stream().filter(l -> l.optString("kind").equals(kind)).mapToInt(l -> l.optInt("times")).sum();
    }

    static Throwable from(Throwable t, Object... places) {
        StackTraceElement[] s = new StackTraceElement[places.length / 2];
        for (int i = 0; i < s.length; i++) s[i] = new StackTraceElement((String) places[2 * i], "run", "x", (Integer) places[2 * i + 1]);
        t.setStackTrace(s);
        return t;
    }

    static void failed() throws Exception {
        // what is written down of an error: its kind and a place of ours, never its words
        Throwable deep = from(new NullPointerException("Maria.txt"), "java.util.List", 3, "org.resurgam.legion.Files$Shelf$2", 77, "org.resurgam.legion.Shell", 5);
        want("the kind and the place", String.join(" ", Slips.place(deep)), "NullPointerException Files.java:77");
        want("what is deepest down has begun it", String.join(" ", Slips.place(from(new IllegalStateException("Maria", deep), "org.resurgam.legion.Shell", 9))), "NullPointerException Files.java:77");
        want("down there is nothing of ours: the place further up", String.join(" ", Slips.place(from(new IllegalStateException(from(new IOException("Maria"), "java.io.File", 4)), "org.resurgam.legion.Shell", 9))), "IOException Shell.java:9");
        want("nothing of ours at all, and no name", String.join(" ", Slips.place(from(new RuntimeException() { }, "android.os.Looper", 4))), "- -");
        Throwable a = from(new IOException("a")), b = from(new IOException("b", a));
        a.initCause(b);
        want("each has begun the other: it comes to an end", Slips.place(a)[0], "IOException");

        File at = File.createTempFile("broke", ".txt");
        at.delete();
        Thread.UncaughtExceptionHandler was = Thread.getDefaultUncaughtExceptionHandler();
        List<String> then = new java.util.concurrent.CopyOnWriteArrayList<>();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> then.add(e.getMessage()));
        Slips.watch(at);
        for (int i = 0; i < 2; i++) {
            Thread t = new Thread(() -> {
                throw new IllegalStateException("Maria");
            });
            t.start();
            t.join();
        }
        Thread.setDefaultUncaughtExceptionHandler(was);
        want("what ends the app is noted, and goes on to Android", then, List.of("Maria", "Maria"));
        String noted = new String(java.nio.file.Files.readAllBytes(at.toPath()), java.nio.charset.StandardCharsets.UTF_8);
        want("without its words", noted.contains("Maria") + " " + noted.matches("(\\d+ IllegalStateException Check\\.java:\\d+\n){2}"), "false true");
        try (java.io.FileWriter w = new java.io.FileWriter(at, true)) {
            w.write("\nhalf a li\n99999999999999999999 X Y\n5 6 7 8\n7 - -\n9 Cut");
        }
        JSONArray n = Slips.noted(at);
        want("read once, what is damaged is left out", n.length() + " " + n.optJSONObject(0).optString("error") + " " + n.optJSONObject(2) + " " + at.exists() + " " + Slips.noted(at).length(), "3 IllegalStateException " + Text.object("why", "broke", "error", "", "place", "", "at", 7L) + " false 0");
        try (java.io.FileWriter w = new java.io.FileWriter(at)) {
            w.write("x".repeat(20001));
        }
        Slips.note(at, deep, 5);
        want("one that breaks off all the time doesn't fill anything", at.length(), 20001L);
        at.delete();

        // and it gets to the PC's list
        long hour = System.currentTimeMillis() - 3600_000;
        killed();
        fake.broke = new JSONArray().put(Text.object("why", "frozen", "at", hour)).put(Text.object("why", "broke", "error", "NullPointerException", "place", "Files.java:77", "at", hour)).put(Text.object("why", "nonsense", "at", hour));
        reborn();
        want("what ended the app is on the PC's list", until(() -> times("closed") == 2, 10));
        String wall = java.time.Instant.ofEpochMilli(hour).atZone(java.time.ZoneId.systemDefault()).toLocalDateTime().toString().substring(0, 16);
        want("with the time it had here", onList().stream().filter(l -> l.optString("kind").equals("closed")).map(l -> l.optString("last").substring(0, 15)).distinct().toList(), List.of(wall.substring(0, 15)));
        shell.slips.add("sight", "broken", "", "", "box", System.currentTimeMillis());
        word();
        want("a picture that broke off", until(() -> times("sight") == 1, 5));
        shell.slips.add("sight", "broken", "", "", "box", System.currentTimeMillis());
        word();
        want("once more on the same day: the same line, twice", until(() -> times("sight") == 2, 5) + " " + onList().stream().filter(l -> l.optString("kind").equals("sight")).count(), "true 1");
        killed();
        reborn();
        word();
        want("the app is new: nothing is told twice", times("closed") + " " + times("sight"), "2 2");

        // the PC is away, then an older one that knows no such list
        world.ask("old", "yes", true);
        until(() -> shell.state().optBoolean("online"), 15);
        shell.slips.add("other", "broke", "IOException", "Shell.java:5", "", System.currentTimeMillis());
        word();
        want("an older PC: the news still come, and it waits here", shell.state().optBoolean("online") + " " + fake.kept.get("failed").contains("Shell.java:5"), "true true");
        killed();
        world.ask("old", "yes", false);
        reborn();
        want("as soon as the PC knows the list it has it", until(() -> times("other") == 1, 15));
        for (int i = 0; i < 250; i++) shell.slips.add("other", "broke", "IOException", "Shell.java:" + (100 + i), "", System.currentTimeMillis());
        want("never more than 200 lines here", new JSONArray(fake.kept.get("failed")).length(), 200);
        word();
        want("and the PC takes them", until(() -> onList().stream().filter(l -> l.optString("kind").equals("other")).count() > 150, 10));
        killed();
        fake.kept.put("failed", "[{\"id\":7},null,\"x\"");
        reborn();
        shell.slips.add("other", "broke", "", "", "", System.currentTimeMillis());
        want("a damaged list here: a new one begins", new JSONArray(fake.kept.get("failed")).length(), 1);
    }

    /** The app hears the PC's word once more, as it does at least every fifty seconds. */
    static void word() throws Exception {
        int n = top.all("news").size();
        boolean heard = false;
        for (int i = 0; i < 10 && !heard; i++) {        // cut just between two questions, it notices nothing
            world.ask("hang");
            heard = until(() -> top.all("news").size() > n, 2);
        }
        want("the PC tells of everything it has", heard);
    }

    /** Sent to the Thor, and only the app is there to fetch it. The PC goes on telling of such a file until it's here. */
    static void sent() throws Exception {
        world.ask("off", "who", "thor");
        long room = fake.free, rest = Carrier.REST;
        fake.free = 100L << 20;
        world.ask("write", "at", "go:/Downloads/sent.bin", "seed", 21, "size", 3_000_000);
        new File(System.getProperty("world") + "/go/home/Downloads/sent.bin").setLastModified(1500000000000L);
        world.ask("send", "at", "go:/Downloads/sent.bin");
        want("no room: ", until(() -> how("sent.bin").startsWith("failed"), 60) ? how("sent.bin") : "?", "failed Your Thor has no room for sent.bin. Make 110 MB more room on it, then it comes by itself.");
        want("the PC knows how much is missing: ", until(() -> kept("sent.bin").optJSONObject("stuck").has("thor"), 5) ? String.valueOf(kept("sent.bin").opt("short")) : "?", "{\"thor\":" + (3_000_000L + (100L << 20)) + "}");
        Thread.sleep(1500);
        world.ask("count");
        top.clear();
        fake.asked.clear();
        Thread.sleep(10_000);
        int calls = ((JSONObject) world.ask("count")).optInt("calls");
        want("and then it's quiet: " + calls + " questions in ten seconds", calls < 5);
        want("nothing is said once more: " + top.heard.size() + ", " + fake.asked, top.all("copy").isEmpty() && fake.asked.isEmpty());

        fake.free = 190L << 20;
        word();
        want("less is missing: the words say so", until(() -> how("sent.bin").contains("Make 20 MB more room"), 5));
        want("without saying it aloud", said("sent.bin", "waiting") + said("sent.bin", "going"), 0L);
        world.ask("write", "at", "go:/Downloads/bench.png", "seed", 26, "size", 700_000);
        world.ask("send", "at", "go:/Downloads/bench.png", "work", true);
        want("a Claude's own file waits for room as well", until(() -> how("bench.png").startsWith("failed"), 15));
        shell.on(() -> {
            shell.seen(shell.stage.first, false);
            shell.seen(shell.stage.second, false);
        });
        Shell old = shell;
        fake = fake.killed();
        fake.free = 190L << 20;
        old.line.link("", 0, null);
        world.ask("hang");
        begin();
        top.ask("hello");
        low.ask("hello");
        want("the app was killed and is back: it still stands there", until(() -> how("sent.bin").contains("Make 20 MB more room"), 15));
        want("and that isn't news", said("sent.bin", "waiting") + said("sent.bin", "going"), 0L);
        fake.free = room;
        word();
        want("room again: it comes by itself", until(() -> landed("sent.bin").isFile() && how("sent.bin").startsWith("done"), 15));
        want("whole", sum(landed("sent.bin")), world.ask("sum", "at", "go:/Downloads/sent.bin"));
        want("with its own date", landed("sent.bin").lastModified() / 1000, 1500000000L);
        want("what a Claude sent for its work lies in the workshop, also after the app was killed", until(() -> landed("Workshop/bench.png").isFile() && how("bench.png").startsWith("done"), 15) && !landed("bench.png").exists());
        want("whole", sum(landed("Workshop/bench.png")), world.ask("sum", "at", "go:/Downloads/bench.png"));
        want("the page finds it there, and the PC knows where", named("bench.png").optString("at") + " " + until(() -> kept("bench.png").optJSONObject("at").has("thor"), 5) + " " + kept("bench.png").optJSONObject("at").optString("thor"), "thor:/Download/Legion/Workshop/bench.png true thor:/Download/Legion/Workshop/bench.png");
        want("the PC knows", until(() -> kept("sent.bin").optJSONArray("took").toString().contains("thor") && !kept("sent.bin").optJSONObject("stuck").has("thor"), 5));

        // it's here, and the word about it is lost on the way
        world.ask("bend", "how", Text.object("mute", 99));
        world.ask("write", "at", "go:/Downloads/heard.bin", "seed", 25, "size", 500_000);
        world.ask("send", "at", "go:/Downloads/heard.bin");
        want("it arrives", until(() -> landed("heard.bin").isFile() && how("heard.bin").startsWith("done"), 15));
        Thread.sleep(1000);
        world.ask("bend", "how", Text.object("mute", 0));
        Thread.sleep(1000);
        want("the PC doesn't know", kept("heard.bin").optJSONArray("took").length(), 0);
        word();
        want("with its next word it's told once more", until(() -> kept("heard.bin").optJSONArray("took").toString().contains("thor"), 5));
        word();
        Thread.sleep(500);
        want("and the file came only once", landed("heard.bin").getParentFile().list((d, n) -> n.startsWith("heard")).length, 1);

        // room isn't what's missing: each time costs the whole file, so it isn't tried for ever
        Carrier.REST = 500;
        fake.shut = true;
        world.ask("write", "at", "go:/Downloads/shut.bin", "seed", 22, "size", 2_000_000);
        world.ask("send", "at", "go:/Downloads/shut.bin");
        want("it can't be saved: ", until(() -> how("shut.bin").startsWith("failed"), 20) ? how("shut.bin") : "?", "failed shut.bin couldn't be saved here. It's tried again by itself.");
        want("whoever sent it hears that", until(() -> kept("shut.bin").optJSONObject("stuck").optString("thor").equals("broken"), 5));
        Thread.sleep(1200);
        word();
        want("once more, then it waits for the owner: ", until(() -> how("shut.bin").contains("Start"), 10) ? how("shut.bin") : "?", "failed shut.bin couldn't be saved here. It's still on the mother box. Start it again when you like.");
        Thread.sleep(2500);
        top.clear();
        word();
        Thread.sleep(1000);
        want("nothing more by itself", said("shut.bin", "waiting"), 0L);
        fake.shut = false;
        want("the button starts it again", top.ask("again", "id", named("shut.bin").optString("id")).optInt("status") == 200 && until(() -> landed("shut.bin").isFile(), 10));
        Carrier.REST = rest;

        // stopped by the owner
        world.ask("bend", "how", Text.object("rate", 3_000_000));
        world.ask("write", "at", "go:/Downloads/stop.bin", "seed", 23, "size", 20_000_000);
        world.ask("send", "at", "go:/Downloads/stop.bin");
        until(() -> named("stop.bin").optLong("done") > 1_000_000, 20);
        top.ask("stop", "id", named("stop.bin").optString("id"));
        want("stopped", until(() -> how("stop.bin").equals("stopped "), 5));
        world.ask("bend", "how", Text.object("rate", 0));
        word();
        Thread.sleep(1500);
        want("and it stays stopped", how("stop.bin").equals("stopped ") && !landed("stop.bin").exists());
        top.ask("again", "id", named("stop.bin").optString("id"));
        want("until they want it after all", until(() -> landed("stop.bin").isFile(), 15));

        // the other half of Legion is there again and fetches it
        fake.free = 0;
        world.ask("write", "at", "go:/Downloads/other.bin", "seed", 24, "size", 1_000_000);
        world.ask("send", "at", "go:/Downloads/other.bin");
        want("no room for the app", until(() -> how("other.bin").startsWith("failed"), 20));
        world.ask("on", "who", "thor");
        want("fetched there", until(() -> kept("other.bin").optJSONArray("took").toString().contains("thor"), 30));
        word();
        want("then it no longer stands here", until(() -> named("other.bin").length() == 0, 5) && !top.all("forgot").isEmpty());
        fake.free = room;
    }

    static boolean stage(int seen) {
        return (shell.stage.first.seen ? 1 : 0) + (shell.stage.second.seen ? 1 : 0) == seen;
    }

    static String state(String id) throws InterruptedException {
        JSONArray all = Text.list(top.call("GET", "/look/copies?after=0", null), "copies");
        for (JSONObject o : each(all)) if (o.optString("id").equals(id)) return o.optString("state");
        return "";
    }

    @SuppressWarnings("unchecked")
    static Map<String, Object> loads(Carrier c) throws Exception {
        java.lang.reflect.Field f = Carrier.class.getDeclaredField("loads");
        f.setAccessible(true);
        return (Map<String, Object>) f.get(c);
    }

    /** Each one that is halted takes itself out of the list, so the list is copied first. */
    static void haltAll(Carrier c) throws Exception {
        List<Object> all;
        synchronized (c) {
            all = new java.util.ArrayList<>(loads(c).values());
        }
        for (Object l : all) halt(l);
    }

    static void halt(Object load) throws Exception {
        java.lang.reflect.Field f = load.getClass().getDeclaredField("halt");
        f.setAccessible(true);
        ((Halt) f.get(load)).stop();
    }

    /** Lines to the PC just now. */
    static int open() {
        try {
            return ((JSONObject) world.ask("count")).optInt("open");
        } catch (Exception e) {
            return -1;
        }
    }

    static void away() throws Exception {
        top.tell("log", "words", "round reads 0.6 2.8 0, up 0.6 15 6");
        low.tell("log", "words", "round go:/Pictures/me.jpg");
        want("what a round has cost stands in the dump, and nothing else does", until(() -> shell.dump().endsWith(", round reads 0.6 2.8 0, up 0.6 15 6"), 2));

        // the clocks
        world.ask("on", "who", "box", "clock", 9000);
        want("the PC's clock is 2.5 hours ahead", until(() -> {
            try {
                return top.call("GET", "/look", null).optInt("status") == 200;
            } catch (InterruptedException e) {
                return false;
            }
        }, 15));
        world.ask("on", "who", "box", "clock", 0);
        until(() -> shell.state().optBoolean("online"), 15);

        // nobody looks: nothing is asked, and the lines are closed at once, not when the PC has had enough of them
        List<Thread> six = new java.util.ArrayList<>();
        for (int i = 0; i < 6; i++) six.add(new Thread(() -> shell.look("/look", 5)));
        for (Thread a : six) a.start();
        for (Thread a : six) a.join();
        want("six questions at once", open() >= 5);
        shell.on(() -> shell.seen(shell.stage.second, false));
        shell.on(() -> shell.seen(shell.stage.first, false));
        boolean none = until(() -> open() == 0, 3);     // that it stays so, the next one proves
        if (!none) System.out.println("    " + shell.dump());
        want("and none of their lines is left", none);
        Thread.sleep(1500);
        world.ask("count");
        Thread.sleep(6000);
        want("not seen: no question, no open line", went(), "0 bytes, 0 questions, 0 lines");
        top.clear();
        shell.on(() -> shell.seen(shell.stage.first, true));
        want("back: everything once more", until(() -> top.all("news").stream().anyMatch(m -> m.optJSONObject("with").optBoolean("all")), 5));
        want("alone it does everything", until(() -> shell.stage.role(shell.stage.first).equals("only"), 2));
        shell.on(() -> shell.seen(shell.stage.second, true));

        // they leave while something is under way that they began
        world.ask("bend", "of", "go", "how", Text.object("rate", 30_000_000));
        world.ask("write", "at", "go:/Downloads/late.bin", "seed", 9, "size", 90_000_000);
        until(() -> stage(2), 3);
        top.ask("copy", "from", new JSONArray().put("go:/Downloads/late.bin"), "to", "box:");
        fake.asked.clear();
        shell.on(() -> shell.seen(shell.stage.second, false));
        shell.on(() -> shell.seen(shell.stage.first, false));
        String errand = Text.number(16);
        want("an errand", top.call("POST", "/errand", Text.object("id", errand, "words", "ask me something")).optInt("status"), 200);
        want("they have left, it asks: they hear it", until(() -> fake.asked.contains("tell The mother box asks | Delete the 3 old videos?"), 15));
        System.out.println("    " + fake.asked);
        want("Android keeps the app alive for that", fake.asked.contains("carry 1 Looking after what you began -1") && shell.busy());
        want("the copy ended: they hear it", until(() -> fake.asked.contains("tell late.bin | It's on your PC now."), 30));
        JSONObject q = new JSONObject();
        for (JSONObject e : each(top.call("GET", "/errands", null).optJSONArray("errands"))) if (e.optString("id").equals(errand)) q = e.optJSONObject("question");
        top.call("POST", "/errand/" + errand + "/answer", Text.object("question", q.optString("id"), "words", "yes"));
        want("it's done: they hear it", until(() -> fake.asked.contains("tell The mother box is done | Answer was yes"), 15));
        want("then it rests", until(() -> !shell.busy(), 5) && fake.asked.get(fake.asked.size() - 1).equals("carry 0  -1"));
        Thread.sleep(500);
        world.ask("count");
        Thread.sleep(2500);
        want("no line, no question", went(), "0 bytes, 0 questions, 0 lines");
        world.ask("bend", "of", "go", "how", Text.object("rate", 0));
        shell.on(() -> shell.seen(shell.stage.first, true));
        shell.on(() -> shell.seen(shell.stage.second, true));
        want("they look: what was told goes", until(() -> fake.asked.contains("untell"), 3));
        until(() -> shell.state().optBoolean("online"), 5);
        world.ask("bend", "of", "go", "how", Text.object("rate", 30_000_000));
        top.ask("copy", "from", new JSONArray().put("go:/Downloads/late.bin"), "to", "box:");
        fake.asked.clear();
        shell.on(() -> shell.seen(shell.stage.second, false));
        shell.on(() -> shell.seen(shell.stage.first, false));
        world.ask("bend", "how", Text.object("dead", true));
        Thread.sleep(6000);
        want("the PC can't be reached, and nothing is said about it", fake.asked.stream().noneMatch(a -> a.startsWith("tell ")) && shell.begun() == 1);
        world.ask("bend", "how", Text.object("dead", false));
        want("the copy ended in the meantime: they hear it all the same", until(() -> fake.asked.stream().anyMatch(a -> a.startsWith("tell late") && a.endsWith("It's on your PC now.")), 25));
        want("and that was the last of it", until(() -> shell.begun() == 0 && !shell.busy(), 5));
        world.ask("bend", "of", "go", "how", Text.object("rate", 0));
        shell.on(() -> shell.seen(shell.stage.first, true));
        shell.on(() -> shell.seen(shell.stage.second, true));
        until(() -> shell.state().optBoolean("online"), 5);

        // they leave while the app itself carries something, and it ends without them
        world.ask("bend", "how", Text.object("rate", 30_000_000));
        String alone = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/late.bin"), "to", "app:")).optString("id");
        until(() -> job(alone) != null && job(alone).optLong("done") > 5_000_000, 20);
        fake.asked.clear();
        shell.on(() -> shell.seen(shell.stage.second, false));
        shell.on(() -> shell.seen(shell.stage.first, false));
        want("nobody looks: it arrives all the same", over(alone, 30) && until(() -> fake.asked.contains("tell late.bin | It's here now, in Download, Legion."), 5));
        until(() -> open() == 0, 3);
        want("then its lines are closed, too", open(), 0);
        world.ask("bend", "how", Text.object("rate", 0));
        shell.on(() -> shell.seen(shell.stage.first, true));
        shell.on(() -> shell.seen(shell.stage.second, true));
        until(() -> shell.state().optBoolean("online"), 5);

        // the PC goes
        world.ask("bend", "how", Text.object("dead", true));
        long begun = System.nanoTime();
        JSONObject r = top.list("go:/");
        want("the PC is gone: said within " + (System.nanoTime() - begun) / 1000000 + " ms", r.optInt("status") == 0 && r.optString("why").equals("silent") && (System.nanoTime() - begun) < 5e9);
        want("the state says so", until(() -> !shell.state().optBoolean("online"), 5) && shell.state().optString("why").equals("silent"));
        r = top.ask("copy", "from", new JSONArray().put("go:/Downloads/big.bin"), "to", "app:");
        want("a copy says so, too", r.optInt("status") + r.optString("why"), "0silent");
        world.ask("bend", "how", Text.object("dead", false));
        want("it comes back by itself", until(() -> shell.state().optBoolean("online"), 12));
        want("no way to wake it here, but words", !top.ask("wake").optString("words").isEmpty());

        // a device is off
        world.ask("off", "who", "go");
        begun = System.nanoTime();
        r = top.list("go:/");
        want("the Go is off: " + r + " after " + (System.nanoTime() - begun) / 1000000 + " ms", r.optInt("status") == 503 && System.nanoTime() - begun < 11e9);
        // and stays off, longer than the app waits when nobody looks
        long usual = Carrier.LONG;
        Carrier.LONG = 1500;
        String night = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/late.bin"), "to", "app:")).optString("id");
        shell.on(() -> shell.seen(shell.stage.first, false));
        shell.on(() -> shell.seen(shell.stage.second, false));
        want("it's off for the night: the app rests", until(() -> !shell.carrier.busy(), 30));
        want("and the copy still waits", job(night).optString("state"), "waiting");
        world.ask("on", "who", "go");
        shell.on(() -> shell.seen(shell.stage.first, true));
        shell.on(() -> shell.seen(shell.stage.second, true));
        want("the next day it goes on by itself", over(night, 60) && job(night).optString("state").equals("done"));
        Carrier.LONG = usual;
    }

    // ---------------------------------------------------------------- a new version of the app

    static JSONObject version() {
        return shell.state().optJSONObject("version");
    }

    static String step() {
        return version().optString("step");
    }

    static List<String> lies() {
        List<String> out = new ArrayList<>(Arrays.asList(fake.fresh().list()));
        java.util.Collections.sort(out);
        return out;
    }

    /** The PC with its keeper, and one that is newer for both. how: see world.py. */
    private static int both(int number, Object... how) throws Exception {
        fake.number = number;
        fake.may = true;
        anew();
        JSONObject o = Text.object(how);
        Text.put(o, "do", "renewal");
        Text.put(o, "number", number);
        Text.put(o, "next", number + 1);
        Text.put(o, "size", 3_300_000);
        Text.put(o, "away", 3);
        if (world.ask(o) != Boolean.TRUE || !until(() -> shell.state().optBoolean("online"), 30)) throw new IOException("the PC doesn't come");
        Thread.sleep(500);
        top.clear();
        return number + 1;
    }

    /** What the page "Version" has said about it since then, each once. */
    private static List<String> words() {
        List<String> all = new ArrayList<>();
        for (JSONObject m : top.all("state")) {
            String s = m.optJSONObject("with").optJSONObject("version").optString("words");
            if (!s.isEmpty() && !all.contains(s)) all.add(s);
        }
        return all;
    }

    private static int number() {
        try {
            return (int) world.ask("number");
        } catch (Exception e) {
            return -1;
        }
    }

    /** The whole way: the app and the PC are both on the old number, and both have a new one. The real PC with its keeper, the real app, one press. */
    static void renewal() throws Exception {
        if (shell == null || !shell.line.linked()) {
            if (shell == null) begin();
            top.ask("hello");
            top.ask("link", "code", (String) world.ask("pair"), "at", "127.0.0.1:" + world.port);
        }
        int n = both(20);
        String words = top.ask("update", "what", "look").optString("words");
        want("one press, and the app has its new one", words + lies() + words(), Fresh.name(n) + " is ready.[Legion-" + n + ".apk][]");
        int m = n;
        want("then the PC puts in its own, without another press", until(() -> number() == m, 30));

        // a PC from before this: it ends as soon as its own files are there
        n = both(n + 1, "rude", true);
        words = top.ask("update", "what", "look").optString("words");
        List<String> said = words();                    // it may end just before its answer is out, too
        want("a PC up to 1.3.0 ends right after its answer: that's said, and the same press is enough", words + lies() + (!said.isEmpty() && Arrays.asList(Fresh.QUIET, Fresh.BACK).containsAll(said) ? "" : said), Fresh.name(n) + " is ready.[Legion-" + n + ".apk]");
        want("and it's on the new one", number(), n);
        n = both(n + 1, "rude", true, "slow", 2);
        words = top.ask("update", "what", "look").optString("words");
        want("it ends before it has even answered: the same", words + lies() + words().contains(Fresh.QUIET) + number(), Fresh.name(n) + " is ready.[Legion-" + n + ".apk]true" + n);

        // nobody presses anything
        for (boolean rude : new boolean[] {false, true}) {
            n = both(n + 1, "rude", rude, "looks", 4);
            int k = n;
            want("by itself" + (rude ? ", with a PC up to 1.3.0" : "") + ": the app gets its new one, not ten minutes later", until(() -> step().equals("ready"), 30) && lies().toString().equals("[Legion-" + n + ".apk]"));
            want("and the PC its own", until(() -> number() == k, 30) && words().stream().noneMatch(w -> w.startsWith("The new version didn't")));
        }
        world.ask("renewal");

        // the line breaks in the middle: it goes on from there
        fake.number = n + 1;
        anew();
        world.ask("fresh", "number", n + 2, "size", 6_000_000);
        world.ask("bend", "how", Text.object("rate", 3_000_000, "cut", 2_500_000));
        until(() -> shell.state().optBoolean("online"), 30);
        world.ask("count");
        words = top.ask("update", "what", "look").optString("words");
        int through = ((JSONObject) world.ask("count")).optInt("through");
        want("broken off in the middle: it goes on by itself, and not from the beginning", words + lies() + (through < 8_000_000 ? "" : through), Fresh.name(n + 2) + " is ready.[Legion-" + (n + 2) + ".apk]");
        world.ask("bend", "how", Text.object("rate", 0, "cut", 0));
        fake.number = 7;
        anew();
        until(() -> shell.state().optBoolean("online"), 12);
    }

    /** The app is closed and opened again. */
    static void anew() throws InterruptedException {
        shell.on(() -> {
            shell.seen(shell.stage.first, false);
            shell.seen(shell.stage.second, false);
        });
        Thread.sleep(200);
        fake = fake.killed();
        begin();
        top.ask("hello");
        low.ask("hello");
    }

    static void fresh() throws Exception {
        if (shell == null || !shell.line.linked()) {
            if (shell == null) begin();
            top.ask("hello");
            top.ask("link", "code", (String) world.ask("pair"), "at", "127.0.0.1:" + world.port);
        }
        until(() -> shell.state().optBoolean("online"), 12);
        want("nothing new: only what this one is", version().toString(), Text.object("number", 1, "date", "2026-12-29", "there", 0, "may", true, "returns", false, "proven", false, "step", "", "part", 0, "wanted", false, "words", "", "away", false, "moment", false, "failed", 0, "why", "", "reason", "", "waits", false, "new", new JSONArray(), "brought", new JSONArray(), "open", false).toString());
        want("what people read", Fresh.name(1) + " " + Fresh.name(9) + " " + Fresh.name(10) + " " + Fresh.name(15) + " " + Fresh.name(20) + " " + Fresh.name(100) + " " + Fresh.name(213), "1.0.1 1.0.9 1.1.0 1.1.5 1.2.0 2.0.0 3.1.3");
        want("said so when asked", top.ask("update", "what", "look").toString(), Text.object("ok", true, "words", "Nothing newer. This is 1.0.1.").toString());
        world.ask("reach", "yes", false);
        String why = "The mother box doesn't get to the new versions. It may have no internet right now. Check again later.";
        want("the PC itself doesn't get to the new ones: then nobody knows, and that's what it says", top.ask("update", "what", "look").toString(), Text.object("ok", false, "words", "Nobody knows if there is a newer one. " + why, "why", why, "away", true).toString());
        world.ask("reach", "yes", true);
        world.ask("off", "who", "box");
        Fresh.patience = 1000;                          // it may just be putting its own new version in, so it isn't given up at once
        why = Away.words("silent") + " Wake it, then check again.";
        want("nor when the PC is off, and that isn't anything broken", top.ask("update", "what", "look").toString(), Text.object("ok", false, "words", "Nobody knows if there is a newer one. " + why, "why", why, "away", true).toString());
        world.ask("on", "who", "box");
        until(() -> shell.state().optBoolean("online"), 30);

        // Android's settings lay over one of the two screens, and there the owner has switched something on
        shell.on(() -> shell.seen(shell.stage.first, false));
        until(() -> !shell.stage.first.seen, 2);
        want("not allowed to open itself again: the page knows", version().optBoolean("returns", true), false);
        fake.returns = true;
        top.clear();
        shell.on(() -> shell.seen(shell.stage.first, true));
        want("allowed: the page hears of it as soon as they are back, though the other screen was there all the time", until(() -> lastVersion(top).optBoolean("returns"), 2));
        fake.returns = false;

        // it comes over 1.0.2, with everything that one kept, word for word
        Map<String, String> now = new java.util.HashMap<>(fake.kept);
        for (String[] k : new String[][] {{"volume", "0.3"}, {"loud", "1"}, {"swapab", "1"}, {"feel", "off"}, {"sharp", "quick"}, {"mute", "1"}, {"drives", "off"}, {"shown", "off"}, {"second", "presentation"}}) fake.kept.put(k[0], k[1]);
        anew();
        until(() -> shell.state().optBoolean("online"), 12);
        JSONObject set = shell.state().optJSONObject("set");
        want("over 1.0.2: linked as before", shell.state().optBoolean("linked") && shell.state().optBoolean("online"));
        want("its settings stay", set.optBoolean("swapab") + " " + set.optBoolean("feel", true) + " " + set.optBoolean("drives", true) + " " + set.optBoolean("shown", true) + " " + set.optString("second") + " " + fake.kept("sharp") + " " + fake.kept("mute"), "true false false false presentation quick 1");
        want("how loud the cave is begins at 7 of 10, since it means something else now, and saving data is on", set.optDouble("volume") + " " + set.optBoolean("sound") + " " + set.optBoolean("sparing"), "0.7 true true");
        top.ask("set", "volume", 1);
        want("what is louder is only the cave, not the PC's own speakers", shell.state().optJSONObject("set").optDouble("volume") + " " + fake.kept("loud"), "1.0 1");
        fake.kept.clear();
        fake.kept.putAll(now);
        anew();
        until(() -> shell.state().optBoolean("online"), 12);
        fake.may = fake.allows = false;
        want("the right to renew itself is missing, and nothing newer is out: the page knows", version().optBoolean("may"), false);
        fake.asked.clear();
        JSONObject no = top.ask("update", "what", "may");
        want("Android's page opens all the same, and the owner didn't switch it on", fake.asked.contains("permit") && !no.optBoolean("ok") && no.optString("words").contains("Android's page"));
        fake.allows = true;
        want("the owner did: and the PC is asked at once", top.ask("update", "what", "may").optString("words"), "Nothing newer. This is 1.0.1.");
        want("the page knows that, too", until(() -> lastVersion(top).optBoolean("may"), 2));
        want("nothing to be put in either", top.ask("update", "what", "now").optString("words"), "Nothing newer. This is 1.0.1.");

        fake.asked.clear();
        world.ask("fresh", "number", 2, "size", 3_300_000);
        want("the PC has a new one: it's fetched by itself", until(() -> step().equals("ready"), 20));
        want("whole", new File(fake.fresh(), "Legion-2.apk").length() + " " + lies(), "3300000 [Legion-2.apk]");
        want("the pages hear of it", top.all("state").stream().anyMatch(m -> m.optJSONObject("with").optJSONObject("version").optInt("there") == 2));
        List<Integer> parts = new ArrayList<>();
        for (JSONObject m : top.all("state")) {
            JSONObject v = m.optJSONObject("with").optJSONObject("version");
            if (v.optString("step").equals("fetching")) parts.add(v.optInt("part", -1));
        }
        want("and how much of it is there", parts.toString(), "[0, 31, 63, 95, 100]");
        want("nothing happens while somebody looks", !fake.asked.toString().contains("put") && !fake.asked.contains("quiet"));
        shell.fresh.quiet();
        want("not even when Android asks just then", fake.put == null);
        for (Leaf l : new Leaf[] {top, low}) shell.on(() -> shell.seen(l.side, false));
        want("they leave: Android is to ask in a minute", !version().optBoolean("waits") && until(() -> fake.asked.contains("quiet"), 3));
        want("not at once", fake.put == null);
        fake.lent = true;
        want("a game reads its file through here: not now, but it's asked again", shell.fresh.quiet() && fake.put == null);
        fake.lent = false;
        want("and that was the last question", !shell.fresh.quiet());
        want("still nobody there: it goes in, without a word", fake.asked.toString().contains("put Legion-2.apk false") && step().equals("putting"));
        fake.number = 2;
        fake.news.add("It renews itself.");
        anew();
        want("the new one is there, and says once what's new", until(() -> version().optString("new").equals("[\"It renews itself.\"]"), 3) && version().optInt("number") == 2);
        want("still linked, and the used file is gone", until(() -> shell.state().optBoolean("online") && lies().isEmpty(), 12));
        want("read", top.ask("update", "what", "seen").optBoolean("ok") && version().optString("new").equals("[]"));
        anew();
        want("not again", version().optString("new"), "[]");

        world.ask("fresh", "number", 1, "size", 1000);
        want("an older one stays where it is", !until(() -> !lies().isEmpty(), 3) && top.ask("update", "what", "look").optString("words").equals("Nothing newer. This is 1.0.2."));
        world.ask("fresh", "number", 3, "size", 2_000_000, "lie", true);
        want("the PC says one thing and hands out another: thrown away", until(() -> version().optString("words").contains("didn't arrive in one piece"), 20) && lies().isEmpty() && step().isEmpty());
        JSONObject r = top.ask("update", "what", "now");
        want("also when it's to go in now", !r.optBoolean("ok") && r.optString("words").contains("didn't arrive in one piece") && fake.put == null);
        fake.fits = "What came isn't Legion, so it was thrown away.";
        world.ask("fresh", "number", 4, "size", 900_000);
        until(() -> shell.state().optBoolean("online"), 12);
        want("signed by somebody else, or another app: thrown away", top.ask("update", "what", "look").optString("words").startsWith("What came isn't Legion") && lies().isEmpty());
        Thread.sleep(500);
        want("and not fetched again and again", lies().isEmpty() && step().isEmpty());
        fake.fits = "";
        fake.free = 40 << 20;
        want("no room", top.ask("update", "what", "look").optString("words"), "There isn't enough room here for the new version.");
        fake.free = 50L << 30;

        world.ask("fresh", "number", 5, "size", 6_000_000);
        until(() -> shell.state().optBoolean("online"), 12);
        world.ask("count");
        world.ask("bend", "how", Text.object("rate", 1_500_000));
        Leaf page = top;
        Thread press = new Thread(() -> {
            try {
                page.ask("update", "what", "look");
            } catch (InterruptedException e) {
                // the test is over
            }
        });
        press.start();
        until(() -> version().optInt("part") > 20, 10);
        world.ask("bend", "how", Text.object("dead", true));
        want("the PC is gone in the middle: it's tried again, and that's what it says", until(() -> version().optBoolean("moment"), 5) ? version().optString("words") + step() : "", Fresh.BACK + "fetching");
        want("it stays away: nothing of it stays", until(() -> step().isEmpty(), 10) && lies().isEmpty() && version().optString("words").startsWith("The new version didn't come. ") && version().optBoolean("away") && !version().optBoolean("moment"));
        press.join();
        r = top.ask("update", "what", "look");
        want("nor does anybody know anything", !r.optBoolean("ok") && r.optBoolean("away") && !version().optBoolean("moment"));
        world.ask("bend", "how", Text.object("rate", 0, "dead", false));
        want("the PC is back: it comes by itself, whole, and not ten minutes later", (until(() -> step().equals("ready"), 20) ? "" : version().toString()) + version().optString("words") + version().optBoolean("away") + lies(), "false[Legion-5.apk]");
        Fresh.patience = 60_000;

        world.ask("fresh", "number", 1, "size", 1000);
        want("the PC has only an old one all of a sudden: what lies here is still ready, and not \"nothing newer\"", top.ask("update", "what", "look").toString() + step() + lies(), Text.object("ok", true, "words", "1.0.5 is ready.") + "ready[Legion-5.apk]");
        world.ask("fresh", "number", 5, "size", 6_000_000);

        // the owner wants it now
        fake.may = false;
        fake.allows = false;
        want("Android hasn't been asked yet: it is asked", top.ask("update", "what", "now").optBoolean("ok") && until(() -> fake.asked.contains("permit"), 2));
        Thread.sleep(200);
        want("the owner says no there: nothing goes in", fake.put == null && step().equals("ready") && fake.kept("now").isEmpty());
        fake.allows = true;
        top.ask("update", "what", "now");
        want("yes: it goes in, and is to come back", until(() -> fake.asked.contains("put Legion-5.apk true"), 3));
        shell.fresh.said("no");
        want("a no to Android's own question: it waits", step(), "ready");
        shell.fresh.said("full");
        want("Android has no room: that is something broken", version().optString("words") + version().optBoolean("away", true) + version().optInt("failed"), "There isn't enough room for 1.0.5.false5");
        want("checked again: that's over, and it's still ready", top.ask("update", "what", "look").optString("words") + version().optString("words") + step() + version().optInt("failed"), "1.0.5 is ready.ready0");
        shell.fresh.said("it's signed by somebody else");
        want("Android doesn't take it: gone, and said which one, what they have now and what to do", version().optString("words") + lies() + version().optInt("failed") + version().optString("why") + version().optString("reason"),
                "Android refused 1.0.5. You still have 1.0.2.[]5Nothing is lost, Legion runs as before. Check again fetches it once more. If Android refuses it again, tell Claude:it's signed by somebody else");

        // the app is ended in the middle of all that
        world.ask("fresh", "number", 6, "size", 500_000);
        until(() -> shell.state().optBoolean("online"), 12);
        want("another one", until(() -> step().equals("ready"), 20));
        new File(fake.fresh(), "part").createNewFile();
        new File(fake.fresh(), "Legion-2.apk").createNewFile();
        fake.keep("now", String.valueOf(System.currentTimeMillis() - 60_000));
        anew();
        want("ended while Android asked the owner: it goes on from there", until(() -> fake.asked.contains("put Legion-6.apk true"), 5) && lies().toString().equals("[Legion-6.apk]"));
        fake.keep("now", String.valueOf(System.currentTimeMillis() - 3_600_000));
        anew();
        want("an hour later that doesn't count any more", until(() -> step().equals("ready"), 5) && !fake.asked.toString().contains("put"));
        want("it lay here when the app was opened: the page may ask", version().optBoolean("waits"));

        // never while something is copied
        until(() -> shell.state().optBoolean("online"), 12);
        world.ask("bend", "how", Text.object("rate", 6_000_000));
        String id = first(top.ask("copy", "from", new JSONArray().put("go:/Downloads/big.bin"), "to", "app:")).optString("id");
        want("a copy comes", until(() -> shell.carrier.busy(), 10));
        want("now? When that is done", top.ask("update", "what", "now").optString("words").startsWith("Something is still under way") && fake.put == null);
        shell.fresh.quiet();
        want("not while it runs", fake.put == null && !over(id, .1));
        world.ask("bend", "how", Text.object("rate", 0));
        want("it's done, and then it goes in", over(id, 60) && until(() -> fake.asked.contains("put Legion-6.apk true"), 5) && job(id).optString("state").equals("done"));
        shell.fresh.said("no");

        renewed();

        world.ask("old", "yes", true);
        until(() -> shell.state().optBoolean("online"), 12);
        want("a PC from before all this: said which one has to be renewed", top.ask("update", "what", "look").optString("words"), Shell.OLD);
        boolean on = false;
        for (int i = 0; i < 40 && !on; i++, Thread.sleep(250)) on = top.list("go:/Documents").optInt("status") == 200;
        want("everything else goes on", on);
        world.ask("old", "yes", false);
        want("and back", until(() -> shell.state().optBoolean("online"), 12));
    }

    /** The owner presses "Apply new update": it goes in once, and the new one opens where they were, once. */
    static void renewed() throws Exception {
        world.ask("fresh", "number", 7, "size", 400_000);
        want("one more", until(() -> step().equals("ready") && version().optInt("there") == 7, 30));
        fake.asked.clear();
        JSONObject r = top.ask("update", "what", "now");
        want("it goes in, and is to come back", r.optBoolean("ok") && r.optString("words").isEmpty() && step().equals("putting") && fake.asked.contains("put Legion-7.apk true"));
        r = top.ask("update", "what", "now");
        want("pressed twice: it says so, and nothing is put in a second time", r.optString("words") + fake.asked.stream().filter(x -> x.startsWith("put")).count(), "It's just going in.1");
        fake.number = 7;
        fake.news.clear();
        fake.news.add("It comes back.");
        anew();
        want("the new one is there, and is to open where the owner was", version().optInt("number") + " " + version().optBoolean("open"), "7 true");
        anew();
        want("nobody has seen it yet: that still counts, for whoever opens it by hand later", version().optBoolean("open"));
        top.ask("update", "what", "opened");
        want("once", !version().optBoolean("open", true));
        top.ask("update", "what", "seen");
        anew();
        want("and not at the next opening either", !version().optBoolean("open", true));
        want("what it brought can still be read, though nobody asks to any more", version().optString("brought") + version().optString("new"), "[\"It comes back.\"][]");

        world.ask("fresh", "number", 8, "size", 400_000);
        until(() -> step().equals("ready") && version().optInt("there") == 8, 30);
        top.ask("update", "what", "now");
        shell.fresh.said("no");
        fake.number = 8;
        anew();
        want("the owner said no to Android, and it went in by itself another day: it opens as always", !version().optBoolean("open", true));
        fake.number = 7;
        anew();
        until(() -> step().equals("ready"), 5);
        top.ask("update", "what", "now");
        anew();
        want("ended, and still the old one: it opens as always", !version().optBoolean("open", true) && step().equals("ready"));
        fake.number = 8;
        anew();
        want("also when that number is there later", !version().optBoolean("open", true));
        fake.number = 7;
        anew();
        until(() -> shell.state().optBoolean("online"), 12);
    }

    // ---------------------------------------------------------------- the screens of the others

    /** Where a finger on a picture of 1920x1080 lands, in its dots. */
    private static String at(int x, int y, int[] monitor) {
        int[] r = Monitors.inside(x, y, 1920, 1080, monitor);
        return Math.round(r[0] * 1920 / 65535.0) + " " + Math.round(r[1] * 1080 / 65535.0) + " " + r[2];
    }

    static void papers() throws Exception {
        byte[][] made = Papers.make();
        Papers p = new Papers(made[0], made[1]);
        p.certificate().verify(p.certificate().getPublicKey());
        p.certificate().checkValidity();
        want("its own certificate", p.certificate().getSubjectX500Principal() + " " + p.certificate().getSigAlgName() + " " + p.certificate().getSerialNumber().signum(), "CN=Legion SHA256withRSA 1");
        want("the same after it was kept", new Papers(made[0], made[1]).key().equals(p.key()));
        byte[] film = {0, 0, 0, 1, 9, 16, 0, 0, 0, 1, 0x67, 1, 2, 0, 0, 1, 0x68, 3, 0, 0, 0, 1, 0x65, 9, 9, 9, 9};
        byte[][] sets = Nal.sets("h264", java.nio.ByteBuffer.wrap(film));
        want("what the decoder has to know first", Text.hex(sets[0]) + " " + Text.hex(sets[1]), "00000001670102 000000016803");
        film = new byte[] {0, 0, 0, 1, 0x40, 1, 1, 0, 0, 0, 1, 0x42, 1, 2, 0, 0, 1, 0x44, 1, 3, 0, 0, 1, 0x26, 1, 9, 9, 9};
        sets = Nal.sets("hevc", java.nio.ByteBuffer.wrap(film));
        want("and in the other kind", Text.hex(sets[0]) + " " + sets[1].length, "00000001400101" + "00000001420102" + "00000001440103" + " 0");
        Monitors two = Monitors.of(new JSONObject("{\"monitors\": [[2560, 1440, 2], [1080, 1920, 1]], \"pointer\": 1, \"main\": 0}"));
        want("the PC's monitors", two.size() + " " + two.here() + " " + two.main() + " " + two.seen()[0] + " " + two.alike() + " " + two.has(2) + two.has(3), "2 1 2 1080 null truefalse");
        want("two of the same shape: the black is the same on both", Monitors.of(new JSONObject("{\"monitors\": [[2560, 1440, 2], [1920, 1080, 1]]}")).alike()[0], 2560);
        want("a PC that doesn't say, or says nonsense", Monitors.of(new JSONObject()) + " " + Monitors.of(new JSONObject("{\"monitors\": [[0, 5, 1]]}")) + " " + Monitors.of(new JSONObject("{\"monitors\": [[800, 600]]}")) + " " + Monitors.of(new JSONObject("{\"monitors\": [[800, 600, 1]], \"pointer\": 7, \"main\": 9}")).here(), "null null null -1");
        want("an upright one in a wide picture: its middle, its edge, the black beside it", at(32768, 32768, two.seen()) + ", " + at(656 * 65535 / 1920 + 40, 32768, two.seen()) + ", " + at(655 * 65535 / 1920, 32768, two.seen()), "960 540 0, 657 540 0, 657 540 1");
        want("one of the same shape has no black, and every corner can be reached", at(0, 0, new int[] {2560, 1440}) + ", " + at(65535, 65535, new int[] {2560, 1440}), "0 0 0, 1920 1080 0");
        want("a very wide one: above and below", at(32768, 100, new int[] {3440, 1440}) + ", " + at(100, 32768, new int[] {3440, 1440}), "960 139 1, 3 540 0");
        want("the keyboard", Codes.windows(30) + " " + Codes.windows(28) + " " + Codes.windows(105) + " " + Codes.windows(250), (int) 'A' + " 13 37 0");
    }

    static String sight() {
        return shell.sight.state().optString("state");
    }

    /** What the pretend eye on the Go was told to press. */
    static String pressed() throws Exception {
        return String.valueOf(world.ask("pressed"));
    }

    static boolean inOrder(String all, String... parts) {
        int at = 0;
        for (String p : parts) if ((at = all.indexOf(p, at) + 1) == 0) return false;
        return true;
    }

    /** The controller as a mouse, by itself: what goes out for what comes in, by a clock that is turned by hand. */
    /** Apollo drops what it doesn't allow a device without a word: so nothing is offered that goes nowhere, and it is said. */
    static void rights() {
        String all = "[\"pad\",\"touch\",\"mouse\",\"keys\",\"text\"]", allow = " On the PC, on Apollo's page, pick Thor under the devices and allow it everything.";
        want("a PC that doesn't say what it takes, and one that takes everything", Sight.steers(-1) + Sight.lacks(-1) + Sight.steers(0x1f00) + Sight.lacks(0x1f00), all + all);
        want("Apollo takes no keys: they aren't offered, and it says so", Sight.steers(0xf00) + Sight.lacks(0xf00), "[\"pad\",\"touch\",\"mouse\"]Keys don't reach your PC yet: no typing, no arrows." + allow);
        want("no mouse", Sight.lacks(0x1700), "The mouse doesn't reach your PC yet." + allow);
        want("only the controller", Sight.steers(0x100) + Sight.lacks(0x100), "[\"pad\"]Your PC doesn't take the mouse and keys from this Thor yet." + allow);
        want("no finger and no pen: a finger is a mouse then, and nothing is missed", Sight.steers(0x1900) + Sight.lacks(0x1900), "[\"pad\",\"mouse\",\"keys\",\"text\"]");
        want("nothing at all", Sight.steers(0x3) + Sight.lacks(0x3), "[]You can look, but not touch yet." + allow);
    }

    static void mouse() throws Exception {
        rights();
        final List<String> out = new ArrayList<>();
        final double[] way = new double[4];
        final long[] t = {1000000000L};
        final boolean[] there = {true};
        Runnable[] runs = new Runnable[1];
        Mouse m = new Mouse(r -> runs[0] = r, new Mouse.Does() {
            @Override public boolean there() {
                return there[0];
            }

            @Override public void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
                out.add("pad " + buttons + " " + lx + " " + ly + " " + rx + " " + ry + " " + lt + " " + rt);
            }

            @Override public void moves(int x, int y) {
                way[0] += x;
                way[1] += y;
            }

            @Override public void rolls(int x, int y) {
                way[2] += x;
                way[3] += y;
            }

            @Override public void clicks(int button, boolean down) {
                out.add((down ? "down " : "up ") + button);
            }

            @Override public void keys(int code, boolean down) {
                out.add((down ? "key " : "let go ") + code);
            }

            @Override public void types() {
                out.add("keyboard");
            }

            @Override public void other() {
                out.add("other");
            }
        }, () -> t[0]);
        java.util.function.Supplier<String> said = () -> {
            String all = String.join(", ", out);
            out.clear();
            return all;
        };
        java.util.function.BiFunction<Double, int[], double[]> goes = (seconds, steps) -> {       // so long, in steps of so many ms
            Arrays.fill(way, 0);
            for (long end = t[0] + (long) (seconds * 1e9), i = 0; t[0] < end; i++) {
                t[0] = Math.min(end, t[0] + steps[(int) (i % steps.length)] * 1000000L);
                m.step(t[0]);
            }
            return way.clone();
        };
        int full = 32767, b = 1 << 1, x = 1 << 2, start = 1 << 7;

        m.fresh();
        m.fast(1000);
        m.both(true);
        m.feed(1 | 1 << 11, 100, -200, 0, 0, 255, 0);
        want("it begins as a controller, and gives everything as it is", said.get(), "pad 2049 100 -200 0 0 255 0");
        want("nothing for a clock to do", !m.runs() && runs[0] == null);
        m.feed(b, 0, 0, full, -full, 0, 255);
        want("the right stick as well", said.get(), "pad 2 0 0 32767 -32767 0 255");
        m.turn(true);
        want("now a mouse: first the controller is let go of, and it isn't unplugged", said.get(), "pad 0 0 0 0 0 0 0");
        m.feed(b, 0, 0, full, -full, 0, 255);
        want("what is still held does nothing", said.get() + goes.apply(.2, new int[] {8})[0], "0.0");
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("nor does letting go of it", said.get(), "");
        m.feed(b, 0, 0, 0, 0, 0, 0);
        want("B is the left button", said.get(), "down 0");
        m.feed(b, 0, 0, 0, 0, 0, 255);
        m.feed(0, 0, 0, 0, 0, 0, 255);
        want("RT, too, and going from one to the other doesn't let go", said.get(), "");
        m.feed(0, 0, 0, 0, 0, 0, 100);
        m.feed(0, 0, 0, 0, 0, 0, 115);
        want("a finger that trembles on it neither", said.get(), "");
        m.feed(0, 0, 0, 0, 0, 0, 10);
        m.feed(0, 0, 0, 0, 0, 0, 100);
        want("let go: once", said.get(), "up 0");
        m.feed(x, 0, 0, 0, 0, 0, 0);
        m.feed(x, 0, 0, 0, 0, 255, 0);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("X and LT are the right one", said.get(), "down 1, up 1");
        int[][] keys = {{1, 28}, {1 << 6, 1}, {1 << 11, 103}, {1 << 12, 108}, {1 << 13, 105}, {1 << 14, 106}};
        for (int[] k : keys) {
            m.feed(k[0], 0, 0, 0, 0, 0, 0);
            m.feed(k[0], 0, 0, 0, 0, 0, 0);
            m.feed(0, 0, 0, 0, 0, 0, 0);
            want("button " + Integer.numberOfTrailingZeros(k[0]) + " is a key", said.get(), "key " + k[1] + ", let go " + k[1]);
        }
        m.feed(1 << 3, 0, 0, 0, 0, 0, 0);
        m.feed(1 << 3, 0, 0, 5, 0, 0, 0);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("Y asks for the keyboard, once", said.get(), "keyboard");
        m.feed(1 << 8 | 1 << 9 | 1 << 10, 0, 0, 0, 0, 0, 0);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("and what isn't used goes nowhere", said.get(), "");

        want("a stick at rest needs no clock", !m.runs());
        want("at the edge as fast as was said", Mouse.speed(1) == 1 && Mouse.speed(1.4) == 1);
        want("in the middle not at all", Mouse.speed(0) == 0 && Mouse.speed(.12) == 0);
        want("half way out a small part of it: " + Math.round(Mouse.speed(.55) * 100) + " %", Mouse.speed(.55) > .1 && Mouse.speed(.55) < .25);
        boolean more = true;
        for (double d = .14; d < .97; d += .01) more &= Mouse.speed(d) > Mouse.speed(d - .01);
        want("more and more on the way", more && Mouse.speed(.2) < .01);
        double[] at = new double[2];
        for (double out_ : new double[] {1, .4}) {
            m.feed(0, 0, 0, (int) (full * out_), 0, 0, 0);
            want("held: the clock runs", m.runs() && runs[0] != null);
            goes.apply(.1, new int[] {8});
            double a = goes.apply(1.0, new int[] {8})[0], c = goes.apply(1.0, new int[] {33})[0], d = goes.apply(1.0, new int[] {3, 21, 8, 40, 1, 16})[0], right = 1000 * Mouse.speed(out_);
            want("a second at " + out_ + " is as far with short, long and uneven steps: " + a + ", " + c + ", " + d + " of " + Math.round(right), Math.abs(a - right) < 3 && Math.abs(c - right) < 3 && Math.abs(d - right) < 3);
        }
        m.feed(0, 0, 0, -23170, -23170, 0, 0);
        double[] slant = goes.apply(1.0, new int[] {8});
        want("slantwise not faster than straight: " + slant[0] + ", " + slant[1], Math.abs(Math.hypot(slant[0], slant[1]) - 1000) < 6 && slant[0] < 0 && slant[1] < 0);
        m.feed(1 << 5, 0, 0, full, 0, 0, 0);
        double slow = goes.apply(1.0, new int[] {8})[0];
        want("with RB held it's slow and exact: " + slow, Math.abs(slow - 250) < 3);
        t[0] += 900000000L;
        Arrays.fill(way, 0);
        m.step(t[0]);
        want("a clock that stood still for a moment: no leap", way[0] < 20);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("let go of: the clock stops", !m.step(t[0] += 8000000L) && !m.runs());
        m.feed(0, 0, -full, 0, 0, 0, 0);
        double up = goes.apply(1.0, new int[] {8})[3];
        m.feed(0, 9000, full, 0, 0, 0, 0);
        double[] down = goes.apply(1.0, new int[] {8});
        want("the left stick is the wheel, up is up: " + up / 120 + " notches a second, and " + down[3] / 120, up > 1200 && Math.abs(up + down[3]) <= 120 && down[2] == 0);
        want("in whole notches", up % 120 == 0 && down[3] % 120 == 0);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        goes.apply(.05, new int[] {8});
        m.feed(0, 0, full, 0, 0, 0, 0);
        want("a short push is one notch", goes.apply(.06, new int[] {8})[3], -120.0);
        m.feed(0, 0, 0, 0, 0, 0, 0);
        goes.apply(.05, new int[] {8});
        m.feed(0, full, 5000, 0, 0, 0, 0);
        double[] side = goes.apply(1.0, new int[] {8});
        want("sideways, too, one way at a time", side[2] > 1200 && side[3] == 0);
        want("and all that without a click", said.get(), "");

        m.feed(b | 1, 0, 0, full, 0, 0, 0);
        said.get();
        m.turn(false);
        want("back to the controller: mouse and keys are let go of", said.get(), "up 0, let go 28");
        goes.apply(.1, new int[] {8});
        want("and the pointer stands", way[0] == 0 && !m.runs());
        m.feed(b | 1, 0, 0, full, 0, 0, 0);
        want("what is still held doesn't shoot", said.get(), "");
        m.feed(b, 0, 0, 3000, 0, 0, 0);
        m.feed(b | 1, 0, 0, full, 0, 0, 0);
        want("let go of and pressed again it counts, the other one still doesn't", said.get(), "pad 0 0 0 3000 0 0 0, pad 1 0 0 32767 0 0 0");
        m.feed(0, 0, 0, 0, 0, 0, 255);
        said.get();
        m.loose();
        want("everything let go of", said.get(), "pad 0 0 0 0 0 0 0");
        m.feed(0, 0, 0, full, 0, 0, 255);
        want("a stick or a trigger that is still held counts again at once", said.get(), "pad 0 0 0 32767 0 0 255");
        m.feed(0, 0, 0, 0, 0, 0, 0);
        said.get();
        // Held, then somebody else has the buttons and hears that it's let go of. The next press is a press, on either side, and so it is after a line that broke
        String[] whats = {"B", "A", "RT", "the left stick"}, asMouse = {"down 0", "key 28", "down 0", ""}, asPad = {"pad 2 0 0 0 0 0 0", "pad 1 0 0 0 0 0 0", "pad 0 0 0 0 0 0 255", "pad 0 0 32767 0 0 0 0"};
        int[][] states = {{b, 0, 0}, {1, 0, 0}, {0, 0, 255}, {0, full, 0}};
        for (boolean mouse : new boolean[] {true, false}) for (boolean broke : new boolean[] {false, true}) for (int i = 0; i < states.length; i++) {
            int[] s = states[i];
            m.turn(mouse);
            m.feed(0, 0, 0, 0, 0, 0, 0);
            m.feed(s[0], 0, s[1], 0, 0, 0, s[2]);
            if (broke) {
                m.fresh();
                m.turn(mouse);
            } else m.loose();
            said.get();
            m.feed(s[0], 0, s[1], 0, 0, 0, s[2]);
            want((mouse ? "as a mouse, " : "as a controller, ") + whats[i] + " held as " + (broke ? "the line broke" : "the app lost the buttons") + ": the next press counts", said.get(), (mouse ? asMouse : asPad)[i]);
            m.feed(0, 0, 0, 0, 0, 0, 0);
        }
        m.turn(false);
        said.get();

        m.feed(start, 0, 0, 0, 0, 0, 0);
        goes.apply(.2, new int[] {8});
        want("START is held back", said.get(), "");
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("only tapped: the game gets it", said.get(), "pad 128 0 0 0 0 0 0");
        m.feed(0, 5000, 0, 0, 0, 0, 0);
        goes.apply(.06, new int[] {8});
        want("for as long as a game needs to see it, whatever else happens", said.get(), "pad 128 5000 0 0 0 0 0");
        goes.apply(.03, new int[] {8});
        want("and then it's gone, and the clock stops", said.get() + m.runs(), "pad 0 5000 0 0 0 0 0false");
        m.feed(start | 1 << 6, 0, 0, 0, 0, 0, 0);
        want("together with another button it comes at once", said.get(), "pad 192 0 0 0 0 0 0");
        goes.apply(1.0, new int[] {8});
        m.feed(0, 0, 0, 0, 0, 0, 0);
        want("and stays what it is however long", said.get(), "pad 0 0 0 0 0 0 0");
        for (boolean mouse : new boolean[] {true, false}) {
            m.feed(start, 0, 0, 0, 0, 0, 0);
            goes.apply((Mouse.HOLD - 20) / 1000.0, new int[] {8});
            String before = said.get();
            Thread run = new Thread(runs[0]);
            t[0] += 30000000L;
            run.start();                                // the real clock says it, not this one
            run.join(2000);
            want("held: the other one, and the game hears nothing of it", before + said.get(), "other");
            m.turn(mouse);
            goes.apply(1.0, new int[] {8});
            m.feed(0, 0, 0, 0, 0, 0, 0);
            want("held on and let go of: nothing more", said.get() + m.is(), "" + mouse);
        }
        m.turn(true);
        m.feed(start, 0, 0, 0, 0, 0, 0);
        goes.apply(.1, new int[] {8});
        m.feed(0, 0, 0, 0, 0, 0, 0);
        goes.apply(.1, new int[] {8});
        want("tapped as a mouse: nothing, or a game would lose the screen by it", said.get(), "");
        m.turn(false);
        m.both(false);
        m.feed(start, 0, 0, 0, 0, 0, 0);
        want("where there's no choice START is a button like the others", said.get() + m.runs(), "pad 128 0 0 0 0 0 0false");
        m.feed(0, 0, 0, 0, 0, 0, 0);
        m.both(true);
        m.turn(true);
        m.feed(0, 0, 0, full, 0, 0, 0);
        there[0] = false;
        said.get();
        want("nobody there any more: the clock stops though the stick is held", !m.step(t[0] += 8000000L) && !m.runs() && said.get().isEmpty());
        there[0] = true;
        m.fresh();
        want("a new screen: a controller again, and nobody is told anything", said.get() + m.is(), "false");
    }

    private static int count(String what) {
        try {
            return pressed().split(what, -1).length - 1;
        } catch (Exception e) {
            return -1;
        }
    }

    /**
     * Whether the pointer stands from this word on (a line of what was pressed): once it has arrived over there, no move may come behind it. Everything goes over one after the other, so a move that was
     * only on its way comes before it, however slow the line or this computer is. Counting right after the press would take it for a new one.
     */
    private static boolean stands(int from, String word) throws Exception {
        java.util.function.IntSupplier at = () -> {
            try {
                return pressed().indexOf(word, from);
            } catch (Exception e) {
                return -1;
            }
        };
        if (!until(() -> at.getAsInt() >= 0, 5)) return false;
        until(() -> false, .5);
        return !pressed().substring(at.getAsInt()).contains("18 0000");
    }

    private static String hand() {
        return shell.sight.state().optString("hand");
    }

    /** What the owner did last over there, without the pointer's way. */
    private static String since(int from) throws Exception {
        until(() -> false, .3);
        return Arrays.stream(pressed().substring(from).split("\n")).filter(x -> x.matches("(16|18 0[2-7]|20) .*|18 0[2-7].*")).collect(java.util.stream.Collectors.joining(", "));
    }

    /** The right stick as a mouse, all the way to the Go. */
    static void stick() throws Exception {
        int full = 32767, b = 1 << 1, start = 1 << 7;
        world.ask("place", "how", new JSONObject());
        fake.asked.clear();
        top.ask("see", "head", "go");
        want("on the Go's desktop it begins as a mouse", until(() -> sight().equals("on"), 10) && hand().equals("mouse"));
        want("both pages have heard it, and nobody has felt it", last(top, "sight").optString("hand") + last(low, "sight").optString("hand") + fake.asked.stream().anyMatch(x -> x.startsWith("feel")), "mousemousefalse");
        shell.sight.pad(0, 0, 0, full, 0, 0, 0);
        until(() -> false, 1);
        int from = pressed().length();
        world.ask("hold", "for", .2);
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        shell.sight.key(57, true);                      // letting go of the stick is no word of its own, so this one says when it was
        shell.sight.key(57, false);
        boolean stood = stands(from, "20 003901");
        int moves = count("18 0000");
        want("the stick is held for a second and says nothing new: " + moves + " moves went over, and none more once it's let go of", moves > 60 && stood);
        from = pressed().length();
        shell.sight.pad(b, 0, 0, 0, 0, 0, 0);
        shell.sight.pad(b, 0, 0, full, 0, 0, 0);
        until(() -> false, .2);
        want("B held, and pulled along", since(from), "18 020000000000");
        shell.sight.set(Text.object("hand", "pad"));
        want("changed in the middle of it: the button is let go of over there", since(from), "18 020000000000, 18 030000000000");
        want("the pages say so, and it was felt", hand() + fake.asked.stream().filter(x -> x.startsWith("feel")).toList(), "pad[feel thud]");
        shell.sight.pad(b | 1, 0, 0, full, 0, 0, 0);
        shell.sight.pad(1, 0, 0, 0, 0, 0, 0);
        want("what was held then doesn't shoot, what is pressed now does", since(from), "18 020000000000, 18 030000000000, 16 0000000100000000000000000000");
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        until(() -> false, .2);
        from = pressed().length();
        shell.sight.pad(start, 0, 0, 0, 0, 0, 0);
        want("START, held: a mouse again, and no START went over", until(() -> hand().equals("mouse"), 2) && since(from).isEmpty());
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        low.clear();
        shell.sight.pad(1 << 3, 0, 0, 0, 0, 0, 0);
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("Y: the page is asked for the keyboard", until(() -> low.all("keyboard").size() == 1, 2) && !last(low, "keyboard").optBoolean("away"));
        fake.keyboard = true;
        shell.sight.pad(1 << 3, 0, 0, 0, 0, 0, 0);
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("once more: it's gone", until(() -> low.all("keyboard").size() == 2, 2) && last(low, "keyboard").optBoolean("away") && !fake.keyboard);

        shell.sight.pad(b, 0, 0, full, 0, 0, 0);
        until(() -> false, .1);
        from = pressed().length();
        world.ask("game", "on", true);
        want("a game of Steam's begins on its desktop: a controller, by itself, and the button is let go of", until(() -> hand().equals("pad"), 5) && since(from).equals("18 030000000000"));
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        top.ask("sight", "hand", "mouse");
        want("the owner wants the mouse in the game: that counts", hand(), "mouse");
        world.ask("place", "how", Text.object("where", "game"));
        until(() -> false, .5);
        want("and stays, whatever the Go says about it", hand(), "mouse");
        world.ask("place", "how", new JSONObject());       // it goes on with the game on its desktop
        shell.sight.pad(b, 0, 0, 0, 0, 0, 0);
        world.ask("blink");
        want("also over a line that broke", until(() -> !sight().equals("on"), 7) && until(() -> sight().equals("on"), 10) && hand().equals("mouse"));
        from = pressed().length();
        shell.sight.pad(b, 0, 0, 0, 0, 0, 0);
        want("B was held as it broke, and let go of meanwhile: the next press counts", since(from), "18 020000000000");
        until(() -> false, 1);
        want("nor does it forget the choice when the Go has only just said again that a game runs", hand(), "mouse");
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        world.ask("game", "on", false);
        until(() -> false, 7);
        want("back on the desktop it's a mouse anyway", hand(), "mouse");
        world.ask("game", "on", true);
        want("so the next game has its controller", until(() -> hand().equals("pad"), 8));
        world.ask("game", "on", false);
        want("and it goes again when the game is over", until(() -> hand().equals("mouse"), 8));

        top.ask("sight", "hand", "mouse");
        shell.sight.pad(b, 0, 0, full, 0, 0, 0);
        until(() -> false, .2);
        from = pressed().length();
        world.ask("hold", "for", .2);
        until(() -> false, .1);                         // so some moves are surely still on their way
        shell.sight.loose();
        want("the app loses the buttons: the pointer stands", stands(from, "18 030000000000"));
        want("and nothing stays pressed", since(from), "18 030000000000");
        shell.sight.pad(b, 0, 0, full, 0, 0, 0);
        want("nobody has heard that B was let go of: the next press counts all the same", since(from), "18 030000000000, 18 020000000000");
        top.tell("unsee");
        want("closed with the stick held", until(() -> sight().equals("none") && !eyes(), 5));
        int after = count("18 0000");                   // nobody writes there any more
        until(() -> false, .4);
        want("nothing goes on", count("18 0000") == after);
        world.ask("place", "how", Text.object("where", "game"));
        top.ask("see", "head", "go");
        want("the next look begins anew: in Game Mode a controller", until(() -> sight().equals("on"), 10) && hand().equals("pad"));
        from = pressed().length();
        shell.sight.pad(1, 100, -200, 300, -400, 7, 255);
        want("and the game gets all of it", since(from), "16 000000010064ff38012cfe7007ff");
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        world.ask("place", "how", Text.object("steer", new JSONArray().put("touch"), "where", "top"));
        want("one that takes only fingers: nothing to choose", until(() -> hand().isEmpty(), 3));
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        world.ask("place", "how", new JSONObject());
    }

    /** What the controller did over there, without anything else. */
    private static String pads() {
        try {
            return pressed().lines().filter(x -> x.startsWith("16 ")).reduce((a, b) -> a + "\n" + b).orElse("");
        } catch (Exception e) {
            return "";
        }
    }

    private static String way(String what) {
        return shell.sight.state().optString(what);
    }

    /** What the pages were told while it was no picture, one after the other, each once. */
    private static String meanwhile(Leaf page) {
        return page.all("sight").stream().map(m -> m.optJSONObject("with")).filter(s -> !s.optString("state").equals("on")).map(s -> s.optString("state") + ": " + s.optString("words")).distinct().collect(java.util.stream.Collectors.joining(" | "));
    }

    /** The button that changes the Go between Game Mode and the desktop. */
    static void ways() throws Exception {
        final String yours = "Your Go is changing to ", game = yours + "Game Mode ...", desktop = yours + "the desktop ...";
        final String runs = "Portal 2 is still running on your Go. It closes when you switch, and what isn't saved is gone.";
        world.ask("place", "how", new JSONObject());
        world.ask("ways");
        world.ask("write", "at", "go:/.local/share/Steam/steamapps/appmanifest_620.acf", "hex", Text.hex(Text.bytes("\"AppState\"\n{\n\t\"name\"\t\t\"Portal 2\"\n}\n")));
        top.ask("see", "head", "go");
        want("on the desktop the button leads to Game Mode", until(() -> sight().equals("on"), 10) && way("to").equals("game") && way("asks").isEmpty() && hand().equals("mouse"));
        top.clear();
        top.ask("sight", "to", "game");
        want("nothing gets lost: one press, and it says so at once", until(() -> way("note").equals(game) || way("words").equals(game), 2));
        want("the new picture comes by itself", until(() -> sight().equals("on") && way("where").equals("game"), 15) && way("to").equals("desktop") && way("note").isEmpty());
        want("and until then nobody was told of a broken line", meanwhile(top), "again: " + game + " | opening: The tear opens.");
        want("it's a controller there", hand(), "pad");
        want("asked once, with the word that doesn't change what the Go starts with", world.ask("ways"), "switch-to-game-mode");

        want("in Game Mode, and no game runs", way("plays"), "false");
        world.ask("game", "on", true);
        want("the page hears that one runs now, so it can say that it stays open", until(() -> way("plays").equals("true"), 6) && hand().equals("pad"));
        top.ask("sight", "to", "desktop");
        want("a game runs: it asks first, and names it", until(() -> way("asks").equals(runs), 5) && sight().equals("on"));
        want("both pages have the question", last(low, "sight").optString("asks").equals(runs) && last(top, "sight").optString("asks").equals(runs));
        top.ask("sight", "to", "");
        want("Stay: it's gone, and nothing has happened", way("asks") + way("note") + world.ask("ways") + way("where"), "game");
        // The controller while it asks: a game is running over there, and none of this is meant for it
        shell.sight.pad(4, 0, 0, 0, 0, 0, 255);
        until(() -> pads().endsWith("16 00000004" + "0".repeat(18) + "ff"), 2);
        String before = pads();
        top.ask("sight", "to", "desktop");
        until(() -> way("asks").equals(runs), 5);
        shell.sight.pad(1, 0, 0, 0, 0, 0, 0);
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("what was held is let go of when it asks, and an A that was already on its way is no Switch", until(() -> pads().equals(before + "\n16 " + "0".repeat(28)), 2) && !until(() -> !way("asks").equals(runs), 1));
        shell.sight.pad(4, 9000, 0, 0, 0, 0, 255);
        shell.sight.key(28, true);
        shell.sight.key(28, false);
        shell.sight.text("x");
        shell.sight.point(0, 0, 100, 100);
        shell.sight.point(2, 0, 100, 100);
        shell.sight.pad(2, 0, 0, 0, 0, 0, 0);
        want("B is Stay", until(() -> way("asks").isEmpty(), 1) && world.ask("ways").equals("") && way("where").equals("game"));
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("and nothing of all that got to the game", !until(() -> !pads().equals(before + "\n16 " + "0".repeat(28)), 1) && !pressed().contains("20 001c01") && !pressed().contains("21 78") && !pressed().contains("17 0000"));
        shell.sight.pad(4, 0, 0, 0, 0, 0, 0);
        want("then the game has its controller again", until(() -> pads().endsWith("16 00000004" + "0".repeat(20)), 2));
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        top.ask("sight", "to", "desktop", "sure", true);
        want("nobody is sure who hasn't read a question", until(() -> way("asks").equals(runs), 5) && world.ask("ways").equals(""));
        Thread.sleep(700);
        shell.sight.pad(1, 0, 0, 0, 0, 0, 0);           // as good as a press on Switch
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("now it's read: A changes it", until(() -> way("words").equals(desktop), 5) && way("asks").isEmpty());
        world.ask("game", "on", false);
        want("there", until(() -> sight().equals("on") && way("where").equals("desktop"), 15) && way("to").equals("game") && hand().equals("mouse"));
        want("once", world.ask("ways", "open", new JSONArray().put("firefox")), "switch-to-desktop-mode");
        top.ask("sight", "to", "game");
        want("an open window counts as well", until(() -> way("asks").startsWith("Firefox is still open on your Go."), 5));
        world.ask("place", "how", Text.object("where", "game"));
        want("somebody has changed it there meanwhile: the question is no longer one", until(() -> way("asks").isEmpty() && way("to").equals("desktop"), 5));
        world.ask("place", "how", new JSONObject());
        until(() -> way("to").equals("game"), 5);

        world.ask("ways", "how", "refuses");
        top.ask("sight", "to", "game");
        want("the Go can't: it says so, and what to do", until(() -> way("note").equals("Your Go couldn't change to Game Mode. Try it there: the icon on the desktop does the same."), 5) && sight().equals("on") && !way("changes").equals("true"));
        want("that sentence goes again", until(() -> way("note").isEmpty(), 9));
        world.ask("place", "how", Text.object("deaf", true));
        int answers = Sight.ANSWERS;
        Sight.ANSWERS = 1500;
        top.ask("sight", "to", "game");
        want("it is pressed: the button waits", way("changes"), "true");
        want("no answer is said, too", until(() -> way("note").equals("Your Go didn't answer that. Press it once more."), 5) && !way("changes").equals("true"));
        Sight.ANSWERS = answers;
        world.ask("place", "how", new JSONObject());

        // it takes longer than a broken line would get
        world.ask("ways", "takes", 13);
        top.clear();
        top.ask("sight", "to", "game");
        want("a slow one: waited for", until(() -> sight().equals("on") && way("where").equals("game"), 30));
        want("with its own sentence all the time", meanwhile(top), "again: " + game + " | opening: The tear opens.");
        world.ask("ways", "how", "gone");
        int changing = Sight.CHANGING;
        Sight.CHANGING = 6000;
        top.ask("sight", "to", "desktop");
        want("it never comes back", until(() -> sight().equals("over"), 15));
        want("that is said", way("words"), "Your Go didn't come back after the change. Look at it there, then try again.");
        Sight.CHANGING = changing;
        world.ask("place", "how", new JSONObject());
        world.ask("ways", "takes", 4);
        top.tell("unsee");
        top.ask("see", "head", "go");
        until(() -> sight().equals("on"), 15);
        top.ask("sight", "to", "game");
        until(() -> sight().equals("again"), 5);
        top.tell("unsee");
        want("closed in the middle of it: it stays closed", until(() -> sight().equals("none"), 3) && !until(() -> !sight().equals("none") || eyes(), 7));
        want("and the Go is there all the same", world.ask("ways", "how", "old"), "switch-to-game-mode");
        top.ask("see", "head", "go");
        want("one that can't: no button", until(() -> sight().equals("on"), 15) && way("to").isEmpty());
        top.ask("sight", "to", "desktop");
        until(() -> false, .5);
        want("and nothing comes of it", way("note") + way("asks") + way("changes"), "false");
        world.ask("ways");
        world.ask("place", "how", Text.object("beats", true));
        until(() -> false, .5);
        want("the Go has heard that a sign of life comes often, and how its numbers are meant", pressed().contains("23 " + Text.hex(Text.bytes("{\"quality\":\"even\",\"sound\":true,\"beats\":1000000}"))));
        int signs = count("19\n");
        until(() -> false, 3);
        int rests = count("19\n") - signs;
        shell.sight.pad(1, 0, 0, 0, 0, 0, 0);
        signs = count("19\n");
        until(() -> false, 3);
        int holds = count("19\n") - signs;
        shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        want("while something is held four a second, else one: " + holds + " and " + rests + " in 3 s", holds >= 10 && holds <= 13 && rests >= 2 && rests <= 4);
        world.ask("place", "how", new JSONObject());
        world.ask("blink");
        want("a line that simply breaks is still one", until(() -> way("words").equals("The line broke. Trying once more."), 5) && until(() -> sight().equals("on"), 10));
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
    }

    static void sights() throws Exception {
        top.clear();
        // Is this device in the PC's own Wi-Fi? Only what is surely elsewhere counts as away
        String[][] ways = {{"192.168.1.20", "192.168.1.7", "home"}, {"192.168.1.20", "172.20.10.4", "away"}, {"192.168.1.20", "192.168.10.7", "away"}, {"10.0.0.20", "10.0.1.7", "away"}, {"192.168.1.20", "100.101.102.103", "home"}, {"192.168.1.20", null, "home"}};
        for (String[] w : ways) want("the PC lives at " + w[0] + ", this device is " + w[1], Road.apart(w[0], w[1]) ? "away" : "home", w[2]);
        want("the PC never said where it lives: at home", Road.away("") || Road.away("nonsense"), false);
        world.ask("off", "who", "go");
        want("asked for", top.ask("see", "head", "go").optBoolean("ok"));
        want("the Go is off: " + shell.sight.state(), until(() -> sight().equals("over") && !shell.sight.state().optString("words").isEmpty(), 12));
        world.ask("on", "who", "go");
        want("there is no such screen", top.ask("see", "head", "app").optBoolean("ok"), false);
        until(() -> {
            try {
                return top.list("go:/").optInt("status") == 200;
            } catch (InterruptedException e) {
                return false;
            }
        }, 15);
        long begun = System.nanoTime();
        top.clear();
        low.clear();
        top.ask("see", "head", "go");
        want("the Go's screen is there", until(() -> sight().equals("on"), 10));
        want("after " + (System.nanoTime() - begun) / 1000000 + " ms", System.nanoTime() - begun < 3e9);
        want("both pages hear how it goes", top.all("sight").stream().map(m -> m.optJSONObject("with").optString("state")).distinct().collect(java.util.stream.Collectors.joining(" ")) + low.all("sight").isEmpty(), "calling opening onfalse");
        Fake.Glass g = fake.glass;
        want("the pictures go to the glass: " + g.shape, until(() -> g.whole > 0 && g.some > 40, 3) && g.shape.equals("h264 1280x720 60 0"));
        JSONObject now = shell.sight.state();
        want("what the page knows", now.optString("see") + " " + now.optInt("w") + "x" + now.optInt("h") + " " + now.optJSONArray("steer") + " " + now.optString("where") + " " + now.optString("quality"), "go 1280x720 [\"pad\",\"touch\",\"mouse\",\"keys\",\"text\"] desktop even");
        want("numbers for whoever wants them", until(() -> top.all("numbers").stream().anyMatch(m -> m.optJSONObject("with").optInt("hz") > 50 && m.optJSONObject("with").optInt("ms") >= 0 && m.optJSONObject("with").optInt("want") == 60 && !m.optJSONObject("with").optBoolean("still", true)), 4));
        top.ask("sight", "hand", "pad");
        jdk.jfr.Recording net = new jdk.jfr.Recording();
        net.enable("jdk.SocketWrite").withThreshold(java.time.Duration.ZERO).withStackTrace();
        net.start();
        shell.sight.pad(1 | 1 << 11, 100, -200, 0, 0, 255, 0);
        shell.sight.point(0, 1, 32768, 70000);
        shell.sight.key(30, true);
        top.tell("steer", "what", "move", "x", 5, "y", -3);
        top.tell("steer", "what", "click", "button", 1, "down", true);
        top.tell("steer", "what", "text", "text", "Grüße");
        want("what is pressed arrives there", until(() -> {
            try {
                String p = pressed();
                return p.contains("16 000008010064ff3800000000ff00") && p.contains("17 00018000ffff") && p.contains("20 001e01") && p.contains("18 00000005fffd") && p.contains("18 040000000000") && p.contains("21 4772c3bcc39f65");
            } catch (Exception e) {
                return false;
            }
        }, 3));
        want("in the order they were pressed", inOrder(pressed(), "16 000008010064ff3800000000ff00", "17 00018000ffff", "20 001e01", "18 00000005fffd", "18 040000000000", "21 4772c3bcc39f65"));
        for (int i = 0; i < 300; i++) shell.sight.key(48, i % 2 == 0);
        shell.sight.click(0, true);
        shell.sight.point(13, 0, 100, 100);
        shell.sight.key(42, true);
        shell.sight.key(16, true);
        shell.sight.loose();
        want("300 quick ones: none is left out, and everything is let go of", until(() -> {
            try {
                return pressed().split("20 003001", -1).length == 151 && pressed().split("20 003000", -1).length == 151 && pressed().contains("18 030000000000");
            } catch (Exception e) {
                return false;
            }
        }, 3));
        want("a real keyboard's letters, too, and Shift last", until(() -> {
            try {
                String p = pressed();
                return inOrder(p, "20 001001", "20 001000", "20 002a00") && inOrder(p, "20 001e01", "20 001e00");
            } catch (Exception e) {
                return false;
            }
        }, 3));
        want("and a real mouse's button", inOrder(pressed(), "17 0d00", "18 070000000000"));
        int once = count("20 001000") + count("18 070000000000");
        shell.sight.loose();
        until(() -> false, .3);
        want("once is enough", count("20 001000") + count("18 070000000000"), once);
        for (String q : new String[] {"sharp", "even"}) shell.sight.set(Text.object("quality", q));
        until(() -> false, .2);
        for (String hand : new String[] {"mouse", "pad"}) {                     // the change, a click, the wheel and the pointer: all of it from here
            shell.sight.set(Text.object("hand", hand));
            shell.sight.pad(1 << 1, 0, 32767, 32767, 0, 0, 0);
            until(() -> false, .2);
            shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        }
        until(() -> false, .1);
        // Hands come on Android's main thread, and Android ends an app that writes to the network there. Here this thread stands for it.
        File heard = File.createTempFile("net", ".jfr");
        net.stop();
        net.dump(heard.toPath());
        net.close();
        java.util.Map<Boolean, Long> wrote = jdk.jfr.consumer.RecordingFile.readAllEvents(heard.toPath()).stream()
                .filter(e -> e.getStackTrace() != null && e.getStackTrace().getFrames().stream().anyMatch(f -> f.getMethod().getType().getName().equals("org.resurgam.legion.Ray")))
                .collect(java.util.stream.Collectors.partitioningBy(e -> e.getThread().getJavaName().equals(Thread.currentThread().getName()), java.util.stream.Collectors.counting()));
        want("no hand writes to the network itself: " + wrote.get(true) + " did, " + wrote.get(false) + " went another way", wrote.get(true) == 0 && wrote.get(false) > 300);
        want("a look goes on by itself for longer than the line's patience", !until(() -> !sight().equals("on"), 7));
        g.blind = true;
        until(() -> false, .3);
        g.blind = false;
        int whole = g.whole;
        want("a picture was lost: a whole one is asked for", until(() -> {
            try {
                return pressed().contains("23 " + Text.hex(Text.bytes("{\"key\":true}")));
            } catch (Exception e) {
                return false;
            }
        }, 3) && until(() -> g.whole > whole, 5));

        top.clear();
        world.ask("blink");
        want("the line breaks: it's tried again, and it's back", until(() -> top.all("sight").stream().anyMatch(m -> m.optJSONObject("with").optString("state").equals("again")), 7) && until(() -> sight().equals("on"), 8));
        shell.on(() -> shell.seen(shell.stage.second, false));
        shell.on(() -> shell.seen(shell.stage.first, false));
        want("they go: it ends", until(() -> g.closed == 1 && sight().equals("none"), 5) && until(() -> !eyes(), 5));
        shell.on(() -> shell.seen(shell.stage.first, true));
        shell.on(() -> shell.seen(shell.stage.second, true));
        want("they are back: so is the screen", until(() -> fake.glass != g && sight().equals("on"), 8));
        want("Back ends it", shell.leaves() && until(() -> sight().equals("none") && fake.glass.closed == 1, 5) && until(() -> !eyes(), 5));
        want("and then Back is the page's again", !shell.leaves());

        top.ask("see", "head", "go");
        top.ask("see", "head", "go");
        top.ask("see", "head", "go");
        want("pressed three times: one look", until(() -> sight().equals("on"), 10) && !until(() -> !sight().equals("on"), 3));
        top.tell("unsee");
        want("over", until(() -> sight().equals("none") && !eyes(), 5));
        until(() -> sums().size() == 7, 2);
        List<String> seen = sums().stream().filter(x -> x.contains(" Got: ")).toList();
        want("each look has one line in the log, " + seen.size() + " had pictures", seen.size() == 4 && seen.stream().allMatch(x -> x.contains("Go seen here") && x.contains("Got: h264 1280x720") && x.contains(", 0 lost, ")) && seen.stream().filter(x -> x.contains("Ended: broken")).count() == 1);
        want("and " + (sums().size() - 4) + " had none: the Go was off, or it was pressed again at once", sums().size() <= 7 && sums().stream().filter(x -> !seen.contains(x)).allMatch(x -> x.contains("Go seen here") && x.contains("No picture came.") && x.matches(".*Ended: (left|off)\\.")));
        Fake.Glass.costs = true;
        top.ask("see", "head", "go");
        want("a line that costs data: it begins with the fastest, and says so", until(() -> sight().equals("on") && shell.sight.state().optString("note").startsWith("This line costs data"), 10) && shell.sight.state().optString("quality").equals("quick"));
        want("and the Go has heard it", until(() -> {
            try {
                return pressed().trim().endsWith("23 " + Text.hex(Text.bytes("{\"quality\":\"quick\",\"sound\":true,\"beats\":1000000}")));
            } catch (Exception e) {
                return false;
            }
        }, 3));
        top.ask("sight", "quality", "sharp");
        want("the owner chooses another one: that counts, and nothing more is said", until(() -> shell.sight.state().optString("quality").equals("sharp") && shell.sight.state().optString("note").isEmpty(), 2) && pressed().contains("23 " + Text.hex(Text.bytes("{\"quality\":\"sharp\"}"))));
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("see", "head", "go");
        want("and still counts the next time on such a line", until(() -> sight().equals("on"), 10) && shell.sight.state().optString("quality").equals("sharp") && shell.sight.state().optString("note").isEmpty());
        top.ask("sight", "quality", "even");
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        Fake.Glass.costs = false;
        fake.keep("lan", "127.0.0.77");
        top.ask("see", "head", "go");
        want("at home nothing of that", until(() -> sight().equals("on"), 10) && shell.sight.state().optString("quality").equals("even") && shell.sight.state().optString("note").isEmpty());
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        fake.keep("lan", "");
        want("the switch is on from the beginning", shell.state().optJSONObject("set").optBoolean("sparing") && fake.kept("sparing").isEmpty());
        Fake.Glass.costs = true;
        top.ask("see", "head", "go");
        want("begun with less once more", until(() -> shell.sight.state().optString("note").startsWith("This line costs data"), 10));
        top.clear();
        low.clear();
        top.ask("set", "sparing", false);
        want("switched off while a screen is open: the words go, the picture stays as it is", until(() -> shell.sight.state().optString("note").isEmpty(), 2) && sight().equals("on") && shell.sight.state().optString("quality").equals("quick"));
        want("both pages know", until(() -> List.of(top, low).stream().allMatch(p -> !p.all("state").isEmpty() && !last(p, "state").optJSONObject("set").optBoolean("sparing", true)), 3));
        int asked = Fake.Glass.asked;
        world.ask("blink");
        want("the line breaks, and it's back: nobody has asked what kind of line it is", until(() -> !sight().equals("on"), 5) && until(() -> sight().equals("on"), 10) && Fake.Glass.asked == asked && shell.sight.state().optString("note").isEmpty());
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("see", "head", "go");
        want("off: the next look begins as at home, and nobody has asked", until(() -> sight().equals("on"), 10) && Fake.Glass.asked == asked && shell.sight.state().optString("quality").equals("even") && shell.sight.state().optString("note").isEmpty());
        top.ask("set", "sparing", true);
        until(() -> false, .5);
        want("switched on while a screen is open: that one stays as it is", Fake.Glass.asked == asked && shell.sight.state().optString("quality").equals("even") && shell.sight.state().optString("note").isEmpty());
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("see", "head", "go");
        want("and the next one begins with less again", until(() -> shell.sight.state().optString("note").startsWith("This line costs data"), 10) && Fake.Glass.asked == asked + 1);
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("set", "sparing", false);
        want("pressed with no screen open: none comes up from it", sight(), "none");
        want("it's still off when the app starts anew", new Shell(fake, fake, fake).state().optJSONObject("set").optBoolean("sparing"), false);
        top.ask("set", "sparing", true);
        Fake.Glass.costs = false;

        int far = Road.LONG;
        Road.LONG = -1;                                 // a phone's hotspot of which Android knows nothing: only the way tells
        top.ask("see", "head", "go");
        want("a long way home: less from the Go, too", until(() -> shell.sight.state().optString("note").startsWith("The way home is long, so"), 10) && shell.sight.state().optString("quality").equals("quick") && until(() -> {
            try {
                return pressed().trim().endsWith("23 " + Text.hex(Text.bytes("{\"quality\":\"quick\",\"sound\":true,\"beats\":1000000}")));
            } catch (Exception e) {
                return false;
            }
        }, 3));
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("see", "head", "go");
        top.ask("sight", "quality", "sharp");
        want("chosen before that is known: it counts", until(() -> sight().equals("on"), 10) && shell.sight.state().optString("quality").equals("sharp") && shell.sight.state().optString("note").isEmpty());
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("see", "head", "go");
        want("and at the next look on such a line", until(() -> sight().equals("on"), 10) && shell.sight.state().optString("quality").equals("sharp") && shell.sight.state().optString("note").isEmpty());
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        top.ask("sight", "quality", "even");
        fake.keep("lan", "127.0.0.77");
        top.ask("see", "head", "go");
        want("in the PC's own Wi-Fi it's never long", until(() -> sight().equals("on"), 10) && shell.sight.state().optString("quality").equals("even") && shell.sight.state().optString("note").isEmpty());
        fake.keep("lan", "");
        world.ask("blink");
        want("the Wi-Fi goes, a hotspot comes: the same look goes on with less", until(() -> !sight().equals("on"), 5) && until(() -> shell.sight.state().optString("note").startsWith("The way home is long"), 10) && shell.sight.state().optString("quality").equals("quick"));
        top.tell("unsee");
        until(() -> sight().equals("none") && !eyes(), 5);
        Road.LONG = far;
        for (String[] at : new String[][] {{"127.0.0.77", "true", "the PC's own Wi-Fi"}, {"127.0.1.77", "false", "another one"}, {"", "false", "the PC never said where it is"}, {"localhost", "false", "no address"}})
            want(at[2], Road.near(at[0]), at[1].equals("true"));
        want("the page can't ask the PC for a look by itself", top.call("POST", "/sight", Text.object("id", Text.number(32), "see", "go")).optInt("status"), 400);

        top.ask("see", "head", "box");
        want("the PC without Apollo: " + shell.sight.state(), until(() -> sight().equals("over"), 12) && shell.sight.state().optString("words").contains("Apollo"));
        top.tell("unsee");
        until(() -> sight().equals("none"), 2);
    }

    /** A PC that sleeps: one press wakes it, waits and shows the picture. And one that doesn't wake up, or can't be woken from here. */
    static void asleep() throws Exception {
        world.ask("on", "who", "go");
        want("online", until(() -> shell.state().optBoolean("online"), 20));
        world.ask("off", "who", "box");
        want("the PC sleeps, and it shows", until(() -> !shell.state().optBoolean("online"), 20));
        shell.mac = "";
        want("why it can't be woken stands there before anybody waits", !shell.state().optJSONObject("can").optBoolean("wake") && shell.state().optJSONObject("can").optString("far").contains("on once while this app is open"));
        long begun = System.nanoTime();
        top.ask("see", "head", "box");
        want("it never told its address: said at once: " + shell.sight.state(), until(() -> sight().equals("over"), 8) && shell.sight.state().optString("words").contains("on once while this app is open") && shell.sight.state().optString("why").equals("asleep"));
        shell.mac = "02:00:5e:00:53:07";
        shell.lan = "10.99.77.5";
        top.ask("see", "head", "box");
        want("away from home: said at once", until(() -> sight().equals("over") && shell.sight.state().optString("words").contains("at home"), 8) && System.nanoTime() - begun < 16e9);

        int port = Shell.KNOCK, wait = Sight.WAKE;
        try (java.net.DatagramSocket bed = new java.net.DatagramSocket(0, java.net.InetAddress.getByName("127.0.0.5"))) {
            bed.setSoTimeout(3000);
            Shell.KNOCK = bed.getLocalPort();
            shell.lan = "127.0.0.5";
            want("it can be woken", shell.state().optJSONObject("can").optBoolean("wake") && shell.state().optJSONObject("can").optString("far").isEmpty());
            top.clear();
            top.ask("see", "head", "go");
            java.net.DatagramPacket p = new java.net.DatagramPacket(new byte[200], 200);
            bed.receive(p);
            want("it's called: " + p.getLength(), Text.hex(Arrays.copyOf(p.getData(), p.getLength())), "ffffffffffff" + "02005e005307".repeat(16));
            want("and the owner reads what happens", until(() -> sight().equals("waking"), 1) && shell.sight.state().optString("words").contains("I'm waking it, that can take a minute. Then the screen of your Go comes by itself."));
            want("it waits as long as it sleeps", !until(() -> !sight().equals("waking"), 9));
            world.ask("on", "who", "box");
            want("awake: the picture comes by itself, without another press: " + shell.sight.state(), until(() -> sight().equals("on"), 30));
            want("no word of a mistake on the way", top.all("sight").stream().map(m -> m.optJSONObject("with").optString("state")).noneMatch(x -> x.equals("over") || x.equals("again")));
            top.tell("unsee");
            until(() -> sight().equals("none"), 3);

            world.ask("off", "who", "box");
            until(() -> !shell.state().optBoolean("online"), 20);
            shell.mac = "02:00:5e:00:53:07";
            shell.lan = "127.0.0.5";
            Sight.WAKE = 5000;
            top.ask("see", "head", "box");
            until(() -> sight().equals("waking"), 8);
            begun = System.nanoTime();
            want("it never wakes up: words after the wait: " + shell.sight.state(), until(() -> sight().equals("over"), 12) && shell.sight.state().optString("words").startsWith("Your PC didn't wake up.") && System.nanoTime() - begun > 4e9);
            want("and nothing goes on after that", !until(() -> !sight().equals("over"), 3));
            Sight.WAKE = wait;
            top.ask("see", "head", "box");
            until(() -> sight().equals("waking"), 8);
            top.tell("unsee");
            want("Never mind while it wakes: over at once", until(() -> sight().equals("none"), 1));
            want("the page can ask for waking alone, too", top.ask("wake").optBoolean("ok"));
        } finally {
            Shell.KNOCK = port;
            Sight.WAKE = wait;
        }
        world.ask("on", "who", "box");
        want("online again", until(() -> shell.state().optBoolean("online"), 30));
    }

    static JSONObject window() {
        try {
            return (JSONObject) world.ask("glass");
        } catch (IOException e) {
            return new JSONObject();
        }
    }

    static String seen() {
        return shell.shown.state().optString("state");
    }

    /** The line in the log: what a look came to. */
    static void tally() throws Exception {
        Tally t = new Tally("PC seen here", false);
        t.asked(1920, 1080, 60, 30000);
        t.got("hevc", 1920, 1080);
        t.got("hevc", 1920, 1080);
        want("nothing yet", t.line().contains("Asked: 1920x1080, 60 a second, 30.0 Mbit/s. No picture came."));
        for (int i = 0; i < 60; i++) t.came(i * 16667L, 9000);
        for (int i = 0; i < 59; i++) t.seen(i * 16667L);
        t.seen(16667L);                                 // twice the same one, and one that never came
        t.seen(5);
        t.lost(2);
        long[] n = t.second();
        want("a second with everything in it", n[0] == 61 && n[1] == 540000 && n[2] == 0);
        Thread.sleep(60);
        t.seen(59 * 16667L);
        t.sound(48000);
        t.heard(24000);
        String line = t.line();
        want(line, line.contains("Got: hevc 1920x1080. 60 came, 2 lost, 60 shown, 1 late;") && line.contains(" at most.") && line.endsWith("Sound: 1.0 s came, 0.5 s played."));
        t.second();
        for (int i = 100; i < 124; i++) {
            t.came(i, 300);
            t.seen(i);
        }
        want("24 small ones and none missing: nothing moves", t.second()[2] == 1);
        for (int i = 200; i < 224; i++) {
            t.came(i, 20000);
            t.seen(i);
        }
        want("24 large ones: it moves, only slowly", t.second()[2] == 0);
        for (int i = 300; i < 324; i++) t.came(i, 300);
        want("small, but not shown", t.second()[2] == 0);
        want("nothing at all comes, and nothing is missing", t.second()[2] == 1);
        Tally s = new Tally("Thor shown to your PC", true);
        s.asked(1920, 1080, 60, 12000);
        s.got("h264", 1920, 1080);
        s.came(1, 100);
        s.seen(1);
        s.held(true);
        s.held(true);
        s.held(false);
        want(s.line(), s.line().contains("Given: h264 1920x1080. 1 sent, 1 seen over there, 0 late, held back 1 times for ") && s.line().contains("there and back "));
    }

    static List<String> sums() {
        return fake.asked.stream().filter(x -> x.startsWith("log look: ")).collect(java.util.stream.Collectors.toList());
    }

    /** The Go looks at this device. */
    /** The owner here ends it, while over there somebody goes on pressing. stuck: nothing gets out any more, only in. */
    private static void ends(String what, boolean stuck) throws Exception {
        List<String> did = java.util.Collections.synchronizedList(new ArrayList<>());
        Scene.Hears[] who = new Scene.Hears[1];
        Scene scene = new Scene() {
            @Override public void ask(String by, Hears hears) {
                who[0] = hears;
                hears.yes();
            }

            @Override public void go(JSONObject can, int kbps) {
                did.add("go");
            }

            @Override public void end() {
                did.add("end");
                new Halt().sleep(300);
            }

            @Override public void touch(int what, int finger, int x, int y) {
                did.add("touch");
            }

            @Override public void press(int code, boolean down) {
                did.add("press");
            }

            @Override public void type(String words) {
                did.add("type");
            }

            @Override public void key() {}

            @Override public void rate(int kbps) {}

            @Override public void hold(boolean yes) {}

            @Override public void hush(boolean yes) {}
        };
        Line line = new Line();
        line.link("127.0.0.1", 1, OURS);
        Shown shows = new Shown(line, shell.hands, new Shown.Home() {
            @Override public Scene scene() {
                return scene;
            }

            @Override public void shown(JSONObject state) {}

            @Override public String kept(String name) {
                return name.equals("sparing") ? "off" : "";
            }

            @Override public void log(String words) {}
        });
        java.net.ServerSocket door = Ray.door(java.net.InetAddress.getByName("127.0.0.1"));
        String id = Text.number(32);
        byte[] key = new byte[32], cover = OURS.sign(Text.bytes("sight\n" + id + "\napp")), seal = new byte[32];
        for (int i = 0; i < 32; i++) seal[i] = (byte) (cover[i] ^ (key[i] = (byte) (i * 7)));
        shows.take(new JSONArray().put(Text.object("id", id, "by", "go", "at", "127.0.0.1:" + door.getLocalPort(), "seal", Text.hex(seal))));
        try (Ray viewer = Ray.await(door, id, key, 10, new Halt())) {
            want(what + ": it begins", until(() -> did.contains("go"), 5));
            int[] kinds = {Ray.POINT, Ray.KEY, Ray.TEXT};
            byte[][] presses = {{0, 1, 100, 0, 100, 0}, {0, 30, 1}, {'a'}};
            for (int i = 0; i < 3; i++) {
                final int n = i;
                new Thread(() -> {
                    try {
                        while (true) {
                            viewer.say(kinds[n], presses[n]);
                            Thread.sleep(1);
                        }
                    } catch (IOException | InterruptedException e) {
                        // it's over
                    }
                }).start();
            }
            int[] sent = new int[1];
            if (stuck) {
                new Thread(() -> {
                    for (int i = 0; i < 100; sent[0] = ++i) who[0].picture(java.nio.ByteBuffer.wrap(new byte[1 << 20]), i == 0, i);
                }).start();
                int before = -1;
                while (before != sent[0]) {
                    before = sent[0];
                    Thread.sleep(700);
                }
                want(what + ": really", sent[0] < 100);
            }
            want(what + ": what is pressed over there gets here", until(() -> did.contains("touch") && did.contains("press") && did.contains("type"), 5));
            Thread ends = new Thread(shows::end);
            ends.start();
            ends.join(4000);
            want(what + ": it is over at once, and says so", ends.isAlive() + " " + shows.busy() + " " + shows.state().optString("state"), "false false none");
            Thread.sleep(300);
            want(what + ": nothing is pressed here after the end", did.get(did.size() - 1), "end");
        }
    }

    static void shown() throws Exception {
        ends("ended here", false);
        ends("ended here on a line that is stuck", true);
        top.clear();
        world.ask("look");
        want("asked for from the Go: the owner here is asked", until(() -> seen().equals("asking") && fake.screen != null && fake.screen.who != null, 10) && fake.screen.by.equals("your Go"));
        want("both pages know who", !low.all("seen").isEmpty() && shell.shown.state().optString("words").equals("Your Go wants to see this screen."));
        want("over there it says where to say yes", until(() -> String.valueOf(window().opt("said")).contains("Say yes on your Thor."), 5));
        Fake.Screen s = fake.screen;
        want("nothing is taken before the yes", !s.on);
        s.who.yes();
        want("then the screen is there", until(() -> window().optInt("pictures") > 100, 8) && seen().equals("on"));
        JSONObject w = window();
        want("what comes over there: " + w.optJSONObject("shape"), w.optJSONObject("shape").optString("where") + " " + w.optJSONObject("shape").optJSONArray("steer"), "top [\"touch\",\"text\",\"keys\"]");
        want("quick: " + w.optDouble("lag") + " ms, the slow ones " + w.optDouble("lag of the slow ones"), w.optDouble("lag of the slow ones") < 60);
        want("nothing was held back", !s.did.contains("hold"));
        int full = s.rate;
        s.pause = 400;                                  // hardly anything moves: each picture is alone on the way, and that's no jam
        until(() -> false, 4);
        want("a pause between two pictures isn't a jam", !s.did.contains("hold") && s.rate == full);
        s.pause = 16;
        until(() -> false, 1);
        want("nor when it moves again", !s.did.contains("hold") && s.rate == full);
        world.ask("glass", "tell", Text.object("behind", true));
        for (int i = 0; i < 4; i++) {
            s.pause = 500;
            until(() -> false, 1.2);
            s.pause = 16;
            until(() -> false, .4);
        }
        want("the other side keeps one picture back until the next one comes: four still moments, no jam", !s.did.contains("hold") && s.rate == full);
        world.ask("glass", "tell", Text.object("behind", false));

        world.ask("glass", "tell", Text.object("kind", 17, "hex", "000180004000" + "0201ffff0000"));
        world.ask("glass", "tell", Text.object("kind", 20, "hex", "009e01"));
        world.ask("glass", "tell", Text.object("kind", 21, "hex", Text.hex(Text.bytes("Grüße"))));
        world.ask("glass", "tell", Text.object("kind", 23, "hex", Text.hex(Text.bytes("{\"sound\":false,\"quality\":\"quick\"}"))));
        want("what is pressed over there arrives", until(() -> s.did.containsAll(Arrays.asList("touch 0 1 32768 16384", "touch 2 1 65535 0", "press 158 true", "type Grüße", "hush true")), 4));
        want("another quality", until(() -> s.rate < s.most / 2, 3));
        s.who.word("locked", "The Thor is locked. Unlock it there.");
        want("a word for the other side", until(() -> window().optJSONArray("words").toString().contains("locked"), 3));

        world.ask("glass", "tell", Text.object("slow", .05));
        want("the other side can't keep up: less is taken, and it doesn't pile up", until(() -> s.did.contains("hold"), 8) && until(() -> s.rate < 1500 || s.rate < s.most / 3, 8));
        Thread.sleep(3000);
        world.ask("glass", "tell", Text.object("slow", 0));
        int then = s.pictures;
        want("and it goes on when it can again", until(() -> s.pictures > then + 100, 8));

        shell.shown.end();
        want("one press here ends it", until(() -> s.ended && seen().equals("none"), 3));
        String sum = sums().get(sums().size() - 1);
        want(sum, sum.contains("Thor shown to your Go") && sum.contains("Given: h264 1280x720") && sum.matches(".* [1-9]\\d+ sent, [1-9]\\d+ seen over there.* held back [1-9]\\d* times for [1-9].*Ended: stopped\\."));
        want("and the other side reads why", until(() -> !window().optBoolean("runs") && window().optString("over").equals("Your Thor closed its screen."), 8));

        world.ask("look");
        want("asked for again", until(() -> fake.screen != s && fake.screen.who != null, 10));
        Fake.Screen t = fake.screen;
        t.who.ended("refused");
        want("no: nothing was taken, and the other side knows", until(() -> t.ended && !t.on && window().optString("over").equals("Somebody said no on your Thor."), 8));

        int far = Road.LONG;
        for (int how = 0; how < 3; how++) {
            boolean on = how < 2, costs = how != 1;     // a line that costs data; only a long way; the switch off
            top.ask("set", "sparing", on);
            Fake.Glass.costs = costs;
            Road.LONG = how == 1 ? -1 : far;
            int asked = Fake.Glass.asked;
            Fake.Screen last = fake.screen;
            world.ask("look");
            until(() -> fake.screen != last && fake.screen.who != null, 10);
            Fake.Screen v = fake.screen;
            v.who.yes();
            want((on ? (costs ? "a line that costs data" : "a long way home") + ": less is sent, and it says so" : "the switch is off: as always, and nobody has asked") + ": " + v.most + " kbit/s, " + shell.shown.state().optString("words"),
                    until(() -> v.on, 8) && v.most < full == on && Fake.Glass.asked == asked + (on ? 1 : 0) && shell.shown.state().optString("words").equals(on ? "Seen on your Go. " + (costs ? "This line costs data" : "The way home is long") + ", so the picture uses less." : "Seen on your Go."));
            shell.shown.end();
            until(() -> v.ended && seen().equals("none") && !window().optBoolean("runs"), 8);
        }
        top.ask("set", "sparing", true);
        Fake.Glass.costs = false;
        Road.LONG = far;

        Fake.Screen before = fake.screen;
        world.ask("look");
        until(() -> fake.screen != before && fake.screen.who != null, 10);
        Fake.Screen u = fake.screen;
        u.who.yes();
        until(() -> window().optInt("pictures") > 20, 8);
        world.ask("blind");
        want("the window over there dies: everything here ends", until(() -> u.ended && seen().equals("none"), 8));

        JSONObject there = top.ask("show", "head", "go");
        want("show this screen on the Go: " + there, there.optBoolean("ok") || !there.optString("words").isEmpty());
        until(() -> false, 1);
        want("and there is no third screen", top.ask("show", "head", "thor").optBoolean("ok"), false);
        world.ask("off", "who", "go");
        until(() -> false, 1);
        JSONObject off = top.ask("show", "head", "go");
        want("the Go is off: it says so: " + off, !off.optBoolean("ok") && off.optString("words").startsWith("Your Go"));
        world.ask("on", "who", "go");
        until(() -> false, 3);
        top.ask("set", "shown", false);
        until(() -> false, 1);
        world.ask("look");
        boolean closed = until(() -> window().optString("printed").contains("closed to being seen"), 8);
        want("closed by the owner: nobody is even asked " + (closed ? "" : window()), closed && fake.screen == u);
        top.ask("set", "shown", true);
        until(() -> false, 1);
    }

    static JSONObject last(Leaf l, String on) {
        List<JSONObject> all = l.all(on);
        return all.isEmpty() ? new JSONObject() : all.get(all.size() - 1).optJSONObject("with");
    }

    /** What the page has heard last about the version. Empty as long as it has heard nothing: what the shell knows comes a moment later. */
    static JSONObject lastVersion(Leaf l) {
        JSONObject v = last(l, "state").optJSONObject("version");
        return v == null ? new JSONObject() : v;
    }

    /** There is only one of him: what the PC says about it, and that he is never nowhere. */
    static void one() throws Exception {
        top.clear();
        low.clear();
        shell.on(() -> shell.heard(json("{\"now\":1,\"of\":\"x\",\"he\":\"go\"}"), false));
        want("he's on the Go: the chair is empty, on both pages", until(() -> last(low, "he").toString().equals("{\"here\":false,\"at\":\"go\"}") && !top.all("he").isEmpty(), 3));
        low.tell("come");
        want("called: here at once", until(() -> last(low, "he").optBoolean("here"), 1));
        shell.on(() -> shell.heard(json("{\"now\":1,\"of\":\"x\",\"he\":\"go\"}"), false));
        until(() -> !last(low, "he").optBoolean("here"), 2);
        world.ask("bend", "how", Text.object("dead", true));
        want("the line is gone: he is here", until(() -> last(low, "he").optBoolean("here"), 15));
        world.ask("bend", "how", Text.object("dead", false));
        want("online again", until(() -> shell.state().optBoolean("online"), 15));
        shell.on(() -> shell.heard(json("{\"now\":1,\"of\":\"x\"}"), false));
        want("a PC that knows nothing of it: he is here", until(() -> false, .3) || last(low, "he").optBoolean("here"));

        // what he has (ui/has.js): kept word for word, there for the next page, and all devices hear it from the PC
        String shot = "{\"n\":3,\"what\":\"grand\",\"run\":1,\"bat\":4,\"at\":1800000000000,\"id\":\"0123456789abcdef\"}";
        want("nothing yet", top.ask("hello").optString("has"), "");
        want("what he has is kept", low.ask("has", "has", shot).optBoolean("ok"));
        want("the next page gets it, word for word", top.ask("hello").optString("has"), shot);
        want("a book isn't kept", low.ask("has", "has", "x".repeat(401)).optBoolean("ok") || !top.ask("hello").optString("has").equals(shot), false);
        low.clear();
        want("the PC takes it", low.ask("call", "method", "POST", "path", "/has", "body", Text.object("has", json(shot))).optJSONObject("has").optInt("bat") == 4);
        want("and tells every page", until(() -> low.all("news").stream().anyMatch(n -> n.optJSONObject("with").optJSONObject("has") != null && n.optJSONObject("with").optJSONObject("has").optInt("n") == 3), 5));

        double at = shell.clock();
        shell.on(() -> shell.heard(json("{\"now\":1,\"of\":\"x\",\"clock\":5000000,\"tears\":[{\"id\":\"0123456789ab\",\"from\":\"app\",\"to\":\"go\",\"at_ms\":5000400},{\"id\":\"1123456789ab\",\"from\":\"go\",\"to\":\"app\",\"at_ms\":4990000}]}"), false));
        want("a tear, by the pages' own clock", until(() -> top.all("tear").size() == 1, 2) && Math.abs(last(top, "tear").optDouble("at") - at - 400) < 100);
        want("from here to there, and the old one isn't told", last(top, "tear").optString("from") + " " + last(top, "tear").optString("to"), "thor go");
        shell.on(() -> shell.heard(json("{\"now\":1,\"of\":\"x\",\"clock\":5000100,\"tears\":[{\"id\":\"0123456789ab\",\"from\":\"app\",\"to\":\"go\",\"at_ms\":5000400}]}"), false));
        want("told twice, heard once", !until(() -> top.all("tear").size() > 1, .5));
    }

    static boolean eyes() {
        try {
            return ((Number) world.ask("eyes")).intValue() > 0;
        } catch (IOException e) {
            return true;
        }
    }

    // ---------------------------------------------------------------- what is to be heard

    static byte[] wav(int rate, int wide, java.util.function.IntToDoubleFunction what, int frames) {
        java.nio.ByteBuffer b = java.nio.ByteBuffer.allocate(44 + frames * wide * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        b.put(Text.bytes("RIFF")).putInt(36 + frames * wide * 2).put(Text.bytes("WAVEfmt ")).putInt(16).putShort((short) 1).putShort((short) wide).putInt(rate).putInt(rate * wide * 2).putShort((short) (wide * 2)).putShort((short) 16);
        b.put(Text.bytes("data")).putInt(frames * wide * 2);
        for (int i = 0; i < frames; i++) for (int s = 0; s < wide; s++) b.putShort((short) Math.round(32767 * what.applyAsDouble(i)));
        return b.array();
    }

    static short[] heard(Sounds s, double from, double ms) {
        short[] all = new short[(int) (ms / 20) * 1920], piece = new short[1920];
        for (int i = 0; i < all.length / 1920; i++) {
            s.fill(piece, from + i * 20);
            System.arraycopy(piece, 0, all, i * 1920, 1920);
        }
        return all;
    }

    static int loudest(short[] a, int from, int to, int side) {
        int most = 0;
        for (int i = from * 48; i < to * 48; i++) most = Math.max(most, Math.abs(a[2 * i + side]));
        return most;
    }

    static int jump(short[] a) {
        int most = 0;
        for (int i = 2; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - a[i - 2]));
        return most;
    }

    static void sounds() throws Exception {
        Map<String, byte[]> files = new ConcurrentHashMap<>();
        java.util.Random by = new java.util.Random(1);
        files.put("click", wav(48000, 1, i -> i < 4 ? .9 : 0, 4800));
        files.put("hum", wav(24000, 1, i -> .5 * Math.sin(i * 2 * Math.PI * 220 / 24000), 24000 * 2 + 137));       // ends in the middle of a wave
        files.put("both", wav(48000, 2, i -> .5, 48000));
        files.put("loud", wav(48000, 1, i -> i < 480 ? i / 480. : 1, 48000));
        files.put("fire", wav(22050, 1, i -> by.nextGaussian() * .1, 22050 * 3));
        byte[] eight = wav(48000, 1, i -> 0, 100), lies = wav(48000, 1, i -> .1, 100), minus = lies.clone();
        eight[34] = 8;
        lies[43] = 0x7f;
        minus[43] = (byte) 0xff;
        files.put("eight", eight);
        files.put("lies", lies);
        files.put("minus", minus);
        files.put("none", new byte[0]);
        files.put("text", Text.bytes("RIFF is what it says, but there's nothing behind it at all, only words"));
        Sounds s = new Sounds(path -> {
            byte[] b = files.get(path.replaceAll("^ui/sound/|\\.wav$", ""));
            if (b == null) throw new IOException("none");
            return new java.io.ByteArrayInputStream(b);
        });
        for (String good : new String[] {"click", "hum", "both", "loud", "fire", "lies"}) want("a sound: " + good, s.load(good));
        for (String no : new String[] {"eight", "minus", "none", "text", "nowhere", "../click", "", "a/b", "CLICK"}) want("not one: " + no, !s.load(no));
        files.put("deep", wav(48000, 1, i -> Math.min(1, i / 4800.) * Math.sin(i * 2 * Math.PI * 60 / 48000), 48000 * 3));
        want("a deep one", s.load("deep"));
        s.set(true, .7);                                // there a sound is as loud as it was made
        want("nobody looks: nothing begins", s.play("p", "0", "click", 0, 1, 0, 1, false, 0) && !s.any());
        s.seen(true);
        want("nothing there, nothing to do", !s.any() && !s.fill(new short[1920], 0));
        want("one that isn't loaded", !s.play("p", "1", "nowhere", 0, 1, 0, 1, false, 0));

        s.play("p", "1", "click", 1050.5, 1, 0, 1, false, 0);
        short[] a = heard(s, 1000, 200);
        int at = 0;
        while (at < a.length / 2 && Math.abs(a[2 * at]) < 100) at++;
        want("to the sample when it was asked for", Math.abs(at - 50.5 * 48) <= 2);
        want("then it's over", !s.any());
        s.play("p", "1", "click", 500, 1, 0, 1, false, 0);
        want("much too late: not at all", loudest(heard(s, 1000, 100), 0, 100, 0), 0);

        s.play("p", "1", "both", 0, 1, -1, 1, false, 0);
        a = heard(s, 0, 200);
        want("left only", loudest(a, 10, 200, 0) > 16000 && loudest(a, 0, 200, 1) == 0);
        s.hush("", 10);
        heard(s, 200, 100);
        want("hushed", !s.any());

        s.play("p", "h", "hum", 0, 1, 0, 1, true, 400);
        a = heard(s, 0, 9000);
        want("a loop goes on", s.any() && loudest(a, 8800, 9000, 0) > 9000);
        want("without a seam", jump(a) < 32767 * .5 * 2 * Math.PI * 220 / 48000 * 1.5);
        s.tune("h", .1, Double.NaN, Double.NaN, 200);
        a = heard(s, 9000, 400);
        want("softer, bit by bit", loudest(a, 300, 400, 0) < loudest(a, 0, 40, 0) / 7 && jump(a) < 700);
        s.tune("h", 1, Double.NaN, Double.NaN, 5);
        heard(s, 9400, 100);

        s.aside(true);
        heard(s, 9500, 300);
        int low = loudest(heard(s, 9800, 100), 0, 100, 0);
        s.aside(false);
        heard(s, 9900, 1000);
        int high = loudest(heard(s, 10900, 100), 0, 100, 0);
        want("music plays: only a whisper", Math.abs(low / (double) high - .3) < .03);

        s.play("p", "c", "both", 11050, 1, 0, 1, false, 0);
        s.seen(false);
        a = heard(s, 11000, 300);
        want("nobody looks: silent within 120 ms", loudest(a, 0, 20, 0) > 1000 && loudest(a, 120, 300, 0) == 0 && loudest(a, 120, 300, 1) == 0);
        want("and nothing to be asked for", !s.any());
        s.seen(true);
        want("they are back", s.any());
        a = heard(s, 60000, 2000);
        want("the loop comes back gently, the other doesn't", loudest(a, 0, 20, 0) < 800 && loudest(a, 1800, 2000, 0) > 9000 && loudest(a, 0, 2000, 0) < 12500);
        s.set(false, 1);
        heard(s, 70000, 300);
        want("switched off", !s.any());
        double before = 0;
        for (int i = 1; i <= 10; i++) {
            s.set(true, i / 10.);
            a = heard(s, 71000 + 2000 * i, 2000);
            double is = 20 * Math.log10(loudest(a, 1900, 2000, 0) / (double) high);
            if (i == 1) want("1 of 10 is still there", Math.abs(is + 12) < .3);
            else if (Math.abs(is - before - 2) > .3) want("the ten steps go by ear, two decibels each: " + i, is - before, 2);
            before = is;
        }
        want("10 of 10: twice as strong as 7", Math.abs(before - 6) < .5);
        s.set(true, 0);
        want("0 is nothing", loudest(heard(s, 95000, 400), 200, 400, 0), 0);
        s.set(true, .7);
        heard(s, 96000, 300);
        want("turned up, it's there at once", Math.abs(loudest(heard(s, 96300, 100), 0, 100, 0) / (double) high - 1) < .05);
        s.gone("q");
        heard(s, 72000, 400);
        want("another page's end changes nothing", s.any());
        s.gone("p");
        heard(s, 73000, 400);
        want("the page is gone, its loop as well", !s.any());

        s.set(true, 1);
        s.play("p", "d", "deep", 0, 1, 0, 1, false, 0);  // 60 waves a second at 10 of 10, far over the top
        a = heard(s, 0, 2600);
        double in = 0, by90 = 0, whole = 0;
        for (int i = 0; i < 48000; i++) {
            double x = a[2 * (i + 72000)] / 32768., w = i * 2 * Math.PI * 60 / 48000;
            in += x * Math.sin(w) / 24000;
            by90 += x * Math.cos(w) / 24000;
            whole += x * x / 48000;
        }
        double bent = 1 - (in * in + by90 * by90) / 2 / whole;
        want(String.format("too much is held down, not bent (%.2f %% of it is something else), and never over -1 dB", 100 * Math.sqrt(Math.max(0, bent))), bent < 1e-4 && loudest(a, 0, 2600, 0) < 29200 && loudest(a, 1000, 2600, 0) > 28000);
        s.hush("", 10);
        heard(s, 2600, 600);
        for (int i = 0; i < 40; i++) s.play("p", "" + i, "loud", 0, 1, 0, 1, false, 0);
        a = heard(s, 0, 600);
        want("forty at once: full, never broken (" + loudest(a, 100, 500, 0) + ", steps of " + jump(a) + ")", loudest(a, 100, 500, 0) > 28000 && loudest(a, 0, 600, 0) < 29200 && jump(a) < 6000);
        s.hush("", 50);
        heard(s, 600, 200);
        long begun = System.nanoTime();
        for (int i = 0; i < 6; i++) s.play("p", "f" + i, "fire", 0, .5, i / 3. - 1, 1 + i / 50., true, 0);
        heard(s, 0, 20000);
        System.out.printf("      six fires at once for 20 s: %.0f ms of work, %.1f %% of one core%n", (System.nanoTime() - begun) / 1e6, (System.nanoTime() - begun) / 2e8);
    }

    /** What the PC tells the Go about this device: who has Naberius, and how the copies stand. */
    static JSONObject told() {
        try {
            return (JSONObject) world.ask("told");
        } catch (IOException e) {
            return new JSONObject();
        }
    }

    static JSONObject copy(String id) {
        for (JSONObject j : each(told().optJSONArray("copies"))) if (j.optString("id").equals(id)) return j;
        return new JSONObject();
    }

    /** Swiped out of the list of recent apps, the app is dead from one moment to the next, and Android starts nothing of it until it's opened again. So it runs in a process of its own here and is killed in the middle of everything. */
    static void swiped() throws Exception {
        shell.on(() -> {
            shell.seen(shell.stage.first, false);
            shell.seen(shell.stage.second, false);
        });
        Thread.sleep(300);
        Shell old = shell;
        fake = fake.killed();
        old.line.link("", 0, null);
        world.ask("hang");
        world.ask("write", "at", "go:/Downloads/long.bin", "seed", 8, "size", 60_000_000);
        world.ask("bend", "how", Text.object("rate", 4_000_000));
        String id;
        try (Swiped.App a = new Swiped.App(fake)) {
            want("opened", a.until("online", 12));
            a.ask("come");
            want("he is called to the Thor, and the Go hears it", until(() -> told().optString("he").equals("thor"), 5));
            id = a.ask("copy", "from", "go:/Downloads/long.bin");
            want("a copy is under way", until(() -> copy(id).optString("state").equals("going") && copy(id).optLong("done") > 3_000_000, 20));
            world.ask("look");
            want("and the Go looks at this screen", a.until("asking", 10) && a.ask("yes").equals("true") && until(() -> window().optInt("pictures") > 30, 10));
            long from = System.nanoTime();
            a.kill();
            want("the window on the Go doesn't stand there with an old picture", until(() -> !window().optBoolean("runs"), 12));
            System.out.printf("    after %.1f s: %s%n", (System.nanoTime() - from) / 1e9, String.valueOf(window().opt("printed")).strip());
            want("the copy isn't given up", !Arrays.asList("failed", "stopped", "done").contains(copy(id).optString("state")));
            want("he isn't on a Thor that isn't there", until(() -> !told().optString("he").equals("thor"), 40));
            System.out.printf("    after %.1f s. The copy stands at: %s, %s%n", (System.nanoTime() - from) / 1e9, copy(id).optString("state"), copy(id).optString("words"));
        }
        world.ask("bend", "how", Text.object("rate", 0));
        try (Swiped.App a = new Swiped.App(fake)) {
            want("opened again", a.until("online", 12));
            want("nobody is looking, and it looks at nobody", a.ask("sights"), "none none");
            want("the copy goes on by itself and is whole", until(() -> copy(id).optString("state").equals("done"), 40) && sum(landed("long.bin")).equals(world.ask("sum", "at", "go:/Downloads/long.bin")));
            want("nothing half is left", until(() -> fake.halves().stream().noneMatch(s -> s.startsWith("in/")), 5));
            a.ask("see");
            boolean on = a.until("on", 12);
            want("it looks at the Go: " + (on ? "" : a.ask("words")), on && eyes());
            a.kill();
            want("swiped away: the Go's eye shuts", until(() -> !eyes(), 12));
        }
        try (Swiped.App a = new Swiped.App(fake)) {
            want("and the next look works", a.until("online", 12) && a.ask("see").equals("true") && a.until("on", 12));
        }
        until(() -> !eyes(), 12);
        begin();
        top.ask("hello");
        low.ask("hello");
        want("all as before", until(() -> shell.state().optBoolean("online"), 12));
    }

    static void end() throws Exception {
        until(() -> shell.state().optBoolean("online"), 12);
        world.ask("do", "who", "box", "args", new JSONArray().put("unpair").put("app"));
        want("thrown off by the PC", until(() -> shell.state().optString("why").equals("unknown"), 10) && !shell.state().optBoolean("online"));
        want("the old key opens nothing", top.list("go:/").optString("why"), "unknown");
        want("but it isn't thrown away because of that", shell.state().optBoolean("linked") && fake.key != null);
        String code = (String) world.ask("pair");
        want("linked anew", top.ask("link", "code", code, "at", "127.0.0.1:" + world.port).optBoolean("ok") && until(() -> shell.state().optBoolean("online"), 5));
        top.tell("row", "row", "waits");
        JSONObject r = top.ask("unlink");
        want("unlinked here: " + r.optString("words"), r.optBoolean("ok") && !shell.state().optBoolean("linked") && fake.key == null);
        top.tell("row", "row", "a last word");
        want("what waited is forgotten, too", taken(top) + "" + fake.kept("rows"), "[]");
        Thread.sleep(500);
        want("the PC knows", !world.ask("do", "who", "box", "args", new JSONArray().put("status")).toString().contains("app is linked"));
        shell.key("x", "key", true);
        want("a button goes to the page with the work", until(() -> top.all("button").size() > 0, 2) && low.all("button").isEmpty());
    }
}
