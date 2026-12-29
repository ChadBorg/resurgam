package org.resurgam.legion;

import java.nio.ByteBuffer;

import org.json.JSONArray;
import org.json.JSONObject;

/** This device's own screen, for somebody who looks at it from another one: pictures, sound, and what is pressed over there. On the device: Open. From any thread. */
interface Scene {
    interface Hears {
        /** The owner has said yes here, and the sign is up. Nothing of the screen has been taken so far. */
        void yes();

        /** What comes from now on. Also when it changes in the middle: turned, or steering was allowed. */
        void shape(String codec, int w, int h, int fps, boolean sound, JSONArray steer);

        void picture(ByteBuffer data, boolean key, long us);

        void sound(byte[] opus, int size, long us);

        /** Something the other side should read: locked, hidden, ok. */
        void word(String state, String words);

        /** It's over from here: refused, stopped, broken. */
        void ended(String why);
    }

    /** Asks the owner, on this device, every time. by: who wants to look ("your PC"). */
    void ask(String by, Hears who);

    /** Begins to take pictures. can: what the other one can show. */
    void go(JSONObject can, int kbps);

    /** Whether the line costs the owner's data: then it begins with less. Only asked while they want that (Sight.sparing). */
    default boolean costs() {
        return false;
    }

    /** A whole picture, please. */
    void key();

    void rate(int kbps);

    /** Nothing is taken for a while; what comes after it still fits to what came before. */
    void hold(boolean yes);

    void hush(boolean yes);

    /** As in the line: 0 down, 1 moves, 2 up, 3 all up; x and y 0 to 65535. */
    void touch(int what, int finger, int x, int y);

    void press(int code, boolean down);

    void type(String words);

    /** Everything goes: pictures, sound, the sign, and what is held down. */
    void end();
}
