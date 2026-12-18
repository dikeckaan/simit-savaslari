# Simit Savaşları 2.0

## Simit Kapmaca

**Hızlı Maç** 11 saniye içinde diğer oyuncuları bulur. **Oda kur** ile altı haneli özel kod oluşturulur. Koda dokunup davet paylaşabilir, **Kodla katıl** ile arkadaşının odasına girebilirsin. Kurucu başlattığında boş yerler botlara gider. Sekiz martı 90 saniyede en çok puanı toplamaya çalışır. Son 15 saniyede altın simit üç puandır.

Sürükle veya WASD ile yön ver. Dalış (Boşluk, sol tık veya A) rakibe çarpınca en çok iki simit düşürür. Rüzgâr (E, sağ tık veya B) yakındaki rakipleri iter. Maç menüsü süreyi durdurmaz. Rövanşa katılanlar 9 saniye sonra veya herkes hazır olduğunda tekrar oynar. Takma ad, atkı ve maç istatistikleri cihazda tutulur.

Tek Node süreci, ws (MIT) ile /arena üzerinden protokol 2 kullanır. Sunucu 30 Hz fizik ve 15 Hz görüntü güncellemesi çalıştırır. Geçici koltuk anahtarıyla 15 saniye yeniden bağlanma süresi vardır. Sunucu yeniden başlatılırsa maçlar kapanır. Tek kopya çalıştırın ve ters vekilde WebSocket yükseltmesine izin verin. Mobil istemciler wss://simit.kaandikec.com/arena adresine bağlanır.

120 oda, 600 bağlantı, IP başına dakikada 50 bağlantı ve 768 bayt ileti sınırı vardır. Hız sınırlaması için güvenilir proxy istemci IP başlığını kendisi yazmalıdır. Profil yereldir, kimlik doğrulaması yapmaz. Takma ad filtresi sınırlıdır. Sohbet yoktur. Kötüye kullanımı destek adresine bildirin. Ek ücretli hizmet kurulmaz, sunucu ve trafik kullanımı oyuncu sayısıyla artar.

## Tek oyunculu

Boğaz’da uç, vapurdan atılan simitleri kap ve dalışlarla rakiplerini yen. Her dalgada bir güç seç. Beşinci dalgada Karga Kral, onuncuda Vapur Kedisi, on beşincide Baş Zabıta gelir.

**Rahat** varsayılan moddur. Altı can ve iki dalışla başlarsın. Ekranı sürükleyerek uçarsın. Her basış tek dalış yapar. İlk dalgada tüm rakipleri temizle veya altı simit toplayıp en az bir rakibi yen. Simitler yalnızca üçüncü dalgadan sonra sunulabilen Susam Mıknatısı kartını seçersen sana çekilir. Patron dalgalarında patronu yenmen gerekir.

**Klasik** beş can ve iki dalışla başlar. Rakipleri temizleyerek ilerlersin. Web skor tabloları moda göre ayrıdır. Önceki sürümün rekorları Klasik modda korunur.

| Eylem | Telefon | Klavye ve fare | Oyun kolu |
|---|---|---|---|
| Uç | Herhangi bir yerden sürükle | WASD veya oklar | Sol çubuk |
| Dal | Hedefe dokun veya Dalış’a bas | Boşluk, J veya tıkla | A |
| Bomba bırak | Bomba | K, X veya sağ tık | B / X |
| Çığlık | Çığlık | L, C veya E | Y |
| Duraklat | Sağ üst düğme | Esc veya P | Başlat |

## Web

Node.js 24 veya üzeri gerekir. Paketler kilit dosyasından kurulur.

```sh
npm ci --ignore-scripts
node --test
node sunucu.js
```

Tarayıcıda http://localhost:8080 adresini aç. Sunucu statik dosyaları açılışta okur. Değişikliklerde yeniden başlat. Skorlar VERI dizininde SQLite ile saklanır. Tek kullanımlık bilet, mod ve süre denetimi kaba hileleri sınırlar. Testler gerçek skorlara dokunmaz.

Chrome ve Playwright kuruluysa `node kontrol/oyna.cjs` dokunma ve klavye senaryolarını geçici sunucuda çalıştırır. Gerekirse `npm install --no-save --package-lock=false playwright` ile test bağımlılığını kur. Test ekranları `cikti/test` dizinine yazılır. Salt okunur test durumu sadece localhost ve 127.0.0.1 üzerinde `?test=1` ile açılır.

## Mobil

Android ve iOS oyun kodunu, yazı tiplerini, sesleri ve resimleri paket içinde çalıştırır. Başlatmak için web sunucusu gerekmez. Skorlar ve tercihler cihazda tutulur. Telefonun paylaşım menüsü oyuncu istediğinde açılır. Tek oyunculu oyun arka plana geçince duraklar. Çevrimiçi maç diğer oyuncularla devam eder.

```sh
node mobil/hazirla.mjs
(cd mobil/android && ./gradlew assembleDebug)
```

Android için JDK 21, Android SDK 36 ve ANDROID_HOME kullanılır. Gradle web dosyalarını derlemeden önce de günceller. Üretim imzası için SIMIT_KEYSTORE, SIMIT_ALIAS, SIMIT_STORE_PASSWORD ve SIMIT_KEY_PASSWORD gerekir. Bu Mac’te `mobil/android/imzala-macos.sh` mevcut yükleme anahtarı ve Anahtar Zinciri kaydıyla imzalar. Mevcut uygulama için yeni anahtar oluşturma. İmzalı APK ve AAB `cikti` dizinine yazılır.

iOS için web dosyalarını hazırladıktan sonra `mobil/ios/Simit.xcodeproj` projesinde Simit şemasını aç. iOS 16 ve üzerini hedefler. XcodeGen yalnız proje tanımını değiştirdikten sonra gerekir. Bu durumda `(cd mobil/ios && xcodegen generate)` çalıştır. Simülatör testleri için Product → Test kullan. Cihaz arşivi için Apple hesabını ve doğru takımı seç. `ExportOptions.plist` yalnız TestFlight dahili yüklemesi içindir.

## Dağıtım

Web uygulaması Coolify üzerinde Dockerfile ile çalışır. Önceki kurulum notuna göre main dalı her gece 02.00’de (Türkiye saati) yayına alınır. Mobil derlemeler bu işlemin dışındadır. Mağaza test notları ve varlık kaynakları `magaza` dizinindedir.

### GitHub Actions ile dahili test

`main` dalına oyun, mobil kaynaklar, paket sürümü veya mobil iş akışı değişikliği gönderildiğinde **Mobil dahili test** çalışır. Sürüm `package.json` dosyasından gelir. Derleme numarası iş akışı sıra numarasına 2 eklenerek belirlenir. Yeni numara için Actions üzerinden **Run workflow** ile main dalında yeni çalıştırma başlatılabilir.

Settings → Secrets and variables → Actions altında gerekli depo sırları şunlardır.

- Android için `SIMIT_KEYSTORE_BASE64` (mevcut yükleme anahtarı), `SIMIT_STORE_PASSWORD` ve `PLAY_SERVICE_ACCOUNT` (bu oyunun test kanalına yayın yetkili Google hizmet hesabının JSON içeriği).
- iOS için `ASC_KEY_ID`, `ASC_ISSUER_ID` ve `ASC_PRIVATE_KEY` (App Store Connect takım anahtarının çok satırlı p8 içeriği). Takımın imzalama ve TestFlight erişimi gerekir.

Erişimi eksik platformda yalnızca derleme kontrolü yapılır. Başarılı bir derleme tek başına dağıtım anlamına gelmez. Yükleme adımları Google Play internal kanalını ve mevcut TestFlight dahili grubunu hedefler. Anahtarları Git’e eklemeyin.

GitHub’ın macOS çalıştırıcısı iOS imzası için ayrıca `IOS_DIST_P12` (Base64 dağıtım sertifikası ve özel anahtarı), `IOS_DIST_PASSWORD` ve `IOS_DIST_PROFILE` (Base64 App Store profili) kullanır. Sertifikayı ve profili geçerlilik süreleri dolmadan birlikte yenileyin. Yerel Xcode projesi otomatik imzalamayı kullanmaya devam eder.
