package org.resurgam.legion;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Process;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.Display;
import android.view.Surface;
import android.view.SurfaceHolder;
import android.view.SurfaceView;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;

import org.json.JSONArray;
import org.json.JSONObject;

/** The picture of another screen, under the page: from the line straight into the chip that decodes, and from there to the glass. And its sound. One for each look. */
final class Eye implements Lens, SurfaceHolder.Callback {
    private static final int COMING = 1500, PATIENCE = 100, SILENT = 60;       // ms the surface may take, and a free place in the decoder; pictures without one coming out
    private final Droid droid;
    final Picture view;
    private Surface surface;
    private MediaCodec codec;
    private volatile MediaCodec shows;
    private String kind = "";
    private int w = 1920, h = 1080, fps = 60, turn, slot = -1;
    private long time;
    private boolean first, closed;
    private volatile int given;                         // pictures it has got while none has come out, or -1
    private int from;                                   // which way to begin a decoder
    private ByteBuffer begins;                          // the first key picture, before there is a decoder
    private final ArrayBlockingQueue<short[]> heard = new ArrayBlockingQueue<>(6);
    private Thread ear;
    private final WifiManager.WifiLock wifi;

    /** On the main thread. */
    Eye(Droid droid, Context c) {
        this.droid = droid;
        view = new Picture(c);
        view.getHolder().addCallback(this);
        view.setKeepScreenOn(true);
        wifi = ((WifiManager) droid.app.getSystemService(Context.WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, "legion:sight");
        wifi.setReferenceCounted(false);
        wifi.acquire();
    }

    /** As big as it fits, in the middle, never pulled out of shape. */
    final class Picture extends SurfaceView {
        Picture(Context c) {
            super(c);
        }

        @Override protected void onMeasure(int wide, int high) {
            int mw = MeasureSpec.getSize(wide), mh = MeasureSpec.getSize(high), pw = turn % 180 == 0 ? w : h, ph = turn % 180 == 0 ? h : w;
            if ((long) mw * ph > (long) mh * pw) mw = Math.round((float) mh * pw / ph);
            else mh = Math.round((float) mw * ph / pw);
            setMeasuredDimension(mw, mh);
        }
    }

    // ---------------------------------------------------------------- what this device can take

    private static MediaCodecInfo decoder(String type) {
        MediaCodecInfo best = null;
        for (MediaCodecInfo i : new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()) {
            if (i.isEncoder() || i.isAlias() || !java.util.Arrays.asList(i.getSupportedTypes()).contains(type) || special(i, type)) continue;
            if (best == null || good(i, type) > good(best, type)) best = i;
        }
        return best;
    }

    /** One that only takes protected films, or goes past the app to the screen. */
    static boolean special(MediaCodecInfo i, String type) {
        MediaCodecInfo.CodecCapabilities c = i.getCapabilitiesForType(type);
        return c.isFeatureRequired(MediaCodecInfo.CodecCapabilities.FEATURE_SecurePlayback) || c.isFeatureRequired(MediaCodecInfo.CodecCapabilities.FEATURE_TunneledPlayback);
    }

    private static int good(MediaCodecInfo i, String type) {
        int n = i.isHardwareAccelerated() ? 2 : 0;
        if (Build.VERSION.SDK_INT >= 30 && i.getCapabilitiesForType(type).isFeatureSupported(MediaCodecInfo.CodecCapabilities.FEATURE_LowLatency)) n++;
        return n;
    }

    private static String type(String codec) {
        return codec.equals("hevc") ? MediaFormat.MIMETYPE_VIDEO_HEVC : codec.equals("av1") ? MediaFormat.MIMETYPE_VIDEO_AV1 : MediaFormat.MIMETYPE_VIDEO_AVC;
    }

    /** As much as the screen it will be on, and not faster than the chip says it can. */
    @Override public JSONObject can() {
        int w = 1920, h = 1080, fps = 60;
        Display d = view.getDisplay() == null ? droid.glass() : view.getDisplay();
        if (d != null) {
            Display.Mode now = d.getMode();
            w = Math.max(now.getPhysicalWidth(), now.getPhysicalHeight()) & ~1;
            h = Math.min(now.getPhysicalWidth(), now.getPhysicalHeight()) & ~1;
            float hz = 60;
            for (Display.Mode m : d.getSupportedModes()) if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight()) hz = Math.max(hz, m.getRefreshRate());
            fps = Math.min(120, Math.round(hz));
        }
        JSONArray codecs = new JSONArray();
        for (String c : new String[] {"hevc", "h264"}) {
            MediaCodecInfo i = decoder(type(c));
            if (i == null || c.equals("hevc") && good(i, type(c)) < 2) continue;
            codecs.put(c);
            MediaCodecInfo.VideoCapabilities can = i.getCapabilitiesForType(type(c)).getVideoCapabilities();
            if (codecs.length() == 1 && fps > 60 && !can.areSizeAndRateSupported(w, h, fps)) fps = 60;
        }
        return Text.object("codecs", codecs, "w", w, "h", h, "fps", fps);
    }

    @Override public boolean costs() {
        return Cost.metered(droid.app);
    }

    // ---------------------------------------------------------------- pictures

    @Override public void open(String codec, int w, int h, int fps, int turn) {
        synchronized (this) {
            shut();
            kind = codec;
            this.w = w;
            this.h = h;
            this.fps = fps;
            this.turn = turn;
        }
        droid.main.post(view::requestLayout);
        synchronized (this) {
            long end = System.nanoTime() + COMING * 1000000L;
            for (long left; surface == null && !closed && (left = (end - System.nanoTime()) / 1000000) > 0; ) {
                try {
                    wait(left);
                } catch (InterruptedException e) {
                    return;
                }
            }
            rate();
        }
    }

    private void rate() {
        if (surface == null || !surface.isValid() || Build.VERSION.SDK_INT < 30) return;
        try {
            surface.setFrameRate(fps, Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE);
        } catch (IllegalArgumentException | IllegalStateException e) {
            // then as the screen is now
        }
    }

    @Override public synchronized ByteBuffer room(int size, boolean key, long time) {
        slot = -1;
        begins = null;
        if (closed || surface == null) return null;
        this.time = time;
        first = key;
        if (codec == null) return key ? begins = ByteBuffer.allocateDirect(size) : null;
        try {
            slot = codec.dequeueInputBuffer(PATIENCE * 1000);
            ByteBuffer b = slot < 0 ? null : codec.getInputBuffer(slot);
            if (b == null) return null;
            b.clear();
            if (b.capacity() >= size) return b;
            codec.queueInputBuffer(slot, 0, 0, time, 0);        // it doesn't fit: the place goes back empty
        } catch (IllegalStateException e) {
            broke(e);
        }
        slot = -1;
        return null;
    }

    @Override public synchronized boolean sent(int size) {
        try {
            if (begins != null) {
                ByteBuffer b = begins;
                begins = null;
                b.position(0).limit(size);
                if (surface == null || !begin(Nal.sets(kind, b))) return false;
                slot = codec.dequeueInputBuffer(COMING * 1000);
                ByteBuffer to = slot < 0 ? null : codec.getInputBuffer(slot);
                if (to == null || to.capacity() < size) return false;
                to.clear();
                to.put(b);
            }
            if (codec == null || slot < 0) return false;
            codec.queueInputBuffer(slot, 0, size, time, first ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0);
            if (given >= 0 && ++given > SILENT && from < 2) {           // it took all the switches and shows nothing: the plainer way then
                droid.log("eye: nothing comes out with " + from);
                from++;
                shut();
                return false;
            }
            return true;
        } catch (IllegalStateException e) {
            broke(e);
            return false;
        } finally {
            slot = -1;
        }
    }

    /** With the next key picture a new decoder comes. */
    private void broke(IllegalStateException e) {
        droid.log("eye: " + (e instanceof MediaCodec.CodecException ? ((MediaCodec.CodecException) e).getDiagnosticInfo() : e.getClass().getSimpleName()));
        shut();
    }

    private MediaFormat format(byte[][] sets, boolean tuned) {
        MediaFormat f = MediaFormat.createVideoFormat(type(kind), w, h);
        for (int i = 0; i < 2; i++) if (sets[i].length > 0) f.setByteBuffer("csd-" + i, ByteBuffer.wrap(sets[i]));
        f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, Math.max(1 << 20, w * h));
        if (turn != 0) f.setInteger(MediaFormat.KEY_ROTATION, turn);
        f.setInteger(MediaFormat.KEY_COLOR_STANDARD, MediaFormat.COLOR_STANDARD_BT709);        // the stream may not say so, and then red looks orange
        f.setInteger(MediaFormat.KEY_COLOR_RANGE, MediaFormat.COLOR_RANGE_LIMITED);
        f.setInteger(MediaFormat.KEY_COLOR_TRANSFER, MediaFormat.COLOR_TRANSFER_SDR_VIDEO);
        if (!tuned) return f;
        f.setInteger(MediaFormat.KEY_PRIORITY, 0);                              // no waiting for more than one picture, and full speed
        f.setInteger(MediaFormat.KEY_OPERATING_RATE, Short.MAX_VALUE);
        if (Build.VERSION.SDK_INT >= 30) f.setInteger(MediaFormat.KEY_LOW_LATENCY, 1);
        f.setInteger("vendor.qti-ext-dec-low-latency.enable", 1);               // the Thor's chip has two switches of its own
        f.setInteger("vendor.qti-ext-dec-picture-order.enable", 1);
        return f;
    }

    private boolean begin(byte[][] sets) {
        MediaCodecInfo info = decoder(type(kind));
        for (int go = from; go < 3 && info != null; go++) {                     // all switches, then none, then whatever Android picks
            MediaCodec c = null;
            try {
                c = go < 2 ? MediaCodec.createByCodecName(info.getName()) : MediaCodec.createDecoderByType(type(kind));
                c.configure(format(sets, go == 0), surface, null, 0);
                c.start();
                codec = shows = c;
                from = go;
                given = 0;
                final MediaCodec mine = c;
                new Thread(() -> show(mine), "legion-eye").start();
                return true;
            } catch (IOException | RuntimeException e) {
                droid.log("eye: " + e.getClass().getSimpleName() + " with " + go);
                if (c != null) c.release();
            }
        }
        return false;
    }

    /** The newest one goes to the glass as soon as it is done. Older ones that weren't shown yet are let go. */
    private void show(MediaCodec c) {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_DISPLAY);
        MediaCodec.BufferInfo i = new MediaCodec.BufferInfo();
        try {
            while (shows == c) {
                int n = c.dequeueOutputBuffer(i, 50000);
                if (n < 0) continue;
                long t = i.presentationTimeUs;
                for (int m; (m = c.dequeueOutputBuffer(i, 0)) >= 0; n = m, t = i.presentationTimeUs) c.releaseOutputBuffer(n, false);
                c.releaseOutputBuffer(n, System.nanoTime());                    // with a time, a second one in the same beat of the screen replaces the first
                given = -1;
                droid.shell.sight.shown(t);
            }
        } catch (IllegalStateException e) {
            synchronized (this) {
                if (shows == c) broke(e);
            }
        }
    }

    private void shut() {
        MediaCodec c = codec;
        codec = shows = null;
        slot = -1;
        begins = null;
        if (c == null) return;
        try {
            c.stop();
        } catch (IllegalStateException e) {
            // it had broken
        }
        c.release();
    }

    @Override public synchronized void surfaceCreated(SurfaceHolder s) {
        surface = s.getSurface();
        rate();
        notifyAll();
        droid.shell.hands.execute(() -> droid.shell.sight.blind());
    }

    @Override public void surfaceChanged(SurfaceHolder s, int format, int w, int h) { }

    /** Whoever still draws after this brings the app down: so the decoder goes first. */
    @Override public synchronized void surfaceDestroyed(SurfaceHolder s) {
        surface = null;
        shut();
    }

    // ---------------------------------------------------------------- sound

    /** Never waits: pictures come on the same way. */
    @Override public void sound(short[] pcm, int frames) {
        short[] piece = java.util.Arrays.copyOf(pcm, frames * 2);
        while (!heard.offer(piece)) heard.poll();       // more than 60 ms of it would only be late
        synchronized (this) {
            if (ear != null || closed) return;
            ear = new Thread(this::play, "legion-ear");
            ear.start();
        }
    }

    private void play() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        AudioTrack t = null;
        try {
            AudioFormat form = new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(48000).setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build();
            int least = AudioTrack.getMinBufferSize(48000, AudioFormat.CHANNEL_OUT_STEREO, AudioFormat.ENCODING_PCM_16BIT);
            t = new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build()).setAudioFormat(form).setTransferMode(AudioTrack.MODE_STREAM)
                    .setPerformanceMode(AudioTrack.PERFORMANCE_MODE_LOW_LATENCY).setBufferSizeInBytes(least).build();
            t.play();
            while (!closed) {
                short[] piece = heard.poll(200, TimeUnit.MILLISECONDS);
                if (piece == null) continue;
                if (t.write(piece, 0, piece.length) < 0) break;
                droid.shell.sight.heard(piece.length / 2);
            }
        } catch (InterruptedException | RuntimeException e) {
            droid.log("ear: " + e.getClass().getSimpleName());
        } finally {
            if (t != null) t.release();
            synchronized (this) {
                ear = null;                             // headphones came or went: the next piece begins a new one
            }
        }
    }

    // ---------------------------------------------------------------- the rest

    @Override public void rumble(int low, int high) {
        Vibrator v = droid.app.getSystemService(Vibrator.class);
        if (v == null || !v.hasVibrator() || droid.kept("feel").equals("off")) return;
        int strong = Math.min(255, Math.max(low, high * 2 / 3) >> 8);
        if (strong < 4) v.cancel();
        else v.vibrate(VibrationEffect.createOneShot(3000, v.hasAmplitudeControl() ? strong : VibrationEffect.DEFAULT_AMPLITUDE));
    }

    @Override public void close() {
        synchronized (this) {
            closed = true;
            shut();
            notifyAll();
        }
        wifi.release();
        rumble(0, 0);
        droid.unsee(this);
    }
}
