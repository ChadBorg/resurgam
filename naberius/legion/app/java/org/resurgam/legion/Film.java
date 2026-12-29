package org.resurgam.legion;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.os.Build;
import android.os.Bundle;
import android.os.Process;
import android.view.Surface;

import java.io.IOException;
import java.nio.ByteBuffer;

import org.json.JSONArray;

/** This screen as a film for one who looks: the chip that encodes, as quick as it can. One size each; turned, there is a new one. */
final class Film {
    final String codec;
    final int w, h, fps;
    Surface surface;
    private final Scene.Hears who;
    private MediaCodec c;
    private byte[] sets = {};                           // what a decoder has to know first
    private volatile boolean ends, flows;
    private Thread out;

    private Film(String codec, int w, int h, int fps, Scene.Hears who) {
        this.codec = codec;
        this.w = w;
        this.h = h;
        this.fps = fps;
        this.who = who;
    }

    private static String type(String codec) {
        return codec.equals("hevc") ? MediaFormat.MIMETYPE_VIDEO_HEVC : MediaFormat.MIMETYPE_VIDEO_AVC;
    }

    private static MediaCodecInfo encoder(String type) {
        MediaCodecInfo best = null;
        for (MediaCodecInfo i : new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()) {
            if (!i.isEncoder() || i.isAlias() || !java.util.Arrays.asList(i.getSupportedTypes()).contains(type) || Eye.special(i, type)) continue;
            if (best == null || i.isHardwareAccelerated() && !best.isHardwareAccelerated()) best = i;
        }
        return best;
    }

    /** codecs: what the other one can show, the best first. H.264 always works. */
    static Film begin(int w, int h, int fps, int kbps, JSONArray codecs, Scene.Hears who) {
        for (int i = 0; i <= codecs.length(); i++) {
            String codec = i < codecs.length() ? codecs.optString(i) : "h264";
            if (!codec.matches("h264|hevc")) continue;
            MediaCodecInfo info = encoder(type(codec));
            if (info == null || codec.equals("hevc") && !info.isHardwareAccelerated()) continue;
            MediaCodecInfo.VideoCapabilities can = info.getCapabilitiesForType(type(codec)).getVideoCapabilities();
            int aw = Math.max(2, can.getWidthAlignment()), ah = Math.max(2, can.getHeightAlignment());
            Film f = new Film(codec, Math.max(aw, w / aw * aw), Math.max(ah, h / ah * ah), Math.max(10, fps), who);
            if (f.open(info, kbps, true) || f.open(info, kbps, false)) return f;
        }
        return null;
    }

    private boolean open(MediaCodecInfo info, int kbps, boolean tuned) {
        MediaCodec c = null;
        try {
            MediaFormat f = MediaFormat.createVideoFormat(type(codec), w, h);
            f.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
            f.setInteger(MediaFormat.KEY_COLOR_STANDARD, MediaFormat.COLOR_STANDARD_BT709);
            f.setInteger(MediaFormat.KEY_COLOR_RANGE, MediaFormat.COLOR_RANGE_LIMITED);
            f.setInteger(MediaFormat.KEY_COLOR_TRANSFER, MediaFormat.COLOR_TRANSFER_SDR_VIDEO);
            f.setInteger(MediaFormat.KEY_BIT_RATE, kbps * 1000);
            f.setInteger(MediaFormat.KEY_FRAME_RATE, fps);
            f.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 10);                         // whole pictures come when they are asked for
            f.setLong(MediaFormat.KEY_REPEAT_PREVIOUS_FRAME_AFTER, 100000);             // the last picture gets sharp when nothing moves
            f.setInteger(MediaFormat.KEY_PREPEND_HEADER_TO_SYNC_FRAMES, 1);
            f.setInteger(MediaFormat.KEY_MAX_B_FRAMES, 0);
            f.setFloat(MediaFormat.KEY_MAX_FPS_TO_ENCODER, fps);
            if (tuned) {
                f.setInteger(MediaFormat.KEY_LATENCY, 1);
                f.setInteger(MediaFormat.KEY_PRIORITY, 0);
                f.setInteger(MediaFormat.KEY_OPERATING_RATE, fps);
                f.setInteger(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_CBR);
                if (Build.VERSION.SDK_INT >= 30) f.setInteger(MediaFormat.KEY_LOW_LATENCY, 1);
            }
            c = MediaCodec.createByCodecName(info.getName());
            c.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            surface = c.createInputSurface();
            c.start();
            this.c = c;
            return true;
        } catch (IOException | RuntimeException e) {
            if (surface != null) surface.release();
            surface = null;
            if (c != null) c.release();
            return false;
        }
    }

    /** From now on what comes out goes to the other one. Before that nobody knows its shape. */
    void flow() {
        if (flows || ends) return;
        flows = true;
        out = new Thread(this::run, "legion-film");
        out.start();
    }

    private void run() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_DISPLAY);
        MediaCodec.BufferInfo i = new MediaCodec.BufferInfo();
        boolean whole = false;
        try {
            while (!ends) {
                int n = c.dequeueOutputBuffer(i, 50000);
                if (n < 0) continue;
                ByteBuffer b = c.getOutputBuffer(n);
                if (b != null && i.size > 0) {
                    b.position(i.offset).limit(i.offset + i.size);
                    if ((i.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) b.get(sets = new byte[i.size]);
                    else {
                        boolean key = (i.flags & MediaCodec.BUFFER_FLAG_KEY_FRAME) != 0;
                        whole |= key;                   // begins with a whole one, whatever came before
                        if (whole) who.picture(key ? fused(b) : b, key, i.presentationTimeUs);
                    }
                }
                c.releaseOutputBuffer(n, false);
            }
        } catch (IllegalStateException e) {
            if (!ends) who.ended("broken");
        }
        c.release();
        surface.release();
    }

    /** Not every chip puts what a decoder has to know in front of every whole picture. */
    private ByteBuffer fused(ByteBuffer b) {
        if (sets.length == 0 || Nal.sets(codec, b)[0].length > 0) return b;
        ByteBuffer all = ByteBuffer.allocate(sets.length + b.remaining());
        all.put(sets).put(b).flip();
        return all;
    }

    private void set(String what, int n) {
        Bundle b = new Bundle();
        b.putInt(what, n);
        try {
            if (!ends) c.setParameters(b);
        } catch (IllegalStateException e) {
            // it is just ending
        }
    }

    void key() {
        set(MediaCodec.PARAMETER_KEY_REQUEST_SYNC_FRAME, 0);
    }

    void rate(int kbps) {
        set(MediaCodec.PARAMETER_KEY_VIDEO_BITRATE, kbps * 1000);
    }

    /** What goes in is left out: so what comes out still fits together. */
    void hold(boolean yes) {
        set(MediaCodec.PARAMETER_KEY_SUSPEND, yes ? 1 : 0);
    }

    void end() {
        if (ends) return;
        ends = true;
        try {
            c.stop();
        } catch (IllegalStateException e) {
            // it had broken
        }
        if (flows) return;                              // its thread takes it away
        c.release();
        surface.release();
    }
}
