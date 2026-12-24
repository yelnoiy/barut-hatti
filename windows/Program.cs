using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Barut Hattı")]
[assembly: AssemblyProduct("Barut Hattı")]
[assembly: AssemblyVersion("2.0.0.0")]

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
    try { Start(args); } catch (Exception e) { MessageBox.Show("Oyun açılamadı.\n\n" + e.Message, "Barut Hattı"); }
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
  bool full; FormWindowState old;

  public Win(string root, string dir, string[] args) {
    Text = "Barut Hattı"; BackColor = Color.Black; ClientSize = new Size(1280, 720);
    StartPosition = FormStartPosition.CenterScreen;
    Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
    web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = Color.Black; Controls.Add(web);
    bool windowed = Array.IndexOf(args, "--pencere") >= 0;
    string profile = "profile", extra = "";
    foreach (var a in args) { if (a.StartsWith("--profil=")) profile = "profile-" + Path.GetFileName(a.Substring(9)); if (a.StartsWith("--remote-debugging-port=")) extra = " " + a; }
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
        c.PermissionRequested += (o, x) => { if (x.PermissionKind == CoreWebView2PermissionKind.Microphone && x.Uri.StartsWith("https://barut.example/")) x.State = CoreWebView2PermissionState.Allow; };
        c.NewWindowRequested += (o, x) => x.Handled = true;
        c.WebMessageReceived += (o, x) => { string m = x.TryGetWebMessageAsString(); if (m == "quit") Close(); if (m == "full") SetFull(!full); if (m == "surum") System.Diagnostics.Process.Start("https://github.com/yelnoiy/barut-hatti/releases/latest"); };
        c.Navigate("https://barut.example/index.html?app=exe");
        web.Focus();
      } catch (WebView2RuntimeNotFoundException) {
        MessageBox.Show("Bu oyun Microsoft Edge WebView2 bileşenini kullanır ve bu bilgisayarda bulunamadı.\nMicrosoft'un sitesinden \"WebView2 Runtime\" kurup yeniden dene.", "Barut Hattı"); Close();
      } catch (Exception ex) { MessageBox.Show("Oyun açılamadı.\n\n" + ex.Message, "Barut Hattı"); Close(); }
    };
  }

  void SetFull(bool f) {
    if (f == full) return; full = f;
    if (f) { old = WindowState; WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
    else { FormBorderStyle = FormBorderStyle.Sizable; WindowState = old; }
  }
}
