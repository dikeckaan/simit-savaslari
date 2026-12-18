# Simit Savaşları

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

Node.js 24 veya üzeri gerekir. Sunucunun ek paket bağımlılığı yoktur.

```sh
node --test
node sunucu.js
```

Tarayıcıda http://localhost:8080 adresini aç. Sunucu statik dosyaları açılışta okur. Değişikliklerde yeniden başlat. Skorlar VERI dizininde SQLite ile saklanır. Tek kullanımlık bilet, mod ve süre denetimi kaba hileleri sınırlar. Testler gerçek skorlara dokunmaz.

Chrome ve Playwright kuruluysa `node kontrol/oyna.cjs` dokunma ve klavye senaryolarını geçici sunucuda çalıştırır. Gerekirse `npm install --no-save --package-lock=false playwright` ile test bağımlılığını kur. Test ekranları `cikti/test` dizinine yazılır. Salt okunur test durumu sadece localhost ve 127.0.0.1 üzerinde `?test=1` ile açılır.

## Mobil

Android ve iOS oyun kodunu, yazı tiplerini, sesleri ve resimleri paket içinde çalıştırır. Başlatmak için web sunucusu gerekmez. Skorlar ve tercihler cihazda tutulur. Telefonun paylaşım menüsü oyuncu istediğinde açılır. Her iki sürüm de uygulama arka plana geçince duraklar.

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
