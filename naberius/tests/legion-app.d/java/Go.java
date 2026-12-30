package org.resurgam.legion;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;

/** Seeing the Go: the real shell, the real legion.py, and the real legion-eye before a Game Mode or a desktop that nobody sees (legion-app.sh go). */
public final class Go {
    /** What a game on the Go hears of our controller: what legion-eye gave to the kernel. */
    private static String pads() {
        StringBuilder all = new StringBuilder();
        try {
            int was = 0, b = 0, stick = 0;
            int[] codes = {304, 305, 307, 308, 310, 311, 314, 315, 316, 317, 318};
            for (String l : Files.readAllLines(Path.of("/shared/hands"))) {
                if (l.equals("-") && b != was) all.append("buttons ").append(was = b).append('\n');
                String[] w = l.split(" ");
                if (w.length != 3 || !w[0].matches("[13]")) continue;
                int code = Integer.parseInt(w[1]), value = Integer.parseInt(w[2]);
                for (int i = 0; w[0].equals("1") && i < codes.length; i++) if (codes[i] == code) b = value != 0 ? b | 1 << i : b & ~(1 << i);
                if (w[0].equals("3") && code == 3 && value != stick) all.append("stick ").append(stick = value).append('\n');
            }
        } catch (java.io.IOException e) {
            // nothing was pressed yet
        }
        return all.toString();
    }

    private static boolean is(String state, double seconds) throws InterruptedException {
        return Check.until(() -> Check.shell.sight.state().optString("state").equals(state), seconds);
    }

    public static void main(String[] args) throws Exception {
        boolean game = args[2].equals("gamescope");
        Line.alone = true;
        Check.fake = new Fake(new java.io.File(args[1], "app"), new java.io.File(args[0]), new java.io.File(args[0], "ui"));
        try (Check.World w = new Check.World(Arrays.copyOfRange(args, 3, args.length))) {
            Check.world = w;
            Check.begin();
            Check.top.ask("hello");
            Check.low.ask("hello");
            Check.want("linked", Check.top.ask("link", "code", w.ask("pair"), "at", "127.0.0.1:" + w.port).optBoolean("ok"));
            Fake.Glass.size = new int[] {Integer.getInteger("wide", 1280), Integer.getInteger("wide", 1280) * 5 / 8, 60};
            Fake.Glass.codecs = new String[] {"h264"};
            Both b = new Both("/shared", Go::pads);
            Check.want("the Go's screen is there", Check.until(() -> b.now().has("x") && Files.exists(Path.of("/shared/eye.sock")) && Files.exists(Path.of("/shared/hands")), 30));
            Thread.sleep(500);
            Check.want("it opens", Check.top.ask("see", "head", "go").optBoolean("ok") && is("on", 15));
            Check.want("and says what it is", Check.shell.sight.state().optString("where"), game ? "game" : "desktop");
            b.list(game ? "the Go in Game Mode" : "the Go's desktop", game ? "pad" : "mouse", game);
            Check.want("one controller was plugged in, once", Files.readAllLines(Path.of("/shared/hands")).stream().filter(x -> x.equals("plugged Legion pad")).count() == 1);
            if (!game) {
                Check.top.ask("sight", "hand", "mouse");
                w.ask("game", "on", true);
                long begun = System.nanoTime();
                Check.want("a game of Steam's begins on the desktop: a controller, by itself", Check.until(() -> Both.hand().equals("pad"), 6));
                System.out.println("      after " + (System.nanoTime() - begun) / 1000000 + " ms");
                int bright = b.bright();
                Check.want("and the picture goes on: " + bright, bright > 150);
                w.ask("game", "on", false);
                Check.want("it's over: a mouse", Check.until(() -> Both.hand().equals("mouse"), 6));
            }
            Check.top.tell("unsee");
            is("none", 5);
            Path silent = Path.of("/shared/beats.log");
            Files.createFile(Path.of("/shared/beats"));
            Check.want("the line falls silent while something is held", Check.until(() -> {
                try {
                    return Files.exists(silent) && Files.readString(silent).endsWith("over\n");
                } catch (java.io.IOException e) {
                    return false;
                }
            }, 180));
            for (String l : Files.readAllLines(silent)) {
                if (!l.equals("over")) System.out.println(l);
                if (l.startsWith("WRONG")) Check.bad++;
            }
            Check.want("the Go once more", Check.top.ask("see", "head", "go").optBoolean("ok") && is("on", 15));
            w.ask("ways", "to", "/shared/to");
            for (boolean to = !game, back = false; ; to = !to, back = true) {       // to: Game Mode. There, and back again
                String where = to ? "game" : "desktop", says = "Your Go is changing to " + (to ? "Game Mode" : "the desktop") + " ...";
                Check.top.clear();
                long begun = System.nanoTime();
                Check.want("the button leads to the other world", Check.shell.sight.state().optString("to"), where);
                Check.top.ask("sight", "to", where);
                Check.want("the one world ends, and it says why", Check.until(() -> Check.shell.sight.state().optString("state").equals("again"), 10) && Check.shell.sight.state().optString("words").equals(says));
                Check.want("the other one is seen by itself", is("on", 50) && Check.shell.sight.state().optString("where").equals(where));
                System.out.println("      after " + (System.nanoTime() - begun) / 1000000 + " ms");
                Check.want("and nobody spoke of a broken line", Check.top.all("sight").stream().map(m -> m.optJSONObject("with").optString("words")).filter(x -> !x.isEmpty()).distinct().toList(), "[" + says + ", The tear opens.]");
                Check.want("its screen is whole", Check.until(() -> b.now().has("x"), 20));
                Check.until(() -> Files.exists(Path.of("/shared/hands")), 15);
                Thread.sleep(1500);
                if (!back) b.list("after the change: " + (to ? "Game Mode" : "the desktop"), to ? "pad" : "mouse", to);
                else break;
            }
            if (Files.exists(Path.of("/shared/programs"))) Check.want("KDE says which programs have a window: " + Files.readString(Path.of("/shared/programs")), !Files.readString(Path.of("/shared/programs")).matches("null|\\[\\]"));
            else Check.want("KDE was never asked for its programs", false);
            Check.top.tell("unsee");
            Check.want("closed", is("none", 5));
            Thread.sleep(1500);
            java.nio.file.attribute.FileTime then = Files.getLastModifiedTime(Path.of("/shared/now.json"));
            Check.want("the program over there goes on, nobody has ended it", Check.until(() -> {
                try {
                    return Files.getLastModifiedTime(Path.of("/shared/now.json")).compareTo(then) > 0;
                } catch (java.io.IOException e) {
                    return false;                           // it's just being written
                }
            }, 3));
        } catch (Exception e) {
            Check.bad++;
            e.printStackTrace(System.out);
        }
        System.out.println(Check.bad == 0 ? "The Go's screen (" + args[2] + "): all checks passed." : "WRONG: " + Check.bad);
        System.exit(Check.bad == 0 ? 0 : 1);
    }
}
