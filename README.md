# Simit Savaşları

Boğaz'da geçen, tarayıcıda oynanan 2B aksiyon oyunu. Canlısı: https://simit.kaandikec.com

Martısın; vapurdan atılan simitleri kap, rakiplere dalarak vur. Her dalgadan sonra bir güç seçilir, beş dalgada bir patron gelir: Karga Kral, Vapur Kedisi, Baş Zabıta.

| | Klavye | Dokunmatik | Oyun kolu |
|---|---|---|---|
| Uç | WASD / yön tuşları | sol başparmak | sol çubuk |
| Dalış (dalarken hasar almazsın) | Boşluk / fare | DALIŞ | A |
| Bomba (simit yedikçe dolar) | K / sağ tık | BOMBA | B |
| Çığlık (kapıştıkça dolar) | L | ÇIĞLIK | Y |

## Yapı

- `public/` oyunun kendisi. Görseller tuvale çizilir, müzik ve sesler Web Audio ile üretilir; dışarıdan dosya yüklenmez.
- `sunucu.js` sabit dosyalar ve skor tablosu. Bağımlılığı yok, veriyi `VERI` klasöründe SQLite'ta tutar.
- Skor, oyun başında alınan tek kullanımlık biletle kaydedilir ve oynanan süreye göre makullük denetiminden geçer. Oyun tarayıcıda çalıştığı için bu yalnız kaba hileyi eler.

```
node --test          # testler
node sunucu.js       # http://localhost:8080
```

Coolify'da Dockerfile uygulaması olarak çalışır; `main` dalına gönderilen değişiklik gece 02:00'de (TR) yayına girer.
