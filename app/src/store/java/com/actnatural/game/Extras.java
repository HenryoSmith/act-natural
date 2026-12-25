package com.actnatural.game;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

import org.json.JSONObject;

/** What the game can ask the phone for in the Google Play version: payments and adverts. js/shop.js and js/ads.js are the other half. */
final class Extras {
    private final Activity activity;
    private final WebView web;
    private final Shop shop;
    private final Ads ads;

    Extras(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        shop = new Shop(activity, this::tell);
        ads = new Ads(activity, this::tell);
        web.addJavascriptInterface(this, "AndroidShop");
    }

    void resume() { shop.owned(false); }

    interface Teller { void tell(JSONObject event); }

    private void tell(JSONObject event) {
        activity.runOnUiThread(() -> web.evaluateJavascript("window.appEvent&&appEvent(" + event + ")", null));
    }

    private void run(Runnable r) { activity.runOnUiThread(r); }

    @JavascriptInterface public void load(String unused) { run(() -> { shop.load(); ads.start(); }); }
    @JavascriptInterface public void buy(String id) { run(() -> shop.buy(id)); }
    @JavascriptInterface public void restore(String unused) { run(() -> shop.owned(true)); }
    @JavascriptInterface public void spent(String token) { run(() -> shop.spent(token)); }
    /** Google's own star rating box. Google decides whether it really appears, and never says what was chosen */
    @JavascriptInterface public void rate(String unused) {
        run(() -> {
            ReviewManager m = ReviewManagerFactory.create(activity);
            m.requestReviewFlow().addOnCompleteListener(t -> { if (t.isSuccessful()) m.launchReviewFlow(activity, t.getResult()); });
        });
    }
    @JavascriptInterface public void ad(String unused) { run(ads::show); }
    @JavascriptInterface public void adPrivacy(String unused) { run(ads::privacy); }
}
