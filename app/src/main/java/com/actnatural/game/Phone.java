package com.actnatural.game;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;

/** Opens the phone's own share menu with the picture the game made (js/share.js). */
final class Phone {
    private final Activity activity;
    Phone(Activity activity) { this.activity = activity; }

    @JavascriptInterface
    public void share(String picture, String words) {
        try {
            File dir = new File(activity.getCacheDir(), "shared"), file = new File(dir, "act-natural.jpg");
            dir.mkdirs();
            try (FileOutputStream out = new FileOutputStream(file)) { out.write(Base64.decode(picture.substring(picture.indexOf(',') + 1), Base64.DEFAULT)); }
            Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".files", file);
            Intent send = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, words).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri("Act Natural!", uri));
            activity.runOnUiThread(() -> activity.startActivity(Intent.createChooser(send, null)));
        } catch (Exception e) { /* nothing to share with */ }
    }
}
