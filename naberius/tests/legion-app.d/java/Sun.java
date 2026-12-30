package org.resurgam.legion;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.json.JSONObject;

/** Seeing the PC: the real shell, the real legion.py, Moonlight's engine, and a real Sunshine that shows a running film. Runs in a container without a network (legion-app.sh sun). */
public final class Sun {
    private static String run(String... what) throws Exception {
        return new String(new ProcessBuilder(what).redirectErrorStream(true).start().getInputStream().readAllBytes()).trim();
    }

    /** What the owner does on Apollo's page. */
    private static void type(String digits) throws Exception {
        Matcher m = Pattern.compile("[0-9a-fA-F]{32}").matcher(run("curl", "-sk", "-u", "legion:legion", "https://localhost:47990/api/pin"));
        String who = m.find() ? "\"pairing_id\":\"" + m.group() + "\"," : "";
        run("curl", "-sk", "-u", "legion:legion", "-H", "Content-Type: application/json", "-d", "{" + who + "\"pin\":\"" + digits + "\",\"name\":\"Thor\"}", "https://localhost:47990/api/pin");
    }

    private static int[] pointer() {
        try {
            Matcher m = Pattern.compile("x:(\\d+) y:(\\d+)").matcher(run("xdotool", "getmouselocation"));
            return m.find() ? new int[] {Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))} : new int[2];
        } catch (Exception e) {
            return new int[2];
        }
    }

    private static JSONObject now() {
        return Check.shell.sight.state();
    }

    private static boolean is(String state, double seconds) throws InterruptedException {
        return Check.until(() -> now().optString("state").equals(state), seconds);
    }

    public static void main(String[] args) throws Exception {
        Line.alone = true;
        Check.fake = new Fake(new java.io.File(args[1], "app"), new java.io.File(args[0]), new java.io.File(args[0], "ui"));
        try (Check.World w = new Check.World(Arrays.copyOfRange(args, 2, args.length))) {
            Check.world = w;
            Check.begin();
            Check.top.ask("hello");
            Check.low.ask("hello");
            Check.want("linked", Check.top.ask("link", "code", w.ask("pair"), "at", "127.0.0.1:" + w.port).optBoolean("ok"));
            Fake.Glass.size = new int[] {1280, 720, 60};
            digits();
            if (System.getenv("PRICE") != null) {
                price(12);
                System.exit(Check.bad == 0 ? 0 : 1);
            }
            look();
            price(0);
            both();
            again();
            strangers();
        } catch (Exception e) {
            Check.bad++;
            e.printStackTrace(System.out);
        }
        System.out.println(Check.bad == 0 ? "The PC's screen: all checks passed." : "WRONG: " + Check.bad);
        System.exit(Check.bad == 0 ? 0 : 1);
    }

    private static void digits() throws Exception {
        Check.want("asked for", Check.top.ask("see", "head", "box").optBoolean("ok"));
        Check.want("the PC wants to know this device: four digits", is("digits", 10) && now().optString("digits").matches("\\d{4}"));
        Thread.sleep(700);
        System.out.println("      " + now().optString("words"));
        String one = now().optString("digits");
        type(one.equals("0000") ? "0001" : "0000");
        Check.want("wrong ones: new ones, and it says so", Check.until(() -> now().optString("why").equals("wrong") && !now().optString("digits").equals(one), 10));
        Thread.sleep(700);
        type(now().optString("digits"));
        long begun = System.nanoTime();
        Check.want("the right ones: there it is", is("on", 15));
        System.out.println("      " + (System.nanoTime() - begun) / 1000000 + " ms after the last digit");
        Check.want("the digits are gone", now().optString("digits"), "");
        Check.want("the PC's certificate is kept", Text.unhex(Check.fake.kept("apollo")).length > 300);
    }

    private static void look() throws Exception {
        Fake.Glass g = Check.fake.glass;
        ByteArrayOutputStream film = new ByteArrayOutputStream();
        g.film = film;
        int before = g.whole + g.some;
        long begun = System.nanoTime();
        Check.shell.sight.pad(1, 0, 0, 0, 0, 0, 0);
        Check.shell.sight.point(8, 0, 32768, 32768);
        Check.until(() -> false, 4);
        double hz = (g.whole + g.some - before) / ((System.nanoTime() - begun) / 1e9);
        Check.want("pictures come: " + Math.round(hz) + " a second, " + g.shape, hz > 45 && g.shape.endsWith("1280x720 60 0"));
        Check.want("so does its sound", g.sounds > 48000);
        Check.want("numbers for whoever wants them: " + Check.top.all("numbers").get(Check.top.all("numbers").size() - 1).optJSONObject("with"), Check.top.all("numbers").stream().anyMatch(m -> m.optJSONObject("with").optInt("hz") > 45));
        int[] at = pointer();
        Check.want("the pointer went to the middle: " + at[0] + ", " + at[1], Math.abs(at[0] - 640) < 3 && Math.abs(at[1] - 360) < 3);
        Check.shell.sight.roll(0, 40, -20);
        Check.want("and from there a bit further", Check.until(() -> pointer()[0] > at[0] + 10 && pointer()[1] < at[1] - 5, 2));
        stick();
        int whole = g.whole;
        g.blind = true;
        Thread.sleep(200);
        g.blind = false;
        Check.want("a picture was lost: a whole one comes", Check.until(() -> g.whole > whole, 3));
        g.film = null;
        byte[] all = film.toByteArray();
        Check.want("real pictures", all.length > 20000);
        try (java.io.FileOutputStream f = new java.io.FileOutputStream(Check.fake.top + "/film." + now().optString("codec"))) {
            f.write(all);
        }
        Check.top.ask("sight", "quality", "quick");
        Check.want("another quality: a blink, and it goes on", Check.until(() -> now().optString("quality").equals("quick") && now().optString("state").equals("on"), 1) && Check.until(() -> g.opened == 2, 10) && is("on", 5));
        Check.shell.leaves();
        Check.want("Back ends it", is("none", 2) && Check.until(() -> g.closed == 1, 5));
        Check.want("what it came to: " + Check.sums(), Check.sums().size() == 2 && Check.sums().get(0).matches(".*PC seen here.*Got: \\w+ 1280x720\\. [1-9]\\d+ came, \\d{1,2} lost, [1-9]\\d+ shown.*Ended: another quality\\."));
    }

    /** The mouse's buttons that are held over there: 1 left, 2 right. */
    private static int held() {
        try {
            return Integer.parseInt(run("python3", "-I", "-c", "import ctypes as c; x = c.CDLL('libX11.so.6'); x.XOpenDisplay.restype = c.c_void_p; d = c.c_void_p(x.XOpenDisplay(None)); x.XDefaultRootWindow.argtypes = [c.c_void_p]; x.XDefaultRootWindow.restype = c.c_ulong; "
                    + "a, b = c.c_ulong(), c.c_ulong(); i = [c.c_int() for _ in range(4)]; m = c.c_uint(); x.XQueryPointer(d, c.c_ulong(x.XDefaultRootWindow(d)), c.byref(a), c.byref(b), *map(c.byref, i), c.byref(m)); print((m.value >> 8 & 1) | (m.value >> 10 & 1) << 1)"));
        } catch (Exception e) {
            return -1;
        }
    }

    /** Whether the key W is held over there: 1. */
    private static int w() {
        try {
            return Integer.parseInt(run("python3", "-I", "-c", "import ctypes as c; x = c.CDLL('libX11.so.6'); x.XOpenDisplay.restype = c.c_void_p; d = c.c_void_p(x.XOpenDisplay(None)); k = (c.c_ubyte * 32)(); x.XQueryKeymap(d, k); print(k[25 >> 3] >> (25 & 7) & 1)"));
        } catch (Exception e) {
            return -1;
        }
    }

    /** The right stick as a mouse on the PC. This PC doesn't say whether a game fills its screen, so it's a controller until the owner wants something else. */
    private static void stick() throws Exception {
        Check.want("nobody knows whether it's a game: a controller", now().optString("hand"), "pad");
        run("xdotool", "mousemove", "200", "300");
        Check.shell.sight.pad(0, 0, 0, 32767, 0, 0, 0);
        Check.until(() -> false, .3);
        Check.want("whose stick doesn't move the pointer", pointer()[0], 200);
        Check.shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        Check.top.ask("sight", "hand", "mouse");
        Check.want("the owner wants a mouse", now().optString("hand"), "mouse");
        Check.shell.sight.pad(0, 0, 0, 32767, 0, 0, 0);
        Check.until(() -> false, .5);
        Check.shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        Thread.sleep(200);
        int[] at = pointer();
        Check.want("half a second with the stick at its edge: " + (at[0] - 200) + " points, straight", at[0] > 200 + 450 && at[0] < 200 + 850 && Math.abs(at[1] - 300) < 3);
        Thread.sleep(300);
        Check.want("let go of, it stands", pointer()[0], at[0]);
        Check.shell.sight.pad(1 << 1, 0, 0, 0, 0, 0, 0);
        Check.want("B holds the left button over there", Check.until(() -> held() == 1, 2));
        Check.shell.sight.pad(1 << 1, 0, 0, -32767, 0, 0, 0);
        Thread.sleep(300);
        Check.want("and pulls something along", held() == 1 && pointer()[0] < at[0] - 200);
        Check.top.ask("sight", "hand", "pad");
        Check.want("a controller again in the middle of it: nothing stays pressed", Check.until(() -> held() == 0, 2));
        Check.shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        Check.top.ask("sight", "hand", "mouse");
        Check.shell.sight.pad(0, 0, 0, 0, 0, 255, 0);
        Check.want("LT is the right one", Check.until(() -> held() == 2, 2));
        Check.shell.sight.loose();
        Check.want("the app goes away: let go of", Check.until(() -> held() == 0, 2));
        Check.shell.sight.pad(1 << 1, 0, 0, 0, 0, 0, 0);
        Check.want("nobody has heard that a finger has gone: the next press counts", Check.until(() -> held() == 1, 2));
        Check.shell.sight.pad(0, 0, 0, 0, 0, 0, 0);
        Check.shell.sight.point(11, 0, 30000, 30000);           // the right one: twice the left one in a row makes the running picture take the whole screen, and the keys
        Check.shell.sight.key(17, true);
        Check.until(() -> held() == 2 && w() == 1, 2);
        Check.want("a real mouse and a real keyboard on this device hold a button and a W", held() + " " + w(), "2 1");
        Check.shell.sight.loose();
        Check.want("the app goes away: both are let go of on the PC", Check.until(() -> held() == 0 && w() == 0, 2));
        Check.top.ask("sight", "hand", "pad");
    }

    /** What the PC has heard of the controller, from Sunshine's own log. */
    private static String pads() {
        StringBuilder all = new StringBuilder();
        try {
            int was = 0, stick = 0;
            for (String l : java.nio.file.Files.readAllLines(java.nio.file.Path.of("/tmp/sunshine.log"))) {
                Matcher m = Pattern.compile("(buttonFlags|rightStickX) \\[(-?\\w+)\\]").matcher(l);
                if (!m.find()) continue;
                if (m.group(1).equals("rightStickX")) {
                    int x = Integer.parseInt(m.group(2));
                    if (x != stick) all.append("stick ").append(stick = x).append('\n');
                    continue;
                }
                int f = Integer.parseUnsignedInt(m.group(2), 16), b = 0;
                int[] moonlight = {0x1000, 0x2000, 0x4000, 0x8000, 0x100, 0x200, 0x20, 0x10, 0x400, 0x40, 0x80, 1, 2, 4, 8};
                for (int i = 0; i < moonlight.length; i++) if ((f & moonlight[i]) != 0) b |= 1 << i;
                if (b != was) all.append("buttons ").append(was = b).append('\n');
            }
        } catch (java.io.IOException e) {
            // not yet
        }
        return all.toString();
    }

    /** The list that holds for the PC as it does for the Go (Go.java). */
    private static void both() throws Exception {
        java.io.File at = new java.io.File("/tmp/there");
        at.mkdirs();
        Process window = new ProcessBuilder("python3", "-I", "/tests/go/there.py", "window", at.getPath()).inheritIO().start();
        try {
            Both b = new Both(at.getPath(), Sun::pads);
            Check.want("a window over there", Check.until(() -> b.now().has("x"), 10));
            Check.top.ask("see", "head", "box");
            Check.want("the PC's screen", is("on", 10));
            b.list("the PC, which doesn't say whether a game runs", "pad", false);
            Check.top.tell("unsee");
            is("none", 3);
        } finally {
            window.destroy();
        }
    }

    /** What each quality asks a PC for when this device can show 120 pictures a second: in the PC's own Wi-Fi, elsewhere, and when nobody knows which. seconds: and for so long what that costs, both ends counted: the line, Sunshine's work, and the app's. */
    private static void price(int seconds) throws Exception {
        int[] was = Fake.Glass.size;
        Fake.Glass.size = new int[] {1280, 720, 120};
        String sharp = "120 a second, 44.4 Mbit/s", even = "120 a second, 22.2 Mbit/s", less = "60 a second, 13.3 Mbit/s", quick = "120 a second, 10.4 Mbit/s";
        for (String[] q : new String[][] {{"at home", "127.0.0.77", "sharp", sharp}, {"at home", "127.0.0.77", "even", even}, {"at home", "127.0.0.77", "quick", quick},
                {"away", "127.0.9.77", "sharp", sharp}, {"away", "127.0.9.77", "even", less}, {"away", "127.0.9.77", "quick", quick}, {"the PC never said where it is", "", "even", even}}) {
            Check.fake.keep("lan", q[1]);
            Check.top.ask("sight", "quality", q[2]);
            Check.top.ask("see", "head", "box");
            Check.want(q[0] + ", \"" + q[2] + "\": the PC's screen", is("on", 10));
            if (seconds > 0) {
                Thread.sleep(3000);
                double[] a = spent();
                Thread.sleep(seconds * 1000L);
                double[] b = spent();
                System.out.printf(java.util.Locale.ROOT, "      %5.1f pictures a second, %5.1f Mbit/s, the PC's work %.2f of a core, the app's %.2f%n", (b[0] - a[0]) / seconds, (b[1] - a[1]) * 8 / 1e6 / seconds, (b[2] - a[2]) / seconds, (b[3] - a[3]) / seconds);
            }
            if (q[0].equals("at home") && q[2].equals("even")) {          // another network in the middle of it
                int opened = Check.fake.glass.opened;
                Check.fake.keep("lan", "127.0.9.77");
                Check.want("the way changes while it's on, and the line holds: the picture stays as it is, without blinking", !Check.until(() -> Check.fake.glass.opened != opened || !now().optString("state").equals("on"), 2));
            }
            Check.top.tell("unsee");
            is("none", 3);
            Check.want(q[0] + ", \"" + q[2] + "\" on a device that shows 120 a second: " + q[3], Check.until(() -> Check.sums().get(Check.sums().size() - 1).contains("Asked: 1280x720, " + q[3]), 3));
        }
        Check.top.ask("sight", "quality", "even");
        Check.fake.keep("lan", "");
        Fake.Glass.size = was;
    }

    /** Pictures and bytes that have come, and seconds of work of Sunshine and of this program. */
    private static double[] spent() throws Exception {
        double[] got = {Check.fake.glass.whole + Check.fake.glass.some, Check.fake.glass.bytes, 0, 0};
        String[] who = {run("pgrep", "-x", "sunshine").split("\\s+")[0], "self"};
        for (int i = 0; i < 2; i++) {
            String s = java.nio.file.Files.readString(java.nio.file.Path.of("/proc/" + who[i] + "/stat"));
            String[] f = s.substring(s.lastIndexOf(')') + 2).split(" ");
            got[2 + i] = (Long.parseLong(f[11]) + Long.parseLong(f[12])) / 100.0;
        }
        return got;
    }

    /** So many bytes of film come in 2 s, once it has settled. */
    private static int much() throws InterruptedException {
        Thread.sleep(1000);
        ByteArrayOutputStream film = new ByteArrayOutputStream();
        Check.fake.glass.film = film;
        Thread.sleep(2000);
        Check.fake.glass.film = null;
        return film.size();
    }

    private static boolean busy() {
        try {
            return !run("curl", "-s", "http://127.0.0.1:47989/serverinfo").contains("SERVER_FREE");
        } catch (Exception e) {
            return true;
        }
    }

    private static void again() throws Exception {
        Check.want("and the PC is free for others", Check.until(() -> !busy(), 8));
        for (int i = 0; i < 3; i++) {
            long begun = System.nanoTime();
            Check.top.ask("see", "head", "box");
            Check.want("known by now: no digits, there after", is("on", 10));
            System.out.println("      " + (System.nanoTime() - begun) / 1000000 + " ms");
            Check.top.tell("unsee");
            is("none", 3);
        }
        Apollo.late = 250;                              // a goodbye over a phone's line, and the owner opens it again at once
        int before = Check.sums().size();
        for (int i = 0; i < 5; i++) {
            Check.top.ask("see", "head", "box");
            Check.want("closed and opened again at once: it comes", is("on", 10));
            Check.want("and stays", !Check.until(() -> !now().optString("state").equals("on"), 1.2));
            Check.top.tell("unsee");
        }
        is("none", 3);
        Check.until(() -> Check.sums().size() == before + 5, 5);
        Check.want("five looks, none is ended by the goodbye of the one before", Check.sums().size() == before + 5 && Check.sums().subList(before, before + 5).stream().allMatch(x -> x.endsWith("Ended: left.") && x.contains(" Got: ")));
        Apollo.late = 0;
        Check.want("and the PC is free once more", Check.until(() -> !busy(), 8));
        int far = Road.LONG;
        Road.LONG = -1;                                 // as if the PC were at the other end of the world
        int less = 0;
        for (String own : new String[] {"quick", "even"}) {
            Check.top.ask("sight", "quality", own);
            Check.top.ask("see", "head", "box");
            Check.want("a long way to the PC, the owner's own quality is \"" + own + "\": less, and it says so", is("on", 10) && now().optString("quality").equals("quick") && now().optString("note").startsWith("The way home is long"));
            less = much();
            Check.top.tell("unsee");
            is("none", 3);
            Check.want("60 a second and 3.6 Mbit/s", Check.until(() -> Check.sums().get(Check.sums().size() - 1).contains("60 a second, 3.6 Mbit/s"), 3));
        }
        Check.fake.keep("lan", "127.0.0.77");
        Check.top.ask("see", "head", "box");
        Check.want("the same slow answers in the PC's own Wi-Fi: it isn't far, it has only just woken up", is("on", 10) && !now().optString("quality").equals("quick") && now().optString("note").isEmpty());
        int all = much();
        Check.want("and it really is less: " + less / 1000 + " KB in 2 s instead of " + all / 1000 + " of the same film", less > 50000 && less < all / 2);
        Check.top.tell("unsee");
        is("none", 3);
        Check.fake.keep("lan", "");
        Road.LONG = far;
        Check.top.ask("see", "head", "box");
        is("on", 10);
        Check.top.clear();
        run("pkill", "-9", "-x", "sunshine");
        Check.want("Apollo dies in the middle: words, after some more tries", is("over", 40) && !now().optString("words").isEmpty());
        System.out.println("      " + now().optString("words") + " after " + Check.top.all("sight").stream().map(m -> m.optJSONObject("with").optString("state")).distinct().collect(java.util.stream.Collectors.toList()));
    }

    /** Somebody else on the PC's port. */
    private static void strangers() throws Exception {
        new ProcessBuilder("bash", "-c", "export HOME=/tmp/home XDG_RUNTIME_DIR=/tmp/run; cd $HOME/.config/sunshine && rm -rf credentials sunshine_state.json && sunshine --creds legion legion; sunshine").redirectErrorStream(true).redirectOutput(new java.io.File("/tmp/other.log")).start();
        Check.want("another one is there", Check.until(() -> {
            try {
                return run("curl", "-s", "http://127.0.0.1:47989/serverinfo").contains("appversion");
            } catch (Exception e) {
                return false;
            }
        }, 60));
        Check.top.ask("see", "head", "box");
        Check.want("another Apollo than before: it isn't believed, the digits are asked for", is("digits", 12));
        Check.top.tell("unsee");
        Check.want("closed", is("none", 3));
    }
}
