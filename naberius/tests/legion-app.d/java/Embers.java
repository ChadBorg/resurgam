package org.resurgam.legion;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.json.JSONObject;

/** His fire in the rings round the sticks: a pretend folder in place of /sys, and one check for every rule. What a zone was told last stands in its file, everything that was ever told in Told. */
final class Embers {
    static final String THEIRS = "#ff3a0f00,#ff3a0f00", HERS = "1-41:11:0:255 2-41:11:0:255 1-41:11:0:255 2-41:11:0:255", BLACK = "1-0:0:0:255 2-0:0:0:255 1-0:0:0:255 2-0:0:0:255";

    /** The device: what its maker has written down, what the app keeps, and every line with its time and its thread. */
    static final class Told implements Fire.Home {
        final Map<String, String> made = new ConcurrentHashMap<>(), kept = new ConcurrentHashMap<>();
        final List<String> logs = new ArrayList<>(), lines = new ArrayList<>(), by = new ArrayList<>();
        final List<Double> when = new ArrayList<>();
        final List<JSONObject> shown = new ArrayList<>();
        final File at;
        double now = 1000;
        int changes, asked;                             // asked: how often somebody wanted to know about the other app

        Told(File at) throws IOException {
            this.at = at;
            for (String side : new String[] {"l", "r"}) {
                File f = new File(at, "sn3112" + side + "/led/brightness");
                f.getParentFile().mkdirs();
                f.setWritable(true);
                Files.write(f.toPath(), new byte[0]);
            }
            made.put("joystick_led_light_picker_color", THEIRS);
            made.put("joystick_light_enabled", "1,1");
            made.put("led_light_brightness_percent", "0.7");
        }

        @Override public String made(String name) {
            if (name.equals("other")) asked++;
            return made.get(name);
        }

        @Override public String kept(String name) {
            return kept.getOrDefault(name, "");
        }

        @Override public void keep(String name, String value) {
            kept.put(name, value);
        }

        @Override public void log(String words) {
            logs.add(words);
        }

        @Override public void shown(JSONObject what) {
            shown.add(what);
        }

        @Override public void changed() {
            changes++;
        }

        /** The device with somebody who writes down what it's told. */
        Rings rings() {
            return new Rings(at, this) {
                @Override void line(int side, String words) throws IOException {
                    super.line(side, words);
                    synchronized (lines) {
                        lines.add(side + " " + words.trim());
                        when.add(now);
                        by.add(Thread.currentThread().getName());
                    }
                }
            };
        }

        /** What the four zones were told last: the two of the left ring, the two of the right one. */
        String last() {
            String[] out = {"-", "-", "-", "-"};
            synchronized (lines) {
                for (String l : lines) out[(l.charAt(0) - '0') * 2 + l.charAt(2) - '1'] = l.substring(2);
            }
            return String.join(" ", out);
        }

        int count() {
            synchronized (lines) {
                return lines.size();
            }
        }

        String file(String side) throws IOException {
            return new String(Files.readAllBytes(new File(at, "sn3112" + side + "/led/brightness").toPath()), StandardCharsets.UTF_8);
        }

        int[] rgb(int zone) {
            String[] p = last().split(" ")[zone].replaceAll("^.-", "").split(":");
            return p.length < 3 ? new int[] {0, 0, 0} : new int[] {Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])};
        }

        double light(int zone) {
            return light(rgb(zone));
        }

        static double light(int[] c) {
            return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255;
        }
    }

    static void want(String what, Object got, Object right) {
        Check.want(what, got, right);
    }

    static void want(String what, boolean ok) {
        Check.want(what, ok);
    }

    /** Lets the fire burn for so many ms, by the clock of the test. each: what happens before every round, or null. */
    static void burn(Told t, Fire f, double ms, java.util.function.DoubleConsumer each) {
        for (double end = t.now + ms; t.now < end; ) {
            if (each != null) each.accept(t.now);
            double wait = f.turn(t.now);
            t.now += wait < 0 || wait > 20 ? 10 : Math.max(1, wait);
        }
    }

    /** What the left ring shows every so many ms. */
    static List<int[]> watch(Told t, Fire f, double ms, double every) {
        List<int[]> out = new ArrayList<>();
        looks = 0;
        double next = t.now;
        for (double end = t.now + ms; t.now < end; t.now = next += every) {
            while (due <= t.now) {
                double wait = f.turn(t.now);
                looks++;
                due = wait < 0 ? t.now + 50 : t.now + Math.max(1, wait);
            }
            out.add(t.rgb(1));
        }
        due = 0;
        return out;
    }

    private static double due;
    static int looks;

    /** How large a step is for an eye that weighs the three lamps so. */
    static double step(int[] a, int[] b, double r, double g, double bl) {
        double x = r * a[0] + g * a[1] + bl * a[2], y = r * b[0] + g * b[1] + bl * b[2];
        return Math.abs(x - y) / Math.max(x, y);
    }

    /** As bright as this lamp looks on a picture of it, 0 to 255. */
    static double seen(double lamp) {
        double v = lamp / 255;
        return 255 * (v > .0031308 ? 1.055 * Math.pow(v, 1 / 2.4) - .055 : 12.92 * v);
    }

    static double weight(int[] c) {
        return .17 * c[0] + .87 * c[1] + .18 * c[2];
    }

    static int[] rgb(int c) {
        return new int[] {c >> 16, c >> 8 & 255, c & 255};
    }

    /** How far this colour is from every one these fires can have, in degrees: khaki lies between orange and green, and nothing burns like that. */
    static double foreign(Fire f, int[] c, String... fires) {
        double best = 90, long_ = Math.sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2]);
        for (String fire : fires) for (double v = .226; v < 2.1; v += .02) {
            double[] g = f.glow(fire, v);
            double dot = (g[0] * c[0] + g[1] * c[1] + g[2] * c[2]) / long_ / Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]);
            best = Math.min(best, Math.toDegrees(Math.acos(Math.min(1, dot))));
        }
        return best;
    }

    /** How many lines there were at most within any second. */
    static int crowd(Told t) {
        int most = 0;
        for (int i = 0, k = 0; i < t.when.size(); i++) {
            while (t.when.get(i) - t.when.get(k) >= 1000) k++;
            most = Math.max(most, i - k + 1);
        }
        return most;
    }

    /** How long that thread has worked, in ns. */
    static long work(String thread) {
        java.lang.management.ThreadMXBean all = java.lang.management.ManagementFactory.getThreadMXBean();
        long sum = 0;
        for (java.lang.management.ThreadInfo i : all.getThreadInfo(all.getAllThreadIds())) if (i != null && i.getThreadName().equals(thread)) sum += Math.max(0, all.getThreadCpuTime(i.getThreadId()));
        return sum;
    }

    static JSONObject candles(double l, double r) {
        return Text.object("l", l, "r", r);
    }

    static JSONObject with(JSONObject o, Object... pairs) {
        Text.put(o, pairs);
        return o;
    }

    private static org.json.JSONArray two(double a, double b) {
        return new org.json.JSONArray(java.util.Arrays.asList(a, b));
    }

    // ---------------------------------------------------------------- the device

    static void rings(File at) throws Exception {
        Told t = new Told(new File(at, "a"));
        Rings r = t.rings();
        want("the rings are there", r.there());
        want("and nothing is written by that", t.count(), 0);
        r.put(0x010203, 0x0a0b0c);
        want("two lights: each ring is one, so both of its zones are told the same", t.last(), "1-1:2:3:255 2-1:2:3:255 1-10:11:12:255 2-10:11:12:255");
        want("a file is opened, written and closed for each line", t.file("l"), "2-1:2:3:255\n");
        want("that they're ours is kept before anything is written", t.kept.get("lit"), "1");
        int n = t.count();
        r.put(0x010203, 0x0a0b0d);
        want("only the one that has changed is told", t.count() - n, 2);
        for (int[] no : new int[][] {{-1, 0}, {0, 0x1000000}, {0, 0, 0}, {0}, null}) {
            n = t.count();
            boolean refused = false;
            try {
                r.put(no);
            } catch (IllegalArgumentException e) {
                refused = true;
            }
            want("a colour that is none is refused, and nothing of it written", refused && t.count() == n);
        }
        r.back(false);
        want("the owner's own colour is back, as dark as they have it", t.last(), HERS);
        want("and nothing is ours any more", t.kept.get("lit"), "");
        n = t.count();
        r.back(false);
        want("given back once", t.count(), n);

        // a crash: the next one that begins puts it right, before anything else
        r.put(1, 3);
        t.made.put("joystick_led_light_picker_color", "#FF102030, #FF405060");
        t.made.put("led_light_brightness_percent", "1");
        Rings next = t.rings();
        want("nothing is given back before it's asked for", t.last(), "1-0:0:1:255 2-0:0:1:255 1-0:0:3:255 2-0:0:3:255");
        next.begin();
        want("after a crash the next start puts it right, left and right each its own", t.last(), "1-16:32:48:255 2-16:32:48:255 1-64:80:96:255 2-64:80:96:255");
        want("and only once", t.kept.get("lit"), "");
        n = t.count();
        t.rings().begin();
        want("where nothing was ours nothing is written", t.count(), n);

        // the screen goes off
        next.put(1, 3);
        next.back(true);
        want("in the dark they're dark", t.last(), BLACK);
        want("but it's kept that the owner's colour isn't back yet", t.kept.get("lit"), "1");
        next.back(false);
        want("with the light it comes back", t.last(), "1-16:32:48:255 2-16:32:48:255 1-64:80:96:255 2-64:80:96:255");

        // the app falls over: whoever catches that says it from any thread, and it mustn't wait for a lock
        next.put(1, 3);
        Thread holds = new Thread(() -> {
            synchronized (next) {
                try {
                    Thread.sleep(3000);
                } catch (InterruptedException e) {
                    // that was it
                }
            }
        });
        holds.start();
        Thread.sleep(50);
        long from = System.nanoTime();
        next.falls();
        want("falling over, it gives back without waiting for anybody", (System.nanoTime() - from) / 1e6 < 1000 && t.last().equals("1-16:32:48:255 2-16:32:48:255 1-64:80:96:255 2-64:80:96:255"));
        holds.interrupt();
        holds.join();

        // switched off in the maker's menu
        Told off = new Told(new File(at, "b"));
        off.made.put("joystick_light_enabled", "0,0");
        Rings o = off.rings();
        o.put(1, 3);
        o.back(false);
        want("switched off by the owner: never touched", off.count(), 0);
        off.made.put("joystick_light_enabled", "1,0");
        want("somebody looks again when the menu has changed", o.owns());
        o.put(1, 3);
        want("only the left one is on, so only the left one burns", off.last(), "1-0:0:1:255 2-0:0:1:255 - -");
        off.made.put("joystick_light_enabled", "0,0");
        want("switched off while it burns", o.owns());
        o.put(5, 7);
        want("it goes out", off.last(), "1-0:0:0:255 2-0:0:0:255 - -");
        n = off.count();
        o.put(7, 7);
        want("and stays out", off.count(), n);
        off.made.put("joystick_light_enabled", "1,1");
        off.made.put("joystick_led_light_picker_color", "#ff0000ff");
        o.owns();
        o.put(5, 7);
        want("the menu may have written over it: both once more", off.count(), n + 4);
        want("nothing new in the menu, nothing to do", !o.owns());
        o.back(false);
        want("one colour stands for both, and it's the new one that comes back", off.last(), "1-0:0:179:255 2-0:0:179:255 1-0:0:179:255 2-0:0:179:255");

        // no such device, or one that doesn't say what the owner had there
        for (String what : new String[] {"no file", "no colour", "nonsense", "no switch", "no brightness"}) {
            Told none = new Told(new File(at, what.replace(' ', '-')));
            if (what.equals("no file")) new File(none.at, "sn3112r/led/brightness").delete();
            if (what.equals("no colour")) none.made.remove("joystick_led_light_picker_color");
            if (what.equals("nonsense")) none.made.put("joystick_led_light_picker_color", "red,blue");
            if (what.equals("no switch")) none.made.remove("joystick_light_enabled");
            if (what.equals("no brightness")) none.made.put("led_light_brightness_percent", "7o");
            Rings q = none.rings();
            q.begin();
            want(what + ": what can't be given back isn't taken", !q.there());
            q.put(1, 3);
            q.back(false);
            want(what + ": nothing written, nothing said", none.count() + none.logs.size(), 0);
            want(what + ": and no file made that wasn't there", new File(none.at, "sn3112r/led/brightness").exists(), !what.equals("no file"));
        }
        // the files are shut later on
        Told shut = new Told(new File(at, "shut"));
        Rings q = shut.rings();
        q.put(1, 3);
        for (String side : new String[] {"l", "r"}) {
            File f = new File(shut.at, "sn3112" + side + "/led/brightness");
            Files.delete(f.toPath());
            f.mkdir();                                  // nobody can write into that, not even root
        }
        q.put(5, 7);
        want("the files are shut: it's over, without a fall", !q.there());
        q.put(9, 9);
        q.back(false);
        want("and it's in the log once", shut.logs.size(), 1);
    }

    // ---------------------------------------------------------------- what burns in them

    /** The other app that colours them is stopped, taken off, started again; and what the fire says about why it burns or doesn't. */
    private static void beside(File at) throws IOException {
        Fire f;
        // It's stopped or taken off while Legion has the buttons all the time: on a device with a focus for each of its two screens nothing says so but one of our windows that comes up
        for (String how : new String[] {"stopped", "taken off"}) for (boolean later : new boolean[] {false, true}) {
            String what = "Bifrost is " + how + (later ? ", after \"Not now\"" : "");
            Told ends = new Told(new File(at, how + later));
            ends.made.put("other", "1");
            f = fire(ends);
            burn(ends, f, 1000, cave(f, 16));
            if (later) f.set(Text.object("card", "seen"));
            if (how.equals("stopped")) ends.made.put("other", "");
            else ends.made.remove("other");
            int asked = ends.asked;
            burn(ends, f, 3000, cave(f, 16));
            want(what + ": nobody looks all the time", ends.asked + " " + ends.count(), asked + " 0");
            int told = ends.changes;
            f.looks();
            burn(ends, f, 500, cave(f, 16));
            want(what + ": one of our windows comes up, and it burns", f.set().optBoolean("on") && !f.set().optBoolean("other") && ends.count() > 0);
            want(what + ": and the page hears of it", ends.changes > told);
            f.looks();
            burn(ends, f, 500, cave(f, 16));
            want(what + ": a look that finds nothing new changes nothing", f.set().optBoolean("on") && f.set().optString("why").isEmpty());
            ends.made.put("other", "1");
            f.looks();
            burn(ends, f, 1000, null);
            want(what + ", and later started again: the owner's colour, and it says why", ends.last() + " " + f.set().optBoolean("on") + " " + f.set().optString("why"), HERS + " false other");
        }

        // Nothing at all happens to our windows, and nobody pressed "Show me Bifrost". Then it looks by itself, but calmly: it may have to wait all evening
        for (String how : new String[] {"stopped", "taken off"}) {
            Told calm = new Told(new File(at, "calm" + how));
            calm.made.put("other", "1");
            f = fire(calm);
            burn(calm, f, 1000, null);
            int asked = calm.asked, rounds = 0;
            for (double end = calm.now + 600000; calm.now < end; rounds++) {          // as its own thread does it: asleep until the next round
                double wait = f.turn(calm.now);
                if (wait < 0) break;                    // for ever, unless somebody wakes it
                calm.now += Math.max(1, Math.ceil(wait));
            }
            want("Bifrost is there for ten minutes: one look every ten seconds, no round more, nothing written (" + (calm.asked - asked) + " looks, " + rounds + " rounds)", calm.asked - asked >= 55 && calm.asked - asked <= 61 && rounds <= 62 && calm.count() == 0);
            if (how.equals("stopped")) calm.made.put("other", "");
            else calm.made.remove("other");
            int told = calm.changes;
            burn(calm, f, 10500, null);
            want("Bifrost is " + how + " and nobody says so: it burns within ten seconds", f.set().optBoolean("on") + " " + f.set().optBoolean("other") + " " + f.set().optString("why") + " " + (calm.count() > 0), "true false  true");
            want("and the page hears of it", calm.changes > told);
            asked = calm.asked;
            burn(calm, f, 60000, null);
            want("it burns, so nobody looks any more", calm.asked, asked);
        }
        for (String why : new String[] {"away", "off", "on"}) {
            Told not = new Told(new File(at, "not" + why));
            not.made.put("other", "1");
            f = fire(not);
            burn(not, f, 1000, null);
            if (why.equals("away")) f.front(false, false);
            else f.set(Text.object("on", why.equals("on")));
            burn(not, f, 1000, null);
            int asked = not.asked;
            burn(not, f, 60000, null);
            want("Bifrost is there, " + (why.equals("away") ? "and something else is in front" : "and the owner has said " + why + " themselves") + ": nothing waits for it, so nobody looks", not.asked, asked);
            if (!why.equals("away")) continue;
            not.made.put("other", "");
            f.front(true, false);
            burn(not, f, 500, null);
            want("it was stopped meanwhile: back in Legion it burns at once", f.set().optBoolean("on") && not.count() > 0);
        }

        // "Show me Bifrost": for five minutes it looks every second, as long as Legion is in front
        Told trip = new Told(new File(at, "trip"));
        trip.made.put("other", "1");
        f = fire(trip);
        burn(trip, f, 1000, null);
        f.expects();
        int asked = trip.asked;
        burn(trip, f, 10000, null);
        want("the owner is at Bifrost's page: it looks every second", trip.asked - asked >= 9 && trip.asked - asked <= 11);
        f.front(false, false);
        burn(trip, f, 100, null);
        asked = trip.asked;
        burn(trip, f, 10000, null);
        want("not while something else is in front", trip.asked, asked);
        f.front(true, false);
        burn(trip, f, 300000, null);
        asked = trip.asked;
        burn(trip, f, 20000, null);
        want("and not for ever: then calmly again", trip.asked - asked >= 1 && trip.asked - asked <= 3);
        f.expects();
        burn(trip, f, 3000, null);
        trip.made.put("other", "");
        burn(trip, f, 1500, null);
        want("it's stopped there, and none of our windows stirs: it burns within a second", f.set().optBoolean("on") && trip.count() > 0);
        asked = trip.asked;
        burn(trip, f, 10000, null);
        want("then nobody looks any more", trip.asked, asked);

        // Why it burns or doesn't: one line in the log and one word for the page, each time it's different
        Told says = new Told(new File(at, "says"));
        f = fire(says);
        String burns = "rings: his fire burns";
        String[][] whys = {{"", burns}, {"off", "rings: no fire, it's switched off in Legion"}, {"", burns}, {"menu", "rings: no fire, both are switched off in the maker's own menu"}, {"", burns},
            {"battery", "rings: no fire, the battery is nearly empty or is being saved"}, {"", burns}, {"away", "rings: no fire, Legion isn't in front or the screen is off"}, {"", burns},
            {"own", "rings: no fire, nobody can read what the owner has there, so it couldn't be given back"}, {"", burns}};
        for (int i = 0; i < whys.length; i++) {
            boolean back = i % 2 == 0;
            int told = i == 0 ? -1 : says.changes;
            if (i == 1 || i == 2) f.set(Text.object("on", back));
            if (i == 3 || i == 4) says.made.put("joystick_light_enabled", back ? "1,1" : "0,0");
            if (i == 5 || i == 6) f.spare(!back);
            if (i == 7 || i == 8) f.front(back, false);
            if (i == 9) says.made.remove("led_light_brightness_percent");
            if (i == 10) says.made.put("led_light_brightness_percent", "0.7");
            if (i > 0) f.owns();
            burn(says, f, 3000, cave(f, 19));
            want("why, " + i + ": " + whys[i][1], f.set().optString("why") + " " + says.logs.size() + " " + (says.logs.isEmpty() ? "" : says.logs.get(says.logs.size() - 1)), whys[i][0] + " " + (i + 1) + " " + whys[i][1]);
            want("and the page hears of it", says.changes > told);
        }
        says.made.put("other", "1");
        f.looks();
        burn(says, f, 1000, null);
        want("the owner has said on, so the other app doesn't put it out", f.set().optString("why") + says.logs.size(), "" + whys.length);
        Told beside = new Told(new File(at, "beside"));
        beside.made.put("other", "1");
        f = fire(beside);
        burn(beside, f, 1000, null);
        want("why: the other app", f.set().optString("why") + " " + beside.logs, "other [rings: no fire, Bifrost is on this device and may colour them]");
        f.set(Text.object("on", false));
        burn(beside, f, 1000, null);
        want("switched off by the owner beside it: then that is why, and it won't light itself", f.set().optString("why"), "off");
        Told shuts = new Told(new File(at, "shuts"));
        f = new Fire(new Rings(shuts.at, shuts) {
            @Override void line(int side, String words) throws IOException {
                throw new IOException("on purpose");
            }
        }, shuts) {
            @Override double now() {
                return shuts.now;
            }
        };
        f.front(true, false);
        burn(shuts, f, 1000, null);
        want("why: the way is shut", String.join(" / ", shuts.logs), "rings: IOException / rings: no fire, this app may not write to them");
        Told never = new Told(new File(at, "never"));
        for (String side : new String[] {"l", "r"}) {
            File there = new File(never.at, "sn3112" + side + "/led/brightness");
            Files.delete(there.toPath());
            there.mkdir();                              // nobody can write into that, not even root
        }
        want("there are rings, but not for us: that is said, too", new Fire(never.rings(), never).start(() -> 0) + " " + never.logs, "false [rings: no fire, this app may not write to them]");
    }

    static Fire fire(Told t) {
        Fire f = new Fire(t.rings(), t) {
            @Override double now() {
                return t.now;
            }
        };
        f.front(true, false);
        return f;
    }

    /** How often a ring went from bright to dark or back, at most, within any second. */
    static int turns(Told t, int zone) {
        List<Double> at = new ArrayList<>();
        double hi = 0, lo = 9;
        int dir = 0;
        for (int i = 0; i < t.lines.size(); i++) {
            String l = t.lines.get(i);
            if ((l.charAt(0) - '0') * 2 + l.charAt(2) - '1' != zone) continue;
            String[] p = l.substring(4).split(":");
            double v = Told.light(new int[] {Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])}), much = Math.max(.02, .28 * Math.max(hi, v));
            hi = Math.max(hi, v);
            lo = Math.min(lo, v);
            if (dir >= 0 && hi - v > much || dir <= 0 && v - lo > much) {
                dir = hi - v > much && dir >= 0 ? -1 : 1;
                hi = lo = v;
                at.add(t.when.get(i));
            }
        }
        int most = 0;
        for (int i = 0; i < at.size(); i++) {
            int n = 0;
            for (int k = i; k < at.size() && at.get(k) - at.get(i) < 1000; k++) n++;
            most = Math.max(most, n);
        }
        return most;
    }

    /** One flame a side, as the cave tells it: slow, and one twentieth up and down (measured there: 5.5 %). */
    /** Half of a letter from the Go has burnt, in his right hand. */
    static org.json.JSONObject letter() {
        return Text.object("l", 1, "r", 1, "more", new org.json.JSONArray(List.of(.2, .9)), "own", new org.json.JSONArray(List.of(1, 1)), "of", "go", "full", .5);
    }

    static java.util.function.DoubleConsumer cave(Fire f, long seed) {
        Random by = new Random(seed);
        double[] v = {1, 1}, next = {0};
        return now -> {
            if (now < next[0]) return;
            next[0] = now + 83;
            for (int i = 0; i < 2; i++) v[i] += (1 - v[i]) * .03 + .014 * by.nextGaussian();
            f.glows(candles(v[0] + .005 * by.nextGaussian(), v[1] + .005 * by.nextGaussian()));
        };
    }

    /** Files on their way: what burns then in the fire of another device. */
    private static void letters(File at) throws Exception {
        // red on red: what comes from the PC would only look like more of the same. So both sink to the last ember first and stay there, then the red comes, on one side and then on the other
        for (boolean back : new boolean[] {false, true}) for (int from : new int[] {0, 14, 17}) {
            Told w = new Told(new File(at, "reds"));
            Fire f = fire(w);
            f.glows(candles(1, 1));
            burn(w, f, 3000 + 1000 * from, null);
            f.flare("send", Text.object("of", "box", "back", back, "over", 900));
            int one = back ? 3 : 1, two = 4 - one, low = 0, longest = 0, firstAt = 0, secondAt = 0;
            double first = 0, second = 0, beside = 0, pale = 0;
            List<int[]> a = new ArrayList<>(), b = new ArrayList<>();
            for (int i = 0; i < 260; i++) {
                burn(w, f, 10, null);
                a.add(w.rgb(one));
                b.add(w.rgb(two));
            }
            for (int i = 0; i < 260; i++) {
                int[] x = a.get(i), y = b.get(i);
                low = Math.max(x[0], y[0]) <= 17 && Math.max(x[1], y[1]) <= 1 ? low + 1 : 0;
                if (i < 80) longest = Math.max(longest, low);
                if (x[2] > 0 && x[0] > first) {
                    first = x[0];
                    firstAt = i;
                }
                for (int[] c : new int[][] {x, y}) if (c[2] > 0) pale = Math.max(pale, seen(Math.max(c[1], c[2])) / seen(c[0]));
            }
            for (int i = firstAt; i < 260; i++) if (b.get(i)[2] > 0 && b.get(i)[0] > second) {
                second = b.get(i)[0];
                secondAt = i;
            }
            for (int i = firstAt - 20; i <= firstAt; i++) if (i >= 0) beside = Math.max(beside, b.get(i)[0]);
            want("red on red, " + (back ? "from the PC" : "to it") + ", " + from + " s after the last step: both down for " + longest * 10 + " ms, then " + Math.round(first) + " at " + firstAt * 10 + " ms beside " + Math.round(beside) + ", then " + Math.round(second) + " at " + secondAt * 10 + " ms, never paler than " + Math.round(100 * pale) + " %",
                longest >= 20 && first > 85 && beside <= 17 && second > 85 && secondAt - firstAt >= 50 && firstAt < 110 && pale < .25);
        }
        double pink = 0;
        Fire red = fire(new Told(new File(at, "pink")));
        for (double v = .226; v < 2.1; v += .02) {
            double[] c = red.glow("box", v);
            pink = Math.max(pink, seen(Math.max(c[1], c[2])) / seen(c[0]));
        }
        want("the PC's red stays red however bright it is, never pink: " + Math.round(100 * pink) + " %", pink < .25);

        // while it breathes a letter begins to burn beside him: the ring doesn't get brighter in its own colour first. It goes down, stays there for a moment, and comes up in the other one
        for (String head : new String[] {"thor", "go", "box"}) for (int after : new int[] {12500, 14500, 16500, 18000}) {
            Told w = new Told(new File(at, "calls")), other = new Told(new File(at, "breathes"));
            Fire f = fire(w), breathes = fire(other);
            for (Fire one : new Fire[] {f, breathes}) one.glows(candles(1, 1));
            burn(w, f, after, null);
            burn(other, breathes, after, null);
            int most = 0, without = 0, down = 0, longest = 0, late = 0;
            double catches = 0, candle = 28;
            boolean turned = false;
            for (int i = 0; i < 300; i++) {
                if (i % 4 == 0) f.glows(with(candles(1 + .01 * (i % 3), 1), "own", two(0, Math.min(1, i / 60.)), "of", head));
                burn(w, f, 10, null);
                burn(other, breathes, 10, null);
                int[] c = w.rgb(3);
                turned = c[2] > 0 || 3 * c[1] > c[0] + 4 || head.equals("box") && c[1] == 0;
                if (turned) break;
                if (longest < 20) most = Math.max(most, c[0]);
                else if (c[0] > 15) {
                    catches = Math.max(catches, weight(c));
                    late++;
                }
                without = Math.max(without, other.rgb(3)[0]);
                longest = Math.max(longest, down = c[0] <= 15 ? down + 1 : 0);
            }
            want("a letter begins to burn " + after + " ms after the last step, " + head + ": up to " + most + " in its own colour, no higher than the breath goes just then without it (" + without + "), then at the bottom for " + longest * 10 + " ms, and there it catches: for " + late * 10 + " ms, at most " + Math.round(100 * catches / candle) + " % of a candle, before it's the other fire", turned && most <= without + 1 && longest >= 20 && catches < .4 * candle && late <= 25);
        }
    }

    static void fire(File at) throws Exception {
        // the same fires as on the screen: only one place may differ from the other by mistake, so they're compared
        String page = new String(Files.readAllBytes(new File(Check.fake.ui, "light.js").toPath()), StandardCharsets.UTF_8);
        for (String head : new String[] {"box", "go", "thor", "candle"}) {
            Matcher m = Pattern.compile(head.equals("candle") ? "CANDLE = \\[([^\\]]*)\\]" : head + ": \\{name: \"\\w+\", tones: \\[([^\\]]*)\\]").matcher(page);
            want("the fire of the " + head + " is the one on the screen", m.find() ? m.group(1).replaceAll("[\" ]", "").replaceAll(",[^,]*$", "") : "", String.join(",", Fire.TONES.get(head)));
        }

        // it burns with the candles
        Told t = new Told(new File(at, "a"));
        Fire f = fire(t);
        f.glows(candles(1, 1));
        burn(t, f, 4000, null);
        double calm = t.light(1);
        want("without blue it's still as orange as it was when the owner saw it and liked it (62:22:2 then, the same hue is 62:20:0), not mustard: " + t.last().split(" ")[1], Math.abs(t.rgb(1)[0] - 62) <= 2 && Math.abs(t.rgb(1)[1] - 20) <= 1 && t.rgb(1)[1] / (double) t.rgb(1)[0] < .34);
        want("it burns like a candle: red most, then a little green, hardly any blue: " + t.last(), t.rgb(1)[0] > 40 && t.rgb(1)[1] > t.rgb(1)[0] / 8 && t.rgb(1)[1] < t.rgb(1)[0] / 2 && t.rgb(1)[2] < t.rgb(1)[1] / 3);
        int n = t.count();
        burn(t, f, 5000, null);
        want("when nothing moves nothing is written", t.count(), n);
        want("and nobody waits for a round, only for the time when it begins to breathe", f.turn(t.now) > 500);
        int before = t.rgb(1)[0];
        f.glows(candles(.6, .6));
        f.turn(t.now);
        want("what begins after a rest begins gently: " + before + ", then " + t.rgb(1)[0], t.rgb(1)[0] < before && t.rgb(1)[0] >= before * .7);          // a round of 50 ms, not the five seconds before it
        f.glows(candles(1, 1));
        f.stirs();
        burn(t, f, 4000, null);
        f.glows(candles(.8, 1));
        burn(t, f, 1500, null);
        want("the left candles duck: the left ring does", t.light(1) < .75 * calm);
        want("and the right one doesn't", Math.abs(t.light(3) - calm) < .02);
        double low = t.light(1);
        f.glows(candles(1.2, 1));
        burn(t, f, 1500, null);
        want("a flame ducks deeper than it leaps", t.light(1) - calm < calm - low && t.light(1) > calm);
        // the candles on the screen go from .86 to 1.18, the lowest and the highest twentieth left out. A real one, filmed for 25 s, gave .57 to 1.16 of its light
        f.glows(candles(.86, 1));
        burn(t, f, 1500, null);
        low = t.light(1) / calm;
        f.glows(candles(1.18, 1));
        burn(t, f, 1500, null);
        want("as deep and as high as a real candle: " + Math.round(100 * low) + " to " + Math.round(100 * t.light(1) / calm) + " %", low > .5 && low < .66 && t.light(1) / calm > 1.08 && t.light(1) / calm < 1.24);
        f.stirs();
        f.glows(with(candles(1, 1), "own", two(.3, .3), "of", "thor"));
        burn(t, f, 3000, null);
        want("a green seal among the candles doesn't turn them yellow: " + t.last(), t.rgb(1)[0] > 2.5 * t.rgb(1)[1]);
        f.glows(with(candles(.8, 1), "own", two(1, 1), "of", "go"));
        burn(t, f, 3000, null);
        want("a letter from the Go burns blue: " + t.last(), t.rgb(3)[2] > 3 * t.rgb(3)[0] && t.rgb(3)[2] > t.rgb(3)[1]);
        f.glows(with(candles(1, 1), "own", two(1, 1), "of", "box"));
        int blue = 0;
        for (int i = 0; i < 60; i++) {
            burn(t, f, 50, null);
            if (t.rgb(3)[2] > t.rgb(3)[0] && t.rgb(3)[0] > 90) blue++;
        }
        want("from one coloured fire to another it goes through the candle's own, never through a mixture", blue == 0 && t.rgb(3)[0] > 5 * t.rgb(3)[2] && t.rgb(3)[0] > 5 * t.rgb(3)[1]);
        for (String no : new String[] {"{}", "{\"l\":9e99,\"r\":\"x\"}", "{\"l\":null,\"own\":[7],\"of\":\"nobody\"}", "{\"l\":[1,1],\"more\":3}", "{\"full\":-3}"}) {
            f.glows(new JSONObject(no));
            burn(t, f, 400, null);
        }
        want("nonsense from the page doesn't put it out", f.there() && t.light(1) > 0);

        // rule 1: given back at once, but softly: from ours to the owner's in half a second, and never through the dark
        burn(t, f, 1000, cave(f, 5));
        double ours = t.light(1), theirs = Told.light(new int[] {41, 11, 0});
        f.front(false, false);
        burn(t, f, 100, null);
        want("somebody else is in front: it has begun to go", !t.last().equals(HERS) && Math.abs(t.light(1) - theirs) < Math.abs(ours - theirs));
        double least = 9;
        for (int i = 0; i < 45; i++) {
            burn(t, f, 10, null);
            least = Math.min(least, t.light(1));
        }
        want("half a second later the owner has their own colour", t.last(), HERS);
        want("and it never went through the dark", least > .85 * Math.min(ours, theirs));
        n = t.count();
        burn(t, f, 5000, cave(f, 6));
        f.flare("send", Text.object("of", "go"));
        burn(t, f, 2000, null);
        want("and nothing more, whatever the page says", t.count(), n);
        f.front(true, false);
        least = 9;
        double jump = 0, was = theirs;
        for (int i = 0; i < 100; i++) {
            burn(t, f, 20, cave(f, 7));
            least = Math.min(least, t.light(1));
            jump = Math.max(jump, Math.abs(t.light(1) - was));
            was = t.light(1);
        }
        want("back again it goes over from the owner's colour, not through the dark and without a jump", least > .5 * theirs && jump < .5 * theirs && !t.last().equals(HERS));
        f.front(false, true);
        f.turn(t.now + 1);
        want("the screen goes off: dark, at once", t.last(), BLACK);
        f.light();
        t.now += 2;
        burn(t, f, 150, null);
        double half = t.light(1);
        burn(t, f, 600, null);
        want("and on again, with somebody else in front: the owner's colour comes up", t.last().equals(HERS) && half < .8 * theirs);
        f.front(true, false);
        burn(t, f, 1000, null);
        f.front(false, true);
        f.turn(t.now + 1);
        t.now += 2;
        f.front(true, false);
        burn(t, f, 100, null);
        half = t.light(1);
        burn(t, f, 2000, null);
        want("off and on with Legion in front: ours comes up", half < .6 * t.light(1) && !t.last().equals(HERS) && t.light(1) > .7 * calm);

        // rule 1, by the real clock and with its own thread
        Told real = new Told(new File(at, "real"));
        Fire g = new Fire(real.rings(), real);
        g.start(() -> System.nanoTime() / 1e6);
        g.front(true, false);
        String me = Thread.currentThread().getName();
        Random by = new Random(3);
        for (int i = 0; i < 60; i++) {
            real.now = System.nanoTime() / 1e6;
            g.glows(candles(.5 + by.nextDouble(), .5 + by.nextDouble()));
            Thread.sleep(33);
        }
        int rounds = real.count();
        want("it burns by itself", rounds > 20);
        want("at most twenty rounds a second, after the half second in which it comes: " + rounds / 4 / 2. + " a second", rounds <= 4 * 50);
        g.front(false, false);
        want("given back within a second", Check.until(() -> real.last().equals(HERS), 1));
        want("never on the thread of whoever tells it something", !real.by.contains(me));
        n = real.count();
        long worked = work("legion-fire");
        Thread.sleep(500);
        want("given back it sleeps: nothing written, no work", real.count() == n && work("legion-fire") - worked < 3e6);
        g.front(true, false);
        g.glows(candles(1, 1));
        Thread.sleep(3000);
        rounds = real.count();
        Thread.sleep(1500);
        want("nothing moves, nothing is written", real.count(), rounds);
        g.end();
        want("ended: given back", Check.until(() -> real.last().equals(HERS), .2));

        // a mistake of ours
        Told slips = new Told(new File(at, "slips"));
        Fire wrong = new Fire(slips.rings(), slips) {
            @Override double turn(double now) {
                double w = super.turn(now);
                if (slips.count() > 8) throw new IllegalStateException("on purpose");
                return w;
            }
        };
        wrong.start(() -> System.nanoTime() / 1e6);
        wrong.front(true, false);
        for (int i = 0; i < 20; i++) {
            wrong.glows(candles(1 + .02 * i, 1));
            Thread.sleep(20);
        }
        want("a mistake of our own: the owner's colour is back, and it stays out", slips.last(), HERS);
        want("and the page hears that there's no fire", !wrong.there() && slips.changes > 0);

        // rule 2 and 3
        Told off = new Told(new File(at, "off"));
        off.made.put("joystick_light_enabled", "0,0");
        f = fire(off);
        burn(off, f, 3000, cave(f, 8));
        want("off in the maker's menu: ours stay off", off.count(), 0);
        off.made.put("joystick_light_enabled", "1,1");
        f.owns();
        burn(off, f, 1000, cave(f, 9));
        want("switched on there, and they burn", off.count() > 0);
        off.made.put("joystick_light_enabled", "0,0");
        f.owns();
        burn(off, f, 1000, cave(f, 9));
        want("switched off there while they burn: dark", off.last(), BLACK);
        Told none = new Told(new File(at, "none"));
        new File(none.at, "sn3112l/led/brightness").delete();
        f = fire(none);
        burn(none, f, 2000, cave(f, 9));
        want("no rings: nothing, not a word", !f.there() && none.count() + none.logs.size() == 0);
        want("and no thread for it", !f.start(() -> 0));

        // the maker's menu has never been opened, so nobody knows the owner's colour yet. Then the owner goes there, with Legion still running
        Told late = new Told(new File(at, "late"));
        String colour = late.made.remove("joystick_led_light_picker_color");
        Fire waits = new Fire(late.rings(), late);
        waits.start(() -> System.nanoTime() / 1e6);
        waits.front(true, false);
        waits.glows(candles(1, 1));
        Thread.sleep(300);
        want("nobody knows the owner's colour: not touched, and the page has no line about it", !waits.there() && late.count() == 0);
        late.made.put("joystick_led_light_picker_color", colour);
        waits.owns();
        want("the owner chooses one while Legion runs: now it burns, without a new start", Check.until(() -> late.count() > 0, 2));
        want("and the page hears of it", waits.there() && late.changes > 0);
        waits.end();
        want("and the colour is given back", Check.until(() -> late.last().equals(HERS), 1));

        // rule 4: over a game
        Told game = new Told(new File(at, "game"));
        f = fire(game);
        burn(game, f, 2000, cave(f, 10));
        double burnt = game.light(1);
        f.look("on");
        burn(game, f, 5000, cave(f, 11));
        n = game.count();
        double ember = game.light(1);
        java.util.function.DoubleConsumer c = cave(f, 12);
        Fire over = f;
        burn(game, f, 20000, now -> {
            c.accept(now);
            if (now % 700 < 12) over.flare(now % 1400 < 700 ? "move" : "send", Text.object("of", "go", "way", "up"));
        });
        want("a look at a game: a low ember", ember < .4 * burnt && ember > 0);
        want("and it doesn't move, whatever happens", game.count(), n);
        want("on its lowest step", game.last(), "1-14:1:0:255 2-14:1:0:255 1-14:1:0:255 2-14:1:0:255");
        // from wherever the breath is just then: it goes down there, and never up first
        for (int after : new int[] {11000, 13000, 14500, 16000}) {
            Told w = new Told(new File(at, "looks"));
            Fire looks = fire(w);
            looks.glows(candles(1, 1));
            burn(w, looks, after, null);
            looks.look("on");
            int[] first = w.rgb(1);
            List<int[]> down = watch(w, looks, 6000, 10);
            want("a look at a game " + after + " ms after the last step: from " + first[0] + " it only sinks, up to " + down.stream().mapToInt(q -> q[0]).max().getAsInt() + ", and ends at the bottom", down.stream().mapToInt(q -> q[0]).max().getAsInt() <= first[0] + 1 && w.rgb(1)[0] == 14);
        }
        f.look("again");
        List<int[]> seen = watch(game, f, 9000, 20);
        int ends = 0, high = seen.get(seen.size() - 1)[0];
        boolean falls = false;
        for (int i = 1; i < seen.size(); i++) {
            falls |= seen.get(i)[0] < seen.get(i - 1)[0] || seen.get(i)[1] > seen.get(i - 1)[1];
            if (!java.util.Arrays.equals(seen.get(i), seen.get(i - 1))) ends = i * 20;
        }
        want("the line to it is lost: it gets redder, once and slowly, up to " + high + " within " + ends + " ms, and then nothing moves", !falls && high > 20 && high < 30 && seen.get(seen.size() - 1)[1] < .05 * high && seen.get(seen.size() - 1)[2] == 0 && ends > 1500 && ends < 6000);
        n = game.count();
        burn(game, f, 20000, cave(f, 15));
        want("not even in twenty seconds", game.count(), n);
        f.look("on");
        burn(game, f, 6000, null);
        want("and is as before when it's back", Math.abs(game.light(1) - ember) < .01);
        f.look("none");
        burn(game, f, 4000, cave(f, 13));
        want("the look is over: it burns again", game.light(1) > .6 * burnt);
        // whoever wants nothing at all over a game
        f.set(Text.object("to", new org.json.JSONArray("[candles,rest,menu,him,looks,files,warns]")));
        burn(game, f, 2000, cave(f, 13));
        want("nothing at all over a game: in Legion itself that changes nothing", game.light(1) > .6 * burnt);
        f.look("on");
        List<int[]> goes = watch(game, f, 1200, 10);
        want("a look: it goes out, but not at once", goes.stream().anyMatch(q -> q[0] > 5 && q[0] < 30) && game.last().equals("1-0:0:0:255 2-0:0:0:255 1-0:0:0:255 2-0:0:0:255"));
        n = game.count();
        burn(game, f, 9000, cave(f, 16));
        f.look("again");
        burn(game, f, 9000, cave(f, 16));
        want("and stays out, also when the line is lost", game.count(), n);
        f.look("none");
        burn(game, f, 3000, cave(f, 13));
        want("back in Legion it burns", game.light(1) > .6 * burnt);
        // the owner's keyboard lies over all of him: then his cave is silent, in whatever moment that was. The ember hangs on him and not on what is drawn
        for (int k = 0; k < 3; k++) {
            Told dim = new Told(new File(at, "covered" + k));
            Fire under = fire(dim);
            burn(dim, under, 2000, cave(under, 17));
            if (k == 0) burn(dim, under, 1500, now -> under.glows(letter()));
            if (k == 1) burn(dim, under, 9000, now -> under.glows(Text.object("l", 1, "r", 1, "asleep", true)));
            if (k == 2) burn(dim, under, 90, now -> under.glows(candles(.4, 1.4)));
            String when = new String[] {"a letter from the Go burns", "he sleeps", "a draught"}[k];
            under.look("on");
            burn(dim, under, 5000, null);
            want("covered while " + when + ": the same small ember, without a word from the cave", dim.last(), "1-14:1:0:255 2-14:1:0:255 1-14:1:0:255 2-14:1:0:255");
            n = dim.count();
            burn(dim, under, 60000, null);
            want("and it stays there", dim.count(), n);
            under.look("again");
            burn(dim, under, 6000, null);
            int[] red = dim.rgb(1);
            want("the line breaks: it gets redder all the same", red[0] > 20 && red[0] < 30 && red[1] < .05 * red[0] && red[2] == 0);
            under.look("on");
            burn(dim, under, 6000, null);
            want("and back", dim.last(), "1-14:1:0:255 2-14:1:0:255 1-14:1:0:255 2-14:1:0:255");
            // The look ends. He moves at once, but it takes a moment until the first word of it is here: what burned before isn'dim there any more, and nothing of it may flash up
            double shown = dim.now;
            under.look("none");
            List<int[]> back = new ArrayList<>();
            java.util.function.DoubleConsumer lives = cave(under, 18);
            while (dim.now < shown + 4000) {
                burn(dim, under, 10, now -> {
                    if (now > shown + 150) lives.accept(now);
                });
                back.add(dim.rgb(1));
                back.add(dim.rgb(2));
            }
            want("the look ends while " + when + ": no other fire in between", back.stream().allMatch(q -> q[0] > q[1] && q[1] >= q[2]));
            want("and it burns again", dim.light(1) > .6 * burnt);
        }
        f.look("on");
        burn(game, f, 2000, null);
        f.front(false, false);
        burn(game, f, 2000, null);
        want("left from there: the owner's colour", game.last(), HERS);

        // rule 5 and 6: everything at once, for a long time
        for (int seed : new int[] {1, 40009, 900001}) {
            Told s = new Told(new File(at, "storm" + seed));
            s.kept.put("firewild", "5");
            s.kept.put("firequick", "3");
            Fire storm = fire(s);
            Random r = new Random(seed);
            String[] all = {"move", "send", "asks", "fails", "lost", "rises"}, heads = {"box", "go", "thor"}, ways = {"up", "down", "left", "right", ""};
            burn(s, storm, 90000, now -> {
                if (r.nextInt(6) == 0) storm.glows(with(candles(2 * r.nextDouble(), 2 * r.nextDouble()), "own", two(r.nextInt(2), r.nextInt(2)), "of", heads[r.nextInt(3)], "more", two(r.nextInt(2), r.nextInt(3)), "full", r.nextInt(9) == 0 ? r.nextDouble() : -1));
                if (r.nextInt(9) == 0) storm.flare(all[r.nextInt(all.length)], Text.object("of", heads[r.nextInt(3)], "way", ways[r.nextInt(5)]));
                if (r.nextInt(200) == 0) storm.look(r.nextBoolean() ? "again" : "none");
                if (r.nextInt(300) == 0) storm.line(r.nextBoolean(), r.nextBoolean());
            });
            int most = 0;
            for (int z = 0; z < 4; z++) most = Math.max(most, turns(s, z));
            boolean deep = false, apart = false;
            for (int i = 0; i < s.lines.size(); i++) {
                String l = s.lines.get(i);
                String[] q = l.substring(4).split(":");
                deep |= Math.max(Integer.parseInt(q[0]), Math.max(Integer.parseInt(q[1]), Integer.parseInt(q[2]))) < 14;
                apart |= l.charAt(2) == '1' && !s.lines.get(i + 1).equals(l.charAt(0) + " 2" + l.substring(3));
            }
            want("nothing that burns goes below the floor of the lamps", !deep);
            want("each ring is one light: its zones are always told the same", !apart);
            want("whatever comes, at most three changes a second between bright and dark: " + most, most <= 3 && most > 0);
            want("and at most thirty rounds a second: " + crowd(s) / 4., crowd(s) <= 4 * 31);
        }
        Told calmly = new Told(new File(at, "calm"));
        f = fire(calmly);
        f.set(Text.object("to", new org.json.JSONArray().put("candles")));
        burn(calmly, f, 60000, cave(f, 14));
        want("a calm fire is nowhere near that: " + turns(calmly, 1) + " and " + crowd(calmly) / 4., turns(calmly, 1) <= 2 && crowd(calmly) <= 4 * 20);

        // nothing hops: whatever comes, while the candles burn, at the bottom of the breath, and while something else still goes on, the light walks there
        for (int wild : new int[] {1, 3, 5}) {
            Told w = new Told(new File(at, "hops"));
            w.kept.put("firewild", "" + wild);
            f = fire(w);
            f.glows(candles(1, 1));
            burn(w, f, 3000, null);
            double worst = 0;
            String what = "";
            for (String[] it : new String[][] {{"move", "down"}, {"move", "up"}, {"move", "left"}, {"move", "right"}, {"send", "go"}, {"send", "thor"}, {"send", "box"}, {"asks", ""}, {"fails", ""}, {"lost", ""}, {"rises", ""}}) for (int from = 0; from < 3; from++) {
                f.stirs();
                burn(w, f, from == 1 ? 15000 : 6000, null);
                if (from == 2) for (int i = 0; i < 4; i++) {
                    f.flare("move", Text.object("way", i % 2 == 0 ? "up" : "down"));
                    burn(w, f, 180, null);
                }
                f.flare(it[0], Text.object("way", it[1], "of", it[1]));
                int[] l = w.rgb(1), r = w.rgb(3);
                for (int i = 0; i < 700; i++) {
                    burn(w, f, 10, null);
                    double one = Math.max(step(l, w.rgb(1), .17, .87, .18), step(r, w.rgb(3), .17, .87, .18));
                    if (one > worst) {
                        worst = one;
                        what = String.join(" ", it) + " " + from + " " + java.util.Arrays.toString(l) + java.util.Arrays.toString(r) + " to " + w.last();
                    }
                    l = w.rgb(1);
                    r = w.rgb(3);
                }
            }
            want("reacting " + wild + " of 5 nothing hops: " + Math.round(100 * worst) + " % at once at most (" + what + ")", worst < .34);
        }

        // from one fire to the other: it sinks in its own colour, turns over where it's less than half as bright as a candle, and rises in the new one. Never khaki, never both rings at once
        for (String head : new String[] {"thor", "go", "box"}) for (String how : new String[] {"a send", "a send out of the breath", "a letter"}) {
            Told w = new Told(new File(at, "turns"));
            f = fire(w);
            f.glows(candles(1, 1));
            burn(w, f, 4000, null);
            double candle = weight(w.rgb(1));
            if (how.endsWith("breath")) burn(w, f, 11000, null);
            if (how.equals("a letter")) f.glows(with(candles(1, 1), "own", two(1, 1), "of", head));
            else f.flare("send", Text.object("of", head, "over", 900));
            int mud = 0, both = 0, clean = 0;
            double bright = 0;
            for (int i = 0; i < 400; i++) {
                if (i == 200 && how.equals("a letter")) f.glows(candles(1, 1));
                burn(w, f, 10, null);
                boolean l = foreign(f, w.rgb(1), "candle", head) > 14, r = foreign(f, w.rgb(3), "candle", head) > 14;
                if (l) {
                    mud++;
                    bright = Math.max(bright, weight(w.rgb(1)));
                }
                if (l && r && how.startsWith("a send")) both++;
                if (foreign(f, w.rgb(1), head) < 8) clean++;
            }
            want(how + ", " + head + ": a colour that is no fire for " + mud * 10 + " ms on the left, at most " + Math.round(bright) + " bright, on both at once for " + both * 10 + " ms, and its own for " + clean * 10 + " ms", mud <= 4 && bright <= .5 * candle && both == 0 && clean >= 25);
        }

        letters(at);

        // several steps close together: the brake makes it wait, and when it lets go it doesn't snap back
        for (String way : new String[] {"left", "right", "up"}) {
            Told w = new Told(new File(at, "waits"));
            f = fire(w);
            f.glows(candles(1, 1));
            burn(w, f, 3000, null);
            f.flare("move", Text.object("way", "up"));
            burn(w, f, 800, null);
            f.flare("move", Text.object("way", way));
            double worst = 0;
            int stood = 0, waited = 0;
            int[][] l = {w.rgb(1), w.rgb(3)};
            for (int i = 0; i < 300; i++) {
                burn(w, f, 10, null);
                int[][] now = {w.rgb(1), w.rgb(3)};
                int side = way.equals("left") ? 1 : 0;
                double one = step(l[side], now[side], .17, .87, .18);
                stood = one == 0 ? stood + 1 : 0;
                if (stood > 20 && i < 70) waited = Math.max(waited, stood);
                if (waited > 20 && i < 130) worst = Math.max(worst, one);
                l = now;
            }
            want("up, then " + way + ": it had to wait " + waited * 10 + " ms, and then goes on softly, " + Math.round(100 * worst) + " % at once at most", waited > 20 && worst < .14);
        }

        // what happens moves it
        Told h = new Told(new File(at, "happens"));
        f = fire(h);
        f.glows(candles(1, 1));
        burn(h, f, 4000, null);
        calm = h.light(1);
        for (String way : new String[] {"down", "up", "left", "right"}) {
            f.flare("move", Text.object("way", way));
            burn(h, f, 110, null);
            double l = h.light(1) / calm, r = h.light(3) / calm;
            want("one step " + way + ", as the candle on the screen: left " + Math.round(100 * l) + " %, right " + Math.round(100 * r) + " %", way.equals("down") ? l > 1.15 && r > 1.15 : way.equals("up") ? l < .85 && r < .85 : way.equals("left") ? l > 1.15 && r < .85 : l < .85 && r > 1.15);
            burn(h, f, 2000, null);
            want("and it stands again", Math.abs(h.light(1) - calm) < .02 && Math.abs(h.light(3) - calm) < .02);
        }
        f.flare("move", Text.object("way", "down"));
        burn(h, f, 500, null);
        double fresh = weight(h.rgb(1));
        f.flare("move", Text.object("way", "down"));
        burn(h, f, 35, null);
        want("a second step soon after begins as softly as the first: " + Math.round(100 * (weight(h.rgb(1)) / fresh - 1)) + " % in its first round", weight(h.rgb(1)) < 1.16 * fresh);
        burn(h, f, 110, null);
        want("and gets as high", h.light(1) > 1.2 * calm);
        burn(h, f, 3000, null);
        f.stirs();
        f.flare("send", Text.object("of", "go", "over", 900));
        double[] top = {0, 0}, when = {0, 0};
        double begun = h.now;
        for (int i = 0; i < 200; i++) {
            burn(h, f, 10, null);
            for (int side = 0; side < 2; side++) if (h.rgb(2 * side + 1)[2] > top[side]) {
                top[side] = h.rgb(2 * side + 1)[2];
                when[side] = h.now - begun;
            }
        }
        want("a send to the Go: blue on the left, then blue on the right: " + java.util.Arrays.toString(when), top[0] > 60 && top[1] > 60 && when[1] - when[0] > 300 && when[1] - when[0] < 800);
        burn(h, f, 3000, null);
        want("and then it's as before", Math.abs(h.light(1) - calm) < .02 && h.rgb(1)[2] < 20 && f.turn(h.now) > 500);
        f.flare("fails", new JSONObject());
        burn(h, f, 1400, null);
        want("something failed: only embers, and they're red", h.light(1) < .2 * calm && h.rgb(1)[1] * 5 <= h.rgb(1)[0]);
        burn(h, f, 5000, null);
        want("then it catches again", Math.abs(h.light(1) - calm) < .02);
        double[] climbs = new double[4];
        for (int i = 0; i < 4; i++) {
            f.glows(with(candles(1, 1), "full", new double[] {.1, .5, .85, 1}[i], "own", two(1, 1), "of", "go", "more", two(.3, 1)));
            burn(h, f, 2500, null);
            climbs[i] = h.light(3);
            want("a letter that burns: more of it where he holds it", h.light(3) > h.light(1));
        }
        want("it catches small, flares, and sinks when it's eaten up: " + java.util.Arrays.toString(climbs), climbs[0] < .5 * climbs[1] && climbs[1] < .8 * climbs[2] && climbs[3] < .85 * climbs[2] && climbs[3] > climbs[1] * .7);
        f.glows(with(candles(1, 1), "full", -1));
        burn(h, f, 4000, null);
        f.spare(true);
        burn(h, f, 600, null);
        want("the battery is nearly empty: given back", h.last(), HERS);
        f.spare(false);
        burn(h, f, 4000, null);
        want("on the charger it burns again", h.light(1) > .8 * calm);
        f.flare("dances", new JSONObject());
        burn(h, f, 500, null);
        want("what it doesn't know it leaves alone", f.there());

        // nothing happens: it breathes, as the owner has seen it and wanted it
        Told b = new Told(new File(at, "breath"));
        f = fire(b);
        f.glows(candles(1, 1));
        burn(b, f, 9900, cave(f, 21));
        f.glows(candles(1, 1));
        burn(b, f, 13000, null);                        // the first one, until it's below
        n = b.count();
        seen = watch(b, f, 28000, 5);
        int changes = (b.count() - n) / 4;
        int highest = seen.stream().mapToInt(q -> q[0]).max().getAsInt(), lowest = seen.stream().mapToInt(q -> q[0]).min().getAsInt();
        want("it breathes between the candle and the last red: " + lowest + " to " + highest, lowest == 14 && highest >= 58 && highest <= 65);
        int[] red = seen.stream().filter(q -> q[0] == 14).findFirst().get();
        want("below it's red, above it's a candle again: " + java.util.Arrays.toString(red), red[1] <= 1 && red[2] == 0 && seen.stream().anyMatch(q -> q[0] > 58 && q[1] > 19));
        List<Double> below = new ArrayList<>();
        for (int i = 0, first = -1; i <= seen.size(); i++) {
            boolean in = i < seen.size() && seen.get(i)[0] <= 15;
            if (in && first < 0) first = i;
            if (!in && first >= 0) {
                below.add((first + i) / 2. * 5);
                first = -1;
            }
        }
        want("one breath takes seven seconds: " + below, below.size() >= 3 && Math.abs(below.get(2) - below.get(1) - 7000) < 150);
        double day = 0, dim = 0;
        boolean green = false;
        for (int i = 1; i < seen.size(); i++) {
            int[] x = seen.get(i - 1), y = seen.get(i);
            day = Math.max(day, step(x, y, .2126, .7152, .0722));
            dim = Math.max(dim, step(x, y, .136, 1.03, .3));
            green |= x[0] < 22 && y[0] < 22 && x[1] != y[1];
        }
        want("no step in it is a jump: " + Math.round(100 * day) + " % by day, " + Math.round(100 * dim) + " % in the dark (as it was shown first: 20 and 28)", day < .09 && dim < .125);
        want("down where it's darkest only the red moves", !green);
        want("what glows has no blue in it, and a candle that stands still has none either: it would come and go in single steps, and the colour with it", seen.stream().noneMatch(q -> q[2] > 0));
        Told hot = new Told(new File(at, "hot"));
        Fire tall = fire(hot);
        int[] most = {0, 0};
        for (double k = .3; k < 1.7; k += .05) {
            tall.glows(candles(k, k));
            burn(hot, tall, 400, null);
            int[] q = hot.rgb(1);
            most[k < 1.01 ? 0 : 1] = Math.max(most[k < 1.01 ? 0 : 1], q[2]);
        }
        want("ducking it has none, and only what shoots up is a little whiter: " + most[1], most[0] == 0 && most[1] > 1);
        want("written only when it changes: " + changes / 28. + " a second", changes / 28. < 24 && changes / 28. > 10);
        want("and only looked at then: " + looks / 28. + " a second", looks / 28. < 30);
        want("in one second never more than " + crowd(b) / 4., crowd(b) <= 4 * 45);
        want("both sticks breathe together, until the owner wants it otherwise", b.last().split(" ")[1], b.last().split(" ")[3]);
        while (b.rgb(1)[0] > 14) watch(b, f, 50, 50);      // it's just below, where hardly anything is written
        watch(b, f, 200, 50);
        double wasRed = b.rgb(1)[0], leap = 0;
        boolean sour = false;
        f.flare("move", Text.object("way", "down"));
        for (int i = 0; i < 60; i++) {
            int[] x = b.rgb(1);
            burn(b, f, 10, null);
            leap = Math.max(leap, step(x, b.rgb(1), .17, .87, .18));
            int[] up = b.rgb(1);
            int down = seen.stream().filter(q -> Math.abs(q[0] - up[0]) <= 1).mapToInt(q -> q[1]).max().orElse(99);       // what the breath had on its way at the same red
            sour |= up[1] > down + 2 && up[0] < 45;
        }
        want("and it goes up as it came down, red first and then orange", !sour);
        want("it catches, it isn't switched on: " + Math.round(100 * leap) + " % at once at most", leap < .35);
        want("somebody is there: a candle again within half a second, from " + wasRed + " to " + b.rgb(1)[0], b.rgb(1)[0] > 55);
        burn(b, f, 8000, null);
        want("as long as it's not long ago", Math.abs(b.light(1) - calm) < .02);
        burn(b, f, 6000, null);
        want("and then it breathes again", b.light(1) < .8 * calm);

        // he sleeps: slower, and it doesn't come up as far. The PC is gone: redder, so one can tell them apart
        f.glows(with(candles(1, 1), "asleep", true));
        burn(b, f, 12000, null);
        List<int[]> asleep = watch(b, f, 21000, 5);
        want("he sleeps: it breathes lower", asleep.stream().mapToInt(q -> q[0]).max().getAsInt() < .8 * highest && asleep.stream().mapToInt(q -> q[0]).min().getAsInt() == 14);
        while (b.rgb(1)[0] > 14) watch(b, f, 50, 50);
        f.glows(candles(1, 1));
        burn(b, f, 800, null);
        want("he wakes, so somebody is there: the candle, not the next breath: " + b.rgb(1)[0], b.light(1) > .95 * calm);
        burn(b, f, 6000, null);
        want("and it stays", b.light(1) > .95 * calm);
        f.line(true, false);
        f.line(false, true);
        burn(b, f, 350, null);
        double soon_ = b.light(1), blown = b.now - 350;
        while (b.rgb(1)[0] > 14) burn(b, f, 20, null);
        want("the embers go dark as slowly as the owner has seen it, 1.3 s: " + (b.now - blown) / 1000, b.now - blown > 1150 && b.now - blown < 1700);
        burn(b, f, 2250 - (b.now - blown), null);
        want("the line to the PC is gone: the flame at once, then the embers for two seconds: " + Math.round(100 * soon_ / calm) + " %, " + Math.round(100 * b.light(1) / calm) + " %", soon_ < .6 * calm && b.light(1) < .6 * soon_);
        burn(b, f, 5000, null);
        want("and it catches again: one can still use the Thor", Math.abs(b.light(1) - calm) < .03);
        burn(b, f, 15000, null);
        List<int[]> gone = watch(b, f, 14000, 5);
        want("but as long as the PC doesn't answer the breath is redder", gone.stream().allMatch(q -> q[1] <= .13 * q[0] + 1) && gone.stream().mapToInt(q -> q[0]).max().getAsInt() > 35 && gone.stream().mapToInt(q -> q[0]).min().getAsInt() == 14);
        n = b.count();
        f.line(true, false);
        burn(b, f, 9000, null);
        want("it answers: the candle's colour is back in it", watch(b, f, 7000, 5).stream().anyMatch(q -> q[1] > .3 * q[0]));
        Told dead = new Told(new File(at, "dead"));
        f = fire(dead);
        burn(dead, f, 3000, null);
        calm = dead.light(1);
        f.line(false, true);
        burn(dead, f, 400, null);
        want("it was never there: nothing is blown out", dead.light(1) > .95 * calm);
        f.set(Text.object("to", new org.json.JSONArray().put("candles")));
        burn(dead, f, 1000, null);
        n = dead.count();
        burn(dead, f, 30000, null);
        want("the owner doesn't want it to breathe: it doesn't", dead.count(), n);
        want("and nobody waits for anything", f.turn(dead.now) < 0);

        // every fire at every brightness: it keeps its colour, no step is a jump, and nothing goes below the floor
        for (String it : Fire.TONES.keySet()) {
            for (int bright : new int[] {1, 5, 10}) {
                Told x = new Told(new File(at, "tone"));
                Fire q = new Fire(x.rings(), x);
                q.set(Text.object("bright", bright));
                double worst = 0, back = 0, wrong_ = 0;
                int[] last = null;
                int floor = 255;
                for (int i = 0; i <= 2000; i++) {
                    double[] pure = q.glow(it, .226 * Math.pow(1.6 / .226, i / 2000.));
                    int[] y = rgb(Fire.whole(pure));
                    int s = pure[0] >= pure[1] && pure[0] >= pure[2] ? 0 : pure[1] >= pure[2] ? 1 : 2;
                    floor = Math.min(floor, y[s]);
                    for (int k = 0; k < 3; k++) if (k != s) wrong_ = Math.max(wrong_, Math.abs(y[k] - pure[k]));
                    if (last != null) {
                        worst = Math.max(worst, step(last, y, .17, .87, .18));
                        if (weight(y) < weight(last)) back = Math.max(back, step(last, y, .17, .87, .18));
                    }
                    last = y;
                }
                want("the " + it + " at " + bright + ": steps of " + Math.round(100 * worst) + " % at most, back never more than " + Math.round(100 * back) + " %, begins at " + floor, worst < .08 && back < .06 && floor >= 14 && wrong_ <= .5);
            }
        }

        // the maker writes its own when the screen comes on: whoever writes last is seen
        Told last = new Told(new File(at, "last"));
        f = fire(last);
        f.glows(candles(1, 1));
        burn(last, f, 500, null);
        for (String side : new String[] {"l", "r"}) Files.write(new File(last.at, "sn3112" + side + "/led/brightness").toPath(), Text.bytes("2-58:15:0:255\n"));
        burn(last, f, 4000, null);
        want("the maker wrote over it at the beginning: ours comes back", !last.file("l").startsWith("2-58") && !last.file("r").startsWith("2-58"));
        want("and then nobody waits any more", f.turn(last.now) > 500);
        last.made.put("joystick_led_light_picker_color", "#ff00ff00,#ff00ff00");
        f.owns();
        burn(last, f, 100, null);
        for (String side : new String[] {"l", "r"}) Files.write(new File(last.at, "sn3112" + side + "/led/brightness").toPath(), Text.bytes("2-0:255:0:255\n"));
        burn(last, f, 4000, null);
        want("the owner used the maker's menu meanwhile: ours again", !last.file("l").startsWith("2-0:255"));
        f.front(false, false);
        burn(last, f, 600, null);
        want("and what comes back is the new colour", last.last(), "1-0:179:0:255 2-0:179:0:255 1-0:179:0:255 2-0:179:0:255");

        // the settings
        Told s = new Told(new File(at, "set"));
        f = fire(s);
        want("as it is at the beginning: " + f.set(), f.set().toString(), "{\"on\":true,\"bright\":5,\"hue\":\"auto\",\"wild\":3,\"quick\":2,\"to\":[\"candles\",\"rest\",\"menu\",\"him\",\"looks\",\"files\",\"warns\",\"game\"],\"other\":false,\"card\":false,\"why\":\"\"}");
        f.glows(candles(1, 1));
        burn(s, f, 3000, null);
        calm = s.light(1);
        f.set(Text.object("bright", 1));
        burn(s, f, 1500, null);
        want("darker, at once", s.light(1) < .55 * calm);
        f.set(Text.object("bright", 10));
        burn(s, f, 1500, null);
        want("brighter", s.light(1) > 1.5 * calm);
        for (Object[] hue : new Object[][] {{"blue", 2}, {"violet", 2}, {"gold", 0}, {"ember", 0}}) {
            f.set(Text.object("hue", hue[0]));
            burn(s, f, 2500, null);
            int[] rgb = s.rgb(1);
            int strongest = rgb[0] >= rgb[1] && rgb[0] >= rgb[2] ? 0 : rgb[1] >= rgb[2] ? 1 : 2;
            want("a fire of their own: " + hue[0] + " " + s.last().split(" ")[1], strongest, hue[1]);
        }
        f.glows(with(candles(1, 1), "own", two(1, 1), "of", "go"));
        burn(s, f, 2500, null);
        want("which it keeps, whoever a letter comes from", s.rgb(1)[0] > s.rgb(1)[2]);
        f.set(Text.object("hue", "pink", "bright", 99, "wild", -4, "quick", "x", "to", "nothing"));
        want("nonsense changes nothing", f.set().toString(), "{\"on\":true,\"bright\":10,\"hue\":\"ember\",\"wild\":3,\"quick\":2,\"to\":[\"candles\",\"rest\",\"menu\",\"him\",\"looks\",\"files\",\"warns\",\"game\"],\"other\":false,\"card\":false,\"why\":\"\"}");
        f.glows(candles(1, 1));
        f.set(Text.object("hue", "auto", "to", new org.json.JSONArray().put("menu")));
        burn(s, f, 3000, null);
        n = s.count();
        burn(s, f, 5000, cave(f, 15));
        f.flare("send", Text.object("of", "go"));
        f.flare("fails", new JSONObject());
        burn(s, f, 2000, null);
        want("only what it's to react to", s.count(), n);
        f.flare("move", Text.object("way", "left"));
        burn(s, f, 120, null);
        want("the menu: it leans to the side one goes", s.light(1) > s.light(3) * 1.08);
        f.set(Text.object("on", false));
        f.turn(s.now);
        burn(s, f, 600, null);
        want("off: the owner's colour", s.last(), HERS);
        Fire kept = new Fire(s.rings(), s);
        want("all of it is kept", kept.set().toString(), "{\"on\":false,\"bright\":10,\"hue\":\"auto\",\"wild\":3,\"quick\":2,\"to\":[\"menu\"],\"other\":false,\"card\":false,\"why\":\"off\"}");

        // somebody else who colours them
        Told two = new Told(new File(at, "two"));
        two.made.put("other", "1");
        f = fire(two);
        burn(two, f, 2000, cave(f, 16));
        want("Bifrost may be at it: ours begins switched off, and says why", two.count() == 0 && !f.set().optBoolean("on") && f.set().optBoolean("other"));
        want("one card asks the owner about it", f.set().optBoolean("card"));
        f.set(Text.object("card", "seen"));
        want("once", !f.set().optBoolean("card") && !new Fire(two.rings(), two).set().optBoolean("card"));
        two.made.put("other", "");
        f.front(false, false);
        f.front(true, false);
        burn(two, f, 500, null);
        want("Bifrost was stopped meanwhile, and nobody has said no: it burns", f.set().optBoolean("on") && !f.set().optBoolean("other") && two.count() > 0);
        two.made.put("other", "1");
        f.owns();
        burn(two, f, 100, null);
        f.set(Text.object("on", true));
        burn(two, f, 2000, cave(f, 17));
        want("the owner turns it on all the same: then it's on", two.count() > 0);

        beside(at);

        // the two small rings on the page
        Told p = new Told(new File(at, "page"));
        f = fire(p);
        burn(p, f, 1000, cave(f, 18));
        want("nobody looks at the small rings: nobody is told", p.shown.size(), 0);
        f.watch(true);
        burn(p, f, 1000, cave(f, 19));
        JSONObject told = p.shown.isEmpty() ? new JSONObject() : p.shown.get(p.shown.size() - 1);
        want("they show the very same: " + told, String.valueOf(told.opt("l")) + told.opt("r"), "[" + p.rgb(1)[0] + "," + p.rgb(1)[1] + "," + p.rgb(1)[2] + "][" + p.rgb(3)[0] + "," + p.rgb(3)[1] + "," + p.rgb(3)[2] + "]");
        f.set(new JSONObject("{\"on\":false}"));
        burn(p, f, 800, null);
        told = p.shown.get(p.shown.size() - 1);
        want("switched off: they show the owner's colour, as the real ones do", String.valueOf(told.opt("l")) + told.opt("r"), "[41,11,0][41,11,0]");
        p.made.put("joystick_light_enabled", "0,1");
        f.owns();
        burn(p, f, 200, null);
        told = p.shown.get(p.shown.size() - 1);
        want("and what the maker's menu says", String.valueOf(told.opt("l")) + told.opt("r"), "[0,0,0][41,11,0]");
    }

    private Embers() { }
}
