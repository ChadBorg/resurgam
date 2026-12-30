package org.resurgam.legion;

import android.app.Application;
import android.content.Context;

import java.io.File;

/** Holds the one shell that both screens share. */
public final class App extends Application {
    private Droid droid;

    @Override public void onCreate() {
        super.onCreate();
        if (getPackageName().equals(getProcessName())) Slips.watch(broke(this));       // not where Hold lives: nobody sees that end
    }

    /** Where it's noted what has ended the app. */
    static File broke(Context c) {
        return new File(c.getNoBackupFilesDir(), "broke.txt");
    }

    /** Made when something first needs it: for handing out a file (Give) it isn't. */
    synchronized Droid droid() {
        if (droid == null) droid = new Droid(this);
        return droid;
    }

    /** Android runs out of memory: the pages may give back what they only keep to be quicker. Not when the app has just left the screen, it may be back in a moment. */
    @Override public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        Droid there;
        synchronized (this) {
            there = droid;
        }
        if (there != null && (level == TRIM_MEMORY_RUNNING_LOW || level == TRIM_MEMORY_RUNNING_CRITICAL || level >= TRIM_MEMORY_BACKGROUND)) there.shell.tight();
    }
}
