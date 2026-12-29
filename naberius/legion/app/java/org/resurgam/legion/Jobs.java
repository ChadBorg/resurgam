package org.resurgam.legion;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The list of copies as the pages see it. How far one is comes in jumps: four times a second at most from the PC, a few megabytes at once when
 * the app fetches it. The pages get even steps, twelve a second, a little late, so they never show more than what has really arrived.
 */
final class Jobs {
    interface Hears {
        void job(JSONObject job, double when);
    }

    static final int STEP = 80;

    private static final class One {
        JSONObject job;                                 // as it was told last
        double from, to, begin, over, heard, speed, shown = -1;      // speed: bytes in a millisecond, over the last seconds
        boolean moving, ours;
    }

    private final Map<String, One> all = new HashMap<>();
    private final Set<String> away = new LinkedHashSet<>();
    private final Hears hears;

    Jobs(Hears hears) {
        this.hears = hears;
    }

    static boolean over(JSONObject job) {
        String s = job.optString("state");
        return s.equals("done") || s.equals("failed") || s.equals("stopped");
    }

    /** What the PC says. whole: this is everything it has. */
    synchronized void take(JSONArray jobs, boolean whole, double now) {
        Set<String> here = new LinkedHashSet<>();
        for (int i = 0; i < jobs.length(); i++) {
            JSONObject job = jobs.optJSONObject(i);
            if (job == null || job.optString("id").isEmpty()) continue;
            here.add(job.optString("id"));
            One one = all.get(job.optString("id"));
            if (one != null && one.ours && !job.optString("state").equals("stopped")) continue;      // we know better how far it is
            put(job, false, now);
        }
        if (whole) for (Iterator<Map.Entry<String, One>> i = all.entrySet().iterator(); i.hasNext(); ) {
            Map.Entry<String, One> e = i.next();
            if (!e.getValue().ours && !e.getValue().job.has("opens") && !here.contains(e.getKey())) i.remove();
        }
    }

    /** One that the app carries itself. ours false: from now on the PC's word counts again. */
    synchronized void put(JSONObject job, boolean ours, double now) {
        String id = job.optString("id");
        if (away.contains(id)) {
            if (over(job)) return;
            away.remove(id);
        }
        One one = all.get(id);
        boolean first = one == null;
        if (first) all.put(id, one = new One());
        JSONObject before = one.job;
        one.job = Text.copy(job);
        if (before != null && before.has("opens") && !job.has("opens")) Text.put(one.job, "opens", true);
        one.ours = ours;
        double done = job.optString("state").equals("done") ? Math.max(job.optDouble("size", 0), job.optDouble("done", 0)) : job.optDouble("done", 0);
        String state = job.optString("state");
        if (first || done < one.to || !(state.equals("going") || state.equals("done")) || over(before)) {
            one.moving = false;
            one.from = one.to = done;
            one.speed = 0;
            one.heard = now;
            say(one, done, now);
        } else if (done > one.to || one.moving) {
            if (done > one.to) {
                double since = Math.max(one.speed == 0 ? 300 : 1, now - one.heard), speed = (done - one.to) / since, some = 1 - Math.exp(-since / 1500);
                one.speed = one.speed == 0 ? speed : one.speed + (speed - one.speed) * some;
                one.from = at(one, now);
                one.to = done;
                one.begin = now;
                // as fast as it has been coming, and a little slower, so it is still under way when the next jump comes
                one.over = state.equals("done") ? 200 : Math.max(300, Math.min(2000, (done - one.from) / one.speed * 1.4));
                one.heard = now;
                one.moving = true;
            }                                           // "done" is said when the last step is
        } else {
            one.heard = now;
            if (before == null || !before.toString().equals(one.job.toString())) say(one, done, now);
        }
    }

    private static double at(One one, double now) {
        return !one.moving ? one.to : one.from + (one.to - one.from) * Math.max(0, Math.min(1, (now - one.begin) / one.over));
    }

    private JSONObject look(One one, double done) {
        JSONObject job = Text.copy(one.job);
        double size = job.optDouble("size", 0);
        boolean end = job.optString("state").equals("done");
        if (one.moving && end) Text.put(job, "state", "going", "at", "", "ended", null);
        Text.put(job, "done", (long) done, "part", end && !one.moving ? 1 : size > 0 ? Math.round(Math.min(1, done / size) * 10000) / 10000.0 : 0,
                "half", !end && over(job) && !job.optString("problem").equals("gone"));
        return job;
    }

    private void say(One one, double done, double now) {
        one.shown = done;
        hears.job(look(one, done), now);
    }

    /** The next steps. false: nothing moves. */
    synchronized boolean step(double now) {
        boolean any = false;
        for (One one : new ArrayList<>(all.values())) {
            if (!one.moving) continue;
            double done = at(one, now);
            if (now >= one.begin + one.over) one.moving = false;
            if (done != one.shown || !one.moving) say(one, done, now);
            any |= one.moving;
        }
        return any;
    }

    /** Newest first. */
    synchronized JSONArray list(double now) {
        List<JSONObject> out = new ArrayList<>();
        for (One one : all.values()) out.add(look(one, at(one, now)));
        Collections.sort(out, (a, b) -> Double.compare(b.optDouble("made", 0), a.optDouble("made", 0)));
        return new JSONArray(out);
    }

    synchronized JSONObject get(String id) {
        One one = all.get(id);
        return one == null ? null : Text.copy(one.job);
    }

    /** Off the list. "": all that are over. Gives the ids. */
    synchronized List<String> forget(String id) {
        List<String> gone = new ArrayList<>();
        for (Map.Entry<String, One> e : all.entrySet()) if ((id.isEmpty() || id.equals(e.getKey())) && over(e.getValue().job)) gone.add(e.getKey());
        for (String g : gone) {
            all.remove(g);
            away.add(g);
        }
        while (away.size() > 3000) away.remove(away.iterator().next());         // the PC goes on telling of all it still has; whoever sends hundreds takes hundreds off the list
        return gone;
    }

    synchronized String away() {
        return String.join(",", away);
    }

    synchronized void away(String ids) {
        for (String id : ids.split(",")) if (!id.isEmpty()) away.add(id);
    }

    synchronized void clear() {
        all.clear();
    }
}
