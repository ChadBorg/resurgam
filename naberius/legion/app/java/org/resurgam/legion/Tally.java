package org.resurgam.legion;

import java.util.Locale;

/**
 * What one look came to, in one line for the log: what was asked for, what came, how much of it was seen, and how late. So a slow line, a slow chip and a
 * screen on which simply nothing moved can be told apart afterwards. No names of files, no addresses. From any thread.
 */
final class Tally {
    private static final int KEPT = 512;                // pictures that may be on their way at once
    private final String what;
    private final boolean shows;                        // this device's own screen goes out. Otherwise another one's comes in
    private final int limit;                            // ms after which a picture counts as late
    private final long begun = System.nanoTime();
    private final long[] times = new long[KEPT], ats = new long[KEPT];
    private String asked = "", got = "";
    private int next, came, lost, seen, late, holds, second, secondSeen, secondLost;
    private long first, sum, most, bytes, secondBytes, held, heldMs, sound, heard;     // sound in pieces of 1/48000 s

    Tally(String what, boolean shows) {
        this.what = what;
        this.shows = shows;
        limit = shows ? 150 : 50;
    }

    synchronized void asked(int w, int h, int fps, int kbps) {
        asked = w + "x" + h + ", " + fps + " a second" + (kbps > 0 ? String.format(Locale.ROOT, ", %.1f Mbit/s", kbps / 1000.0) : "");
    }

    synchronized void got(String codec, int w, int h) {
        String now = codec + " " + w + "x" + h;
        if (!got.endsWith(now) && got.length() < 90) got += (got.isEmpty() ? "" : ", then ") + now;
    }

    /** A picture has come in here, or gone out from here. */
    synchronized void came(long time, int size) {
        if (came++ == 0) first = System.nanoTime();
        second++;
        bytes += size;
        secondBytes += size;
        times[next] = time;
        ats[next] = System.nanoTime();
        next = (next + 1) % KEPT;
    }

    synchronized void lost(int n) {
        if (n <= 0 || n > 100000) return;
        lost += n;
        secondLost += n;
    }

    /** It is on the glass: here, or over there. */
    synchronized void seen(long time) {
        secondSeen++;
        for (int i = 1; i <= KEPT; i++) {
            int k = (next - i + KEPT) % KEPT;
            if (ats[k] == 0) return;
            if (times[k] != time) continue;
            long us = (System.nanoTime() - ats[k]) / 1000;
            times[k] = Long.MIN_VALUE;                  // each one counts once
            seen++;
            sum += us;
            most = Math.max(most, us);
            if (us > limit * 1000L) late++;
            return;
        }
    }

    synchronized void held(boolean yes) {
        long t = System.nanoTime();
        if (yes && held == 0) {
            holds++;
            held = t;
        } else if (!yes && held != 0) {
            heldMs += (t - held) / 1000000;
            held = 0;
        }
    }

    synchronized void sound(int frames) {
        sound += frames;
    }

    synchronized void heard(int frames) {
        heard += frames;
    }

    /** Since the last time this was asked: {shown, bytes, still}. Still: whole and small, so nothing moves over there, and few pictures aren't a fault. */
    synchronized long[] second() {
        boolean still = secondLost == 0 && secondSeen >= second - 2 && secondBytes < Math.max(6000, 2000L * second) && secondBytes < 60000;
        long[] r = {secondSeen, secondBytes, still ? 1 : 0};
        second = secondSeen = secondLost = 0;
        secondBytes = 0;
        return r;
    }

    private static String ms(long us) {
        return us < 100000 ? String.format(Locale.ROOT, "%.1f ms", us / 1000.0) : us / 1000 + " ms";
    }

    synchronized String line() {
        long now = System.nanoTime();
        double all = (now - begun) / 1e9, on = first == 0 ? 0 : (now - first) / 1e9;
        StringBuilder b = new StringBuilder(String.format(Locale.ROOT, "look: %s, %.1f s. Asked: %s. ", what, all, asked.isEmpty() ? "nothing" : asked));
        if (came == 0) b.append(shows ? "No picture went out." : "No picture came.");
        else {
            b.append(shows ? "Given: " : "Got: ").append(got).append(". ").append(came).append(shows ? " sent" : " came").append(shows ? "" : ", " + lost + " lost").append(", ").append(seen).append(shows ? " seen over there" : " shown").append(", ").append(late).append(" late");
            if (shows) b.append(", held back ").append(holds).append(" times for ").append(heldMs + (held == 0 ? 0 : (now - held) / 1000000)).append(" ms");
            b.append(String.format(Locale.ROOT, "; %.1f a second, %.1f Mbit/s. First after %d ms, ", came / Math.max(on, .001), bytes * 8 / 1e6 / Math.max(on, .001), (first - begun) / 1000000));
            b.append(shows ? "there and back " : "delay ").append(seen == 0 ? "unknown" : ms(sum / seen) + ", " + ms(most) + " at most").append(".");
        }
        b.append(String.format(Locale.ROOT, " Sound: %.1f s %s", sound / 48000.0, shows ? "sent." : "came, "));
        if (!shows) b.append(String.format(Locale.ROOT, "%.1f s played.", heard / 48000.0));
        return b.toString();
    }
}
