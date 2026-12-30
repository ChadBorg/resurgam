package org.resurgam.legion;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * What lies half in Download/Legion because the app itself began it there. Only that may ever be cleared away. Whether Android would allow it says
 * nothing: it lets the app delete everything the app ever brought, and what others share with the right to write. A whole one is the owner's.
 */
final class Halves {
    private final Supplier<String> read;
    private final Consumer<String> write;

    Halves(Supplier<String> read, Consumer<String> write) {
        this.read = read;
        this.write = write;
    }

    synchronized void add(String ref) {
        LinkedHashSet<String> all = all();
        if (all.add(ref)) write.accept(String.join("\n", all));
    }

    /** True if it was one. From now on it isn't any more. */
    synchronized boolean take(String ref) {
        LinkedHashSet<String> all = all();
        if (!all.remove(ref)) return false;
        write.accept(String.join("\n", all));
        return true;
    }

    private LinkedHashSet<String> all() {
        String s = read.get();
        return new LinkedHashSet<>(s.isEmpty() ? Arrays.asList() : Arrays.asList(s.split("\n")));
    }
}
