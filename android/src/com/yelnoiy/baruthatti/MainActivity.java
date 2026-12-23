package com.yelnoiy.baruthatti;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Oyunu APK içindeki dosyalardan açan tam ekran kabuk. */
public class MainActivity extends Activity {
  static final String HOST = "barut.example";
  WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(0xff000000);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setWebChromeClient(new WebChromeClient());
    web.addJavascriptInterface(new Bridge(this), "BarutAndroid");
    web.setWebViewClient(new Client(this));
    setContentView(web);
    web.loadUrl("https://" + HOST + "/index.html?app=android");
  }

  static class Client extends WebViewClient {
    final Activity act;
    Client(Activity a) { act = a; }
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      if (!HOST.equals(r.getUrl().getHost())) return null;
      String p = r.getUrl().getPath();
      if (p == null || p.equals("/")) p = "/index.html";
      Map<String, String> h = new HashMap<>();
      h.put("Cache-Control", "no-cache");
      try {
        InputStream in = act.getAssets().open("web" + p);
        return new WebResourceResponse(mime(p), text(p) ? "utf-8" : null, 200, "OK", h, in);
      } catch (Exception e) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, null);
      }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      return !HOST.equals(r.getUrl().getHost());
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      act.recreate();
      return true;
    }
  }

  static boolean text(String p) { return p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".json"); }

  static String mime(String p) {
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "text/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".json")) return "application/json";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".svg")) return "image/svg+xml";
    return "application/octet-stream";
  }

  static class Bridge {
    final Activity act;
    Bridge(Activity a) { act = a; }
    @JavascriptInterface public void quit() { act.runOnUiThread(() -> act.finishAndRemoveTask()); }
  }

  void immersive() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
  @Override protected void onPause() { super.onPause(); web.evaluateJavascript("window.__pause&&__pause()", null); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
  @Override public void onBackPressed() { web.evaluateJavascript("window.__back&&__back()", null); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
