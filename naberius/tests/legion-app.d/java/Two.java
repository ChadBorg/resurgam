package org.resurgam.legion;

import java.io.ByteArrayOutputStream;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.json.JSONObject;

/** A PC with two monitors: a red one of 1280x720, and right of it an upright blue one of 800x1000. The real shell, the real legion.py, Moonlight's engine, a real Sunshine (legion-app.sh monitors). */
public final class Two {
    private static final int[] RED = {639, 359}, BLUE = {1679, 499};        // the middle of each

    private static String run(String... what) throws Exception {
        return new String(new ProcessBuilder(what).redirectErrorStream(true).start().getInputStream().readAllBytes()).trim();
    }

    private static JSONObject now() {
        return Check.shell.sight.state();
    }

    private static boolean is(String state, double seconds) throws InterruptedException {
        return Check.until(() -> now().optString("state").equals(state), seconds);
    }

    private static boolean says(String words, double seconds) throws InterruptedException {
        return Check.until(() -> now().optString("note").startsWith(words), seconds);
    }

    private static int[] pointer() {
        try {
            Matcher m = Pattern.compile("x:(\\d+) y:(\\d+)").matcher(run("xdotool", "getmouselocation"));
            return m.find() ? new int[] {Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))} : new int[2];
        } catch (Exception e) {
            return new int[2];
        }
    }

    private static boolean at(int[] where, double seconds) throws InterruptedException {
        return Check.until(() -> Math.abs(pointer()[0] - where[0]) < 3 && Math.abs(pointer()[1] - where[1]) < 3, seconds);
    }

    private static void press() throws Exception {
        Check.top.ask("sight", "monitor", true);
    }

    private static void how(String what) throws Exception {
        java.nio.file.Files.writeString(Path.of("/tmp/monitors"), what);
    }

    /** The colours of the picture as it is now: at the left edge, in the middle, at the upper edge. Red, blue, or black. */
    private static String colours() throws Exception {
        ByteArrayOutputStream film = new ByteArrayOutputStream();
        Check.fake.glass.film = film;
        Engine.key();
        Thread.sleep(700);
        Check.fake.glass.film = null;
        byte[] all = film.toByteArray();
        for (String kind : new String[] {"h264", "hevc", "av1"}) if (now().optString("codec").equals(kind)) java.nio.file.Files.write(Path.of("/tmp/film." + kind), all);
        run("ffmpeg", "-v", "quiet", "-y", "-i", "/tmp/film." + now().optString("codec"), "-pix_fmt", "rgb24", "-f", "rawvideo", "/tmp/dots");
        byte[] dots = java.nio.file.Files.readAllBytes(Path.of("/tmp/dots"));
        int last = dots.length / (1280 * 720 * 3) - 1;
        StringBuilder b = new StringBuilder();
        for (int[] p : new int[][] {{20, 300}, {600, 300}, {600, 4}}) {
            int i = last * 1280 * 720 * 3 + (p[1] * 1280 + p[0]) * 3;
            b.append(b.length() > 0 ? " " : "").append((dots[i] & 255) > 150 ? "red" : (dots[i + 2] & 255) > 150 ? "blue" : "black");
        }
        return b.toString();
    }

    private static void look() throws Exception {
        Check.want("the PC's screen is there", Check.top.ask("see", "head", "box").optBoolean("ok") && is("on", 10));
    }

    private static void leave() throws Exception {
        Check.top.tell("unsee");
        Check.want("closed", is("none", 3) && Check.shell.sight.gone(8000));
    }

    private static int clicks() throws Exception {
        return (int) Pattern.compile("RawButtonPress").matcher(java.nio.file.Files.readString(Path.of("/tmp/keys.log"))).results().count();
    }

    public static void main(String[] args) throws Exception {
        Line.alone = true;
        Check.fake = new Fake(new java.io.File(args[1], "app"), new java.io.File(args[0]), new java.io.File(args[0], "ui"));
        try (Check.World w = new Check.World(Arrays.copyOfRange(args, 2, args.length))) {
            Check.world = w;
            Check.begin();
            Check.top.ask("hello");
            Check.want("linked", Check.top.ask("link", "code", w.ask("pair"), "at", "127.0.0.1:" + w.port).optBoolean("ok"));
            Fake.Glass.size = new int[] {1280, 720, 60};
            Check.want("asked for", Check.top.ask("see", "head", "box").optBoolean("ok") && is("digits", 10));
            Thread.sleep(700);
            Matcher m = Pattern.compile("[0-9a-fA-F]{32}").matcher(run("curl", "-sk", "-u", "legion:legion", "https://localhost:47990/api/pin"));
            run("curl", "-sk", "-u", "legion:legion", "-H", "Content-Type: application/json", "-d", "{" + (m.find() ? "\"pairing_id\":\"" + m.group() + "\"," : "") + "\"pin\":\"" + now().optString("digits") + "\",\"name\":\"Thor\"}", "https://localhost:47990/api/pin");
            Check.want("let in", is("on", 15));
            there();
            words();
            next();
        } catch (Exception e) {
            Check.bad++;
            e.printStackTrace(System.out);
        }
        System.out.println(Check.bad == 0 ? "The PC's monitors: all checks passed." : "WRONG: " + Check.bad);
        System.exit(Check.bad == 0 ? 0 : 1);
    }

    /** There and back, the taps, the keys. */
    private static void there() throws Exception {
        Fake.Glass g = Check.fake.glass;
        Thread.sleep(500);
        Check.want("it begins with the red one", colours(), "red red red");
        Check.top.clear();
        int sound = g.sounds;
        long begun = System.nanoTime();
        press();
        Check.want("the button: the pointer is in the middle of the blue one", at(BLUE, 5));
        System.out.println("      after " + (System.nanoTime() - begun) / 1000000 + " ms");
        Check.want("and so is the picture, whole, with black beside it", colours(), "black blue blue");
        double heard = (g.sounds - sound) / 48000.0, passed = (System.nanoTime() - begun) / 1e9;
        Check.want("the sound goes on meanwhile: " + Math.round(heard * 1000) + " of " + Math.round(passed * 1000) + " ms", heard > passed - .3);
        Check.want("it stays open all the time, no word about the network, no sentence", Check.top.all("sight").stream().allMatch(x -> x.optJSONObject("with").optString("state").equals("on") && !x.optJSONObject("with").optBoolean("poor") && x.optJSONObject("with").optString("note").isEmpty()));
        Check.want("the film goes on with nothing opened anew", g.opened, 1);
        // the blue one is 576 of the 1280 dots wide in the picture, from 352 on
        Check.shell.sight.point(8, 0, (352 + 144) * 65535 / 1280, 180 * 65535 / 720);
        Check.want("a tap in the picture lands where it's seen", at(new int[] {1480, 250}, 2));
        int before = clicks();
        for (int i = 0; i < 2; i++) for (int x : new int[] {6000, 60000}) {
            Check.shell.sight.point(i == 0 ? 0 : 9, 0, x, 30000);
            Check.shell.sight.point(i == 0 ? 1 : 8, 0, x + 100, 30000);
            Check.shell.sight.point(i == 0 ? 2 : 10, 0, x, 30000);
        }
        Thread.sleep(400);
        Check.want("taps on the black beside it: no click anywhere", clicks() - before, 0);
        Check.want("and the pointer never leaves the blue one", pointer()[0] >= 1280);
        Check.shell.sight.point(8, 0, 352 * 65535 / 1280, 30000);
        Thread.sleep(250);
        Check.want("its very edge is still its own: " + pointer()[0], pointer()[0] >= 1280 && pointer()[0] < 1284);
        Check.shell.sight.point(9, 0, (352 + 144) * 65535 / 1280, 180 * 65535 / 720);
        Check.shell.sight.point(10, 0, 6000, 30000);
        Check.want("pressed on it and let go beside it: pressed once", Check.until(() -> {
            try {
                return clicks() - before == 1;
            } catch (Exception e) {
                return false;
            }
        }, 2));
        press();
        Check.want("the button again: the red one", at(RED, 5) && colours().equals("red red red"));
        press();
        press();
        Check.want("twice, quickly: there and back", at(BLUE, 5) && at(RED, 5));
        Thread.sleep(500);
        String keys = java.nio.file.Files.readString(Path.of("/tmp/keys.log"));
        int[] down = new int[256];
        Matcher m = Pattern.compile("RawKey(Press|Release)\\)[\\s\\S]*?detail: (\\d+)").matcher(keys);
        int all = 0;
        while (m.find()) {
            all++;
            down[Integer.parseInt(m.group(2))] += m.group(1).equals("Press") ? 1 : -1;
        }
        Check.want("on the PC every key is let go again (" + all + " seen)", all >= 24 && Arrays.stream(down).allMatch(n -> n == 0));
        Check.want("and none of them was F1 or F2", !keys.contains("detail: 67\n") && !keys.contains("detail: 68\n"));
    }

    /** When it can't. */
    private static void words() throws Exception {
        how("stuck");
        press();
        Check.want("the pointer stays where it is: it says so", says("Your PC stays on this monitor.", 12));
        how("");
        Check.want("and it's the red one, as before", at(RED, 2) && colours().equals("red red red"));
        Check.want("the sentence goes by itself", Check.until(() -> now().optString("note").isEmpty(), 9));
        how("held");
        press();
        Thread.sleep(1500);
        Check.want("a game holds the pointer: it changes over all the same, once", now().optString("note").isEmpty() && colours().equals("black blue blue"));
        press();
        Thread.sleep(1500);
        Check.want("and back", colours(), "red red red");
        how("old");
        press();
        Check.want("a PC with an older Legion: it changes over, the pointer too, and it says what is missing", says("I've asked your PC for its other monitor.", 6) && at(BLUE, 1) && colours().equals("black blue blue"));
        press();
        Thread.sleep(1500);
        Check.want("and back", colours(), "red red red");
        how("");
        java.lang.reflect.Field now = Sight.class.getDeclaredField("now"), rights;
        now.setAccessible(true);
        Object l = now.get(Check.shell.sight);
        (rights = l.getClass().getDeclaredField("rights")).setAccessible(true);
        rights.set(l, 0x800);
        press();
        Check.want("Apollo lets no keys through: what to do", says("Your PC takes no keys from this Thor yet", 2) && colours().equals("red red red"));
        rights.set(l, 0x1000);
        press();
        Thread.sleep(1500);
        Check.want("keys, but no mouse: it changes over", colours(), "black blue blue");
        rights.set(l, -1);
        press();
        Check.want("back", at(RED, 5));
        run("xrandr", "--output", "DUMMY1", "--off");
        press();
        Check.want("only one monitor: it says so", says("Your PC has only one monitor.", 5));
        run("xrandr", "--output", "DUMMY1", "--mode", "800x1000", "--pos", "1280x0");
        Thread.sleep(500);
    }

    /** The one that was seen last. */
    private static void next() throws Exception {
        press();
        Check.want("the blue one", at(BLUE, 5) && Check.until(() -> Check.fake.kept("monitor").equals("1 800x1000"), 2));
        Check.top.ask("sight", "quality", "quick");
        Check.want("another quality: it begins anew", Check.until(() -> Check.fake.glass.opened == 2, 10) && is("on", 5));
        Thread.sleep(1500);
        Check.want("and stays on the blue one", colours(), "black blue blue");
        leave();
        run("xdotool", "mousemove", "300", "300");
        look();
        Thread.sleep(1500);
        Check.want("the next look begins there", colours(), "black blue blue");
        Check.want("with the pointer in its middle", at(BLUE, .1));
        Check.shell.sight.point(9, 0, 6000, 30000);
        Check.shell.sight.point(10, 0, 6000, 30000);
        Thread.sleep(300);
        Check.want("the black beside it is known there, too", at(BLUE, .1));
        run("xrandr", "--addmode", "DUMMY1", "1280x720");
        run("xrandr", "--output", "DUMMY1", "--mode", "1280x720");
        Thread.sleep(1500);
        int before = clicks();                          // where it lands isn't asked: this Sunshine reckons with the old size then
        Check.shell.sight.point(9, 0, 6000, 30000);
        Check.shell.sight.point(10, 0, 6000, 30000);
        Thread.sleep(400);
        Check.want("a game makes it wide in between: there is no black any more, and a tap at the side counts", clicks() - before, 1);
        run("xrandr", "--output", "DUMMY1", "--mode", "800x1000");
        Thread.sleep(1500);
        leave();
        run("xrandr", "--addmode", "DUMMY0", "800x1000");
        run("xrandr", "--output", "DUMMY0", "--mode", "800x1000", "--pos", "1280x0", "--output", "DUMMY1", "--mode", "1280x720", "--pos", "0x0");
        look();
        Thread.sleep(2500);
        Check.want("the two have changed places since: it's the blue one all the same", colours().equals("black blue blue") && at(BLUE, .1));
        Check.want("which is Apollo's first one now", Check.fake.kept("monitor"), "");
        Check.shell.sight.point(8, 0, (352 + 144) * 65535 / 1280, 180 * 65535 / 720);
        Check.want("and a tap lands", at(new int[] {1480, 250}, 2));
        leave();
        run("xrandr", "--output", "DUMMY0", "--mode", "1280x720", "--pos", "0x0", "--output", "DUMMY1", "--mode", "800x1000", "--pos", "1280x0");
        look();
        Thread.sleep(700);
        press();
        Check.want("the blue one once more", at(BLUE, 5) && Check.until(() -> !Check.fake.kept("monitor").isEmpty(), 2));
        press();
        Thread.sleep(120);
        Check.world.ask("bend", "how", Text.object("dead", true));
        Check.want("the PC's Legion falls silent in the middle of it: nobody says that it stays", !Check.until(() -> now().optString("note").contains("stays"), 7) && colours().equals("red red red"));
        Check.world.ask("bend", "how", Text.object("dead", false));
        Thread.sleep(2000);
        press();
        Check.want("and it goes on", at(BLUE, 5) && Check.until(() -> !Check.fake.kept("monitor").isEmpty(), 2));
        leave();
        run("xrandr", "--output", "DUMMY1", "--off");
        look();
        Thread.sleep(1500);
        Check.want("that monitor is gone: it begins with the main one, without a word", colours().equals("red red red") && now().optString("note").isEmpty());
        leave();
    }
}
