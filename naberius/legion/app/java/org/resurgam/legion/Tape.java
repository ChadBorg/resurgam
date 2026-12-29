package org.resurgam.legion;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioPlaybackCaptureConfiguration;
import android.media.AudioRecord;
import android.media.projection.MediaProjection;
import android.os.Process;

/** What the apps on this device play, for the one who looks. Never the microphone: that isn't even asked for here. An app that forbids it isn't heard. */
final class Tape {
    private static final int PIECE = 480;               // 10 ms
    private final AudioRecord from;
    private final Scene.Hears who;
    private volatile boolean ends, hush;

    private Tape(AudioRecord from, Scene.Hears who) {
        this.from = from;
        this.who = who;
    }

    /** Nothing when the owner doesn't want it, or it doesn't work here. */
    static Tape begin(Context c, MediaProjection may, Scene.Hears who) {
        if (!Engine.THERE || c.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return null;
        try {
            AudioPlaybackCaptureConfiguration what = new AudioPlaybackCaptureConfiguration.Builder(may).addMatchingUsage(AudioAttributes.USAGE_MEDIA).addMatchingUsage(AudioAttributes.USAGE_GAME).addMatchingUsage(AudioAttributes.USAGE_UNKNOWN).build();
            AudioFormat form = new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(48000).setChannelMask(AudioFormat.CHANNEL_IN_STEREO).build();
            AudioRecord r = new AudioRecord.Builder().setAudioPlaybackCaptureConfig(what).setAudioFormat(form).setBufferSizeInBytes(PIECE * 4 * 6).build();
            r.startRecording();
            Tape t = new Tape(r, who);
            new Thread(t::run, "legion-tape").start();
            return t;
        } catch (RuntimeException e) {
            return null;
        }
    }

    private void run() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        long mouth = Engine.mouth(128000);
        short[] pcm = new short[PIECE * 2];
        byte[] out = new byte[1500];
        try {
            while (!ends && mouth != 0) {
                int have = 0;
                while (have < pcm.length && !ends) {
                    int n = from.read(pcm, have, pcm.length - have);
                    if (n <= 0) return;
                    have += n;
                }
                if (hush || ends) continue;
                int n = Engine.speak(mouth, pcm, PIECE, out);
                if (n > 0) who.sound(out, n, System.nanoTime() / 1000);
            }
        } catch (RuntimeException e) {
            // it is ending
        } finally {
            if (mouth != 0) Engine.mute(mouth);
            from.release();
        }
    }

    void hush(boolean yes) {
        hush = yes;
    }

    void end() {
        ends = true;
        try {
            from.stop();
        } catch (IllegalStateException e) {
            // it had never begun
        }
    }
}
