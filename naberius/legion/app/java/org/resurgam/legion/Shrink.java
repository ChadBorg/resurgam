package org.resurgam.legion;

import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.media.ExifInterface;
import android.os.Build;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;

/** Pictures through Android's own decoder: it knows HEIC, turns photos the right way up, and never makes one bigger than it's asked for. */
final class Shrink implements Pictures {
    private static final long HUGE = 400L * 1000 * 1000;

    private static final class Stop extends RuntimeException {
        final boolean asIs;

        Stop(boolean asIs) {
            super(null, null, false, false);
            this.asIs = asIs;
        }
    }

    @Override public Made fit(byte[] picture, int most, String type) {
        final String[] is = {""};
        Bitmap b;
        try {
            b = ImageDecoder.decodeBitmap(ImageDecoder.createSource(ByteBuffer.wrap(picture)), (d, info, source) -> {
                int w = info.getSize().getWidth(), h = info.getSize().getHeight();
                is[0] = info.getMimeType();
                boolean web = is[0].matches("image/(jpeg|png|gif|webp)");
                if (info.isAnimated() && web && (long) w * h <= 16000000) throw new Stop(true);         // it keeps moving
                if (web && w <= most && h <= most && picture.length <= 4 << 20) throw new Stop(true);
                if ((long) w * h > HUGE) throw new Stop(false);
                double by = Math.min(1, (double) most / Math.max(w, h));
                d.setTargetSize(Math.max(1, (int) Math.round(w * by)), Math.max(1, (int) Math.round(h * by)));
                d.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                d.setMemorySizePolicy(ImageDecoder.MEMORY_POLICY_LOW_RAM);
            });
        } catch (Stop s) {
            return s.asIs ? new Made(picture, is[0]) : null;
        } catch (IOException | RuntimeException | OutOfMemoryError e) {
            return null;
        }
        return pack(b);
    }

    @SuppressWarnings("deprecation")
    private static Made pack(Bitmap b) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(1 << 16);
        boolean clear = b.hasAlpha();
        Bitmap.CompressFormat as = !clear ? Bitmap.CompressFormat.JPEG : Build.VERSION.SDK_INT >= 30 ? Bitmap.CompressFormat.WEBP_LOSSY : Bitmap.CompressFormat.WEBP;
        boolean done = b.compress(as, 88, out);
        b.recycle();
        return done ? new Made(out.toByteArray(), clear ? "image/webp" : "image/jpeg") : null;
    }

    @Override public Made inner(byte[] beginning, int most) {
        try {
            ExifInterface e = new ExifInterface(new ByteArrayInputStream(beginning));
            byte[] b = e.getThumbnailBytes();
            if (b == null || b.length < 100 || b[0] != (byte) 0xff || b[1] != (byte) 0xd8) return null;
            return new Made(Pictures.turned(b, e.getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)), "image/jpeg");
        } catch (IOException | RuntimeException e) {
            return null;
        }
    }
}
