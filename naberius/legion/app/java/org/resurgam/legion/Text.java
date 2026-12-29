package org.resurgam.legion;

import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.CharsetDecoder;
import java.nio.charset.CoderResult;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Locale;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Small things about letters. */
final class Text {
    private static final SecureRandom CHANCE = new SecureRandom();
    private static final char[] HEX = "0123456789abcdef".toCharArray();

    static byte[] bytes(String s) {
        return s.getBytes(StandardCharsets.UTF_8);
    }

    static String hex(byte[] b) {
        char[] out = new char[b.length * 2];
        for (int i = 0; i < b.length; i++) {
            out[2 * i] = HEX[b[i] >> 4 & 15];
            out[2 * i + 1] = HEX[b[i] & 15];
        }
        return new String(out);
    }

    /** Nothing when it isn't hex. */
    static byte[] unhex(String s) {
        if (s.length() % 2 != 0 || !s.matches("[0-9a-fA-F]*")) return new byte[0];
        byte[] b = new byte[s.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(s.substring(2 * i, 2 * i + 2), 16);
        return b;
    }

    /** Random hex letters. */
    static String number(int letters) {
        byte[] b = new byte[letters / 2];
        CHANCE.nextBytes(b);
        return hex(b);
    }

    static MessageDigest sha() {
        try {
            return MessageDigest.getInstance("SHA-256");
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    static String sum(byte[] b, int from, int length) {
        MessageDigest d = sha();
        d.update(b, from, length);
        return hex(d.digest());
    }

    /** The same letters? Takes as long for a wrong one as for the right one. */
    static boolean same(String a, String b) {
        return a != null && b != null && MessageDigest.isEqual(bytes(a), bytes(b));
    }

    static JSONObject object(Object... pairs) {
        JSONObject o = new JSONObject();
        put(o, pairs);
        return o;
    }

    static void put(JSONObject o, Object... pairs) {
        try {
            for (int i = 0; i < pairs.length; i += 2) o.put((String) pairs[i], pairs[i + 1] == null ? JSONObject.NULL : pairs[i + 1]);
        } catch (JSONException e) {
            throw new IllegalArgumentException(e);
        }
    }

    static JSONObject parse(String s) throws JSONException {
        return new JSONObject(s);
    }

    static JSONObject copy(JSONObject o) {
        try {
            return new JSONObject(o.toString());
        } catch (JSONException e) {
            throw new IllegalArgumentException(e);
        }
    }

    static JSONArray list(JSONObject o, String name) {
        JSONArray a = o.optJSONArray(name);
        return a == null ? new JSONArray() : a;
    }

    /** For one part of an address. */
    static String encode(String s) {
        StringBuilder out = new StringBuilder();
        for (byte b : bytes(s)) {
            char c = (char) (b & 255);
            if (c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || "-_.~".indexOf(c) >= 0) out.append(c);
            else out.append('%').append(HEX[c >> 4]).append(HEX[c & 15]);
        }
        return out.toString();
    }

    static String decode(String s) {
        byte[] out = new byte[s.length() * 4];
        int n = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '%' && i + 2 < s.length() && Character.digit(s.charAt(i + 1), 16) >= 0 && Character.digit(s.charAt(i + 2), 16) >= 0) {
                out[n++] = (byte) (Character.digit(s.charAt(i + 1), 16) << 4 | Character.digit(s.charAt(i + 2), 16));
                i += 2;
            } else if (c < 128) out[n++] = (byte) c;
            else {
                int end = Character.isHighSurrogate(c) && i + 1 < s.length() ? i + 2 : i + 1;
                for (byte b : bytes(s.substring(i, end))) out[n++] = b;
                i = end - 1;
            }
        }
        return new String(out, 0, n, StandardCharsets.UTF_8);
    }

    /** One value out of what stands behind the "?" of an address, or "". */
    static String query(String url, String name) {
        int q = url.indexOf('?');
        if (q < 0) return "";
        int end = url.indexOf('#', q);
        for (String part : url.substring(q + 1, end < 0 ? url.length() : end).split("&"))
            if (part.startsWith(name + "=")) return decode(part.substring(name.length() + 1));
        return "";
    }

    /** The last part of a place. */
    static String name(String where) {
        String s = where.endsWith("/") ? where.substring(0, where.length() - 1) : where;
        return s.substring(Math.max(s.lastIndexOf('/'), s.startsWith("app:") || s.indexOf('/') < 0 ? s.indexOf(':') : -1) + 1);
    }

    /** What stands behind the last dot, small. */
    static String ending(String name) {
        int dot = name.lastIndexOf('.');
        return dot <= 0 || name.length() - dot > 12 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    /** A name that is safe in a folder here, whatever somebody else calls it. Never a path. */
    static String clean(String name) {
        name = java.text.Normalizer.normalize(name.substring(name.lastIndexOf('/') + 1), java.text.Normalizer.Form.NFC);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < name.length(); ) {
            int c = name.codePointAt(i), kind = Character.getType(c);
            i += Character.charCount(c);
            boolean blank = Character.isWhitespace(c) || kind == Character.CONTROL || kind == Character.FORMAT || kind == Character.SURROGATE || kind == Character.PRIVATE_USE || kind == Character.UNASSIGNED || kind == Character.SPACE_SEPARATOR;
            if (blank) {
                if (out.length() > 0 && out.charAt(out.length() - 1) != ' ') out.append(' ');
            } else if ("\\/:*?\"<>|".indexOf(c) >= 0) out.append('_');
            else out.appendCodePoint(c);
        }
        String all = out.toString().replaceAll("^[ .]+|[ .]+$", "");
        String end = ending(all), stem = end.isEmpty() ? all : all.substring(0, all.length() - end.length() - 1);
        while (bytes(stem).length > 140) stem = stem.substring(0, stem.offsetByCodePoints(stem.length(), -1));
        stem = stem.trim();
        return stem.isEmpty() && end.isEmpty() ? "file" : (stem.isEmpty() ? "file" : stem) + (end.isEmpty() ? "" : "." + all.substring(all.length() - end.length()));
    }

    /** "clip.mp4", then "clip (2).mp4". */
    static String again(String name, int n) {
        if (n < 2) return name;
        String end = ending(name);
        int cut = end.isEmpty() ? name.length() : name.length() - end.length() - 1;
        return name.substring(0, cut) + " (" + n + ")" + name.substring(cut);
    }

    /** The beginning of a file as text, or nothing if it isn't text. whole: nothing was cut off at the end. */
    static String read(byte[] b, int n, boolean whole) {
        if (n >= 2 && (b[0] == (byte) 0xff && b[1] == (byte) 0xfe || b[0] == (byte) 0xfe && b[1] == (byte) 0xff))
            return new String(b, 2, (n - 2) / 2 * 2, b[0] == (byte) 0xff ? StandardCharsets.UTF_16LE : StandardCharsets.UTF_16BE);
        int from = n >= 3 && b[0] == (byte) 0xef && b[1] == (byte) 0xbb && b[2] == (byte) 0xbf ? 3 : 0;
        for (int i = from; i < n; i++) if (b[i] == 0) return null;
        CharsetDecoder d = StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT);
        CharBuffer out = CharBuffer.allocate(n + 1);
        CoderResult r = d.decode(ByteBuffer.wrap(b, from, n - from), out, whole);
        if (r.isError()) return new String(b, from, n - from, Charset.forName("windows-1252"));
        out.flip();
        return out.toString();
    }

    /** A stranger's words for a notification: one line, not too long. */
    static String line(String s) {
        String one = s.replaceAll("[\\p{Cntrl}\\p{Cf}\\s]+", " ").trim();
        return one.length() <= 200 ? one : one.substring(0, one.offsetByCodePoints(0, Math.min(190, one.codePointCount(0, one.length())))) + "…";
    }

    /** Bytes in words. */
    static String size(long n) {
        return n < 1000 ? n + " bytes" : n < 1000000 ? Math.round(n / 1e3) + " KB" : n < 1000000000L ? String.format(Locale.ROOT, n < 10000000 ? "%.1f MB" : "%.0f MB", n / 1e6) : String.format(Locale.ROOT, "%.1f GB", n / 1e9);
    }

    private Text() { }
}
