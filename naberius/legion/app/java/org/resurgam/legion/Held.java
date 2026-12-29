package org.resurgam.legion;

import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.service.voice.VoiceInteractionSession;
import android.service.voice.VoiceInteractionSessionService;
import android.view.View;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Home is held: Android hands over a picture of the screen, he looks up at it, and one press sends it to the PC or the Go. Nothing is looked at before,
 * nothing leaves before a press, and nothing of it stays here. What else Android hands over (the words in the app's window) isn't read.
 */
public final class Held extends VoiceInteractionSessionService {
    @Override public VoiceInteractionSession onNewSession(Bundle with) {
        return new Glance(this, ((App) getApplication()).droid());
    }

    static final class Glance extends VoiceInteractionSession implements Glass.Hand {
        private final Droid droid;
        private Glass glass;
        private Bitmap picture;
        private boolean kept;                           // the picture is on its way: whoever sends it throws it away
        private int time;

        Glance(Context c, Droid droid) {
            super(c, droid.main);
            this.droid = droid;
        }

        @Override public View onCreateContentView() {
            return glass = new Glass(getContext(), this);
        }

        @Override public void onShow(Bundle with, int how) {
            super.onShow(with, how);
            time++;
            drop();
            if (getContext().getSystemService(KeyguardManager.class).isKeyguardLocked()) {      // never past the lock
                hide();
                return;
            }
            glass.begin(droid.shell.line.linked());
            if (!droid.shell.line.linked()) return;
            if ((getUserDisabledShowContext() & (SHOW_WITH_SCREENSHOT | SHOW_WITH_ASSIST)) != 0) glass.say(R.string.held_off);
            else if ((how & SHOW_WITH_SCREENSHOT) == 0) glass.say(R.string.held_none);
        }

        /** Only one thing out of it: whether that window forbids pictures of itself. */
        @Override public void onHandleAssist(AssistState s) {
            if (s.getIndex() != 0 || s.getAssistStructure() == null || s.getAssistStructure().getWindowNodeCount() == 0) return;
            if (s.getAssistStructure().getWindowNodeAt(0).getRootViewNode().isAssistBlocked()) no();
        }

        @Override public void onHandleScreenshot(Bitmap b) {
            if (!droid.shell.line.linked() || glass == null || glass.said()) return;
            Bitmap own = b == null ? null : b.copy(Bitmap.Config.ARGB_8888, false);
            if (own == null || black(own)) {
                no();
                return;
            }
            drop();
            picture = own;
            glass.show(own);
        }

        private void no() {
            drop();
            if (glass != null && droid.shell.line.linked()) glass.say(R.string.held_no);
        }

        /** An app that forbids pictures comes out as one black field. */
        static boolean black(Bitmap b) {
            int w = b.getWidth(), h = b.getHeight(), bright = 0;
            for (int y = h / 16; y < h; y += Math.max(1, h / 48)) for (int x = w / 128; x < w; x += Math.max(1, w / 64)) if ((b.getPixel(x, y) & 0xffffff) != 0) bright++;
            return bright == 0;
        }

        @Override public void send(String to) {
            if (picture == null || kept) return;
            kept = true;
            droid.held(picture, "Thor " + new SimpleDateFormat("yyyy-MM-dd HH.mm.ss", Locale.ROOT).format(new Date()) + ".png", to);
            glass.go(to);
            final int mine = time;
            droid.main.postDelayed(() -> {
                if (mine == time) hide();
            }, 1300);
        }

        @Override public void open() {
            Intent i = new Intent(getContext(), Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (picture != null && !kept) {
                kept = true;
                droid.held(picture, "Thor " + new SimpleDateFormat("yyyy-MM-dd HH.mm.ss", Locale.ROOT).format(new Date()) + ".png", "");
            }
            startAssistantActivity(i);
            hide();
        }

        @Override public void close() {
            hide();
        }

        @Override public void onHide() {
            time++;
            if (glass != null) glass.end();
            drop();
            super.onHide();
        }

        private void drop() {
            if (picture != null && !kept) picture.recycle();
            picture = null;
            kept = false;
        }
    }
}
