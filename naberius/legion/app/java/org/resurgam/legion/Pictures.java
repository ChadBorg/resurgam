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
}
