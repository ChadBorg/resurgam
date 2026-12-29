package org.resurgam.legion;

import org.json.JSONObject;

/** Which page is where, and what it is for. */
final class Stage {
    interface Page {
        void send(String words);
    }

    static final class Side {
        final String place;
        Page page;
        boolean seen, ready;
        int w, h;
        double density = 1, hz = 60;
        private String told = "";

        Side(String place) {
            this.place = place;
        }

        JSONObject size() {
            return Text.object("w", w, "h", h, "density", Math.round(density * 1000) / 1000.0, "hz", (int) Math.round(hz));
        }
    }

    final Side top = new Side("top"), bottom = new Side("bottom");
    boolean swapped, coming;                            // coming: the second screen was asked for and isn't there yet

    Side side(String place) {
        return place.equals("bottom") ? bottom : top;
    }

    Side other(Side s) {
        return s == top ? bottom : top;
    }

    boolean seen() {
        return top.seen || bottom.seen;
    }

    String role(Side s) {
        return !other(s).seen && !(coming && s.seen) ? "only" : (s == top) != swapped ? "main" : "cave";
    }

    /** The page that has the buttons. */
    Side main() {
        for (Side s : new Side[] {top, bottom}) if (s.seen && !role(s).equals("cave")) return s;
        return top.seen ? top : bottom.seen ? bottom : null;
    }

    JSONObject view(Side s) {
        Side o = other(s);
        boolean both = o.seen && o.ready;
        JSONObject v = Text.object("role", role(s), "place", s.place, "both", both, "me", s.size(), "other", o.seen ? o.size() : null, "swapped", swapped);
        if (o.seen && o.w > 0) {                        // middle on middle, by their real width
            double wide = o.w / o.density * s.density, from = (s.w - wide) / 2;
            Text.put(v, "hinge", Text.object("side", s == top ? "bottom" : "top", "from", Math.round(from), "to", Math.round(from + wide)));
        } else Text.put(v, "hinge", null);
        return v;
    }

    /** Tells the pages for which something changed. */
    void tell() {
        for (Side s : new Side[] {top, bottom}) {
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
