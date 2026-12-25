package com.yelnoiy.baruthatti;

import android.Manifest;
import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentValues;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Oyunu APK içindeki dosyalardan açan tam ekran kabuk. */
public class MainActivity extends Activity {
  static final String HOST = "barut.example";
  static final String REL = "https://github.com/yelnoiy/barut-hatti/releases/download/", DONE = "com.yelnoiy.baruthatti.KURULUM";
  WebView web;
  PermissionRequest mic;
  volatile boolean busy;
  TextToSpeech tts;
  volatile boolean ttsOk;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    IntentFilter f = new IntentFilter(DONE);
    if (Build.VERSION.SDK_INT >= 33) registerReceiver(result, f, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(result, f);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    tts = new TextToSpeech(this, st -> ttsOk = st == TextToSpeech.SUCCESS);
    web = new WebView(this);
    web.setBackgroundColor(0xff000000);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setWebChromeClient(new Chrome(this));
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
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith(".svg")) return "image/svg+xml";
    return "application/octet-stream";
  }

  static class Bridge {
    final MainActivity act;
    Bridge(MainActivity a) { act = a; }
    /** Spiker ve bot konuşmaları: WebView kendi başına konuşamadığı için telefonun sesi kullanılır. */
    @JavascriptInterface public void soyle(String t, float p, float h, float ses, String dil) {
      TextToSpeech k = act.tts;
      if (k == null || !act.ttsOk || t == null || t.length() > 300) return;
      if (k.setLanguage("en".equals(dil) ? Locale.US : new Locale("tr", "TR")) < 0) return;
      k.setPitch(p);
      k.setSpeechRate(h);
      Bundle b = new Bundle();
      b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0f, Math.min(1f, ses)));
      k.speak(t, TextToSpeech.QUEUE_FLUSH, b, "s");
    }
    Uri vu;
    File vf;
    OutputStream vo;
    /** Oyun içinden çekilen video parça parça gelir. Android 10 ve üstünde galeriye, eskilerde uygulamanın kendi klasörüne yazılır. */
    @JavascriptInterface public synchronized boolean vidAc(String ad, String tur) {
      vidBit(false);
      if (ad == null || !ad.matches("barut-hatti-[0-9-]{1,20}\\.(mp4|webm)")) return false;
      try {
        if (Build.VERSION.SDK_INT >= 29) {
          ContentValues v = new ContentValues();
          v.put(MediaStore.Video.Media.DISPLAY_NAME, ad);
          v.put(MediaStore.Video.Media.MIME_TYPE, ad.endsWith("mp4") ? "video/mp4" : "video/webm");
          v.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Barut Hatti");
          v.put(MediaStore.Video.Media.IS_PENDING, 1);
          vu = act.getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
          vo = vu == null ? null : act.getContentResolver().openOutputStream(vu);
        } else {
          vf = new File(act.getExternalFilesDir(Environment.DIRECTORY_MOVIES), ad);
          vo = new FileOutputStream(vf);
        }
        return vo != null;
      } catch (Exception e) { vidBit(false); return false; }
    }
    @JavascriptInterface public synchronized boolean vidYaz(String b64) {
      if (vo == null) return false;
      try { vo.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception e) { return false; }
    }
    @JavascriptInterface public synchronized boolean vidBit(boolean tamam) {
      boolean ok = vo != null && tamam;
      try { if (vo != null) vo.close(); } catch (Exception e) { ok = false; }
      try {
        if (vu != null) {
          if (ok) { ContentValues v = new ContentValues(); v.put(MediaStore.Video.Media.IS_PENDING, 0); act.getContentResolver().update(vu, v, null, null); }
          else act.getContentResolver().delete(vu, null, null);
        } else if (vf != null && !ok) vf.delete();
      } catch (Exception e) { ok = false; }
      vo = null; vu = null; vf = null;
      return ok;
    }
    @JavascriptInterface public void quit() { act.runOnUiThread(() -> act.finishAndRemoveTask()); }
    @JavascriptInterface public void update(String url, String sha) { act.update(url, sha); }
  }

  /** Mikrofon yalnızca oyunun kendi sayfasına, kullanıcı sesli sohbeti açınca verilir. */
  static class Chrome extends WebChromeClient {
    final MainActivity act;
    Chrome(MainActivity a) { act = a; }
    @Override public void onPermissionRequest(PermissionRequest r) {
      boolean ok = HOST.equals(r.getOrigin().getHost()) && r.getResources().length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]);
      if (!ok) { r.deny(); return; }
      if (act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
      if (act.mic != null) act.mic.deny();
      act.mic = r; act.requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1);
    }
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
    if (c != 1 || mic == null) return;
    if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) mic.grant(mic.getResources()); else mic.deny();
    mic = null;
  }

  /* ---------- güncelleme ---------- */
  void tell(String s, String m) {
    String q = m == null ? "" : m.replaceAll("[^\\p{L}\\p{N} .,:;()_-]", " ");
    runOnUiThread(() -> web.evaluateJavascript("window.__update&&__update('" + s + "','" + q + "')", null));
  }

  void update(String url, String sha) {
    if (url == null || !url.startsWith(REL) || sha == null || !sha.matches("[0-9a-f]{64}")) { tell("hata", "Geçersiz indirme adresi."); return; }
    if (!getPackageManager().canRequestPackageInstalls()) {
      tell("izin", ""); startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); return;
    }
    if (busy) return;
    busy = true;
    new Thread(() -> {
      File f = new File(getCacheDir(), "yeni.apk");
      try { download(url, sha, f); install(f); } catch (Exception e) { tell("hata", e.getMessage() == null ? e.toString() : e.getMessage()); } finally { f.delete(); busy = false; }
    }).start();
  }

  void download(String url, String sha, File f) throws Exception {
    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
    c.setConnectTimeout(15000); c.setReadTimeout(30000);
    try {
      if (c.getResponseCode() != 200) throw new Exception("Sunucu yanıtı: " + c.getResponseCode());
      long all = c.getContentLengthLong(), n = 0; int last = -1;
      MessageDigest d = MessageDigest.getInstance("SHA-256"); byte[] b = new byte[65536];
      try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(f)) {
        for (int r; (r = in.read(b)) > 0; ) {
          o.write(b, 0, r); d.update(b, 0, r); n += r;
          if (n > 300L << 20) throw new Exception("Dosya beklenenden büyük.");
          int p = all > 0 ? (int) (n * 100 / all) : 0; if (p != last) tell("iniyor", "" + (last = p));
        }
      }
      StringBuilder h = new StringBuilder(); for (byte x : d.digest()) h.append(String.format("%02x", x));
      if (!h.toString().equals(sha)) throw new Exception("İnen dosya bozuk, yeniden dene.");
    } finally { c.disconnect(); }
  }

  void install(File f) throws Exception {
    PackageInstaller pi = getPackageManager().getPackageInstaller();
    PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
    p.setAppPackageName(getPackageName()); p.setSize(f.length());
    int id = pi.createSession(p);
    try (PackageInstaller.Session s = pi.openSession(id)) {
      try (InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("oyun", 0, f.length())) {
        byte[] b = new byte[65536]; for (int r; (r = in.read(b)) > 0; ) o.write(b, 0, r); s.fsync(o);
      }
      int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
      s.commit(PendingIntent.getBroadcast(this, id, new Intent(DONE).setPackage(getPackageName()), fl).getIntentSender());
    } catch (Exception e) { pi.abandonSession(id); throw e; }
  }

  /* adlı sınıf: build-tools 34 içindeki d8, JDK 21'in adsız iç sınıflarını çeviremiyor */
  static class Result extends BroadcastReceiver {
    final MainActivity act;
    Result(MainActivity a) { act = a; }
    @SuppressWarnings("deprecation") @Override public void onReceive(Context c, Intent i) {
      int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
      if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
        Intent q = i.getParcelableExtra(Intent.EXTRA_INTENT); act.tell("kur", ""); if (q != null) act.startActivity(q);
      } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) act.tell("hata", "Kurulum iptal edildi.");
      else if (st != PackageInstaller.STATUS_SUCCESS) act.tell("hata", "Kurulamadı: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    }
  }
  final BroadcastReceiver result = new Result(this);

  void immersive() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
  @Override protected void onPause() { super.onPause(); web.evaluateJavascript("window.__pause&&__pause()", null); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
  @Override public void onBackPressed() { web.evaluateJavascript("window.__back&&__back()", null); }
  @Override protected void onDestroy() { unregisterReceiver(result); if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }
}
