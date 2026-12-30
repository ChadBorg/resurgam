package org.resurgam.legion;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpsConfigurator;
import com.sun.net.httpserver.HttpsServer;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.security.KeyStore;
import java.util.Map;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;

import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The real shell for a page in an ordinary browser: https://legion.local and https://files.legion.local answered by Files.java, the line between
 * page and shell over two requests, and a few extra places for whoever drives the test. desk.js starts it.
 */
public final class Desk {
    /** One page: what is meant for it waits in a line. */
    static final class Seat implements Stage.Page {
        final BlockingQueue<String> out = new LinkedBlockingQueue<>();

        @Override public void send(String words) {
            out.add(words);
        }
    }

    // stands behind shell.js: the page's end of the line is a real port, as in the app
    private static final String BRIDGE = "\n;(() => { const side = new URLSearchParams(location.search).get('side') || 'first', c = new MessageChannel(), q = []; let busy = false;"
            + "const push = async () => { if (busy) return; busy = true; while (q.length) await fetch('/desk/in?side=' + side, {method: 'POST', body: '[' + q.splice(0).join(',') + ']'}); busy = false; };"
            + "c.port2.onmessage = e => { q.push(e.data); push(); };"
            + "(async () => { const r = (await fetch('/desk/out?side=' + side)).body.pipeThrough(new TextDecoderStream()).getReader(); let s = '', begun = false; for (;;) { const {value, done} = await r.read(); if (done) return; s += value;"
            + "if (!begun) { begun = true; window.postMessage('legion', location.origin, [c.port1]); }"
            + "for (let i; (i = s.indexOf('\\n')) >= 0; s = s.slice(i + 1)) if (i) c.port2.postMessage(s.slice(0, i)); } })(); })();\n";

    static Fake fake;
    static Shell shell;
    static Check.World world;

    static Stage.Side side(HttpExchange x) {
        return Text.query(x.getRequestURI().toString(), "side").equals("second") ? shell.stage.second : shell.stage.first;
    }

    static void answer(HttpExchange x) throws IOException {
        try (x) {
            String host = String.valueOf(x.getRequestHeaders().getFirst("Host")).replaceFirst(":\\d+$", ""), path = x.getRequestURI().toString();
            if (host.equals("legion.local") && path.startsWith("/desk/")) {
                desk(x, path.substring(6).replaceFirst("\\?.*$", ""));
                return;
            }
            String range = x.getRequestHeaders().getFirst("Range");
            Files.Answer a = path.equals("/hello") ? shell.files.answer("GET", Files.PAGE + "/shell.js", null) : shell.files.answer(x.getRequestMethod(), "https://" + host + path, range);
            for (Map.Entry<String, String> h : a.heads.entrySet()) x.getResponseHeaders().set(h.getKey(), h.getValue());
            x.getResponseHeaders().set("Content-Type", a.type + (a.type.startsWith("text/") ? "; charset=utf-8" : ""));
            try (InputStream in = a.body; OutputStream out = x.getResponseBody()) {
                x.sendResponseHeaders(a.status, 0);
                if (a.status == 206) for (long left = Long.parseLong(a.heads.get("Content-Range").replaceFirst("bytes (\\d+)-.*", "$1")); left > 0; left -= in.skip(left));
                in.transferTo(out);
                if (path.equals("/shell.js")) out.write(Text.bytes(BRIDGE));
            }
        } catch (IOException e) {
            // the page went on: a film that was skipped in, a tab that was closed
        }
    }

    static void desk(HttpExchange x, String what) throws IOException {
        if (what.equals("out")) {
            Seat seat = new Seat();
            Stage.Side side = side(x);
            shell.on(() -> {
                shell.gone(side);
                side.page = seat;
            });
            x.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
            x.sendResponseHeaders(200, 0);
            try (OutputStream out = x.getResponseBody()) {
                out.write('\n');
                out.flush();
                while (true) {
                    out.write(Text.bytes(seat.out.take() + "\n"));
                    out.flush();
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                shell.on(() -> {
                    if (side.page == seat) shell.gone(side);
                });
            }
        }
        String body = new String(x.getRequestBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8), got = "{}";
        if (what.equals("in")) {
            Stage.Side side = side(x);
            for (JSONObject m : Check.each(Check.json("{\"all\":" + body + "}").optJSONArray("all"))) shell.on(() -> shell.hear(side, m.toString()));
        } else {
            JSONObject o = Check.json(body);
            if (what.equals("world")) {
                try {
                    got = Text.object("got", world.ask(o)).toString();
                } catch (IOException e) {
                    got = Text.object("wrong", e.getMessage()).toString();
                }
            } else if (what.equals("button")) shell.on(() -> shell.key(o.optString("name"), "key", o.optBoolean("down")));
            else if (what.equals("pad")) {              // the controller while another screen is seen, as Sight gets it
                JSONArray p = o.optJSONArray("pad");
                shell.sight.pad(p.optInt(0), p.optInt(1), p.optInt(2), p.optInt(3), p.optInt(4), p.optInt(5), p.optInt(6));
            } else if (what.equals("typing")) fake.keyboard = true;       // Android has brought it up
            else if (what.equals("stick")) shell.on(() -> shell.stick(o.optDouble("x"), o.optDouble("y")));
            else if (what.equals("tilt")) shell.on(() -> shell.tilt(o.optDouble("x"), o.optDouble("y")));
            else if (what.equals("screen")) {
                Stage.Side s = o.optString("side").equals("second") ? shell.stage.second : shell.stage.first;
                shell.on(() -> {
                    s.w = o.optInt("w");
                    s.h = o.optInt("h");
                    s.density = o.optDouble("density", 2.306);
                    s.hz = 120;
                    shell.seen(s, o.optBoolean("seen"));
                });
            } else if (what.equals("link")) got = shell.link((String) world.ask("pair"), "127.0.0.1:" + world.port).toString();
            else if (what.equals("pick")) fake.picks = o.optJSONArray("files") == null ? new JSONArray() : o.optJSONArray("files");
            else if (what.equals("share")) shell.on(() -> shell.shared(o.optJSONArray("files")));
            else if (what.equals("began")) got = Text.object("clock", began).toString();
            else if (what.equals("lamps")) {            // from now on it's a device with rings of light round its sticks. other: another app that colours them is there, too. quietly: only that is different, and nobody says so
                for (String side : new String[] {"l", "r"}) {
                    File f = new File(fake.lamps(), "sn3112" + side + "/led/brightness");
                    if (f.getParentFile().mkdirs()) java.nio.file.Files.write(f.toPath(), new byte[0]);
                }
                fake.made.put("joystick_led_light_picker_color", "#ff3a0f00,#ff3a0f00");
                fake.made.put("joystick_light_enabled", o.optString("menu", "1,1"));
                fake.made.put("led_light_brightness_percent", "0.7");
                fake.made.put("other", o.optBoolean("other") ? "1" : "0");
                if (!o.optBoolean("quietly")) {
                    shell.fire.start(shell::clock);
                    shell.fire.owns();
                    shell.fire.front(true, false);
                }
                got = Text.object("at", fake.lamps().getPath()).toString();
            } else if (what.equals("spare")) shell.fire.spare(o.optBoolean("on"));
            else if (what.equals("dump")) got = Text.object("dump", shell.dump()).toString();
            else if (what.equals("phone")) {            // what the device allows, and what Android says to a new version
                if (o.has("may")) fake.may = o.optBoolean("may");
                if (o.has("allows")) fake.allows = o.optBoolean("allows");
                if (o.has("returns")) fake.returns = o.optBoolean("returns");
                if (o.has("proven")) fake.keep("returned", o.optBoolean("proven") ? "did" : "");
                if (o.has("lent")) fake.lent = o.optBoolean("lent");
                if (o.has("patience")) Fresh.patience = o.optLong("patience");
                if (o.has("said")) shell.fresh.said(o.optString("said"));
                if (!fake.lent) shell.fresh.idle();
            } else if (what.equals("anew")) {           // the app is over, and Android starts it again, maybe with another number. The pages have to be loaded anew then
                fake = fake.killed();
                try {
                    Check.dead(shell, world);
                } catch (Exception e) {
                    throw new IOException(e);
                }
                fake.number = o.optInt("number", fake.number);
                if (o.has("news")) {
                    fake.news = new java.util.ArrayList<>();
                    for (int i = 0; i < Text.list(o, "news").length(); i++) fake.news.add(Text.list(o, "news").optString(i));
                }
                shell = fake.shell = new Shell(fake, fake, fake);
            } else if (what.equals("asked")) {
                got = Text.object("asked", new JSONArray(new java.util.ArrayList<>(fake.asked))).toString();
                fake.asked.clear();
            }
        }
        byte[] b = Text.bytes(got);
        x.getResponseHeaders().set("Content-Type", "application/json");
        x.sendResponseHeaders(200, b.length);
        x.getResponseBody().write(b);
    }

    /** What the Thor would play, in real time, silence as well: a WAV that can be laid under a film of the pages. Its first sample is the moment "began". */
    static double began;

    static void record(File to) throws IOException {
        java.io.RandomAccessFile f = new java.io.RandomAccessFile(to, "rw");
        f.setLength(0);
        f.write(head(0));
        began = shell.clock();
        Thread t = new Thread(() -> {
            short[] piece = new short[1920];
            try {
                for (long n = 0; ; n++) {
                    double when = began + n * 20;
                    if (when > shell.clock() - 40) {
                        Thread.sleep(10);
                        n--;
                        continue;
                    }
                    shell.sounds.fill(piece, when);
                    java.nio.ByteBuffer b = java.nio.ByteBuffer.allocate(3840).order(java.nio.ByteOrder.LITTLE_ENDIAN);
                    b.asShortBuffer().put(piece);
                    f.write(b.array());
                    if (n % 25 == 0) {
                        long end = f.getFilePointer();
                        f.seek(0);
                        f.write(head((int) end - 44));
                        f.seek(end);
                    }
                }
            } catch (IOException | InterruptedException e) {
                System.err.println("sound: " + e);
            }
        });
        t.setDaemon(true);
        t.start();
    }

    static byte[] head(int bytes) {
        return java.nio.ByteBuffer.allocate(44).order(java.nio.ByteOrder.LITTLE_ENDIAN).put(Text.bytes("RIFF")).putInt(36 + bytes).put(Text.bytes("WAVEfmt ")).putInt(16).putShort((short) 1).putShort((short) 2)
                .putInt(Sounds.RATE).putInt(Sounds.RATE * 4).putShort((short) 4).putShort((short) 16).put(Text.bytes("data")).putInt(bytes).array();
    }

    /** args: the app's folder, the page's folder, a folder to work in, the keystore, then how world.py is started. Says {"port": n} when it's ready. */
    public static void main(String[] args) throws Exception {
        Line.alone = true;
        fake = new Fake(new File(args[2]), new File(args[0]), new File(args[1]));
        world = new Check.World(java.util.Arrays.copyOfRange(args, 4, args.length));
        shell = fake.shell = new Shell(fake, fake, fake);
        KeyStore keys = KeyStore.getInstance("PKCS12");
        try (FileInputStream in = new FileInputStream(args[3])) {
            keys.load(in, "legion".toCharArray());
        }
        KeyManagerFactory k = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        k.init(keys, "legion".toCharArray());
        SSLContext c = SSLContext.getInstance("TLS");
        c.init(k.getKeyManagers(), null, null);
        HttpsServer s = HttpsServer.create(new InetSocketAddress("127.0.0.1", 0), 50);
        s.setHttpsConfigurator(new HttpsConfigurator(c));
        s.createContext("/", Desk::answer);
        s.setExecutor(Executors.newCachedThreadPool());
        s.start();
        if (System.getenv("HEARD") != null) record(new File(System.getenv("HEARD")));
        System.out.println("{\"port\":" + s.getAddress().getPort() + "}");
        System.out.flush();
        while (System.in.read() >= 0);                  // until whoever started it goes
        world.close();
        System.exit(0);
    }
}
