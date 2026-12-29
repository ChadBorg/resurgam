package org.resurgam.legion;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.IBinder;
import android.os.PowerManager;

/** While files are carried Android sees this service, and the owner its notification. It does nothing itself: the work is in Carrier. */
public final class Carry extends Service {
    private static final String ROOM = "copies";
    private static final int NUMBER = 1;
    private static boolean on, begun;                   // on: asked for. begun: Android knows by now that it can be seen
    private static volatile String words = "";
    private static boolean work;                        // files are really coming through here: only then the device stays awake
    private static volatile int percent = -1;
    private static Carry here;
    private PowerManager.WakeLock awake;
    private WifiManager.WifiLock wifi;

    /** From any thread. */
    static synchronized void show(Context c, int running, String what, int far) {
        words = what;
        percent = far;
        work = far >= 0;
        if (running == 0) {                             // stopped before it began, Android would end the whole app: then it stops itself
            if (on && begun) c.stopService(new Intent(c, Carry.class));
            return;
        }
        try {
            if (on) {
                c.getSystemService(NotificationManager.class).notify(NUMBER, notice(c));
                if (here != null) here.locks();
            } else {
                on = true;
                c.startForegroundService(new Intent(c, Carry.class));
            }
        } catch (RuntimeException e) {                  // not seen any more: it goes on as long as Android lets the app live, and later from there
            on = false;
        }
    }

    /** Reading what another app gave is a right that ends with the window that got it. So this service gets it, too, and keeps it as long as it is there. */
    static synchronized void hold(Context c, android.content.ClipData what) {
        try {
            Intent i = new Intent(c, Carry.class).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(what);
            c.startForegroundService(i);
            on = true;
        } catch (RuntimeException e) {
            // it goes on as long as the window is there
        }
    }

    private static Notification notice(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (m.getNotificationChannel(ROOM) == null) {
            NotificationChannel room = new NotificationChannel(ROOM, c.getString(R.string.copies), NotificationManager.IMPORTANCE_LOW);
            room.setShowBadge(false);
            m.createNotificationChannel(room);
        }
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, Main.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = new Notification.Builder(c, ROOM).setSmallIcon(R.drawable.small).setContentTitle(c.getString(R.string.copies)).setContentIntent(open).setOngoing(true)
                .setOnlyAlertOnce(true).setCategory(Notification.CATEGORY_PROGRESS).setVisibility(Notification.VISIBILITY_PRIVATE).setColor(0xffb81a33);
        // on the lock screen without the name of the file
        b.setPublicVersion(new Notification.Builder(c, ROOM).setSmallIcon(R.drawable.small).setContentTitle(c.getString(R.string.copies)).build());
        if (!words.isEmpty()) b.setContentText(words);
        if (percent >= 0) b.setProgress(100, percent, false);
        return b.build();
    }

    @Override public int onStartCommand(Intent intent, int flags, int id) {
        startForeground(NUMBER, notice(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        synchronized (Carry.class) {
            on = begun = true;
        }
        synchronized (Carry.class) {
            here = this;
            locks();
        }
        if (!((App) getApplication()).droid().shell.busy()) stopSelf(id);      // it was over before this began
        return START_NOT_STICKY;
    }

    /** Files that come through here keep the device awake, waiting for news doesn't. */
    private void locks() {
        if (awake == null) {
            awake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "legion:copies");
            awake.setReferenceCounted(false);
            wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "legion:copies");
            wifi.setReferenceCounted(false);
        }
        if (work) {
            awake.acquire(6 * 3600 * 1000L);
            wifi.acquire();
        } else {
            awake.release();
            wifi.release();
        }
    }

    @Override public void onDestroy() {
        synchronized (Carry.class) {
            on = begun = false;
            here = null;
        }
        if (awake != null) {
            awake.release();
            wifi.release();
        }
        super.onDestroy();
    }

    /** Android 15 ends such a service after six hours. What is left goes on when the app is opened. */
    public void onTimeout(int id, int type) {
        stopSelf();
    }

    @Override public IBinder onBind(Intent intent) {
        return null;
    }
}
