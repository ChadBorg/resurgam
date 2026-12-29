package org.resurgam.legion;

import java.io.IOException;
import java.io.InputStream;

/**
 * Part of a file as a stream for the WebView. A question for "bytes=1000-" is answered with what begins at 1000, and yet the WebView
 * skips 1000 bytes of that before it reads (Chromium, input_stream_reader.cc). So that skip is swallowed here, and only that.
 */
final class Slice extends InputStream {
    private final Pull pull;
    private final long size;
    private long swallow, left;
    private Line.Piece piece;
    private int at;
    private boolean read;

    Slice(Pull pull, long first, long length) {
        this.pull = pull;
        size = pull.size;
        swallow = first;
        left = length;
    }

    /** The WebView takes this for the size of the whole file and works out the length of the part from it. Bigger than it can count: 0, "I don't know". */
    @Override public int available() {
        return read || size > Integer.MAX_VALUE ? 0 : (int) size;
    }

    @Override public long skip(long n) throws IOException {
        if (!read && swallow > 0) {
            long some = Math.min(n, swallow);
            swallow -= some;
            return some;
        }
        byte[] waste = new byte[(int) Math.min(n, 1 << 16)];
        int got = read(waste, 0, waste.length);
        return Math.max(0, got);
    }

    @Override public int read() throws IOException {
        byte[] one = new byte[1];
        return read(one, 0, 1) < 0 ? -1 : one[0] & 255;
    }

    @Override public int read(byte[] b, int from, int length) throws IOException {
        read = true;
        if (length == 0) return 0;
        if (left <= 0) return -1;
        try {
            while (piece == null || at >= piece.length) {
                piece = pull.next();
                at = 0;
                if (piece == null) throw new IOException("too short");
            }
        } catch (Away | No e) {
            throw new IOException(e.getMessage());
        }
        int n = (int) Math.min(Math.min(length, left), piece.length - at);
        System.arraycopy(piece.bytes, at, b, from, n);
        at += n;
        left -= n;
        return n;
    }

    @Override public void close() {
        pull.stop();
    }
}
