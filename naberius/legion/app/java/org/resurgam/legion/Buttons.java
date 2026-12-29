package org.resurgam.legion;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Makes one press out of what a gamepad says twice: the D-pad comes as keys and as an axis, and the left stick means the same. */
final class Buttons {
    interface Hears {
        void button(String name, boolean down, boolean again);
    }

    static final long FIRST = 400, NEXT = 60;
    private static final List<String> REPEAT = Arrays.asList("up", "down", "left", "right", "l1", "r1");
    private final Map<String, Set<String>> held = new LinkedHashMap<>();
    private final Map<String, Long> due = new LinkedHashMap<>();
    private final Hears hears;
    boolean swapab;

    Buttons(Hears hears) {
        this.hears = hears;
    }

    /** from: key, back, hat, stick or axis. */
    void set(String name, String from, boolean down, long now) {
        if (swapab && !from.equals("back")) name = name.equals("a") ? "b" : name.equals("b") ? "a" : name;
        Set<String> by = held.get(name);
        if (by == null) held.put(name, by = new HashSet<>());
        boolean before = !by.isEmpty();
        if (down) by.add(from);
        else by.remove(from);
        if (before == !by.isEmpty()) return;
        if (REPEAT.contains(name)) {
            if (down) due.put(name, now + FIRST);
            else due.remove(name);
        }
        hears.button(name, down, false);
    }

    /** A stick or the hat: two axes are four directions. */
    void axes(String from, float x, float y, long now) {
        float on = from.equals("stick") ? .55f : .5f, off = from.equals("stick") ? .4f : .5f;
        axis("left", from, -x, on, off, now);
        axis("right", from, x, on, off, now);
        axis("up", from, -y, on, off, now);
        axis("down", from, y, on, off, now);
    }

    void axis(String name, String from, float v, float on, float off, long now) {
        Set<String> by = held.get(name);
        boolean was = by != null && by.contains(from);
        if (was ? v < off : v >= on) set(name, from, !was, now);
    }

    /** Says the held ones again. Gives the milliseconds until the next time, or -1. */
    long tick(long now) {
        long next = -1;
        for (Map.Entry<String, Long> e : due.entrySet()) {
            if (e.getValue() <= now) {
                e.setValue(now + NEXT);
                hears.button(e.getKey(), true, true);
            }
            next = next < 0 ? e.getValue() - now : Math.min(next, e.getValue() - now);
        }
        return next;
    }

    /** Lets go of everything, for instance when the app isn't seen any more. */
    void none() {
        due.clear();
        for (Map.Entry<String, Set<String>> e : held.entrySet()) if (!e.getValue().isEmpty()) {
            e.getValue().clear();
            hears.button(e.getKey(), false, false);
        }
    }
}
