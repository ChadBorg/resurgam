package org.resurgam.legion;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;

/** The sign that somebody sees this screen: a bat's open eye at the upper edge, over everything, as long as it lasts. First it says who. One touch ends it. */
final class Mark extends View {
    private static final int SAYS = 6000;               // so long it says who, then only the eye stays
    private final Handler main = new Handler(Looper.getMainLooper());
    private final WindowManager windows;
    private final WindowManager.LayoutParams at;
    private final String words;
    private final Runnable stop;
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG), letters = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float dp;
    private float shut;                                 // 0 open, 1 closed: it blinks now and then
    private boolean says = true, up;

    private Mark(Context c, String by, Runnable stop) {
        super(c);
        this.stop = stop;
        words = c.getString(R.string.seen_by, by) + "  ·  " + c.getString(R.string.seen_touch);
        dp = c.getResources().getDisplayMetrics().density;
        windows = c.getSystemService(WindowManager.class);
        letters.setTextSize(13 * dp);
        letters.setColor(0xffe9dcc6);
        Typeface font = c.getResources().getFont(R.font.chakra);
        letters.setTypeface(font);
        setContentDescription(words);
        at = new WindowManager.LayoutParams(wide(), Math.round(30 * dp), WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON, PixelFormat.TRANSLUCENT);
        at.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        at.y = Math.round(3 * dp);
        at.setTitle("Legion");
    }

    static boolean may(Context c) {
        return Settings.canDrawOverlays(c);
    }

    /** Nothing: the owner hasn't allowed it, or Android won't. */
    static Mark show(Context c, String by, Runnable stop) {
        if (!may(c)) return null;
        Mark m = new Mark(c, by, stop);
        try {
            m.windows.addView(m, m.at);
        } catch (RuntimeException e) {
            return null;
        }
        m.up = true;
        m.main.postDelayed(m::less, SAYS);
        m.main.postDelayed(m::blink, 2500);
        return m;
    }

    void gone() {
        if (!up) return;
        up = false;
        main.removeCallbacksAndMessages(null);
        try {
            windows.removeViewImmediate(this);
        } catch (IllegalArgumentException e) {
            // Android took it already
        }
    }

    private int wide() {
        return Math.round((says ? 48 * dp + letters.measureText(words) + 12 * dp : 44 * dp));
    }

    private void less() {
        if (!up) return;
        says = false;
        at.width = wide();
        windows.updateViewLayout(this, at);
        invalidate();
    }

    private void blink() {
        if (!up) return;
        for (int i = 1; i <= 6; i++) {
            final float s = i < 4 ? i / 3f : (6 - i) / 3f;
            main.postDelayed(() -> {
                shut = s;
                invalidate();
            }, i * 35);
        }
        main.postDelayed(this::blink, 5000 + (long) (Math.random() * 6000));
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        if (e.getActionMasked() == MotionEvent.ACTION_UP && e.getX() >= 0 && e.getY() >= 0 && e.getX() <= getWidth() && e.getY() <= getHeight()) performClick();
        return true;
    }

    @Override public boolean performClick() {
        super.performClick();
        stop.run();
        return true;
    }

    @Override protected void onDraw(Canvas c) {
        float h = getHeight(), cy = h / 2, cx = 22 * dp, eye = 13 * dp;
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(0xd9100b0d);
        c.drawRoundRect(new RectF(0, 0, getWidth(), h), cy, cy, paint);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(1.2f * dp);
        paint.setColor(0xff6d2230);
        c.drawRoundRect(new RectF(.6f * dp, .6f * dp, getWidth() - .6f * dp, h - .6f * dp), cy, cy, paint);

        float open = 7.5f * dp * (1 - shut) + .6f * dp;     // the lids: a slanted almond
        Path lids = new Path();
        lids.moveTo(cx - eye, cy + 1.5f * dp);
        lids.quadTo(cx - 2 * dp, cy - 2 * open, cx + eye, cy - 2.5f * dp);
        lids.quadTo(cx + 2 * dp, cy + 2 * open, cx - eye, cy + 1.5f * dp);
        lids.close();
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(0xff2a0d12);
        c.drawPath(lids, paint);
        c.save();
        c.clipPath(lids);
        paint.setColor(0xffd3283f);
        c.drawCircle(cx, cy - .5f * dp, 6.2f * dp, paint);
        paint.setColor(0xffff8a4a);
        c.drawCircle(cx, cy - .5f * dp, 3.8f * dp, paint);
        paint.setColor(0xff0b0607);
        c.drawOval(new RectF(cx - 1.4f * dp, cy - 6.5f * dp, cx + 1.4f * dp, cy + 5.5f * dp), paint);
        paint.setColor(0xfffff3e0);
        c.drawCircle(cx + 2.6f * dp, cy - 3 * dp, 1.1f * dp, paint);
        c.restore();
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(1.4f * dp);
        paint.setColor(0xffc9a15a);
        c.drawPath(lids, paint);
        if (says) c.drawText(words, 46 * dp, cy + 4.6f * dp, letters);
    }
}
