package org.resurgam.legion;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.json.JSONObject;

/** The controller as a mouse and as a controller, on whatever is seen just now: the same list for the PC and for the Go. FOLDER: where there.py window writes what arrives. */
final class Both {
    private static final int FULL = 32767, A = 1, B = 2, X = 4, Y = 8, LB = 16, SELECT = 64, START = 128;
    private final Path at;
    private final java.util.function.Supplier<String> pads;

    /** pads: everything a game over there has heard of the controller so far, one line each: "buttons N" or "stick N". */
    Both(String folder, java.util.function.Supplier<String> pads) {
        at = Path.of(folder);
        this.pads = pads;
    }

    JSONObject now() {
        try {
            return new JSONObject(Files.readString(at.resolve("now.json")));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    private int x() {
        return now().optInt("x", -1);
    }

    private int y() {
        return now().optInt("y", -1);
    }

    /** Where the pointer stands, once it does: a busy PC is a little behind. */
    private int rests() throws InterruptedException {
        int was = -1;
        for (int i = 0, same = 0; i < 40 && same < 4; i++) {
            Thread.sleep(50);
            same = x() == was ? same + 1 : 0;
            was = x();
        }
        return was;
    }

    private List<String> log() throws Exception {
        return Files.exists(at.resolve("log")) ? Files.readAllLines(at.resolve("log")) : new ArrayList<>();
    }

    private String since(int n) throws Exception {
        Thread.sleep(350);
        List<String> l = log();
        return String.join(", ", l.subList(Math.min(n, l.size()), l.size()));
    }

    private static void pad(int buttons, int lx, int ly, int rx, int ry, int lt, int rt) {
        Check.shell.sight.pad(buttons, lx, ly, rx, ry, lt, rt);
    }

    private static void none() {
        pad(0, 0, 0, 0, 0, 0, 0);
    }

    private String pressed(int buttons, int lt, int rt) throws Exception {
        int n = log().size();
        pad(buttons, 0, 0, 0, 0, lt, rt);
        Thread.sleep(150);
        none();
        return since(n);
    }

    private String heard(int from) {
        try {
            Thread.sleep(350);
        } catch (InterruptedException e) {
            // then sooner
        }
        return pads.get().substring(from).trim().replace("\n", ", ");
    }

    static String hand() {
        return Check.shell.sight.state().optString("hand");
    }

    /** How bright the picture that came here is around the pointer over there, 0 to 255 at the brightest dot. The window below is black. */
    int bright() throws Exception {
        ByteArrayOutputStream film = new ByteArrayOutputStream();
        Check.fake.glass.film = film;
        Check.shell.sight.blind();
        Thread.sleep(900);
        Check.fake.glass.film = null;
        Files.write(at.resolve("film"), film.toByteArray());
        JSONObject s = Check.shell.sight.state(), n = now();
        int w = s.optInt("w"), h = s.optInt("h");
        new ProcessBuilder("ffmpeg", "-v", "quiet", "-y", "-f", s.optString("codec"), "-i", at.resolve("film").toString(), "-pix_fmt", "gray", "-f", "rawvideo", "/tmp/both.dots").start().waitFor();
        byte[] dots = Files.readAllBytes(Path.of("/tmp/both.dots"));
        int last = dots.length / (w * h) - 1, px = n.optInt("x") * w / Math.max(1, n.optInt("w")), py = n.optInt("y") * h / Math.max(1, n.optInt("h")), most = 0;
        if (last < 0) return -1;
        for (int y = Math.max(0, py - 4); y < Math.min(h, py + 16); y++) for (int x = Math.max(0, px - 4); x < Math.min(w, px + 14); x++) most = Math.max(most, dots[last * w * h + y * w + x] & 255);
        if (most < 100) System.out.println("      " + (last + 1) + " pictures of " + w + "x" + h + ", nothing at " + px + ", " + py + " of it, " + n);
        return most;
    }

    /** hides: over there the pointer goes away by itself when it isn't moved. first: what the controller has to be when it opens. */
    void list(String who, String first, boolean hides) throws Exception {
        System.out.println("--- " + who);
        Check.want("it opens as a " + (first.equals("mouse") ? "mouse" : "controller"), Check.until(() -> hand().equals(first), 4));
        none();
        if (first.equals("pad")) {
            Check.top.ask("sight", "hand", "mouse");
            Check.want("the button on the page: a mouse", hand(), "mouse");
        }
        pad(0, 0, 0, FULL, FULL, 0, 0);                 // not the upper left corner: there KDE shows all windows
        Thread.sleep(2500);
        pad(0, 0, 0, -FULL, -FULL, 0, 0);
        Thread.sleep(300);
        none();
        rests();
        int x = x(), y = y();
        Check.want("the stick brings the pointer from the corner into the picture: " + x + ", " + y, x > 500 && y > 300 && x < now().optInt("w") - 100 && y < now().optInt("h") - 100);
        int bright = bright();
        Check.want("and it's to be seen here: " + bright, bright > 150);
        pad(0, 0, 0, -FULL, 0, 0, 0);
        Thread.sleep(400);
        none();
        rests();
        int way = x - x();
        Check.want("to the left in 0.4 s: " + way + " points, straight", way > 250 && way < 900 && Math.abs(y() - y) < 4);
        x = rests();
        Thread.sleep(400);
        Check.want("let go of, it stands", x(), x);
        pad(LB, 0, 0, FULL, 0, 0, 0);
        Thread.sleep(400);
        none();
        rests();
        Check.want("with LB held slow: " + (x() - x), x() - x > 20 && x() - x < way / 2);
        x = x();
        pad(0, 0, 0, (int) (FULL * .35), 0, 0, 0);
        Thread.sleep(400);
        none();
        rests();
        Check.want("a stick that is only pushed a little: " + (x() - x), x() - x > 3 && x() - x < way / 5);

        Check.want("B is a left click", pressed(B, 0, 0), "press 1, release 1");
        Check.want("RT is one, too", pressed(0, 0, 255), "press 1, release 1");
        Check.want("X is a right click", pressed(X, 0, 0), "press 3, release 3");
        Check.want("LT is one, too", pressed(0, 255, 0), "press 3, release 3");
        int n = log().size();
        x = x();
        pad(B, 0, 0, 0, 0, 0, 0);
        pad(B, 0, 0, FULL, 0, 0, 0);
        Thread.sleep(250);
        pad(B, 0, 0, 0, 0, 0, 0);
        Check.want("B held: it's pulled along", since(n).equals("press 1") && x() > x + 100 && now().optInt("down") == 1);
        none();
        Check.want("and dropped", since(n), "press 1, release 1");
        n = log().size();
        pad(0, 0, -FULL, 0, 0, 0, 0);
        Thread.sleep(400);
        none();
        String up = since(n);
        n = log().size();
        pad(0, 0, FULL, 0, 0, 0, 0);
        Thread.sleep(400);
        none();
        String down = since(n);
        Check.want("the left stick scrolls up and down: " + up.split(",").length + " and " + down.split(",").length + " notches", up.matches("press 4(, press 4){2,9}") && down.matches("press 5(, press 5){2,9}"));
        int[][] keys = {{A, 28}, {SELECT, 1}, {1 << 11, 103}, {1 << 12, 108}, {1 << 13, 105}, {1 << 14, 106}};
        List<String> wrong = new ArrayList<>();
        for (int[] k : keys) if (!pressed(k[0], 0, 0).equals("key " + k[1] + ", let go " + k[1])) wrong.add("" + k[1]);
        Check.want("A is Enter, SELECT Escape, the D-pad the arrows", wrong.toString(), "[]");
        n = log().size();
        pad(1 << 12, 0, 0, 0, 0, 0, 0);
        Thread.sleep(1500);
        none();
        String held = since(n);
        int times = held.split("(?<!go )108", -1).length - 1;
        Check.want("held it goes on by itself, as on any keyboard: " + times + " times in 1.5 s", times > 8 && held.endsWith("let go 108"));
        wrong.clear();
        for (int code : new int[] {59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 87, 88}) {
            n = log().size();
            Check.shell.sight.key(code, true);
            Check.shell.sight.key(code, false);
            if (!since(n).equals("key " + code + ", let go " + code)) wrong.add("" + code);
        }
        Check.want("F1 to F12 arrive as what they are", wrong.toString(), "[]");
        Check.low.clear();
        n = log().size();
        pad(Y, 0, 0, 0, 0, 0, 0);
        none();
        Check.want("Y brings the keyboard on the lower screen", Check.until(() -> Check.low.all("keyboard").size() == 1, 2) && since(n).isEmpty());
        Check.low.tell("steer", "what", "text", "text", "hi");
        String typed = since(n);
        Check.want("and what is typed there arrives: " + typed, !typed.isEmpty());
        n = log().size();
        pad(START, 0, 0, 0, 0, 0, 0);
        Thread.sleep(120);
        none();
        Check.want("START tapped: nothing", since(n), "");

        int from = pads.get().length();
        pad(B, 0, 0, FULL, 0, 0, 0);
        Thread.sleep(200);
        pad(B | START, 0, 0, FULL, 0, 0, 0);
        none();
        Thread.sleep(200);
        n = log().size();
        pad(B, 0, 0, FULL, 0, 0, 0);
        Thread.sleep(200);
        Check.top.ask("sight", "hand", "pad");
        x = rests();
        Check.want("a controller again while B and the stick are held: the button is let go of", since(n), "press 1, release 1");
        Check.want("the pointer stands, and no game has heard of any of it", x() == x && heard(from).isEmpty());
        none();
        pad(A, 0, 0, FULL, 0, 0, 0);
        String game = heard(from);
        Check.want("now the game has its controller: " + game, game.contains("buttons 1") && game.contains("stick 32767"));
        none();
        Check.want("and the mouse does nothing any more", x() == x && since(n).equals("press 1, release 1"));
        from = pads.get().length();
        pad(START, 0, 0, 0, 0, 0, 0);
        Thread.sleep(120);
        none();
        game = heard(from);
        Check.want("START tapped is a START: " + game, game.startsWith("buttons 128") && game.contains("buttons 0"));
        from = pads.get().length();
        pad(START, 0, 0, 0, 0, 0, 0);
        Check.want("START held: a mouse", Check.until(() -> hand().equals("mouse"), 2));
        none();
        Check.want("and no START for the game", !heard(from).contains("128"));
        from = pads.get().length();
        pad(START, 0, 0, 0, 0, 0, 0);
        Check.want("held once more: a controller", Check.until(() -> hand().equals("pad"), 2));
        none();
        pad(LB, 0, 0, 0, 0, 0, 0);
        game = heard(from);
        Check.want("it is the same one, it never was unplugged: " + game, game.equals("buttons 16"));
        none();
        if (hides) {
            Thread.sleep(3500);
            bright = bright();
            Check.want("and the pointer has gone from the picture: " + bright, bright >= 0 && bright < 60 && !now().optBoolean("seen", true));
        }
    }
}
