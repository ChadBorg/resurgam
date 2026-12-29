package org.resurgam.legion;

import java.util.ArrayDeque;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;

/** Reads a file of another device in pieces, some ahead, in the right order. The pieces grow while the line is quick. */
final class Pull {
    static final int SMALL = 256 << 10, BIG = 4 << 20;

    private static final class Got {
        final Line.Piece piece;
        final double took;

        Got(Line.Piece piece, double took) {
            this.piece = piece;
            this.took = took;
        }
    }

    final long size;
    final String stamp;
    private final Line line;
    private final Turns turns;
    private final ExecutorService hands;
    private final Halt halt;
    private final String where;
    private final int ahead;
    private final double patience;
    private final ArrayDeque<Future<Got>> coming = new ArrayDeque<>();
    private Line.Piece now;
    private long next;
    private final long end;
    private int step;

    /** Asks for the first piece at once, so what comes back knows how big the file is. last: the last byte wanted, -1 for all of it. */
    Pull(Line line, Turns turns, ExecutorService hands, Halt halt, String where, String stamp, long first, long last, int ahead, double patience) throws Away, No {
        this.line = line;
        this.turns = turns;
        this.hands = hands;
        this.halt = halt;
        this.where = where;
        this.ahead = ahead;
        this.patience = patience;
        int begin = last < 0 ? SMALL : (int) Math.min(SMALL, Math.max(1, last - first + 1));
        Got got = fetch(first, begin, stamp);
        now = got.piece;
        size = now.size;
        this.stamp = now.stamp;
        end = last < 0 ? size : Math.min(size, last + 1);
        next = first + now.length;
        step = grown(SMALL, got.took);
    }

    private Got fetch(long first, int size, String stamp) throws Away, No {
        Turns.take(turns.pieces, halt);
        long begun = System.nanoTime();
        try {
            return new Got(line.piece(where, first, size, stamp, patience, halt), (System.nanoTime() - begun) / 1e9);
        } finally {
            turns.pieces.release();
        }
    }

    private static int grown(int step, double took) {
        return took < .5 ? Math.min(BIG, step * 2) : took > 3 ? Math.max(SMALL, step / 2) : step;
    }

    private void order() {
        while (coming.size() < ahead && next < end) {
            final long first = next;
            final int size = (int) Math.min(step, end - next);
            coming.add(hands.submit(() -> fetch(first, size, stamp)));
            next += size;
        }
    }

    /** The next piece, or nothing at the end. */
    Line.Piece next() throws Away, No {
        if (halt.on()) throw new Away("stopped");
        order();
        if (now != null) {
            Line.Piece p = now;
            now = null;
            return p.length == 0 ? null : p;
        }
        Future<Got> f = coming.poll();
        if (f == null) return null;
        try {
            Got got = f.get();
            step = grown(step, got.took);
            order();
            return got.piece;
        } catch (ExecutionException e) {
            stop();
            if (e.getCause() instanceof Away) throw (Away) e.getCause();
            if (e.getCause() instanceof No) throw (No) e.getCause();
            throw new Away("silent");
        } catch (InterruptedException e) {
            stop();
            throw new Away("stopped");
        }
    }

    void stop() {
        halt.stop();
        for (Future<Got> f : coming) f.cancel(false);
        coming.clear();
    }
}
