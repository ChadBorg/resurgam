package org.resurgam.legion;

import java.io.BufferedInputStream;
import java.io.Closeable;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.json.JSONObject;

/**
 * The line between a screen and the one who looks at it, straight from device to device. The one who is seen calls, and both prove with a key that the PC
 * has made for this one look that they are who they say. See SIGHT's contract: records of a head (16 bytes) and what follows.
 */
final class Ray implements Closeable {
    static final int SHAPE = 1, PICTURE = 2, SOUND = 3, WORD = 4, ECHO = 5, PAD = 16, POINT = 17, ROLL = 18, PING = 19, KEY = 20, TEXT = 21, SEEN = 22, WISH = 23, BYE = 24;
    static final int QUIET = 5000, STRANGERS = 5;
    private static final int[] FROM_SEEN = {0, 4096, 8 << 20, 4096, 4096, 8}, FROM_VIEWER = {14, 240, 240, 8, 3, 4096, 8, 1024, 0};

    /** Whoever hears what comes. From one thread, one after the other. */
    interface Ear {
        /** A whole record. data is used again afterwards, size says how much of it counts. */
        void got(int kind, int flags, long time, byte[] data, int size) throws IOException;
    }

    final Socket socket;
    private final InputStream in;
    private final OutputStream out;
    private final byte[] first = new byte[16 + 65536];
    private byte[] room = new byte[1 << 18];
    private final boolean seen;                         // whether this end is the one that is seen
    // For later(): its thread begins with the first one. When thousands wait, the line is stuck: then it ends, and the other end lets go of everything
    private final ThreadPoolExecutor hand = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new LinkedBlockingQueue<>(4096), r -> {
        Thread t = new Thread(r, "hand");
        t.setDaemon(true);
        return t;
    }, (r, all) -> close());

    private Ray(Socket socket, boolean seen) throws IOException {
        this.socket = socket;
        this.seen = seen;
        socket.setTcpNoDelay(true);
        socket.setSoTimeout(QUIET);
        in = new BufferedInputStream(socket.getInputStream(), 1 << 16);
        out = socket.getOutputStream();
    }

    // ---------------------------------------------------------------- who is there

    /** The key for this one look, out of what the PC has sent. head: who this device is for the PC. */
    static byte[] open(Key own, String id, String head, String seal) throws IOException {
        if (!seal.matches("[0-9a-f]{64}")) throw new IOException("seal");
        byte[] cover;
        try {
            cover = own.sign(Text.bytes("sight\n" + id + "\n" + head));
        } catch (Exception e) {
            throw new IOException("keystore");
        }
        byte[] key = new byte[32];
        for (int i = 0; i < 32; i++) key[i] = (byte) (cover[i] ^ Integer.parseInt(seal.substring(2 * i, 2 * i + 2), 16));
        return key;
    }

    private static String proof(byte[] key, String side, String id, String a, String b) throws IOException {
        try {
            Mac m = Mac.getInstance("HmacSHA256");
            m.init(new SecretKeySpec(key, "HmacSHA256"));
            return Text.hex(m.doFinal(Text.bytes(side + "\n1\n" + id + "\n" + a + "\n" + b)));
        } catch (java.security.GeneralSecurityException e) {
            throw new IOException("hmac");
        }
    }

    /** One line, byte by byte: what comes after it isn't touched. */
    private static String line(InputStream in, long end, Socket s, int most) throws IOException {
        StringBuilder b = new StringBuilder();
        while (true) {
            long left = (end - System.nanoTime()) / 1000000;
            if (left <= 0) throw new IOException("slow");
            s.setSoTimeout((int) left);
            int c = in.read();
            if (c < 0) throw new EOFException();
            if (c == '\n') return b.toString();
            if (b.length() >= most) throw new IOException("long");
            b.append((char) c);
        }
    }

    /** A port for one caller, only on the address inside Tailscale. */
    static ServerSocket door(InetAddress own) throws IOException {
        ServerSocket s = new ServerSocket();
        s.setReuseAddress(false);
        s.bind(new InetSocketAddress(own, 0), 2);
        return s;
    }

    /** The viewer: lets in the one who can prove itself, and shuts the door behind it. */
    static Ray await(ServerSocket door, String id, byte[] key, int seconds, Halt halt) throws IOException {
        halt.holds(door);
        long until = System.nanoTime() + seconds * 1000000000L;
        try {
            for (int strangers = 0; strangers < STRANGERS; strangers++) {
                long left = (until - System.nanoTime()) / 1000000;
                if (left <= 0) throw new java.net.SocketTimeoutException();
                door.setSoTimeout((int) left);
                Socket s = door.accept();
                halt.holds(s);
                try {
                    Ray r = new Ray(s, false);
                    long end = System.nanoTime() + QUIET * 1000000L;
                    String[] hello = line(r.in, end, s, 300).split(" ", -1);
                    if (hello.length != 5 || !hello[0].equals("LEGION") || !hello[1].equals("SIGHT") || !hello[2].equals("1") || !hello[3].equals(id) || !hello[4].matches("[0-9a-f]{32}")) throw new IOException("stranger");
                    String b = Text.number(32);
                    r.out.write(Text.bytes(b + " " + proof(key, "viewer", id, hello[4], b) + "\n"));
                    if (!Text.same(line(r.in, end, s, 300), proof(key, "seen", id, hello[4], b))) throw new IOException("stranger");
                    s.setSoTimeout(QUIET);
                    return r;
                } catch (IOException e) {
                    halt.drops(s);
                    Halt.shut(s);
                    if (halt.on()) throw e;
                }
            }
            throw new IOException("strangers");
        } finally {
            halt.drops(door);
            Halt.shut(door);
        }
    }

    /** The one that is seen: calls, and goes on only when the other one has proven itself. way: the PC's usual door, where it listens there. */
    static Ray call(String host, int port, String id, byte[] key, String way, Halt halt) throws IOException {
        Socket s = new Socket();
        halt.holds(s);
        try {
            s.connect(new InetSocketAddress(host, port), QUIET);
            Ray r = new Ray(s, true);
            long end = System.nanoTime() + QUIET * 1000000L;
            if (!way.isEmpty()) {
                r.out.write(Text.bytes("GET " + way + " HTTP/1.1\r\nHost: " + host + ":" + port + "\r\nConnection: Upgrade\r\nUpgrade: legion-sight\r\n\r\n"));
                boolean open = line(r.in, end, s, 2000).contains(" 101 ");
                while (!line(r.in, end, s, 2000).trim().isEmpty());
                if (!open) throw new IOException("closed");
            }
            String a = Text.number(32);
            r.out.write(Text.bytes("LEGION SIGHT 1 " + id + " " + a + "\n"));
            String[] back = line(r.in, end, s, 300).split(" ", -1);
            if (back.length != 2 || !back[0].matches("[0-9a-f]{32}") || !Text.same(back[1], proof(key, "viewer", id, a, back[0]))) throw new IOException("stranger");
            r.out.write(Text.bytes(proof(key, "seen", id, a, back[0]) + "\n"));
            s.setSoTimeout(QUIET);
            return r;
        } catch (IOException e) {
            halt.drops(s);
            Halt.shut(s);
            throw e;
        }
    }

    // ---------------------------------------------------------------- records

    /**
     * For whatever may come from Android's main thread, as every touch and button does: Android ends an app that writes to the network there. It goes out from a
     * thread of its own, one after the other, and nothing is left out. If the line is gone, hear() notices.
     */
    void later(int kind, byte[] data) {
        hand.execute(() -> {
            try {
                say(kind, data);
            } catch (IOException e) {
                close();
            }
        });
    }

    /** From any thread but the main one, see later(). One record is never torn apart by another one. */
    void say(int kind, int flags, long time, byte[] data, int from, int size) throws IOException {
        synchronized (out) {
            ByteBuffer.wrap(first).put((byte) kind).put((byte) flags).putShort((short) 0).putInt(size).putLong(time);
            int with = Math.min(size, first.length - 16);       // head and beginning together: one packet for everything that is small
            if (size > 0) System.arraycopy(data, from, first, 16, with);
            out.write(first, 0, 16 + with);
            if (size > with) out.write(data, from + with, size - with);
        }
    }

    void say(int kind, byte[] data) throws IOException {
        say(kind, 0, 0, data, 0, data.length);
    }

    void say(int kind, JSONObject what) throws IOException {
        say(kind, Text.bytes(what.toString()));
    }

    /** The time of the picture that was just shown, or an echo. */
    void say(int kind, long number) throws IOException {
        say(kind, ByteBuffer.allocate(8).putLong(number).array());
    }

    private void fill(byte[] to, int size) throws IOException {
        for (int at = 0, n; at < size; at += n) if ((n = in.read(to, at, size - at)) < 0) throw new EOFException();
    }

    /** Until the line ends, by an exception in any case. */
    void hear(Ear ear) throws IOException {
        byte[] head = new byte[16];
        while (true) {
            fill(head, 16);
            ByteBuffer h = ByteBuffer.wrap(head);
            int kind = h.get() & 255, flags = h.get() & 255;
            h.getShort();
            int size = h.getInt(), own = seen ? kind - PAD : kind;
            long time = h.getLong();
            int[] may = seen ? FROM_VIEWER : FROM_SEEN;
            boolean known = own >= (seen ? 0 : 1) && own < may.length, other = seen ? kind < PAD && kind > 0 : kind >= PAD && kind <= BYE;
            if (size < 0 || other || size > (known ? may[own] : 65536)) throw new IOException("record");
            if (size > room.length) room = new byte[Math.min(8 << 20, Math.max(size, room.length * 2))];
            fill(room, size);
            if (known) ear.got(kind, flags, time, room, size);
        }
    }

    @Override public void close() {
        Halt.shut(socket);
        hand.shutdown();
    }
}
