package org.resurgam.legion;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.security.keystore.KeyProtection;

import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** The key to the mother box lies in Android's Keystore. It signs there; nobody can take it out again, not even this app. */
final class Vault {
    private static final String NAME = "legion", BOX = "legion-box";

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

    /** For what the app has to have in its hands, but shouldn't lie around open: locked with a key that stays in the Keystore. */
    static byte[] wrap(byte[] what) throws Exception {
        if (store().getKey(BOX, null) == null) {
            javax.crypto.KeyGenerator g = javax.crypto.KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
            g.init(new KeyGenParameterSpec.Builder(BOX, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
            g.generateKey();
        }
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, store().getKey(BOX, null));
        byte[] iv = c.getIV(), in = c.doFinal(what), out = java.util.Arrays.copyOf(iv, iv.length + in.length);
        System.arraycopy(in, 0, out, iv.length, in.length);
        return out;
    }

    static byte[] unwrap(byte[] what) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, store().getKey(BOX, null), new GCMParameterSpec(128, what, 0, 12));
        return c.doFinal(what, 12, what.length - 12);
    }

    static void forget() {
        try {
            store().deleteEntry(NAME);
            store().deleteEntry(BOX);
        } catch (Exception e) {
            // there is none
        }
    }

    private Vault() { }
}
