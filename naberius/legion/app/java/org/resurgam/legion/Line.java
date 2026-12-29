package org.resurgam.legion;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InterruptedIOException;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * Signed questions to the PC, as legion.py asks them. Its own few lines of HTTP over a plain socket: so Android's rule against unencrypted
 * lines stays on for everything else, nothing is ever repeated behind our back, and only one address is ever called.
 */
final class Line {
    static final int PORT = 47632;
    private static final int MOST = 32 << 20, IDLE = 12000;

    /** Tests only: the PC on 127.0.0.1. */
    static boolean alone;

    private String host = "", head = "app";
    private int port = PORT;
    private Key key;
    private volatile long skew;
    private volatile int turn;                          // grows with every new link, so nothing of the old one is used again
    private final ArrayDeque<Wire> idle = new ArrayDeque<>();
    private boolean rests;

    /** An answer. */
    static final class Reply {
        final int status;
        final Map<String, String> heads;
        final byte[] body;
        final int length;

        Reply(int status, Map<String, String> heads, byte[] body, int length) {
            this.status = status;
            this.heads = heads;
            this.body = body;
            this.length = length;
        }

        String get(String name) {
            String s = heads.get(name);
            return s == null ? "" : s;
        }
    }

    /** A piece of a file. */
    static final class Piece {
        final byte[] bytes;
        final int length;
        final long first, size;
        final String stamp;

        Piece(byte[] bytes, int length, long first, long size, String stamp) {
            this.bytes = bytes;
            this.length = length;
            this.first = first;
            this.size = size;
            this.stamp = stamp;
        }
    }

    private static final class Wire {
        final Socket socket;
        final InputStream in;
        final int turn;
        long used;

        Wire(Socket socket, int turn) throws IOException {
            this.socket = socket;
            this.turn = turn;
            in = new BufferedInputStream(socket.getInputStream(), 1 << 16);
        }
    }

    synchronized void link(String host, int port, Key key) {
        this.host = host;
        this.port = port;
        this.key = key;
        turn++;
        skew = 0;
        rest();
    }

    synchronized boolean linked() {
        return key != null;
    }

    /** Nobody looks any more: closes the lines that wait for more, and those still in use as soon as they are done. */
    void rest() {
        synchronized (idle) {
            rests = true;
            sheds();
        }
    }

    /** Closes the lines that wait for more. New ones may stay: another app may read a file through here while nobody looks (Drives). */
    void sheds() {
        synchronized (idle) {
            for (Wire w : idle) Halt.shut(w.socket);
            idle.clear();
        }
    }

    /** So many lines wait for more. */
    int free() {
        synchronized (idle) {
            return idle.size();
        }
    }

    void wake() {
        synchronized (idle) {
            rests = false;
        }
    }

    // ---------------------------------------------------------------- where it goes

    /** Which of this device's own addresses leads there. Nothing is sent to find it. */
    static InetAddress way(String to) {
        try (DatagramSocket s = new DatagramSocket()) {
            s.connect(new InetSocketAddress(to, 9));
            return s.getLocalAddress();
        } catch (IOException | RuntimeException e) {
            return null;
        }
    }

    /** Whether this looks like an address in Tailscale. */
    static boolean inside(String address) {
        String[] part = address.split("\\.", -1);
        if (part.length != 4 || !part[0].equals("100")) return false;
        for (String p : part) if (!p.matches("0|[1-9]\\d{0,2}") || Integer.parseInt(p) > 255) return false;
        int second = Integer.parseInt(part[1]);
        return second >= 64 && second < 128;
    }

    /** Whether the way there leads through Tailscale. Else a stranger at the same address would hear it. */
    static boolean open(String host) {
        if (alone && host.equals("127.0.0.1")) return true;
        InetAddress own = inside(host) ? way(host) : null;
        if (own == null || !inside(own.getHostAddress())) return false;
        if (!own.equals(way("192.0.2.1"))) return true;
        try {                                           // some providers use such addresses, too
            NetworkInterface at = NetworkInterface.getByInetAddress(own);
            return at != null && at.getName().startsWith("tun");
        } catch (IOException e) {
            return false;
        }
    }

    /** Where the PC is, and the key: only for Sight, which goes on from there by itself. */
    synchronized String host() {
        return host;
    }

    /** How far the PC's clock is ahead, as far as it had to be known. */
    synchronized long skew() {
        return skew;
    }

    synchronized int port() {
        return port;
    }

    synchronized Key key() {
        return key;
    }

    // ---------------------------------------------------------------- one question

    /** One question, unsigned: only for linking. */
    static JSONObject plain(String host, int port, String method, String path, JSONObject body, int[] status) throws Away {
        if (!open(host)) throw new Away("tailscale");
        byte[] data = body == null ? new byte[0] : Text.bytes(body.toString());
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(host, port), 5000);
            s.setSoTimeout(8000);
            s.getOutputStream().write(request(method, path, host, port, data, body == null ? "" : "Content-Type: application/json\r\n", false));
            Reply r = whole(new BufferedInputStream(s.getInputStream()), 1 << 16, new int[1]);
            status[0] = r.status;
            return Text.parse(new String(r.body, 0, r.length, StandardCharsets.UTF_8));
        } catch (JSONException e) {
            throw new Away("stranger");
        } catch (IOException | RuntimeException e) {
            throw new Away("silent");
        }
    }

    private static byte[] request(String method, String path, String host, int port, byte[] body, String more, boolean stay) {
        byte[] top = Text.bytes(method + " " + path + " HTTP/1.1\r\nHost: " + host + ":" + port + "\r\nLegion-Knows: app\r\n" + more + "Content-Length: " + body.length
                + "\r\nConnection: " + (stay ? "keep-alive" : "close") + "\r\n\r\n");
        byte[] all = java.util.Arrays.copyOf(top, top.length + body.length);
        System.arraycopy(body, 0, all, top.length, body.length);
        return all;
    }

    /** Reads the head of an answer. begun[0] is 1 as soon as anything of it came. */
    private static Reply hear(InputStream in, int[] begun) throws IOException {
        StringBuilder top = new StringBuilder();
        for (int c; ; ) {
            c = in.read();
            if (c < 0) throw new IOException("closed");
            begun[0] = 1;
            top.append((char) c);
            if (c == '\n' && top.length() > 3 && top.charAt(top.length() - 3) == '\n') break;
            if (top.length() > 32768) throw new IOException("head");
        }
        String[] lines = top.toString().split("\r\n");
        if (!lines[0].matches("HTTP/1\\.[01] \\d{3}( .*)?")) throw new IOException("no answer");
        Map<String, String> heads = new HashMap<>();
        for (int i = 1; i < lines.length; i++) {
            int colon = lines[i].indexOf(':');
            if (colon > 0) heads.put(lines[i].substring(0, colon).trim().toLowerCase(Locale.ROOT), lines[i].substring(colon + 1).trim());
        }
        String length = heads.get("content-length");
        if (length == null || !length.matches("\\d{1,15}") || heads.containsKey("transfer-encoding")) throw new IOException("length");
        return new Reply(Integer.parseInt(lines[0].substring(9, 12)), heads, null, 0);
    }

    private static Reply whole(InputStream in, int most, int[] begun) throws IOException {
        Reply top = hear(in, begun);
        if (Long.parseLong(top.get("content-length")) > most) throw new IOException("length");
        byte[] body = new byte[Integer.parseInt(top.get("content-length"))];
        for (int have = 0, n; have < body.length; have += n)
            if ((n = in.read(body, have, body.length - have)) < 0) throw new IOException("cut off");
        return new Reply(top.status, top.heads, body, body.length);
    }

    private static final class Asked {
        final Reply reply;
        final String number;

        Asked(Reply reply, String number) {
            this.reply = reply;
            this.number = number;
        }
    }

    private Asked once(String method, String path, byte[] body, String more, long end, Halt halt, int most) throws Away {
        String host;
        int port, turn;
        Key key;
        synchronized (this) {
            host = this.host;
            port = this.port;
            key = this.key;
            turn = this.turn;
        }
        if (key == null) throw new Away("unlinked");
        if (halt.on()) throw new Away("stopped");
        if (!open(host)) throw new Away("tailscale");
        boolean stay = path.startsWith("/look");
        for (int go = 0; ; go++) {                      // a line that waited may be dead by now: then once more on a new one
            Wire wire = stay && go == 0 && method.equals("GET") ? taken(turn) : null;
            boolean old = wire != null;
            int[] begun = new int[1];
            Socket s = old ? wire.socket : new Socket();
            halt.holds(s);
            try {
                if (wire == null) {
                    s.setTcpNoDelay(true);
                    s.connect(new InetSocketAddress(host, port), (int) Math.max(1, Math.min(6000, left(end))));
                    wire = new Wire(s, turn);
                }
                String number = Text.number(24), sum = Text.sum(body, 0, body.length);
                long when = System.currentTimeMillis() + skew;
                String mac = Text.hex(key.sign(Text.bytes(method + "\n" + path + "\n" + when + "\n" + number + "\n" + sum)));
                wire.socket.setSoTimeout((int) Math.max(1, left(end)));
                wire.socket.getOutputStream().write(request(method, path, host, port, body, "Legion: " + head + " " + when + " " + number + " " + sum + " " + mac + "\r\n" + more, stay));
                Reply r = whole(wire.in, most, begun);
                halt.drops(s);
                if (stay && !r.get("connection").equalsIgnoreCase("close")) back(wire);
                else Halt.shut(wire.socket);
                return new Asked(r, number);
            } catch (IOException e) {
                halt.drops(s);
                Halt.shut(s);
                if (halt.on()) throw new Away("stopped");
                if (old && begun[0] == 0 && !(e instanceof InterruptedIOException)) continue;
                throw new Away(e instanceof InterruptedIOException && left(end) <= 5 ? "slow" : "silent");
            } catch (Exception e) {                     // the Keystore
                halt.drops(s);
                Halt.shut(s);
                throw new Away("locked");
            }
        }
    }

    private static long left(long end) {
        return (end - System.nanoTime()) / 1000000;
    }

    private Wire taken(int turn) {
        synchronized (idle) {
            for (Wire w; (w = idle.pollLast()) != null; Halt.shut(w.socket))
                if (w.turn == turn && System.nanoTime() - w.used < IDLE * 1000000L) return w;
            return null;
        }
    }

    private void back(Wire wire) {
        synchronized (idle) {
            wire.used = System.nanoTime();
            idle.addLast(wire);
            if (rests || idle.size() > 6) Halt.shut(idle.pollFirst().socket);
        }
    }

    private boolean ours(String proof, String text) throws Away {
        Key key;
        synchronized (this) {
            key = this.key;
        }
        try {
            return key != null && Text.same(proof, Text.hex(key.sign(Text.bytes(text))));
        } catch (Exception e) {
            throw new Away("locked");
        }
    }

    /** What went wrong, or nothing if it's to be asked once more. */
    private void refused(Asked a, int go) throws Away, No {
        Reply r = a.reply;
        boolean ours = ours(r.get("legion"), "reply\n" + a.number + "\n" + r.status + "\n" + Text.sum(r.body, 0, r.length));
        JSONObject what;
        try {
            what = Text.parse(new String(r.body, 0, r.length, StandardCharsets.UTF_8));
        } catch (JSONException e) {
            throw new Away("stranger");
        }
        if (r.status == 401 && ours && what.has("clock") && go < 2) {           // the PC's clock counts
            skew = what.optLong("clock") - System.currentTimeMillis();
            return;
        }
        if (ours && (what.optString("problem").equals("clock") || what.optString("problem").equals("repeated"))) throw new Away("clock");
        if (r.status == 401) throw new Away("unknown");         // it can't sign for somebody it doesn't know, so this may be anybody. The key stays
        if (!ours || r.status == 200) throw new Away("stranger");
        throw new No(r.status, what);
    }

    /** Asks, checks the answer. seconds: how long at most. */
    JSONObject ask(String method, String path, byte[] body, double seconds, Halt halt) throws Away, No {
        long end = System.nanoTime() + (long) (seconds * 1e9);
        for (int go = 0; ; go++) {
            Asked a = once(method, path, body, "", end, halt, MOST);
            if (a.reply.status == 200 && ours(a.reply.get("legion"), "reply\n" + a.number + "\n200\n" + Text.sum(a.reply.body, 0, a.reply.length))) {
                try {
                    return Text.parse(new String(a.reply.body, 0, a.reply.length, StandardCharsets.UTF_8));
                } catch (JSONException e) {
                    throw new Away("stranger");
                }
            }
            refused(a, go);
        }
    }

    JSONObject ask(String method, String path, JSONObject body, double seconds, Halt halt) throws Away, No {
        return ask(method, path, body == null ? new byte[0] : Text.bytes(body.toString()), seconds, halt);
    }

    /** Bytes that are signed as a piece. */
    private Reply bytes(String path, double seconds, Halt halt) throws Away, No {
        long end = System.nanoTime() + (long) (seconds * 1e9);
        for (int go = 0, busy = 0; ; ) {
            Asked a = once("GET", path, new byte[0], "", end, halt, 5 << 20);
            Reply r = a.reply;
            if (r.status == 200 && ours(r.get("legion"), "piece\n" + a.number + "\n200\n" + r.get("legion-file") + "\n" + Text.sum(r.body, 0, r.length))) return r;
            try {
                refused(a, go++);
            } catch (No n) {
                if (n.status != 429 || busy++ > 20) throw n;
                halt.sleep(150 + 50 * busy);            // too many at once
            }
        }
    }

    /** One piece of a file. stamp: which version of it, or "". */
    Piece piece(String where, long first, int size, String stamp, double seconds, Halt halt) throws Away, No {
        return piece("/look/read?at=" + Text.encode(where) + "&first=" + first + "&size=" + size + (stamp.isEmpty() ? "" : "&stamp=" + Text.encode(stamp)), first, size, seconds, halt);
    }

    /** One piece of the new version of this app with that number. */
    Piece app(long first, int size, int number, double seconds, Halt halt) throws Away, No {
        Piece p = piece("/app/file?first=" + first + "&size=" + size, first, size, seconds, halt);
        if (!p.stamp.equals(String.valueOf(number))) throw new No(409, "changed", "An even newer one came in between.");
        return p;
    }

    private Piece piece(String path, long first, int size, double seconds, Halt halt) throws Away, No {
        Reply r = bytes(path, seconds, halt);
        String[] p = r.get("legion-file").split(" ");
        try {
            Piece got = new Piece(r.body, r.length, Long.parseLong(p[0]), Long.parseLong(p[2]), p.length > 3 ? p[3] : "");
            if (got.first != first || Integer.parseInt(p[1]) != r.length || r.length > size || first + r.length > got.size || r.length == 0 && first < got.size) throw new Away("stranger");
            return got;
        } catch (RuntimeException e) {
            throw new Away("stranger");
        }
    }

    /** A piece of a file that waits for the Thor. These aren't signed: the sum of the whole one stands in the signed news. */
    byte[] file(String id, long first, int size, double seconds, Halt halt) throws Away, No {
        long end = System.nanoTime() + (long) (seconds * 1e9);
        for (int go = 0; ; go++) {
            Asked a = once("GET", "/file/" + id, new byte[0], "Range: bytes=" + first + "-" + (first + size - 1) + "\r\n", end, halt, size);
            if (a.reply.status == 206 && a.reply.get("content-range").startsWith("bytes " + first + "-")) return a.reply.body;
            if (a.reply.status == 200 && first == 0) return a.reply.body;       // an empty one
            refused(a, go);
        }
    }

    /** The small picture a device has ready. */
    byte[] small(String where, Halt halt) throws Away, No {
        Reply r = bytes("/look/small?at=" + Text.encode(where), 10, halt);
        return java.util.Arrays.copyOf(r.body, r.length);
    }
}
