package org.resurgam.legion;

import org.json.JSONObject;

/** Which page is where, and what it is for. Only touched on the shell's own thread. */
final class Stage {
    interface Page {
        void send(String words);
    }

    static final class Side {
        volatile String place;                          // top or bottom: the display it is on right now
        volatile Page page;
        Object owner;                                   // who fills this side now: an old one that ends later has nothing to say any more
        volatile boolean seen, ready;
        int w, h, caves;                                // how many caves live in its page: one, or there's a mistake
        double density = 1, hz = 60;
        private String told = "";

        Side(String place) {
            this.place = place;
        }

        JSONObject size() {
            return Text.object("w", w, "h", h, "density", Math.round(density * 1000) / 1000.0, "hz", (int) Math.round(hz));
        }
    }

    /** first: the page of the app itself. second: the one that was opened for the other screen. */
    final Side first = new Side("top"), second = new Side("bottom");
    Runnable moved = () -> { };                         // the page with the work may be on the other screen now
    boolean swapped, coming;                            // coming: the second screen was asked for and isn't there yet

    Side other(Side s) {
        return s == first ? second : first;
    }

    boolean seen() {
        return first.seen || second.seen;
    }

    private boolean top(Side s) {
        return first.place.equals(second.place) ? s == first : s.place.equals("top");
    }

    String role(Side s) {
        return !other(s).seen && !(coming && s.seen) ? "only" : top(s) != swapped ? "main" : "cave";
    }

    /** The page that has the buttons. */
    Side main() {
        for (Side s : new Side[] {first, second}) if (s.seen && !role(s).equals("cave")) return s;
        return first.seen ? first : second.seen ? second : null;
    }

    JSONObject view(Side s) {
        Side o = other(s);
        boolean both = o.seen && o.ready;
        JSONObject v = Text.object("role", role(s), "place", s.place, "both", both, "me", s.size(), "other", o.seen ? o.size() : null, "swapped", swapped);
        if (o.seen && o.w > 0) {                        // middle on middle, by their real width
            double wide = o.w / o.density * s.density, from = (s.w - wide) / 2;
            Text.put(v, "hinge", Text.object("side", top(s) ? "bottom" : "top", "from", Math.round(from), "to", Math.round(from + wide)));
        } else Text.put(v, "hinge", null);
        return v;
    }

    /** Tells the pages for which something changed. */
    void tell() {
        moved.run();
        for (Side s : new Side[] {first, second}) {
            if (s.page == null || !s.ready) continue;
            String now = view(s).toString();
            if (now.equals(s.told)) continue;
            s.told = now;
            s.page.send("{\"on\":\"screens\",\"with\":" + now + "}");
        }
    }

    void fresh(Side s) {
        s.told = view(s).toString();
    }
}
