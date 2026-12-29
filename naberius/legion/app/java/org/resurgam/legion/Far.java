package org.resurgam.legion;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import org.json.JSONObject;

/**
 * A file that stays on another device and is read here, anywhere in it, as another app's program reads an open file. In blocks: what was
 * read lately stays, and who reads on evenly finds the next ones here already. A PC that doesn't answer is an error after some seconds,
 * and from then on at once: whoever reads must never hang.
 */
final class Far {
    static final int BLOCK = 512 << 10;
    private static final int KEEP = 32, AHEAD = 6;
    private static final double PATIENCE = 5;
    private static final long REST = 3000;

    final long size;
    private final String where, stamp;
    private final Line line;
    private final Turns turns;
    private final ExecutorService hands;
    private final Halt halt = new Halt();
    private final Map<Long, Future<byte[]>> blocks = new LinkedHashMap<Long, Future<byte[]>>(64, .75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<Long, Future<byte[]>> oldest) {
            return size() > KEEP;
        }
    };
    private long last = -2, dead;
    private int run;

    Far(Line line, Turns turns, ExecutorService hands, String where) throws Away, No {
        this.line = line;
        this.turns = turns;
        this.hands = hands;
        this.where = where;
        JSONObject about = line.ask("GET", "/look/about?at=" + Text.encode(where), (JSONObject) null, PATIENCE, halt);
        size = about.optLong("size", -1);
        stamp = about.optString("stamp");
        if (size < 0 || stamp.isEmpty()) throw new No(415, "kind", "This isn't a file.");
    }

    // ---------------------------------------------------------------- names that other apps may use

    /** "mark/box:/Films/x.mkv" -> "box:/Films/x.mkv", or null. The mark is new with every link: what was allowed for the PC of before doesn't open the next one. */
    static String place(String id, String mark) {
        if (mark.isEmpty() || !id.startsWith(mark + "/")) return null;
        String where = id.substring(mark.length() + 1);
        if (!where.matches("(?s)(go|box):(/.*)?") || where.indexOf('\0') >= 0) return null;
        int at = where.indexOf(':') + 1;
        if (at == where.length()) return where;
        for (String part : where.substring(at + 1).split("/", -1)) {
            // nothing that leads up, whichever way Windows reads it: "..", ".. ", "...", "a\\..\\b"
            if (part.replaceAll("[. ]+$", "").isEmpty() || where.startsWith("box:") && part.indexOf('\\') >= 0) return null;
        }
        return where;
    }

    static boolean inside(String folder, String what) {
        return what.startsWith(folder + "/") && !what.equals(folder + "/");
    }

    // ---------------------------------------------------------------- reading

    private static long now() {
        return System.nanoTime() / 1000000;
    }

    private Future<byte[]> start(long b) {
        Future<byte[]> f = blocks.get(b);
        if (f == null) blocks.put(b, f = hands.submit(() -> fetch(b)));
        return f;
    }

    private byte[] fetch(long b) throws Away, No {
        long first = b * BLOCK;
        int wanted = (int) Math.min(BLOCK, size - first);
        byte[] all = new byte[wanted];
        for (int have = 0; have < wanted; ) {           // the other device may give less at once
            Turns.take(turns.pieces, halt);
            try {
                Line.Piece p = line.piece(where, first + have, wanted - have, stamp, PATIENCE, halt);
                if (p.size != size || p.length == 0) throw new No(409, "changed", "");
                System.arraycopy(p.bytes, 0, all, have, p.length);
                have += p.length;
            } finally {
                turns.pieces.release();
            }
        }
        return all;
    }

    private byte[] block(long b) throws Away, No {
        for (int go = 0; ; go++) {
            final Future<byte[]> f;
            synchronized (blocks) {
                if (!blocks.containsKey(b) && dead != 0 && now() - dead < REST) throw new Away("silent");
                if (b != last) run = b == last + 1 ? run + 1 : 0;
                last = b;
                f = start(b);
                for (int i = 1; i <= Math.min(AHEAD, run * 2) && (b + i) * BLOCK < size; i++) start(b + i);
            }
            try {
                byte[] all = f.get((long) (PATIENCE * 1000) + 1000, TimeUnit.MILLISECONDS);
                dead = 0;
                return all;
            } catch (ExecutionException | TimeoutException e) {
                synchronized (blocks) {
                    blocks.values().removeIf(x -> x == f || x.isDone() && broken(x));
                }
                if (halt.on()) throw new Away("stopped");
                if (e.getCause() instanceof No) throw (No) e.getCause();
                if (go > 0 || e instanceof TimeoutException) {
                    dead = now();
                    throw new Away("silent");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new Away("stopped");
            }
        }
    }

    private static boolean broken(Future<byte[]> f) {
        try {
            f.get();
            return false;
        } catch (Exception e) {
            return true;
        }
    }

    /** As many as were asked for, fewer only at the end: less than that means "the end" to whoever reads. */
    synchronized int read(long at, byte[] into, int length) throws Away, No {
        if (at < 0 || at >= size || length <= 0) return 0;
        int n = (int) Math.min(Math.min(length, into.length), size - at);
        for (int done = 0; done < n; ) {
            byte[] b = block((at + done) / BLOCK);
            int from = (int) ((at + done) % BLOCK), some = Math.min(n - done, b.length - from);
            System.arraycopy(b, from, into, done, some);
            done += some;
        }
        return n;
    }

    void close() {
        halt.stop();
        synchronized (blocks) {
            blocks.clear();
        }
    }
}
