package org.resurgam.legion;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.json.JSONArray;
import org.json.JSONObject;

/** Answers for the two addresses the page knows: its own files, and the files of the devices. Nothing else exists there. */
final class Files {
    static final String PAGE = "https://legion.local", FILES = "https://files.legion.local";
    static final String RULES = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' " + FILES + " data: blob:; media-src " + FILES
            + " blob:; font-src 'self'; connect-src 'self' " + FILES + "; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; frame-src 'none'; object-src 'none'; "
            + "require-trusted-types-for 'script'; trusted-types 'none'";
    private static final int WHOLE = 64 << 20, SMALLEST = 8 << 20, KEPT = 16 << 20, TEXT = 256 << 10;
    private static final Map<String, String> TYPES = new HashMap<>();

    static {
        String[] all = {"html text/html", "js text/javascript", "css text/css", "json application/json", "svg image/svg+xml", "woff2 font/woff2", "ttf font/ttf", "txt text/plain", "wasm application/wasm",
            "jpg image/jpeg", "jpeg image/jpeg", "png image/png", "gif image/gif", "webp image/webp", "avif image/avif", "bmp image/bmp", "ico image/x-icon", "heic image/heic", "heif image/heif",
            "mp3 audio/mpeg", "m4a audio/mp4", "aac audio/aac", "ogg audio/ogg", "oga audio/ogg", "opus audio/ogg", "flac audio/flac", "wav audio/wav",
            "mp4 video/mp4", "m4v video/mp4", "webm video/webm", "mkv video/x-matroska", "mov video/quicktime", "3gp video/3gpp"};
        for (String s : all) TYPES.put(s.substring(0, s.indexOf(' ')), s.substring(s.indexOf(' ') + 1));
    }

    /** The files that lie in the app. */
    interface Shelf {
        InputStream open(String path) throws IOException;
    }

    static final class Answer {
        int status = 200;
        String reason = "OK", type = "application/octet-stream";
        final Map<String, String> heads = new LinkedHashMap<>();
        InputStream body = new ByteArrayInputStream(new byte[0]);
    }

    private final Line line;
    private final Turns turns;
    private final ExecutorService hands;
    private final Shelf shelf;
    private final Pictures pictures;
    private final LinkedHashMap<String, Pictures.Made> kept = new LinkedHashMap<>(64, .75f, true);
    private long weight;
    private final LinkedHashMap<String, JSONArray> shared = new LinkedHashMap<>();
    private static final Pictures.Made NONE = new Pictures.Made(new byte[0], "");

    Files(Line line, Turns turns, ExecutorService hands, Shelf shelf, Pictures pictures) {
        this.line = line;
        this.turns = turns;
        this.hands = hands;
        this.shelf = shelf;
        this.pictures = pictures;
    }

    /** What another app wants to give: only small pictures of it can be asked for, by a number that nobody can guess. */
    void share(String id, JSONArray files) {
        synchronized (shared) {
            shared.put(id, files);
            while (shared.size() > 5) shared.remove(shared.keySet().iterator().next());
        }
    }

    private Pictures.Made shared(String where, int most) throws Away, No, IOException {
        String[] p = where.split("/");
        JSONObject f;
        synchronized (shared) {
            f = shared.get(p[1]) == null ? null : shared.get(p[1]).optJSONObject(Integer.parseInt(p[2]));
        }
        if (f == null) throw new No(404, "nothing", "");
        String type = type(Text.clean(f.optString("name")));
        if (!type.startsWith("image/") || f.optLong("size") > WHOLE) return NONE;
        Turns.take(turns.pieces, new Halt());
        try (InputStream in = shelf.open(f.optString("ref"))) {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[1 << 16];
            for (int n; (n = in.read(b)) > 0; out.write(b, 0, n)) if (out.size() > WHOLE) return NONE;
            Pictures.Made made = pictures.fit(out.toByteArray(), most, type);
            return made == null ? NONE : made;
        } finally {
            turns.pieces.release();
        }
    }

    void clear() {
        synchronized (shared) {
            shared.clear();
        }
        synchronized (kept) {
            kept.clear();
            weight = 0;
        }
    }

    /** What stands in the names of files counts for the type, and only for these. HTML and SVG from a device are never what they say. */
    static String type(String name) {
        String t = TYPES.get(Text.ending(name));
        return t == null || t.startsWith("text/") || t.contains("svg") || t.startsWith("application/") || t.startsWith("font/") ? "application/octet-stream" : t;
    }

    /** Always an answer, never nothing: what isn't known here doesn't go to the network. */
    Answer answer(String method, String url, String range) {
        Answer a = new Answer();
        try {
            if (!method.equals("GET")) throw new No(405, "call", "");
            if (url.startsWith(PAGE + "/")) own(a, url.substring(PAGE.length()).replaceFirst("[?#].*$", ""));
            else if (url.startsWith(FILES + "/")) theirs(a, url.substring(FILES.length()), range == null ? "" : range);
            else throw new No(404, "nothing", "");
        } catch (No n) {
            fail(a, n.status, n.all);
        } catch (Away w) {
            fail(a, 504, Text.object("problem", "away", "why", w.why, "words", Away.words(w.why)));
        } catch (IOException e) {
            fail(a, 404, Text.object("problem", "nothing"));
        } catch (OutOfMemoryError | RuntimeException e) {
            fail(a, 500, Text.object("problem", "broken", "words", "This can't be shown here."));
        }
        a.heads.put("X-Content-Type-Options", "nosniff");
        a.heads.put("Referrer-Policy", "no-referrer");
        return a;
    }

    private static void fail(Answer a, int status, JSONObject what) {
        byte[] b = Text.bytes(what.toString());
        a.status = status;
        a.reason = "No";
        a.type = "application/json";
        a.heads.clear();
        a.heads.put("Access-Control-Allow-Origin", PAGE);
        a.heads.put("Cache-Control", "no-store");
        a.body = new ByteArrayInputStream(b);
    }

    private void own(Answer a, String path) throws IOException {
        if (path.equals("/")) path = "/index.html";
        if (!path.matches("(/[A-Za-z0-9_-][A-Za-z0-9._-]*)+")) throw new IOException("name");
        a.body = shelf.open(path.equals("/shell.js") ? "shell.js" : "ui" + path);
        String type = TYPES.get(Text.ending(path));
        a.type = type == null ? "application/octet-stream" : type;
        a.heads.put("Content-Security-Policy", RULES);
        a.heads.put("Cache-Control", "no-cache");
        a.heads.put("Cross-Origin-Opener-Policy", "same-origin");
    }

    private void theirs(Answer a, String url, String range) throws Away, No, IOException {
        String what = url.replaceFirst("[?#].*$", ""), where = Text.query(url, "w"), key = url.substring(what.length());
        boolean given = where.matches("share:/[0-9a-f]{16}/\\d{1,2}") && !what.equals("/at") && !what.equals("/text");
        if (!given && !where.matches("(?s)(go|thor|box):/.+")) throw new No(400, "place", "");
        a.heads.put("Access-Control-Allow-Origin", PAGE);
        a.heads.put("Access-Control-Expose-Headers", "X-More, Content-Range");
        a.heads.put("Content-Security-Policy", "default-src 'none'; sandbox; frame-ancestors 'none'");
        a.heads.put("Cache-Control", "private, max-age=600");
        String type = type(where);
        if (what.equals("/at")) at(a, where, type, range);
        else if (what.equals("/picture") || what.equals("/small")) {
            boolean small = what.equals("/small");
            Pictures.Made made = kept(what + key);
            if (made == null) keep(what + key, made = given ? shared(where, small ? 320 : 2560) : small ? small(where, type) : big(where, type));
            if (made == NONE && small) {                // that there is none isn't a mistake: the page has its sign for it, and the browser nothing to complain about
                a.status = 204;
                a.reason = "None";
            } else if (made == NONE) throw new No(404, "none", "");
            a.type = made.type;
            a.body = new ByteArrayInputStream(made.bytes);
        } else if (what.equals("/text")) {
            Halt halt = new Halt();
            Pull p = pull(halt, where, 0, TEXT - 1, 1);
            byte[] b = all(p, (int) Math.min(p.size, TEXT));
            String text = Text.read(b, b.length, p.size <= TEXT);
            if (text == null) throw new No(415, "kind", "This isn't text.");
            a.type = "text/plain";
            if (p.size > TEXT) a.heads.put("X-More", "1");
            a.body = new ByteArrayInputStream(Text.bytes(text));
        } else throw new No(404, "nothing", "");
    }

    private Pull pull(Halt halt, String where, long first, long last, int ahead) throws Away, No {
        return new Pull(line, turns, hands, halt, where, "", first, last, ahead, 65);
    }

    private static byte[] all(Pull p, int size) throws Away, No {
        byte[] b = new byte[size];
        int have = 0;
        for (Line.Piece piece; have < size && (piece = p.next()) != null; have += piece.length) System.arraycopy(piece.bytes, 0, b, have, Math.min(piece.length, size - have));
        p.stop();
        if (have < size) throw new Away("silent");
        return b;
    }

    private void at(Answer a, String where, String type, String range) throws Away, No {
        Matcher m = Pattern.compile("bytes=(\\d{0,15})-(\\d{0,15})").matcher(range);
        boolean part = m.matches() && !(m.group(1).isEmpty() && m.group(2).isEmpty());
        long first = part && !m.group(1).isEmpty() ? Long.parseLong(m.group(1)) : 0, last = part && !m.group(1).isEmpty() && !m.group(2).isEmpty() ? Long.parseLong(m.group(2)) : -1;
        Halt halt = new Halt();
        if (part && m.group(1).isEmpty()) {             // "the last 500 bytes"
            long size = pull(halt, where, 0, 0, 1).size;
            first = Math.max(0, size - Long.parseLong(m.group(2)));
        }
        if (last >= 0 && last < first) throw new No(416, "range", "");
        Pull p = pull(halt, where, first, last, 2);
        boolean plays = type.startsWith("audio/") || type.startsWith("video/");
        if (!plays && p.size > WHOLE) {
            p.stop();
            throw new No(413, "size", "This is too big to be shown here. Copy it.");
        }
        long end = last < 0 ? p.size : Math.min(p.size, last + 1);
        a.type = type;
        a.heads.put("Accept-Ranges", "bytes");
        if (part && p.size > 0) {
            a.status = 206;
            a.reason = "Partial Content";
            a.heads.put("Content-Range", "bytes " + first + "-" + (end - 1) + "/" + p.size);
        }
        a.body = new Slice(p, first, Math.max(0, end - first));
    }

    private Pictures.Made big(String where, String type) throws Away, No {
        Halt halt = new Halt();
        Pull p = pull(halt, where, 0, -1, 3);
        if (p.size > WHOLE) {
            p.stop();
            throw new No(413, "size", "This picture is too big to be shown here. Copy it.");
        }
        Pictures.Made made = pictures.fit(all(p, (int) p.size), 2560, type);
        if (made == null) throw new No(415, "kind", "This picture can't be shown here.");
        return made;
    }

    /** From the device if it has one ready, else out of the beginning of the photo, else made from the whole one if that isn't too big. */
    private Pictures.Made small(String where, String type) throws Away, No {
        Halt halt = new Halt();
        Turns.take(turns.pieces, halt);
        try {
            byte[] b = line.small(where, halt);
            return new Pictures.Made(b, b.length > 1 && b[0] == (byte) 0xff && b[1] == (byte) 0xd8 ? "image/jpeg" : "image/png");
        } catch (No n) {
            if (n.status != 404 || !n.what.equals("none")) throw n;
        } finally {
            turns.pieces.release();
        }
        if (!type.startsWith("image/")) return NONE;
        Pull p = pull(halt, where, 0, -1, 0);
        Line.Piece first = p.next();
        if (first == null) return NONE;
        if (first.length < p.size) {
            Pictures.Made inner = pictures.inner(Arrays.copyOf(first.bytes, first.length), 320);
            if (inner != null || p.size > SMALLEST) return inner == null ? NONE : inner;
        }
        Pictures.Made made = pictures.fit(first.length == p.size ? first.bytes : all(pull(halt, where, 0, -1, 2), (int) p.size), 320, type);
        return made == null ? NONE : made;
    }

    private Pictures.Made kept(String key) {
        synchronized (kept) {
            return kept.get(key);
        }
    }

    /** In memory only: nothing of the other devices stays here. */
    private void keep(String key, Pictures.Made made) {
        synchronized (kept) {
            Pictures.Made old = kept.put(key, made);
            weight += made.bytes.length - (old == null ? 0 : old.bytes.length) + (old == null ? 200 : 0);
            java.util.Iterator<Map.Entry<String, Pictures.Made>> i = kept.entrySet().iterator();
            while (weight > KEPT && i.hasNext()) {
                weight -= i.next().getValue().bytes.length + 200;
                i.remove();
            }
        }
    }
}
