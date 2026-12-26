using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Powderline")]
[assembly: AssemblyProduct("Powderline")]
[assembly: AssemblyVersion("3.6.0.0")]

/* Tek dosyalık kabuk: oyun ve WebView2 kitaplıkları EXE'nin içinde durur, ilk açılışta LocalAppData'ya açılır. */
static class Program {
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  static readonly string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BarutHatti");

  static byte[] Res(string n) {
    using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(n)) {
      if (s == null) return null;
      var m = new MemoryStream(); s.CopyTo(m); return m.ToArray();
    }
  }

  [STAThread] static void Main(string[] args) {
    SetProcessDPIAware();
    AppDomain.CurrentDomain.AssemblyResolve += (o, e) => {
      var b = Res(new AssemblyName(e.Name).Name + ".dll");
      return b == null ? null : Assembly.Load(b);
    };
    Application.EnableVisualStyles();
    Guncelle.Temizle();
    try { Start(args); } catch (Exception e) { MessageBox.Show("Oyun açılamadı.\n\n" + e.Message, "Powderline"); }
  }

  static void Start(string[] args) {
    string ver = Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId.ToString("N");
    string dir = Path.Combine(Root, "app-" + ver), ok = Path.Combine(dir, "ok");
    if (!File.Exists(ok)) {
      if (Directory.Exists(dir)) Directory.Delete(dir, true);
      Directory.CreateDirectory(dir);
      using (var z = new ZipArchive(new MemoryStream(Res("game.zip")))) z.ExtractToDirectory(dir);
      File.WriteAllBytes(Path.Combine(dir, "WebView2Loader.dll"), Res("WebView2Loader.dll"));
      File.WriteAllText(ok, "");
      foreach (var d in Directory.GetDirectories(Root, "app-*")) if (d != dir) try { Directory.Delete(d, true); } catch { }
    }
    Application.Run(new Win(Root, dir, args));
  }
}

class Win : Form {
  readonly WebView2 web = new WebView2();
  bool full; FormWindowState old; Guncelle gun;

  /* indirme başka iş parçacığında döner; oyuna haber pencerenin kendi sırasında gider */
  void Bildir(string s, string m) {
    try { BeginInvoke((Action)(() => { try { web.CoreWebView2.ExecuteScriptAsync("window.__update&&window.__update('" + s + "','" + m.Replace("\\", "/").Replace("'", " ").Replace("\r", " ").Replace("\n", " ") + "')"); } catch { } })); } catch { }
  }
  /* ayarlar güncellemeden ve tarayıcı belleğinden bağımsız bir dosyada durur; yarım yazılırsa yedek okunur */
  string ayar;
  static bool Saglam(string s) { return s != null && s.Length > 2 && s.Length < 4000000 && s[0] == '{' && s[s.Length - 1] == '}'; }
  string AyarOku() {
    foreach (var p in new[] { ayar, ayar + ".yedek" }) try { if (File.Exists(p)) { var s = File.ReadAllText(p).Trim(); if (Saglam(s)) return s; } } catch { }
    return null;
  }
  void AyarYaz(string s) {
    if (!Saglam(s)) return;
    try {
      Directory.CreateDirectory(Path.GetDirectoryName(ayar));
      File.WriteAllText(ayar + ".yeni", s);
      if (File.Exists(ayar)) File.Replace(ayar + ".yeni", ayar, ayar + ".yedek"); else File.Move(ayar + ".yeni", ayar);
    } catch { }
  }
  static string JsMetin(string s) {
    var b = new System.Text.StringBuilder("\"");
    foreach (char c in s) if (c < 32 || c > 126 || c == '"' || c == '\\' || c == '<') b.Append("\\u").Append(((int)c).ToString("x4")); else b.Append(c);
    return b.Append('"').ToString();
  }
  protected override void OnFormClosed(FormClosedEventArgs e) { base.OnFormClosed(e); if (gun != null && gun.Hazir) gun.Uygula(); }

  public Win(string root, string dir, string[] args) {
    Text = "Powderline"; BackColor = Color.Black; ClientSize = new Size(1280, 720);
    StartPosition = FormStartPosition.CenterScreen;
    Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
    web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = Color.Black; Controls.Add(web);
    bool windowed = Array.IndexOf(args, "--pencere") >= 0;
    string profile = "profile", extra = "";
    foreach (var a in args) { if (a.StartsWith("--profil=")) profile = "profile-" + Path.GetFileName(a.Substring(9)); if (a.StartsWith("--remote-debugging-port=")) extra = " " + a; }
    ayar = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "BarutHatti", profile == "profile" ? "ayarlar.json" : "ayarlar-" + profile.Substring(8) + ".json");
    if (!windowed) SetFull(true);
    Load += async (s, e) => {
      try {
        CoreWebView2Environment.SetLoaderDllFolderPath(dir);
        var opt = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required --disable-features=WebRtcHideLocalIpsWithMdns --force_high_performance_gpu --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows" + extra);
        var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(root, profile), opt);
        await web.EnsureCoreWebView2Async(env);
        var c = web.CoreWebView2;
        c.Settings.AreBrowserAcceleratorKeysEnabled = false; c.Settings.AreDefaultContextMenusEnabled = false;
        c.Settings.IsStatusBarEnabled = false; c.Settings.IsZoomControlEnabled = false; c.Settings.AreDevToolsEnabled = false;
        c.SetVirtualHostNameToFolderMapping("barut.example", Path.Combine(dir, "web"), CoreWebView2HostResourceAccessKind.Allow);
        c.WindowCloseRequested += (o, x) => Close();
        /* Edge'in kendi pencereleri hiç çıkmaz: izin soruları kendiliğinden yanıtlanır (7: art arda dosya kaydı, 9: ses), fotoğraf ve video sessizce İndirilenler'e iner, haberi oyun verir */
        c.PermissionRequested += (o, x) => { int k = (int)x.PermissionKind; x.State = (k == 7 || k == 9) && x.Uri.StartsWith("https://barut.example") ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny; };
        c.DownloadStarting += (o, x) => x.Handled = true;
        c.Settings.IsPasswordAutosaveEnabled = false; c.Settings.IsGeneralAutofillEnabled = false;
        c.NewWindowRequested += (o, x) => x.Handled = true;
        c.WebMessageReceived += (o, x) => { string m = x.TryGetWebMessageAsString(); if (m != null && m.StartsWith("ayar|") && x.Source.StartsWith("https://barut.example/")) { AyarYaz(m.Substring(5)); return; } if (m == "quit") Close(); if (m == "full") SetFull(!full); if (m == "surum") Process.Start("https://github.com/yelnoiy/barut-hatti/releases/latest");
          if (m == "yenile" && gun != null && gun.Hazir) { gun.Ac = true; Close(); }
          if (m != null && m.StartsWith("indir|") && x.Source.StartsWith("https://barut.example/")) { var q = m.Split('|'); if (q.Length == 3 && (gun == null || gun.Bitti)) { gun = new Guncelle(q[1], q[2], Bildir); gun.Basla(); } } };
        string ay = AyarOku(); if (ay != null) await c.AddScriptToExecuteOnDocumentCreatedAsync("if(location.origin==='https://barut.example')window.__ayar=" + JsMetin(ay));
        c.Navigate("https://barut.example/index.html?app=exe");
        web.Focus();
      } catch (WebView2RuntimeNotFoundException) {
        MessageBox.Show("Bu oyun Microsoft Edge WebView2 bileşenini kullanır ve bu bilgisayarda bulunamadı.\nMicrosoft'un sitesinden \"WebView2 Runtime\" kurup yeniden dene.", "Powderline"); Close();
      } catch (Exception ex) { MessageBox.Show("Oyun açılamadı.\n\n" + ex.Message, "Powderline"); Close(); }
    };
  }

  void SetFull(bool f) {
    if (f == full) return; full = f;
    if (f) { old = WindowState; WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
    else { FormBorderStyle = FormBorderStyle.Sizable; WindowState = old; }
  }
}

/* Kendini güncelleme: yeni EXE eskisinin yanına iner, özeti doğrulanır. Oyun kapanırken küçük bir .bat bırakılır;
   o da oyunun kapanmasını bekler, dosyaları değiştirir, istenmişse yenisini açar ve kendini siler. */
class Guncelle {
  const string Kaynak = "https://github.com/yelnoiy/barut-hatti/releases/download/";
  static readonly string Exe = Application.ExecutablePath, Yeni = Exe + ".yeni", Eski = Exe + ".eski";
  readonly string url, sha; readonly Action<string, string> haber;
  public volatile bool Hazir, Bitti; public bool Ac;
  public Guncelle(string u, string s, Action<string, string> h) { url = u; sha = s.ToLowerInvariant(); haber = h; }

  /* yarım kalan ya da işi biten dosyalar bir sonraki açılışta silinir */
  public static void Temizle() { foreach (var f in new[] { Yeni, Eski }) try { if (File.Exists(f)) File.Delete(f); } catch { } }

  public void Basla() { new Thread(Indir) { IsBackground = true }.Start(); }

  void Indir() {
    try {
      if (!Regex.IsMatch(url, "^" + Regex.Escape(Kaynak) + "[0-9A-Za-z._/-]+\\.exe$") || !Regex.IsMatch(sha, "^[0-9a-f]{64}$")) throw new Exception("Güncelleme adresi geçersiz.");
      ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072;
      FileStream f;
      try { f = new FileStream(Yeni, FileMode.Create, FileAccess.Write, FileShare.None); }
      catch (Exception) { Bitti = true; haber("yazilmaz", ""); return; }
      var r = (HttpWebRequest)WebRequest.Create(url); r.UserAgent = "BarutHatti"; r.Timeout = 30000; r.ReadWriteTimeout = 30000;
      byte[] ozet;
      using (f) using (var y = r.GetResponse()) using (var g = y.GetResponseStream()) using (var h = SHA256.Create()) {
        long top = y.ContentLength, al = 0; int son = -1, n; var b = new byte[65536];
        if (top > 400L * 1024 * 1024) throw new Exception("Dosya beklenenden büyük.");
        while ((n = g.Read(b, 0, b.Length)) > 0) {
          f.Write(b, 0, n); h.TransformBlock(b, 0, n, null, 0); al += n;
          int yz = top > 0 ? (int)(al * 100 / top) : 0; if (yz != son) { son = yz; haber("iniyor", yz.ToString()); }
        }
        h.TransformFinalBlock(b, 0, 0); ozet = h.Hash;
      }
      if (BitConverter.ToString(ozet).Replace("-", "").ToLowerInvariant() != sha) throw new Exception("İnen dosya bozuk, yeniden dene.");
      Hazir = true; Bitti = true; haber("hazir", "");
    } catch (Exception e) { Temizle(); Bitti = true; haber("hata", e.Message); }
  }

  /* .bat yalnızca İngilizce harf içerir; yollar ortam değişkeniyle geçer, böylece Türkçe harfli ve boşluklu klasörler bozulmaz */
  public void Uygula() {
    try {
      string bat = Path.Combine(Path.GetTempPath(), "barut-guncelle-" + Guid.NewGuid().ToString("N") + ".bat");
      File.WriteAllText(bat, string.Join("\r\n", new[] {
        "@echo off", "set N=0",
        ":bekle",
        "\"%SystemRoot%\\System32\\tasklist.exe\" /nh /fi \"PID eq %BH_PID%\" 2>nul | \"%SystemRoot%\\System32\\find.exe\" \" %BH_PID% \" >nul",
        "if errorlevel 1 goto tasi",
        "set /a N+=1", "if %N% geq 40 goto son",
        "\"%SystemRoot%\\System32\\ping.exe\" -n 2 127.0.0.1 >nul", "goto bekle",
        ":tasi",
        "move /y \"%BH_EXE%\" \"%BH_EXE%.eski\" >nul 2>nul", "if errorlevel 1 goto son",
        "move /y \"%BH_EXE%.yeni\" \"%BH_EXE%\" >nul 2>nul", "if errorlevel 1 goto geri",
        "if not \"%BH_AC%\"==\"1\" goto sil",
        "start \"\" \"%BH_EXE%\"", "if errorlevel 1 goto geri",
        ":sil", "del /f /q \"%BH_EXE%.eski\" >nul 2>nul", "goto son",
        ":geri", "move /y \"%BH_EXE%.eski\" \"%BH_EXE%\" >nul 2>nul", "if \"%BH_AC%\"==\"1\" start \"\" \"%BH_EXE%\"",
        ":son", "(goto) 2>nul & del /f /q \"%~f0\"", "" }), System.Text.Encoding.ASCII);
      var p = new ProcessStartInfo(Environment.GetEnvironmentVariable("ComSpec") ?? "cmd.exe", "/d /c \"\"" + bat + "\"\"") { UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = Path.GetTempPath() };
      p.EnvironmentVariables["BH_EXE"] = Exe; p.EnvironmentVariables["BH_PID"] = Process.GetCurrentProcess().Id.ToString(); p.EnvironmentVariables["BH_AC"] = Ac ? "1" : "0";
      Process.Start(p);
    } catch { }
  }
}
