package com.actnatural.game;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.text.method.ScrollingMovementMethod;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.window.OnBackInvokedDispatcher;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

/** A full-screen WebView that plays the game from the files packed inside the app. */
public class MainActivity extends Activity {
    private WebView web;
    private final Handler later = new Handler(Looper.getMainLooper());
    private int waits;
    private Extras extras;
    private final StringBuilder log = new StringBuilder();
    private LinearLayout diag;
    private TextView diagText;
    private boolean showing;
    private static long stoppedAt;      // when the game's page last stopped by itself

    private void note(String line) {
        synchronized (log) { if (log.length() < 20000) log.append(line).append('\n'); }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);   // the volume buttons always turn the game up and down, not the ringer

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebView.setWebContentsDebuggingEnabled("phone".equals(BuildConfig.FLAVOR));
        web = new WebView(this);
        web.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        web.setBackgroundColor(0xFF1A1140);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                WebResourceResponse r = loader.shouldInterceptRequest(req.getUrl());
                if (r == null) note("not found in app: " + req.getUrl());
                return r;
            }
            /* the privacy page and your email address open in the player's own browser and mail app */
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                if ("appassets.androidplatform.net".equals(req.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, req.getUrl())); } catch (ActivityNotFoundException e) { note("nothing to open " + req.getUrl()); }
                return true;
            }
            @Override
            public void onPageFinished(WebView view, String url) { note("page loaded: " + url); }
            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                note("load error: " + req.getUrl() + " -> " + err.getErrorCode() + " " + err.getDescription());
            }
            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse res) {
                note("http error: " + req.getUrl() + " -> " + res.getStatusCode());
            }
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
                note("web renderer stopped, crashed=" + d.didCrash());
                Phone.stopped(d.didCrash());
                reopen(view);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR || m.messageLevel() == ConsoleMessage.MessageLevel.WARNING)
                    note(m.messageLevel() + " " + m.sourceId().replaceAll(".*/", "") + ":" + m.lineNumber() + " " + m.message());
                return true;
            }
        });

        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        diag = new LinearLayout(this);
        diag.setOrientation(LinearLayout.VERTICAL);
        diag.setBackgroundColor(0xF0101018);
        diag.setPadding(36, 80, 36, 36);
        diag.setVisibility(View.GONE);
        diagText = new TextView(this);
        diagText.setTextColor(Color.WHITE);
        diagText.setTextSize(12);
        diagText.setTextIsSelectable(true);
        diagText.setMovementMethod(new ScrollingMovementMethod());
        Button copy = new Button(this);
        copy.setText("Copy report");
        copy.setOnClickListener(v -> {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("Act Natural report", diagText.getText()));
            Toast.makeText(this, "Copied", Toast.LENGTH_LONG).show();
        });
        Button close = new Button(this);
        close.setText("Close");
        close.setOnClickListener(v -> diag.setVisibility(View.GONE));
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        row.addView(copy);
        row.addView(close);
        diag.addView(row);
        diag.addView(diagText, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(diag, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        note("app " + BuildConfig.VERSION_NAME + ", Android " + Build.VERSION.RELEASE + " (" + Build.MODEL + ")");
        try { note("WebView " + android.webkit.WebView.getCurrentWebViewPackage().versionName); } catch (Throwable t) { }
        later.postDelayed(this::checkStarted, 5000);
        web.addJavascriptInterface(new Phone(this), "AndroidPhone");
        extras = new Extras(this, web);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);      // newer phones don't call onBackPressed
        hideBars();
        if (saved == null || web.restoreState(saved) == null) web.loadUrl("https://appassets.androidplatform.net/assets/game/index.html");
    }

    /** Android can close the part that draws the game, usually to get memory back while another app is open. The page is dead after that, so it is opened again: straight away, or when the player comes back. If it happens twice in a minute something is really wrong, and the report says what */
    private void reopen(WebView dead) {
        if (dead != web) return;
        ViewGroup in = (ViewGroup) dead.getParent();
        if (in != null) in.removeView(dead);
        web = null;
        dead.destroy();
        long now = SystemClock.elapsedRealtime();
        boolean again = stoppedAt > 0 && now - stoppedAt < 60000;
        stoppedAt = now;
        if (again) showDiag("The game keeps stopping on this phone. Restarting the phone, or updating Android System WebView in the Play Store, usually fixes this.");
        else if (showing) recreate();
    }

    /** older phones can take a while, so the game gets 45 seconds before anything is said. If it starts after all, the message goes away by itself */
    private void checkStarted() {
        if (web == null) return;
        web.evaluateJavascript("window.game?1:0", r -> {
            if ("1".equals(r)) { diag.setVisibility(View.GONE); return; }
            later.postDelayed(this::checkStarted, 5000);
            if (++waits != 9) return;
            web.evaluateJavascript(
                    "(function(){var c=document.createElement('canvas'),g=null,e='',t='';try{g=c.getContext('webgl')}catch(x){e=String(x)}try{t=report()}catch(x){}"
                    + "return JSON.stringify({ready:document.readyState,game:typeof window.game,webgl:!!g,webglError:e,size:innerWidth+'x'+innerHeight,report:t})})()",
                    s -> { note("page state: " + s); showDiag("The game couldn't start. Updating Android System WebView and Chrome in the Play Store usually fixes this."); });
        });
    }

    private void showDiag(String title) {
        synchronized (log) { diagText.setText(title + "\n\n" + log); }
        diag.setVisibility(View.VISIBLE);
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override
    protected void onPause() {
        showing = false;
        if (web == null) { super.onPause(); return; }
        // pause the round when the app goes to the background
        web.evaluateJavascript("(function(){var b=document.getElementById('pause');if(window.game&&game.mode==='play'&&b)b.click();})()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        showing = true;
        if (web == null) { if (diag.getVisibility() != View.VISIBLE) recreate(); return; }      // its page was closed while the player was away
        web.onResume();
        extras.resume();      // a payment may have finished while the player was away
        web.evaluateJavascript("typeof wakeSound==='function'&&wakeSound()", null);   // the phone may have put the sound to sleep
    }

    @Override
    protected void onDestroy() {
        later.removeCallbacksAndMessages(null);
        if (web != null) { web.destroy(); web = null; }      // otherwise the old page plays on where nobody can see it
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { goBack(); }

    private void goBack() {
        // back closes the page on top or pauses a round (backKey in js/menus.js). With nothing to close, it sends the app to the background
        if (web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("typeof backKey==='function'&&window.game?backKey():0", r -> { if (!"1".equals(r)) moveTaskToBack(true); });
    }
}
