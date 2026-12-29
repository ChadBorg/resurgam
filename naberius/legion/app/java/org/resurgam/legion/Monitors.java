package org.resurgam.legion;

import java.util.Arrays;

import org.json.JSONArray;
import org.json.JSONObject;

/** The PC's monitors, as its own Legion says: how large they are, Windows' own number for each (DISPLAY2 is 2), which one is the main one, and on which the pointer is. The order says nothing about Apollo's F1, F2. */
final class Monitors {
    private final int[][] all;                          // wide, high, number
    private final int at, main;
    /** Something fills the whole screen over there: nobody moves the pointer without being asked. */
    final boolean game;

    private Monitors(int[][] all, int at, int main, boolean game) {
        this.all = all;
        this.game = game;
        this.at = at < 0 || at >= all.length ? -1 : at;
        this.main = main < 0 || main >= all.length ? 0 : main;
    }

    /** Nothing: the PC doesn't say. Its Legion is older, or Windows doesn't tell it. */
    static Monitors of(JSONObject answer) {
        JSONArray a = Text.list(answer, "monitors");
        int n = Math.min(12, a.length());               // there are no more keys than that
        int[][] all = new int[n][];
        for (int i = 0; i < n; i++) {
            JSONArray m = a.optJSONArray(i);
            if (m == null || m.length() != 3 || m.optInt(0) < 16 || m.optInt(1) < 16 || m.optInt(2, -1) < 0) return null;
            all[i] = new int[] {m.optInt(0), m.optInt(1), m.optInt(2)};
        }
        return n == 0 ? null : new Monitors(all, answer.optInt("pointer", -1), answer.optInt("main", 0), answer.optBoolean("game"));
    }

    int size() {
        return all.length;
    }

    /** The number of the one that the pointer is on. -1: nobody knows, or a game over there holds it. */
    int here() {
        return at < 0 ? -1 : all[at][2];
    }

    /** The number of the main one. */
    int main() {
        return all[main][2];
    }

    boolean has(int number) {
        for (int[] m : all) if (m[2] == number) return true;
        return false;
    }

    /** {wide, high} of the one that the pointer is on, or nothing. */
    int[] seen() {
        return at < 0 ? null : all[at];
    }

    /** Whether they are still the same, wherever the pointer is. */
    boolean same(Monitors other) {
        return Arrays.deepEquals(all, other.all);
    }

    /** One of them, if they all have the same shape: then it doesn't matter which one is seen, the black is the same. */
    int[] alike() {
        for (int[] m : all) if (Math.abs(m[0] * (double) all[0][1] / m[1] / all[0][0] - 1) > .001) return null;
        return all[0];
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
