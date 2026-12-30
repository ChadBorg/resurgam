package org.resurgam.legion;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.TimeZone;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * What didn't work on this device, for the PC's list of that: written down here first, and handed over when the PC is there. Only a kind, a why and
 * numbers, never the words of an error, for there may be a name in them. The PC knows of the copies and of looks at the other devices by itself.
 */
final class Slips {
    private static final int MOST = 200, LONG = 20000;
    private static final String OURS = "org.resurgam.legion.";
    private static final String[] SAME = {"kind", "why", "error", "place", "see", "day"};
    private final Phone phone;
    private final String version;
    private final List<JSONObject> lines = new ArrayList<>();
    private boolean asked;                              // for what ended the app before
    private String deaf = "";                           // this PC, as it runs now, has no such list

    Slips(Phone phone, String version) {
        this.phone = phone;
        this.version = version;
        try {
            JSONArray was = new JSONArray(phone.kept("failed"));
            for (int i = 0; i < was.length() && i < MOST; i++) {
                JSONObject l = was.optJSONObject(i);
                if (l != null && l.optString("id").matches("[0-9a-f]{16}") && l.optInt("times") > 0) lines.add(l);
            }
        } catch (JSONException e) {
            // none yet, or damaged: then a new list begins
        }
    }

    /** One more. The same on the same day is one line with a number. at: milliseconds. */
    synchronized void add(String kind, String why, String error, String place, String see, long at) {
        String day = day(at);
        JSONObject l = Text.object("id", Text.number(16), "kind", kind, "why", why, "error", error, "place", place, "see", see, "day", day, "at", at / 1000.0, "off", TimeZone.getDefault().getOffset(at) / 60000, "times", 1, "told", 0);
        for (JSONObject old : lines) {
            boolean same = true;
            for (String k : SAME) same &= old.optString(k).equals(l.optString(k));
            if (!same) continue;
            Text.put(old, "times", old.optInt("times") + 1, "at", Math.max(old.optDouble("at"), at / 1000.0));
            keep();
            return;
        }
        lines.add(l);
        while (lines.size() > MOST) lines.remove(0);
        keep();
    }

    private static String day(long at) {
        return Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate().toString();
    }

    private void keep() {
        phone.keep("failed", lines.isEmpty() ? "" : new JSONArray(lines).toString());
    }

    /** Everything the PC hasn't heard of yet. of: the PC as it runs now, so an older one is asked only once. */
    void hand(Line line, String of, Halt halt) throws Away, No {
        if (!asked) {
            asked = true;
            JSONArray before = phone.broke();
            for (int i = 0; i < before.length(); i++) {
                JSONObject b = before.optJSONObject(i);
                if (b != null) add("closed", b.optString("why"), b.optString("error"), b.optString("place"), "", b.optLong("at"));
            }
        }
        JSONArray owed = new JSONArray();
        synchronized (this) {
            for (JSONObject l : lines) if (l.optInt("times") > l.optInt("told")) owed.put(Text.copy(l));
        }
        if (owed.length() == 0 || of.equals(deaf)) return;
        try {
            line.ask("POST", "/failed", Text.object("now", System.currentTimeMillis() / 1000.0, "version", version, "lines", owed), 15, halt);
        } catch (No n) {
            if (n.status == 401) throw n;               // this device isn't linked any more: that is for the one who asks for the news
            if (n.status == 404) deaf = of;             // an older one: it waits here for a newer
            else phone.log("failed: " + n.status);      // busy, or its disk is full: next time
            return;
        }
        synchronized (this) {
            String today = day(System.currentTimeMillis());
            for (int i = lines.size() - 1; i >= 0; i--) {
                JSONObject l = lines.get(i);
                for (int k = 0; k < owed.length(); k++) if (owed.optJSONObject(k).optString("id").equals(l.optString("id"))) Text.put(l, "told", owed.optJSONObject(k).optInt("times"));
                if (l.optInt("told") >= l.optInt("times") && !l.optString("day").equals(today)) lines.remove(i);       // those of today may happen again
            }
            keep();
        }
    }

    // ---------------------------------------------------------------- what ends the app

    /** What ends this app is noted before it does. Then it goes on as Android wants it. */
    static void watch(File at) {
        Thread.UncaughtExceptionHandler then = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread, t) -> {
            try {
                note(at, t, System.currentTimeMillis());
            } catch (IOException | RuntimeException | Error e) {
                // a full disk, or no memory left: then nobody hears of it
            } finally {
                if (then != null) then.uncaughtException(thread, t);
            }
        });
    }

    static void note(File at, Throwable t, long when) throws IOException {
        if (at.length() > LONG) return;
        String[] what = place(t);
        try (FileOutputStream out = new FileOutputStream(at, true)) {
            out.write(Text.bytes(when + " " + what[0] + " " + what[1] + "\n"));
        }
    }

    /** [{why, error, place, at}] of what was noted, each only once. */
    static JSONArray noted(File at) {
        JSONArray out = new JSONArray();
        if (!at.exists()) return out;
        try (BufferedReader in = new BufferedReader(new InputStreamReader(new FileInputStream(at), StandardCharsets.UTF_8))) {
            for (String l; (l = in.readLine()) != null; ) {
                String[] p = l.split(" ");
                if (p.length == 3 && p[0].matches("\\d{1,15}")) out.put(Text.object("why", "broke", "error", p[1].equals("-") ? "" : p[1], "place", p[2].equals("-") ? "" : p[2], "at", Long.parseLong(p[0])));
            }
        } catch (IOException e) {
            // then without them
        }
        at.delete();
        return out;
    }

    /** The kind of an error and the last place of ours it came from: {"NullPointerException", "Files.java:12"}. "-": not known. */
    static String[] place(Throwable t) {
        String place = "-";
        for (int depth = 0; depth < 20; depth++) {      // what is deepest down has begun it
            for (StackTraceElement e : t.getStackTrace()) {
                String c = e.getClassName();
                if (!c.startsWith(OURS) || e.getLineNumber() <= 0) continue;
                c = c.substring(OURS.length());
                place = (c.indexOf('$') > 0 ? c.substring(0, c.indexOf('$')) : c) + ".java:" + e.getLineNumber();
                break;
            }
            if (t.getCause() == null || t.getCause() == t) break;
            t = t.getCause();
        }
        String error = t.getClass().getSimpleName();
        return new String[] {error.isEmpty() ? "-" : error, place};
    }
}
