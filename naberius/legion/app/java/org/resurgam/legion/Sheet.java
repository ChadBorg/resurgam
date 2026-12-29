package org.resurgam.legion;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.net.Uri;
import android.os.SystemClock;
import android.view.Display;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.inputmethod.InputMethodManager;
import android.webkit.ConsoleMessage;
import android.webkit.GeolocationPermissions;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;

/**
 * One page on one of the screens. The page gets everything from Files and nothing from the network, can't go anywhere else, and talks to the
 * shell through a line that Android gives to https://legion.local alone.
 */
@SuppressLint("ViewConstructor")
final class Sheet extends FrameLayout implements Stage.Page {
    private static final String HERE = Files.PAGE + "/";
    private final Droid droid;
    final Stage.Side side;
    private WebView web;
    private WebMessagePort port;
    private boolean seen;
    private int broken;
    private long since;

    Sheet(Context c, Droid droid, Stage.Side side) {
        super(c);
        this.droid = droid;
        this.side = side;
        setBackgroundColor(c.getColor(R.color.ground));
        addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> measure());
        fill();
    }

    @SuppressLint("SetJavaScriptEnabled")
    @SuppressWarnings("deprecation")
    private void fill() {
        removeAllViews();
        if (eye != null) addView(eye.view, 0, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT, Gravity.CENTER));
        web = new WebView(getContext());
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);      // no menus over pictures
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setBlockNetworkLoads(true);                   // what isn't answered here fails, whatever it is
        s.setGeolocationEnabled(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);   // a button of the gamepad doesn't count as one
        s.setSafeBrowsingEnabled(false);                // it would ask Google, and there is nothing to ask about
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        addView(web, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
        if (!seen) web.onPause();
        web.loadUrl(HERE);
    }

    // ---------------------------------------------------------------- the line to the page

    /** The page has loaded shell.js and waits. Only a page of ours can take what is sent: the address is part of it. */
    private void connect() {
        if (web == null) return;
        if (port != null) port.close();
        WebMessagePort[] both = web.createWebMessageChannel();
        port = both[0];
        final WebMessagePort mine = port;
        port.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort from, WebMessage message) {
                String words = message.getData();
                if (words != null) droid.shell.on(() -> {
                    if (mine == port) droid.shell.hear(side, words);
                });
            }
        }, droid.main);
        droid.shell.on(() -> {
            droid.shell.gone(side);
            side.page = this;
        });
        web.postWebMessage(new WebMessage("legion", new WebMessagePort[] {both[1]}), Uri.parse(Files.PAGE));
    }

    /** From any thread. */
    @Override public void send(String words) {
        droid.main.post(() -> {
            try {
                if (port != null) port.postMessage(new WebMessage(words));
            } catch (IllegalStateException e) {
                // closed just now
            }
        });
    }

    // ---------------------------------------------------------------- its place and its life

    /** Which display it is on, and how big it is there. */
    void measure() {
        Display d = getDisplay();
        if (d == null || getWidth() == 0) return;
        final String place = d.getDisplayId() == Display.DEFAULT_DISPLAY ? "top" : "bottom";
        final int w = getWidth(), h = getHeight();
        final double density = getResources().getDisplayMetrics().density, hz = d.getRefreshRate();
        droid.shell.on(() -> {
            side.place = place;
            side.w = w;
            side.h = h;
            side.density = density;
            side.hz = hz;
            droid.shell.stage.tell();
        });
    }

    void seen(boolean yes) {
        seen = yes;
        if (web != null) {
            if (yes) web.onResume();
            else web.onPause();
        } else if (yes) again();
        droid.shell.on(() -> {
            if (yes) side.owner = this;
            if (side.owner == this) droid.shell.seen(side, yes);
        });
    }

    void end() {
        seen = false;
        final WebMessagePort old = port;
        port = null;
        droid.shell.on(() -> {
            if (side.page == this) droid.shell.gone(side);
            if (side.owner == this) droid.shell.seen(side, false);
        });
        if (old != null) old.close();
        if (web != null) {
            removeView(web);
            web.destroy();
            web = null;
        }
    }

    /** The part of the WebView that draws died, by a mistake or for want of memory. A new one, but not for ever. */
    private void again() {
        long now = SystemClock.elapsedRealtime();
        if (now - since > 60000) broken = 0;
        since = now;
        if (broken++ < 3) {
            fill();
            return;
        }
        TextView words = new TextView(getContext());
        words.setText(R.string.broken);
        words.setTextColor(0xffd8cbb8);
        words.setTextSize(18);
        words.setGravity(Gravity.CENTER);
        removeAllViews();
        addView(words, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
        broken = 0;
    }

    /** Another app lies over this one just there: a filter for the light, or somebody who wants the owner to press something they don't see. Looking goes on, the shell lets nothing of weight happen by it. */
    @Override public boolean onFilterTouchEventForSecurity(MotionEvent e) {
        droid.shell.covered = (e.getFlags() & MotionEvent.FLAG_WINDOW_IS_OBSCURED) != 0;
        return super.onFilterTouchEventForSecurity(e);
    }

    // ---------------------------------------------------------------- another device's screen, behind the page

    private Eye eye;

    /** Nothing: there is none here (any more). */
    void picture(Eye which) {
        if (eye == which) return;
        if (eye != null) removeView(eye.view);
        eye = which;
        if (which == null) return;
        if (which.view.getParent() instanceof FrameLayout) ((Sheet) which.view.getParent()).picture(null);
        addView(which.view, 0, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT, Gravity.CENTER));
    }

    View picture() {
        return eye == null ? null : eye.view;
    }

    private boolean across;                             // the fingers that are down now went to the other device

    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (eye != null && (across || e.getActionMasked() == MotionEvent.ACTION_DOWN)) {
            across = droid.pad.touch(e, eye.view);
            if (across) return true;
        }
        if (e.getActionMasked() == MotionEvent.ACTION_DOWN) across = false;
        return super.dispatchTouchEvent(e);
    }

    /** Back closes the keyboard first. */
    boolean unkeyboard() {
        InputMethodManager m = getContext().getSystemService(InputMethodManager.class);
        WindowInsets in = getRootWindowInsets();
        boolean there = in != null && (android.os.Build.VERSION.SDK_INT >= 30 ? in.isVisible(WindowInsets.Type.ime()) : in.getSystemWindowInsetBottom() > getHeight() / 5);
        if (there) m.hideSoftInputFromWindow(getWindowToken(), 0);
        return there;
    }

    void keyboard() {
        if (web == null) return;
        web.requestFocus();
        getContext().getSystemService(InputMethodManager.class).showSoftInput(web, 0);
    }

    /** The whole screen is ours; a swipe from the edge shows Android's bars for a moment. */
    void whole() {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindowInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else setSystemUiVisibility(SYSTEM_UI_FLAG_IMMERSIVE_STICKY | SYSTEM_UI_FLAG_FULLSCREEN | SYSTEM_UI_FLAG_HIDE_NAVIGATION | SYSTEM_UI_FLAG_LAYOUT_STABLE | SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private final class Client extends WebViewClient {
        /** Never nothing: nothing would mean "ask the network". */
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest r) {
            String url = r.getUrl().toString();
            if (url.equals(HERE + "hello")) {           // shell.js is there and listens
                droid.main.post(() -> {
                    if (view == web) connect();
                });
                return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[] {'1'}));
            }
            String range = "";
            for (java.util.Map.Entry<String, String> h : r.getRequestHeaders().entrySet()) if (h.getKey().equalsIgnoreCase("Range")) range = h.getValue();
            return Droid.response(droid.shell.files.answer(r.getMethod(), url, range));
        }

        /** The page stays where it is, wherever a link leads. */
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
            return !r.getUrl().toString().equals(HERE);
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            droid.log("page: gone, " + (detail.didCrash() ? "crashed" : "no memory"));
            if (view != web) return true;
            boolean was = seen;
            end();
            seen = was;                                 // the screen is still there, only its page isn't
            droid.shell.on(() -> droid.shell.seen(side, was));
            if (was) droid.main.postDelayed(() -> {
                if (web == null && seen && isAttachedToWindow()) again();
            }, 300);
            return true;
        }
    }

    /** Whatever a page could ask for: no. */
    private final class Chrome extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest r) {
            r.deny();
        }

        @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback c) {
            c.invoke(origin, false, false);
        }

        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> then, FileChooserParams p) {
            then.onReceiveValue(null);
            return true;
        }

        @Override public boolean onJsAlert(WebView v, String url, String message, JsResult r) {
            r.cancel();
            return true;
        }

        @Override public boolean onJsConfirm(WebView v, String url, String message, JsResult r) {
            r.cancel();
            return true;
        }

        @Override public boolean onJsPrompt(WebView v, String url, String message, String value, JsPromptResult r) {
            r.cancel();
            return true;
        }

        @Override public boolean onJsBeforeUnload(WebView v, String url, String message, JsResult r) {
            r.confirm();
            return true;
        }

        /** Mistakes of the page, for finding them. Without what stands in it: that could be the name of a file. */
        @Override public boolean onConsoleMessage(ConsoleMessage m) {
            if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                String at = m.sourceId() == null ? "" : m.sourceId().replaceFirst("^" + HERE, "").replaceAll("[^A-Za-z0-9._-].*$", ""), kind = String.valueOf(m.message()).replaceAll("(?s)^(Uncaught )?(\\(in promise\\) )?([A-Za-z]{1,30}Error)?.*$", "$3");
                droid.log("page: " + kind + " in " + at + ":" + m.lineNumber());
            }
            return true;
        }
    }
}
