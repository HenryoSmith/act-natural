package com.actnatural.game;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONException;
import org.json.JSONObject;

/** Adverts the player chooses to watch for a reward (Google AdMob). There are no others. Where the law asks for it, consent comes first. */
final class Ads {
    private static final long STALE = 55 * 60 * 1000;      // an advert is only good for an hour
    private final Activity activity;
    private final Extras.Teller out;
    private final Handler later = new Handler(Looper.getMainLooper());
    private final ConsentInformation consent;
    private RewardedAd ad;
    private long loadedAt;
    private boolean asked, started, loading, earned;
    private int misses;

    Ads(Activity activity, Extras.Teller out) {
        this.activity = activity;
        this.out = out;
        consent = UserMessagingPlatform.getConsentInformation(activity);
    }

    private void say(String type, String key, boolean value) {
        try { out.tell(new JSONObject().put("type", type).put(key, value)); } catch (JSONException e) { /* plain values */ }
    }

    void start() {
        if (asked) { ready(); return; }
        asked = true;
        consent.requestConsentInfoUpdate(activity, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, e -> begin()), e -> begin());
        begin();      // already answered on an earlier day
    }

    private void begin() {
        if (consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED) say("adPrivacy", "on", true);
        if (started || !consent.canRequestAds()) return;
        started = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
        new Thread(() -> MobileAds.initialize(activity, s -> activity.runOnUiThread(this::fetch))).start();
    }

    private void ready() { say("adReady", "ready", ad != null); }

    private void fetch() {
        if (loading || ad != null) return;
        loading = true;
        RewardedAd.load(activity, activity.getString(R.string.admob_rewarded), new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd got) {
                loading = false; misses = 0; ad = got; loadedAt = SystemClock.elapsedRealtime(); ready();
                later.postDelayed(() -> { if (ad == got && SystemClock.elapsedRealtime() - loadedAt >= STALE) { ad = null; ready(); fetch(); } }, STALE + 1000);
            }
            @Override public void onAdFailedToLoad(LoadAdError e) {
                loading = false; ad = null; ready();
                later.postDelayed(Ads.this::fetch, Math.min(600, 20L << Math.min(misses++, 5)) * 1000);
            }
        });
    }

    void show() {
        RewardedAd now = ad;
        ad = null;
        if (now == null) { say("adDone", "got", false); fetch(); return; }
        earned = false;
        now.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { later.postDelayed(() -> { say("adDone", "got", earned); fetch(); }, 250); }      // the reward can arrive a moment after the advert closes
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { say("adDone", "got", false); fetch(); }
        });
        now.show(activity, reward -> earned = true);
    }

    void privacy() { UserMessagingPlatform.showPrivacyOptionsForm(activity, e -> begin()); }
}
