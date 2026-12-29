package org.resurgam.legion;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

/**
 * Everything that can be heard, mixed into one line for both pages, so nothing sounds twice. Whoever takes it to the ears asks for piece
 * after piece and says when that piece will be heard. Nothing begins or ends with a crack, and nothing gets louder than it may.
 */
final class Sounds {
    static final int RATE = 48000, BIG = 6 << 20, ALL = 24 << 20;
    private static final int MANY = 24;
    private static final double AWAY = 110, BACK = 1600, ASIDE = 0.3, LATE = 400;      // milliseconds, and how much is left when something else plays
    private static final double MIDDLE = 0.7, STEP = 2;                                // where a sound is as loud as it was made, and decibels from one of the ten steps to the next
    private static final double LOUDEST = Math.pow(10, (1 - MIDDLE) * STEP / 2);
    private static final int AHEAD = RATE / 200, HOLD = RATE / 60;                     // the brake for peaks: how far it looks ahead, how long it stays down (frames)
    private static final double TOP = 0.87, LETS_GO = 1 - Math.exp(-1 / (0.16 * RATE));

    private static final class Tone {
        short[] pcm;
        int wide, rate, long_, over;                    // channels, frames, and how many of them a loop lays over its beginning
    }

    private static final class Voice {
        String id;
        Object owner;
        Tone tone;
        boolean loop, dying, begun;
        double at, pos, step, loud, pan;
        double stepTo, loudTo, panTo, stepBy, loudBy, panBy;
        int left;                                       // frames until those are reached
    }

    private final Files.Shelf shelf;
    private final Map<String, Tone> tones = new HashMap<>();
    private final List<Voice> voices = new ArrayList<>();
    private int held;
    private boolean on = true, seen, aside, turned;
    private double volume = MIDDLE, master;
    private final double[] coming = new double[2 * AHEAD], needs = new double[HOLD], brakes = new double[AHEAD];       // rings: what is still to come out, and the brake
    private double least = 1, brake = 1;
    private int ring, since;

    Sounds(Files.Shelf shelf) {
        this.shelf = shelf;
        Arrays.fill(needs, 1);
        Arrays.fill(brakes, 1);
    }

    /** How many go on and on. */
    synchronized int loops() {
        int n = 0;
        for (Voice v : voices) if (v.loop && !v.dying) n++;
        return n;
    }

    // ---------------------------------------------------------------- the files

    /** ui/sound/name.wav, 16 bit, one or two channels. false: there is no such sound. Reads, so not for the thread of the pages. */
    boolean load(String name) {
        if (!name.matches("[a-z0-9-]{1,40}")) return false;
        synchronized (this) {
            if (tones.containsKey(name)) return true;
        }
        Tone t;
        try (InputStream in = shelf.open("ui/sound/" + name + ".wav")) {
            ByteArrayOutputStream all = new ByteArrayOutputStream();
            byte[] some = new byte[65536];
            for (int n; (n = in.read(some)) > 0; ) {
                all.write(some, 0, n);
                if (all.size() > BIG) return false;
            }
            t = read(all.toByteArray());
        } catch (IOException e) {
            return false;
        }
        synchronized (this) {
            if (t == null || held + t.pcm.length * 2 > ALL) return false;
            if (tones.put(name, t) == null) held += t.pcm.length * 2;
        }
        return true;
    }

    private static int number(byte[] b, int at, int bytes) {
        int n = 0;
        for (int i = bytes - 1; i >= 0; i--) n = n << 8 | b[at + i] & 255;
        return n;
    }

    private static boolean says(byte[] b, int at, String what) {
        for (int i = 0; i < 4; i++) if (b[at + i] != what.charAt(i)) return false;
        return true;
    }

    private static Tone read(byte[] b) {
        if (b.length < 44 || !says(b, 0, "RIFF") || !says(b, 8, "WAVE")) return null;
        Tone t = new Tone();
        for (int at = 12; at + 8 <= b.length; ) {
            int size = number(b, at + 4, 4), from = at + 8;
            if (size < 0) return null;
            if (says(b, at, "fmt ") && size >= 16 && from + 16 <= b.length) {
                int how = number(b, from, 2);
                t.wide = number(b, from + 2, 2);
                t.rate = number(b, from + 4, 4);
                if (how != 1 && how != 0xfffe || number(b, from + 14, 2) != 16 || t.wide < 1 || t.wide > 2 || t.rate < 8000 || t.rate > 48000) return null;
            } else if (says(b, at, "data")) {
                if (t.wide == 0) return null;
                t.long_ = Math.min(size, b.length - from) / 2 / t.wide;
                if (t.long_ < 8) return null;
                t.pcm = new short[t.long_ * t.wide];
                for (int i = 0; i < t.pcm.length; i++) t.pcm[i] = (short) number(b, from + 2 * i, 2);
                t.over = Math.min(t.rate * 2 / 5, t.long_ / 4);
                return t;
            }
            if (size > b.length - from) return null;
            at = from + size + (size & 1);
        }
        return null;
    }

    // ---------------------------------------------------------------- what is to be heard

    /** false: it isn't loaded. at: when it should be heard, by the shared clock, or 0. */
    synchronized boolean play(Object owner, String id, String name, double at, double loud, double pan, double rate, boolean loop, double fade) {
        Tone t = tones.get(name);
        if (t == null) return false;
        if ((!on || !seen) && !loop) return true;
        Voice v = new Voice();
        v.id = id;
        v.owner = owner;
        v.tone = t;
        v.loop = loop;
        v.at = at;
        v.step = v.stepTo = t.rate / (double) RATE * within(rate, 0.25, 4, 1);
        v.pan = v.panTo = within(pan, -1, 1, 0);
        go(v, within(loud, 0, 1, 1), v.pan, v.step, Math.max(2, fade));
        voices.add(v);
        int more = -MANY;                               // the oldest that ends by itself makes room
        for (Voice old : voices) if (!old.dying) more++;
        for (Voice old : voices) if (more > 0 && !old.loop && !old.dying) {
            more--;
            old.dying = true;
            go(old, 0, old.pan, old.step, 30);
        }
        return true;
    }

    private static double within(double x, double least, double most, double else_) {
        return Double.isNaN(x) || Double.isInfinite(x) ? else_ : Math.max(least, Math.min(most, x));
    }

    private static void go(Voice v, double loud, double pan, double step, double over) {
        v.left = (int) Math.max(1, Math.min(60000, over) * RATE / 1000);
        v.loudBy = ((v.loudTo = loud) - v.loud) / v.left;
        v.panBy = ((v.panTo = pan) - v.pan) / v.left;
        v.stepBy = ((v.stepTo = step) - v.step) / v.left;
    }

    /** Changes one that is running. NaN: stays as it is. */
    synchronized void tune(String id, double loud, double pan, double rate, double over) {
        for (Voice v : voices) if (v.id.equals(id) && !v.dying)
            go(v, within(loud, 0, 1, v.loudTo), within(pan, -1, 1, v.panTo), Double.isNaN(rate) ? v.stepTo : v.tone.rate / (double) RATE * within(rate, 0.25, 4, 1), Math.max(5, Double.isNaN(over) ? 100 : over));
    }

    /** id "": all of them, of both pages. */
    synchronized void hush(String id, double fade) {
        for (Voice v : voices) if (id.isEmpty() || v.id.equals(id)) end(v, fade);
    }

    /** The page is gone, and what it began goes too. */
    synchronized void gone(Object owner) {
        for (Voice v : voices) if (v.owner == owner) end(v, 200);
    }

    private static void end(Voice v, double fade) {
        if (v.dying && v.left < fade * RATE / 1000) return;
        v.dying = true;
        go(v, 0, v.pan, v.step, Math.max(5, Double.isNaN(fade) ? 300 : fade));
    }

    /** From the settings. Loops stay in mind while it is off. */
    synchronized void set(boolean on, double volume) {
        this.on = on;
        volume = within(volume, 0, 1, MIDDLE);
        turned |= volume != this.volume;
        this.volume = volume;
    }

    /** Nobody looks: silent at once. Loops go on when they are back, the rest is over. */
    synchronized void seen(boolean yes) {
        seen = yes;
    }

    /** Music or a film is playing: then it is only a whisper. */
    synchronized void aside(boolean yes) {
        aside = yes;
    }

    /** The ten steps go by ear: each is as much louder than the one before. */
    private double wanted() {
        return !on || !seen || volume == 0 ? 0 : Math.pow(10, (volume - MIDDLE) * STEP / 2) * (aside ? ASIDE : 1);
    }

    /** Whether there is a reason to ask for the next piece. */
    synchronized boolean any() {
        return !voices.isEmpty() && (master > 0 || wanted() > 0);
    }

    // ---------------------------------------------------------------- the line

    /** One sample. A loop lays its end over its beginning, so any recording can go on without a seam. */
    private static double one(Voice v, long i, int side) {
        Tone t = v.tone;
        int w = t.wide, s = side % w;
        if (i < 0) return 0;
        if (!v.loop) return i < t.long_ ? t.pcm[(int) i * w + s] : 0;
        int body = t.long_ - t.over, r = (int) (i % body);
        if (i < body || r >= t.over) return t.pcm[r * w + s];
        double x = (r + 0.5) / t.over * Math.PI / 2;
        return t.pcm[r * w + s] * Math.sin(x) + t.pcm[(body + r) * w + s] * Math.cos(x);
    }

    private static double read(Voice v, int side) {
        long i = (long) v.pos;
        double f = v.pos - i, b = one(v, i, side);
        if (f == 0) return b;
        double a = one(v, i - 1, side), c = one(v, i + 1, side), d = one(v, i + 2, side);
        return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    }

    /** The next piece, left and right in turn, for the ears at the time when. false: nothing in it, and nothing to come. */
    synchronized boolean fill(short[] out, double when) {
        int frames = out.length / 2;
        double[] sum = new double[frames * 2];
        double to = wanted(), from = master;
        boolean fresh = true;                           // the first sound after silence keeps its beginning
        for (Voice v : voices) fresh &= !v.begun;
        if (fresh) from = master = to;
        double most = LOUDEST * frames * 1000 / RATE / (to < from || turned ? AWAY : BACK);       // away quickly, back gently, and at once when it's turned up
        master = to > from ? Math.min(to, from + most) : Math.max(to, from - most);
        turned &= master != to;
        for (Iterator<Voice> all = voices.iterator(); all.hasNext(); ) {
            Voice v = all.next();
            if (from == 0 && master == 0) {
                if (!v.loop || v.dying) all.remove();
                continue;
            }
            int first = 0;
            if (!v.begun) {
                double wait = v.at == 0 ? 0 : (v.at - when) * RATE / 1000 - AHEAD;
                if (wait >= frames && !v.dying) continue;
                if (v.dying || !v.loop && wait < -LATE * RATE / 1000) {
                    all.remove();
                    continue;
                }
                first = (int) Math.max(0, Math.round(wait));
                v.begun = true;
            }
            boolean over = false;
            for (int i = first; i < frames; i++) {
                double mono = v.tone.wide == 1 ? read(v, 0) : 0;
                double l = v.tone.wide == 1 ? mono * Math.cos((v.pan + 1) * Math.PI / 4) : read(v, 0) * Math.min(1, 1 - v.pan);
                double r = v.tone.wide == 1 ? mono * Math.sin((v.pan + 1) * Math.PI / 4) : read(v, 1) * Math.min(1, 1 + v.pan);
                sum[2 * i] += l * v.loud;
                sum[2 * i + 1] += r * v.loud;
                v.pos += v.step;
                if (v.left > 0) {
                    v.loud += v.loudBy;
                    v.pan += v.panBy;
                    v.step += v.stepBy;
                    if (--v.left == 0) {
                        v.loud = v.loudTo;
                        v.pan = v.panTo;
                        v.step = v.stepTo;
                        if (v.dying) over = true;
                    }
                }
                if (over || !v.loop && v.pos >= v.tone.long_) {
                    over = true;
                    break;
                }
            }
            int body = v.tone.long_ - v.tone.over;
            if (v.loop && v.pos >= 2.0 * body) v.pos -= body;
            if (over) all.remove();
        }
        double held = 0;
        for (double b : brakes) held += b;
        for (int i = 0; i < frames; i++) {
            double m = (from + (master - from) * (i + 1) / frames) / 32768, l = sum[2 * i] * m, r = sum[2 * i + 1] * m;
            int at = ring % AHEAD;
            held -= brakes[at];
            held += brakes[at] = brake(TOP / Math.max(TOP, Math.max(Math.abs(l), Math.abs(r))));
            out[2 * i] = (short) Math.round(32767 * coming[2 * at] * held / AHEAD);
            out[2 * i + 1] = (short) Math.round(32767 * coming[2 * at + 1] * held / AHEAD);
            coming[2 * at] = l;
            coming[2 * at + 1] = r;
            ring = (ring + 1) % (AHEAD * HOLD);
        }
        return any();
    }

    /** What would go over the top is held down as a whole, a moment before it comes and gently afterwards, so nothing is ever bent. need: how much of this sample there may be. */
    private double brake(double need) {
        needs[ring % HOLD] = need;
        since++;
        if (need <= least) {
            least = need;
            since = 0;
        } else if (since >= HOLD) {                     // the deepest one has gone by: which is the deepest now?
            least = 1;
            for (int i = 0; i < HOLD; i++) if (needs[(ring + AHEAD * HOLD - i) % HOLD] < least) {
                least = needs[(ring + AHEAD * HOLD - i) % HOLD];
                since = i;
            }
        }
        return brake = least < brake ? least : brake + (least - brake) * LETS_GO;
    }
}
