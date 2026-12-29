package org.resurgam.legion;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.security.spec.PKCS8EncodedKeySpec;

/**
 * Who this device is for Apollo: a key, and a certificate that it has signed itself. Android can't make one without tying the key to its Keystore, and what
 * lies there can't always do what a safe line needs; so it is made here and lies in the Keystore's wrapping (Vault).
 */
final class Papers implements Apollo.Own {
    private static final byte[] RSA_SHA256 = {0x30, 13, 6, 9, 0x2a, (byte) 0x86, 0x48, (byte) 0x86, (byte) 0xf7, 13, 1, 1, 11, 5, 0};
    private final X509Certificate certificate;
    private final PrivateKey key;

    /** What was kept: the certificate, and the key as PKCS 8. */
    Papers(byte[] certificate, byte[] key) throws GeneralSecurityException {
        this.certificate = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(certificate));
        this.key = KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(key));
    }

    /** New ones: {certificate, key}. */
    static byte[][] make() throws GeneralSecurityException {
        KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
        g.initialize(2048);
        KeyPair k = g.generateKeyPair();
        byte[] name = part(0x30, part(0x31, part(0x30, new byte[] {6, 3, 0x55, 4, 3}, part(0x0c, Text.bytes("Legion"))))), number = Text.unhex("01" + Text.number(14));
        byte[] body = part(0x30, part(0xa0, new byte[] {2, 1, 2}), part(2, number), RSA_SHA256, name, part(0x30, part(0x17, Text.bytes("200101000000Z")), part(0x17, Text.bytes("491231235959Z"))), name, k.getPublic().getEncoded());
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(k.getPrivate());
        s.update(body);
        return new byte[][] {part(0x30, body, RSA_SHA256, part(3, new byte[1], s.sign())), k.getPrivate().getEncoded()};
    }

    /** One piece as certificates are written: what it is, how long, what is in it. */
    private static byte[] part(int kind, byte[]... in) {
        int n = 0;
        for (byte[] b : in) n += b.length;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(kind);
        if (n > 255) out.write(0x82);
        if (n > 255) out.write(n >> 8);
        else if (n > 127) out.write(0x81);
        out.write(n);
        for (byte[] b : in) out.write(b, 0, b.length);
        return out.toByteArray();
    }

    @Override public X509Certificate certificate() {
        return certificate;
    }

    @Override public PrivateKey key() {
        return key;
    }
}
