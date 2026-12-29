package org.resurgam.legion;

import java.util.concurrent.Semaphore;

/** How many questions run at once: the PC takes six from one device. Lists never wait for pictures. */
final class Turns {
    final Semaphore lists = new Semaphore(2, true), pieces = new Semaphore(4, true);

    /** Waits for its turn. */
    static void take(Semaphore of, Halt halt) throws Away {
        try {
            while (!of.tryAcquire(200, java.util.concurrent.TimeUnit.MILLISECONDS)) if (halt.on()) throw new Away("stopped");
        } catch (InterruptedException e) {
            throw new Away("stopped");
        }
    }
}
