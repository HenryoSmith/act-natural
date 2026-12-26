package com.actnatural.game;

import android.app.Activity;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Google Play payments. Map packs and the Crown are bought once and kept. Space Cash is used up, so it can be bought again. */
final class Shop {
    /** these have to match the products made in the Play Console, and the names in js/menus.js and js/shop.js */
    private static final String[] PRODUCTS = {"pack_horror", "pack_neon", "pack_time", "pack_show", "pack_snow", "pack_mega", "cash_small", "cash_medium", "cash_large", "hat_crown"};

    private final Activity activity;
    private final Extras.Teller out;
    private final BillingClient client;
    private final Map<String, ProductDetails> details = new HashMap<>();
    private boolean connecting;
    private final List<Runnable> waiting = new ArrayList<>();

    Shop(Activity activity, Extras.Teller out) {
        this.activity = activity;
        this.out = out;
        client = BillingClient.newBuilder(activity)
                .setListener(this::bought)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
    }

    private void say(String type, Object... pairs) {
        try {
            JSONObject o = new JSONObject().put("type", type);
            for (int i = 0; i < pairs.length; i += 2) o.put((String) pairs[i], pairs[i + 1]);
            out.tell(o);
        } catch (JSONException e) { /* only plain text goes in */ }
    }

    private void ready(Runnable then) {
        if (client.isReady()) { then.run(); return; }
        waiting.add(then);
        if (connecting) return;
        connecting = true;
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                activity.runOnUiThread(() -> {
                    connecting = false;
                    List<Runnable> todo = new ArrayList<>(waiting);
                    waiting.clear();
                    if (r.getResponseCode() == BillingResponseCode.OK) for (Runnable t : todo) t.run(); else say("failed");
                });
            }
            @Override public void onBillingServiceDisconnected() { connecting = false; }
        });
    }

    void load() {
        ready(() -> {
            List<QueryProductDetailsParams.Product> ask = new ArrayList<>();
            for (String id : PRODUCTS) ask.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
            client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(ask).build(), (r, found) -> activity.runOnUiThread(() -> {
                JSONArray items = new JSONArray();
                for (ProductDetails d : found.getProductDetailsList()) {
                    ProductDetails.OneTimePurchaseOfferDetails offer = d.getOneTimePurchaseOfferDetails();
                    if (offer == null) continue;
                    details.put(d.getProductId(), d);
                    try { items.put(new JSONObject().put("id", d.getProductId()).put("price", offer.getFormattedPrice())); } catch (JSONException e) { /* plain text */ }
                }
                if (items.length() > 0) say("products", "items", items);
            }));
            owned(false);
        });
    }

    void buy(String id) {
        ProductDetails d = details.get(id);
        if (d == null || !client.isReady()) { say("failed"); return; }
        BillingFlowParams p = BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(
                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build();
        int code = client.launchBillingFlow(activity, p).getResponseCode();
        if (code == BillingResponseCode.ITEM_ALREADY_OWNED) owned(true);
        else if (code != BillingResponseCode.OK) say("failed");
    }

    private void bought(BillingResult r, List<Purchase> list) {
        int code = r.getResponseCode();
        if (code == BillingResponseCode.OK && list != null) for (Purchase p : list) deliver(p, true);
        else if (code == BillingResponseCode.USER_CANCELED) say("cancelled");
        else if (code == BillingResponseCode.ITEM_ALREADY_OWNED) owned(true);
        else say("failed");
    }

    /** Space Cash goes to the game first and is only marked as used once the game says it arrived, so a crash can't lose it */
    private void deliver(Purchase p, boolean fresh) {
        if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) { if (fresh) say("pending"); return; }
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return;
        for (String id : p.getProducts()) {
            if (id.startsWith("cash_")) { say("cash", "id", id, "token", p.getPurchaseToken()); continue; }
            if (!p.isAcknowledged()) client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), x -> { });
            if (fresh) say("bought", "id", id);
        }
    }

    void spent(String token) {
        ready(() -> client.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(token).build(), (r, t) -> { }));
    }

    /** everything this Google account has paid for. asked: the player pressed Restore, so they need an answer even if it fails */
    void owned(boolean asked) {
        if (!asked && !client.isReady()) return;
        ready(() -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, list) -> activity.runOnUiThread(() -> {
            if (r.getResponseCode() != BillingResponseCode.OK) { if (asked) say("failed"); return; }
            JSONArray ids = new JSONArray();
            for (Purchase p : list) {
                deliver(p, false);
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) for (String id : p.getProducts()) if (id.startsWith("pack_") || id.startsWith("hat_")) ids.put(id);
            }
            say("owned", "ids", ids);
        })));
    }
}
