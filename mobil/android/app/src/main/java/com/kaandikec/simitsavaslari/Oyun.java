package com.kaandikec.simitsavaslari;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;

public final class Oyun extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView oyun;
    private String ekran = "menu";

    @Override public void onCreate(Bundle durum) {
        super.onCreate(durum);
        oyun = new WebView(this);
        oyun.setBackgroundColor(0xff149ee9);
        oyun.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(oyun);
        WebSettings ayar = oyun.getSettings();
        ayar.setJavaScriptEnabled(true);
        ayar.setDomStorageEnabled(true);
        ayar.setAllowContentAccess(false);
        ayar.setAllowFileAccess(false);
        ayar.setBlockNetworkLoads(false);
        oyun.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String ad = r.getUrl().getLastPathSegment();
                if (HOST.equals(r.getUrl().getHost()) && ad != null && ad.matches("[a-zA-Z0-9_-]+[.][a-z0-9]+")) {
                    try {
                        return new WebResourceResponse(tip(ad), null, getAssets().open(ad));
                    } catch (IOException yok) { /* aşağıda 404 */ }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
        });
        oyun.addJavascriptInterface(new Kopru(), "SimitAndroid");
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::geri);
        }
        oyun.loadUrl("https://" + HOST + "/index.html");
    }
    private static String tip(String ad) {
        if (ad.endsWith(".js")) return "application/javascript";
        if (ad.endsWith(".css")) return "text/css";
        if (ad.endsWith(".svg")) return "image/svg+xml";
        if (ad.endsWith(".webp")) return "image/webp";
        if (ad.endsWith(".woff2")) return "font/woff2";
        return "text/html";
    }
    private final class Kopru {
        @JavascriptInterface public void mesaj(String tip, String veri) {
            if (veri == null || veri.length() > 320) return;
            runOnUiThread(() -> {
                if ("ekran".equals(tip)) ekran = veri;
                if ("vurus".equals(tip)) oyun.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                if ("paylas".equals(tip)) {
                    Intent paylas = new Intent(Intent.ACTION_SEND).setType("text/plain");
                    paylas.putExtra(Intent.EXTRA_TEXT, veri);
                    startActivity(Intent.createChooser(paylas, "Skorunu paylaş"));
                }
            });
        }
    }
    @Override public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (!odak) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            oyun.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }
    private void sinyal(String olay) {
        oyun.evaluateJavascript("window.dispatchEvent(new Event('" + olay + "'))", null);
    }
    private void geri() {
        if ("menu".equals(ekran)) moveTaskToBack(true);
        else sinyal("simit-geri");
    }
    @Override public void onBackPressed() { geri(); }
    @Override protected void onPause() { sinyal("simit-dur"); oyun.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); oyun.onResume(); sinyal("simit-devam"); }
    @Override protected void onDestroy() { oyun.destroy(); super.onDestroy(); }
}
