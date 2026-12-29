package org.resurgam.legion;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

/** For somebody who has begun something here and isn't looking any more: a question, something that is done, something that didn't work. */
final class News {
    private static final String ROOM = "news";

    static void tell(Context c, String about, String title, String words) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (m.getNotificationChannel(ROOM) == null) m.createNotificationChannel(new NotificationChannel(ROOM, c.getString(R.string.news), NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, Main.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        // on the lock screen without names and words
        Notification shut = new Notification.Builder(c, ROOM).setSmallIcon(R.drawable.small).setContentTitle(c.getString(R.string.something)).build();
        m.notify(about, 2, new Notification.Builder(c, ROOM).setSmallIcon(R.drawable.small).setContentTitle(title).setContentText(words).setStyle(new Notification.BigTextStyle().bigText(words))
                .setContentIntent(open).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(shut).setColor(0xffb81a33).build());
    }

    static void untell(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        for (android.service.notification.StatusBarNotification n : m.getActiveNotifications()) if (n.getId() == 2) m.cancel(n.getTag(), 2);
    }

    private News() { }
}
