package com.actnatural.game;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import androidx.core.content.FileProvider;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Opens the phone's own share menu with the picture the game made (js/share.js). */
final class Phone {
    private final Activity activity;
    Phone(Activity activity) { this.activity = activity; }

    /** times the page that draws the game stopped and was opened again, for the error report */
    private static final StringBuilder stops = new StringBuilder();
    static synchronized void stopped(boolean crashed) { if (stops.length() < 600) stops.append("  ").append(new SimpleDateFormat("d MMM HH:mm:ss", Locale.UK).format(new Date())).append(crashed ? "  the game's page CRASHED and was opened again\n" : "  Android closed the game's page to free memory, and it was opened again\n"); }
    private static synchronized String pageStops() { return stops.toString(); }

    /** why Android says the app stopped the last few times: a crash, a freeze, not enough memory, or you closing it. For a freeze it also gives the first lines of what the app was busy with */
    @JavascriptInterface
    public String exits() {
        StringBuilder out = new StringBuilder(pageStops());
        if (Build.VERSION.SDK_INT < 30) return out.toString();
        try {
            String[] why = {"unknown", "closed itself", "killed by a signal", "NOT ENOUGH MEMORY", "CRASH in the app", "CRASH in native code", "FROZE (not answering)", "could not start", "permission change", "too much power or memory used", "closed by you", "closed by you", "something it needs stopped", "other", "frozen by the phone", "app updated or changed", "app updated or changed"};
            SimpleDateFormat day = new SimpleDateFormat("d MMM HH:mm:ss", Locale.UK);
            ActivityManager am = (ActivityManager) activity.getSystemService(Activity.ACTIVITY_SERVICE);
            for (ApplicationExitInfo x : am.getHistoricalProcessExitReasons(null, 0, 6)) {
                int r = x.getReason();
                out.append("  ").append(day.format(new Date(x.getTimestamp()))).append("  ").append(r >= 0 && r < why.length ? why[r] : "reason " + r).append(" (").append(x.getProcessName()).append(", ").append(x.getRss() / 1024).append(" MB");
                if (x.getDescription() != null) out.append(", ").append(x.getDescription());
                out.append(")\n");
                if (r == ApplicationExitInfo.REASON_ANR && x.getTraceInputStream() != null) {
                    try (BufferedReader in = new BufferedReader(new InputStreamReader(x.getTraceInputStream()))) {
                        String line; int kept = 0; boolean main = false;
                        while (kept < 14 && (line = in.readLine()) != null) { if (line.startsWith("\"main\"")) main = true; if (main) { out.append("    ").append(line.trim()).append('\n'); kept++; } }
                    }
                }
            }
        } catch (Throwable t) { out.append("  could not ask: ").append(t); }
        return out.toString();
    }

    /** keeps the screen on during a game (stayAwake in js/play.js). When it lets go, the phone waits its usual time before going dark */
    @JavascriptInterface
    public void awake(boolean on) {
        activity.runOnUiThread(() -> {
            if (on) activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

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
