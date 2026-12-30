package org.resurgam.legion;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * The rings of light round the two sticks of the AYN Thor: two files of the device that any app may write to. Each knows two zones, but each ring is one light (seen on the device: red above and blue below was one colour),
 * so both zones are always told the same.
 * This class can do that and nothing else. What the owner has there from the maker's own menu is theirs: it's read before anything is written, and comes back.
 */
class Rings {
    interface Home {
        /** What the maker of the device has written down about its rings. null: nothing, or nobody may read it. */
        String made(String name);

        String kept(String name);

        void keep(String name, String value);

        void log(String words);
    }

    private static final String[] AT = {"sn3112l/led/brightness", "sn3112r/led/brightness"};
    private static final int NONE = -1;

    private final File[] ways = new File[2];
    private final Home home;
    private final int[] told = {NONE, NONE};                        // left and right
    private volatile int[] own;                                     // the owner's, left and right, as dark as they have it. null: it can't be told
    private volatile boolean[] on = {false, false};
    private volatile boolean ours, shut, fell;

    Rings(File root, Home home) {
        this.home = home;
        for (int i = 0; i < 2; i++) ways[i] = new File(root, AT[i]);
        owns();
    }

    /** Whether the device has them and we may write to them. */
    boolean built() {
        return !shut && ways[0].isFile() && ways[1].isFile() && ways[0].canWrite() && ways[1].canWrite();
    }

    /** Whether the device has them, though nobody may write to them. */
    boolean found() {
        return ways[0].exists() && ways[1].exists();
    }

    /** Whether the maker has shut the way to them meanwhile. */
    boolean shut() {
        return shut;
    }

    /** Whether anybody can say what the owner has there. */
    boolean known() {
        return own != null;
    }

    /** Whether there are rings here, and we could give them back. What can't be given back isn't taken. */
    boolean there() {
        return own != null && built();
    }

    boolean ours() {
        return ours;
    }

    /** Whether the owner has at least one of them switched on. */
    boolean on() {
        return on[0] || on[1];
    }

    /** What the owner has set in the maker's menu, left and right. */
    int[] theirs() {
        int[] own = this.own;
        return new int[] {own != null && on[0] ? own[0] : 0, own != null && on[1] ? own[1] : 0};
    }

    /** At the start: if the one before us fell over with the rings in its hand, they go back first. */
    synchronized void begin() {
        if (home.kept("lit").isEmpty() || !there()) return;
        ours = true;
        back(false);
    }

    /** Looks at the maker's menu again. true: something is different there. Then it may have written over ours, too. */
    synchronized boolean owns() {
        int[] was = own;
        boolean[] before = on;
        String[] colours = split(home.made("joystick_led_light_picker_color"), "#?[0-9a-fA-F]{6}([0-9a-fA-F]{2})?"), sides = split(home.made("joystick_light_enabled"), "[01]"), much = split(home.made("led_light_brightness_percent"), "[01](\\.\\d+)?|\\.\\d+");
        if (colours == null || sides == null || much == null) {
            own = null;
            on = new boolean[] {false, false};
        } else {
            double k = Math.min(1, Double.parseDouble(much[0]));
            own = new int[] {darker(colours[0], k), darker(colours[1], k)};
            on = new boolean[] {sides[0].equals("1"), sides[1].equals("1")};
        }
        boolean other = !java.util.Arrays.equals(was, own) || !java.util.Arrays.equals(before, on);
        if (other) anew();
        return other;
    }

    /** One for the left and one for the right. Is there only one, it stands for both. */
    private static String[] split(String words, String good) {
        if (words == null) return null;
        String[] p = words.trim().split("[,;\\s]+");
        if (p.length < 1 || p.length > 2) return null;
        for (String s : p) if (!s.matches(good)) return null;
        return new String[] {p[0], p[p.length - 1]};
    }

    private static int darker(String colour, double k) {
        String c = colour.substring(colour.length() - 6);
        int out = 0;
        for (int i = 0; i < 6; i += 2) out = out << 8 | (int) Math.round(Integer.parseInt(c.substring(i, i + 2), 16) * k);
        return out;
    }

    /** Two colours, 0xRRGGBB, left and right. Only what is different is written. Where the owner has switched them off they stay dark. */
    synchronized void put(int... colours) {
        if (colours == null || colours.length != 2) throw new IllegalArgumentException("two rings");
        for (int c : colours) if (c < 0 || c > 0xffffff) throw new IllegalArgumentException("no colour");
        if (!there()) return;
        for (int i = 0; i < 2; i++) {
            if (!on[i] && told[i] == NONE) continue;
            if (!ours) {
                ours = true;
                home.keep("lit", "1");                  // before the first one: whoever comes after a fall has to know
            }
            tell(i, on[i] ? colours[i] : 0);
        }
    }

    /** The owner has them again. dark: the screen is off, so they're only dark, and their colour comes with the light. */
    synchronized void back(boolean dark) {
        if (!ours) return;
        boolean lit = !home.kept("lit").isEmpty();
        if (own != null) for (int i = 0; i < 2; i++) if (lit && on[i] || told[i] != NONE) tell(i, dark || !on[i] ? 0 : own[i]);
        if (dark && !shut) return;
        ours = false;
        home.keep("lit", "");
        java.util.Arrays.fill(told, NONE);
    }

    /** The app falls over just now: whoever says it can't wait for anybody. That it was ours stays written down, the next start looks after it once more. */
    void falls() {
        int[] own = this.own;
        fell = true;
        if (!ours || shut || own == null) return;
        try {
            for (int n = 0; n < 2; n++) {               // twice: a line of ours may have been on its way
                for (int i = 0; i < 4; i++) if (on[i / 2]) line(i / 2, words(1 + i % 2, own[i / 2]));
                if (n == 0) Thread.sleep(4);
            }
        } catch (IOException | RuntimeException | InterruptedException e) {
            // more can't be done here
        }
    }

    /** The maker may have written over it, as it does when the screen comes on: whoever writes last is seen. So the next ones are told even if they're the same. */
    synchronized void anew() {
        if (ours) for (int i = 0; i < 2; i++) if (on[i]) told[i] = NONE;
    }

    private void tell(int side, int colour) {
        if (shut || fell || told[side] == colour) return;
        try {
            for (int zone = 1; zone < 3; zone++) line(side, words(zone, colour));
            told[side] = colour;
        } catch (IOException e) {
            shut = true;                                // the maker has shut the way: then there is no fire, and nothing else is wrong
            home.log("rings: " + e.getClass().getSimpleName());
        }
    }

    /** The last number does nothing: darker is a smaller colour. */
    private static String words(int zone, int c) {
        return zone + "-" + (c >> 16) + ":" + (c >> 8 & 255) + ":" + (c & 255) + ":255\n";
    }

    /** Opened, written in one go and closed for each zone: that is how it was tried on the device. */
    void line(int side, String words) throws IOException {
        try (FileOutputStream to = new FileOutputStream(ways[side])) {
            to.write(words.getBytes(StandardCharsets.US_ASCII));
        }
    }
}
