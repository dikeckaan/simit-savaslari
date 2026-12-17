# Simit Savaşları

Boğaz’da uç, vapurdan atılan simitleri kap ve dalışlarla rakiplerini yen. Her dalgada bir güç seç. Beşinci dalgada Karga Kral, onuncuda Vapur Kedisi, on beşincide Baş Zabıta gelir.

**Rahat** varsayılan moddur. Yedi can, üç dalış ve daha geniş simit yakalama alanıyla başlarsın. Ekranı sürüklerken yakındaki rakiplere otomatik dalarsın. İlk dalgada dört simit toplamak veya üç rakibi temizlemek yeterli. Patron dalgalarında patronu yenmen gerekir.

**Klasik** beş can ve iki dalışla başlar. Rakipleri temizleyerek ilerlersin. Web skor tabloları moda göre ayrıdır. Önceki sürümün rekorları Klasik modda korunur.

| Eylem | Telefon | Klavye ve fare | Oyun kolu |
|---|---|---|---|
| Uç | Herhangi bir yerden sürükle | WASD veya oklar | Sol çubuk |
| Dal | Hedefe dokun veya Dalış’a basılı tut | Boşluk, J veya tıkla | A |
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
