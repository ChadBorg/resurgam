package org.resurgam.legion;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/** What is to be seen while Home is held: a low step of black stone, his three heads behind it, looking up at the picture, and where it can go. No WebView: it has to be there at once. */
@SuppressLint("ViewConstructor")
final class Glass extends FrameLayout {
    interface Hand {
        /** "box:" or "go:" */
        void send(String to);

        /** The app, with the picture in it, to choose a folder there. */
        void open();

        void close();
    }

    private static final int NIGHT = 0xff09070b, BLACK = 0xff0f0d12, BONE = 0xfff1e5d0, MID = 0xffc3b4b6, PALE = 0xff6d6079, LINE = 0xff352b3d, GOLD = 0xffd9ae4f, HOT = 0xff5d0f22, WAX = 0xffb0343a;
    private static final int[] GREEN = {0xfff6fff0, 0xffa8ffc6, 0xff2fd884, 0xff0c8450, 0xff06321f};
    private static final int WIDE = 128, HIGH = 66;         // one picture of the strip
    private final Hand hand;
    private final float d;
    private final Typeface letters;
    private final Bitmap strip;
    private final Paint sharp = new Paint(), plain = new Paint();
    private final Rect from = new Rect();
    private final RectF to = new RectF();
    private final LinearLayout step, row;
    private final TextView words, box, go, more, shut;
    private final Small small;
    private long begun, spoke, gone;
    private Bitmap picture;
    private boolean said, there;
    private int point;                                      // one block of his picture

    @SuppressLint("ClickableViewAccessibility")
    Glass(Context c, Hand hand) {
        super(c);
        this.hand = hand;
        d = getResources().getDisplayMetrics().density;
        letters = getResources().getFont(R.font.chakra);
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false;
        strip = BitmapFactory.decodeResource(getResources(), R.drawable.heads, o);
        setWillNotDraw(false);
        step = new LinearLayout(c);
        setOnTouchListener((v, e) -> {                      // beside it: they don't want to
            if (e.getAction() == MotionEvent.ACTION_DOWN && e.getY() < step.getTop()) hand.close();
            return true;
        });
        step.setGravity(Gravity.CENTER_VERTICAL);
        step.setPadding(px(20), px(12), px(20), px(12));
        small = new Small(c);
        step.addView(small, new LinearLayout.LayoutParams(px(124), px(70)));
        LinearLayout side = new LinearLayout(c);
        side.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams wide = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        wide.leftMargin = px(18);
        step.addView(side, wide);
        words = new TextView(c);
        words.setTypeface(letters);
        words.setTextColor(BONE);
        words.setTextSize(17);
        side.addView(words);
        row = new LinearLayout(c);
        row.setPadding(0, px(9), 0, 0);
        side.addView(row);
        box = button(R.string.held_box, v -> hand.send("box:"));
        go = button(R.string.held_go, v -> hand.send("go:"));
        more = button(R.string.held_more, v -> hand.open());
        shut = button(R.string.held_shut, v -> hand.close());
        addView(step, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));
    }

    private int px(float dp) {
        return Math.round(dp * d);
    }

    private Drawable field(int ground, int edge) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(ground);
        g.setStroke(Math.max(2, px(1.4f)), edge);
        return g;
    }

    private TextView button(int name, OnClickListener then) {
        TextView b = new TextView(getContext());
        b.setText(name);
        b.setTypeface(letters);
        b.setTextSize(16);
        b.setTextColor(BONE);
        b.setGravity(Gravity.CENTER);
        b.setPadding(px(18), 0, px(18), 0);
        b.setMinWidth(px(96));
        StateListDrawable s = new StateListDrawable();
        s.addState(new int[] {android.R.attr.state_pressed}, field(HOT, GOLD));
        s.addState(new int[] {android.R.attr.state_focused}, field(HOT, WAX));
        s.addState(new int[] {}, field(BLACK, PALE));
        b.setBackground(s);
        b.setFocusable(true);
        b.setFocusableInTouchMode(false);
        b.setDefaultFocusHighlightEnabled(false);
        b.setFilterTouchesWhenObscured(true);               // nobody lays a window over this one and has it pressed
        b.setOnClickListener(then);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, px(44));
        p.rightMargin = px(10);
        row.addView(b, p);
        return b;
    }

    // ---------------------------------------------------------------- what happens

    void begin(boolean linked) {
        picture = null;
        said = !linked;
        there = true;
        spoke = gone = 0;
        begun = getDrawingTime() == 0 ? android.os.SystemClock.uptimeMillis() : android.view.animation.AnimationUtils.currentAnimationTimeMillis();
        words.setText(linked ? R.string.held_looks : R.string.held_unlinked);
        words.setTextColor(linked ? MID : BONE);
        small.setVisibility(linked ? VISIBLE : GONE);
        buttons(false, !linked);
        more.setText(linked ? R.string.held_more : R.string.held_open);
        invalidate();
    }

    private void buttons(boolean send, boolean open) {
        box.setVisibility(send ? VISIBLE : GONE);
        go.setVisibility(send ? VISIBLE : GONE);
        more.setVisibility(open ? VISIBLE : GONE);
        shut.setVisibility(VISIBLE);
        (send ? box : open ? more : shut).requestFocus();
    }

    boolean said() {
        return said;
    }

    /** There is no picture, and why. */
    void say(int why) {
        said = true;
        speak();
        small.setVisibility(GONE);
        words.setText(why);
        words.setTextColor(BONE);
        buttons(false, false);
    }

    void show(Bitmap b) {
        picture = b;
        small.setVisibility(VISIBLE);
        small.invalidate();
        words.setText(R.string.held_ask);
        words.setTextColor(BONE);
        buttons(true, true);
    }

    void go(String where) {
        said = true;
        speak();
        gone = spoke;
        small.invalidate();
        words.setText(where.equals("go:") ? R.string.held_sent_go : R.string.held_sent_box);
        for (TextView b : new TextView[] {box, go, more, shut}) b.setVisibility(INVISIBLE);
    }

    void end() {
        there = false;
        picture = null;
        small.invalidate();
    }

    private void speak() {
        spoke = android.view.animation.AnimationUtils.currentAnimationTimeMillis();
        invalidate();
    }

    /** Always the same for the same block, 0 to 1. */
    private static float grain(int x, int y) {
        int h = (x + 64) * 374761393 + (y + 64) * 668265263;
        h = (h ^ h >>> 13) * 1274126177;
        return ((h ^ h >>> 16) & 1023) / 1023f;
    }

    private static float soft(float x, float y) {
        int a = (int) Math.floor(x), b = (int) Math.floor(y);
        float u = x - a, v = y - b;
        u = u * u * (3 - 2 * u);
        v = v * v * (3 - 2 * v);
        return (grain(a, b) * (1 - u) + grain(a + 1, b) * u) * (1 - v) + (grain(a, b + 1) * (1 - u) + grain(a + 1, b + 1) * u) * v;
    }

    // ---------------------------------------------------------------- his heads

    /** Which picture of the strip belongs to this moment: he reads, looks up, blinks now and then, and opens his mouth when something is said. */
    static int pose(long since, long said) {
        if (said >= 0 && said < 900) return said / 150 % 2 == 0 ? 4 : 2;
        if (since < 160) return 0;
        if (since < 260) return 1;
        return (since - 260) % 3400 > 3270 ? 3 : 2;
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (!there) return;
        long now = android.view.animation.AnimationUtils.currentAnimationTimeMillis(), since = Math.max(0, now - begun);
        int top = step.getTop(), pose = pose(since, spoke == 0 ? -1 : now - spoke);
        point = Math.max(2, Math.round(1.75f * d));
        plain.setColor(NIGHT);
        // he comes up from behind the step, in whole blocks
        int up = Math.min(HIGH, Math.round(HIGH * (1 - (float) Math.pow(1 - Math.min(1, since / 220f), 3))));
        from.set(pose * WIDE, 0, (pose + 1) * WIDE, up);
        float left = px(20) + px(62) - WIDE * point / 2f;
        left = Math.max(px(6), left);
        to.set(left, top - up * point, left + WIDE * point, top);
        sharp.setFilterBitmap(false);
        canvas.drawBitmap(strip, from, to, sharp);
        canvas.drawRect(0, top, getWidth(), getHeight(), plain);
        plain.setColor(LINE);
        canvas.drawRect(0, top, getWidth(), top + point, plain);
        postInvalidateDelayed(since < 300 || spoke > 0 && now - spoke < 1000 ? 16 : 60);
    }

    /** The picture he looks at, in a frame. */
    private final class Small extends View {
        private final Paint soft = new Paint(Paint.FILTER_BITMAP_FLAG);

        Small(Context c) {
            super(c);
        }

        @Override protected void onDraw(Canvas canvas) {
            int e = Math.max(2, px(1.4f));
            canvas.drawColor(picture == null ? BLACK : WAX);
            if (picture == null || picture.isRecycled()) return;
            float k = Math.min((getWidth() - 2f * e) / picture.getWidth(), (getHeight() - 2f * e) / picture.getHeight()), w = picture.getWidth() * k, h = picture.getHeight() * k;
            to.set((getWidth() - w) / 2, (getHeight() - h) / 2, (getWidth() + w) / 2, (getHeight() + h) / 2);
            canvas.drawBitmap(picture, null, to, soft);
            if (gone > 0) burn(canvas, (android.view.animation.AnimationUtils.currentAnimationTimeMillis() - gone) / 950f);
        }

        /** It goes as every letter from this device goes: in green fire, from below, block by block. */
        private void burn(Canvas canvas, float far) {
            int block = Math.max(2, Math.round(1.75f * d)), tall = Math.max(1, (int) Math.ceil(to.height() / block));
            for (int y = 0; y < tall; y++) for (int x = 0; x * block < to.width(); x++) {
                float eaten = far * 1.7f - (1 - y / (float) tall) - .55f * soft(x / 8f, y / 11f + far * 5) - .09f * grain(x, y);
                if (eaten < 0) continue;
                plain.setColor(eaten > .26f ? BLACK : GREEN[Math.min(4, (int) (eaten * 5 / .26f * .85f + .8f * grain(x + (int) (far * 24), y)))]);
                float l = Math.round(to.left) + x * block, t = Math.round(to.top) + y * block;
                canvas.drawRect(l, t, Math.min(to.right, l + block), Math.min(to.bottom, t + block), plain);
            }
            if (far < 1.2f) postInvalidateOnAnimation();
        }
    }
}
