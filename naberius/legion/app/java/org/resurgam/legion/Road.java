package org.resurgam.legion;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/**
 * What kind of way lies between this device and home: one that costs the owner's data, a long one, or the Wi-Fi at home. A screen begins with less on the first two.
 * Two signs, because a phone's hotspot doesn't always tell Android that it costs. Only asked while "Save data on a hotspot" is on (Sight.sparing).
 */
final class Road {
    static final String COSTS = "This line costs data", FAR = "The way home is long";
    /** From so many ms to the PC and back on it's a long way; and so often, so far apart, it is asked before that is believed. */
    static int LONG = 25, KNOCKS = 5, APART = 200;
    private final String known;
    private final Future<Long> knocks;

    /** Knocks at the PC's door meanwhile, if that has to be. lan: the PC's address at home, "" if it never said it. */
    Road(Line line, ExecutorService hands, Halt halt, String lan, boolean costs) {
        known = costs ? COSTS : near(lan) ? "" : null;
        knocks = known != null ? null : hands.submit(() -> knock(line, halt));
    }

    /** COSTS, FAR or "": nothing special. Null: not known, the PC doesn't open. That isn't far: it sleeps. At home the first knock says it, away it takes a second. */
    String why() {
        if (known != null) return known;
        try {
            long best = knocks.get(KNOCKS * (APART + 1000L), TimeUnit.MILLISECONDS);
            return best < 0 ? null : best < LONG ? "" : FAR;
        } catch (InterruptedException | ExecutionException | TimeoutException e) {
            return null;
        }
    }

    /** Whether this device is in the PC's own Wi-Fi: then the way is never a long one, however slowly a PC answers that has just been asleep. */
    static boolean near(String lan) {
        String own = own(lan);
        return own != null && net(own).equals(net(lan));
    }

    /** Whether it's surely in another network than the PC's own. */
    static boolean away(String lan) {
        return apart(lan, own(lan));
    }

    /** own: this device's address on the way to lan. Not known is no: the PC never said where it is, there's no network here, or Tailscale itself says it knows the way, which it also does at home. */
    static boolean apart(String lan, String own) {
        return own != null && !Line.inside(own) && !net(own).equals(net(lan));
    }

    private static String own(String lan) {
        InetAddress own = lan.matches("\\d{1,3}(\\.\\d{1,3}){3}") ? Line.way(lan) : null;
        return own == null ? null : own.getHostAddress();
    }

    /** "192.168.1." */
    private static String net(String address) {
        return address.replaceAll("\\d+$", "");
    }

    /** How many ms a knock takes at best; -1: nobody opened. One alone would call a Wi-Fi far that dozes, or a tunnel that hasn't found the short way yet. */
    private static long knock(Line line, Halt halt) {
        long best = -1;
        for (int i = 0; i < KNOCKS && (best < 0 || best >= LONG); i++) {
            if (i > 0) halt.sleep(APART);
            if (halt.on()) return -1;
            long t = System.nanoTime();
            try (Socket s = new Socket()) {
                s.connect(new InetSocketAddress(line.host(), line.port()), 1000);
            } catch (IOException | IllegalArgumentException e) {
                return -1;
            }
            long ms = (System.nanoTime() - t) / 1000000;
            best = best < 0 ? ms : Math.min(best, ms);
        }
        return best;
    }
}
