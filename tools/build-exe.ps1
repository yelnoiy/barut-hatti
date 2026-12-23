# Windows EXE üretir: dist\Barut-Hatti.exe
# WebView2 SDK DLL'leri gerekir (Microsoft.Web.WebView2 NuGet paketi ya da pywebview içindeki kopya).
param([string]$WebView2 = "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\Lib\site-packages\webview\lib")
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot; $b = "$root\build\exe"; $dist = "$root\dist"
New-Item -ItemType Directory -Force $b, $dist | Out-Null
$core = "$WebView2\Microsoft.Web.WebView2.Core.dll"; $wf = "$WebView2\Microsoft.Web.WebView2.WinForms.dll"
$loader = "$WebView2\runtimes\win-x64\native\WebView2Loader.dll"
foreach ($f in $core, $wf, $loader) { if (-not (Test-Path $f)) { throw "Bulunamadı: $f" } }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = "$b\game.zip"; if (Test-Path $zip) { Remove-Item $zip }
$z = [IO.Compression.ZipFile]::Open($zip, 'Create')
Get-ChildItem "$root\web" -Recurse -File | ForEach-Object {
  $n = 'web/' + $_.FullName.Substring("$root\web\".Length).Replace('\', '/')
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, $n, 'Optimal') }
$z.Dispose()
$fw = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
& "$fw\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/out:$dist\Barut-Hatti.exe" "/win32icon:$root\windows\icon.ico" `
  "/r:$core" "/r:$wf" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll `
  "/res:$zip,game.zip" "/res:$loader,WebView2Loader.dll" "/res:$core,Microsoft.Web.WebView2.Core.dll" "/res:$wf,Microsoft.Web.WebView2.WinForms.dll" "$root\windows\Program.cs"
if ($LASTEXITCODE) { throw 'Derleme başarısız' }
Get-Item "$dist\Barut-Hatti.exe" | Select-Object Name, Length
