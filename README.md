# Asfalt Rüzgârı v2.3.0

Asfalt Rüzgârı; Canvas tabanlı, çevrimdışı çalışabilen ve bilgisayar/telefon tarayıcılarında oynanabilen sonsuz otoban sürüş oyunudur. Oyun motoru, araç çizimleri ve motor sesleri tarayıcıda üretilir; harici servis veya sunucu gerekmez.

## v2.3.0 yaması (mobil sürüş rahatlığı)

- **Ayarlar paneli** (⚙ tuşu, duraklatma menüsünde AYARLAR, klavyede **O**): ayarlar tarayıcıda saklanır.
  - **Direksiyon açısı:** %80 / %100 / %130 / %160 / %200. Varsayılan %130. Büyüdükçe sağa-sola dönüş daha açılı ve hızlı olur.
  - **Gaz modu:** *Basılı tut* (eski davranış) • *Otomatik* (gaz hep açık, sadece direksiyon + fren) • *Kilitli* (GAZ'a bir dokun kilitlenir; tekrar dokun ya da fren yap çözülür).
  - **Otomatik mesafe freni** (varsayılan açık): şeridinde öndeki araca yaklaşınca hızı kendiliğinden düşer, fren lambaları yanar, araca çarpmadan takip eder. NOS basılıyken veya sen frenlerken devreye girmez.
- **Arkadan çarpılma:** arkandan gelen araç (polis dahil) artık kazaya yol açmaz; seni yana savurur, kısa süre direksiyon yetkin azalır, hasar görürsün ama oyun bitmez. Ön ve yan çarpmalar eskisi gibi.
- Ayar değerleri `js/config.js` içinde: `rear` (savrulma şiddeti) ve `assist` (frenin devreye girme eşiği).

## v2.2.1 yaması (mobil kararlılık ve menüler)

**Donma / kasma**
- Dokunmatik tuşlardaki `backdrop-filter` bulanıklığı kaldırıldı (her karede değişen tuvalin üstünde 9 tuşu sürekli bulanıklaştırıyordu; mobilde başlıca kasma nedeni).
- Otomatik kalite: kare süresi uzarsa çözünürlük (2x → 1,5x → 1,25x → 1x) ve ağır efektler kademeli düşer.
- Tuval yalnızca boyut gerçekten değişince yeniden oluşturulur (adres çubuğu hareketinde takılma giderildi). Geçici 0 boyutlu ölçümde çizim döngüsünün sonsuza gitme riski kapatıldı.
- Vinyet ve polis gradyanları önbelleğe alındı; garaj önizlemesindeki `shadowBlur` her karede yerine bir kez çizilir; garaj/duraklatma ekranı 30 kare/sn çalışır.
- Dokunmatik durum güncellemesi her karede DOM taramıyor.

**Hatalar**
- Trafik, uzun telefon ekranlarında artık görünür alanın içinde belirmiyor (görünür yol uzunluğuna göre doğuyor).
- iOS/Android ses kilidi düzeltildi; arama/uygulama değişiminden sonra ses yeniden başlar.
- Boşluk/Enter basılı tutulunca fren takılması giderildi. Eski WebView'lerde betiği çökerten `?.` sözdizimi kaldırıldı.
- Ekran döndürülürken takılı kalan tuşlar sıfırlanır. Duraklatmadan dönünce 3-2-1 geri sayım var.

**Menüler**
- Garaj: ◀ ▶ oklar, yana kaydırma, dikeyde 4 sütun büyük kartlar, performans çubukları, seçim animasyonu, ses ve tam ekran tuşu.
- Duraklatma: Devam / Yeniden başla / Garaja dön / Ses. Oyun sonu: Tekrar dene / Garaj. Klavye: G garaj.
- Açılış ekranı, ses kapalı simgesi, iOS ana ekran ikonu (PNG), Android maskeli ikon, güncelleme sonrası otomatik yenileme.

## v2.2.0 yenilikleri

- Garajdaki araçların gövdeleri yenilendi: farklı silüetler, gövde kitleri, cam yansımaları, jantlar, farlar, tamponlar ve sportif detaylar.
- Her aracın azami hızı, ivmesi, direksiyon tepkisi ve yol tutuşu farklıdır. Araç seçimi sürüşü gerçekten değiştirir.
- Her modelin ayrı motor karakteri vardır: motor tonu, harmonikleri, devir aralığı ve ses seviyesi araçla birlikte değişir.
- Mobil kontroller başparmak bölgelerine göre yeniden yerleştirildi ve boyutlandırıldı. Yatay görünüm için ayrı sıkı yerleşim, dikey görünüm için daha geniş kontroller uygulanır.
- Oyun hem yatay hem dikey ekranda çalışır. Yön değişiminde yol ölçeği ve garaj yerleşimi yeniden hesaplanır.
- Sol üstteki hız/oyun paneli küçültüldü; hız, vites, devir, nitro, skor ve görev bilgileri daha az alan kaplar.
- 2.1.0 sürümündeki görev, polis, bazuka, trafik, garaj ve PWA özellikleri korundu.

## Kontroller

### Bilgisayar
- Gaz: **W** veya **↑**
- Direksiyon: **A / D** veya **← / →**
- Fren: **S**, **↓** veya **Boşluk**
- Nitro: **Shift**
- Bazuka (polis aracı): **F** veya **E**
- Duraklat: **P** veya **Esc** • Ayarlar: **O** • Ses: **M**
- Garajda araç seçimi: **← / →** • Başlat: **Enter** veya **Boşluk**

### Telefon / tablet
- Sol alttaki iki tuşla direksiyon; sağ alttaki büyük **GAZ**, yanındaki **FREN** ve üstündeki **NOS** tuşlarıyla sürüş.
- Birden fazla tuşa aynı anda basılabilir. Parmağı basılı tutarken başka tuşa kaydırmak da desteklenir.
- Sağ üstte ayarlar, ses, duraklatma ve desteklenen tarayıcılarda tam ekran tuşları bulunur.
- Hem **yatay** hem **dikey** kullanım desteklenir; ekran döndürüldüğünde kontroller yeniden konumlanır.

## Oyun sistemleri

- 11 araçlık garaj: 5 farklı gövde kitli performans otomobili, Murat 124, Tofaş Şahin, Renault 12 Toros, Fiat Egea, BMW M3 ve polis aracı.
- Araca göre değişen hız/ivme/yol tutuşu ve motor sesi.
- Sinyal vererek şerit değiştiren trafik; otomobil, minibüs, kamyon ve taksi.
- Mesafe, altın, yakın geçiş ve zincir bonusları.
- Gece/gündüz değişimi, farlar, stop lambaları ve yol aydınlatmaları.
- Hasar, çarpışma, savrulma, parçacıklar ve ekran sarsıntısı.
- Polis takibi, kaçak araç ve bazuka görev modu.
- Gamepad desteği, sabit zaman adımlı fizik ve çevrimdışı önbellek.

## GitHub Pages

1. ZIP'i çıkarın.
2. Dosyaları ve `js` klasörünü GitHub deposunun kök dizinine yükleyin (`index.html` kökte olmalı).
3. **Settings → Pages → Deploy from a branch** bölümünden `main` ve `/ (root)` seçin.
4. HTTPS üzerinden açın; Service Worker çevrimdışı önbelleği etkinleştirir.

## Yerel çalıştırma

Proje klasöründe `python -m http.server 8000` komutunu çalıştırıp `http://localhost:8000` adresini açın.

## Dosyalar

- `index.html`: uygulama sayfası ve dokunmatik kontroller
- `style.css`: dikey/yatay mobil kontrol yerleşimi
- `js/config.js`: fizik ve oyun ayarları
- `js/sprites.js`: araç çizimleri, performans ve motor ses profilleri
- `js/touch.js`: çoklu dokunma yönetimi
- `js/settings.js`: ayarlar paneli (direksiyon açısı, gaz modu, mesafe freni)
- `js/game.js`: fizik, ses, trafik, kamera ve oyun arayüzü
- `sw.js`: çevrimdışı önbellek
- `manifest.webmanifest`, ikonlar: PWA kurulumu
