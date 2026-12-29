package org.resurgam.legion;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioPlaybackConfiguration;
import android.media.AudioTimestamp;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.Process;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.ShortBuffer;
import java.util.List;

/** Takes what is to be heard to Android: as loud as its media volume, and without asking anybody else to be quiet. Runs only while there is something. */
final class Speaker extends AudioManager.AudioPlaybackCallback {
    static final AudioAttributes OURS = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    private static final int PIECE = Sounds.RATE / 50;

    private final AudioManager all;
    private final Handler main;
    private final Phone phone;
    private Sounds sounds;
    private boolean runs;
    private volatile int told = -1;                     // what was last written down. 1: a whisper

    Speaker(AudioManager all, Handler main, Phone phone) {
        this.all = all;
        this.main = main;
        this.phone = phone;
    }

    synchronized void start(Sounds what) {
        sounds = what;
        if (runs || !what.any()) return;
        runs = true;
        all.registerAudioPlaybackCallback(this, main);
        told = -1;
        onPlaybackConfigChanged(all.getActivePlaybackConfigurations());
        new Thread(this::run, "legion-sound").start();
    }

    /** What others play. Our own line is told by its two marks. */
    @Override public void onPlaybackConfigChanged(List<AudioPlaybackConfiguration> now) {
        boolean others = false;
        for (AudioPlaybackConfiguration c : now) {
            AudioAttributes a = c.getAudioAttributes();
            boolean ours = a.getUsage() == AudioAttributes.USAGE_GAME && a.getContentType() == AudioAttributes.CONTENT_TYPE_SONIFICATION;
            others |= !ours && a.getUsage() != AudioAttributes.USAGE_ASSISTANCE_SONIFICATION;
        }
        sounds.aside(others);
        int state = others ? 1 : 0;
        if (told != state) phone.log("sound: " + (others ? "another app plays, so it's a whisper" : "as loud as it's set"));
        told = state;
    }

    /** Android's word that another app has stopped may come while ours begins, and get lost. So it's asked again and again, always on the same thread, and the last answer counts. */
    private void ask() {
        main.post(() -> {
            synchronized (this) {
                if (runs) onPlaybackConfigChanged(all.getActivePlaybackConfigurations());
            }
        });
    }

    private synchronized boolean over(boolean broken) {
        if (!broken && sounds.any()) return false;
        runs = false;
        all.unregisterAudioPlaybackCallback(this);
        return true;
    }

    private void run() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO);
        for (int go = 0; go < 5; go++) {
            try {
                if (line()) return;
            } catch (RuntimeException e) {
                phone.log("sound: " + e.getClass().getSimpleName());
            }
            try {
                Thread.sleep(500);                      // the way out was changed or taken: once more
            } catch (InterruptedException e) {
                break;
            }
        }
        over(true);
    }

    /** false: the line broke. */
    private boolean line() {
        AudioFormat form = new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(Sounds.RATE).setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build();
        int least = AudioTrack.getMinBufferSize(Sounds.RATE, AudioFormat.CHANNEL_OUT_STEREO, AudioFormat.ENCODING_PCM_16BIT);
        AudioTrack track = new AudioTrack.Builder().setAudioAttributes(OURS).setAudioFormat(form).setTransferMode(AudioTrack.MODE_STREAM).setBufferSizeInBytes(Math.max(least, 3 * PIECE * 4)).build();
        try {
            short[] piece = new short[PIECE * 2];
            byte[] bytes = new byte[PIECE * 4];
            ShortBuffer into = ByteBuffer.wrap(bytes).order(ByteOrder.nativeOrder()).asShortBuffer();
            AudioTimestamp at = new AudioTimestamp();
            long given = 0;
            double when = 0;
            int quiet = 0;
            track.play();
            for (int n = 0; ; n++) {
                double now = System.nanoTime() / 1e6;
                if (n % 50 == 5) ask();                 // every second
                if (n < 50 ? n % 5 == 0 : n % 100 == 0) {       // when this piece will be heard. Android knows it exactly after a moment
                    double guess = track.getTimestamp(at) && at.framePosition > 0 ? at.nanoTime / 1e6 + (given - at.framePosition) * 1000.0 / Sounds.RATE
                            : now + (given - (track.getPlaybackHeadPosition() & 0xffffffffL)) * 1000.0 / Sounds.RATE + 40;
                    when = n == 0 || Math.abs(guess - when) > 30 ? guess : when + (guess - when) / 4;
                }
                quiet = sounds.fill(piece, when) ? 0 : quiet + 1;
                into.clear();
                into.put(piece);
                if (track.write(bytes, 0, bytes.length) != bytes.length) return false;     // it waits until there is room
                given += PIECE;
                when += 1000.0 * PIECE / Sounds.RATE;
                if (quiet > 25 && over(false)) return true;
            }
        } finally {
            track.release();
        }
    }
}
