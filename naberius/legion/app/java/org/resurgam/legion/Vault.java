package org.resurgam.legion;

import android.security.keystore.KeyProperties;
import android.security.keystore.KeyProtection;

import java.security.KeyStore;

import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

/** The key to the mother box lies in Android's Keystore. It signs there; nobody can take it out again, not even this app. */
final class Vault {
    private static final String NAME = "legion";

    private static KeyStore store() throws Exception {
        KeyStore s = KeyStore.getInstance("AndroidKeyStore");
        s.load(null);
        return s;
    }

    /** One after the other: Android's Keystore throws signatures out when too many are under way. And it is sometimes busy, so a few tries. */
    private static Key signs(final SecretKey known) {
        final SecretKey[] key = {known};
        return text -> {
            for (int go = 0; ; go++) {
                try {
                    synchronized (NAME) {
                        if (key[0] == null) key[0] = (SecretKey) store().getKey(NAME, null);
                        if (key[0] == null) throw new java.security.KeyStoreException("gone");
                        Mac mac = Mac.getInstance("HmacSHA256");
                        mac.init(key[0]);
                        return mac.doFinal(text);
                    }
                } catch (java.security.GeneralSecurityException | RuntimeException e) {
                    if (go > 3) throw e;
                    Thread.sleep(40L << go);
                }
            }
        };
    }

    static Key lock(byte[] key) throws Exception {
        store().setEntry(NAME, new KeyStore.SecretKeyEntry(new SecretKeySpec(key, "HmacSHA256")), new KeyProtection.Builder(KeyProperties.PURPOSE_SIGN).build());
        java.util.Arrays.fill(key, (byte) 0);
        Key kept = key();
        if (kept == null) throw new IllegalStateException();
        return kept;
    }

    /** Nothing only if there surely is none. If the Keystore doesn't answer just now, it is asked again with the first signature. */
    static Key key() {
        try {
            SecretKey key = (SecretKey) store().getKey(NAME, null);
            return key == null ? null : signs(key);
        } catch (Exception e) {
            return signs(null);
        }
    }

    static void forget() {
        try {
            store().deleteEntry(NAME);
        } catch (Exception e) {
            // there is none
        }
    }

    private Vault() { }
}
