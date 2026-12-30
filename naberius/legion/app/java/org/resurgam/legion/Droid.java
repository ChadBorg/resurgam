package org.resurgam.legion;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.ActivityOptions;
import android.app.ApplicationExitInfo;
import android.app.NotificationManager;
import android.app.role.RoleManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.BroadcastReceiver;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.database.ContentObserver;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.hardware.display.DisplayManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.speech.RecognizerIntent;
import android.util.Log;
import android.view.Display;
import android.view.Surface;
import android.view.WindowManager;
import android.webkit.WebResourceResponse;
import android.webkit.WebStorage;
import android.webkit.WebView;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.json.JSONArray;
import org.json.JSONObject;

/** What the shell needs of Android, and who is on which screen. */
final class Droid implements Phone, Files.Shelf, SensorEventListener, DisplayManager.DisplayListener {
    static final String FOCUS = "org.resurgam.legion.FOCUS";
    private static final int SPEAK = 1, PICK = 2, PERMIT = 3, SHOW = 4, EAR = 10;
    private static final long WAIT = 3000;              // so long an activity may take to come up on the other screen

    final App app;
    final Handler main = new Handler(Looper.getMainLooper());
    private final SharedPreferences kept;
    private final Store store;
    final Speaker speaker;
    final Shell shell;
    final Pad pad;

    // the screens, only on the main thread
    volatile boolean opened;                            // somebody has seen a screen of this app since it was started
    private Main front;
    private Cave cave;
    private Show show;
    private boolean opening, taken, asked, plain;       // taken: something else has the other screen now. asked: the owner wants both. plain: an activity doesn't come up there
    private int turn;
    private Sheet typing;
    private final Map<Integer, Later> waiting = new HashMap<>();
    private volatile boolean tilts, senses;
    private final Room room;
    private static final int ASK = 9;
    private boolean told, asking;                       // told: something was carried, so there is something to be told. asking: Android's question is up
    private int tries;
    private int running, percent = -1, reads;           // what the notification is about
    private String carried = "", read = "";
    private boolean sensing;
    private float[] level, last;

    Droid(App app) {
        this.app = app;
        kept = app.getSharedPreferences("legion", Context.MODE_PRIVATE);
        store = new Store(app);
        speaker = new Speaker(app.getSystemService(AudioManager.class), main, this);
        shell = new Shell(this, this, new Shrink());
        pad = new Pad(shell);
        shell.stage.moved = () -> main.post(this::place);
        room = new Room(app, main, new Room.Hears() {
            @Override public void sense(JSONObject what) {
                shell.on(() -> shell.sense(what));
            }

            @Override public void power() {
                shell.on(shell::power);
            }
        });
        app.getSystemService(DisplayManager.class).registerDisplayListener(this, main);
        final Thread.UncaughtExceptionHandler before = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {          // the rings round the sticks go back even then
            shell.fire.falls();
            if (before != null) before.uncaughtException(t, e);
        });
    }

    // ---------------------------------------------------------------- the rings round the sticks

    static String LAMPS = "/sys/class";
    /** The other app that colours the rings: it's only asked for, and shown to the owner in Android's settings. */
    private static final String OTHER = "com.moonbench.bifrost";
    private static final String[] MADE = {"joystick_led_light_picker_color", "joystick_light_enabled", "led_light_brightness_percent"};
    private boolean lit;                                // Legion is what the owner has before them, and the screen is on
    private final ContentObserver menu = new ContentObserver(main) {
        @Override public void onChange(boolean self) {
            shell.fire.owns();
        }
    };
    private final BroadcastReceiver light = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (!waits) return;                         // on, off and on again: two of them may be on their way
            waits = false;
            app.unregisterReceiver(this);
            shell.fire.light();
        }
    };
    boolean tops;                                       // Android has said which window is the top one. As long as it hasn't, the focus has to do
    private boolean waits;                              // for the screen to come on again

    @Override public File lamps() {
        return new File(LAMPS);
    }

    @Override public String made(String name) {
        try {
            if (!name.equals("other")) return Settings.System.getString(app.getContentResolver(), name);
            ApplicationInfo i = app.getPackageManager().getApplicationInfo(OTHER, 0);
            return i.enabled && (i.flags & ApplicationInfo.FLAG_STOPPED) == 0 ? "1" : "";
        } catch (PackageManager.NameNotFoundException | RuntimeException e) {
            return null;                                // the app isn't there, or this Android tells nobody
        }
    }

    /**
     * They're ours only while one of our windows has the buttons: another app may be on one of the two screens. Only on the main thread.
     * sure: it isn't only that they're on their way from one of ours to the other. For so long, some milliseconds with every touch of the other screen, nobody has them, and that is no reason to put it out.
     */
    private void lights(boolean sure) {
        boolean on = app.getSystemService(PowerManager.class).isInteractive(), yes = on && (has(front) || has(cave));
        if (lit && on && !yes && !sure && (front != null && front.started || cave != null && cave.started)) {
            main.postDelayed(() -> lights(true), 200);
            return;
        }
        if (yes != lit) {
            ContentResolver all = app.getContentResolver();
            if (yes) for (String name : MADE) all.registerContentObserver(Settings.System.getUriFor(name), false, menu);
            else all.unregisterContentObserver(menu);
        }
        if (yes == lit) return;
        lit = yes;
        if (!yes && !on && !waits) {
            app.registerReceiver(light, new IntentFilter(Intent.ACTION_SCREEN_ON), null, main);
            waits = true;
        }
        shell.fire.front(yes, !on);
    }

    // ---------------------------------------------------------------- the page's own files

    @Override public InputStream open(String path) throws IOException {
        return path.startsWith("content:") || path.startsWith("open/") ? store.open(path) : app.getAssets().open(path);
    }

    static WebResourceResponse response(Files.Answer a) {
        return new WebResourceResponse(a.type, a.type.startsWith("text/") || a.type.endsWith("/json") ? "utf-8" : null, a.status, a.reason, a.heads, a.body);
    }

    // ---------------------------------------------------------------- the two screens

    void front(Main m) {
        front = m;
        taken = false;
        asked = false;
    }

    void back(Main m) {
        if (front != m) return;
        front = null;
        asking = false;                                 // no answer comes to a window that's gone
        unshow();
        if (m.isFinishing() && cave != null) cave.finishAndRemoveTask();
    }

    /** The owner started the app once more: then both screens are wanted again. */
    void wanted() {
        taken = false;
        settle();
    }

    /** From the settings of the page. */
    @Override public void arrange() {
        main.post(() -> {
            taken = plain = false;
            asked = true;
            if (opening) unopen();
            settle();
        });
    }

    /** The other screen, if there is one. The one that has always been there comes first, then what was plugged in later. */
    private Display other() {
        Display own = front == null ? null : front.where(), best = null;
        if (own == null) return null;
        DisplayManager all = app.getSystemService(DisplayManager.class);
        if (own.getDisplayId() != Display.DEFAULT_DISPLAY) return all.getDisplay(Display.DEFAULT_DISPLAY);
        for (Display d : all.getDisplays()) {
            if (d.getDisplayId() == own.getDisplayId() || !d.isValid() || (d.getFlags() & Display.FLAG_PRIVATE) != 0) continue;
            boolean made = (d.getFlags() & Display.FLAG_PRESENTATION) != 0, was = best != null && (best.getFlags() & Display.FLAG_PRESENTATION) != 0;
            if (best == null || made && !was || made == was && d.getDisplayId() < best.getDisplayId()) best = d;
        }
        return best;
    }

    /** Opens or closes the second page, as it should be now. May be called at any time. */
    void settle() {
        sense();
        lights(false);
        String how = kept("second");
        Display there = other();
        boolean off = how.equals("off"), up = front != null && front.started;
        // started on the lower screen: what is on the upper one may be a game, so it's only taken when asked for
        boolean home = up && front.where() != null && front.where().getDisplayId() == Display.DEFAULT_DISPLAY;
        boolean want = up && !off && there != null && there.getState() != Display.STATE_OFF && !taken && (home || asked);
        boolean window = home && (how.equals("presentation") || plain && !how.equals("activity"));
        if (cave != null && (off || window && up)) cave.finishAndRemoveTask();
        if (show != null && (off || !window && up || there == null || show.getDisplay().getDisplayId() != there.getDisplayId())) unshow();
        if (window) {
            if (want && show == null) {
                try {
                    show = new Show(front, there, this);
                    show.seen(true);
                } catch (WindowManager.InvalidDisplayException | WindowManager.BadTokenException e) {
                    log("screens: " + e.getClass().getSimpleName());
                    if (show != null) show.sheet.end();
                    show = null;
                    taken = true;                       // no second screen then
                }
            } else if (show != null) show.seen(up);
        } else if (want && !opening && (cave == null || !cave.started)) launch(there);
        if (!up && show != null) show.seen(false);
    }

    private void unshow() {
        if (show != null) show.end();
        show = null;
    }

    private void launch(Display there) {
        opening = true;
        final int mine = ++turn;
        shell.on(() -> shell.coming(true));
        try {
            front.startActivity(new Intent(front, Cave.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION), ActivityOptions.makeBasic().setLaunchDisplayId(there.getDisplayId()).toBundle());
        } catch (RuntimeException e) {
            log("screens: " + e.getClass().getSimpleName());
            missed();
            return;
        }
        main.postDelayed(() -> {
            if (opening && mine == turn) missed();
        }, WAIT);
    }

    /** Nobody waits for an activity over there any more. */
    private void unopen() {
        opening = false;
        turn++;
        shell.on(() -> shell.coming(false));
    }

    /** None came up: from now on the other way. */
    private void missed() {
        unopen();
        if (kept("second").equals("activity")) taken = true;    // nothing else is wanted: then one screen, and no trying for ever
        else plain = true;
        if (cave != null && !cave.started) cave.finishAndRemoveTask();
        log("screens: no activity on the second one");
        settle();
    }

    void cave(Cave c) {
        cave = c;
    }

    void came(Cave c) {
        Display own = c.where(), first = front == null ? null : front.where();
        if (own != null && first != null && own.getDisplayId() == first.getDisplayId()) {       // Android put it over the first page
            c.finishAndRemoveTask();
            if (opening) missed();
            return;
        }
        opening = taken = false;
        shell.on(() -> shell.coming(false));
        sense();
    }

    void went(Cave c) {
        sense();
        lights(false);
        if (c.isFinishing()) return;
        main.postDelayed(() -> {                        // a game, or the owner, has that screen: it isn't taken back
            Display d = c.where();
            if (cave == c && !c.started && front != null && front.started && d != null && d.getState() == Display.STATE_ON) taken = true;
        }, 700);
    }

    void uncave(Cave c) {
        if (cave == c) cave = null;
    }

    @Override public void onDisplayAdded(int id) {
        settle();
    }

    @Override public void onDisplayRemoved(int id) {
        settle();
    }

    @Override public void onDisplayChanged(int id) {
        settle();
    }

    /** The one that can start other things: where the work is, if it is to be seen. */
    private Screen host() {
        Screen a = front != null && front.started ? front : null, b = cave != null && cave.started ? cave : null;
        return a == null ? b : b != null && shell.stage.main() == shell.stage.second ? b : a;
    }

    private void bring(Screen s) {
        Display d = s.where();
        try {
            Intent i = new Intent(s, s.getClass()).setAction(FOCUS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NO_ANIMATION);
            s.startActivity(i, d == null ? null : ActivityOptions.makeBasic().setLaunchDisplayId(d.getDisplayId()).toBundle());
        } catch (RuntimeException e) {
            log("focus: " + e.getClass().getSimpleName());
        }
    }

    /** The page on the other screen came up and took the focus with it: back to where the work is. */
    void refocus() {
        Screen h = host();
        if (h != null && h != cave) bring(h);
    }

    @Override public void focus(boolean first) {
        main.post(() -> {
            if (!first && show != null) {               // that window can't have a keyboard as it is
                return;
            }
            Screen s = first ? front : cave;
            if (s == null || !s.started) return;
            if (s.hasWindowFocus()) s.sheet.keyboard();
            if (!has(s)) {                              // the focus isn't enough: Android turns the keyboard down for a window that isn't on the screen with the buttons. It comes when it is
                typing = s.sheet;
                bring(s);
            }
        });
    }

    /** Not for the main thread: it's the one that knows. */
    @Override public boolean unfocus() {
        java.util.concurrent.FutureTask<Boolean> f = new java.util.concurrent.FutureTask<>(() -> cave != null && cave.started && cave.sheet.unkeyboard());
        main.post(f);
        try {
            return f.get(1, java.util.concurrent.TimeUnit.SECONDS);
        } catch (InterruptedException | java.util.concurrent.ExecutionException | java.util.concurrent.TimeoutException e) {
            return false;
        }
    }

    /** One of our windows comes up or gets the focus. */
    void looks() {
        shell.fire.looks();
    }

    /** Whether this window gets the buttons. The focus alone doesn't say so: on the Thor both windows have one, each on its screen. */
    private boolean has(Screen s) {
        return s != null && s.started && s.hasWindowFocus() && (s.top || !tops);
    }

    void focused(Sheet s) {
        looks();
        lights(false);
        if (typing == s) s.post(s::keyboard);
        typing = null;
    }

    /** One of our windows lost the buttons. If the other one hasn't got them, somebody else has, and nobody here would hear that a stick or a button is let go of. */
    void unfocused() {
        main.postDelayed(() -> {
            lights(true);
            if (has(front) || has(cave)) return;
            shell.on(() -> shell.buttons.none());
            shell.sight.loose();
        }, 200);
    }

    @Override public void leave() {
        main.post(() -> {
            unshow();
            if (cave != null) cave.finishAndRemoveTask();
            if (front != null) front.finish();
        });
    }

    // ---------------------------------------------------------------- another device's screen on this one

    volatile Eye eye;

    /** The picture lies behind the page with the work, wherever that is. */
    private void place() {
        Sheet a = front == null ? null : front.sheet, b = show != null ? show.sheet : cave != null ? cave.sheet : null, there = shell.stage.main() == shell.stage.second ? b : a;
        Eye e = eye;
        if (a != null && a != there) a.picture(null);
        if (b != null && b != there) b.picture(null);
        if (there != null) there.picture(e);
    }

    /** Asked for on any thread but the main one, which has to make it. */
    @Override public Lens lens() {
        final java.util.concurrent.FutureTask<Eye> made = new java.util.concurrent.FutureTask<>(() -> {
            Eye e = eye = new Eye(this, app);
            place();
            return e;
        });
        if (Looper.myLooper() == Looper.getMainLooper()) made.run();
        else main.post(made);
        try {
            return made.get();
        } catch (InterruptedException | java.util.concurrent.ExecutionException e) {
            throw new IllegalStateException(e);
        }
    }

    void unsee(Eye old) {
        main.post(() -> {
            if (eye == old) eye = null;
            place();
            if (old.view.getParent() instanceof Sheet) ((Sheet) old.view.getParent()).picture(null);
        });
    }

    /** The screen a picture would be on. */
    Display glass() {
        Main m = front;
        return m != null ? m.where() : app.getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY);
    }

    @Override public Apollo.Own own() throws java.security.GeneralSecurityException {
        try {
            if (!kept("paper").isEmpty()) return new Papers(Text.unhex(kept("paper")), Vault.unwrap(Text.unhex(kept("paperkey"))));
        } catch (Exception e) {
            log("papers: " + e.getClass().getSimpleName());     // new ones, and the digits once more
        }
        try {
            byte[][] made = Papers.make();
            String locked = Text.hex(Vault.wrap(made[1]));
            keep("paper", Text.hex(made[0]));
            keep("paperkey", locked);
            keep("apollo", "");
            return new Papers(made[0], made[1]);
        } catch (java.security.GeneralSecurityException e) {
            throw e;
        } catch (Exception e) {
            throw new java.security.GeneralSecurityException(e);
        }
    }

    // ---------------------------------------------------------------- this screen for another device

    private boolean rung, back;                         // the app was only opened to say yes. It has to come to the front again
    private Runnable answered;

    @Override public Scene scene() {
        return new Open.Showing(this);
    }

    /** Termux has rung (legion://sight): the owner comes only to say yes. */
    void rung() {
        rung = true;
    }

    /** What the owner has to allow, one after the other: the sign over other apps (once), the sound (asked once), and Android's own question (every time). */
    void consent(Open.Showing s) {
        if (s.over) return;
        Screen h = host();
        if (!Mark.may(app)) {
            if (h != null && !back) {
                back = true;
                say("Somebody wants to see this screen. For that Legion has to show its sign over other apps: turn that on here once.");
                settings(h, new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + app.getPackageName())));
            }
            main.postDelayed(() -> consent(s), 400);    // until it's allowed, or nobody waits any more
            return;
        }
        if (h == null) {
            if (back) app.startActivity(new Intent(app, Main.class).setAction(FOCUS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP));
            back = false;
            main.postDelayed(() -> consent(s), 400);
            return;
        }
        back = false;
        if (Engine.THERE && kept("ear").isEmpty() && app.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            keep("ear", "asked");
            answered = () -> consent(s);
            h.requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, EAR);
            return;
        }
        ask(SHOW, app.getSystemService(android.media.projection.MediaProjectionManager.class).createScreenCaptureIntent(), got -> {
            if (!got.optBoolean("ok")) s.who.ended("refused");
        }, Text.object("ok", false));
        showing = s;
    }

    private Open.Showing showing;

    private void consented(Intent data) {
        Open.Showing s = showing;
        showing = null;
        if (data == null || s == null || s.over) return;
        Open.asked = s;
        app.startForegroundService(new Intent(app, Open.class).putExtra("yes", data));
        if (rung && front != null) front.moveTaskToBack(true);      // back to what they were doing
        rung = false;
    }

    private static boolean settings(Screen h, Intent where) {
        try {
            h.startActivity(where);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    @Override public void allow(String what, Later then) {
        main.post(() -> {
            Screen h = host();
            boolean touch = what.equals("touch"), rings = what.equals("rings"), ok = h != null && (touch || rings || what.equals("sign")) && settings(h, touch ? new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS) : rings ? new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + OTHER)) : new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + app.getPackageName())));
            then.got(Text.object("ok", ok, "words", !ok ? "Android's settings don't open from here." : touch ? "Pick Legion there and turn it on. If Android says no: Settings, Apps, Legion, the three dots on top, Allow restricted settings. Then once more." : rings ? "Press Force stop or Uninstall there, then come back." : ""));
        });
    }

    // ---------------------------------------------------------------- how it is held

    @Override public void tilt(boolean on) {
        tilts = on;
        main.post(this::sense);
    }

    @Override public void sense(boolean on) {
        senses = on;
        main.post(this::sense);
    }

    private void sense() {
        room.set(senses && host() != null);
        boolean want = tilts && host() != null;
        if (want == sensing) return;
        sensing = want;
        SensorManager m = app.getSystemService(SensorManager.class);
        level = last = null;
        if (want) m.registerListener(this, sensor(m), 33000, main);
        else m.unregisterListener(this);
    }

    private static Sensor sensor(SensorManager m) {
        Sensor s = m.getDefaultSensor(Sensor.TYPE_GRAVITY);
        return s == null ? m.getDefaultSensor(Sensor.TYPE_ACCELEROMETER) : s;
    }

    /** Where up is, in the direction of the screen as it is turned now. */
    static float[] turned(float x, float y, int rotation) {
        switch (rotation) {
            case Surface.ROTATION_90: return new float[] {-y, x};
            case Surface.ROTATION_180: return new float[] {-x, -y};
            case Surface.ROTATION_270: return new float[] {y, -x};
            default: return new float[] {x, y};
        }
    }

    @Override public void onSensorChanged(SensorEvent e) {
        Screen h = host();
        Display d = h == null ? null : h.where();
        if (d == null) return;
        float[] now = turned(e.values[0], e.values[1], d.getRotation());
        if (level == null) level = now;
        // about 30 degrees are all of it. x: right side down, y: near side down
        float x = Math.max(-1, Math.min(1, (level[0] - now[0]) / 4.9f)), y = Math.max(-1, Math.min(1, (now[1] - level[1]) / 4.9f));
        if (last != null && Math.abs(last[0] - x) + Math.abs(last[1] - y) < .01f) return;
        last = new float[] {x, y};
        shell.on(() -> shell.tilt(Math.round(x * 1000) / 1000.0, Math.round(y * 1000) / 1000.0));
    }

    @Override public void onAccuracyChanged(Sensor s, int accuracy) { }

    // ---------------------------------------------------------------- facts and small things

    @Override public JSONObject facts() {
        String web = "", own = "";
        int number = 1;
        JSONObject about = new JSONObject();
        try (InputStream in = app.getAssets().open("new.json")) {       // build.sh has put it there
            byte[] b = new byte[65536];
            int n = 0;
            for (int k; (k = in.read(b, n, b.length - n)) > 0; ) n += k;
            about = Text.parse(new String(b, 0, n, java.nio.charset.StandardCharsets.UTF_8));
        } catch (IOException | org.json.JSONException e) {
            log("facts: no new.json");
        }
        RoleManager roles = app.getSystemService(RoleManager.class);
        try {
            android.content.pm.PackageInfo i = WebView.getCurrentWebViewPackage();
            web = i == null ? "" : i.versionName;
            i = app.getPackageManager().getPackageInfo(app.getPackageName(), 0);
            own = i.versionName;
            number = (int) i.getLongVersionCode();
        } catch (PackageManager.NameNotFoundException | RuntimeException e) {
            log("facts: " + e.getClass().getSimpleName());
        }
        return Text.object("app", own, "number", number, "date", about.optString("date"), "new", Text.list(about, "new"), "webview", web, "android", Integer.parseInt(Build.VERSION.RELEASE.replaceAll("\\D.*$", "")),
                "speak", new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).resolveActivity(app.getPackageManager()) != null,
                "notify", app.getSystemService(NotificationManager.class).areNotificationsEnabled(), "hold", roles.isRoleAvailable(RoleManager.ROLE_ASSISTANT), "held", roles.isRoleHeld(RoleManager.ROLE_ASSISTANT), "touch", Touch.on(), "sign", Mark.may(app), "tilt", sensor(app.getSystemService(SensorManager.class)) != null);
    }

    @Override public String kept(String name) {
        return kept.getString(name, "");
    }

    @Override public void keep(String name, String value) {
        kept.edit().putString(name, value).apply();
    }

    @Override public boolean keeps(String name, String value) {
        return kept.edit().putString(name, value).commit();
    }

    @Override public Key lock(byte[] key) throws Exception {
        return Vault.lock(key);
    }

    @Override public Key key() {
        return Vault.key();
    }

    @Override public void forget() {
        Vault.forget();
        SharedPreferences.Editor e = kept.edit().clear();
        for (String s : new String[] {"second", "swapab", "swapped", "feel", "sound", "cave", "drives", "notify", "version", "shown", "sparing", "ear", "lit", "fire", "firecard", "firebright", "firehue", "firewild", "firequick", "fireto", "has"}) if (!kept(s).isEmpty()) e.putString(s, kept(s));
        e.apply();
        store.empty();
        main.post(() -> WebStorage.getInstance().deleteAllData());
    }

    @Override public int battery() {
        int n = app.getSystemService(BatteryManager.class).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        return n >= 0 && n <= 100 ? n : -1;
    }

    @Override public String charging() {
        String known = room.charging();
        if (known != null) return known;
        Intent i = app.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));      // the first question goes out before the room has heard anything
        return i == null ? "" : Room.charging(i);
    }

    @Override public void power(boolean on) {
        main.post(() -> room.line(on));
    }

    String dump() {
        return shell.dump() + ", " + room.dump();
    }

    @Override public void vibrate(int ms) {
        Vibrator v = app.getSystemService(Vibrator.class);
        if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
    }

    @Override public void feel(String what) {
        Vibrator v = app.getSystemService(Vibrator.class);
        if (v != null && v.hasVibrator()) v.vibrate(Feel.like(what, v));
    }

    @Override public void hear(Sounds sounds) {
        speaker.start(sounds);
    }

    @Override public void tell(String about, String title, String words) {
        News.tell(app, about, title, words);
    }

    @Override public void untell() {
        News.untell(app);
    }

    @Override public void log(String words) {
        Log.i("Legion", words);
    }

    @Override public JSONArray broke() {
        JSONArray out = Slips.noted(App.broke(app));
        if (Build.VERSION.SDK_INT < 30) return out;
        String was = kept("ended");                     // the ones that are known. Not the time of the last one: the clock may have been wrong, then or now
        StringBuilder known = new StringBuilder(" ");
        try {
            for (ApplicationExitInfo e : app.getSystemService(ActivityManager.class).getHistoricalProcessExitReasons(null, 0, 16)) {
                if (!app.getPackageName().equals(e.getProcessName())) continue;
                String id = e.getTimestamp() + "/" + e.getPid() + " ";
                known.append(id);
                if (was.isEmpty() || was.contains(" " + id)) continue;      // from before there was this list, or known
                int r = e.getReason();                  // for want of memory only when it was in use: what lies in the background Android always ends sometime
                String why = r == ApplicationExitInfo.REASON_CRASH_NATIVE ? "crash" : r == ApplicationExitInfo.REASON_ANR ? "frozen"
                        : r == ApplicationExitInfo.REASON_LOW_MEMORY && e.getImportance() <= ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND_SERVICE ? "memory" : "";
                if (!why.isEmpty()) out.put(Text.object("why", why, "at", e.getTimestamp()));
            }
        } catch (RuntimeException e) {
            log("what ended: " + e.getClass().getSimpleName());
            return out;
        }
        if (!known.toString().equals(was)) keep("ended", known.toString());
        return out;
    }

    // ---------------------------------------------------------------- Android's own windows

    private void ask(int what, Intent i, Later then, JSONObject no) {
        main.post(() -> {
            Screen h = host();
            Later before = waiting.remove(what);
            if (before != null) before.got(Text.object("ok", false, "words", ""));
            if (h == null) {
                then.got(no);
                return;
            }
            waiting.put(what, then);
            try {
                h.startActivityForResult(i, what);
            } catch (ActivityNotFoundException | SecurityException e) {
                waiting.remove(what);
                then.got(no);
            }
        });
    }

    @Override public void speak(Later then) {
        ask(SPEAK, new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM), then,
                Text.object("ok", false, "text", "", "words", "This device has no speech input."));
    }

    @Override public void pick(Later then) {
        ask(PICK, new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true), then,
                Text.object("ok", false, "files", new JSONArray(), "words", "Android's file picker doesn't open here."));
    }

    // ---------------------------------------------------------------- a new version of this app

    @Override public File fresh() {
        File f = new File(app.getFilesDir(), "fresh");
        f.mkdirs();
        return f;
    }

    @Override public String fits(File apk, int number) {
        return Put.fits(app, apk, number);
    }

    @Override public boolean may() {
        return app.getPackageManager().canRequestPackageInstalls();
    }

    @Override public void permit(Later then) {
        ask(PERMIT, new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.getPackageName())), then, new JSONObject());
    }

    @Override public boolean returns() {
        return Mark.may(app);
    }

    /** It has opened by itself after an update. Said by what Put starts, and believed only while Put waits for it. */
    void returned() {
        if (kept(Put.RETURNED).equals(Put.TRIES)) keep(Put.RETURNED, Put.DID);
    }

    @Override public void put(File apk, boolean wished) throws IOException {
        // It comes back to where it is now, or was when the screen went off: there it would be missed. Never over what the owner has gone on to: that may be a game, also on only one of the screens.
        // Not opened yet, and it's wished: Android has ended the app over the switch the owner turned for this, and it's only just coming up again
        String back = !wished ? "" : opened ? Put.SAY : Put.ON + Display.DEFAULT_DISPLAY;
        for (Screen s : new Screen[] {cave, front}) if (s != null && (s.started || s.dark)) back = Put.ON + (s.where() == null ? Display.DEFAULT_DISPLAY : s.where().getDisplayId());
        kept.edit().putString(Put.BACK, back).commit();
        Put.in(app, apk);
    }

    @Override public void quiet() {
        Quiet.ask(app);
    }

    /** Android wants to hear it from the owner after all. */
    void confirm(Intent question) {
        main.post(() -> {
            Screen h = host();
            if (h == null || question == null) {
                News.tell(app, "renewed", "Legion has a new version", "Open Legion and pick Settings, then Version.");
                return;
            }
            try {
                h.startActivity(question);
            } catch (ActivityNotFoundException | SecurityException e) {
                log("fresh: " + e.getClass().getSimpleName());
            }
        });
    }

    /** data: nothing if it was closed. */
    void result(int request, Intent data) {
        Later then = waiting.remove(request);
        if (then == null) return;
        if (request == PERMIT) {
            then.got(new JSONObject());
            return;
        }
        if (request == SHOW) {
            then.got(Text.object("ok", data != null));
            consented(data);
            return;
        }
        if (request == SPEAK) {
            List<String> said = data == null ? null : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            String text = said == null || said.isEmpty() || said.get(0) == null ? "" : said.get(0);
            then.got(Text.object("ok", !text.isEmpty(), "text", text.substring(0, Math.min(4000, text.length())), "words", ""));
            return;
        }
        final List<Uri> all = new ArrayList<>();
        if (data != null && data.getClipData() != null) for (int i = 0; i < data.getClipData().getItemCount(); i++) all.add(data.getClipData().getItemAt(i).getUri());
        else if (data != null && data.getData() != null) all.add(data.getData());
        shell.hands.execute(() -> {
            JSONArray files = facts(all);
            then.got(Text.object("files", files, "words", ""));
        });
    }

    /** Where the owner says who comes when Home is held. An app can't put itself there. */
    @Override public void assistant(Later then) {
        main.post(() -> {
            Screen h = host();
            for (String where : new String[] {Settings.ACTION_VOICE_INPUT_SETTINGS, Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS, Settings.ACTION_SETTINGS}) {
                try {
                    if (h == null) break;
                    h.startActivity(new Intent(where));
                    then.got(Text.object("ok", true, "words", ""));
                    return;
                } catch (ActivityNotFoundException | SecurityException e) {
                    // the next one is a step further away
                }
            }
            then.got(Text.object("ok", false, "words", "Android's settings don't open from here. Look there under Apps, Default apps, Digital assistant app."));
        });
    }

    // ---------------------------------------------------------------- files

    /** The picture he looked at (Held). to: "box:", "go:", or nothing: then the page asks. It ends here in any case. */
    void held(Bitmap picture, String name, String to) {
        carry(1, "Sending a picture", -1);                  // now, while something of ours is to be seen: later Android wouldn't allow it
        shell.hands.execute(() -> {
            String ref = "";
            try {
                ref = store.begin(name, true, false);
                try (OutputStream out = store.append(ref)) {
                    if (!picture.compress(Bitmap.CompressFormat.PNG, 100, out)) throw new IOException("picture");
                }
                JSONArray files = new JSONArray().put(Text.object("name", name, "size", store.have(ref), "ref", ref));
                if (to.isEmpty()) shell.on(() -> shell.shared(files));
                else shell.send(files, to);
            } catch (IOException e) {
                log("held: " + e.getClass().getSimpleName());
                if (!ref.isEmpty()) store.drop(ref);
                main.post(() -> say("There is no room here for the picture, so nothing was sent."));
            } finally {
                picture.recycle();
                if (!shell.carrier.busy()) shell.idle();
            }
        });
    }

    private synchronized void notice() {
        if (running > 0 || reads == 0) Carry.show(app, running, carried, percent);
        else Carry.show(app, reads, "Another app reads " + read, -1);           // the device may sleep meanwhile
    }

    boolean busy() {
        return shell.busy() || lent();
    }

    @Override public synchronized boolean lent() {
        return reads > 0;
    }

    /** Files of other devices that other apps have open (Drives). Android mustn't put this one to sleep under them. */
    void reading(int by, String name) {
        synchronized (this) {
            reads += by;
            if (by > 0) read = name;
            notice();
        }
        if (!lent()) shell.fresh.idle();
    }

    @Override public void drives() {
        Drives.changed(app);
    }

    @Override public void carry(int running, String words, int percent) {
        synchronized (this) {
            this.running = running;
            carried = words;
            this.percent = percent;
            notice();
        }
        if (running > 0) main.post(() -> {
            told = true;
            question();
        });
    }

    /** Whether Legion may show notifications. Asked once something was carried, however short that was, and as soon as there is a page to ask on. It counts as asked when somebody has answered, not before. */
    void question() {
        if (!told || asking || tries > 2 || Build.VERSION.SDK_INT < 33 || kept("notify").equals("answered") || app.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        Activity h = host();
        if (h == null) return;
        // the first version wrote down "asked" before anybody had seen the question. Android knows whether somebody said no
        if (!kept("notify").isEmpty() && h.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) {
            keep("notify", "answered");
            return;
        }
        asking = true;
        tries++;                                        // Android may take the question away again by itself: not for ever
        h.requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, ASK);
    }

    /** What came of it. Nothing at all in it: the question was taken away before anybody could answer. */
    void answered(int request, int[] results) {
        if (request == EAR) {                           // yes or no: the screen is shown, with or without what is heard
            Runnable r = answered;
            answered = null;
            if (r != null) r.run();
            return;
        }
        if (request != ASK) return;
        asking = false;
        if (results.length > 0) keep("notify", "answered");
    }

    @Override public void hold(List<String> refs) {
        ClipData all = null;
        for (String r : refs) {
            if (!r.startsWith("content:")) continue;
            if (all == null) all = ClipData.newRawUri("", Uri.parse(r));
            else all.addItem(new ClipData.Item(Uri.parse(r)));
        }
        if (all != null) Carry.hold(app, all);
    }

    /** "Share" in another app. Only addresses of contents are taken from it, and words as a text file; what happens with them, the owner says on the page. */
    void shared(Intent from) {
        final List<Uri> all = new ArrayList<>();
        String title = "", words = "";
        try {
            if (Intent.ACTION_SEND_MULTIPLE.equals(from.getAction())) {
                List<?> some = from.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
                if (some != null) for (Object o : some) if (o instanceof Uri) all.add((Uri) o);
            } else if (Intent.ACTION_SEND.equals(from.getAction())) {
                Object one = from.getParcelableExtra(Intent.EXTRA_STREAM);
                if (one instanceof Uri) all.add((Uri) one);
                CharSequence w = from.getCharSequenceExtra(Intent.EXTRA_TEXT), t = from.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
                if (all.isEmpty() && w != null) words = w.toString();
                if (t != null) title = t.toString();
            } else return;
        } catch (RuntimeException e) {                  // whatever somebody packed in there
            log("share: " + e.getClass().getSimpleName());
        }
        final String text = words.substring(0, Math.min(words.length(), 1 << 20)), name = Text.clean(Text.line(title.isEmpty() ? "Text" : title)) + ".txt";
        shell.hands.execute(() -> {
            JSONArray files = facts(all);
            if (files.length() == 0 && !text.isEmpty()) try {
                String ref = store.begin(name, true, false);
                try (OutputStream out = store.append(ref)) {
                    out.write(Text.bytes(text));
                }
                files.put(Text.object("name", name, "size", store.have(ref), "ref", ref));
            } catch (IOException e) {
                log("share: " + e.getClass().getSimpleName());
            }
            int lost = Math.min(1000, all.size()) - files.length();
            if (files.length() > 0) shell.on(() -> shell.shared(files));
            if (files.length() == 0 || lost > 0) shell.on(() -> {
                String why = files.length() == 0 ? "Legion can't read what was shared." : "Legion can't read " + lost + " of the " + all.size() + " files, so " + (lost == 1 ? "it's" : "they're") + " left out.";
                if (!shell.words(why, true)) main.post(() -> say(why));
            });
        });
    }

    /** For what the page can't say itself. */
    void say(String words) {
        android.widget.Toast.makeText(app, words, android.widget.Toast.LENGTH_LONG).show();
    }

    /** Names and sizes. A stream that doesn't know how long it is gets written down first. */
    private JSONArray facts(List<Uri> all) {
        JSONArray files = new JSONArray();
        for (Uri u : all) {
            if (files.length() >= 1000 || u == null || !ContentResolver.SCHEME_CONTENT.equals(u.getScheme()) || String.valueOf(u.getAuthority()).endsWith(Give.NAME)) continue;
            String name = "", ref = u.toString(), copy = "";
            long size = -1;
            try (Cursor c = app.getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) {
                if (c != null && c.moveToFirst()) {
                    int n = c.getColumnIndex(OpenableColumns.DISPLAY_NAME), s = c.getColumnIndex(OpenableColumns.SIZE);
                    name = n < 0 || c.isNull(n) ? "" : c.getString(n);
                    size = s < 0 || c.isNull(s) ? -1 : c.getLong(s);
                }
            } catch (RuntimeException e) {
                log("facts: " + e.getClass().getSimpleName());
            }
            long real = store.have(ref);                // what stands in a list may be old
            if (real >= 0) size = real;
            name = Text.clean(name.isEmpty() ? "file" : name);
            if (size < 0) try {
                ref = copy = store.begin(name, true, false);
                try (InputStream in = store.open(u.toString()); OutputStream out = store.append(ref)) {
                    byte[] b = new byte[1 << 16];
                    size = 0;
                    for (int n; (n = in.read(b)) > 0; size += n) {
                        if (size > 2L << 30 || (size & 0xffffff) < n && store.free(true) < 500 << 20) throw new IOException("size");
                        out.write(b, 0, n);
                    }
                }
            } catch (IOException | RuntimeException e) {
                store.drop(copy);                       // never the owner's own file
                continue;
            }
            files.put(Text.object("name", name, "size", size, "ref", ref));
        }
        return files;
    }

    @Override public long free(boolean hidden) {
        return store.free(hidden);
    }

    @Override public String begin(String name, boolean hidden, boolean work) throws IOException {
        return store.begin(name, hidden, work);
    }

    @Override public long have(String ref) {
        return store.have(ref);
    }

    @Override public OutputStream append(String ref) throws IOException {
        return store.append(ref);
    }

    @Override public String version(InputStream in) {
        return Store.version(in);
    }

    @Override public String finish(String ref, String name, long time) throws IOException {
        return store.finish(ref, name, time);
    }

    @Override public void drop(String ref) {
        store.drop(ref);
    }

    @Override public void sweep(Set<String> keep) {
        store.sweep(keep);
    }

    @Override public String show(String ref, String name, boolean share) {
        Uri u = store.address(ref);
        String type = Give.type(name);
        Intent i = share ? new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u) : new Intent(Intent.ACTION_VIEW).setDataAndType(u, type);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri("", u));       // the right to read goes with this one address
        Screen h = host();
        if (h == null) return "Open the app first.";
        try {
            h.startActivity(share ? Intent.createChooser(i, null) : i);
            return "";
        } catch (ActivityNotFoundException | SecurityException e) {
            return "Nothing on this device opens this kind of file. Copy it instead.";
        }
    }
}
