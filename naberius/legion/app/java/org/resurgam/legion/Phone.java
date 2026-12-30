package org.resurgam.legion;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

import org.json.JSONArray;
import org.json.JSONObject;

/** What only the device can do. The app does it with Android, the tests do it their own way. */
interface Phone {
    interface Later {
        void got(JSONObject what);
    }

    /** {app, number, date, new (what is new in it, for the owner), webview, android, speak, notify, tilt} */
    JSONObject facts();

    // small things that stay
    String kept(String name);

    void keep(String name, String value);

    /** The same, and it's on the disk before this comes back, whatever happens to the app then. */
    boolean keeps(String name, String value);

    /** Puts the key where nobody can read it. */
    Key lock(byte[] key) throws Exception;

    /** The one that is there, or nothing. */
    Key key();

    /** The key, the page's own storage and everything that was fetched for a look. */
    void forget();

    /** Percent, or -1. */
    int battery();

    /** Whether current goes into the battery: "1", "0", or "" if Android doesn't know. On the charger, but full or held back, is "0". */
    String charging();

    /** From now on Shell.power() hears at once when that changes, or no longer. */
    void power(boolean on);

    void vibrate(int ms);

    /** Something that happens can be felt: tap, thud, stamp, tear, crackle, pulse (one beat of a heart). */
    void feel(String what);

    /** There is something to be heard: it is to be taken from there, piece by piece, until there is nothing more. */
    void hear(Sounds sounds);

    /** For somebody who isn't looking. about: a newer one about the same takes the place of the old one. */
    void tell(String about, String title, String words);

    /** They look now: what was told goes. */
    void untell();

    void log(String words);

    /** What ended this app before it was started: [{why (broke, crash, frozen, memory), error, place, at}], each only once. */
    JSONArray broke();

    void speak(Later then);

    /** {files: [{name, size, ref}]} */
    void pick(Later then);

    /** Android's settings, where the owner says who comes when Home is held. {ok, words} */
    void assistant(Later then);

    /** For one look at another screen: where its pictures go. */
    Lens lens();

    /** For somebody who looks at this device's screen. */
    Scene scene();

    /** The folder where the device has its lamps: the rings round the sticks are two of them, where there are any. */
    File lamps();

    /** What the maker of the device has written down about those rings, letter for letter; null: nothing, or nobody may read it. "other": "1" if another app that colours them may be at it. */
    String made(String name);

    /** Opens the place in Android's settings where the owner allows something only they can allow: "touch" (others may press here), "sign" (the sign over other apps), or stops the other app that colours the rings: "rings". {ok, words} */
    void allow(String what, Later then);

    /** Who this device is for Apollo on the PC. Made the first time. */
    Apollo.Own own() throws java.security.GeneralSecurityException;

    /** Which other devices show up as drives in Android's own "open a file" may have changed. */
    void drives();

    void leave();

    void tilt(boolean on);

    /** How bright the room is, how warm and how full the device. */
    void sense(boolean on);

    /** Letters are to be typed on this page: its screen has to have the keyboard. */
    void focus(boolean first);

    /** A keyboard that is on the lower screen goes away. Says whether there was one. */
    boolean unfocus();

    /** The second screen is wanted, not wanted, or in another way. */
    void arrange();

    /** Shows that something is being carried, so Android lets the app live. running 0: nothing any more. */
    void carry(int running, String words, int percent);

    /** Whether another app has a file of a device open through this one. */
    boolean lent();

    /** What was picked or shared stays readable as long as something is carried, also when the app is closed. */
    void hold(java.util.List<String> refs);

    // a new version of this app
    /** The folder where it waits. */
    File fresh();

    /** Why this file isn't a newer version of this app with that number, signed like this one. "" if it is. */
    String fits(File apk, int number);

    /** Whether the owner has allowed this app to renew itself. */
    boolean may();

    /** Opens the page of Android's settings where they can. */
    void permit(Later then);

    /** Whether Android lets this app open itself again once it is renewed. If not, a notification has to do. */
    boolean returns();

    /** Puts it in. That ends the app, and it comes back where somebody was looking at it. wished: the owner has asked for it, so they hear of it in any case. If it doesn't work out, Fresh hears about it. */
    void put(File apk, boolean wished) throws IOException;

    /** In a minute Fresh is to be asked whether it's quiet now, also when the app has been put to sleep. */
    void quiet();

    // the folder Download/Legion, and a hidden one for what is only opened
    long free(boolean hidden);

    /** A new file, not to be seen by others yet. work: in the folder Workshop, which the gallery leaves out. Gives a name for the program. */
    String begin(String name, boolean hidden, boolean work) throws IOException;

    /** How much of it is there, -1 if it is gone. */
    long have(String ref);

    OutputStream append(String ref) throws IOException;

    InputStream open(String ref) throws IOException;

    /** Which version of the file this comes from is there now. "" if that can't be told. */
    String version(InputStream in);

    /** Now everybody can see it, with the date it had over there (milliseconds, or 0). Gives the name it got: nothing is overwritten. */
    String finish(String ref, String name, long time) throws IOException;

    void drop(String ref);

    /** What was begun once and isn't among these any more goes. */
    void sweep(java.util.Set<String> keep);

    /** Opens it, or shows the share sheet. Gives a sentence if that doesn't work, else "". */
    String show(String ref, String name, boolean share);
}
