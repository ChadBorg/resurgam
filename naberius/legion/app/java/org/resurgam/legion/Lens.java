package org.resurgam.legion;

import java.nio.ByteBuffer;

import org.json.JSONObject;

/** Shows what comes from another screen. On the device: the chip that decodes, and a surface under the page (Eye). */
interface Lens {
    /** What it can take, the best first, and how much fits here: {codecs: ["hevc", "h264"], w, h, fps}. */
    JSONObject can();

    /** Whether the line costs the owner's data: then a screen begins with less. Only asked while they want that (Sight.sparing). */
    default boolean costs() {
        return false;
    }

    /** Pictures of this kind come now. turn: by how many degrees they have to be turned, clockwise. */
    void open(String codec, int w, int h, int fps, int turn);

    /** Room for one whole picture, or nothing when none is free in time. Then only a key picture helps. */
    ByteBuffer room(int size, boolean key, long time);

    /** It lies there now. false: that didn't work, a key picture please. */
    boolean sent(int size);

    /** 48 kHz, stereo. */
    void sound(short[] pcm, int frames);

    void rumble(int low, int high);

    void close();
}
