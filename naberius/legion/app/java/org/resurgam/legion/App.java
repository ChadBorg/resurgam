package org.resurgam.legion;

import android.app.Application;

/** Holds the one shell that both screens share. */
public final class App extends Application {
    private Droid droid;

    /** Made when something first needs it: for handing out a file (Give) it isn't. */
    synchronized Droid droid() {
        if (droid == null) droid = new Droid(this);
        return droid;
    }
}
