package org.resurgam.legion;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import javax.imageio.ImageIO;

import org.json.JSONArray;
import org.json.JSONObject;

/** A device without Android: a folder instead of its store of files, a list of what it was asked for. Outlives the shell, as a device does. */
final class Fake implements Phone, org.resurgam.legion.Files.Shelf, Pictures {
    final File top, ui, own;
    final Map<String, String> kept = new ConcurrentHashMap<>();
    private final Halves halves = new Halves(() -> kept("halves"), s -> keep("halves", s));
    final List<String> asked = new java.util.concurrent.CopyOnWriteArrayList<>();
    volatile byte[] key;
    volatile long free = 50L << 30;
    volatile boolean shut;                              // its folder can't be written to
    volatile JSONArray picks = new JSONArray();
    Runnable leaves = () -> { }, arranges = () -> { };
    // as a device that gets new versions
    volatile int number = 1;
    List<String> news = new ArrayList<>();
    volatile boolean may = true, allows, returns;       // allows: the owner says yes when they are asked. returns: Android lets the app open itself again
    volatile String fits = "";
    volatile File put;

    Fake(File top, File app, File page) {
        this.top = top;
        own = app;
        ui = page;
        new File(top, "Download/Legion").mkdirs();
    }

    private volatile boolean dead;

    /** The app is killed: from now on this one does nothing any more, and the next one finds everything as it stood. */
    Fake killed() {
        Fake next = new Fake(top, own, ui);
        next.kept.putAll(kept);
        next.key = key;
        next.number = number;
        next.news = news;
        next.may = may;
        next.allows = allows;
        next.returns = returns;
        dead = true;
        return next;
    }

    private static final class Picked extends FileInputStream {
        final File of;

        Picked(File of) throws IOException {
            super(of);
            this.of = of;
        }
    }

    @Override public InputStream open(String path) throws IOException {
        if (path.startsWith("in/") || path.startsWith("open/") || path.startsWith("pick/") || path.startsWith("done/")) return new Picked(at(path));
        return path.equals("shell.js") ? new FileInputStream(new File(own, path)) : new FileInputStream(new File(ui, path.substring(3)));
    }

    @Override public JSONObject facts() {
        return Text.object("app", "test", "number", number, "date", "2026-12-29", "new", new JSONArray(news), "webview", "", "android", 13, "speak", true, "notify", true, "tilt", false);
    }

    @Override public String kept(String name) {
        return kept.getOrDefault(name, "");
    }

    @Override public void keep(String name, String value) {
        if (!dead) kept.put(name, value);
    }

    @Override public boolean keeps(String name, String value) {
        keep(name, value);
        return !dead;
    }

    @Override public Key lock(byte[] key) {
        this.key = key.clone();
        return key();
    }

    @Override public Key key() {
        final byte[] k = key;
        return k == null ? null : text -> {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(k, "HmacSHA256"));
            return mac.doFinal(text);
        };
    }

    @Override public void forget() {
        key = null;
        kept.keySet().removeIf(k -> !k.equals("version") && !k.equals("halves") && !k.equals("has"));
        asked.add("forget");
    }

    @Override public int battery() {
        return 63;
    }

    volatile String charging = "0";

    @Override public String charging() {
        return charging;
    }

    volatile boolean power;                             // Android is to say when that changes

    @Override public void power(boolean on) {
        power = on;
    }

    @Override public void vibrate(int ms) {
        asked.add("vibrate " + ms);
    }

    volatile JSONArray broke = new JSONArray();         // what has ended it before

    @Override public JSONArray broke() {
        JSONArray b = broke;
        broke = new JSONArray();
        return b;
    }

    @Override public void log(String words) {
        asked.add("log " + words);
        System.err.println("    log: " + words);
    }

    /** Counts what would be to be seen and heard. */
    static final class Glass implements Lens {
        volatile String shape = "";
        static int[] size = {1920, 1080, 120};
        static String[] codecs = {"hevc", "h264"};
        static volatile boolean costs;                  // a phone's hotspot
        static volatile int asked;                      // how often somebody wanted to know that
        volatile int whole, some, sounds, closed, opened;
        volatile java.io.ByteArrayOutputStream film;
        volatile long bytes;
        volatile boolean blind;                         // nothing can be shown just now
        volatile Shell shell;
        private long time;
        private boolean key;
        private java.nio.ByteBuffer room;

        @Override public JSONObject can() {
            return Text.object("codecs", new JSONArray(java.util.Arrays.asList(codecs)), "w", size[0], "h", size[1], "fps", size[2]);
        }

        @Override public boolean costs() {
            asked++;
            return costs;
        }

        @Override public void open(String codec, int w, int h, int fps, int turn) {
            opened++;
            shape = codec + " " + w + "x" + h + " " + fps + " " + turn;
        }

        @Override public java.nio.ByteBuffer room(int size, boolean key, long time) {
            this.time = time;
            this.key = key;
            return room = blind ? null : java.nio.ByteBuffer.allocateDirect(size);
        }

        @Override public boolean sent(int size) {
            bytes += size;
            java.io.ByteArrayOutputStream f = film;
            if (f != null) {
                byte[] b = new byte[size];
                room.position(0);
                room.get(b);
                f.write(b, 0, size);
            }
            if (key) whole++;
            else some++;
            shell.sight.shown(time);
            return true;
        }

        @Override public void sound(short[] pcm, int frames) {
            sounds += frames;
        }

        @Override public void rumble(int low, int high) { }

        @Override public void close() {
            closed++;
        }
    }

    volatile Glass glass;
    volatile Shell shell;
    private Papers papers;

    @Override public Lens lens() {
        Glass g = new Glass();
        g.shell = shell;
        return glass = g;
    }

    @Override public synchronized Apollo.Own own() throws java.security.GeneralSecurityException {
        if (papers == null) {
            byte[][] made = Papers.make();
            papers = new Papers(made[0], made[1]);
        }
        return papers;
    }

    /** A made screen: 60 pictures a second, a number each. */
    static final class Screen implements Scene {
        volatile String by = "", codec = "";
        volatile int most, rate, pictures, keys;
        volatile boolean on, held, slow, ended;
        volatile int pause = 16;                        // ms from one picture to the next
        final List<String> did = new java.util.concurrent.CopyOnWriteArrayList<>();
        volatile Hears who;

        @Override public void ask(String by, Hears who) {
            this.by = by;
            this.who = who;
        }

        @Override public boolean costs() {
            Glass.asked++;
            return Glass.costs;
        }

        @Override public void go(JSONObject can, int kbps) {
            on = true;
            rate = most = kbps;
            who.shape("h264", 1280, 720, 60, true, new JSONArray().put("touch").put("text").put("keys"));
            Thread t = new Thread(() -> {
                boolean key = true;
                for (int n = 0; !ended; n++) {
                    if (!held) {
                        who.picture(java.nio.ByteBuffer.allocate(key || keys > 0 ? 60000 : 9000).putInt(0, n), key || keys > 0, System.nanoTime() / 1000);
                        if (keys > 0) keys = 0;
                        key = false;
                        pictures++;
                        who.sound(new byte[100], 100, System.nanoTime() / 1000);
                    }
                    try {
                        Thread.sleep(pause);
                    } catch (InterruptedException e) {
                        return;
                    }
                }
            });
            t.setDaemon(true);
            t.start();
        }

        @Override public void key() {
            keys++;
        }

        @Override public void rate(int kbps) {
            rate = kbps;
        }

        @Override public void hold(boolean yes) {
            held = yes;
            if (yes) did.add("hold");
        }

        @Override public void hush(boolean yes) {
            did.add("hush " + yes);
        }

        @Override public void touch(int what, int finger, int x, int y) {
            did.add("touch " + what + " " + finger + " " + x + " " + y);
        }

        @Override public void press(int code, boolean down) {
            did.add("press " + code + " " + down);
        }

        @Override public void type(String words) {
            did.add("type " + words);
        }

        @Override public void end() {
            ended = true;
        }
    }

    volatile Screen screen;

    @Override public Scene scene() {
        return screen = new Screen();
    }

    @Override public void allow(String what, Later then) {
        asked.add("allow " + what);
        then.got(Text.object("ok", true, "words", ""));
    }

    @Override public void assistant(Later then) {
        then.got(Text.object("ok", true, "words", ""));
    }

    @Override public void speak(Later then) {
        then.got(Text.object("ok", true, "text", "what the test says", "words", ""));
    }

    @Override public void pick(Later then) {
        then.got(Text.object("files", picks, "words", ""));
    }

    @Override public void drives() {
        asked.add("drives");
    }

    @Override public void leave() {
        asked.add("leave");
        leaves.run();
    }

    @Override public void tilt(boolean on) {
        asked.add("tilt " + on);
    }

    @Override public void sense(boolean on) {
        asked.add("sense " + on);
    }

    boolean keyboard;

    @Override public boolean unfocus() {
        boolean was = keyboard;
        keyboard = false;
        return was;
    }

    @Override public void focus(boolean first) {
        asked.add("focus " + first);
    }

    @Override public void arrange() {
        asked.add("arrange");
        arranges.run();
    }

    @Override public void hold(List<String> refs) {
        asked.add("hold " + refs.size());
    }

    @Override public void feel(String what) {
        asked.add("feel " + what);
    }

    final Map<String, String> made = new ConcurrentHashMap<>();         // what its maker has written down about the rings round the sticks: nothing, unless a test puts it there

    @Override public File lamps() {
        return new File(top, "lamps");
    }

    @Override public String made(String name) {
        return made.get(name);
    }

    @Override public void hear(Sounds sounds) {
        asked.add("hear");
    }

    @Override public void tell(String about, String title, String words) {
        asked.add("tell " + title + " | " + words);
    }

    @Override public void untell() {
        asked.add("untell");
    }

    @Override public void carry(int running, String words, int percent) {
        asked.add("carry " + running + " " + words + " " + percent);
    }

    @Override public File fresh() {
        File f = new File(top, "fresh");
        f.mkdirs();
        return f;
    }

    @Override public String fits(File apk, int number) {
        return fits;
    }

    @Override public boolean may() {
        return may;
    }

    @Override public boolean returns() {
        return returns;
    }

    volatile boolean lent;

    @Override public boolean lent() {
        return lent;
    }

    @Override public void permit(Later then) {
        asked.add("permit");
        may = allows;
        then.got(new JSONObject());
    }

    @Override public void put(File apk, boolean seen) throws IOException {
        if (dead) throw new IOException("dead");
        asked.add("put " + apk.getName() + " " + seen);
        put = apk;
    }

    @Override public void quiet() {
        asked.add("quiet");
    }

    // ---- files: "in/number" are the ones still coming, their name lies beside them

    File at(String ref) {
        if (ref.startsWith("done/")) return new File(top, "Download/Legion/" + ref.substring(5));
        String real = kept.get("where " + ref);
        return real == null ? new File(top, ref) : new File(top, real);
    }

    @Override public long free(boolean hidden) {
        return free;
    }

    @Override public String begin(String name, boolean hidden, boolean work) throws IOException {
        String ref = (hidden ? "open/" : work ? "in/work" : "in/") + Text.number(16) + "/" + name;
        File f = at(ref);
        f.getParentFile().mkdirs();
        if (shut || !f.createNewFile()) throw new IOException("there");
        if (!hidden) halves.add(ref);
        return ref;
    }

    @Override public long have(String ref) {
        return at(ref).isFile() ? at(ref).length() : -1;
    }

    @Override public String version(InputStream in) {
        try {
            return in instanceof Picked ? java.nio.file.Files.getLastModifiedTime(((Picked) in).of.toPath()).to(java.util.concurrent.TimeUnit.SECONDS) + "." + java.nio.file.Files.getLastModifiedTime(((Picked) in).of.toPath()).toInstant().getNano() + "-" + ((Picked) in).of.length() : "";
        } catch (IOException e) {
            return "";
        }
    }

    @Override public OutputStream append(String ref) throws IOException {
        if (dead || !at(ref).isFile()) throw new IOException("gone");
        return new FileOutputStream(at(ref), true);
    }

    @Override public String finish(String ref, String name, long time) throws IOException {
        if (dead) throw new IOException("dead");
        if (time > 0) at(ref).setLastModified(time);
        if (ref.startsWith("open/")) return at(ref).getName();
        for (int n = 1; ; n++) {
            String folder = "Download/Legion/" + (ref.startsWith("in/work") ? "Workshop/" : "");
            File to = new File(top, folder + Text.again(name, n));
            to.getParentFile().mkdirs();
            if (to.exists()) continue;
            Files.move(at(ref).toPath(), to.toPath());
            kept.put("where " + ref, folder + to.getName());
            halves.take(ref);
            return to.getName();
        }
    }

    @Override public void drop(String ref) {
        if (!dead && (ref.startsWith("open/") || halves.take(ref) && !kept.containsKey("where " + ref))) at(ref).delete();
    }

    @Override public void sweep(Set<String> keep) {
        asked.add("sweep " + keep.size());
        File[] all = new File(top, "in").listFiles();
        if (all != null) for (File folder : all) for (File f : folder.listFiles()) if (!keep.contains("in/" + folder.getName() + "/" + f.getName())) f.delete();
    }

    List<String> halves() {
        List<String> out = new ArrayList<>();
        for (String s : new String[] {"in", "open"}) {
            File[] all = new File(top, s).listFiles();
            if (all != null) for (File folder : all) for (File f : folder.listFiles()) out.add(s + "/" + f.getName());
        }
        return out;
    }

    @Override public String show(String ref, String name, boolean share) {
        asked.add((share ? "share " : "show ") + name + " " + have(ref));
        return "";
    }

    // ---- pictures, with Java's own means

    @Override public Made fit(byte[] picture, int most, String type) {
        try {
            BufferedImage b = ImageIO.read(new ByteArrayInputStream(picture));
            if (b == null) return null;
            if (b.getWidth() <= most && b.getHeight() <= most) return new Made(picture, type);
            double by = (double) most / Math.max(b.getWidth(), b.getHeight());
            BufferedImage s = new BufferedImage(Math.max(1, (int) (b.getWidth() * by)), Math.max(1, (int) (b.getHeight() * by)), BufferedImage.TYPE_INT_RGB);
            Graphics2D g = s.createGraphics();
            g.drawImage(b, 0, 0, s.getWidth(), s.getHeight(), null);
            g.dispose();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(s, "jpg", out);
            return new Made(out.toByteArray(), "image/jpeg");
        } catch (IOException e) {
            return null;
        }
    }

    @Override public Made inner(byte[] beginning, int most) {
        return null;
    }
}
