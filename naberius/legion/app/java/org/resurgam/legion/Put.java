package org.resurgam.legion;

import android.app.ActivityOptions;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.view.Display;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Puts a new version of this app in with Android's own installer, and hears what Android says to it. */
public final class Put extends BroadcastReceiver {
    static final String SAID = "org.resurgam.legion.SAID", BACK = "back", ON = "on ", SAY = "say";      // what is kept as BACK: ON and the number of the screen, SAY, or nothing
    static final String RETURNED = "returned", TRIES = "tries", DID = "did";                                             // whether it really opened by itself the last time (Droid.returned): only then the page promises it

    // ---------------------------------------------------------------- looking at it

    /** Up to Android 13 a file tells its signer only to those who ask in the old way, too. */
    static String fits(Context c, File apk, int number) {
        PackageManager m = c.getPackageManager();
        try {
            PackageInfo its = m.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNING_CERTIFICATES | PackageManager.GET_SIGNATURES), own = m.getPackageInfo(c.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
            if (its == null || !c.getPackageName().equals(its.packageName) || its.getLongVersionCode() != number || its.signingInfo == null || !signers(its).equals(signers(own))) return "What came isn't Legion, so it was thrown away.";
            return number > own.getLongVersionCode() ? "" : "What came isn't newer.";
        } catch (PackageManager.NameNotFoundException | RuntimeException e) {
            android.util.Log.i("Legion", "fresh: " + e.getClass().getSimpleName());
            return "What came can't be read, so it was thrown away.";
        }
    }

    private static Set<Signature> signers(PackageInfo p) {
        return new HashSet<>(Arrays.asList(p.signingInfo.getApkContentsSigners()));
    }

    // ---------------------------------------------------------------- putting it in

    static void in(Context c, File apk) throws IOException {
        PackageInstaller all = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo old : all.getMySessions()) drop(all, old.getSessionId());      // what was broken off
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(apk.length());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = all.createSession(p);
        try (PackageInstaller.Session s = all.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("Legion.apk", 0, apk.length())) {
                byte[] b = new byte[1 << 16];
                for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                s.fsync(out);
            }
            // Android writes its answer into it, so it has to be one that can be changed. It leads to this class and nowhere else
            s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Put.class).setAction(SAID), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        } catch (IOException | RuntimeException e) {
            drop(all, id);
            throw e;
        }
    }

    private static void drop(PackageInstaller all, int id) {
        try {
            all.abandonSession(id);
        } catch (RuntimeException e) {
            // gone already
        }
    }

    // ---------------------------------------------------------------- what Android says

    @Override public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) {
            renewed(c);
            return;
        }
        if (!SAID.equals(i.getAction())) return;
        Droid droid = ((App) c.getApplicationContext()).droid();
        int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        switch (status) {
            case PackageInstaller.STATUS_SUCCESS: break;        // renewed() comes, too
            case PackageInstaller.STATUS_PENDING_USER_ACTION:
                droid.shell.fresh.said("asks");
                droid.confirm(i.getParcelableExtra(Intent.EXTRA_INTENT));
                break;
            case PackageInstaller.STATUS_FAILURE_ABORTED: droid.shell.fresh.said("no"); break;
            case PackageInstaller.STATUS_FAILURE_STORAGE: droid.shell.fresh.said("full"); break;
            default:
                droid.log("fresh: " + status + " " + Text.line(String.valueOf(i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE))));
                droid.shell.fresh.said(status == PackageInstaller.STATUS_FAILURE_CONFLICT ? "it's signed by somebody else" : status == PackageInstaller.STATUS_FAILURE_INCOMPATIBLE ? "it isn't made for this device"
                        : status == PackageInstaller.STATUS_FAILURE_BLOCKED ? "something on this device forbids it" : "it says number " + status);
        }
    }

    /**
     * The first moment of the new version. If somebody was looking, it comes back by itself, to the screen where they were, and says so in any case. Android lets an app open itself from here if
     * the owner allows it to lie over other apps (Phone.returns); otherwise nothing opens, nobody hears why, and what was said is the way back. If they have gone on to something else, it's only said.
     */
    private static void renewed(Context c) {
        SharedPreferences kept = c.getSharedPreferences("legion", Context.MODE_PRIVATE);
        String back = kept.getString(BACK, "");
        if (back.isEmpty()) return;
        kept.edit().remove(BACK).apply();
        News.tell(c, "renewed", "Legion is new", "Open it.");
        // the versions up to 1.1.5 wrote 1, also when the screen was off and a game lay over them
        if (back.equals(SAY) || back.equals("1") && !c.getSystemService(android.os.PowerManager.class).isInteractive()) return;
        int at = back.matches(ON + "\\d{1,9}") ? Integer.parseInt(back.substring(ON.length())) : Display.DEFAULT_DISPLAY;
        if (c.getSystemService(DisplayManager.class).getDisplay(at) == null) at = Display.DEFAULT_DISPLAY;
        kept.edit().putString(RETURNED, TRIES).apply();
        try {
            c.startActivity(new Intent(c, Main.class).setAction(Intent.ACTION_MAIN).putExtra(RETURNED, true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), ActivityOptions.makeBasic().setLaunchDisplayId(at).toBundle());
        } catch (RuntimeException e) {
            // then they open it themselves
        }
    }
}
