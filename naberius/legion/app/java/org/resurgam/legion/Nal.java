package org.resurgam.legion;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;

/** What a decoder has to know before the first picture. It stands in front of every key picture (H.264 and HEVC, as Annex B). */
final class Nal {
    /** {what goes in csd-0, what goes in csd-1}: nothing in the second one for HEVC, and nothing at all when there is none. */
    static byte[][] sets(String codec, ByteBuffer picture) {
        ByteArrayOutputStream a = new ByteArrayOutputStream(), b = new ByteArrayOutputStream();
        ByteBuffer p = picture.duplicate();
        int end = p.limit(), at = mark(p, p.position(), end);
        while (at < end) {
            int head = p.get(at) & 255, next = mark(p, at, end), stop = next < end ? next - 3 : end;
            while (next < end && stop > at && p.get(stop - 1) == 0) stop--;
            int kind = codec.equals("hevc") ? head >> 1 & 63 : head & 31;
            ByteArrayOutputStream to = codec.equals("hevc") ? kind >= 32 && kind <= 34 ? a : null : kind == 7 ? a : kind == 8 ? b : null;
            if (to != null) {
                to.write(new byte[] {0, 0, 0, 1}, 0, 4);
                for (int i = at; i < stop; i++) to.write(p.get(i));
            } else if (codec.equals("hevc") ? kind < 32 : kind > 0 && kind < 6) break;     // the picture itself: they all came before it
            at = next;
        }
        return new byte[][] {a.toByteArray(), b.toByteArray()};
    }

    /** Where the next one begins, behind its 00 00 01. */
    private static int mark(ByteBuffer p, int from, int end) {
        for (int i = from; i + 3 < end; i++) if (p.get(i + 2) == 1 && p.get(i) == 0 && p.get(i + 1) == 0) return i + 3;
        return end;
    }

    private Nal() { }
}
