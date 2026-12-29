package org.resurgam.legion;

/** Keys of a keyboard: Linux' numbers (as our own line has them, and Android's scan codes) and what Windows calls the same key. */
final class Codes {
    private static final int[] WINDOWS = new int[256];

    static {
        String row = "1234567890";
        for (int i = 0; i < 10; i++) WINDOWS[2 + i] = row.charAt(i);
        letters(16, "QWERTYUIOP");
        letters(30, "ASDFGHJKL");
        letters(44, "ZXCVBNM");
        for (int i = 0; i < 10; i++) WINDOWS[59 + i] = 0x70 + i;                // F1 to F10
        int[][] more = {{1, 0x1b}, {12, 0xbd}, {13, 0xbb}, {14, 8}, {15, 9}, {26, 0xdb}, {27, 0xdd}, {28, 13}, {29, 0xa2}, {39, 0xba}, {40, 0xde}, {41, 0xc0}, {42, 0xa0}, {43, 0xdc}, {51, 0xbc}, {52, 0xbe}, {53, 0xbf}, {54, 0xa1},
                {55, 0x6a}, {56, 0xa4}, {57, 0x20}, {58, 0x14}, {69, 0x90}, {70, 0x91}, {71, 0x67}, {72, 0x68}, {73, 0x69}, {74, 0x6d}, {75, 0x64}, {76, 0x65}, {77, 0x66}, {78, 0x6b}, {79, 0x61}, {80, 0x62}, {81, 0x63}, {82, 0x60}, {83, 0x6e},
                {86, 0xe2}, {87, 0x7a}, {88, 0x7b}, {96, 13}, {97, 0xa3}, {98, 0x6f}, {99, 0x2c}, {100, 0xa5}, {102, 0x24}, {103, 0x26}, {104, 0x21}, {105, 0x25}, {106, 0x27}, {107, 0x23}, {108, 0x28}, {109, 0x22}, {110, 0x2d}, {111, 0x2e},
                {113, 0xad}, {114, 0xae}, {115, 0xaf}, {119, 0x13}, {125, 0x5b}, {126, 0x5c}, {127, 0x5d}, {163, 0xb0}, {164, 0xb3}, {165, 0xb1}};
        for (int[] m : more) WINDOWS[m[0]] = m[1];
    }

    private static void letters(int first, String row) {
        for (int i = 0; i < row.length(); i++) WINDOWS[first + i] = row.charAt(i);
    }

    /** 0: there is none. */
    static int windows(int code) {
        return code < 0 || code > 255 ? 0 : WINDOWS[code];
    }

    /** Which bit of "held together with" this key is: shift 1, ctrl 2, alt 4, windows 8. */
    static int with(int code) {
        return code == 42 || code == 54 ? 1 : code == 29 || code == 97 ? 2 : code == 56 || code == 100 ? 4 : code == 125 || code == 126 ? 8 : 0;
    }

    private Codes() { }
}
