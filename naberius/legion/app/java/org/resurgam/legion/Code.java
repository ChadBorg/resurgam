package org.resurgam.legion;

import java.util.Locale;

/** What the owner types to link the app: 12 letters, a secret and the PC's address in Tailscale in one, as legion.py packs them. Or the 8 letters of the other devices, and the address. */
final class Code {
    static final String LETTERS = "ABCDEFGHJKMNPRSTVWXYZ";
    private static final long FIRST = 100L << 24 | 64L << 16;

    /** The letters, and where the PC is: "100.x.y.z:port", or "" if that isn't known. words: what is wrong with it. */
    final String code, at, words;

    private Code(String code, String at, String words) {
        this.code = code;
        this.at = at;
        this.words = words;
    }

    static Code read(String typed, String address) {
        String s = typed.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        String at = address.trim().replaceFirst("^https?://", "").replaceFirst("/.*$", "");
        for (int i = 0; i < s.length(); i++)
            if (LETTERS.indexOf(s.charAt(i)) < 0) return new Code("", "", "There is no " + s.charAt(i) + " in these codes. Look at the PC's screen once more.");
        if (s.length() != 8 && s.length() != 12) return new Code("", "", "The code has 12 letters. It is on the PC's screen.");
        if (s.length() == 12) {
            long n = 0;
            for (char c : s.toCharArray()) n = n * 21 + LETTERS.indexOf(c);
            if (n % 97 != 0) return new Code("", "", "That code isn't right. Look at the PC's screen once more.");
            long a = (n & (1 << 22) - 1) + FIRST;
            return new Code(s, (a >> 24) + "." + (a >> 16 & 255) + "." + (a >> 8 & 255) + "." + (a & 255) + ":" + Line.PORT, "");
        }
        if (at.isEmpty()) return new Code("", "", "The address of the PC is missing. It is on the PC's screen, beside the code.");
        if (at.indexOf(':') < 0) at += ":" + Line.PORT;
        return new Code(s, at, "");
    }
}
