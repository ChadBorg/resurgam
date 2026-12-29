package org.resurgam.legion;

import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.Point;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.view.Display;
import android.view.Surface;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * While somebody looks at this screen: a service that Android and the owner can see. It comes only after the owner's yes to Android's own question, shows the
 * sign (Mark) before anything is taken, and takes everything with it when it goes. Nothing here runs without the owner's yes, and nothing is kept.
 */
public final class Open extends Service implements DisplayManager.DisplayListener {
    static final String STOP = "org.resurgam.legion.STOP";
    private static final String ROOM = "seen";
    private static final int NUMBER = 2;
    /** Who asked, between the yes and the service. */
    static volatile Showing asked;

    /** One look at this screen. Any thread may call it; what is Android's happens on the main one. */
    static final class Showing implements Scene {
        private final Droid droid;
        String by = "";
        Scene.Hears who;
        volatile Open open;
        volatile boolean over;

        Showing(Droid droid) {
            this.droid = droid;
        }

        @Override public void ask(String by, Scene.Hears who) {
            this.by = by;
            this.who = who;
            droid.main.post(() -> droid.consent(this));
        }

        @Override public void go(JSONObject can, int kbps) {
            Open o = open;
            if (o != null) o.work(() -> o.go(can, kbps));
        }

        @Override public boolean costs() {
            return Cost.metered(droid.app);
        }

        private Film film() {
            Open o = open;
            return o == null ? null : o.film;
        }

        @Override public void key() {
            Film f = film();
            if (f != null) f.key();
        }

        @Override public void rate(int kbps) {
            Open o = open;
            if (o == null) return;
            o.kbps = kbps;
            if (o.film != null) o.film.rate(kbps);
        }

        @Override public void hold(boolean yes) {
            Open o = open;
            if (o == null) return;
            o.held = yes;
            if (o.film != null) o.film.hold(yes);
        }

        @Override public void hush(boolean yes) {
            Open o = open;
            if (o != null && o.tape != null) o.tape.hush(yes);
        }

        @Override public void touch(int what, int finger, int x, int y) {
            Touch.point(what, finger, x, y);
        }

        @Override public void press(int code, boolean down) {
            Touch.press(code, down);
        }

        @Override public void type(String words) {
            Touch.type(words);
        }

        @Override public void end() {
            over = true;
            Touch.loose();
            droid.main.post(() -> {
                if (asked == this) asked = null;
                Open o = open;
                if (o != null) o.close();
            });
        }
    }

    private final Handler main = new Handler(android.os.Looper.getMainLooper());
    private Showing showing;
    private Mark mark;
    private MediaProjection may;
    private VirtualDisplay glass;
    private Handler works;
    volatile Film film;
    volatile Tape tape;
    volatile int kbps;
    volatile boolean held;
    private JSONObject can;
    private String locked = "";
    private boolean closed;

    void work(Runnable what) {
        Handler h = works;
        if (h != null) h.post(what);
    }

    // ---------------------------------------------------------------- it begins

    @Override public int onStartCommand(Intent intent, int flags, int id) {
        if (intent != null && STOP.equals(intent.getAction())) {        // the button of the notification
            if (showing != null) showing.who.ended("stopped");
            else stopSelf();
            return START_NOT_STICKY;
        }
        Showing s = asked;
        asked = null;
        startForeground(NUMBER, notice(s == null ? "" : s.by), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
        Intent yes = intent == null ? null : intent.getParcelableExtra("yes");
        if (s == null || s.over || yes == null || showing != null) {
            if (showing == null) stopSelf();
            if (s != null) s.who.ended("broken");
            return START_NOT_STICKY;
        }
        showing = s;
        s.open = this;
        mark = Mark.show(this, s.by, () -> s.who.ended("stopped"));
        if (mark == null) {                             // no sign, no look
            s.who.ended("refused");
            return START_NOT_STICKY;
        }
        HandlerThread t = new HandlerThread("legion-open");
        t.start();
        works = new Handler(t.getLooper());
        may = getSystemService(MediaProjectionManager.class).getMediaProjection(android.app.Activity.RESULT_OK, yes);
        if (may == null) {
            s.who.ended("refused");
            return START_NOT_STICKY;
        }
        may.registerCallback(new MediaProjection.Callback() {
            @Override public void onStop() {            // ended in Android's own quick settings, or by another recording
                s.who.ended("stopped");
            }
        }, main);
        getSystemService(DisplayManager.class).registerDisplayListener(this, main);
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_USER_PRESENT);
        registerReceiver(lock, f);
        Touch.changed = () -> work(this::shape);
        s.who.yes();
        return START_NOT_STICKY;
    }

    private Notification notice(String by) {
        NotificationManager m = getSystemService(NotificationManager.class);
        if (m.getNotificationChannel(ROOM) == null) {
            NotificationChannel room = new NotificationChannel(ROOM, getString(R.string.seen), NotificationManager.IMPORTANCE_LOW);
            room.setShowBadge(false);
            m.createNotificationChannel(room);
        }
        PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, Open.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(this, ROOM).setSmallIcon(R.drawable.small).setContentTitle(getString(R.string.seen_by, by)).setContentText(getString(R.string.seen_more)).setOngoing(true).setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setColor(0xffb81a33).addAction(new Notification.Action.Builder(null, getString(R.string.seen_stop), stop).build()).build();
    }

    // ---------------------------------------------------------------- pictures

    Point size() {
        return Wide.of(getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY));        // Android's film is always of the upper one
    }

    private void go(JSONObject can, int kbps) {
        this.can = can;
        this.kbps = kbps;
        film();
        if (tape == null && !closed) tape = Tape.begin(this, may, showing.who);
        shape();
        tell();
    }

    /** One encoder for one size. The projection stays the same: it's only given another surface. */
    private void film() {
        Point p = size();
        if (closed || p.x == 0) return;
        double small = Math.min(1, Math.min(can.optInt("w", 1920) / (double) Math.max(p.x, 1), can.optInt("h", 1080) / (double) Math.max(p.y, 1)));
        Film next = Film.begin((int) Math.round(p.x * small), (int) Math.round(p.y * small), Math.min(60, can.optInt("fps", 60)), kbps, Text.list(can, "codecs"), showing.who);
        Film old = film;
        if (next == null) {
            showing.who.ended("broken");
            return;
        }
        Surface to = next.surface;
        if (glass == null) glass = may.createVirtualDisplay("Legion", next.w, next.h, getResources().getDisplayMetrics().densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, to, null, works);
        else {
            glass.resize(next.w, next.h, getResources().getDisplayMetrics().densityDpi);
            glass.setSurface(to);
        }
        turned = p;
        film = next;
        if (old != null) old.end();
    }

    private Point turned = new Point();

    private void shape() {
        Film f = film;
        if (f == null || closed) return;
        JSONArray steer = Touch.on() ? new JSONArray().put("touch").put("text").put("keys") : new JSONArray();
        showing.who.shape(f.codec, f.w, f.h, f.fps, tape != null, steer);
        if (held) f.hold(true);
        f.key();
        f.flow();
    }

    /** The lock may be seen, never what lies behind it. */
    private void tell() {
        boolean shut = getSystemService(KeyguardManager.class).isKeyguardLocked(), dark = !getSystemService(android.os.PowerManager.class).isInteractive();
        String now = dark ? "dark" : shut ? "locked" : "ok";
        if (now.equals(locked) || locked.isEmpty() && now.equals("ok")) return;
        locked = now;
        showing.who.word(now.equals("ok") ? "ok" : now.equals("dark") ? "still" : "locked", now.equals("ok") ? "" : now.equals("dark") ? "The Thor's screen is off." : "The Thor is locked. Unlock it there.");
    }

    private final BroadcastReceiver lock = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            work(() -> {
                if (!closed && film != null) tell();
            });
        }
    };

    @Override public void onDisplayAdded(int id) { }

    @Override public void onDisplayRemoved(int id) { }

    @Override public void onDisplayChanged(int id) {
        if (id == Display.DEFAULT_DISPLAY) work(() -> {
            if (closed || film == null || size().equals(turned)) return;
            film();
            shape();
        });
    }

    // ---------------------------------------------------------------- it ends

    /** On the main thread. The sign goes last. */
    void close() {
        if (closed) return;
        closed = true;
        Touch.changed = null;
        try {
            getSystemService(DisplayManager.class).unregisterDisplayListener(this);
            unregisterReceiver(lock);
        } catch (IllegalArgumentException e) {
            // it hadn't come that far
        }
        Handler h = works;
        works = null;
        Runnable all = () -> {
            if (tape != null) tape.end();
            if (glass != null) glass.release();
            if (film != null) film.end();
            if (may != null) may.stop();
            film = null;
            tape = null;
            main.post(() -> {
                if (mark != null) mark.gone();
                mark = null;
                stopForeground(STOP_FOREGROUND_REMOVE);
                stopSelf();
            });
            if (h != null) h.getLooper().quitSafely();
        };
        if (h == null || !h.post(all)) all.run();
    }

    @Override public void onDestroy() {
        if (!closed && showing != null) showing.who.ended("stopped");
        close();
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) {
        return null;
    }
}
