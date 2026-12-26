# Powderline

Eski adı Barut Hattı.

Tarayıcı teknolojisiyle yazılmış, Windows ve Android'de çalışan birinci şahıs nişancı oyunu: 5'e 5 modlar ve 48 kişilik battle royale. Tek başına botlarla ya da altı haneli oda koduyla arkadaşlarınla oynanır. Asker, silah ve harita modelleri CC0 ve CC BY lisanslı kaynaklardan uyarlandı (liste: [THIRD-PARTY.md](THIRD-PARTY.md)); seslerin çoğu ve kalan her şey bu depodaki kodla üretilir.

![Ana menü](docs/menu.jpg)

| | |
|---|---|
| ![Gecekondu haritasında takım savaşı](docs/catisma.jpg) | ![Kapadokya haritasında bölge ele geçirme](docs/kapadokya.jpg) |
| ![Battle royale adası](docs/battle-royale.jpg) | ![Liman haritası](docs/liman.jpg) |

## İndir

[Son sürüm](https://github.com/yelnoiy/barut-hatti/releases/latest) sayfasından:

- **Windows:** `Powderline.exe`. Kurulum yok, tek dosya. Windows 10/11 64 bit ve Microsoft Edge WebView2 gerekir (Windows 11'de hazır gelir). Dosya sertifikayla imzalı olmadığı için SmartScreen uyarı verebilir.
- **Android:** `Powderline.apk`. Android 8 ve üstü, güncel Android System WebView. Play Store dışından kurulum izni ister.

## Online oynama

1. Bir kişi **Online > Oda kur** der. Sunucu onun cihazıdır.
2. Çıkan altı haneli kodu arkadaşlarına gönderir.
3. Diğerleri kodu yazıp **Katıl** der. Boş yerleri botlar doldurur, maç sürerken de girilebilir.

Bilmen gerekenler:

- Oda sahibi oyunu kapatırsa maç biter. Telefonda oda kuran kişi uygulamadan çıkarsa da öyle.
- Oyuncular birbirini [PeerJS](https://peerjs.com) projesinin ücretsiz ortak sunucusu üzerinden bulur, sonra doğrudan bağlanır.
- Doğrudan bağlantı kurulamazsa (mobil veri, kurumsal ağ, bazı modemler) oyun altı saniye içinde kendi aktarma sunucusuna geçer. O zaman oyun verisi Cloudflare üzerinden geçer ve gecikme biraz artar. Sunucu yine oda sahibinin cihazıdır. İlk aktarma sunucusuna ulaşılamazsa sırayla beş yedek denenir.
- Doğrudan bağlantı yüzünden odadakiler birbirinin IP adresini görebilir. Kodu yalnızca tanıdıklarınla paylaş.
- Herkes aynı sürümü kullanmalı. 3.6.0, eski sürümlerle aynı odaya giremez.
- Aktarma sunucusu üzerinden bir odaya en çok dokuz misafir girebilir.
- Battle royale online oynanırken oda sahibinin cihazı bütün maçı yürütür (bilgisayarda 48, telefonda 32 kişi); odayı bilgisayardan kurmak daha akıcı olur.

### Arkadaşlar

- Sekiz haneli arkadaş koduyla istek gönderilir. Arkadaşının açık olup olmadığını görür, onu odana çağırabilirsin.
- Arkadaş listesi, istatistikler ve sıralama yalnızca senin cihazında durur. Oyunun hesap sunucusu yoktur; sıralama arkadaşların ve birlikte oynadıkların arasındadır.
- Çevrimiçi durumun PeerJS sunucusu üzerinden, yalnızca listendeki arkadaşlarına gider. Ayarlar'dan kapatabilirsin.
- Oda sahibi oyuncuyu susturabilir, atabilir, rapor görebilir. Oyun olağan dışı isabet oranlarını oda sahibine bildirir ama kimseyi kendiliğinden atmaz.

## Oyun

- **34 mod:** Bomba, battle royale, takım savaşı, herkes tek, silah yarışı, 1v1 ve 2v2 düello, bölge ele geçirme, tepenin kralı, bayrak kapmaca, künye toplama, rehine kurtarma, VIP koruma, zombi dalgaları, enfeksiyon, saklambaç, çöken zemin, sıcak patates, kale kuşatması, soygun, korsan savaşı, katil kim, boss savaşı, yarış, adada 16'ya 16 büyük savaş, haftanın modu, sekiz bölümlük senaryo, öğretici, nişan antrenmanı, atış poligonu ve özel kurallı dört mod
- **Battle royale:** 720 x 720 metrelik ada, 48 oyuncuya kadar bot, tek, ikili ya da dörtlü takım, uçaktan atlama, ganimet, iki büyük silah, cip, motosiklet, kamyon, sayılı top mermisi ve füzesi olan zırhlı, helikopter ve tekne, daralan alan, yaralıyı kaldırma, geri çağırma kulesi, hava desteği
- **Banka soygunu:** Matkabı kur, kasa dairesini aç, para, altın ve elmas çantalarını kamyonete taşı; devre arasında taraflar değişir
- **Korsan savaşı:** İki yelkenli açık denizde. Dümeni tut, yelkeni aç, topları doldur; halatla karşı gemiye atla, batır ya da kıç güvertesini ele geçir
- **Araçlar:** Motosiklet sürerken ve araçta yolcuyken ateş edilir, rakip ezilir, kamera tekerlekle uzaklaşır ya da birinci şahsa geçer. Tankın kulesi gövdeden ayrı döner, sürücüsü ve nişancısı ayrı kişi olabilir, paleti kopunca yerinde kalır ve tamir edilir
- **Silah yarışı ayarları:** Hangi silahların olacağı, sırası, kademe ve el sayısı, kademe başına leş ve süre seçilebilir
- **30 harita:** Şehir Bankası, Toz 2, Kervansaray, Liman, Kar Üssü, Türk Çarşısı, Kapalıçarşı, Galata, Kapadokya, metro, gemi, hastane ve diğerleri. Hava ve saat seçilebilir; kapı, asansör, halat, patlayan variller, kırılan siperler ve yıkılan duvarlar vardır
- **Harita düzenleyici:** Kendi haritanı düz ya da 3D ekranda çiz, kodla paylaş ya da odanda oynat
- **63 silah** ve eklentileri, yakın dövüş silahları, dokuz çeşit bomba, zırh, para ve market
- Günlük görevler, başarımlar, maçla kazanılan parayla açılan kasa. Gerçek para yoktur, kasadan çıkanlar yalnızca görünüştür
- Dans, kıyafet, amblem, son leş tekrarı ve kazananlar sahnesi
- Seviye atladıkça açılan kaplamalar, üç bot zorluğu, bot emirleri, ölünce takım arkadaşlarını izleme
- Canlı şehirler: çarşı ve sokak haritalarında kediler, güvercinler, martılar, tezgâh başında satıcılar ve uzaktan ezan. Ayarlar'dan kapatılabilir
- Fotoğraf modu: maçı dondur, kamerayı gezdir, filtre ve bulanıklık seç, resmi kaydet. Tekrar izlerken de açılır, online maçta maç durmaz
- Maç tekrarı izleme ve video olarak kaydetme, maçın yıldızı sahnesi
- Türkçe ve İngilizce arayüz
- Klavye ve fare, dokunmatik ekran, telefonda hareketle nişan (gyro), oyun kolu

| Tuş | İş | Tuş | İş |
|---|---|---|---|
| W A S D | Hareket | R | Şarjör |
| Boşluk | Zıpla | E | Kullan, bomba kur ya da çöz |
| Sol Ctrl | Eğil | B | Market |
| Sol Shift, sol Alt | Depar, sessiz yürü | G | Silahı bırak |
| Z, X | Yaslan | V | Bot emirleri |
| 1-5, tekerlek | Silah seç (sürücüde tekerlek kamera uzaklığı) | Tab | Skor tablosu |
| C | Yat | T | Sohbet |
| Y | Konuş (basılı tut) | J | Dans |
| P | Kamera | Orta tuş | Takıma işaret |
| M | Büyük harita (battle royale) | N | Sağlık çantası (battle royale) |

Tuşlar Ayarlar'dan değiştirilebilir.

## Güncelleme

Oyun açılışta GitHub'daki son sürüme bakar. Android'de **Güncelle** düğmesi yeni APK'yı indirir, sağlamasını denetler ve sistemin kurma ekranını açar; ilk seferde bu uygulamaya kurma izni vermen gerekir. Windows'ta **Güncelle** yeni EXE'yi indirir, sağlamasını denetler, küçük bir BAT dosyasıyla eskisinin yerine koyup oyunu yeniden açar; BAT kendini siler. Windows'taki bu özellik 2.3.0 ile geldi, 2.2.0 ve öncesi bir kez elle güncellenmelidir.

## Telefonda akıcılık

Oyun ilk açılışta kaliteyi kendi seçer. Kare düşerse çözünürlüğü azaltır, cihaz rahatlayınca geri yükseltir. Takılma sürerse Ayarlar'dan **Kalite: Düşük** seç; telefon ısınıyorsa **Kare sınırı: 30** yap. **Ekran kartı tasarrufu** açık gelir: Yüksek ve Ultra'da kartın işini yaklaşık üçte bir azaltır.

## Kaynaktan çalıştırma

```
node tools/serve.mjs
```

Sonra `http://127.0.0.1:8123` adresini aç. Paketleri üretmek için:

- `tools/build-exe.ps1`: Windows EXE. .NET Framework derleyicisi ve WebView2 SDK dosyaları gerekir.
- `tools/build-apk.ps1`: Android APK. Android SDK build-tools ve JDK gerekir, Gradle gerekmez. İmza anahtarını ilk çalıştırmada `android/` içine üretir; anahtar depoya girmez.
- `tools/modeller/`: kaynak modelleri oyunun biçimine çeviren betikler. Kaynak dosyalar depoda yoktur, yalnızca nasıl yapıldığını gösterir; oyunu derlemek için gerekmez.

| Klasör | İçerik |
|---|---|
| `web/js/game.js`, `modes.js` | Kurallar, botlar, ekonomi, modlar |
| `web/js/br.js`, `brmap.js`, `brshow.js` | Battle royale |
| `web/js/net.js`, `soc.js`, `voice.js` | Oda kodu, bağlantı, arkadaşlar, ses |
| `web/js/world.js`, `maps2.js`, `edit.js`, `esya.js`, `gfx.js`, `guns.js`, `guns3.js`, `human.js` | Harita, çizim, silahlar, askerler |
| `web/js/kip.js`, `kipada.js`, `kipyeni.js`, `kipyenis.js`, `senaryo.js`, `sakla.js`, `ogren.js` | Yeni modlar, senaryo, saklambaç, öğretici |
| `web/js/canli.js`, `foto.js`, `ggayar.js` | Canlı şehirler, fotoğraf modu, silah yarışı ayarları |
| `web/js/isin.js`, `cim.js`, `sus.js`, `gi.js`, `cos.js` | Işın izleme, bitkiler, harita süsleri, kıyafetler |
| `web/js/tasitk.js`, `tasit.js` | Taşıtlar |
| `web/js/ui.js`, `main.js`, `show.js`, `audio.js` | Arayüz, döngü, efektler, ses |
| `relay/worker.js` | Aktarma sunucusu (Cloudflare Worker ve Durable Object) |
| `relay/dost.js` | Arkadaş isteklerini bekleten kutu (Cloudflare Worker) |
| `windows/`, `android/` | EXE ve APK kabukları |

Oyunu kendi adına dağıtacaksan `relay/worker.js` dosyasını kendi Cloudflare hesabına kur (Durable Object bağlaması `ODA`, sınıf `Oda`) ve `web/js/net.js` içindeki `RELAY` listesini değiştir.

Kullanılan üçüncü taraf bileşenler: [THIRD-PARTY.md](THIRD-PARTY.md)
