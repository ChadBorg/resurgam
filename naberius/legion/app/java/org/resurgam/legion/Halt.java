package org.resurgam.legion;

import java.io.Closeable;
import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

/** Ends something that waits, from another thread. */
final class Halt {
    private boolean on;
    private int nudges;
    private final Set<Closeable> open = new HashSet<>();

    synchronized boolean on() {
        return on;
    }

    synchronized void stop() {
        on = true;
        for (Closeable c : open) shut(c);
        open.clear();
        notifyAll();
    }

    /** What to close when it's stopped. */
    synchronized void holds(Closeable what) {
        if (on) shut(what);
        else open.add(what);
    }

    synchronized void drops(Closeable what) {
        open.remove(what);
    }

    /** Whoever sleeps goes on now. */
    synchronized void nudge() {
        nudges++;
        notifyAll();
    }

    /** Waits, or less if it's stopped or nudged. */
    synchronized void sleep(long ms) {
        long end = System.nanoTime() + ms * 1000000;
        int before = nudges;
        for (long left; !on && nudges == before && (left = (end - System.nanoTime()) / 1000000) > 0; ) {
            try {
                wait(left);
            } catch (InterruptedException e) {
                on = true;
            }
        }
    }

    static void shut(Closeable what) {
        try {
            if (what != null) what.close();
        } catch (IOException e) {
            // it is gone either way
        }
    }
}
