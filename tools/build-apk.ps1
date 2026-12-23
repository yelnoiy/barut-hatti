# Android APK üretir: dist\Barut-Hatti.apk  (Gradle gerekmez; Android SDK build-tools ve JDK yeterli)
param([string]$Sdk = "$env:USERPROFILE\AndroidSdk", [string]$Tools = '34.0.0', [string]$Platform = 'android-35')
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot; $b = "$root\build\apk"; $dist = "$root\dist"; $bt = "$Sdk\build-tools\$Tools"; $jar = "$Sdk\platforms\$Platform\android.jar"
if (Test-Path $b) { Remove-Item -Recurse -Force $b }
New-Item -ItemType Directory -Force "$b\classes", "$b\dex", $dist | Out-Null
function Run { param($exe) & $exe @args; if ($LASTEXITCODE) { throw "Başarısız: $exe" } }
Run "$bt\aapt2.exe" compile --dir "$root\android\res" -o "$b\res.zip"
Run "$bt\aapt2.exe" link -I $jar --manifest "$root\android\AndroidManifest.xml" -o "$b\u.apk" "$b\res.zip"
Run javac --release 11 -nowarn -encoding UTF-8 -classpath $jar -d "$b\classes" "$root\android\src\com\yelnoiy\baruthatti\MainActivity.java"
$cls = (Get-ChildItem "$b\classes" -Recurse -Filter *.class).FullName
Run "$bt\d8.bat" --release --min-api 26 --lib "$Sdk\platforms\android-34\android.jar" --output "$b\dex" @cls
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [IO.Compression.ZipFile]::Open("$b\u.apk", 'Update'); [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, "$b\dex\classes.dex", 'classes.dex')
# aapt2 -A Windows'ta yollara ters eğik çizgi yazar ve Android dosyaları bulamaz; bu yüzden oyunu kendimiz ekliyoruz.
Get-ChildItem "$root\web" -Recurse -File | ForEach-Object {
  $n = 'assets/web/' + $_.FullName.Substring("$root\web\".Length).Replace('\', '/')
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, $n) }
$z.Dispose()
Run "$bt\zipalign.exe" -f 4 "$b\u.apk" "$b\a.apk"
# İmza anahtarı depoya girmez. Kaybolursa aynı uygulamaya güncelleme imzalanamaz.
$ks = "$root\android\release.keystore"; $pf = "$root\android\signing.txt"
if (-not (Test-Path $ks)) {
  $c = [char[]]'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; $r = New-Object byte[] 28; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($r)
  $p = -join ($r | ForEach-Object { $c[$_ % $c.Length] }); [IO.File]::WriteAllText($pf, $p)
  Run keytool -genkeypair -keystore $ks -storetype PKCS12 -alias barut -keyalg RSA -keysize 3072 -validity 12000 '-storepass:file' $pf -dname 'CN=Barut Hatti' }
Run "$bt\apksigner.bat" sign --ks $ks --ks-pass "file:$pf" --out "$dist\Barut-Hatti.apk" "$b\a.apk"
Run "$bt\apksigner.bat" verify --verbose "$dist\Barut-Hatti.apk"
Get-Item "$dist\Barut-Hatti.apk" | Select-Object Name, Length
