package org.resurgam.legion;

import java.util.Arrays;

import org.json.JSONArray;
import org.json.JSONObject;

/** The PC's monitors, as its own Legion says: how large they are, and on which of them the pointer is just now. The order says nothing about Apollo's F1, F2. */
final class Monitors {
    /** Which one the pointer is on. -1: nobody knows, or a game over there holds it. */
    final int at;
    private final int[][] all;

    private Monitors(int[][] all, int at) {
        this.all = all;
        this.at = at;
    }

    /** Nothing: the PC doesn't say. Its Legion is older, or Windows doesn't tell it. */
    static Monitors of(JSONObject answer) {
        JSONArray a = Text.list(answer, "monitors");
        int n = Math.min(12, a.length());               // there are no more keys than that
        int[][] all = new int[n][];
        for (int i = 0; i < n; i++) {
            JSONArray m = a.optJSONArray(i);
            if (m == null || m.length() != 2 || m.optInt(0) < 16 || m.optInt(1) < 16) return null;
            all[i] = new int[] {m.optInt(0), m.optInt(1)};
        }
        int at = answer.optInt("pointer", -1);
        return n == 0 ? null : new Monitors(all, at < 0 || at >= n ? -1 : at);
    }

    int size() {
        return all.length;
    }

    /** {wide, high}, or nothing. */
    int[] seen() {
        return at < 0 ? null : all[at];
    }

    /** Whether they still have the same sizes, wherever the pointer is. */
    boolean same(Monitors other) {
        return Arrays.deepEquals(all, other.all);
    }

    /** The size, if it's the same for all of them. */
    int[] alike() {
        for (int[] m : all) if (m[0] != all[0][0] || m[1] != all[0][1]) return null;
        return all[0];
    }

    /** The size, if one of them has it: "800x1000". */
    int[] find(String size) {
        for (int[] m : all) if (size(m).equals(size)) return m;
        return null;
    }

    static String size(int[] m) {
        return m[0] + "x" + m[1];
    }

    /**
     * Apollo lays a monitor of another shape into the middle of the picture, with black beside it or above and below. Where a finger at x, y (0 to 65535 over the
     * picture of w times h) is on it: {x, y, 0}, one dot inside where the black begins, because the outermost one can be the neighbour's already. {.., 1}: it's on the black.
     */
    static int[] inside(int x, int y, int w, int h, int[] m) {
        double z = Math.min(w / (double) m[0], h / (double) m[1]), left = (w - m[0] * z) / 2, top = (h - m[1] * z) / 2, px = x * (double) w / 65535, py = y * (double) h / 65535;
        boolean black = left > .5 && (px < left || px > w - left) || top > .5 && (py < top || py > h - top);
        if (left > .5) px = Math.max(left + 1, Math.min(w - left - 2, px));
        if (top > .5) py = Math.max(top + 1, Math.min(h - top - 2, py));
        return new int[] {(int) Math.round(px * 65535 / w), (int) Math.round(py * 65535 / h), black ? 1 : 0};
    }
}
