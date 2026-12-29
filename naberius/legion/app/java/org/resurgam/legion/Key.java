package org.resurgam.legion;

/** Signs without showing the key. On the device it lies in Android's Keystore. */
interface Key {
    /** HMAC-SHA256. */
    byte[] sign(byte[] text) throws Exception;
}
