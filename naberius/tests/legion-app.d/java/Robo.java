package org.resurgam.legion;

import static org.robolectric.Shadows.shadowOf;

import android.app.ActivityOptions;
import android.app.Notification;
import android.content.Context;
import android.content.Intent;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Looper;
import android.view.Display;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.WebMessage;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.security.Key;
import java.security.KeyStoreSpi;
import java.security.Provider;
import java.security.Security;
import java.security.cert.Certificate;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BooleanSupplier;

import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.fakes.RoboWebMessagePort;
import org.robolectric.shadows.ShadowActivity;
import org.robolectric.shadows.ShadowDialog;
import org.robolectric.shadows.ShadowDisplayManager;

/** The real activities on Robolectric's pretend Android 13, two screens like the Thor's. The page isn't there: what the page would say, the test says. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 33, qualifiers = "w833dp-h468dp-land-369dpi")
public class Robo {
    /** Android's Keystore doesn't exist here: one that keeps keys in memory and doesn't give them out. */
    public static final class Keys extends KeyStoreSpi {
        static final Map<String, Key> ALL = new HashMap<>();

        @Override public Key engineGetKey(String alias, char[] word) {
            return ALL.get(alias);
        }

        @Override public void engineSetEntry(String alias, java.security.KeyStore.Entry e, java.security.KeyStore.ProtectionParameter p) {
            if (!(p instanceof android.security.keystore.KeyProtection) || ((android.security.keystore.KeyProtection) p).getPurposes() != android.security.keystore.KeyProperties.PURPOSE_SIGN) throw new IllegalArgumentException();
            ALL.put(alias, ((java.security.KeyStore.SecretKeyEntry) e).getSecretKey());
        }

        @Override public void engineDeleteEntry(String alias) {
            ALL.remove(alias);
        }

        @Override public Certificate[] engineGetCertificateChain(String alias) {
            return null;
        }

        @Override public Certificate engineGetCertificate(String alias) {
            return null;
        }

        @Override public Date engineGetCreationDate(String alias) {
            return null;
        }

        @Override public void engineSetKeyEntry(String alias, Key key, char[] word, Certificate[] chain) { }

        @Override public void engineSetKeyEntry(String alias, byte[] key, Certificate[] chain) { }

        @Override public void engineSetCertificateEntry(String alias, Certificate c) { }

        @Override public Enumeration<String> engineAliases() {
            return Collections.enumeration(ALL.keySet());
        }

        @Override public boolean engineContainsAlias(String alias) {
            return ALL.containsKey(alias);
        }

        @Override public int engineSize() {
            return ALL.size();
        }

        @Override public boolean engineIsKeyEntry(String alias) {
            return ALL.containsKey(alias);
        }

        @Override public boolean engineIsCertificateEntry(String alias) {
            return false;
        }

        @Override public String engineGetCertificateAlias(Certificate c) {
            return null;
        }

        @Override public void engineStore(java.io.OutputStream out, char[] word) { }

        @Override public void engineLoad(InputStream in, char[] word) { }
    }

    /** A key that is made in there. */
    public static final class Makes extends javax.crypto.KeyGeneratorSpi {
        private String alias;

        @Override protected void engineInit(java.security.spec.AlgorithmParameterSpec spec, java.security.SecureRandom chance) {
            android.security.keystore.KeyGenParameterSpec s = (android.security.keystore.KeyGenParameterSpec) spec;
            if (s.getKeySize() != 256 || !String.join(" ", s.getBlockModes()).equals("GCM")) throw new IllegalArgumentException();
            alias = s.getKeystoreAlias();
        }

        @Override protected void engineInit(java.security.SecureRandom chance) { }

        @Override protected void engineInit(int size, java.security.SecureRandom chance) { }

        @Override protected javax.crypto.SecretKey engineGenerateKey() {
            byte[] b = new byte[32];
            new java.security.SecureRandom().nextBytes(b);
            javax.crypto.SecretKey k = new javax.crypto.spec.SecretKeySpec(b, "AES");
            Keys.ALL.put(alias, k);
            return k;
        }
    }

    static void want(String what, Object got, Object right) {
        boolean ok = String.valueOf(got).equals(String.valueOf(right));
        System.out.println((ok ? "ok    " : "WRONG ") + what);
        if (!ok) throw new AssertionError(what + "\n        got " + got + "\n        not " + right);
    }

    static void want(String what, boolean ok) {
        want(what, ok, true);
    }

    private App app;
    private Droid droid;
    private int low;

    @Before public void before() {
        Keys.ALL.clear();
        if (Security.getProvider("Pretend") == null) Security.addProvider(new Provider("Pretend", "1", "") {
            {
                put("KeyStore.AndroidKeyStore", Keys.class.getName());
            }
        });
        if (Security.getProvider("AndroidKeyStore") == null) Security.addProvider(new Provider("AndroidKeyStore", "1", "") {
            {
                put("KeyGenerator.AES", Makes.class.getName());
            }
        });
        app = (App) RuntimeEnvironment.getApplication();
        droid = app.droid();
        low = ShadowDisplayManager.addDisplay("w538dp-h468dp-land-369dpi", "Screen-2");
        shadowOf(display(low)).setFlags(Display.FLAG_PRESENTATION);
        idle(0);
    }

    @After public void after() {
        idle(0);
    }

    private Display display(int id) {
        return app.getSystemService(DisplayManager.class).getDisplay(id);
    }

    private void idle(long ms) {
        // the shell has a thread of its own: let both come to rest
        for (int i = 0; i < 4; i++) {
            shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(i == 0 ? ms : 0));
            java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
            droid.shell.on(done::countDown);
            try {
                done.await(5, java.util.concurrent.TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                throw new IllegalStateException(e);
            }
        }
        shadowOf(Looper.getMainLooper()).idle();
    }

    private boolean until(BooleanSupplier what, double seconds) throws InterruptedException {
        for (long end = System.nanoTime() + (long) (seconds * 1e9); System.nanoTime() < end; Thread.sleep(10)) {
            idle(0);
            if (what.getAsBoolean()) return true;
        }
        return what.getAsBoolean();
    }

    // ---------------------------------------------------------------- a page

    private static WebView web(Sheet s) {
        return (WebView) s.getChildAt(0);
    }

    private static WebResourceRequest request(String url, Map<String, String> heads) {
        return new WebResourceRequest() {
            @Override public Uri getUrl() {
                return Uri.parse(url);
            }

            @Override public boolean isForMainFrame() {
                return false;
            }

            @Override public boolean isRedirect() {
                return false;
            }

            @Override public boolean hasGesture() {
                return false;
            }

            @Override public String getMethod() {
                return "GET";
            }

            @Override public Map<String, String> getRequestHeaders() {
                return heads;
            }
        };
    }

    private static WebResourceResponse get(Sheet s, String url) {
        return shadowOf(web(s)).getWebViewClient().shouldInterceptRequest(web(s), request(url, Collections.emptyMap()));
    }

    /** The page's end of the line, after the page has said it is there. */
    private RoboWebMessagePort page(Sheet s) {
        int before = shadowOf(web(s)).getCreatedPorts().size();
        want("the page says it's there", get(s, "https://legion.local/hello").getStatusCode() < 300);
        idle(0);
        List<RoboWebMessagePort[]> all = shadowOf(web(s)).getCreatedPorts();
        want("and gets its line", all.size(), before + 1);
        RoboWebMessagePort p = all.get(all.size() - 1)[1];
        p.setWebMessageCallback(new android.webkit.WebMessagePort.WebMessageCallback() { });
        return p;
    }

    private int number;

    private List<JSONObject> heard(RoboWebMessagePort p) {
        List<JSONObject> out = new ArrayList<>();
        List<String> all = p.getReceivedMessages();
        for (String m : all.subList(old.getOrDefault(p, 0), all.size())) out.add(Check.json(m));
        return out;
    }

    private final Map<RoboWebMessagePort, Integer> old = new HashMap<>();

    /** What it has heard so far doesn't count any more. */
    private void clear(RoboWebMessagePort p) {
        old.put(p, p.getReceivedMessages().size());
    }

    private JSONObject ask(RoboWebMessagePort p, String what, Object... with) throws InterruptedException {
        int n = ++number;
        p.postMessage(new WebMessage(Text.object("do", what, "n", n, "with", Text.object(with)).toString()));
        JSONObject[] got = new JSONObject[1];
        until(() -> {
            for (JSONObject m : heard(p)) if (m.optInt("n") == n) got[0] = m.optJSONObject("got");
            return got[0] != null;
        }, 20);
        return got[0];
    }

    private String role(RoboWebMessagePort p) throws InterruptedException {
        return ask(p, "hello").optJSONObject("screens").optString("role");
    }

    /** What Android does when Droid asks for the second activity. */
    private ActivityController<Cave> cave(ShadowActivity by) {
        ShadowActivity.IntentForResult i = by.getNextStartedActivityForResult();
        want("the second activity is asked for", i == null ? "" : i.intent.getComponent().getShortClassName(), ".Cave");
        want("on the other screen", ActivityOptions.fromBundle(i.options).getLaunchDisplayId(), low);
        return Robolectric.buildActivity(Cave.class, i.intent, i.options);
    }

    private static <T extends android.app.Activity> ActivityController<T> up(ActivityController<T> c) {
        return c.create().start().postCreate(null).resume().visible().topActivityResumed(true).windowFocusChanged(true);
    }

    // ---------------------------------------------------------------- the tests

    @Test public void bothScreens() throws Exception {
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        Sheet top = main.get().sheet;
        WebSettings s = web(top).getSettings();
        want("the page is the app's own", shadowOf(web(top)).getLastLoadedUrl(), "https://legion.local/");
        want("no files, no contents, no network for it", s.getAllowFileAccess() + " " + s.getAllowContentAccess() + " " + s.getBlockNetworkLoads() + " " + s.getAllowFileAccessFromFileURLs() + " " + s.getAllowUniversalAccessFromFileURLs(), "false false true false false");
        want("no bridge that every page could use", shadowOf(web(top)).getJavascriptInterface("Shell") == null);
        for (String url : new String[] {"https://legion.local/index.html", "https://example.com/", "file:///data/data/org.resurgam.legion/shared_prefs/legion.xml", "content://media/external", "http://100.64.0.1:47632/hello"}) {
            WebResourceResponse r = get(top, url);
            want("always an answer, never the network: " + url, r != null && (url.contains("index") ? r.getStatusCode() == 200 : r.getStatusCode() >= 400));
        }
        want("a link leads nowhere", shadowOf(web(top)).getWebViewClient().shouldOverrideUrlLoading(web(top), request("https://example.com/", Collections.emptyMap())));

        RoboWebMessagePort up = page(top);
        ActivityController<Cave> cave = up(cave(shadowOf(main.get())));
        idle(0);
        ShadowActivity.IntentForResult back = shadowOf(main.get()).getNextStartedActivityForResult();
        want("the buttons go back to the page on top", back != null && Droid.FOCUS.equals(back.intent.getAction()) && back.intent.getComponent().getShortClassName().equals(".Main"));
        want("which isn't a new wish for the second screen", quiet(() -> main.newIntent(back.intent), main));
        RoboWebMessagePort down = page(cave.get().sheet);
        want("the roles", role(up) + " " + role(down), "main cave");
        want("each knows the size of the other", ask(up, "hello").optJSONObject("screens").optJSONObject("other") != null);
        clear(up);
        ask(up, "clock");
        up.postMessage(new WebMessage("{\"do\":\"tell\",\"with\":{\"what\":{\"fly\":1},\"when\":5}}"));
        want("a word to the other page", until(() -> heard(down).stream().anyMatch(m -> m.optString("on").equals("tell")), 3));

        // buttons, whichever window has them
        for (ActivityController<? extends Screen> c : java.util.Arrays.asList(main, cave)) {
            clear(up);
            clear(down);
            c.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_X));
            c.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_X));
            idle(0);
            want("X, pressed on " + c.get().getClass().getSimpleName(), heard(up).toString() + heard(down), "[{\"on\":\"button\",\"with\":{\"name\":\"x\",\"down\":true,\"again\":false}}, {\"on\":\"button\",\"with\":{\"name\":\"x\",\"down\":false,\"again\":false}}][]");
        }
        want("volume stays Android's", !droid.pad.key(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_VOLUME_UP), top));
        want("home, too", !droid.pad.key(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_HOME), top));

        // a game takes the lower one
        cave.pause().stop();
        idle(1000);
        want("the lower one is taken: alone", role(up), "only");
        want("and it isn't taken back", quiet(() -> {
            main.get().onConfigurationChanged(main.get().getResources().getConfiguration());
            droid.settle();
        }, main));
        while (shadowOf(main.get()).getNextStartedActivity() != null);
        main.newIntent(new Intent(Intent.ACTION_MAIN));
        idle(0);
        want("only when the app is opened once more", shadowOf(main.get()).getNextStartedActivity() != null);
        cave.start().resume();
        idle(0);
        want("both again", role(up) + " " + role(down), "main cave");

        // a game takes the upper one
        main.pause().stop();
        idle(0);
        want("the upper one is taken: the lower one does everything", role(down), "only");
        want("somebody still looks", droid.shell.seen());
        cave.pause().stop();
        idle(0);
        want("nobody looks", !droid.shell.seen());
        while (shadowOf(main.get()).getNextStartedActivity() != null);
        main.restart().start().resume();
        idle(0);
        want("the upper one comes back alone, then asks for the other", shadowOf(main.get()).getNextStartedActivity() != null);

        // leaving takes both
        down.postMessage(new WebMessage("{\"do\":\"leave\"}"));
        idle(0);
        want("leaving closes both", main.get().isFinishing() && cave.get().isFinishing());
        main.pause().stop().destroy();
        cave.destroy();
        idle(0);
    }

    /** Whether nothing is started by it. */
    private boolean quiet(Runnable what, ActivityController<Main> main) {
        while (shadowOf(main.get()).getNextStartedActivity() != null);
        what.run();
        idle(0);
        return shadowOf(main.get()).getNextStartedActivity() == null;
    }

    @Test public void theOtherWay() throws Exception {
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        want("asked for an activity", shadowOf(main.get()).getNextStartedActivity() != null);
        RoboWebMessagePort up = page(main.get().sheet);
        want("until it's there or not, the page on top stays what it will be", role(up), "main");
        idle(3100);
        want("it doesn't come: a window instead", ShadowDialog.getLatestDialog() instanceof Show);
        Show show = (Show) ShadowDialog.getLatestDialog();
        want("on the other screen", show.getDisplay().getDisplayId() + " " + show.isShowing(), low + " true");
        want("that leaves the buttons on top", (show.getWindow().getAttributes().flags & android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE) != 0);
        RoboWebMessagePort down = page(show.sheet);
        want("the roles", role(up) + " " + role(down), "main cave");

        main.pause().stop();
        idle(0);
        want("the app isn't seen: the window goes, too", !droid.shell.seen() && show.getWindow().getDecorView().getVisibility() == android.view.View.GONE);
        main.restart().start().resume();
        idle(0);
        want("and comes back, the same page", show == ShadowDialog.getLatestDialog() && role(up).equals("main") && show.getWindow().getDecorView().getVisibility() == android.view.View.VISIBLE);

        ask(up, "set", "second", "off");
        idle(0);
        want("switched off", role(up) + " " + show.isShowing(), "only false");
        ask(up, "set", "second", "presentation");
        idle(0);
        want("switched on, as a window at once", role(up) + " " + (ShadowDialog.getLatestDialog() != show && ShadowDialog.getLatestDialog().isShowing()), "main true");
        shadowOf(main.get()).getNextStartedActivity();
        ask(up, "set", "second", "activity");
        idle(0);
        want("as an activity", !ShadowDialog.getLatestDialog().isShowing() && shadowOf(main.get()).getNextStartedActivity() != null);
        idle(3100);
        want("none comes: one screen, and no second try", role(up) + " " + (shadowOf(main.get()).getNextStartedActivity() == null), "only true");
        idle(10000);
        want("not later either", shadowOf(main.get()).getNextStartedActivity() == null);
        ask(up, "set", "second", "presentation");
        idle(0);
        ShadowDisplayManager.removeDisplay(low);
        idle(0);
        want("the screen is gone", role(up) + " " + ShadowDialog.getLatestDialog().isShowing(), "only false");
        main.pause().stop().destroy();
        idle(0);
    }

    @Test public void startedBelow() throws Exception {
        Bundle there = ActivityOptions.makeBasic().setLaunchDisplayId(low).toBundle();
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class, new Intent(Intent.ACTION_MAIN), there));
        idle(0);
        want("started on the lower screen", main.get().where().getDisplayId(), low);
        want("the upper one is left alone", shadowOf(main.get()).getNextStartedActivity() == null);
        main.get().sheet.layout(0, 0, 1240, 1080);
        idle(0);
        RoboWebMessagePort p = page(main.get().sheet);
        want("alone, and it knows where", role(p) + " " + ask(p, "hello").optJSONObject("screens").optString("place"), "only bottom");
        ask(p, "set", "second", "auto");
        idle(0);
        ShadowActivity.IntentForResult i = shadowOf(main.get()).getNextStartedActivityForResult();
        want("until the owner wants both", i != null && ActivityOptions.fromBundle(i.options).getLaunchDisplayId() == Display.DEFAULT_DISPLAY);
        ActivityController<Cave> cave = up(Robolectric.buildActivity(Cave.class, i.intent, i.options));
        cave.get().sheet.layout(0, 0, 1920, 1080);
        idle(0);
        want("then the upper one is the main one", role(p) + " " + role(page(cave.get().sheet)), "cave main");
        main.pause().stop().destroy();
        cave.pause().stop().destroy();
        idle(0);
    }

    @Test public void oneScreen() throws Exception {
        ShadowDisplayManager.removeDisplay(low);
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(3100);
        want("no second screen: nothing is asked for", shadowOf(main.get()).getNextStartedActivity() == null && ShadowDialog.getLatestDialog() == null);
        RoboWebMessagePort p = page(main.get().sheet);
        want("alone", role(p), "only");
        shadowOf(app).checkActivities(true);
        want("without speech input it says so", ask(p, "speak").optString("words"), "This device has no speech input.");
        want("without a picker, too", !ask(p, "pick", "to", "box:").optString("words").isEmpty());
        shadowOf(app).checkActivities(false);
        main.pause().stop().destroy();
        idle(0);
    }

    @Test public void wrongScreen() {
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        shadowOf(main.get()).getNextStartedActivity();
        ActivityController<Cave> cave = up(Robolectric.buildActivity(Cave.class));      // Android puts it over the first page
        idle(0);
        want("the second page on the first screen closes itself", cave.get().isFinishing());
        want("and the window comes", ShadowDialog.getLatestDialog() instanceof Show && ShadowDialog.getLatestDialog().isShowing());
        cave.pause().stop().destroy();
        main.pause().stop().destroy();
        idle(0);
    }

    @Test public void linkedForReal() throws Exception {
        Line.alone = true;
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        shadowOf(main.get()).getNextStartedActivity();
        RoboWebMessagePort p = page(main.get().sheet);
        for (File f : new File[] {app.getCacheDir(), android.os.Environment.getExternalStorageDirectory()}) org.robolectric.shadows.ShadowStatFs.registerStats(f, 100 << 20, 90 << 20, 90 << 20);
        try (Check.World world = new Check.World(System.getProperty("world").split(" "))) {
            JSONObject r = ask(p, "link", "code", world.ask("pair"), "at", "127.0.0.1:" + world.port);
            want("the app links with the real legion.py: " + r.optString("words"), r.optBoolean("ok"));
            want("the key lies in the Keystore, and nowhere else", Keys.ALL.size() == 1 && !app.getSharedPreferences("legion", Context.MODE_PRIVATE).getAll().toString().matches("(?s).*[0-9a-f]{64}.*"));
            want("online", until(() -> droid.shell.state().optBoolean("online"), 10));
            want("a list", until(() -> {
                try {
                    return ask(p, "call", "method", "GET", "path", "/look/list?at=go%3A%2FDocuments").optInt("status") == 200;
                } catch (InterruptedException e) {
                    return false;
                }
            }, 15));
            WebResourceResponse t = get(main.get().sheet, "https://files.legion.local/text?w=" + Text.encode("go:/Documents/notes.txt"));
            want("a text through the WebView's client", new String(t.getData().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).startsWith("Grüße, 100 %"));
            want("with its rules", t.getResponseHeaders().get("X-Content-Type-Options") + " " + t.getMimeType(), "nosniff text/plain");

            // opened by another app: fetched, handed over by Give
            r = ask(p, "open", "what", "go:/Documents/notes.txt");
            want("opening", r.optBoolean("ok"));
            Intent[] view = new Intent[1];
            want("Android is asked to show it", until(() -> (view[0] = shadowOf(main.get()).getNextStartedActivity()) != null, 10));
            want("by address, read only", view[0].getAction() + " " + view[0].getData().getScheme() + " " + view[0].getData().getAuthority() + " " + (view[0].getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION)),
                    Intent.ACTION_VIEW + " content org.resurgam.legion.give " + Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Give give = Robolectric.setupContentProvider(Give.class, Give.NAME);
            want("and Give has it", give.openFile(view[0].getData(), "r").getStatSize() > 100);
            want("its type and name", give.getType(view[0].getData()) + " " + view[0].getData().getLastPathSegment(), "text/plain notes.txt");

            this.world = world;
            drives(p);

            ask(p, "set", "sparing", false);
            want("what he has is on the disk", ask(p, "has", "has", "{\"n\":1}").optBoolean("ok"));
            r = ask(p, "unlink");
            want("and stays his when the app is unlinked", ask(p, "hello").optString("has"), "{\"n\":1}");
            want("no drives any more", drive.queryRoots(null).getCount(), 0);
            want("what the owner has set stays: \"Save data on a hotspot\" is still off", droid.shell.state().optJSONObject("set").optBoolean("sparing", true), false);
            ask(p, "set", "sparing", true);
            want("and the old addresses open nothing", closed(kept));
            want("unlinked, the Keystore is empty", r.optBoolean("ok") && Keys.ALL.isEmpty());
            want("and nothing that was fetched stays", until(() -> {
                File[] left = new File(app.getCacheDir(), "open").listFiles();
                return left == null || left.length == 0;
            }, 3));
        }
        main.pause().stop().destroy();
        idle(0);
        Line.alone = false;
    }

    private Drives drive;
    private Check.World world;
    private String kept;

    /** Whether nothing at all comes of an id. */
    private boolean closed(String id) {
        try {
            drive.queryDocument(id, null);
            return false;
        } catch (java.io.FileNotFoundException e) {
            // so it should be
        }
        try {
            if (drive.queryChildDocuments(id, null, (String) null).getCount() > 0) return false;      // empty, with a sentence
        } catch (java.io.FileNotFoundException e) {
            // so it should be
        }
        try {
            drive.openDocument(id, "r", null);
            return false;
        } catch (java.io.FileNotFoundException e) {
            return true;
        }
    }

    private int flags(String id) throws java.io.FileNotFoundException {
        android.database.Cursor c = drive.queryDocument(id, null);
        c.moveToFirst();
        return c.getInt(c.getColumnIndexOrThrow(android.provider.DocumentsContract.Document.COLUMN_FLAGS));
    }

    private static List<String> column(android.database.Cursor c, String name) {
        List<String> all = new ArrayList<>();
        while (c.moveToNext()) all.add(c.getString(c.getColumnIndexOrThrow(name)));
        return all;
    }

    /** The PC and the Go in Android's own "open a file". */
    private void drives(RoboWebMessagePort p) throws Exception {
        android.content.pm.ProviderInfo info = app.getPackageManager().getProviderInfo(new android.content.ComponentName(app, Drives.class), 0);
        want("the drives are for Android itself, nobody else", info.exported && "android.permission.MANAGE_DOCUMENTS".equals(info.readPermission) && "android.permission.MANAGE_DOCUMENTS".equals(info.writePermission) && info.grantUriPermissions);
        drive = Robolectric.buildContentProvider(Drives.class).create(info).get();
        android.database.Cursor c = drive.queryRoots(null);
        want("two drives", column(c, android.provider.DocumentsContract.Root.COLUMN_TITLE), "[My PC, Legion Go]");
        c.moveToPosition(-1);
        String go = column(c, android.provider.DocumentsContract.Root.COLUMN_DOCUMENT_ID).get(1);
        want("nothing can be written: no such flag", c.moveToFirst() && c.getInt(c.getColumnIndexOrThrow(android.provider.DocumentsContract.Root.COLUMN_FLAGS)) == android.provider.DocumentsContract.Root.FLAG_SUPPORTS_IS_CHILD);
        c = drive.queryChildDocuments(go, null, (String) null);
        List<String> ids = column(c, android.provider.DocumentsContract.Document.COLUMN_DOCUMENT_ID);
        want("its folders, each once, nothing private", ids.contains(go + "/Documents") && ids.contains(go + "/Videos") && ids.size() == new java.util.HashSet<>(ids).size() && ids.stream().noneMatch(i -> i.contains(".ssh")));
        c = drive.queryChildDocuments(go + "/Documents", null, (String) null);
        want("its files, whatever they are called", column(c, android.provider.DocumentsContract.Document.COLUMN_DISPLAY_NAME).contains("50% & more + ünï 🦇?#.txt"));
        kept = go + "/Documents/notes.txt";
        c = drive.queryDocument(kept, null);
        want("one file", c.moveToFirst() && c.getString(c.getColumnIndexOrThrow("_display_name")).equals("notes.txt") && c.getLong(c.getColumnIndexOrThrow("_size")) == 920 && c.getLong(c.getColumnIndexOrThrow("last_modified")) > 1.6e12);
        want("inside its folder", drive.isChildDocument(go + "/Documents", kept));
        want("a whole device is nobody's folder", !drive.isChildDocument(go, kept) && !drive.isChildDocument(go.replace("go:", "box:"), go.replace("go:", "box:") + "/Documents/a.txt") && !drive.isChildDocument(go + "/+D", go + "/+D/x"));
        int blocks = android.provider.DocumentsContract.Document.FLAG_DIR_BLOCKS_OPEN_DOCUMENT_TREE;
        want("Android doesn't offer \"Use this folder\" there", flags(go) == blocks && flags(go.replace("go:", "box:")) == blocks);
        want("but for a folder in it", flags(go + "/Documents"), 0);
        for (String no : new String[] {go + "/Documents/../.ssh/id_ed25519", go.replace("go:", "box:") + "/x", go.substring(1) + "/Documents/notes.txt", go + "/Documentsx/y", go}) want("not inside: " + no.substring(no.indexOf('/')), !drive.isChildDocument(go + "/Documents", no));
        for (String no : new String[] {go + "/Documents/../.ssh/id_ed25519", go + "/.ssh/id_ed25519", "go:/Documents/notes.txt", "0" + kept, go.replace("go:", "thor:") + "/DCIM/1.txt", go.replace("go:", "app:"), "", "/"}) want("opens nothing: " + no.replaceFirst("^\\w{8}", "mark"), closed(no));
        for (String mode : new String[] {"w", "rw", "wt", "rwt", ""}) {
            boolean no = false;
            try {
                drive.openDocument(kept, mode, null);
            } catch (java.io.FileNotFoundException e) {
                no = true;
            }
            want("never to be written: " + mode, no);
        }
        java.util.concurrent.atomic.AtomicInteger over = new java.util.concurrent.atomic.AtomicInteger();
        Drives.Reader r = new Drives.Reader(droid.shell.far("go:/Documents/notes.txt"), over::incrementAndGet);
        byte[] b = new byte[4096];
        want("read as Android asks for it", r.onGetSize() + " " + r.onRead(0, 4096, b) + " " + new String(b, 0, 7, java.nio.charset.StandardCharsets.UTF_8) + " " + r.onRead(920, 10, b), "920 920 Grüße 0");
        r.onRelease();
        want("and let go", over.get(), 1);
        try {
            drive.openDocument(kept, "r", null);        // the pretend Android has no such open files: that must leave nothing behind
        } catch (java.io.FileNotFoundException e) {
            want("not to be had: nothing stays open", !droid.busy());
        }
        droid.reading(1, "game.iso");
        want("while another app reads, Android sees a service", shadowOf(app).getNextStartedService() != null);
        org.robolectric.android.controller.ServiceController<Carry> service = Robolectric.buildService(Carry.class).create().startCommand(0, 1);
        want("and the owner what is going on", String.valueOf(shadowOf(service.get()).getLastForegroundNotification().extras.getCharSequence(Notification.EXTRA_TEXT)), "Another app reads game.iso");
        want("it stays as long as that", !shadowOf(service.get()).isStoppedBySelf());
        droid.reading(-1, "");
        want("then it goes", !droid.busy() && shadowOf(app).getNextStoppedService() != null);
        service.destroy();
        ask(p, "set", "drives", false);
        want("switched off: no drives, and what was allowed is closed", drive.queryRoots(null).getCount() == 0 && closed(kept));
        ask(p, "set", "drives", true);
        want("and on again", drive.queryRoots(null).getCount(), 2);
        world.ask("off", "who", "go");
        c = drive.queryChildDocuments(go + "/Documents", null, (String) null);
        want("the Go is off: a sentence, not an empty folder: " + c.getExtras().getString("error"), c.getCount() == 0 && String.valueOf(c.getExtras().getString("error")).length() > 10);
    }

    /** Another app's files. */
    public static final class Gallery extends android.content.ContentProvider {
        static int deleted;                             // like an app that shares with the right to write

        @Override public boolean onCreate() {
            return true;
        }

        @Override public android.database.Cursor query(Uri u, String[] want, String a, String[] b, String c) {
            android.database.MatrixCursor m = new android.database.MatrixCursor(new String[] {"other", "_display_name"});
            m.addRow(new Object[] {1, u.getLastPathSegment().equals("evil") ? "../../../shared_prefs/x\u202egpj.exe" : u.getLastPathSegment() + ".jpg"});
            return m;
        }

        @Override public android.os.ParcelFileDescriptor openFile(Uri u, String mode) throws java.io.FileNotFoundException {
            if (u.getLastPathSegment().equals("closed")) throw new SecurityException();
            File f = new File(getContext().getCacheDir(), "gallery");
            try (FileOutputStream out = new FileOutputStream(f)) {
                out.write(new byte[1234]);
            } catch (java.io.IOException e) {
                throw new java.io.FileNotFoundException();
            }
            return android.os.ParcelFileDescriptor.open(f, android.os.ParcelFileDescriptor.MODE_READ_ONLY);
        }

        @Override public String getType(Uri u) {
            return "image/jpeg";
        }

        @Override public Uri insert(Uri u, android.content.ContentValues v) {
            return null;
        }

        @Override public int delete(Uri u, String a, String[] b) {
            deleted++;
            return 1;
        }

        @Override public int update(Uri u, android.content.ContentValues v, String a, String[] b) {
            return 0;
        }
    }

    /** Android's own list of what was downloaded, as far as the app may see it: all of it came from the app. */
    public static final class Downloads extends android.content.ContentProvider {
        final java.util.TreeMap<Long, android.content.ContentValues> rows = new java.util.TreeMap<>();
        boolean strict;                                 // takes no condition when something is to be deleted

        @Override public boolean onCreate() {
            return true;
        }

        void row(String folder, int pending, long added) {
            android.content.ContentValues v = new android.content.ContentValues();
            v.put("relative_path", folder);
            v.put("is_pending", pending);
            v.put("date_added", added);
            insert(Uri.parse("content://media/external/downloads"), v);
        }

        @Override public android.database.Cursor query(Uri u, String[] want, String a, String[] b, String c) {
            android.database.MatrixCursor m = new android.database.MatrixCursor(want);
            if (u.getLastPathSegment().equals("downloads")) {
                want("asked only for old halves in the app's own folders", a, "relative_path IN (?,?) AND is_pending=1 AND date_added<?");
                rows.forEach((id, v) -> {
                    if ((v.getAsString("relative_path").equals(b[0]) || v.getAsString("relative_path").equals(b[1])) && v.getAsInteger("is_pending") == 1 && v.getAsLong("date_added") < Long.parseLong(b[2])) m.addRow(new Object[] {id});
                });
                return m;
            }
            android.content.ContentValues v = rows.get(android.content.ContentUris.parseId(u));
            Object[] row = new Object[want.length];
            for (int i = 0; i < want.length; i++) row[i] = v == null ? null : v.get(want[i]);
            if (v != null) m.addRow(row);
            return m;
        }

        @Override public String getType(Uri u) {
            return null;
        }

        @Override public Uri insert(Uri u, android.content.ContentValues v) {
            long id = rows.isEmpty() ? 1 : rows.lastKey() + 1;
            rows.put(id, new android.content.ContentValues(v));
            boolean unseen = new File(new File(android.os.Environment.getExternalStorageDirectory(), v.getAsString("relative_path")), ".nomedia").isFile();        // as Android 13 does it (MediaProvider.insertFile)
            return android.content.ContentUris.withAppendedId(unseen ? Uri.parse("content://media/external/file") : u, id);
        }

        @Override public int delete(Uri u, String a, String[] b) {
            if (strict && a != null) throw new IllegalArgumentException(a);
            long id = android.content.ContentUris.parseId(u);
            if (!rows.containsKey(id) || "is_pending=1".equals(a) && rows.get(id).getAsInteger("is_pending") != 1) return 0;
            rows.remove(id);
            return 1;
        }

        @Override public int update(Uri u, android.content.ContentValues v, String a, String[] b) {
            rows.get(android.content.ContentUris.parseId(u)).putAll(v);
            return 1;
        }
    }

    private JSONObject offer(RoboWebMessagePort p) throws InterruptedException {
        until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("shared")), 5);
        return heard(p).stream().filter(m -> m.optString("on").equals("shared")).reduce((a, b) -> b).map(m -> m.optJSONObject("with")).orElse(new JSONObject());
    }

    private static android.view.SurfaceHolder glass(android.view.Surface on) {
        return (android.view.SurfaceHolder) java.lang.reflect.Proxy.newProxyInstance(Robo.class.getClassLoader(), new Class<?>[] {android.view.SurfaceHolder.class}, (p, m, args) -> m.getName().equals("getSurface") ? on : null);
    }

    private static android.view.MotionEvent finger(int what, float x, float y, int from) {
        long now = android.os.SystemClock.uptimeMillis();
        android.view.MotionEvent e = android.view.MotionEvent.obtain(now, now, what, x, y, 0);
        e.setSource(from);
        return e;
    }

    private boolean pressed(Check.World w, String what) throws InterruptedException {
        return until(() -> {
            try {
                return w.ask("pressed").toString().contains(what);
            } catch (java.io.IOException e) {
                return false;
            }
        }, 4);
    }

    /** How often. It waits until it is as often as that, and no longer than it takes. */
    private int times(Check.World w, String what, int often) throws Exception {
        until(() -> {
            try {
                return w.ask("pressed").toString().split(what, -1).length - 1 >= often;
            } catch (java.io.IOException e) {
                return false;
            }
        }, 3);
        return w.ask("pressed").toString().split(what, -1).length - 1;
    }

    /** A key of a real keyboard. */
    private static KeyEvent letter(int what, int code, int scan) {
        long now = android.os.SystemClock.uptimeMillis();
        KeyEvent e = new KeyEvent(now, now, what, code, 0, 0, 7, scan, 0, android.view.InputDevice.SOURCE_KEYBOARD);
        shadowOf(e).setDevice(new android.view.InputDevice(7, 1, 0, "a real keyboard", 1, 1, "keys", true, android.view.InputDevice.SOURCE_KEYBOARD, android.view.InputDevice.KEYBOARD_TYPE_ALPHABETIC, null, false, false, false, false, false));
        return e;
    }

    /** The Thor's D-pad as an axis, and its sticks at rest. */
    private static android.view.MotionEvent hat(float x, float y) {
        long now = android.os.SystemClock.uptimeMillis();
        android.view.MotionEvent.PointerProperties p = new android.view.MotionEvent.PointerProperties();
        android.view.MotionEvent.PointerCoords c = new android.view.MotionEvent.PointerCoords();
        c.setAxisValue(android.view.MotionEvent.AXIS_HAT_X, x);
        c.setAxisValue(android.view.MotionEvent.AXIS_HAT_Y, y);
        return android.view.MotionEvent.obtain(now, now, android.view.MotionEvent.ACTION_MOVE, 1, new android.view.MotionEvent.PointerProperties[] {p}, new android.view.MotionEvent.PointerCoords[] {c}, 0, 0, 1, 1, 0, 0, android.view.InputDevice.SOURCE_JOYSTICK, 0);
    }

    /** One arrow of the D-pad, as the Thor's own controller says it: that has letters for Android, too. repeat: Android says a held one again and again. */
    private static KeyEvent arrow(int what, int code, int scan, int repeat) {
        long now = android.os.SystemClock.uptimeMillis();
        int source = android.view.InputDevice.SOURCE_KEYBOARD | android.view.InputDevice.SOURCE_DPAD | android.view.InputDevice.SOURCE_GAMEPAD;
        KeyEvent e = new KeyEvent(now, now, what, code, repeat, 0, 8, scan, 0, source);
        shadowOf(e).setDevice(new android.view.InputDevice(8, 1, 0, "Odin Controller", 1, 1, "pad", false, source | android.view.InputDevice.SOURCE_JOYSTICK, android.view.InputDevice.KEYBOARD_TYPE_ALPHABETIC, null, false, false, false, false, false));
        return e;
    }

    /** A real mouse over the picture. held: its buttons */
    private static android.view.MotionEvent mouse(int what, int held) {
        long now = android.os.SystemClock.uptimeMillis();
        android.view.MotionEvent.PointerProperties p = new android.view.MotionEvent.PointerProperties();
        p.toolType = android.view.MotionEvent.TOOL_TYPE_MOUSE;
        android.view.MotionEvent.PointerCoords c = new android.view.MotionEvent.PointerCoords();
        c.x = 961;
        c.y = 600;
        c.pressure = 1;
        return android.view.MotionEvent.obtain(now, now, what, 1, new android.view.MotionEvent.PointerProperties[] {p}, new android.view.MotionEvent.PointerCoords[] {c}, 0, held, 1, 1, 0, 0, android.view.InputDevice.SOURCE_MOUSE, 0);
    }

    /** The screen of a pretend Go behind the page: SIGHT's rig sends, Robolectric's pretend decoder hands through. */
    @Test public void anotherScreen() throws Exception {
        android.media.MediaFormat avc = android.media.MediaFormat.createVideoFormat("video/avc", 1920, 1080);
        avc.setInteger("feature-low-latency", 1);
        org.robolectric.shadows.ShadowMediaCodecList.addCodec(org.robolectric.shadows.MediaCodecInfoBuilder.newBuilder().setName("c2.pretend.avc.decoder").setIsHardwareAccelerated(true).setIsVendor(true)
                .setCapabilities(org.robolectric.shadows.MediaCodecInfoBuilder.CodecCapabilitiesBuilder.newBuilder().setMediaFormat(avc).setColorFormats(new int[] {android.media.MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface}).setProfileLevels(new android.media.MediaCodecInfo.CodecProfileLevel[0]).build()).build());
        List<android.media.MediaFormat> formats = new java.util.concurrent.CopyOnWriteArrayList<>();
        java.util.concurrent.atomic.AtomicInteger decoded = new java.util.concurrent.atomic.AtomicInteger();
        org.robolectric.shadows.ShadowMediaCodec.addDecoder("c2.pretend.avc.decoder", new org.robolectric.shadows.ShadowMediaCodec.CodecConfig(1 << 20, 1 << 20, new org.robolectric.shadows.ShadowMediaCodec.CodecConfig.Codec() {
            @Override public void process(java.nio.ByteBuffer in, java.nio.ByteBuffer out) {
                decoded.incrementAndGet();
                out.put(in);
            }

            @Override public void onConfigured(android.media.MediaFormat f, android.view.Surface s, android.media.MediaCrypto c, int flags) {
                formats.add(f);
            }
        }));
        Line.alone = true;
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        ActivityController<Cave> cave = up(cave(shadowOf(main.get())));
        idle(0);
        Sheet top = main.get().sheet;
        RoboWebMessagePort p = page(top), q = page(cave.get().sheet);
        for (File f : new File[] {app.getCacheDir(), android.os.Environment.getExternalStorageDirectory()}) org.robolectric.shadows.ShadowStatFs.registerStats(f, 100 << 20, 90 << 20, 90 << 20);
        try (Check.World world = new Check.World(System.getProperty("world").split(" "))) {
            want("linked", ask(p, "link", "code", world.ask("pair"), "at", "127.0.0.1:" + world.port).optBoolean("ok"));
            until(() -> droid.shell.state().optBoolean("online"), 10);
            want("two pages", role(p) + " " + role(q), "main cave");
            want("asked for from the cave", ask(q, "see", "head", "go").optBoolean("ok"));
            want("its place is behind the page on top", until(() -> droid.eye != null && top.getChildAt(0) == droid.eye.view && top.getChildAt(1) instanceof WebView, 3));
            Eye eye = droid.eye;
            want("what this device can take", eye.can().toString(), "{\"codecs\":[\"h264\"],\"w\":" + (top.getWidth() & ~1) + ",\"h\":" + (top.getHeight() & ~1) + ",\"fps\":60}");
            android.view.Surface glass = new android.view.Surface(new android.graphics.SurfaceTexture(1));
            eye.surfaceCreated(glass(glass));
            want("it's there", until(() -> droid.shell.sight.on(), 10));
            want("decoded without a wait: " + formats.get(0), formats.get(0).getInteger("low-latency") == 1 && formats.get(0).getInteger("priority") == 0 && formats.get(0).getInteger("width") == 1280);
            want("picture after picture", until(() -> decoded.get() > 60, 5));
            int shown = decoded.get();
            want("and each is said to be shown, or no more would come", until(() -> decoded.get() > shown + 90, 4));
            top.measure(android.view.View.MeasureSpec.makeMeasureSpec(1922, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(1200, android.view.View.MeasureSpec.EXACTLY));
            top.layout(0, 0, 1922, 1200);
            want("in the middle, not pulled out of shape", eye.view.getLeft() + " " + eye.view.getTop() + " " + eye.view.getWidth() + " " + eye.view.getHeight(), "0 59 1922 1081");

            top.dispatchTouchEvent(finger(android.view.MotionEvent.ACTION_DOWN, 961, 599.5f, android.view.InputDevice.SOURCE_TOUCHSCREEN));
            top.dispatchTouchEvent(finger(android.view.MotionEvent.ACTION_UP, 1922, 0, android.view.InputDevice.SOURCE_TOUCHSCREEN));
            want("a finger", pressed(world, "17 000080008000") || pressed(world, "17 00007fff7fff") || pressed(world, "17 000080007fff"));
            want("and gone again", pressed(world, "17 0200ffff0000"));
            KeyEvent a = new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_A);
            want("the Go's desktop: the controller is a mouse", droid.shell.sight.state().optString("hand"), "mouse");
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_B));
            want("whose left button is B", pressed(world, "18 020000000000"));
            cave.windowFocusChanged(false);
            idle(300);
            want("the other window lost them only to this one: nothing happens", !pressed(world, "18 030000000000"));
            main.windowFocusChanged(false);
            idle(300);
            want("somebody else has the buttons now, so nobody will say that it's let go of: it is", pressed(world, "18 030000000000"));
            main.windowFocusChanged(true);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_B));
            want("let go of while nobody here heard it: the next press counts", times(world, "18 020000000000", 2), 2);
            p.postMessage(new WebMessage(Text.object("do", "veil", "with", Text.object("on", true)).toString()));
            want("a question comes up over it: let go of", times(world, "18 030000000000", 2), 2);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_B));
            p.postMessage(new WebMessage(Text.object("do", "veil", "with", Text.object("on", false)).toString()));
            until(() -> !droid.shell.veiled, 3);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_B));
            want("and after the question the first press counts", times(world, "18 020000000000", 3), 3);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_B));
            want("and its end, too", times(world, "18 030000000000", 3), 3);

            // the D-pad is the arrow keys, however Android tells it: as keys, as an axis, and as both at once it's still one press
            int[][] arrows = {{KeyEvent.KEYCODE_DPAD_UP, 103, 0, -1, 0x220}, {KeyEvent.KEYCODE_DPAD_DOWN, 108, 0, 1, 0x221}, {KeyEvent.KEYCODE_DPAD_LEFT, 105, -1, 0, 0x222}, {KeyEvent.KEYCODE_DPAD_RIGHT, 106, 1, 0, 0x223}};
            for (int[] d : arrows) {
                String down = String.format("20 00%02x01", d[1]), up = String.format("20 00%02x00", d[1]);
                main.get().dispatchKeyEvent(arrow(KeyEvent.ACTION_DOWN, d[0], d[4], 0));
                main.get().dispatchKeyEvent(arrow(KeyEvent.ACTION_DOWN, d[0], d[4], 1));
                want("the D-pad as a key is the arrow " + d[1] + ", held once", times(world, down, 1), 1);
                main.get().dispatchKeyEvent(arrow(KeyEvent.ACTION_UP, d[0], d[4], 0));
                want("and let go of", times(world, up, 1), 1);
                cave.get().dispatchGenericMotionEvent(hat(d[2], d[3]));
                want("as an axis it's the same arrow, also when the lower screen was touched last", times(world, down, 2), 2);
                main.get().dispatchKeyEvent(arrow(KeyEvent.ACTION_DOWN, d[0], d[4], 0));
                main.get().dispatchKeyEvent(arrow(KeyEvent.ACTION_UP, d[0], d[4], 0));
                want("still held as an axis: nothing is let go of", times(world, up, 1), 1);
                cave.get().dispatchGenericMotionEvent(hat(0, 0));
                want("and then it is", times(world, up, 2) + " " + times(world, down, 2), "2 2");
            }

            main.get().dispatchKeyEvent(letter(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_W, 17));
            top.dispatchTouchEvent(mouse(android.view.MotionEvent.ACTION_DOWN, android.view.MotionEvent.BUTTON_SECONDARY));
            want("a real keyboard goes over there, too", times(world, "20 001101", 1), 1);
            want("and a real mouse", times(world, "17 0b00", 1), 1);
            main.windowFocusChanged(false);
            idle(300);
            want("the app is gone while a letter is held: it's let go of", times(world, "20 001100", 1), 1);
            want("and so is the button of the mouse", times(world, "18 050000000000", 1), 1);
            main.windowFocusChanged(true);

            // The Thor: each screen has a focus of its own, so both windows have one all the time. Only one of them gets the buttons, and Android says which: the top one of all
            cave.topActivityResumed(false).windowFocusChanged(true);
            main.topActivityResumed(true);
            KeyEvent press = new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_B), let = new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_B);
            String up = "18 030000000000";
            int so = times(world, up, 3);
            main.get().dispatchKeyEvent(press);
            main.topActivityResumed(false);
            cave.topActivityResumed(true);
            idle(300);
            main.get().dispatchKeyEvent(letter(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_E, 18));
            want("(the lower screen is touched, a letter goes over)", times(world, "20 001201", 1), 1);
            want("a focus for each screen, the lower one is touched while a button is held: it stays held", times(world, up, so), so);
            cave.topActivityResumed(false);
            idle(22);
            main.topActivityResumed(true);
            idle(300);
            main.get().dispatchKeyEvent(letter(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_E, 18));
            want("(and is let go of)", times(world, "20 001200", 1), 1);
            want("for a moment nobody has them, as at every start: it stays held", times(world, up, so), so);
            main.windowFocusChanged(false);
            idle(300);
            want("something of Android's lies over the upper window, and the lower one keeps its focus: let go of", times(world, up, so + 1), so + 1);
            main.windowFocusChanged(true);
            main.get().dispatchKeyEvent(press);
            main.topActivityResumed(false).pause().windowFocusChanged(false).stop();
            idle(300);
            want("another app on the upper screen, and the lower one hears nothing at all: let go of", times(world, up, so + 2), so + 2);
            main.restart().start().resume().topActivityResumed(true).windowFocusChanged(true);
            main.topActivityResumed(false);
            cave.topActivityResumed(true);
            idle(300);
            cave.get().dispatchKeyEvent(press);
            cave.topActivityResumed(false);
            idle(300);
            want("the lower one had them, and another app takes them without taking its focus: let go of", times(world, up, so + 3), so + 3);
            cave.windowFocusChanged(false);
            main.topActivityResumed(true).windowFocusChanged(true);
            idle(0);

            droid.shell.sight.set(Text.object("hand", "pad"));
            clear(p);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_X));
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_A));
            want("X and A are held in a game", pressed(world, "16 00000005"));
            p.postMessage(new WebMessage(Text.object("do", "set", "with", Text.object("swapab", true)).toString()));
            until(() -> droid.shell.buttons.swapab, 3);
            idle(100);
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_A));
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_X));
            idle(300);
            String[] pads = java.util.Arrays.stream(world.ask("pressed").toString().split("\n")).filter(x -> x.startsWith("16 ")).toArray(String[]::new);
            want("A and B change places meanwhile: nothing stays pressed", pads[pads.length - 1].trim(), "16 0000000000000000000000000000");
            p.postMessage(new WebMessage(Text.object("do", "set", "with", Text.object("swapab", false)).toString()));
            until(() -> !droid.shell.buttons.swapab, 3);
            idle(100);
            clear(p);
            main.get().dispatchKeyEvent(a);
            want("a button goes over there", pressed(world, "16 00000001"));
            want("and not to the page", heard(p).stream().noneMatch(m -> m.optString("on").equals("button")));
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_A));
            cave.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BUTTON_Y));
            want("also when the other screen was touched last", pressed(world, "16 00000008"));
            cave.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_Y));
            p.postMessage(new WebMessage(Text.object("do", "veil", "with", Text.object("on", true)).toString()));
            until(() -> droid.shell.veiled, 3);
            main.get().dispatchKeyEvent(a);
            want("unless the page has something over it", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("button") && m.optJSONObject("with").optString("name").equals("a")), 3));
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BUTTON_A));

            int before = formats.size();
            eye.surfaceDestroyed(glass(glass));
            int then = decoded.get();
            Thread.sleep(300);
            want("no glass: nothing is decoded any more", decoded.get(), then);
            eye.surfaceCreated(glass(glass));
            want("it's back: a new decoder from the next whole picture on", until(() -> formats.size() == before + 1 && decoded.get() > then + 20, 6));

            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BACK));
            main.get().dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_BACK));
            want("Back, once: it's gone", until(() -> droid.eye == null && top.getChildCount() == 1 && droid.shell.sight.state().optString("state").equals("none"), 5));
            want("the PC knows", until(() -> {
                try {
                    return ((Number) world.ask("eyes")).intValue() == 0;
                } catch (java.io.IOException e) {
                    return false;
                }
            }, 5));
            want("a key and papers for Apollo stay locked", droid.own().certificate().equals(droid.own().certificate()) && !app.getSharedPreferences("legion", Context.MODE_PRIVATE).getString("paperkey", "").contains(Text.hex(droid.own().key().getEncoded()).substring(100, 140)));
        }
        cave.pause().stop().destroy();
        main.pause().stop().destroy();
        idle(0);
        Line.alone = false;
    }

    private static android.media.MediaCodecInfo chip(String name, String type, boolean encodes) {
        android.media.MediaFormat f = android.media.MediaFormat.createVideoFormat(type, 1920, 1088);
        return org.robolectric.shadows.MediaCodecInfoBuilder.newBuilder().setName(name).setIsEncoder(encodes).setIsHardwareAccelerated(true).setIsVendor(true)
                .setCapabilities(org.robolectric.shadows.MediaCodecInfoBuilder.CodecCapabilitiesBuilder.newBuilder().setMediaFormat(f).setIsEncoder(encodes).setColorFormats(new int[] {android.media.MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface})
                        .setProfileLevels(new android.media.MediaCodecInfo.CodecProfileLevel[0]).build()).build();
    }

    /** What the one who looks would hear. */
    private static final class Looker implements Scene.Hears {
        final List<String> all = new java.util.concurrent.CopyOnWriteArrayList<>();

        @Override public void yes() {
            all.add("yes");
        }

        @Override public void shape(String codec, int w, int h, int fps, boolean sound, org.json.JSONArray steer) {
            all.add("shape " + codec + " " + w + "x" + h + " " + fps + " " + sound + " " + steer);
        }

        @Override public void picture(java.nio.ByteBuffer data, boolean key, long us) {
            all.add("picture " + key + " " + data.remaining());
        }

        @Override public void sound(byte[] opus, int size, long us) {
            all.add("sound");
        }

        @Override public void word(String state, String words) {
            all.add("word " + state);
        }

        @Override public void ended(String why) {
            all.add("ended " + why);
        }
    }

    /** Somebody wants to see this screen: what the owner is asked, in which order, and that the sign is there before anything else. */
    @Test public void thisScreen() throws Exception {
        org.robolectric.shadows.ShadowMediaCodecList.addCodec(chip("c2.pretend.avc.encoder", "video/avc", true));
        android.app.Application a = app;
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class, new Intent(Intent.ACTION_VIEW, Uri.parse("legion://sight"))));
        idle(0);
        shadowOf(main.get()).getNextStartedActivity();
        org.robolectric.shadows.ShadowSettings.setCanDrawOverlays(false);
        Looker who = new Looker();
        Scene s = droid.scene();
        s.ask("your PC", who);
        idle(0);
        Intent i = shadowOf(main.get()).getNextStartedActivity();
        want("first the sign has to be allowed, once", i.getAction() + " " + i.getData(), "android.settings.action.MANAGE_OVERLAY_PERMISSION package:org.resurgam.legion");
        want("and why, in words", String.valueOf(org.robolectric.shadows.ShadowToast.getTextOfLatestToast()).contains("sign over other apps"));
        idle(1500);
        want("nothing else meanwhile", shadowOf(main.get()).getNextStartedActivity() == null && who.all.isEmpty());
        org.robolectric.shadows.ShadowSettings.setCanDrawOverlays(true);
        idle(500);
        ShadowActivity.PermissionsRequest r = shadowOf(main.get()).getLastRequestedPermission();
        want("then the sound of the apps", r != null && r.requestedPermissions[0].equals("android.permission.RECORD_AUDIO"));
        main.get().onRequestPermissionsResult(r.requestCode, r.requestedPermissions, new int[] {-1});
        idle(0);
        ShadowActivity.IntentForResult ask = shadowOf(main.get()).getNextStartedActivityForResult();
        want("then Android's own question", ask != null && ask.intent.toString().contains("MediaProjectionPermissionActivity"));
        shadowOf(main.get()).receiveResult(ask.intent, android.app.Activity.RESULT_CANCELED, null);
        idle(0);
        want("no is no", who.all.toString(), "[ended refused]");
        want("and nothing began", shadowOf(a).getNextStartedService() == null);
        s.end();

        Looker two = new Looker();
        Scene t = droid.scene();
        t.ask("your PC", two);
        idle(0);
        ask = shadowOf(main.get()).getNextStartedActivityForResult();
        want("the second time only Android's question", ask != null && ask.intent.toString().contains("MediaProjectionPermissionActivity"));
        shadowOf(main.get()).receiveResult(ask.intent, android.app.Activity.RESULT_OK, new Intent().putExtra("made", 1));
        idle(0);
        Intent begins = shadowOf(a).getNextStartedService();
        want("yes: the service that can be seen", begins == null ? "" : begins.getComponent().getShortClassName(), ".Open");

        // Android's own part of the projection doesn't exist here: so from the sign on by hand
        Mark mark = Mark.show(app, "your PC", () -> two.ended("stopped"));
        want("the sign", mark != null && mark.getContentDescription().toString().equals("Seen on your PC  ·  touch to close"));
        WindowManager.LayoutParams at = (WindowManager.LayoutParams) mark.getLayoutParams();
        want("over everything, without taking buttons or touches from others", at.type == WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY && (at.flags & (WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL)) == (WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL));
        int wide = at.width;
        idle(7000);
        want("after a while only the eye", ((WindowManager.LayoutParams) mark.getLayoutParams()).width < wide);
        mark.performClick();
        want("one touch ends it", two.all.toString(), "[ended stopped]");
        mark.gone();
        t.end();

        Film f = Film.begin(1921, 1079, 60, 8000, new org.json.JSONArray().put("hevc").put("h264"), two);
        want("the encoder: " + (f == null ? "" : f.codec + " " + f.w + "x" + f.h), f != null && f.codec.equals("h264") && f.w % 2 == 0 && f.h % 2 == 0 && f.w <= 1921);
        want("without the owner's yes no sound", Tape.begin(app, null, two) == null);
        want("without the service in Android's settings nobody presses anything", !Touch.on());
        main.pause().stop().destroy();
        idle(0);
    }

    /** Legion's page on the upper screen or on the lower one: what goes out, and where a press from afar lands, is always the upper one in its own size. */
    @Test public void sizeOfTheUpper() throws Exception {
        android.app.WindowConfiguration at = app.getResources().getConfiguration().windowConfiguration;
        android.graphics.Point top = new android.graphics.Point(), small = new android.graphics.Point(), says = new android.graphics.Point();
        display(0).getRealSize(top);
        display(low).getRealSize(small);
        org.robolectric.shadows.ShadowDisplay turned = shadowOf(display(0));
        turned.setRotation(android.view.Surface.ROTATION_0);                                    // built wide and held so. Robolectric calls every wide screen a turned one
        want("two screens of two sizes: " + top + " " + small, top.x > 1900 && small.x < 1250);
        Open o = Robolectric.buildService(Open.class).create().get();
        org.robolectric.android.controller.ServiceController<Touch> c = Robolectric.buildService(Touch.class).create();
        c.get().onServiceConnected();
        for (android.graphics.Point page : new android.graphics.Point[] {top, small}) {
            at.setMaxBounds(new android.graphics.Rect(0, 0, page.x, page.y));                   // so Android tells the app which screen its page is on
            display(0).getRealSize(says);
            want("what Android itself says about the upper one then", says, page);
            want("pressed on the " + (page == top ? "upper" : "lower") + " one: the film is as big as the upper one", o.size(), top);
            int before = shadowOf(c.get()).getGesturesDispatched().size();
            Touch.point(0, 1, 32768, 32768);
            idle(0);
            android.graphics.RectF where = new android.graphics.RectF();
            shadowOf(c.get()).getGesturesDispatched().get(before).description().getStroke(0).getPath().computeBounds(where, true);
            want("and a press in the middle lands in its middle: " + where.left, Math.abs(where.left - top.x / 2f) < 1 && Math.abs(where.top - top.y / 2f) < 1);
            shadowOf(c.get()).getGesturesDispatched().get(before).callback().onCancelled(null);
            idle(0);
        }
        turned.setRotation(android.view.Surface.ROTATION_90);
        at = app.getResources().getConfiguration().windowConfiguration;
        at.setMaxBounds(new android.graphics.Rect(0, 0, small.x, small.y));
        want("held upright", Wide.of(display(0)), new android.graphics.Point(top.y, top.x));
        at.setMaxBounds(new android.graphics.Rect(0, 0, top.y, top.x));
        want("and Android knows it itself", Wide.of(display(0)), new android.graphics.Point(top.y, top.x));
        at.setMaxBounds(new android.graphics.Rect());
        c.get().onUnbind(null);
        c.destroy();
    }

    /** The same with the numbers of the real Thor: both panels are built in upright and used turned, so a mode says it the other way around. */
    @Test public void sizeOnTheThor() throws Exception {
        android.hardware.display.DisplayManagerGlobal all = android.hardware.display.DisplayManagerGlobal.getInstance();
        int[][] built = {{0, 1080, 1920, 1, 60, 120, 2}, {low, 1080, 1240, 3, 120, 60, 3}};      // which, its panel, its first mode, what its two modes do, the one in use
        for (int[] b : built) {
            android.view.DisplayInfo i = all.getDisplayInfo(b[0]);
            i.rotation = android.view.Surface.ROTATION_90;
            i.logicalWidth = i.appWidth = b[2];
            i.logicalHeight = b[1];
            i.appHeight = 1025;
            i.supportedModes = new Display.Mode[] {new Display.Mode(b[3], b[1], b[2], b[4]), new Display.Mode(b[3] + 1, b[1], b[2], b[5])};
            i.modeId = i.defaultModeId = b[6];
            i.type = Display.TYPE_INTERNAL;             // both of them: only the number tells them apart
            i.installOrientation = android.view.Surface.ROTATION_0;
            i.logicalDensityDpi = 369;
            i.state = Display.STATE_ON;
            java.lang.reflect.Method change = org.robolectric.shadows.ShadowDisplayManagerGlobal.class.getDeclaredMethod("changeDisplay", int.class, android.view.DisplayInfo.class);
            change.setAccessible(true);
            change.invoke(org.robolectric.shadow.api.Shadow.<Object>extract(all), b[0], i);
        }
        android.app.WindowConfiguration at = app.getResources().getConfiguration().windowConfiguration;
        org.robolectric.android.controller.ServiceController<Touch> c = Robolectric.buildService(Touch.class).create();
        c.get().onServiceConnected();
        Open o = Robolectric.buildService(Open.class).create().get();
        for (int[] page : built) {
            at.setMaxBounds(new android.graphics.Rect(0, 0, page[2], page[1]));
            android.graphics.Point says = new android.graphics.Point();
            display(0).getRealSize(says);
            want("Legion on the " + (page[0] == 0 ? "upper" : "lower") + " one: mode " + display(0).getMode().getPhysicalWidth() + "x" + display(0).getMode().getPhysicalHeight() + ", rotation " + display(0).getRotation() + ", Android says " + says,
                    display(0).getMode().getPhysicalWidth() == 1080 && display(0).getMode().getPhysicalHeight() == 1920 && display(0).getRotation() == 1 && says.x == page[2] && says.y == 1080);
            want("the film is 1920x1080", o.size(), new android.graphics.Point(1920, 1080));
            want("and the lower one would be 1240x1080", Wide.of(display(low)), new android.graphics.Point(1240, 1080));
            for (int[] press : new int[][] {{0, 0}, {65535, 65535}, {49152, 16384}}) {
                int before = shadowOf(c.get()).getGesturesDispatched().size();
                Touch.point(0, 1, press[0], press[1]);
                idle(0);
                android.graphics.RectF where = new android.graphics.RectF();
                shadowOf(c.get()).getGesturesDispatched().get(before).description().getStroke(0).getPath().computeBounds(where, true);
                want("a press lands at " + Math.round(where.left) + ", " + Math.round(where.top), Math.abs(where.left - Math.min(1919, press[0] * 1920 / 65536f)) < 1 && Math.abs(where.top - Math.min(1079, press[1] * 1080 / 65536f)) < 1);
                shadowOf(c.get()).getGesturesDispatched().get(before).callback().onCancelled(null);
                idle(0);
            }
        }
        at.setMaxBounds(new android.graphics.Rect());
        c.get().onUnbind(null);
        c.destroy();
    }

    /** A line that costs data is known as one, also below a tunnel that knows nothing of it. */
    @Test public void whatCosts() throws Exception {
        android.net.ConnectivityManager m = app.getSystemService(android.net.ConnectivityManager.class);
        org.robolectric.shadows.ShadowConnectivityManager all = shadowOf(m);
        all.clearAllNetworks();
        want("no line, no cost", !Cost.metered(app));
        for (int i = 0; i < 3; i++) {
            android.net.Network net = org.robolectric.shadows.ShadowNetwork.newInstance(50 + i);
            android.net.NetworkCapabilities can = org.robolectric.shadows.ShadowNetworkCapabilities.newInstance();
            shadowOf(can).addCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET);
            if (i == 1) shadowOf(can).addTransportType(android.net.NetworkCapabilities.TRANSPORT_VPN);
            if (i == 2) shadowOf(can).addCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
            all.clearAllNetworks();
            all.addNetwork(net, org.robolectric.shadows.ShadowNetworkInfo.newInstance(android.net.NetworkInfo.DetailedState.CONNECTED, android.net.ConnectivityManager.TYPE_WIFI, 0, true, android.net.NetworkInfo.State.CONNECTED));
            all.setNetworkCapabilities(net, can);
            want(new String[] {"a phone's hotspot costs", "a tunnel alone says nothing", "the line at home costs nothing"}[i], Cost.metered(app), i == 0);
        }
    }

    /** What is pressed over there, as gestures of Android's. */
    @Test public void pressedFromAfar() throws Exception {
        org.robolectric.android.controller.ServiceController<Touch> c = Robolectric.buildService(Touch.class).create();
        Touch t = c.get();
        int[] told = new int[1];
        Touch.changed = () -> told[0]++;
        t.onServiceConnected();
        want("on, and whoever looks hears it", Touch.on() && told[0] == 1);
        org.robolectric.shadows.ShadowAccessibilityService sh = shadowOf(t);
        Touch.point(0, 1, 32768, 32768);
        Touch.point(1, 1, 40000, 32768);
        Touch.point(2, 1, 50000, 32768);
        idle(0);
        want("a finger goes down", sh.getGesturesDispatched().size(), 1);
        want("and stays there", sh.getGesturesDispatched().get(0).description().getStroke(0).willContinue());
        sh.getGesturesDispatched().get(0).callback().onCompleted(null);
        idle(0);
        want("the rest of the way in one piece, and up", sh.getGesturesDispatched().size() == 2 && !sh.getGesturesDispatched().get(1).description().getStroke(0).willContinue());
        sh.getGesturesDispatched().get(1).callback().onCompleted(null);
        idle(0);
        for (int i = 0; i < 6; i++) Touch.point(i % 2 == 0 ? 0 : 2, 1, 1000 * (i / 2 + 1), 1000);        // the line held them back, and now all of them are here at once
        idle(0);
        StringBuilder down = new StringBuilder(), up = new StringBuilder();
        for (int i = 2; i < sh.getGesturesDispatched().size(); i++) {
            android.graphics.Path way = sh.getGesturesDispatched().get(i).description().getStroke(0).getPath();
            android.graphics.RectF at = new android.graphics.RectF();
            way.computeBounds(at, true);
            String where = Math.round(at.left / Wide.of(app.getSystemService(android.hardware.display.DisplayManager.class).getDisplay(0)).x * 65.536) + " ";
            if (down.indexOf(where) < 0) down.append(where);
            if (!sh.getGesturesDispatched().get(i).description().getStroke(0).willContinue()) up.append(where);
            sh.getGesturesDispatched().get(i).callback().onCompleted(null);
            idle(0);
        }
        want("three quick taps that come all at once are three taps, in their order", down + "| " + up, "1 2 3 | 1 2 3 ");
        Touch.press(158, true);
        Touch.press(158, false);
        Touch.press(172, true);
        Touch.press(116, true);
        idle(0);
        want("Back and Home, once each, and never the power button", sh.getGlobalActionsPerformed().toString(), "[" + Touch.GLOBAL_ACTION_BACK + ", " + Touch.GLOBAL_ACTION_HOME + "]");
        android.accessibilityservice.AccessibilityServiceInfo about = null;
        android.content.pm.ServiceInfo own = app.getPackageManager().getServiceInfo(new android.content.ComponentName(app, Touch.class), android.content.pm.PackageManager.GET_META_DATA);
        want("only Android itself may call it", own.exported && "android.permission.BIND_ACCESSIBILITY_SERVICE".equals(own.permission));
        try (android.content.res.XmlResourceParser x = own.loadXmlMetaData(app.getPackageManager(), "android.accessibilityservice")) {
            while (x.next() != org.xmlpull.v1.XmlPullParser.START_TAG);
            want("it can't read the screen", x.getAttributeBooleanValue("http://schemas.android.com/apk/res/android", "canRetrieveWindowContent", true), false);
        }
        t.onUnbind(null);
        want("off again", !Touch.on() && told[0] == 2);
        Touch.changed = null;
        c.destroy();
    }

    @Test public void share() throws Exception {
        Robolectric.setupContentProvider(Gallery.class, "gallery");
        android.content.pm.ActivityInfo a = app.getPackageManager().getActivityInfo(new android.content.ComponentName(app, "org.resurgam.legion.Share"), 0);
        want("Share is open to other apps and leads to the app", a.exported && a.targetActivity.equals("org.resurgam.legion.Main"));
        Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://gallery/holiday"));
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class, i));
        idle(0);
        Thread.sleep(300);
        RoboWebMessagePort p = page(main.get().sheet);
        want("nothing was heard before the page was ready", heard(p).isEmpty());
        ask(p, "hello");
        JSONObject o = offer(p);
        want("then it gets what started the app", o.optJSONArray("files").length() + " " + o.optJSONArray("files").optJSONObject(0).optString("name") + " " + o.optLong("size"), "1 holiday.jpg 1234");
        want("nothing goes anywhere", droid.shell.jobs.list(0).length(), 0);
        want("not linked: it says so and keeps it", !ask(p, "give", "id", o.optString("id"), "to", "box:").optBoolean("ok") && ask(p, "refuse", "id", o.optString("id")).optBoolean("ok"));

        clear(p);
        ArrayList<Uri> some = new ArrayList<>();
        for (String u : new String[] {"content://gallery/evil", "file:///data/data/org.resurgam.legion/shared_prefs/legion.xml", "content://org.resurgam.legion.give/0123456789abcdef/x", "content://0@org.resurgam.legion.give/0123456789abcdef/x", "http://example.com/x", "content://gallery/closed", "content://nobody/x"}) some.add(Uri.parse(u));
        main.newIntent(new Intent(Intent.ACTION_SEND_MULTIPLE).setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM, some));
        o = offer(p);
        want("only what may be read, under a clean name", o.optJSONArray("files").length() + " " + o.optJSONArray("files").optJSONObject(0).optString("name") + " " + o.optJSONArray("files").optJSONObject(0).optString("kind"), "1 x gpj.exe program");
        want("and that the others are missing stands on the page", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("words") && m.optJSONObject("with").optString("words").equals("Legion can't read 6 of the 7 files, so they're left out.")), 3));

        clear(p);
        main.newIntent(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "https://example.com/a?b").putExtra(Intent.EXTRA_SUBJECT, "A page/with\na name"));
        o = offer(p);
        want("words as a small file", o.optJSONArray("files").optJSONObject(0).optString("name") + " " + o.optLong("size"), "with a name.txt 23");

        clear(p);
        for (Intent bad : new Intent[] {new Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_STREAM, "content://gallery/x"), new Intent(Intent.ACTION_SEND), new Intent(Intent.ACTION_SEND_MULTIPLE).putExtra(Intent.EXTRA_STREAM, 7), new Intent("evil").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://gallery/x")), new Intent(Intent.ACTION_VIEW, Uri.parse("https://legion.local/evil"))}) main.newIntent(bad);
        idle(0);
        Thread.sleep(300);
        idle(0);
        want("nonsense does nothing", heard(p).stream().noneMatch(m -> m.optString("on").equals("shared")));
        want("that nothing of it can be read stands on the page", heard(p).stream().anyMatch(m -> m.optString("on").equals("words") && m.optJSONObject("with").optBoolean("bad") && m.optJSONObject("with").optString("words").equals("Legion can't read what was shared.")));
        want("and the page is still the same", shadowOf(web(main.get().sheet)).getLastLoadedUrl(), "https://legion.local/");

        // Android needs memory
        clear(p);
        app.onTrimMemory(android.content.ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN);
        app.onTrimMemory(android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_MODERATE);
        idle(0);
        want("only left for a moment: nothing is given back", heard(p).stream().noneMatch(m -> m.optString("on").equals("tight")));
        app.onTrimMemory(android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW);
        app.onTrimMemory(android.content.ComponentCallbacks2.TRIM_MEMORY_BACKGROUND);
        idle(0);
        want("Android runs out of memory: the page hears it", heard(p).stream().filter(m -> m.optString("on").equals("tight")).count(), 2L);
        main.pause().stop().destroy();
        idle(0);
    }

    // ---------------------------------------------------------------- holding Home

    private static android.graphics.Bitmap screen(int color) {
        android.graphics.Bitmap b = android.graphics.Bitmap.createBitmap(640, 360, android.graphics.Bitmap.Config.ARGB_8888);
        b.eraseColor(color);
        return b;
    }

    private static void press(android.view.View all, String words) {
        ArrayList<android.view.View> found = new ArrayList<>();
        all.findViewsWithText(found, words, android.view.View.FIND_VIEWS_WITH_TEXT);
        want("there is: " + words, found.size() == 1 && found.get(0).getVisibility() == android.view.View.VISIBLE && found.get(0).isClickable());
        found.get(0).performClick();
    }

    private static boolean reads(android.view.View all, String words) {
        ArrayList<android.view.View> found = new ArrayList<>();
        all.findViewsWithText(found, words, android.view.View.FIND_VIEWS_WITH_TEXT);
        return found.stream().anyMatch(v -> v.getVisibility() == android.view.View.VISIBLE);
    }

    private static final int BOTH = android.service.voice.VoiceInteractionSession.SHOW_WITH_ASSIST | android.service.voice.VoiceInteractionSession.SHOW_WITH_SCREENSHOT;

    @Test public void heldHome() throws Exception {
        Line.alone = true;
        android.content.pm.PackageManager all = app.getPackageManager();
        for (String n : new String[] {"Hold", "Held"}) {
            android.content.pm.ServiceInfo i = all.getServiceInfo(new android.content.ComponentName(app, "org.resurgam.legion." + n), 0);
            want("only Android itself may call " + n, i.exported && "android.permission.BIND_VOICE_INTERACTION".equals(i.permission));
        }
        want("the one that has to listen can't be called", !all.getServiceInfo(new android.content.ComponentName(app, Deaf.class), 0).exported);
        want("what Android keeps alive all the time is a small process without the app", all.getServiceInfo(new android.content.ComponentName(app, Hold.class), 0).processName.endsWith(":hold"));

        Held service = Robolectric.setupService(Held.class);
        Held.Glance g = (Held.Glance) service.onNewSession(new Bundle());
        org.robolectric.shadows.ShadowVoiceInteractionSession shadow = org.robolectric.shadow.api.Shadow.extract(g);
        shadow.create();
        Glass glass = (Glass) g.onCreateContentView();
        g.onShow(new Bundle(), BOTH);
        want("not linked: he says so", reads(glass, "Link this app"));
        g.onHandleScreenshot(screen(0xff336699));
        want("and nothing can be sent", !reads(glass, "To my PC"));
        press(glass, "Open Legion");
        want("one press opens the app", shadow.getLastAssistantActivityIntent().getComponent().getShortClassName(), ".Main");

        for (File f : new File[] {app.getCacheDir(), android.os.Environment.getExternalStorageDirectory()}) org.robolectric.shadows.ShadowStatFs.registerStats(f, 100 << 20, 90 << 20, 90 << 20);
        try (Check.World world = new Check.World(System.getProperty("world").split(" "))) {
            want("linked", droid.shell.link(String.valueOf(world.ask("pair")), "127.0.0.1:" + world.port).optBoolean("ok"));
            g.onShow(new Bundle(), BOTH);
            want("nothing to press before there is a picture", !reads(glass, "To my PC"));
            g.onHandleScreenshot(null);
            want("an app forbids it: he says so, and there is nothing to send", reads(glass, "doesn't let anybody") && !reads(glass, "To my PC") && reads(glass, "Close"));
            g.onHide();
            g.onShow(new Bundle(), BOTH);
            g.onHandleScreenshot(screen(0xff000000));
            want("one black field is the same", reads(glass, "doesn't let anybody"));
            g.onHide();
            g.onShow(new Bundle(), 0);
            want("no picture was asked for", reads(glass, "Hold Home once more"));
            g.onHide();

            android.graphics.Bitmap b = screen(0xff336699);
            g.onShow(new Bundle(), BOTH);
            g.onHandleScreenshot(b);
            want("he asks, and nothing has gone anywhere", reads(glass, "Send this picture?") && droid.shell.jobs.list(0).length() == 0);
            File open = new File(app.getCacheDir(), "open");
            want("nothing was written down", open.list() == null || open.list().length == 0);
            press(glass, "Close");
            g.onHide();
            want("closed: nothing happens", droid.shell.jobs.list(0).length() == 0 && (open.list() == null || open.list().length == 0));

            g.onShow(new Bundle(), BOTH);
            g.onHandleScreenshot(b);
            press(glass, "To my PC");
            want("he says where it goes", reads(glass, "On its way to your PC."));
            g.onHide();
            want("it is there", until(() -> {
                org.json.JSONArray there = droid.shell.look("/look/list?at=box%3A%2FDocuments%2FLegion", 10).optJSONArray("items");
                for (int i = 0; there != null && i < there.length(); i++) if (there.optJSONObject(i).optString("name").matches("Thor 20\\d\\d-.*\\.png")) return true;
                return false;
            }, 20));
            want("and nothing of it is left here", until(() -> open.list() == null || open.list().length == 0, 5));
            android.app.NotificationManager m = app.getSystemService(android.app.NotificationManager.class);
            want("nobody has the app open: he tells when it has arrived", until(() -> {
                for (android.service.notification.StatusBarNotification x : m.getActiveNotifications()) if (String.valueOf(x.getNotification().extras.getCharSequence(Notification.EXTRA_TEXT)).equals("It's on your PC now.")) return true;
                return false;
            }, 20));

            g.onShow(new Bundle(), BOTH);
            g.onHandleScreenshot(b);
            press(glass, "Choose a folder");
            ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
            idle(0);
            RoboWebMessagePort p = page(main.get().sheet);
            ask(p, "hello");
            JSONObject o = offer(p);
            want("the page gets it like something shared", o.optJSONArray("files").optJSONObject(0).optString("kind"), "picture");
            want("they don't want to: gone", ask(p, "refuse", "id", o.optString("id")).optBoolean("ok") && until(() -> open.list().length == 0, 5));

            shadowOf(app.getSystemService(android.app.role.RoleManager.class)).addAvailableRole(android.app.role.RoleManager.ROLE_ASSISTANT);
            while (shadowOf(main.get()).getNextStartedActivity() != null);
            want("the way to Android's settings", ask(p, "assistant").optBoolean("ok") && shadowOf(main.get()).getNextStartedActivity().getAction().equals(android.provider.Settings.ACTION_VOICE_INPUT_SETTINGS));
            want("not chosen yet", droid.shell.state().optJSONObject("set").optBoolean("hold"), false);
            main.pause().stop();
            shadowOf(app.getSystemService(android.app.role.RoleManager.class)).addHeldRole(android.app.role.RoleManager.ROLE_ASSISTANT);
            main.restart().start().resume();
            want("chosen: the page knows when the owner comes back", until(() -> droid.shell.state().optJSONObject("set").optBoolean("hold") && droid.shell.state().optJSONObject("can").optBoolean("hold"), 5));
            main.pause().stop().destroy();
            idle(0);
            droid.shell.unlink();
        } finally {
            Line.alone = false;
            Robolectric.buildService(Carry.class).create().destroy();
        }
        want("his heads", Glass.pose(0, -1) + " " + Glass.pose(200, -1) + " " + Glass.pose(1000, -1) + " " + Glass.pose(260 + 3300, -1) + " " + Glass.pose(1000, 50), "0 1 2 3 4");
    }

    /** What it looks like, drawn by Android's own code: glass-*.png beside the results. */
    @Test @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE) public void heldToLookAt() throws Exception {
        File in = new File("/work/screen.png");
        android.graphics.Bitmap below = in.isFile() ? android.graphics.BitmapFactory.decodeFile(in.getPath()) : null;
        if (below == null) {
            below = android.graphics.Bitmap.createBitmap(1920, 1080, android.graphics.Bitmap.Config.ARGB_8888);
            android.graphics.Canvas c = new android.graphics.Canvas(below);
            android.graphics.Paint p = new android.graphics.Paint();
            p.setShader(new android.graphics.LinearGradient(0, 0, 1920, 1080, 0xff2a6f97, 0xffd98c5f, android.graphics.Shader.TileMode.CLAMP));
            c.drawPaint(p);
        }
        int n = 0;
        for (String what : new String[] {"ask", "no", "sent", "unlinked"}) {
            Glass g = new Glass(new android.view.ContextThemeWrapper(app, R.style.Legion), new Glass.Hand() {
                @Override public void send(String to) { }

                @Override public void open() { }

                @Override public void close() { }
            });
            g.begin(!what.equals("unlinked"));
            if (what.equals("no")) g.say(R.string.held_no);
            if (what.equals("ask") || what.equals("sent")) g.show(below);
            android.graphics.Bitmap out = android.graphics.Bitmap.createBitmap(1920, 1080, android.graphics.Bitmap.Config.ARGB_8888);
            android.graphics.Canvas c = new android.graphics.Canvas(out);
            c.drawBitmap(below, null, new android.graphics.RectF(0, 0, 1920, 1080), null);
            org.robolectric.shadows.ShadowSystemClock.advanceBy(Duration.ofMillis(900));
            if (what.equals("sent")) {
                g.go("box:");
                org.robolectric.shadows.ShadowSystemClock.advanceBy(Duration.ofMillis(520));
            }
            g.measure(android.view.View.MeasureSpec.makeMeasureSpec(1920, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(1080, android.view.View.MeasureSpec.EXACTLY));
            g.layout(0, 0, 1920, 1080);
            g.draw(c);
            try (FileOutputStream f = new FileOutputStream("/work/glass-" + ++n + "-" + what + ".png")) {
                out.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, f);
            }
            want("the step of stone is there: " + what, out.getPixel(1900, 1075) == 0xff09070b);
        }

        // the sign on this screen while somebody sees it: at first, then only the eye
        org.robolectric.shadows.ShadowSettings.setCanDrawOverlays(true);
        android.graphics.Bitmap out = android.graphics.Bitmap.createBitmap(1920, 1080, android.graphics.Bitmap.Config.ARGB_8888);
        android.graphics.Canvas c = new android.graphics.Canvas(out);
        c.drawBitmap(below, null, new android.graphics.RectF(0, 0, 1920, 1080), null);
        Mark mark = Mark.show(app, "your PC", () -> { });
        for (int i = 0; i < 2; i++) {
            WindowManager.LayoutParams at = (WindowManager.LayoutParams) mark.getLayoutParams();
            mark.layout(0, 0, at.width, at.height);
            c.save();
            c.translate((1920 - at.width) / 2f, at.y + i * 200);
            mark.draw(c);
            c.restore();
            want("the sign is dark behind its eye", android.graphics.Color.red(out.getPixel((1920 - at.width) / 2 + at.width - at.height / 5, at.y + i * 200 + at.height / 2)) < 90);
            idle(7000);
        }
        mark.gone();
        try (FileOutputStream f = new FileOutputStream("/work/glass-5-sign.png")) {
            out.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, f);
        }
    }

    @Test public void newsAndTile() throws Exception {
        android.app.NotificationManager m = app.getSystemService(android.app.NotificationManager.class);
        News.tell(app, "e1", "The mother box asks", "Delete holiday.mp4?");
        News.tell(app, "e1", "The mother box asks", "And this one?");
        want("one about the same", m.getActiveNotifications().length, 1);
        Notification n = m.getActiveNotifications()[0].getNotification();
        want("private on the lock screen", n.visibility == Notification.VISIBILITY_PRIVATE && !n.publicVersion.extras.toString().contains("this one") && n.extras.getCharSequence(Notification.EXTRA_TEXT).toString().equals("And this one?"));
        want("nobody else can bend where it leads", (shadowOf(n.contentIntent).getFlags() & android.app.PendingIntent.FLAG_IMMUTABLE) != 0);
        News.untell(app);
        want("gone when they look", m.getActiveNotifications().length, 0);
        for (String f : new String[] {"tap", "thud", "stamp", "tear", "crackle", "pulse"}) want("felt: " + f, Feel.like(f, app.getSystemService(android.os.Vibrator.class)) != null);
        Wake w = Robolectric.setupService(Wake.class);
        w.onClick();
        want("the tile says what happened", Check.until(() -> {
            idle(0);
            String t = org.robolectric.shadows.ShadowToast.getTextOfLatestToast();
            return t != null && t.contains("I don't know yet how to wake");
        }, 5));
    }

    static android.view.MotionEvent touch(int flags) {
        return android.view.MotionEvent.obtain(0, 0, 0, 1, new android.view.MotionEvent.PointerProperties[] {new android.view.MotionEvent.PointerProperties()}, new android.view.MotionEvent.PointerCoords[] {new android.view.MotionEvent.PointerCoords()}, 0, 0, 1, 1, 0, 0, 0, flags);
    }

    @Test public void covered() throws Exception {
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        RoboWebMessagePort p = page(main.get().sheet);
        ask(p, "hello");
        want("a touch through another app's window arrives, for looking", main.get().sheet.onFilterTouchEventForSecurity(touch(android.view.MotionEvent.FLAG_WINDOW_IS_OBSCURED)));
        for (String what : new String[] {"copy", "again", "give", "link", "unlink", "forget"}) want("but nothing of weight comes of it: " + what, ask(p, what, "id", "x", "to", "box:").optString("problem"), "covered");
        want("nor an errand", ask(p, "call", "method", "POST", "path", "/errand").optString("problem"), "covered");
        want("a list does", !ask(p, "call", "method", "GET", "path", "/look/list?at=go:").optString("problem").equals("covered"));
        droid.shell.key("a", "key", true);
        droid.shell.key("a", "key", false);
        want("a button counts", !ask(p, "give", "id", "x", "to", "box:").optString("problem").equals("covered"));
        main.get().sheet.onFilterTouchEventForSecurity(touch(android.view.MotionEvent.FLAG_WINDOW_IS_OBSCURED));
        main.get().sheet.onFilterTouchEventForSecurity(touch(0));
        want("and the next free touch", !ask(p, "give", "id", "x", "to", "box:").optString("problem").equals("covered"));
        main.pause().stop().destroy();
        idle(0);
    }

    /** Nothing is carried any more, and the service that was asked for came and went: for the next test all is as before. */
    private void rested() {
        droid.carry(0, "", -1);
        Robolectric.buildService(Carry.class).create().startCommand(0, 1).destroy();
        while (shadowOf(app).getNextStartedService() != null);
    }

    /** As Android hands over what became of its question. Nothing in it: it went away by itself. */
    private static void answer(android.app.Activity a, int request, Intent what) {
        org.robolectric.util.ReflectionHelpers.callInstanceMethod(android.app.Activity.class, a, "dispatchRequestPermissionsResult", org.robolectric.util.ReflectionHelpers.ClassParameter.from(int.class, request), org.robolectric.util.ReflectionHelpers.ClassParameter.from(Intent.class, what));
    }

    /** Whether Legion may show notifications: it's asked after the first copy, however short, and it only counts when somebody has answered. */
    @Test public void question() throws Exception {
        droid.carry(1, "tiny.txt", -1);
        droid.carry(0, "", -1);                         // over before there is a page
        idle(0);
        want("not asked without a page", droid.kept("notify"), "");
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        ShadowActivity s = shadowOf(main.get());
        ShadowActivity.PermissionsRequest first = s.getLastRequestedPermission();
        want("asked as soon as there is one", first != null && first.requestedPermissions[0].equals("android.permission.POST_NOTIFICATIONS"));
        answer(main.get(), first.requestCode, null);
        want("taken away unseen: it doesn't count as asked", droid.kept("notify"), "");
        main.pause().resume();
        ShadowActivity.PermissionsRequest second = s.getLastRequestedPermission();
        want("asked again the next time the page is there", second != first);
        main.pause().resume();
        want("never twice at the same time", s.getLastRequestedPermission() == second);
        answer(main.get(), second.requestCode, new Intent().putExtra("android.content.pm.extra.REQUEST_PERMISSIONS_NAMES", second.requestedPermissions).putExtra("android.content.pm.extra.REQUEST_PERMISSIONS_RESULTS", new int[] {android.content.pm.PackageManager.PERMISSION_DENIED}));
        droid.carry(1, "more.txt", -1);
        idle(0);
        main.pause().resume();
        want("no is no", s.getLastRequestedPermission() == second && droid.kept("notify").equals("answered"));
        rested();
        main.pause().stop().destroy();
        idle(0);
    }

    /** The first version wrote "asked" before anybody had seen the question. */
    @Test public void questionOfTheFirstVersion() throws Exception {
        droid.keep("notify", "asked");
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        droid.carry(1, "tiny.txt", -1);
        idle(0);
        want("asked once more", shadowOf(main.get()).getLastRequestedPermission() != null);
        rested();
        main.pause().stop().destroy();
        idle(0);
    }

    /** Android lets the app delete what it once brought, and what came with the right to write. The app may only clear away its own halves. */
    @Test public void whatIsTheOwners() throws Exception {
        Robolectric.setupContentProvider(Gallery.class, "gallery");
        Downloads list = Robolectric.setupContentProvider(Downloads.class, "media");
        Gallery.deleted = 0;
        Store s = new Store(app);
        String half = s.begin("half.bin", false, false), whole = s.begin("whole.bin", false, false);
        want("a whole one", s.finish(whole, "whole.bin", 0) + " " + list.rows.size(), "whole.bin 2");
        s.drop(whole);
        s.drop("content://gallery/holiday");
        want("whatever address it's asked to clear away: nothing whole goes, nobody else's", list.rows.size() + " " + Gallery.deleted, "2 0");
        app.getSharedPreferences("halves", Context.MODE_PRIVATE).edit().putString("refs", whole + "\n" + half).commit();       // the app ended before it was noted that one became whole
        s = new Store(app);
        s.drop(whole);
        s.drop(half);
        want("after a new start only the half goes", list.rows.keySet().toString(), "[2]");

        // shared without a length, and there is no room to write it down
        File open = new File(app.getCacheDir(), "open");
        want("no room", !open.exists() && open.createNewFile());
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        RoboWebMessagePort p = page(main.get().sheet);
        ask(p, "hello");
        main.newIntent(new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://gallery/closed")));
        idle(0);
        Thread.sleep(300);
        idle(0);
        want("it says so", heard(p).stream().anyMatch(m -> m.optString("on").equals("words") && m.optJSONObject("with").optString("words").equals("Legion can't read what was shared.")));
        want("and the original is still there", Gallery.deleted, 0);
        want("", open.delete());
        main.pause().stop().destroy();
        idle(0);
    }

    /** At the start old halves go, also where Android takes no condition for that. Nothing whole goes with them. */
    @Test public void oldHalves() throws Exception {
        Downloads list = Robolectric.setupContentProvider(Downloads.class, "media");
        list.strict = true;
        String own = "Download/Legion/";
        list.row(own, 1, 1000);
        list.row(own, 0, 1000);
        list.row(own, 1, 1000);
        list.row("Download/", 1, 1000);
        Store s = new Store(app);
        s.begin("new.bin", false, false);
        list.rows.get(5L).put("date_added", 1000L);     // the clock was set back right after the start
        s.sweep(java.util.Collections.singleton("content://media/external/downloads/3"));
        want("only the old half goes: not a whole one, not one that is gone on with, not one elsewhere, not one that was begun just now", list.rows.keySet().toString(), "[2, 3, 4, 5]");
        list.row(own + "Workshop/", 1, 1000);
        String work = s.begin("shot.png", false, true);
        want("what a Claude sent for its work has a folder of its own, and the gallery leaves that one out", list.rows.get(7L).getAsString("relative_path") + " " + new File(android.os.Environment.getExternalStorageDirectory(), own + "Workshop/.nomedia").isFile(), "Download/Legion/Workshop/ true");
        want("and there it's known under the same address as everywhere", work, "content://media/external/downloads/7");
        list.rows.get(7L).put("date_added", 1000L);
        s.sweep(java.util.Collections.emptySet());
        want("old halves go there, too, and what was just begun stays", list.rows.keySet().toString(), "[2, 4, 5, 7]");
    }

    @Test public void sharedAgainFromRecents() throws Exception {
        Robolectric.setupContentProvider(Gallery.class, "gallery");
        Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://gallery/holiday")).addFlags(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY);
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class, i));
        idle(0);
        Thread.sleep(300);
        RoboWebMessagePort p = page(main.get().sheet);
        ask(p, "hello");
        Thread.sleep(500);
        idle(0);
        want("out of the recent apps: what was shared last week doesn't come again", heard(p).stream().noneMatch(m -> m.optString("on").equals("shared")));
        main.pause().stop().destroy();
        idle(0);
    }

    @Test public void provider() throws Exception {
        Give give = Robolectric.setupContentProvider(Give.class, Give.NAME);
        File f = new File(app.getCacheDir(), "open/0123456789abcdef/a b.txt");
        want("a file to give", f.getParentFile().mkdirs());
        try (FileOutputStream out = new FileOutputStream(f)) {
            out.write(65);
        }
        String base = "content://" + Give.NAME + "/";
        want("the right one", give.openFile(Uri.parse(base + "0123456789abcdef/a%20b.txt"), "r").getStatSize(), 1);
        for (String bad : new String[] {"0123456789abcdef/..%2F..%2F..%2Fshared_prefs%2Flegion.xml", "../shared_prefs/legion.xml", "0123456789abcdef/../../../shared_prefs/legion.xml", "%2e%2e/%2e%2e", "0123456789abcdef", "0123456789abcdef/a b.txt/x", "x/a b.txt", "0123456789ABCDEF/a b.txt", ""}) {
            boolean no = false;
            try {
                give.openFile(Uri.parse(base + bad), "r");
            } catch (java.io.FileNotFoundException e) {
                no = true;
            }
            want("not given: " + bad, no);
        }
        for (String mode : new String[] {"w", "rw", "rwt", "wa"}) {
            boolean no = false;
            try {
                give.openFile(Uri.parse(base + "0123456789abcdef/a%20b.txt"), mode);
            } catch (java.io.FileNotFoundException e) {
                no = true;
            }
            want("never to be written: " + mode, no);
        }
        android.content.pm.ProviderInfo i = app.getPackageManager().getProviderInfo(new android.content.ComponentName(app, Give.class), 0);
        want("closed to others", !i.exported && i.grantUriPermissions);
    }

    // ---------------------------------------------------------------- a true update from number 1 to number 2

    /** Reads files as Android 13 does it (PackageManager.getPackageArchiveInfo of android13-release, word for word): its signer it tells only to who asks in the old way, too. */
    @org.robolectric.annotation.Implements(className = "android.app.ApplicationPackageManager", isInAndroidSdk = false)
    public static class Reads extends org.robolectric.shadows.ShadowApplicationPackageManager {
        @org.robolectric.annotation.Implementation @Override protected android.content.pm.PackageInfo getPackageArchiveInfo(String path, int flags) {
            return read(path, flags);
        }

        @SuppressWarnings("deprecation")
        static android.content.pm.PackageInfo read(String path, int flags) {
            try {
                android.content.pm.PackageParser.Package p = new android.content.pm.PackageParser().parsePackage(new File(path), 0, false);
                if ((flags & android.content.pm.PackageManager.GET_SIGNATURES) != 0) android.content.pm.PackageParser.collectCertificates(p, false);
                android.content.pm.PackageInfo i = android.content.pm.PackageParser.generatePackageInfo(p, null, flags, 0, 0, null, android.content.pm.pkg.FrameworkPackageUserState.DEFAULT);
                if (i.signingInfo != null) shadowOf(i.signingInfo).setSignatures(p.mSigningDetails.signatures);          // Robolectric's own stand-in for it is empty
                return i;
            } catch (android.content.pm.PackageParser.PackageParserException e) {
                System.out.println("      Android: " + e.getMessage());
                return null;
            }
        }
    }

    /** Android maps the file into memory to look at every byte of it. Here it is simply read. */
    @org.robolectric.annotation.Implements(className = "android.util.apk.MemoryMappedFileDataSource", isInAndroidSdk = false)
    public static class Mapped {
        private java.io.FileDescriptor file;
        private long from, size;

        @org.robolectric.annotation.Implementation protected void __constructor__(java.io.FileDescriptor file, long from, long size) {
            this.file = file;
            this.from = from;
            this.size = size;
        }

        @org.robolectric.annotation.Implementation protected long size() {
            return size;
        }

        @org.robolectric.annotation.Implementation protected void feedIntoDataDigester(@org.robolectric.annotation.ClassName("android.util.apk.DataDigester") Object to, long offset, int n) throws java.io.IOException {
            java.nio.ByteBuffer b = java.nio.ByteBuffer.allocate(n);
            java.nio.channels.FileChannel c = new java.io.FileInputStream(file).getChannel();
            while (b.hasRemaining() && c.read(b, from + offset + b.position()) > 0);
            b.flip();
            try {
                java.lang.reflect.Method m = Class.forName("android.util.apk.DataDigester", false, Robo.class.getClassLoader()).getMethod("consume", java.nio.ByteBuffer.class);
                m.setAccessible(true);
                m.invoke(to, b);
            } catch (ReflectiveOperationException e) {
                throw new java.io.IOException(e);
            }
        }
    }

    /** Android's installer, with the rules of android13-release (PackageInstallerSession.computeUserActionRequirement, SilentUpdatePolicy): who may renew what without a question. */
    @org.robolectric.annotation.Implements(android.content.pm.PackageInstaller.Session.class)
    public static class Session extends org.robolectric.shadows.ShadowPackageInstaller.ShadowSession {
        static final List<String> said = new ArrayList<>();
        static boolean full;
        static android.content.pm.PackageInstaller.SessionParams params;
        private final java.io.ByteArrayOutputStream got = new java.io.ByteArrayOutputStream();
        private long size;

        @org.robolectric.annotation.Implementation protected java.io.OutputStream openWrite(String name, long at, long size) throws java.io.IOException {
            if (full) throw new java.io.IOException("ENOSPC");
            this.size = size;
            return got;
        }

        @org.robolectric.annotation.Implementation protected void fsync(java.io.OutputStream out) { }

        @org.robolectric.annotation.Implementation @Override protected void commit(android.content.IntentSender to) {
            Context c = RuntimeEnvironment.getApplication();
            Intent in = new Intent().putExtra(android.content.pm.PackageInstaller.EXTRA_SESSION_ID, 1);
            int status = android.content.pm.PackageInstaller.STATUS_SUCCESS;
            String why = "";
            try {
                File f = File.createTempFile("session", ".apk");
                java.nio.file.Files.write(f.toPath(), got.toByteArray());
                int flags = android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES;
                android.content.pm.PackageInfo its = Reads.read(f.getPath(), flags | android.content.pm.PackageManager.GET_SIGNATURES), own = c.getPackageManager().getPackageInfo(c.getPackageName(), flags);
                boolean itself = its != null && its.packageName.equals(own.packageName), asks = params.requireUserAction != android.content.pm.PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED
                        || c.checkSelfPermission("android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION") != android.content.pm.PackageManager.PERMISSION_GRANTED || !itself || !c.getPackageManager().canRequestPackageInstalls() || its.applicationInfo.targetSdkVersion < 30;
                if (its == null || got.size() != size) {
                    status = android.content.pm.PackageInstaller.STATUS_FAILURE_INVALID;
                    why = "INSTALL_PARSE_FAILED_NO_CERTIFICATES";
                } else if (asks) status = android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION;
                else if (!java.util.Arrays.equals(its.signingInfo.getApkContentsSigners(), own.signingInfo.getApkContentsSigners())) {
                    status = android.content.pm.PackageInstaller.STATUS_FAILURE_CONFLICT;
                    why = "INSTALL_FAILED_UPDATE_INCOMPATIBLE";
                } else if (its.getLongVersionCode() < own.getLongVersionCode()) {
                    status = android.content.pm.PackageInstaller.STATUS_FAILURE;
                    why = "INSTALL_FAILED_VERSION_DOWNGRADE";
                }
                if (status == android.content.pm.PackageInstaller.STATUS_SUCCESS) installed(c, its);
                if (status == android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION) in.putExtra(Intent.EXTRA_INTENT, new Intent("android.content.pm.action.CONFIRM_INSTALL"));
                said.add(status + " " + why);
                to.sendIntent(c, 0, in.putExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, status).putExtra(android.content.pm.PackageInstaller.EXTRA_STATUS_MESSAGE, why), null, null);
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        }
    }

    @org.robolectric.annotation.Implements(android.content.pm.PackageInstaller.class)
    public static class Installs extends org.robolectric.shadows.ShadowPackageInstaller {
        @org.robolectric.annotation.Implementation @Override protected int createSession(android.content.pm.PackageInstaller.SessionParams params) throws java.io.IOException {
            Session.params = params;
            return super.createSession(params);
        }
    }

    /** What Android knows about the version that is there. */
    private static void installed(Context c, android.content.pm.PackageInfo its) {
        android.content.pm.PackageInfo own = shadowOf(c.getPackageManager()).getInternalMutablePackageInfo(c.getPackageName());
        own.setLongVersionCode(its.getLongVersionCode());
        own.versionName = its.versionName;
        own.signingInfo = its.signingInfo;
    }

    /** The PC has this file as that number. */
    private void offers(Check.World w, int number, String file) throws Exception {
        w.ask("fresh", "number", number, "file", file);
        want("the PC is back", until(() -> droid.shell.state().optBoolean("online"), 20));
    }

    private JSONObject version() {
        return droid.shell.state().optJSONObject("version");
    }

    private void exit(String process, int reason, int importance, long at) {
        shadowOf(app.getSystemService(android.app.ActivityManager.class)).addApplicationExitInfo(org.robolectric.shadows.ShadowActivityManager.ApplicationExitInfoBuilder.newBuilder()
                .setProcessName(process).setReason(reason).setImportance(importance).setTimestamp(at).build());
    }

    /** What Android says of how this app has ended before, and what the app has noted itself. */
    @Test public void ended() throws Exception {
        idle(100000);
        long now = System.currentTimeMillis();
        String me = app.getPackageName();
        exit(me, android.app.ApplicationExitInfo.REASON_CRASH_NATIVE, 100, now - 50000);
        want("what was there before anybody looked is old", droid.broke().length(), 0);
        exit(me, android.app.ApplicationExitInfo.REASON_ANR, 100, now - 5000);
        exit(me, android.app.ApplicationExitInfo.REASON_LOW_MEMORY, 400, now - 4000);          // in the background: that is as it should be
        exit(me, android.app.ApplicationExitInfo.REASON_LOW_MEMORY, 125, now - 3000);
        exit(me + ":hold", android.app.ApplicationExitInfo.REASON_CRASH_NATIVE, 100, now - 2000);
        exit(me, android.app.ApplicationExitInfo.REASON_USER_REQUESTED, 100, now - 1000);
        want("frozen, and ended for want of memory while it was in use", Check.each(droid.broke()).stream().map(b -> b.optString("why")).sorted().toList(), "[frozen, memory]");
        want("each only once", droid.broke().length(), 0);
        exit(me, android.app.ApplicationExitInfo.REASON_ANR, 100, now + 86400000);          // the clock has been wrong since, or it was then
        want("one that lies ahead of the clock", droid.broke().length(), 1);
        want("that one only once, too", droid.broke().length(), 0);
        exit(me, android.app.ApplicationExitInfo.REASON_ANR, 100, now - 500);
        want("and what comes after it", droid.broke().length(), 1);
        Slips.note(App.broke(app), new NullPointerException("Maria"), now);
        want("and what broke in the app itself", droid.broke().optJSONObject(0).optString("error") + " " + App.broke(app).exists(), "NullPointerException false");
    }

    /** The app's process is over, and Android starts a new one. */
    private void anew() throws Exception {
        java.lang.reflect.Field f = App.class.getDeclaredField("droid");
        f.setAccessible(true);
        f.set(app, null);
        droid = app.droid();
        idle(0);
    }

    @Test @Config(shadows = {Reads.class, Mapped.class, Installs.class, Session.class}) public void renews() throws Exception {
        Line.alone = true;
        Session.said.clear();
        Session.full = false;
        android.content.pm.PackageManager m = app.getPackageManager();
        installed(app, Reads.read("/work/one.apk", android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES | android.content.pm.PackageManager.GET_SIGNATURES));
        anew();
        // a "normal" right: Android gives it to whoever has it in the manifest, when it is put on (core/res/AndroidManifest.xml)
        String silent = "android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION";
        want("the right to be renewed without a question is asked for", java.util.Arrays.asList(m.getPackageInfo(app.getPackageName(), android.content.pm.PackageManager.GET_PERMISSIONS).requestedPermissions).contains(silent));
        shadowOf(app).grantPermissions(silent);
        want("number 1 is there", version().optInt("number") + " " + version().optString("date") + version().optString("new"), "1 2026-12-29[]");
        want("its signer is told only in the old way", Reads.read("/work/two.apk", android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES).signingInfo == null);
        want("Android's own eyes on the file: ours and newer", Put.fits(app, new File("/work/two.apk"), 2), "");
        want("not the number that was said", !Put.fits(app, new File("/work/two.apk"), 3).isEmpty());
        for (String f : new String[] {"one", "two-theirs", "two-changed", "two-other", "nothing"}) want("not this one: " + f, !Put.fits(app, new File("/work/" + f + ".apk"), f.equals("one") ? 1 : 2).isEmpty());

        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        RoboWebMessagePort up = page(main.get().sheet);
        try (Check.World w = new Check.World(System.getProperty("world").split(" "))) {
            want("linked", ask(up, "link", "code", (String) w.ask("pair"), "at", "127.0.0.1:" + w.port).optBoolean("ok") && until(() -> droid.shell.state().optBoolean("online"), 10));
            org.robolectric.shadows.ShadowStatFs.registerStats(app.getCacheDir(), 1 << 20, 1 << 19, 1 << 19);
            for (String f : new String[] {"two-theirs", "two-changed", "two-other"}) {
                offers(w, 2, "/work/" + f + ".apk");
                JSONObject r = ask(up, "update", "what", "look");
                want("the PC hands out something else: " + f + ", " + r.optString("words"), !r.optBoolean("ok") && r.optString("words").contains("thrown away") && until(() -> droid.fresh().list().length == 0, 10));       // the app may just be fetching it by itself, too
            }
            offers(w, 2, "/work/two.apk");
            org.robolectric.shadows.ShadowStatFs.registerStats(app.getCacheDir(), 1 << 20, 5000, 5000);
            want("20 MB are left on the Thor", ask(up, "update", "what", "look").optString("words"), "There isn't enough room here for the new version.");
            org.robolectric.shadows.ShadowStatFs.registerStats(app.getCacheDir(), 1 << 20, 1 << 19, 1 << 19);
            JSONObject r = ask(up, "update", "what", "look");
            want("the right one: " + r.optString("words"), r.optBoolean("ok") && version().optString("step").equals("ready"));

            // Android wants to hear it from the owner once
            shadowOf(m).setCanRequestPackageInstalls(false);
            while (shadowOf(main.get()).getNextStartedActivity() != null);
            ask(up, "update", "what", "now");
            idle(0);
            ShadowActivity.IntentForResult page = shadowOf(main.get()).getNextStartedActivityForResult();
            want("Android's page for that", page.intent.getAction() + " " + page.intent.getData(), "android.settings.MANAGE_UNKNOWN_APP_SOURCES package:org.resurgam.legion");
            want("nothing went in", Session.said.isEmpty());
            shadowOf(main.get()).receiveResult(page.intent, android.app.Activity.RESULT_CANCELED, null);
            idle(0);
            want("not allowed there: it waits", version().optString("step").equals("ready") && Session.said.isEmpty());

            // they leave. In a minute Android asks
            JSONObject[] none = new JSONObject[1];
            main.pause().stop();
            idle(0);
            android.app.job.JobInfo job = app.getSystemService(android.app.job.JobScheduler.class).getAllPendingJobs().get(0);
            want("Android is to ask in a minute", job.getService().getShortClassName() + " " + job.getMinLatencyMillis(), ".Quiet 60000");
            quiet();
            want("not allowed, nobody there to ask: nothing", Session.said.isEmpty());
            shadowOf(m).setCanRequestPackageInstalls(true);
            main.start().resume();
            idle(0);
            quiet();
            want("somebody is there again: nothing", Session.said.isEmpty());
            main.pause().stop();
            idle(0);
            Session.full = true;
            quiet();
            want("no room for it in Android: it waits, and says so", version().optString("step") + version().optString("words"), "readyAndroid didn't take the new version. It's tried again later.");
            Session.full = false;
            quiet();
            want("it's quiet: it goes in without a question", String.valueOf(Session.said), "[0 ]");
            want("asked for without one", Session.params.requireUserAction, android.content.pm.PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        }
        // Android has ended the app and tells the new one
        main.destroy();
        shadowOf(app).clearNextStartedActivities();
        android.app.NotificationManager n = app.getSystemService(android.app.NotificationManager.class);
        n.cancelAll();
        new Put().onReceive(app, new Intent(Intent.ACTION_MY_PACKAGE_REPLACED));
        want("nobody was looking: not a word", n.getActiveNotifications().length + " " + shadowOf(app).getNextStartedActivity(), "0 null");
        anew();
        want("number 2, still linked", version().optInt("number") + " " + droid.shell.state().optBoolean("linked"), "2 true");
        want("says once what's new", version().optJSONArray("new").length(), 1);
        want("and the file is gone", until(() -> droid.fresh().list().length == 0, 3));
        droid.shell.fresh.read();
        anew();
        want("once", version().optJSONArray("new").length(), 0);

        // Android has ended the app over the switch, and it goes in before a screen is up again: it comes back, or says that it's new
        droid.put(new File("/work/two.apk"), true);
        new Put().onReceive(app, new Intent(Intent.ACTION_MY_PACKAGE_REPLACED));
        Notification said = n.getActiveNotifications()[0].getNotification();
        want("somebody was looking: said", said.extras.getCharSequence(Notification.EXTRA_TITLE) + ". " + said.extras.getCharSequence(Notification.EXTRA_TEXT), "Legion is new. Open it.");
        want("and it tries to come back by itself", shadowOf(app).getNextStartedActivity().getComponent().getShortClassName(), ".Main");
        new Put().onReceive(app, new Intent(Intent.ACTION_MY_PACKAGE_REPLACED));
        want("only once", shadowOf(app).getNextStartedActivity() == null);

        // Android asks after all, or doesn't take it
        ActivityController<Main> again = up(Robolectric.buildActivity(Main.class));
        idle(0);
        want("they look: what was said goes", n.getActiveNotifications().length, 0);
        Intent ask = new Intent("android.content.pm.action.CONFIRM_INSTALL");
        while (shadowOf(again.get()).getNextStartedActivity() != null);
        new Put().onReceive(app, new Intent(Put.SAID).putExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION).putExtra(Intent.EXTRA_INTENT, ask));
        idle(0);
        Intent shown = shadowOf(again.get()).getNextStartedActivity();
        want("Android's own question is shown", shown == null ? "" : shown.getAction(), ask.getAction());
        want("and it's known what is waited for", version().optString("step"), "asks");
        new Put().onReceive(app, new Intent(Put.SAID).putExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, android.content.pm.PackageInstaller.STATUS_FAILURE_ABORTED));
        want("no: it waits", version().optString("step"), "ready");
        new Put().onReceive(app, new Intent("something.else"));
        want("other words mean nothing", version().optString("step"), "ready");
        again.pause().stop().destroy();
        idle(0);
        new Put().onReceive(app, new Intent(Put.SAID).putExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION).putExtra(Intent.EXTRA_INTENT, ask));
        idle(0);
        want("nobody there to ask: said, not thrown at them", n.getActiveNotifications().length == 1 && shadowOf(app).getNextStartedActivity() == null);
        n.cancelAll();
    }

    /** The first moment of the new version: what it wants to open, and on which screen. */
    private Intent back;

    private String comes() {
        shadowOf(app).clearNextStartedActivities();
        new Put().onReceive(app, new Intent(Intent.ACTION_MY_PACKAGE_REPLACED));
        ShadowActivity.IntentForResult i = shadowOf(app).getNextStartedActivityForResult();
        if (i != null) back = i.intent;
        return i == null ? "nothing" : i.intent.getComponent().getShortClassName() + " " + ActivityOptions.fromBundle(i.options).getLaunchDisplayId();
    }

    /**
     * "Apply new update": it goes in, opens again by itself and leads back to where the owner was. Whether Android really lets it open, only a real one can say. Its rule: yes if the owner allows it
     * to lie over other apps (developer.android.com/guide/components/activities/background-starts, and ActivityStarter.shouldAbortBackgroundActivityStart of android13-release).
     */
    @Test @Config(shadows = {Reads.class, Mapped.class, Installs.class, Session.class}) public void comesBack() throws Exception {
        Line.alone = true;
        Session.said.clear();
        Session.full = false;
        installed(app, Reads.read("/work/one.apk", android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES | android.content.pm.PackageManager.GET_SIGNATURES));
        shadowOf(app).grantPermissions("android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION");
        shadowOf(app.getPackageManager()).setCanRequestPackageInstalls(true);
        org.robolectric.shadows.ShadowSettings.setCanDrawOverlays(false);
        anew();
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        ActivityController<Cave> cave = up(cave(shadowOf(main.get())));
        idle(0);
        RoboWebMessagePort p = page(main.get().sheet);
        ask(p, "hello");
        try (Check.World w = new Check.World(System.getProperty("world").split(" "))) {
            want("linked", ask(p, "link", "code", (String) w.ask("pair"), "at", "127.0.0.1:" + w.port).optBoolean("ok") && until(() -> droid.shell.state().optBoolean("online"), 10));
            org.robolectric.shadows.ShadowStatFs.registerStats(app.getCacheDir(), 1 << 20, 1 << 19, 1 << 19);
            offers(w, 2, "/work/two.apk");
            want("number 2 is here", ask(p, "update", "what", "look").optString("words"), "1.0.2 is ready.");
            want("it may not lie over other apps: then it can't come back by itself, and the page knows", !version().optBoolean("returns", true));
            while (shadowOf(main.get()).getNextStartedActivity() != null);
            ask(p, "allow", "what", "sign");
            idle(0);
            Intent there = shadowOf(main.get()).getNextStartedActivity();
            want("the way to the switch", there == null ? "" : there.getAction(), "android.settings.action.MANAGE_OVERLAY_PERMISSION");
            clear(p);
            main.pause().stop();                        // Android's page lies over the upper screen only
            idle(0);
            org.robolectric.shadows.ShadowSettings.setCanDrawOverlays(true);
            main.start().resume();
            want("switched on: the page hears of it when they are back", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("state") && m.optJSONObject("with").optJSONObject("version").optBoolean("returns")), 3));
            ask(p, "update", "what", "now");
            idle(0);
            want("it goes in without a question", String.valueOf(Session.said), "[0 ]");
        }
        main.pause().stop().destroy();                  // Android ends it, and everything that was only in its memory
        cave.pause().stop().destroy();
        want("it opens again by itself, above", comes(), ".Main " + Display.DEFAULT_DISPLAY);
        want("only once", comes(), "nothing");
        anew();
        want("the new number, still linked, and it's to open where the owner was", version().optInt("number") + " " + droid.shell.state().optBoolean("linked") + " " + version().optBoolean("open"), "2 true true");
        anew();
        want("also if they only open it later, by hand", version().optBoolean("open"));
        main = up(Robolectric.buildActivity(Main.class));
        idle(0);
        want("they had to open it themselves: nothing is promised for the next time", !version().optBoolean("proven", true));
        main.pause().stop().destroy();
        Intent own = back;
        main = up(Robolectric.buildActivity(Main.class, own));
        idle(0);
        want("it opened by itself: from now on that can be promised", version().optBoolean("proven"));
        RoboWebMessagePort q = page(main.get().sheet);
        want("the page has opened there", ask(q, "update", "what", "opened").optBoolean("ok") && !version().optBoolean("open", true));

        // they have gone on to something else while a copy held it up
        android.app.NotificationManager n = app.getSystemService(android.app.NotificationManager.class);
        cave = up(cave(shadowOf(main.get())));
        main.pause().stop();
        cave.pause().stop();
        idle(0);
        n.cancelAll();
        droid.put(new File("/work/two.apk"), true);
        want("they are in a game by now: nothing opens over it, it's only said", comes() + " " + n.getActiveNotifications().length, "nothing 1");
        want("and that it can open by itself is still known", version().optBoolean("proven"));
        n.cancelAll();
        org.robolectric.shadows.ShadowPowerManager power = shadowOf(app.getSystemService(android.os.PowerManager.class));
        power.turnScreenOn(false);
        droid.put(new File("/work/two.apk"), false);
        want("the screen goes off over that game: it goes in without a word, and nothing lies over the game afterwards", comes() + " " + n.getActiveNotifications().length, "nothing 0");
        power.turnScreenOn(true);
        main.start().resume();
        cave.start().resume();
        idle(0);
        power.turnScreenOn(false);
        main.pause().stop();
        cave.pause().stop();
        droid.put(new File("/work/two.apk"), false);
        want("the screen went off over Legion: there it is again", comes(), ".Main " + Display.DEFAULT_DISPLAY);
        app.getSharedPreferences("legion", Context.MODE_PRIVATE).edit().putString(Put.BACK, "1").commit();
        want("over 1.1.5 with the screen off, which didn't know what lay over it: only said", comes(), "nothing");
        power.turnScreenOn(true);

        // a game above, Legion only below
        main.start().resume();
        cave.start().resume();
        main.pause().stop();
        idle(0);
        droid.put(new File("/work/two.apk"), true);
        want("a game is above: it opens below, where they were", comes(), ".Main " + low);
        want("Android swallowed it this time: no promise any more until it has opened again", !version().optBoolean("proven", true));
        droid.put(new File("/work/two.apk"), true);
        ShadowDisplayManager.removeDisplay(low);
        want("that screen is gone meanwhile: on the other one", comes(), ".Main " + Display.DEFAULT_DISPLAY);
        app.getSharedPreferences("legion", Context.MODE_PRIVATE).edit().putString(Put.BACK, "1").commit();
        want("over 1.1.5, which said it another way", comes(), ".Main " + Display.DEFAULT_DISPLAY);
        cave.pause().stop().destroy();
        main.destroy();
        app.getSystemService(android.app.NotificationManager.class).cancelAll();
        idle(0);
    }

    /** What Android does when that minute is over. */
    private void quiet() throws Exception {
        org.robolectric.android.controller.ServiceController<Quiet> c = Robolectric.buildService(Quiet.class).create();
        want("Android asks", c.get().onStartJob(org.robolectric.util.ReflectionHelpers.newInstance(android.app.job.JobParameters.class)));
        want("and gets its answer", Check.until(() -> shadowOf(c.get()).getIsJobFinished(), 10));
        idle(0);
        c.destroy();
    }

    @Test public void service() {
        org.robolectric.android.controller.ServiceController<Carry> c = Robolectric.buildService(Carry.class);
        Carry.show(app, 1, "secret plans.pdf", 40);
        want("the service is started so that Android sees it", shadowOf(app).getNextStartedService() != null);
        c.create().startCommand(0, 1);
        Notification n = shadowOf(c.get()).getLastForegroundNotification();
        want("with its notification", n != null && n.extras.getCharSequence(Notification.EXTRA_TEXT).toString().equals("secret plans.pdf") && n.extras.getInt(Notification.EXTRA_PROGRESS) == 40);
        want("on the lock screen without the name", n.visibility == Notification.VISIBILITY_PRIVATE && n.publicVersion != null && !n.publicVersion.extras.toString().contains("secret"));
        want("nothing runs: it stops itself", shadowOf(c.get()).isStoppedBySelf());
        c.destroy();
    }

    @Test public void sound() throws Exception {
        byte[] hum = Check.wav(48000, 1, i -> .5 * Math.sin(i / 20.), 48000);
        Sounds s = new Sounds(path -> new java.io.ByteArrayInputStream(hum));
        s.load("hum");
        s.set(true, .7);
        s.seen(true);
        java.util.concurrent.atomic.AtomicInteger loud = new java.util.concurrent.atomic.AtomicInteger(), pieces = new java.util.concurrent.atomic.AtomicInteger();
        java.util.concurrent.atomic.AtomicReference<android.media.AudioTrack> track = new java.util.concurrent.atomic.AtomicReference<>();
        org.robolectric.shadows.ShadowAudioTrack.addAudioDataListener((t, data, format) -> {
            track.set(t);
            pieces.incrementAndGet();
            for (int i = 1; i < data.length; i += 2) loud.accumulateAndGet(Math.abs(data[i]), Math::max);
        });
        android.media.AudioManager all = app.getSystemService(android.media.AudioManager.class);
        Speaker speaker = new Speaker(all, new android.os.Handler(android.os.Looper.getMainLooper()), app.droid());
        speaker.start(s);
        want("nothing to hear: no line", track.get() == null);
        // Another app plays when ours begins, and stops 0 to 50 ms later. Android's word about it gets lost
        android.media.AudioAttributes film = new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_MEDIA).setContentType(android.media.AudioAttributes.CONTENT_TYPE_MUSIC).build();
        for (int after : new int[] {0, 12, 50}) {
            shadowOf(all).setActivePlaybackConfigurationsFor(java.util.List.of(film), false);
            s.play("p", "other" + after, "hum", 0, 1, 0, 1, true, 0);
            long from = System.nanoTime();
            loud.set(0);
            speaker.start(s);
            want("it begins at once", Check.until(() -> loud.get() > 3, 5) && System.nanoTime() - from < 1e9);
            want("another app plays: a whisper", loud.get() < 25);
            Thread.sleep(after);
            shadowOf(all).setActivePlaybackConfigurationsFor(java.util.List.of(Speaker.OURS), false);
            want("it stopped " + after + " ms later, and nobody said so: ours is no whisper for good", Check.until(() -> { idle(0); return loud.get() > 35; }, 4));
            s.hush("", 5);
            Thread.sleep(900);
        }
        s.play("p", "1", "hum", 0, 1, 0, 1, true, 0);
        speaker.start(s);
        want("it's heard", Check.until(() -> loud.get() > 30, 5));
        want("as a sound of a game: the media volume", Speaker.OURS.getVolumeControlStream(), android.media.AudioManager.STREAM_MUSIC);
        want("and nobody was asked to be quiet", shadowOf(all).getLastAudioFocusRequest() == null);
        s.seen(false);
        want("nobody looks: the line goes", Check.until(() -> track.get().getState() == android.media.AudioTrack.STATE_UNINITIALIZED, 5));
        int then = pieces.get();
        Thread.sleep(200);
        want("nothing runs any more", pieces.get(), then);
        s.seen(true);
        loud.set(0);
        speaker.start(s);
        want("they are back, and so is the loop", Check.until(() -> loud.get() > 30, 5));
        s.hush("", 20);
        Thread.sleep(900);
        then = pieces.get();
        Thread.sleep(200);
        want("hushed: it ends by itself", pieces.get(), then);
        ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
        want("the keys for the volume mean this one", main.get().getVolumeControlStream(), android.media.AudioManager.STREAM_MUSIC);
        main.pause().stop().destroy();
        idle(0);
    }

    @Test public void senses() throws Exception {
        android.hardware.SensorManager m = app.getSystemService(android.hardware.SensorManager.class);
        android.hardware.Sensor light = org.robolectric.shadows.ShadowSensor.newInstance(android.hardware.Sensor.TYPE_LIGHT);
        shadowOf(m).addSensor(light);
        List<String> told = new ArrayList<>();
        Room room = new Room(app, new android.os.Handler(android.os.Looper.getMainLooper()), what -> told.add(what.toString()));
        java.util.function.IntConsumer shine = lux -> {
            android.hardware.SensorEvent e = org.robolectric.shadows.SensorEventBuilder.newBuilder().setSensor(light).setValues(new float[] {lux}).build();
            shadowOf(m).sendSensorEventToListeners(e);
        };
        room.set(true);
        idle(0);
        told.clear();
        shine.accept(300);
        want("the lamp", told.size() == 1 && Check.json(told.get(0)).optInt("lux") == 300);
        shine.accept(320);
        want("a little brighter: nobody notices", told.size(), 1);
        shine.accept(2);
        want("the lamp goes off", told.size() == 2 && Check.json(told.get(1)).optInt("lux") == 2);
        app.sendBroadcast(new Intent(Intent.ACTION_BATTERY_CHANGED).putExtra(android.os.BatteryManager.EXTRA_SCALE, 200).putExtra(android.os.BatteryManager.EXTRA_LEVEL, 126).putExtra(android.os.BatteryManager.EXTRA_PLUGGED, 1));
        idle(0);
        JSONObject last = Check.json(told.get(told.size() - 1));
        want("on the charger", last.optInt("battery") + " " + last.optBoolean("plugged"), "63 true");
        want("and Android doesn't say whether that does anything: nobody knows", last.has("charging") + " " + last.isNull("charging"), "true true");
        shadowOf(app.getSystemService(android.os.PowerManager.class)).setCurrentThermalStatus(2);
        idle(0);
        want("it gets hot", Check.json(told.get(told.size() - 1)).optInt("heat"), 2);
        want("nobody saves the battery", Check.json(told.get(told.size() - 1)).optBoolean("saver", true), false);
        shadowOf(app.getSystemService(android.os.PowerManager.class)).setIsPowerSaveMode(true);
        app.sendBroadcast(new Intent(android.os.PowerManager.ACTION_POWER_SAVE_MODE_CHANGED));
        idle(0);
        want("now it's to be saved", Check.json(told.get(told.size() - 1)).optBoolean("saver"));
        room.set(false);
        int n = told.size();
        shine.accept(5000);
        idle(0);
        want("nobody looks: nobody listens", told.size() == n && !shadowOf(m).hasListener(room));
    }

    /** Whether current goes into the battery: in the words Android has for it, and only as long as somebody wants to know. */
    @Test public void charging() throws Exception {
        List<String> told = new ArrayList<>();
        int[] changes = {0};
        Room room = new Room(app, new android.os.Handler(android.os.Looper.getMainLooper()), new Room.Hears() {
            @Override public void sense(JSONObject what) {
                told.add(what.toString());
            }

            @Override public void power() {
                changes[0]++;
            }
        });
        want("nobody has asked yet", room.charging() == null);
        battery(android.os.BatteryManager.BATTERY_STATUS_DISCHARGING, 0, 40);
        room.line(true);
        idle(0);
        want("the line is open, and nobody looks at the cave: it's known at once, and the cave hears nothing", room.charging() + " " + told.size(), "0 0");
        StringBuilder all = new StringBuilder();
        for (int[] s : new int[][] {{android.os.BatteryManager.BATTERY_STATUS_CHARGING, 1}, {android.os.BatteryManager.BATTERY_STATUS_NOT_CHARGING, 1}, {android.os.BatteryManager.BATTERY_STATUS_FULL, 1}, {android.os.BatteryManager.BATTERY_STATUS_DISCHARGING, 1}, {android.os.BatteryManager.BATTERY_STATUS_UNKNOWN, 1}}) {
            battery(s[0], s[1], 80);
            idle(0);
            all.append(room.charging()).append(",");
        }
        want("on the charger all the time: it charges, it's held at its limit, it's full, it gives more than it gets, Android doesn't know", all.toString(), "1,0,0,0,,");
        want("only what is another answer is told on", changes[0], 4);
        battery(android.os.BatteryManager.BATTERY_STATUS_CHARGING, 1, 100);
        idle(0);
        want("at 100 % Android may still call it charging: it's only held there", room.charging(), "0");
        battery(android.os.BatteryManager.BATTERY_STATUS_CHARGING, 1, 81);
        idle(0);
        room.set(true);
        idle(0);
        want("the cave begins: it hears it without waiting for the next change", !told.isEmpty() && Check.json(told.get(0)).optBoolean("charging") && Check.json(told.get(0)).optInt("battery") == 81);
        battery(android.os.BatteryManager.BATTERY_STATUS_FULL, 1, 100);
        idle(0);
        JSONObject last = Check.json(told.get(told.size() - 1));
        want("full, and still on the charger", last.optBoolean("plugged") + " " + last.opt("charging"), "true false");
        want("what is read when somebody looks for a mistake", room.dump(), "battery 100 %, plugged in, status 5");
        room.line(false);
        want("the line is closed, the cave still wants it", room.charging(), "0");
        room.set(false);
        int n = changes[0];
        battery(android.os.BatteryManager.BATTERY_STATUS_CHARGING, 1, 40);
        idle(0);
        want("nobody wants it any more: nobody listens", room.charging() == null && changes[0] == n);
        want("the first question goes out before anybody listens: then Android is asked", droid.charging(), "1");
    }

    private void battery(int status, int plugged, int percent) {
        app.sendStickyBroadcast(new Intent(Intent.ACTION_BATTERY_CHANGED).putExtra(android.os.BatteryManager.EXTRA_SCALE, 100).putExtra(android.os.BatteryManager.EXTRA_LEVEL, percent).putExtra(android.os.BatteryManager.EXTRA_PLUGGED, plugged).putExtra(android.os.BatteryManager.EXTRA_STATUS, status));
    }

    /**
     * What stands in the file of one side. For each zone it's emptied and written anew, and here, unlike in /sys, one can look into the middle of that: then it's empty, holds half a line or only that of the first zone.
     * That alone is read again, for a moment. The line of the second zone counts at once, whatever it says.
     */
    private static String stands(Embers.Told t, String side) {
        try {
            String c = t.file(side);
            for (int n = 0; n < 50 && !(c.startsWith("2-") && c.endsWith("\n")); n++) {
                Thread.sleep(1);
                c = t.file(side);
            }
            return c;
        } catch (java.io.IOException | InterruptedException e) {
            return e.toString();
        }
    }

    /** From now on the app runs on a device with rings round its sticks. */
    private void lamps(Embers.Told t) throws Exception {
        for (Map.Entry<String, String> e : t.made.entrySet()) android.provider.Settings.System.putString(app.getContentResolver(), e.getKey(), e.getValue());
        Droid.LAMPS = t.at.getPath();
        droid = new Droid(app);
        java.lang.reflect.Field one = App.class.getDeclaredField("droid");
        one.setAccessible(true);
        one.set(app, droid);
    }

    /** The other app that colours the rings. "": it's there and may run. "stopped": as after "Force stop". "gone": taken off. */
    private void bifrost(String how) {
        String name = "com.moonbench.bifrost";
        org.robolectric.shadows.ShadowPackageManager all = shadowOf(app.getPackageManager());
        all.removePackage(name);
        if (how.equals("gone")) return;
        android.content.pm.PackageInfo i = new android.content.pm.PackageInfo();
        i.packageName = name;
        i.applicationInfo = new android.content.pm.ApplicationInfo();
        i.applicationInfo.packageName = name;
        i.applicationInfo.enabled = true;
        i.applicationInfo.flags = android.content.pm.ApplicationInfo.FLAG_INSTALLED | (how.equals("stopped") ? android.content.pm.ApplicationInfo.FLAG_STOPPED : 0);
        all.installPackage(i);
    }

    /**
     * Legion comes up beside Bifrost, the owner stops it on Android's own page, and comes back. That is how the first real try went on 2026-12-30, and nothing burned: there each of the two screens has a focus of its own.
     * What Android said there, in this order: the upper window paused, without the focus, stopped, and 106 seconds later started, resumed, with the focus. The lower one heard nothing at all and had its focus all the time.
     */
    @Test public void bifrost() throws Exception {
        String before = Droid.LAMPS, hers = "2-41:11:0:255\n";
        try {
            for (boolean each : new boolean[] {true, false}) for (String how : new String[] {"stopped", "gone"}) for (boolean later : new boolean[] {false, true}) {
                String on = (each ? "a focus for each screen" : "one focus for both") + ", " + how + (later ? " later, after \"Not now\": " : ": ");
                app.getSharedPreferences("legion", 0).edit().clear().commit();
                Embers.Told t = new Embers.Told(new File(System.getProperty("user.home"), "beside" + each + how + later));
                bifrost("");
                lamps(t);
                BooleanSupplier burns = () -> !stands(t, "l").equals(hers) && stands(t, "l").startsWith("2-") && !stands(t, "l").startsWith("2-0:0:0") && !stands(t, "r").equals(hers);
                ActivityController<Main> main = up(Robolectric.buildActivity(Main.class));
                idle(0);
                RoboWebMessagePort p = page(main.get().sheet);
                ActivityController<Cave> cave = cave(shadowOf(main.get())).create().start().postCreate(null).resume().visible();
                main.topActivityResumed(false);
                cave.topActivityResumed(true);
                if (!each) main.windowFocusChanged(false);
                cave.windowFocusChanged(true).topActivityResumed(false);
                main.topActivityResumed(true);
                if (!each) {
                    cave.windowFocusChanged(false);
                    main.windowFocusChanged(true);
                }
                idle(300);
                Thread.sleep(300);
                JSONObject fire = ask(p, "hello").optJSONObject("state").optJSONObject("set").optJSONObject("fire");
                want(on + "Bifrost is there, so ours isn't lit, the owner is asked, and the page knows why", t.file("l") + t.file("r") + fire.optBoolean("on") + fire.optBoolean("other") + fire.optBoolean("card") + " " + fire.optString("why"), "falsetruetrue other");
                ask(p, "set", "fire", Text.object("card", "seen"));
                if (!later) want("(its page in Android's settings)", ask(p, "allow", "what", "rings").optBoolean("ok"));
                for (int round = 0; round < 2; round++) {
                    main.topActivityResumed(false).pause().windowFocusChanged(false).stop();
                    idle(300);
                    bifrost(round == 0 ? how : "");
                    idle(300);
                    main.restart().start().resume().topActivityResumed(true).windowFocusChanged(true);
                    idle(0);
                    want(on + (round == 0 ? "back in Legion it burns" : "started again by the owner: over to the owner's colour"), until(round == 0 ? burns : () -> stands(t, "l").equals(hers) && stands(t, "r").equals(hers), 3));
                    fire = ask(p, "hello").optJSONObject("state").optJSONObject("set").optJSONObject("fire");
                    want(on + "and the page says so", fire.optBoolean("on") + " " + fire.optBoolean("other") + " " + fire.optString("why"), round == 0 ? "true false " : "false true other");
                }
                if (later && each && how.equals("stopped")) {       // Nothing happens to our windows, and nobody has pressed anything. It costs ten seconds, so once is enough
                    bifrost(how);
                    want(on + "stopped where none of our windows notices: it looks by itself, and burns", until(burns, 12));
                    bifrost("");
                    main.windowFocusChanged(true);
                    want("(and Bifrost is back)", until(() -> stands(t, "l").equals(hers) && stands(t, "r").equals(hers), 3));
                }
                // and without anything that happens to our windows, for a few minutes after "Show me Bifrost"
                ask(p, "allow", "what", "rings");
                bifrost(how);
                want(on + "stopped where none of our windows notices, after \"Show me Bifrost\": it burns", until(burns, 3));
                String logs = String.join("\n", org.robolectric.shadows.ShadowLog.getLogsForTag("Legion").stream().map(l -> l.msg).toArray(String[]::new));
                want(on + "from outside one can see what was the matter", logs.contains("rings: no fire, Bifrost is on this device and may colour them") && logs.contains("rings: his fire burns"));
                org.robolectric.shadows.ShadowLog.clear();
                cave.pause().stop().destroy();
                main.pause().stop().destroy();
                idle(300);
                droid.shell.fire.end();
            }
        } finally {
            Droid.LAMPS = before;
            bifrost("gone");
            idle(0);
        }
    }

    /** The Thor: each screen has a focus of its own. Whoever goes by the focus alone believes there that Legion has the buttons all the time, because the lower window never loses it. */
    @Test public void focusForEach() throws Exception {
        String before = Droid.LAMPS, hers = "2-41:11:0:255\n";
        try {
            Embers.Told t = new Embers.Told(new File(System.getProperty("user.home"), "each"));
            lamps(t);
            BooleanSupplier burns = () -> stands(t, "l").startsWith("2-") && !stands(t, "l").equals(hers) && !stands(t, "l").startsWith("2-0:0:0"), given = () -> stands(t, "l").equals(hers) && stands(t, "r").equals(hers);
            java.lang.reflect.Field front = Fire.class.getDeclaredField("front");
            front.setAccessible(true);
            java.util.Set<String> met = java.util.concurrent.ConcurrentHashMap.newKeySet();
            java.util.concurrent.atomic.AtomicBoolean looks = new java.util.concurrent.atomic.AtomicBoolean(true);

            // the start, in the order of the Thor's own log: the lower one comes up, has the buttons for 22 ms, and then the upper one again
            ActivityController<Main> main = Robolectric.buildActivity(Main.class).create().start().postCreate(null).resume().visible().topActivityResumed(true).windowFocusChanged(true);
            idle(0);
            want("it burns", until(burns, 3));
            Thread watch = new Thread(() -> {
                while (looks.get()) try {
                    synchronized (droid.shell.fire) {
                        met.add(front.getBoolean(droid.shell.fire) ? "in front" : "not in front");
                    }
                    Thread.sleep(1);
                } catch (Exception e) {
                    met.add(e.toString());
                }
            });
            watch.start();
            want("(somebody watches)", until(() -> !met.isEmpty(), 5));
            main.topActivityResumed(false);
            Thread.sleep(20);
            idle(46);
            ActivityController<Cave> cave = cave(shadowOf(main.get())).create().start().postCreate(null).resume().visible().topActivityResumed(true);
            Thread.sleep(20);
            idle(22);
            cave.topActivityResumed(false);
            idle(0);
            cave.windowFocusChanged(true);
            droid.settle();                             // one of the screens has changed just then
            idle(0);
            Thread.sleep(20);
            main.topActivityResumed(true);
            idle(300);
            for (int i = 0; i < 3; i++) {               // the lower one is touched, then the upper one
                main.topActivityResumed(false);
                idle(5);
                Thread.sleep(20);
                cave.topActivityResumed(true);
                idle(300);
                cave.topActivityResumed(false);
                idle(5);
                Thread.sleep(20);
                main.topActivityResumed(true);
                idle(300);
            }
            looks.set(false);
            watch.join();
            want("the start, and from one screen to the other: ours all the time", met.toString(), "[in front]");

            RoboWebMessagePort p = page(main.get().sheet), q = page(cave.get().sheet);
            role(p);
            role(q);
            main.topActivityResumed(false).pause().windowFocusChanged(false).stop();
            idle(300);
            want("another app is on the upper screen, and the lower one heard nothing: over to the owner's colour", until(given, 2));
            want("and it says why", droid.shell.fire.why(), "away");
            cave.topActivityResumed(true);
            idle(300);
            want("the lower one is touched, now Legion has the buttons: ours", until(burns, 3));
            cave.topActivityResumed(false);
            idle(300);
            want("the other app again", until(given, 2));
            main.restart().start().resume().topActivityResumed(true).windowFocusChanged(true);
            idle(0);
            want("back in Legion: ours", until(burns, 3));

            // the D-pad is held as an axis, and another app comes over the upper window: Android takes back keys, but not that
            main.topActivityResumed(false);
            cave.topActivityResumed(true);
            clear(p);
            cave.get().dispatchGenericMotionEvent(hat(0, 1));
            want("the list goes down", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("button") && m.optJSONObject("with").optBoolean("down")), 3));
            cave.topActivityResumed(false);
            idle(300);
            want("the lower one had the buttons, and another app takes them: the arrow is let go of", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("button") && !m.optJSONObject("with").optBoolean("down", true)), 3));

            // A text field on the upper page, while the lower screen was touched last. Android turns the keyboard down for a window that isn't on the top screen, even if it has a focus
            cave.topActivityResumed(true);
            idle(300);
            android.view.inputmethod.InputMethodManager keys = main.get().getSystemService(android.view.inputmethod.InputMethodManager.class);
            for (ShadowActivity a : new ShadowActivity[] {shadowOf(main.get()), shadowOf(cave.get())}) a.clearNextStartedActivities();
            p.postMessage(new WebMessage("{\"do\":\"focus\"}"));
            until(() -> shadowOf(main.get()).peekNextStartedActivity() != null, 2);
            Intent to = shadowOf(main.get()).getNextStartedActivity();
            want("a field on the page that isn't the top one: its window is brought there", to == null ? "" : to.getAction() + " " + to.getComponent().getShortClassName(), Droid.FOCUS + " .Main");
            keys.hideSoftInputFromWindow(main.get().sheet.getWindowToken(), 0);
            cave.topActivityResumed(false);
            main.newIntent(to).topActivityResumed(true);
            idle(0);
            want("and once it is, the keyboard comes", shadowOf(keys).isSoftInputVisible());
            keys.hideSoftInputFromWindow(main.get().sheet.getWindowToken(), 0);
            p.postMessage(new WebMessage("{\"do\":\"focus\"}"));
            until(() -> shadowOf(keys).isSoftInputVisible(), 2);
            want("a field on the top one: at once, and nothing is brought anywhere", shadowOf(keys).isSoftInputVisible() && shadowOf(main.get()).getNextStartedActivity() == null);
            cave.pause().stop().destroy();
            main.pause().stop().destroy();
            idle(300);
            droid.shell.fire.end();

            // an Android that never says which one is the top one: then the focus has to do
            Embers.Told mute = new Embers.Told(new File(System.getProperty("user.home"), "mute"));
            lamps(mute);
            ActivityController<Main> only = Robolectric.buildActivity(Main.class).create().start().postCreate(null).resume().visible().windowFocusChanged(true);
            idle(0);
            want("Android says nothing about a top one: it burns by the focus alone", until(() -> stands(mute, "l").startsWith("2-") && !stands(mute, "l").equals(hers), 3));
            only.windowFocusChanged(false);
            idle(300);
            want("and goes with it", until(() -> stands(mute, "l").equals(hers), 2));
            only.pause().stop().destroy();
            droid.shell.fire.end();
        } finally {
            Droid.LAMPS = before;
            idle(0);
        }
    }

    /** The rings round the sticks: theirs while Legion is what the owner has before them, and theirs again in every way one can go. */
    @Test public void rings() throws Exception {
        File lamps = new File(System.getProperty("user.home"), "lamps");
        Embers.Told t = new Embers.Told(lamps);
        String hers = "2-41:11:0:255\n", before = Droid.LAMPS;
        android.content.ContentResolver all = app.getContentResolver();
        try {
            lamps(t);
            android.os.PowerManager power = app.getSystemService(android.os.PowerManager.class);
            java.util.function.Predicate<String> ours = side -> {
                String c = stands(t, side);
                return c.startsWith("2-") && !c.equals(hers) && !c.startsWith("2-0:0:0");
            }, theirs = side -> stands(t, side).equals(hers);
            ActivityController<Main> main = Robolectric.buildActivity(Main.class).create().start().postCreate(null).resume().visible();
            idle(300);
            want("the app comes up, but somebody else has the buttons: not touched", t.file("l") + t.file("r"), "");
            main.topActivityResumed(true).windowFocusChanged(true);
            idle(0);
            want("now it burns, left and right", until(() -> ours.test("l") && ours.test("r"), 3));
            RoboWebMessagePort p = page(main.get().sheet);
            JSONObject state = ask(p, "hello").optJSONObject("state");
            want("the page knows that there is a fire, and how it's set", state.optJSONObject("can").optBoolean("fire") && state.optJSONObject("set").optJSONObject("fire").optInt("bright") == 5);
            ActivityController<Cave> cave = up(cave(shadowOf(main.get())));
            // In no round in between may they be on their way to the owner's colour either: on the Thor that would be a flash with every touch of the lower screen
            java.lang.reflect.Field whose = Fire.class.getDeclaredField("whose");
            whose.setAccessible(true);
            java.util.Set<String> met = java.util.concurrent.ConcurrentHashMap.newKeySet();
            java.util.concurrent.atomic.AtomicBoolean looks = new java.util.concurrent.atomic.AtomicBoolean(true);
            java.util.concurrent.atomic.AtomicInteger times = new java.util.concurrent.atomic.AtomicInteger();
            Thread watch = new Thread(() -> {
                while (looks.get()) try {
                    synchronized (droid.shell.fire) {
                        met.add(whose.getInt(droid.shell.fire) == 1 ? "ours" : "not ours");
                    }
                    for (String side : new String[] {"l", "r"}) {
                        String c = t.file(side);
                        if (c.contains("-41:11:0:") || c.contains("-0:0:0:")) met.add(c.trim());
                    }
                    times.incrementAndGet();
                    Thread.sleep(1);
                } catch (Exception e) {
                    met.add(e.toString());
                }
            });
            watch.start();
            want("(somebody watches them)", until(() -> times.get() > 0, 5));
            main.windowFocusChanged(false);
            idle(300);
            want("the lower screen is touched: still ours", ours.test("l") ? "ours" : stands(t, "l"), "ours");
            Thread.sleep(200);                          // six rounds of the fire
            main.windowFocusChanged(true);
            cave.windowFocusChanged(false);
            idle(300);
            Thread.sleep(200);
            want("and the upper one again", ours.test("l") ? "ours" : stands(t, "l"), "ours");
            cave.windowFocusChanged(true);
            main.windowFocusChanged(false);
            idle(300);
            cave.windowFocusChanged(false);
            idle(100);
            want("a blink without the buttons, as from one screen to the other: still ours", ours.test("l") ? "ours" : stands(t, "l"), "ours");
            looks.set(false);
            watch.join();
            want("and not for one round anything else", met.toString(), "[ours]");
            idle(200);
            want("another app has them, on one of the two screens: over to the owner's colour", until(() -> theirs.test("l") && theirs.test("r"), 2));
            main.windowFocusChanged(true);
            idle(0);
            want("back: ours", until(() -> ours.test("l"), 3));
            ask(p, "set", "fire", Text.object("on", false));
            want("switched off on the page", until(() -> theirs.test("l"), 2));
            ask(p, "set", "fire", Text.object("on", true));
            want("and on", until(() -> ours.test("l"), 3));
            clear(p);
            p.postMessage(new WebMessage("{\"do\":\"rings\",\"with\":{\"on\":true}}"));
            want("the page with the two small rings hears what burns", until(() -> heard(p).stream().anyMatch(m -> m.optString("on").equals("rings") && m.optJSONObject("with").optJSONArray("l").length() == 3), 3));
            p.postMessage(new WebMessage("{\"do\":\"glows\",\"with\":{\"l\":1,\"r\":1,\"own\":[1,1],\"of\":\"go\"}}"));
            want("a letter from the Go: blue", until(() -> {
                try {
                    String[] c = t.file("r").trim().substring(2).split(":");
                    return Integer.parseInt(c[2]) > 2 * Integer.parseInt(c[0]);
                } catch (java.io.IOException | RuntimeException e) {
                    return false;
                }
            }, 3));

            // the other app that colours them: Legion shows where it's stopped, and touches nothing there
            shadowOf(main.get()).clearNextStartedActivities();
            JSONObject to = ask(p, "allow", "what", "rings");
            Intent there = shadowOf(main.get()).getNextStartedActivity();
            want("its page in Android's settings, and what to press there", to.optBoolean("ok") && to.optString("words").contains("Force stop") && there != null && there.getAction().equals("android.settings.APPLICATION_DETAILS_SETTINGS") && there.getData().toString().equals("package:com.moonbench.bifrost"));

            // the owner uses the maker's menu
            android.provider.Settings.System.putString(all, "joystick_light_enabled", "0,0");
            want("switched off in the maker's menu: dark", until(() -> {
                try {
                    return t.file("l").equals("2-0:0:0:255\n");
                } catch (java.io.IOException e) {
                    return false;
                }
            }, 2));
            android.provider.Settings.System.putString(all, "joystick_light_enabled", "1,1");
            want("on again", until(() -> ours.test("l"), 3));

            // left in every way
            main.windowFocusChanged(false);
            main.pause().stop();
            cave.pause().stop();
            idle(0);
            want("left: over to the owner's colour at once", until(() -> theirs.test("l") && theirs.test("r"), 1.5));
            main.restart().start().resume().windowFocusChanged(true);
            idle(0);
            want("they are back: ours", until(() -> ours.test("l"), 3));
            shadowOf(power).turnScreenOn(false);
            droid.settle();
            want("the screen goes off, or the lid is shut: dark", until(() -> {
                try {
                    return t.file("l").equals("2-0:0:0:255\n") && t.file("r").equals("2-0:0:0:255\n");
                } catch (java.io.IOException e) {
                    return false;
                }
            }, .5));
            main.windowFocusChanged(false).pause().stop();
            idle(300);
            want("and stays dark", t.file("l"), "2-0:0:0:255\n");
            shadowOf(power).turnScreenOn(true);
            app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_ON));
            want("the screen comes on with something else on it: the owner's colour", until(() -> theirs.test("l"), 1));
            main.restart().start().resume().windowFocusChanged(true);
            idle(0);
            want("and ours when they open it", until(() -> ours.test("l"), 3));

            // it falls over: Android's own way of ending the app comes after ours
            Thread.UncaughtExceptionHandler falls = Thread.getDefaultUncaughtExceptionHandler();
            boolean[] after = {false};
            Thread.setDefaultUncaughtExceptionHandler((th, e) -> after[0] = true);
            Droid second = new Droid(app);
            Thread.getDefaultUncaughtExceptionHandler().uncaughtException(Thread.currentThread(), new IllegalStateException("on purpose"));
            want("whoever ends the app afterwards still hears of it", after[0]);
            Thread.setDefaultUncaughtExceptionHandler(falls);
            second.shell.fire.end();
            want("(it burns again)", until(() -> ours.test("l"), 3));
            falls.uncaughtException(Thread.currentThread(), new IllegalStateException("on purpose"));
            want("the app falls over: the owner's colour, before it's gone", theirs.test("l") && theirs.test("r"));
            Thread.sleep(300);
            want("and nothing comes after it", theirs.test("l"));
            cave.destroy();
            main.pause().stop().destroy();
        } finally {
            Droid.LAMPS = before;
            idle(0);
        }
    }

    @Test public void tilt() {
        want("lying as it was built", java.util.Arrays.toString(Droid.turned(1, 2, android.view.Surface.ROTATION_0)), "[1.0, 2.0]");
        want("turned by a quarter", java.util.Arrays.toString(Droid.turned(1, 2, android.view.Surface.ROTATION_90)), "[-2.0, 1.0]");
        want("by three", java.util.Arrays.toString(Droid.turned(1, 2, android.view.Surface.ROTATION_270)), "[2.0, -1.0]");
    }
}
