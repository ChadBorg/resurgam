package org.resurgam.legion;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.Principal;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.util.Arrays;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import javax.net.ssl.KeyManager;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509ExtendedKeyManager;
import javax.net.ssl.X509TrustManager;

/**
 * What is said to Apollo (or Sunshine) on the PC before its picture comes: who we are, the four digits once, and "show me the desktop". Only to the address
 * that Legion is linked with, and after the digits only to the one that has shown its certificate then. Its login and its settings are never touched.
 */
final class Apollo {
    /** Who this device is for Apollo. On the Thor the key lies in the Keystore. */
    interface Own {
        X509Certificate certificate();

        PrivateKey key();
    }

    static final class Info {
        String version, gfe, name;
        int codecs, running, rights = -1;               // rights: only Apollo has them, and -1 is "doesn't say"
        boolean paired, busy;
    }

    static final int HANDS = 0x1f00, PAD = 0x100, TOUCH = 0x200, MOUSE = 0x800, KEYS = 0x1000;          // of the rights. HANDS: controller, touch, pen, mouse, keyboard
    static int late;                                    // ms a goodbye takes longer: only the test of that sets it
    private static final int MOST = 1 << 20;
    private static final SecureRandom CHANCE = new SecureRandom();
    private final String host;
    private String id;
    private final int port;
    private final Own own;
    private int secure;
    private X509Certificate known;                      // the PC's, since the digits
    private final Halt halt;

    /** known: what pair() gave, or nothing. */
    Apollo(String host, int port, Own own, byte[] known, Halt halt) throws GeneralSecurityException {
        this.host = host;
        this.port = port;
        this.own = own;
        this.halt = halt;
        secure = port - 5;
        name();
        if (known != null) this.known = certificate(known);
    }

    /** The same one for another errand: ending goes on when the look itself has been stopped. */
    Apollo again(Halt halt) throws GeneralSecurityException {
        Apollo a = new Apollo(host, port, own, known == null ? null : known.getEncoded(), halt);
        a.secure = secure;
        return a;
    }

    /** Only for this once: Apollo knows a device by its certificate. */
    private void name() {
        id = Text.number(16).toUpperCase(java.util.Locale.ROOT);
    }

    private static X509Certificate certificate(byte[] b) throws CertificateException {
        return (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(b));
    }

    // ---------------------------------------------------------------- the line

    private String ask(boolean safe, String path, String with, int patience) throws Away, No {
        Socket raw = new Socket();
        halt.holds(raw);
        Socket s = raw;
        try {
            raw.connect(new InetSocketAddress(host, safe ? secure : port), 4000);
            raw.setSoTimeout(patience);
            raw.setTcpNoDelay(true);
            if (safe) {
                SSLContext c = SSLContext.getInstance("TLS");
                c.init(new KeyManager[] {new Mine()}, new TrustManager[] {new Only()}, CHANCE);
                SSLSocket t = (SSLSocket) c.getSocketFactory().createSocket(raw, host, secure, true);
                s = t;
                t.startHandshake();
            }
            String to = "/" + path + "?" + (with.isEmpty() ? "" : with + "&") + "uniqueid=" + id + "&uuid=" + Text.number(32);
            s.getOutputStream().write(("GET " + to + " HTTP/1.1\r\nHost: " + host + ":" + (safe ? secure : port) + "\r\nUser-Agent: Legion\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
            s.getOutputStream().flush();
            return body(s.getInputStream());
        } catch (javax.net.ssl.SSLHandshakeException e) {
            if (halt.on()) throw new Away("stopped");
            throw new No(401, "stranger", "Something answers there that isn't your PC's Apollo any more.");
        } catch (java.net.SocketTimeoutException e) {
            throw new Away("slow");
        } catch (IOException e) {
            throw new Away(halt.on() ? "stopped" : "silent");
        } catch (GeneralSecurityException e) {
            throw new Away("locked");
        } finally {
            halt.drops(raw);
            Halt.shut(s);
            Halt.shut(raw);
        }
    }

    /** The body, and only of a good answer: a status that isn't 200 stands in the first line, or inside. */
    private static String body(InputStream in) throws IOException, No {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        int length = -1, begins = -1;
        String text = "";
        for (int n; (n = in.read(b)) > 0; ) {
            all.write(b, 0, n);
            if (all.size() > MOST) throw new IOException("size");
            if (begins < 0) {
                text = all.toString("UTF-8");
                begins = text.indexOf("\r\n\r\n");
                if (begins < 0) continue;
                begins += 4;
                Matcher m = Pattern.compile("(?i)\r\ncontent-length: *(\\d{1,7})\r\n").matcher(text.substring(0, begins));
                if (m.find()) length = Integer.parseInt(m.group(1));
            }
            if (length >= 0 && all.size() >= begins + length) break;        // whoever waits for the end waits for the PC to hang up
        }
        text = all.toString("UTF-8");
        Matcher line = Pattern.compile("^HTTP/1\\.[01] (\\d{3})").matcher(text);
        if (begins < 0 || !line.find()) throw new IOException("answer");
        int status = Integer.parseInt(line.group(1));
        String body = text.substring(begins);
        Matcher inside = Pattern.compile("<root[^>]*?status_code=\"(-?\\d{1,9})\"").matcher(body);
        if (status == 200 && inside.find()) status = Integer.parseInt(inside.group(1));
        if (status != 200) {
            Matcher why = Pattern.compile("<root[^>]*?status_message=\"([^\"]{0,300})\"").matcher(body);
            throw new No(status, "apollo", why.find() ? Text.line(plain(why.group(1))) : "");
        }
        return body;
    }

    private static String plain(String s) {
        return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'").replace("&amp;", "&");
    }

    private static String tag(String xml, String name) {
        Matcher m = Pattern.compile("<" + name + ">([^<]*)</" + name + ">").matcher(xml);
        return m.find() ? plain(m.group(1).trim()) : "";
    }

    private static int number(String s) {
        return s.matches("-?\\d{1,9}") ? Integer.parseInt(s) : 0;
    }

    private final class Mine extends X509ExtendedKeyManager {
        @Override public String chooseClientAlias(String[] types, Principal[] by, Socket s) {
            return "legion";
        }

        @Override public String chooseEngineClientAlias(String[] types, Principal[] by, javax.net.ssl.SSLEngine e) {
            return "legion";
        }

        @Override public String chooseServerAlias(String type, Principal[] by, Socket s) {
            return null;
        }

        @Override public X509Certificate[] getCertificateChain(String alias) {
            return new X509Certificate[] {own.certificate()};
        }

        @Override public String[] getClientAliases(String type, Principal[] by) {
            return new String[] {"legion"};
        }

        @Override public String[] getServerAliases(String type, Principal[] by) {
            return null;
        }

        @Override public PrivateKey getPrivateKey(String alias) {
            return own.key();
        }
    }

    /** The one certificate from the day of the digits, and no other, whoever has signed it. */
    private final class Only implements X509TrustManager {
        @Override public void checkClientTrusted(X509Certificate[] c, String type) throws CertificateException {
            throw new CertificateException();
        }

        @Override public void checkServerTrusted(X509Certificate[] c, String type) throws CertificateException {
            if (known == null || c.length == 0 || !Arrays.equals(c[0].getEncoded(), known.getEncoded())) throw new CertificateException("another one");
        }

        @Override public X509Certificate[] getAcceptedIssuers() {
            return new X509Certificate[0];
        }
    }

    // ---------------------------------------------------------------- questions

    Info info() throws Away, No {
        String x = ask(false, "serverinfo", "", 5000);
        Info i = new Info();
        int p = number(tag(x, "HttpsPort"));
        if (p > 0 && p < 65536) secure = p;
        if (known != null) {
            try {
                x = ask(true, "serverinfo", "", 7000);
                i.paired = tag(x, "PairStatus").equals("1");
                if (!tag(x, "Permission").isEmpty()) i.rights = number(tag(x, "Permission"));
            } catch (No n) {
                if (n.status != 401) throw n;           // it has forgotten us, or it's another one
            }
        }
        i.version = tag(x, "appversion");
        i.gfe = tag(x, "GfeVersion");
        i.name = Text.line(tag(x, "hostname"));
        i.codecs = number(tag(x, "ServerCodecModeSupport"));
        i.busy = tag(x, "state").endsWith("_SERVER_BUSY");
        i.running = i.busy ? number(tag(x, "currentgame")) : 0;
        if (!i.version.matches("\\d{1,4}\\.\\d{1,6}\\.\\d{1,6}\\.-?\\d{1,6}")) throw new No(502, "apollo", "What answers there isn't Apollo.");
        return i;
    }

    /** Name and number. */
    Map<String, Integer> apps() throws Away, No {
        Map<String, Integer> all = new LinkedHashMap<>();
        Matcher m = Pattern.compile("<App>(.*?)</App>", Pattern.DOTALL).matcher(ask(true, "applist", "", 7000));
        while (m.find() && all.size() < 500) all.put(Text.line(tag(m.group(1), "AppTitle")), number(tag(m.group(1), "ID")));
        return all;
    }

    /** Gives the address where the engine goes on. resume: something runs already, whoever began it. loud: the PC's own speakers play, too. */
    String start(boolean resume, int app, int w, int h, int fps, byte[] key, int iv, boolean loud, String wishes) throws Away, No {
        String x = ask(true, resume ? "resume" : "launch", "appid=" + app + "&mode=" + w + "x" + h + "x" + fps + "&additionalStates=1&sops=0&rikey=" + Text.hex(key).toUpperCase(java.util.Locale.ROOT) + "&rikeyid=" + iv
                + "&localAudioPlayMode=" + (loud ? 1 : 0) + "&surroundAudioInfo=" + (3 << 16 | 2) + "&remoteControllersBitmap=1&gcmap=1&gcpersist=0" + wishes, 60000);
        if (tag(x, resume ? "resume" : "gamesession").matches("0?")) throw new No(503, "apollo", "Apollo didn't begin.");
        return tag(x, "sessionUrl0");
    }

    /** Ends what start() began, so that the next device finds everything free. */
    void quit() throws Away, No {
        if (late > 0) new Halt().sleep(late);
        ask(true, "cancel", "", 15000);
    }

    // ---------------------------------------------------------------- the four digits, once

    static String digits() {
        return String.format(java.util.Locale.ROOT, "%04d", CHANCE.nextInt(10000));
    }

    private static byte[] join(byte[]... all) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (byte[] b : all) out.write(b, 0, b.length);
        return out.toByteArray();
    }

    private static byte[] bytes(String hex) throws No {
        if (hex.length() % 2 != 0 || !hex.matches("[0-9a-fA-F]+")) throw new No(502, "apollo", "What answers there isn't Apollo.");
        byte[] b = new byte[hex.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        return b;
    }

    private static byte[] random() {
        byte[] b = new byte[16];
        CHANCE.nextBytes(b);
        return b;
    }

    /** As the protocol wants it: blocks on their own. What goes through it is random, once. */
    @SuppressWarnings("GetInstance")
    private static byte[] crypt(int how, byte[] key, byte[] what) throws GeneralSecurityException {
        Cipher c = Cipher.getInstance("AES/ECB/NoPadding");
        c.init(how, new SecretKeySpec(key, "AES"));
        return c.doFinal(what.length % 16 == 0 ? what : Arrays.copyOf(what, what.length + 16 - what.length % 16));
    }

    private String step(boolean safe, String with, int patience) throws Away, No {
        String x = ask(safe, "pair", "devicename=Legion&updateState=1&" + with, patience);
        if (!tag(x, "paired").equals("1")) throw new No(403, "digits", "");
        return x;
    }

    /**
     * Waits until the owner has typed the digits on the PC's page (two minutes at most). Gives the PC's certificate, to be kept. Both sides prove with it that
     * they know the digits, so nobody can stand in between.
     */
    byte[] pair(String digits) throws Away, No {
        boolean begun = false;
        name();                                         // under the old one it would go on with the old digits, and never take the right ones again
        try {
            byte[] salt = random();
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] key = Arrays.copyOf(sha.digest(join(salt, Text.bytes(digits))), 16);
            String pem = "-----BEGIN CERTIFICATE-----\n" + Base64.getMimeEncoder(64, new byte[] {'\n'}).encodeToString(own.certificate().getEncoded()) + "\n-----END CERTIFICATE-----\n";
            begun = true;
            String x = step(false, "phrase=getservercert&salt=" + Text.hex(salt) + "&clientcert=" + Text.hex(Text.bytes(pem)), 120000);
            if (tag(x, "plaincert").isEmpty()) throw new No(409, "busy", "Another device is being paired with Apollo right now. Try it again in a minute.");
            byte[] theirs = bytes(tag(x, "plaincert"));
            X509Certificate pc = certificate(theirs);
            byte[] question = random();
            x = step(false, "clientchallenge=" + Text.hex(crypt(Cipher.ENCRYPT_MODE, key, question)), 7000);
            byte[] answer = crypt(Cipher.DECRYPT_MODE, key, bytes(tag(x, "challengeresponse")));
            if (answer.length < 48) throw new No(403, "digits", "");
            byte[] proof = Arrays.copyOf(answer, 32), back = Arrays.copyOfRange(answer, 32, 48), secret = random();
            x = step(false, "serverchallengeresp=" + Text.hex(crypt(Cipher.ENCRYPT_MODE, key, sha.digest(join(back, own.certificate().getSignature(), secret)))), 7000);
            byte[] told = bytes(tag(x, "pairingsecret"));
            if (told.length < 17) throw new No(403, "digits", "");
            byte[] theirSecret = Arrays.copyOf(told, 16);
            Signature sign = Signature.getInstance("SHA256withRSA");
            sign.initVerify(pc.getPublicKey());
            sign.update(theirSecret);
            if (!sign.verify(told, 16, told.length - 16)) throw new No(403, "stranger", "What answers there isn't your PC's Apollo.");
            if (!MessageDigest.isEqual(proof, sha.digest(join(question, pc.getSignature(), theirSecret)))) throw new No(403, "digits", "");
            sign = Signature.getInstance("SHA256withRSA");
            sign.initSign(own.key());
            sign.update(secret);
            step(false, "clientpairingsecret=" + Text.hex(join(secret, sign.sign())), 7000);
            known = pc;
            begun = false;
            step(true, "phrase=pairchallenge", 7000);
            return pc.getEncoded();
        } catch (GeneralSecurityException e) {
            throw new No(502, "digits", "");
        } finally {
            if (begun && !halt.on()) try {
                ask(false, "unpair", "", 3000);
            } catch (Away | No e) {
                // it forgets by itself
            }
        }
    }
}
