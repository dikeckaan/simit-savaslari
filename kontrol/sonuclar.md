# Sürüm 1.0.0 (1) test kaydı

17 Aralık 2026 · Başlangıç sürümü 93c46ae

| Ortam | Sonuç |
| --- | --- |
| Node.js | Önceki sürümün 6 testi ve güncel sürümün 13 testi geçti. Eski skorlar iki yeniden başlatmada Klasik modda korundu. |
| Chrome | 390 × 844 dokunma ve 1366 × 768 klavye akışları geçti. Yön değiştirme, çoklu dokunma, kesilen dokunuş, mola, güç seçimi, ikinci dalga, yenilgi ve yeniden başlama denendi. |
| Android | İmzalı APK, API 35 emülatöründe açıldı. Sürükleme ve dalışla ilk dalga tamamlandı. Güç seçiminden sonra geri hareketi oyunu duraklattı. APK imzası ve AAB yapısı doğrulandı. |
| iOS | iPhone 18 Pro Max simülatöründe yeniden başlatma sonrası iki XCUITest geçti. Mod seçimi yeniden açılışta korundu. Uçuş, sürükleme, mola, devam ve ana menü denendi. İmzasız cihaz derlemesi başarılı. |

Android emülatöründe yazılım tabanlı çizimle kapak görüntüsü tekrarlandı. Aynı APK ana makinenin grafik hızlandırmasıyla doğru görüntülendi. Dahili testte farklı GPU ve WebView sürümleriyle kontrol edilmeli.

Fiziksel cihazda titreşim, paylaşım, uzun oyun oturumu ve düşük bellekten dönüş hâlâ denenmeli. Oyun kolu gerçek donanımla sınanmadı. Patron sırası kodla doğrulandı. Tüm patronlar oynayarak geçilmedi.

Tekrar çalıştırma adımları [README](../README.md) dosyasındadır. Deneme akışı için [dahili test notlarını](../magaza/dahili-test.md) kullan.
