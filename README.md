# Barut Hattı

Tarayıcı teknolojisiyle yazılmış, Windows ve Android'de çalışan 5'e 5 birinci şahıs nişancı oyunu. Tek başına botlarla ya da altı haneli oda koduyla arkadaşlarınla oynanır. Modeller, dokular, animasyonlar ve sesler bu depodaki kodla üretilir; dışarıdan alınmış model, doku ya da ses dosyası yoktur.

![Ana menü](docs/menu.jpg)

| | |
|---|---|
| ![Toz 2 haritasında takım savaşı](docs/catisma.jpg) | ![Liman haritası](docs/liman.jpg) |

## İndir

[Son sürüm](https://github.com/yelnoiy/barut-hatti/releases/latest) sayfasından:

- **Windows:** `Barut-Hatti.exe`. Kurulum yok, tek dosya. Windows 10/11 64 bit ve Microsoft Edge WebView2 gerekir (Windows 11'de hazır gelir). Dosya sertifikayla imzalı olmadığı için SmartScreen uyarı verebilir.
- **Android:** `Barut-Hatti.apk`. Android 8 ve üstü, güncel Android System WebView. Play Store dışından kurulum izni ister.

## Online oynama

1. Bir kişi **Online > Oda kur** der. Sunucu onun cihazıdır.
2. Çıkan altı haneli kodu arkadaşlarına gönderir.
3. Diğerleri kodu yazıp **Katıl** der. Boş yerleri botlar doldurur, maç sürerken de girilebilir.

Bilmen gerekenler:

- Oda sahibi oyunu kapatırsa maç biter. Telefonda oda kuran kişi uygulamadan çıkarsa da öyle.
- Oyuncular birbirini [PeerJS](https://peerjs.com) projesinin ücretsiz ortak sunucusu üzerinden bulur, sonra doğrudan bağlanır.
- Doğrudan bağlantı kurulamazsa (mobil veri, kurumsal ağ, bazı modemler) oyun altı saniye içinde kendi aktarma sunucusuna geçer. O zaman oyun verisi Cloudflare üzerinden geçer ve gecikme biraz artar. Sunucu yine oda sahibinin cihazıdır.
- Doğrudan bağlantı yüzünden odadakiler birbirinin IP adresini görebilir. Kodu yalnızca tanıdıklarınla paylaş.
- Herkes son sürümü kullanmalı. 1.0.0 aktarma sunucusunu tanımaz.

## Oyun

- **Modlar:** Bomba (yedi raundu ilk alan), takım savaşı, herkes tek, silah yarışı, atış poligonu
- **Haritalar:** Toz 2, Kervansaray, Liman, Kar Üssü, Türk Çarşısı
- **29 silah**, 6 yakın dövüş silahı, el bombası, flaş, sis, zırh, para ve market
- Seviye atladıkça açılan kaplamalar, üç bot zorluğu, bot emirleri, ölünce takım arkadaşlarını izleme
- Klavye ve fare, dokunmatik ekran, oyun kolu

| Tuş | İş | Tuş | İş |
|---|---|---|---|
| W A S D | Hareket | R | Şarjör |
| Boşluk | Zıpla | E | Kullan, bomba kur ya da çöz |
| Sol Ctrl | Eğil | B | Market |
| Sol Shift | Sessiz yürü | G | Silahı bırak |
| Z, X | Yaslan | V | Bot emirleri |
| 1-5, tekerlek | Silah seç | Tab | Skor tablosu |

Tuşlar Ayarlar'dan değiştirilebilir.

## Telefonda akıcılık

Oyun ilk açılışta kaliteyi kendi seçer. Kare düşerse çözünürlüğü azaltır, cihaz rahatlayınca geri yükseltir. Takılma sürerse Ayarlar'dan **Kalite: Düşük** seç; telefon ısınıyorsa **Kare sınırı: 30** yap.

## Kaynaktan çalıştırma

```
node tools/serve.mjs
```

Sonra `http://127.0.0.1:8123` adresini aç. Paketleri üretmek için:

- `tools/build-exe.ps1`: Windows EXE. .NET Framework derleyicisi ve WebView2 SDK dosyaları gerekir.
- `tools/build-apk.ps1`: Android APK. Android SDK build-tools ve JDK gerekir, Gradle gerekmez. İmza anahtarını ilk çalıştırmada `android/` içine üretir; anahtar depoya girmez.
- `node tools/bake.mjs`: asker modellerini yeniden üretir (`web/models.bin`).

| Klasör | İçerik |
|---|---|
| `web/js/game.js` | Kurallar, botlar, ekonomi |
| `web/js/net.js` | Oda kodu ve bağlantı |
| `web/js/world.js`, `gfx.js`, `guns.js`, `human.js` | Harita, çizim, silahlar, askerler |
| `web/js/ui.js`, `main.js`, `show.js`, `audio.js` | Arayüz, döngü, efektler, ses |
| `relay/worker.js` | Aktarma sunucusu (Cloudflare Worker ve Durable Object) |
| `windows/`, `android/` | EXE ve APK kabukları |

Oyunu kendi adına dağıtacaksan `relay/worker.js` dosyasını kendi Cloudflare hesabına kur (Durable Object bağlaması `ODA`, sınıf `Oda`) ve `web/js/net.js` içindeki `RELAY` adresini değiştir.

Kullanılan üçüncü taraf bileşenler: [THIRD-PARTY.md](THIRD-PARTY.md)
