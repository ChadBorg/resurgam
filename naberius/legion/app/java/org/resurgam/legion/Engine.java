package org.resurgam.legion;

import java.nio.ByteBuffer;

/** The C part (engine/engine.c): Moonlight's engine for the PC's screen, and Opus for the sound of our own line. One look at the PC at a time. */
final class Engine {
    /** Who gets what comes. Called from threads of the engine. */
    interface Eye {
        /** The kind of picture is decided. 0: fine. */
        int setup(int format, int w, int h, int fps);

        /** Room for one picture, where it goes on from to the decoder, or nothing: then a key picture comes next. number: the PC counts its pictures, so a gap says how many got lost. */
        ByteBuffer room(int size, boolean key, long us, int number);

        /** It lies there now. false: a key picture, please. */
        boolean sent(int size);

        /** 48 kHz, stereo. */
        void sound(short[] pcm, int frames);

        /** One step on the way in. wrong isn't 0: it ended there. */
        void stage(String name, int wrong, boolean done);

        void begun();

        /** It ended by itself. 0: the PC said goodbye. */
        void over(int why);

        void rumble(int pad, int low, int high);

        /** The network doesn't keep up (or does again). */
        void poor(boolean yes);

        void log(String words);
    }

    static final int H264 = 1, HEVC = 0x100, AV1 = 0x1000;                                          // kinds of pictures, as asked for
    static final int CAN_H264 = 1, CAN_HEVC = 0x100, CAN_AV1 = 0x10000;                             // as the PC says what it can
    static final int DOWN = 1, UP = 2, MOVE = 3, NONE = 7, UNSUPPORTED = -5501;                     // a finger
    static final boolean THERE = load();

    private static boolean load() {
        try {
            System.loadLibrary("engine");
            return true;
        } catch (UnsatisfiedLinkError | SecurityException e) {
            return false;
        }
    }

    /** What belongs behind the question for a stream. */
    static native String wishes();

    /** Comes back when it runs, or with something else than 0. */
    static native int begin(Eye who, String address, String version, String gfe, String session, int codecs, int w, int h, int fps, int kbps, int packet, int formats, int slices, boolean invalidates, byte[] key, byte[] iv);

    /** From another thread: begin() shall give up. */
    static native void halt();

    static native void end();

    static native void key();

    /** Sound that has come and isn't played yet, in ms. */
    static native int waiting();

    /** Bit 1: takes fingers as fingers. */
    static native int can();

    /** To the PC and back, in ms, or -1. */
    static native int echo();

    static native int arrive(int buttons, int can);

    static native int pad(int buttons, int lt, int rt, int lx, int ly, int rx, int ry);

    static native int touch(int what, int finger, float x, float y);

    static native int moves(int x, int y);

    static native int points(int x, int y, int w, int h);

    static native int clicks(int button, boolean down);

    static native int rolls(int x, int y);

    static native int types(int code, boolean down, int with);

    static native int writes(byte[] text);

    // Opus: 48 kHz, stereo. Whoever opens one closes it
    static native long ear();

    /** Gives the frames. size 0: one is missing, fill the gap. */
    static native int hear(long ear, byte[] packet, int size, short[] pcm);

    static native void deaf(long ear);

    static native long mouth(int bits);

    /** Gives the bytes. */
    static native int speak(long mouth, short[] pcm, int frames, byte[] packet);

    static native void mute(long mouth);

    private Engine() { }
}
