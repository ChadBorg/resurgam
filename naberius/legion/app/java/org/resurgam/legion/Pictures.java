package org.resurgam.legion;

/** Makes pictures smaller. The device does it with Android's own means, the tests with Java's. */
interface Pictures {
    final class Made {
        final byte[] bytes;
        final String type;

        Made(byte[] bytes, String type) {
            this.bytes = bytes;
            this.type = type;
        }
    }

    /** At most so many pixels wide and high, the right way up. type: what it seems to be. Nothing if it isn't a picture. */
    Made fit(byte[] picture, int most, String type);

    /** The small picture that lies in the beginning of a photo, or nothing. */
    Made inner(byte[] beginning, int most);

    /** The small one doesn't know which way is up; that stands in the photo around it. Written into it, every WebView turns it. */
    static byte[] turned(byte[] jpeg, int turn) {
        if (turn < 2 || turn > 8) return jpeg;
        byte[] all = new byte[jpeg.length + 36];
        byte[] exif = {(byte) 0xff, (byte) 0xe1, 0, 0x22, 'E', 'x', 'i', 'f', 0, 0, 'M', 'M', 0, 0x2a, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, (byte) turn, 0, 0, 0, 0, 0, 0};
        System.arraycopy(jpeg, 0, all, 0, 2);
        System.arraycopy(exif, 0, all, 2, 36);
        System.arraycopy(jpeg, 2, all, 38, jpeg.length - 2);
        return all;
    }
}
