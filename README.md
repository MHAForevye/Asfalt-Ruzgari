# Asfalt Rüzgârı v3.17.0

## v3.17.0 yaması (gerçek 3B çevre)

- Palmiye, kaya, agav, korkuluk ve aydınlatma direkleri artık sprite değil, gerçek 3B ağ. Araçlarla aynı WebGL bağlamında ve aynı derinlik tamponunda çizilir; araç/çevre örtüşmesi piksel doğrulukla doğru olur.
- Palmiye: eğimli, halkalı, uca doğru incelen gövde; kıvrımlı, tarak yapraklı 13 yaprak; rüzgârla salınır. 3 çeşit.
- Kaya: köşeli yüzlü, 4 çeşit, yanında küçük taşlar. Agav: 3 katmanlı rozet, 2 çeşit.
- Korkuluk: W profilli şerit, ayak, ara parça, reflektör; virajda yola uyar. Direk: konik gövde, kavisli kol, lamba gövdesi ve camı.
- Gece: direk lambası yola sıcak ışık havuzu ve parıltı bırakır. Nesne diplerinde yumuşak temas gölgesi vardır (gerçek güneş gölgesi bir sonraki yama).
- Yeni dosya: js/env3d.js. Ayar: CFG.env3d = {on, sway, blob} (js/config.js). on:false ya da WebGL yoksa eski 2B çizim aynen çalışır.

# Önceki sürüm: v3.16.0

## v3.16.0 yaması (gerçek 3B araçlar)
- **Gerçek 3B motor:** yeni `js/car3d.js` (WebGL, harici kütüphane yok). Araçlar artık üstten sprite'tan türetilen kutu değil, gerçek 3B ağlardır: gövde, cam, tavan, sütunlar, ayna, tampon, far, stop, plaka, egzoz, tekerlek (lastik + dönen jant deseni), tekerlek yuvası.
- **Işık ve malzeme:** piksel başına aydınlatma, lake parlaması, fresnel gökyüzü/ufuk yansıması, cam yansıması, gövde altı kararması, uzakta sis. Gece farlar yanar, fren yapan aracın stopları parlar, polis ve ambulans çakarları yanıp söner.
- **Gerçek derinlik:** araçlar birbirini doğru örter; yön (yaw) artık gerçektir, savrulan ve dönen araçlar da 3B kalır (eskiden 0,5 rad üstünde düz sprite'a düşerdi).
- **Araç tipleri:** sedan, klasik köşeli sedan, coupe, süper otomobil (Testa), SUV, minibüs, ambulans, polis (çakar çubuğu), taksi (tavan lambası), kamyon (kabin + dorse, 3 dingil), motosiklet (sürücülü). Boya rengi mevcut sprite'tan okunur, yani garajdaki renkler aynen korunur.
- **Güvenli geri dönüş:** WebGL yoksa ya da bağlam kaybolursa eski çizim otomatik çalışır. Fizik ve çarpışma değişmedi.
- Dosyalar: yeni `js/car3d.js`; değişen `js/cam3d.js`, `js/game.js`, `index.html`, `sw.js`.

# Önceki sürüm: v3.15.0

## v3.15.0 yaması (3B kamera, kokpit, direksiyon, Testa süper otomobilleri)
- **Kamera:** Ayarlar > KAMERA, klavyede `V` ya da ekrandaki kamera düğmesi. 3 görünüm: **Üstten** (eski), **Arkadan 3B** (eğik perspektif, araçlar arkadan görünür) ve **Kokpit** (araç içi: dönen direksiyon, gösterge paneli, dikiz aynası; arkandaki polis aynada yanıp söner). Seçim cihazda saklanır.
- **Araç görünümü:** 3B görünümlerde her araç (oyuncu, trafik, polis, kamyon, ambulans, motosiklet, arkadaş araçları) üstten sprite'tan türetilen perspektifli modelle çizilir: bagaj, arka cam, tavan, ön cam, kaput, arka yüz, stop lambaları, plaka ve egzoz. Palmiye, kaya, agav, korkuluk ve aydınlatma direkleri de gerçek perspektifle çizilir.
- **Direksiyon:** Ayarlar > KONTROL MODU > **Direksiyon**. Ekrandaki direksiyonu parmakla (ya da fareyle) çevir; bırakınca ortaya döner. FREN ve NİTRO tuşları sağdadır. Kokpitte araçtaki direksiyon doğrudan döner. Her görünümde ve her kontrol modunda klavye direksiyonu da çevirir.
- **Testa Kırmızı ve Testa Beyaz:** Arkadaş desteğinin iki süper otomobili garajda satın alınır (2200 altın) ve sürülür.
- Kod: yeni `js/cam3d.js`. Çarpışma ve fizik değişmedi, yalnızca çizim. `Üstten` görünümde bu modül hiç çalışmaz.


## v3.14.1 yaması
- Oyun arka plana alınınca ses artık durdurulur.
- Kaldırılmış U dönüşünü anlatan başlangıç ipucu düzeltildi.
- Oyun kolu: ayarlar açıkken menü tuşları yok sayılır; X ile DEVAM ET.
- Güncellemeler ilk açılışta gelir (önce ağ, çevrimdışıyken önbellek).
- Kökteki kullanılmayan `config.js`, `settings.js`, `fid.js` kopyaları silindi.


## v3.13.0 yaması (FN yakan sürüm: geçit çıkışları, devam et, garaj kilitleri, U dönüşü kaldırıldı)

Her yeni özellik `js/config.js` içinden tek tek kapatılabilir; sevmediğin bir şeyi `on:false` yapman yeter.

- **U dönüşü kaldırıldı:** mobil U DÖNÜŞÜ tuşu, `U` klavye tuşu ve yoldaki U dönüşü noktaları gitti (`uturn.on:false`). Kod duruyor, istersen geri açılır.
- **Üst geçit / alt geçit artık sürülebilir:** köprülü geçitlerde ve tünellerde (çoğunda) sağ şeritte yeşil çıkış kapısı çıkar. `ÜST GEÇİT ÇIKIŞI` / `ALT GEÇİT ÇIKIŞI` tabelasını gör, **sağ şeritte** kapı çizgisini geç: araba rampaya girer, dünya 90° döner, geçit yolundan yeni bir otobana inersin. Üst geçitte araba köprünün üstünde görünür; alt geçitte farlar yanar. Çıkınca **polis ve helikopter peşini bırakır** ve +150 puan alırsın. Ayar: `CFG.pass.exit` (`on`, `chance`, `r`, `v`, `bonus`). Polis görev modunda çıkış yoktur.
- **DEVAM ET (altın yakar):** kazadan sonra oyun sonu ekranında **DEVAM ET** düğmesi çıkar (klavyede `C`). 150 altınla aynı yerden, tam canla, 3 sn çarpışmasız devam edersin. Her devamda bedel 150 artar (150 → 300 → 450), bir oyunda en çok 3 kez. Altın yetmezse düğme **ALTIN AL** olur ve FN → ALTIN panelini açar. Ayar: `CFG.revive`.
- **Garaj kilitleri (altın yakar):** 18 araç artık kilitli ve altınla açılır (250 – 2500 altın). Ücretsiz kalanlar: Spor Mavi, Vektor S1, Kuzey GT, Anadolu 4x4, Mira S, Asil Majestik, Polis Aracı, Minik Sprint. Kilit bir kez açılınca cihazda kalıcıdır. Kilitli araçta **SÜRÜŞE BAŞLA** düğmesi **KİLİDİ AÇ** olur; altın yetmezse FN paneli açılır. Fiyatlar `CFG.shop.price` içindedir (listede olmayan araç ücretsizdir).
- **Altın enflasyonu:** yakın geçiş altını yarıya indi (`CFG.shop.goldMul`, 1 yaparsan eski hâli). Böylece altın için FN çevirmek daha cazip olur.
- **Garaj başlığında** artık `ALTIN` bakiyesi görünür.
- Çevrimdışı önbellek `v3.13.0` oldu.


## v3.12.7 yaması (banka adresi)
- FOREVYE ID oturumu ve FN bakiyesi aynı Mikro-Klima Worker'ı üzerinden yürür. Tarayıcı doğrudan Nexus Worker'ına bağlanmaz; Mikro-Klima, doğrulanmış ID oturumunu kontrol edip Nexus Banka'ya HMAC imzalı sunucu isteği gönderir.
- Hata durumunda her adresin döndürdüğü HTTP kodu ve cevap başı ekranda görünür.

## v3.12.6 yaması (Bankada: yükleniyor… takılması)
- Giriş tamamlanınca banka bakiyesi artık otomatik çekilir; panel zaten açıksa da takılı kalmaz.
- 401 ve diğer sunucu hataları artık sessiz geçilmez: kodla birlikte açık hata mesajı ve **BANKAYI YENİLE** düğmesi çıkar.
- Eşzamanlı çift istek engellendi.


## v3.12.8 yaması (FOREVYE ID / banka bağlantı zinciri)

- Asfalt Rüzgârı artık yanlış `/api/npass/id/game/*` uçlarını çağırmaz; kendi uygulama kimliği `asfalt-ruzgari` ile `/api/asfalt-ruzgari/id/game/*` köprüsünü kullanır.
- Tarayıcı yalnızca `https://mikroklimakontrolmerkezi.forevye.workers.dev` adresine bağlanır. Nexus Banka'ya erişim Mikro-Klima Worker'ından `NEXUS_SECRET` / `GIFTCARD_API_SECRET` eşleşen HMAC imzasıyla yapılır.
- FN bakiyesi ve FN → ALTIN dönüşümü Nexus Banka'nın `/api/ext/game/account` ve `/api/ext/game/convert` uçlarında kalır. İstemciye Nexus gizli anahtarı verilmez.
- Dönüşüm isteği kullanıcı + işlem anahtarından sabit banka referansı üretir; aynı isteğin yeniden denenmesi ikinci kez FN düşürmez.
- Çevrimdışı Service Worker önbelleği `v3.12.8` olarak yenilendi.

## v3.12.0 yaması (FOREVYE ID kalıcılığı ve FN → ALTIN paneli)
- **FOREVYE ID bağlantısı:** Oturum yenileme isteği geçici ağ hatası verirse kayıtlı bağlantı artık silinmez. Bağlantı yalnızca yenileme belirtecinin geçersiz olduğu kesinleşirse kaldırılır.
- **FN → ALTIN:** Dönüştürme alanı ayarlar panelinin üst kısmında sabit bir bölüm olarak görünür. Modül yüklenemezse boş kalmak yerine açık hata mesajı gösterir.
- **Kalıcılık:** ID bağlantısı, seçilen dönüştürme miktarı ve bekleyen işlem anahtarı sayfa yenilense de cihazda korunur.
- **Önbellek:** Çevrimiçiyken HTML/CSS/JS dosyaları sunucudan güncel alınır; yalnızca çevrimdışıyken önbellek kullanılır. Eski servis çalışanı önbellekleri temizlenir.

## v3.10.0 (yama: efekt ayarları, virajlar, motosikletler, alt/üst geçitler, tır hatası)
- **Hata düzeltmesi:** Bomba yüklü tır patlayınca hemen çarpılırsa ekran kararık/gri ve mesaj takılı kalıyordu. Patlama efektleri artık her durumda söner.
- **Ayarlar > HIZ EFEKTLERİ:** Tam / Sakin / Kapalı ön ayarı ve tek tek anahtarlar: hız çizgileri, kenar karartma, hızla uzaklaşma, ekran sarsıntısı, flaş ve renk filtresi (mide bulantısı için).
- **Ayarlar > VİRAJ SIKLIĞI:** Az / Normal / Çok (varsayılan Çok). Ayarlar config.js içindeki `curveLv` bölümündedir.
- **Motosikletler:** Kırmızı spor ve siyah chopper; aynı anda en çok 2 tane, şerit değiştirip arabaları sollar. Çarparsanız motosiklet savrulur, oyun bitmez. Ayar: `CFG.moto`.
- **Üst geçit ve alt geçit:** Araç yolu köprüsü, yaya üst geçidi ve içeride farların yandığı tünel (üstünden kesişen yol geçer). Ayar: `CFG.pass`.

## v3.9.0 (gerçekçi boya, yeni garaj, özgün araç adları)
- **Araç boyası ve kaplamalar:** her araca modeline göre bir kaplama verildi: parlak, metalik, sedef (açıya göre renk kayar), yarı mat, mat ve düz ticari boya. Renkler daha canlı; kaput ve tavan boyunca uzun cilalı yansıma şeritleri, mat araçlarda ince boya tanesi var. Kaplama listesi `js/carfx.js` başındadır (`FIN_BY_NAME`, `FIN_BY_KEY`).
- **Yeni detaylar:** kaput ve bagaj panel aralıkları (kamyon ve ambulans hariç) ve ön camda park halindeki silecekler.
- **Daha hızlı açılış:** araçlar artık küçük parçalara bölünerek arka planda cilalanıyor; ilk ekran hemen açılır, araçlar tek tek yerine geçer (seçili araç ilk sırada).
- **Yeni garaj:** kalabalık ızgara kaldırıldı. Spot ışıklı dönen platform üzerinde tek büyük araç, altında kaydırmalı küçük araç şeridi ve yalnızca dört özellik çubuğu var; dikey ve yatay ekranda taşmadan sığar. Oklar, şeride dokunma ve ekranda kaydırma çalışır.
- **Özgün araç adları:** gerçek marka ve model adları kaldırıldı, hepsi kurgusal adlarla değişti (ör. Delta Kanat K12, Boğa Q400, Kuzgun M36, Bozkır Atı 69, Kor ZX-28, Yıldırım E10, Panora Gran, Aura RX V8, Fırtına 288 GTX, Minik Sprint, Alora Q4, Marmara Gran GT, Zenit Hiper Z). Araçların çizimi ve sürüş değerleri aynı kaldı.

## v3.8.0 (gelişmiş araç kalitesi: ayrıntı, katman, doku)
Tüm araçlar (26 garaj aracı, trafik, taksi, kamyonlar, polis, ambulans, kaçak araç, arkadaş süper otomobilleri) açılışta bir kez piksel düzeyinde işlenir; oyun sırasında ek maliyet yoktur. Yeni dosya: `js/carfx.js` (`index.html` ve `sw.js` güncellendi). Eski v3.7.0 kalite katmanı bununla değiştirildi.

Katmanlar:
- **3B ışıklandırma:** her aracın silüetinden yükseklik haritası çıkarılır; geniş ve dar ölçekte ışık hesaplanır. Kaput/tavan yuvarlak görünür, kenarlarda kıvrım ve üst-sol köşede ışık hattı oluşur.
- **Cilalı boya:** güneş parlaması, ikincil yansıma ve ince metalik pul dokusu (ışık vuran yerde daha belirgin).
- **Detay netleştirme:** panel çizgileri, panjurlar, şeritler ve yazılar daha keskin.
- **Cam:** gökyüzü yansıması, çapraz parlama bantları ve conta çizgisi.
- **Lastik:** sırt deseni ve yan duvar ışığı. Cam ve tekerlek çevresinde yumuşak gölge (ortam kararması) derinlik verir.
- **Far/stop:** yerel kontrastla bulunur, hafif parlama eklenir.
- **Kenar konturu** ve **iki katmanlı zemin gölgesi** (temas gölgesi + yumuşak gölge).
- Araçların boyutları, çarpışma kutuları ve performansı değişmedi.

Ayarlar `js/config.js` içindeki `carFx` bölümündedir: `gloss`, `flake`, `sharp`, `ao`, `tread`, `glass`, `bloom`, `shadow`, `edge`, `light`. `on:false` katmanı tamamen kapatır (çok eski telefonlarda açılışı hızlandırır).

## v3.7.0 (araç kalitesi)
Tüm araçlara (26 garaj aracı, trafik, renk seçenekleri) ortak kalite katmanı: boya derinliği, parlak yansıma, cam yansıması, kenar gölgesi, yumuşak zemin gölgesi.

## v3.7.0 yaması (6 yeni araç + kaydırmalı dokunmatik kontrol)
Aura RX V8, Fırtına 288 GTX, Minik Sprint, Alora Q4, Marmara Gran GT ve Zenit Hiper Z eklendi (toplam 26 araç). Yeni varsayılan kontrol modu: kaydırma; eski "Klasik Tuşlar" ayarlardan seçilebilir.

## v3.3.1 yaması (ayarlar paneli uyumluluğu)

- **Ayarlar her telefona sığar:** panel ekrandan uzunsa içinde parmakla yukarı aşağı kaydırılır (önceden dokunmatik kaydırma engelleniyordu). **TAMAM** tuşu panelin altında hep görünür kalır; kısa (yatay) ekranlarda öğeler küçülür.
- Ayarlar artık dokunma anında değil, dokunup bırakınca değişir; kaydırırken yanlışlıkla seçenek değişmez.

## v3.3.0 yaması (mide bulandırmayan yol, isteğe bağlı U dönüşü)

- **Daha sakin virajlar:** yol artık sağa sola çabuk çabuk savrulmuyor. Virajlar çok daha yumuşak, uzun dalgalı ve seyrek; araç virajda neredeyse hiç yana sürüklenmiyor. `js/config.js` `curve` bölümünden ayarlanır (`on:false` virajı tamamen kapatır).
- **U dönüşü (isteğe bağlı):** yalnızca işaretli noktalarda olur. Yaklaşırken `U DÖNÜŞÜ 150 m` / `60 m` tabelaları, sol şeritte mavi boya ve U okları, sol korkulukta açıklık ve sola kıvrılan bir bağlantı yolu görünür; karşıda ikinci bir 6 şeritli yol vardır. **Sol şeritteyken kapı çizgisini geçersen** (mavi çizgi, portal tabelası) araç kavisli yola girer, dünya 180° döner ve karşı yöndeki yeni 6 şeritli yola inersin. Başka şeritten geçersen hiçbir şey olmaz. Dönüş sırasında trafik, polis, helikopter ve arkadaş desteği temizlenir; skor ve altın korunur.
- U dönüşü bölgesinin çevresinde yol hep düzdür (viraj yoktur). Polis ve ambulans görev modlarında U dönüşü çıkmaz.
- **Trafikte ambulans:** yolda ara sıra çakar lambalı beyaz ambulans (112) çıkar, diğer araçlardan biraz hızlı gider. Ambulans oyuncu aracı ya da görev olarak kullanılamaz.
- Ayarlar `js/config.js` `uturn` içinde: `on`, `first` (ilk dönüş mesafesi), `every` (sonrakiler arası), `gap` (iki yol arası boşluk), `v` (dönüş hızı).


## v3.2.0 yaması (arkadaş gösterisi, sınırsız av)

- **Daha uzun kalıyorlar:** iki füzeden sonra ~6 sn oyuncunun yanında **gösteri** yaparlar: sağa sola **drift**, **ters** (arkası dönük) sürüş ve yerinde **donut**. Lastik dumanı, kıvılcım, yola **lastik izi** ve fren sesi vardır.
- **Acımasız av:** gösteri sırasında ne kadar polis aracı ve helikopter varsa (sonradan gelenler dahil) sırayla füzeyle vurulur; sınır yok. Her şey bitince aranma söner, ikisi birlikte hızlanıp gider.
- Ayarlar `js/config.js` `friends` içinde: `show` (gösteri süresi), `hunt` (füze aralığı).

## v3.1.1 düzeltmesi

- **Altın kalıcı:** ölünce ya da yeniden başlayınca sıfırlanmaz, tarayıcıda saklanır.
- **Yakın geçiş** artık puanla birlikte aynı miktarda altın verir (`YAKIN GEÇİŞ +10 ALTIN`).

## v3.1.0 yaması (arkadaş desteği)

- **Arkadaş desteği:** 200 altına alınır. Sol alttaki altın renkli tuşa dokun (klavyede `H`). Altın yetince tuş yanıp söner; HUD'da `DESTEK x / 200 ALTIN` yazar.
- **Kırmızı ve beyaz süper otomobil** arkadan yetişip iki yanında gider (trafiğe çarpmadan şerit değiştirerek).
- **Sırayla birer füze:** önce kırmızı, sonra beyaz atar. Füzeler önce polis aracına, sonra polis helikopterine gider; ikisi de vurulunca **aranma söner**. Polis yoksa yoldaki rastgele araçlara vurur.
- İşleri bitince ikisi **birlikte çok hızlanıp** gider. Ardından yeniden alınabilir (altın yeterse).
- Ayarlar `js/config.js` içindeki `friends` bölümünde (`cost`, füze hızı, bekleme süreleri).

## v3.0.0 yaması (virajlı yol, polis helikopteri, tuş/girdi düzeltmeleri)

- **Virajlı yol:** otoban artık dümdüz değil; ilk ~70 m'den sonra bazı bölümlerde sağa/sola kıvrılır, bazı bölümlerde yine düz gider. Her oyunda viraj dizilimi farklıdır. Viraj yaklaşırken ekranda `◀ SOLA VİRAJ` / `SAĞA VİRAJ ▶` uyarısı çıkar; araç virajda hafifçe dışarı sürüklenir, direksiyonla düzeltirsin. Trafik, polis ve bisikletliler yola göre hareket ettiği için çarpışma/şerit mantığı değişmedi.
- **Polis helikopteri:** polis peşine düştükten ~7 sn sonra (ikinci kez çarparsan daha çabuk) helikopter gelir. Kırmızı nişan hattı ve halka belirir (≈0,9 sn uyarı), ardından şarjörünü (14 mermi) senin öngörülen konumuna boşaltır; mermiler yere varınca isabet kontrol edilir. Yana kırıp hız değiştirerek kaçabilirsin. Üst üste çarparsan iki helikopter gelir. Helikopterler 26-38 sn kalır, polis bırakınca çekilir. Gece arama ışığı, çakar, namlu alevi, kovanlar ve rotor sesi vardır. HUD'da `HELİKOPTER xN` satırı görünür.
- **Can yenilenmesi:** polis ve helikopter yokken araç 10 sn'de 1 can onarılır.
- **Tuş/girdi hataları giderildi:**
  - Hareket (Kaydırma) modunda oyun sırasında duraklat/ayarlar/ses tuşu yoktu; artık sağ üstte görünür.
  - Fareyle ekrandaki tuşlara tıklamak dokunmatik cihazlarda (iPad, dokunmatik dizüstü) çalışmıyordu; düzeltildi. Duraklat/ayarlar/ses tuşları masaüstünde de görünür.
  - ATEŞ tuşu çift dokunuş istiyordu; artık tek dokunuşla ateşler (ekrana çift dokunuş Hareket modunda sürer).
  - ATEŞ ve tam ekran tuşları, desteklenmedikleri yerlerde de Klasik modda görünüyordu.
  - Duraklatma/oyun sonu ekranında dokunuşlar yanlışlıkla direksiyon hareketi olarak okunuyordu (`paused`/`over` sınıfları hiç ayarlanmıyordu).
  - Ayarlar paneli açıkken arkadaki ekrana dokunmak direksiyon hareketi başlatabiliyordu.
  - Bir karedeki beklenmedik hata artık oyunu kalıcı donduruyordu; döngü hatadan kurtarıyor, art arda hata olursa garaja döner.
- **Oyun kolu menüleri:** Başlat/A başlatır-duraklatır, B garaj, D-pad/omuz tuşları araç seçer.
- Ayarlar `js/config.js` içindeki `curve` (viraj) ve `heli` (helikopter) bölümlerinde; `curve.on:false` virajı, `curve.follow:0` yana sürüklenmeyi kapatır.

## v2.9.7 yaması (yeni nehir, büyük gemiler, bisikletli ve köprü hataları)

- **Yeni nehir:** kıvrımlı kıyılar, köpük, sazlık, kayalar; akan, dalgalı su.
- **Büyük gemiler:** konteyner gemisi, tanker, yolcu feribotu; baş dalgası, kıç izi, duman, radar, gece ışıkları.
- **Köprü:** uyarı şeritleri, lambalar, kuleler; boşlukta korkuluk yok.
- **Bisikletliler:** daha ayrıntılı; açık köprüde zıplıyor; trafik şeridine girmiyor.
- **Hatalar:** polis/kaçak araç suya dalıyordu; havada fren suya düşürüyordu; trafik ve bitkiler nehirde doğuyordu; atlayış sonu dönüş sıçraması.

## v2.9.6 yaması

## v2.9.6 yaması (bisikletliler trafik akışına katılıyor)

- **Araçlar bisikletlilere çarpmaz:** trafik botları aynı şeritte önlerinde bisikletli gördüğünde hız keser ve takip mesafesi bırakır. Önceki yamadaki bisikletliyi düşüren yapay trafik çarpışması kaldırıldı.
- **Sağ şerit uyarısı kaldırıldı:** bisikletli grupları artık ekrana uyarı/pop-up çıkarmadan trafiğe katılır.
- **Gerçek sollama:** bisikletli, önündeki daha yavaş bisikletliyi veya aracı sollamak için yalnızca bir şerit sola geçer. Sol şeridin önünü ve arkasını kontrol eder; güvenliyse sollar ve uygun boşluk oluşunca sağ şeride döner. Yer yoksa hızını düşürerek takip eder.
- Çevrimdışı önbellek sürümü yenilendi.


## v2.9.5 yaması (gündüz renkleri, açılır köprüler ve bisikletli çarpışmaları)

- **Gündüz canlılığı geri geldi:** soğuk mavi ton, soluk sis ve kırağılı çim görünümü artık gündüze uygulanmaz; soğuk atmosfer yalnızca gece belirginleşir. Egzoz buharı da gece görünür.
- **Nehir ve açılır köprüler:** otobanda belirli aralıklarla yatay bir nehir, iki yana yükselmiş köprü rampaları ve ortada gemi geçiş açıklığı oluşur. Gemi köprünün altından geçer.
- **Köprü atlayışı:** oyuncu aracı ve trafik botları rampaya geldiğinde açıklığı otomatik olarak atlar. Botlar yaklaşınca yeterli hıza çıkar, havadayken çarpışma hesabına girmez ve karşı rampaya iner.
- **Bisikletli–trafik etkileşimi:** bisikletliler otomobil ve kamyonların içinden geçmez; temas durumunda bisikletli düşer, trafik aracı yavaşlayıp hasar alır.
- Çevrimdışı önbellek sürümü yenilendi.

## v2.9.4 yaması (bisikletli çarpışması, sarı sokak lambaları, kış havası)

- **Bisikletçiye çarpma:** artık çarpabilirsin. Çarpınca araç yana savrulur (arkadan çarpılma gibi, kaza değil), hız düşer, hasar alırsın ve polis peşine düşer (görev modunda -8 sn). Çok yavaş sürtmelerde sadece hafif temas olur.
- **Düşme ve yaralanma:** çarptığın bisikletçi takla atarak banketlere savrulur. Yanındaki birkaçı da (yaklaşık yarısı) domino gibi düşer. Düşenlerin çoğu yaralı kalır ve üzerlerinde kırmızı haç işareti yanıp söner; yaralanmayanlar bir süre sonra kalkar.
- **Sokak lambaları:** yolun iki yanında her 20 m'de bir (şerit 3,5 m = 68 px varsayımıyla ≈ 388 px) lamba var. Geceleri sarı ışık yayar ve yola sarı bir ışık havuzu düşer.
- **Kış havası:** yağmur/kar yok. Soğuk mavi renk tonu, uzakta hafif sis, kırağılı çim ve yolu soğuk gri tonlar. Araçların egzozundan beyaz buhar çıkar.

## v2.9.3 yaması (trafik araçları, bisikletliler)

- **Trafik araçları yenilendi:** kırmızı, siyah, gri, beyaz ve taksi artık oyuncu modelleriyle aynı detaylı gövde kitiyle çizilir (cam, kaput, ayna, far, stop, jant). Yeni renkler: mavi, gümüş, yeşil, kum, bordo. Çarpışma kutuları eskisiyle aynı.
- **Tırlar yeniden çizildi:** gradyanlı kabin, ön cam yansıması, aynalar, farlar, panjur, dorse nervürleri, arka stop ve reflektörler.
- **Bisikletliler artık kaçmıyor:** araç yaklaşınca bankete kaçma davranışı kaldırıldı.
- **Bisikletliler çok daha sık:** ilk grup 8-14 sn sonra, sonraki gruplar 16-30 sn arayla gelir (eskiden 78-125 sn).
- **Ekranda görünürler:** grup artık ekranın üst kenarında doğar ve hızı oyuncu hızına göre ayarlanır; "SAĞ ŞERİT" uyarısı çıktığında grup gerçekten görünür.

## v2.9.2 yaması (bisikletliler, bazuka yavaş çekimi, bomba geri sayımı)

- **Bisikletliler baştan çizildi:** yukarıdan görünüme uygun ince lastikler (üzerinde yola göre akan tırtıllar), çatal, kadro, gidon, kask, forma ve gölge. Her bisikletlinin forma/kask/ten/saç rengi farklıdır; kadınlarda at kuyruğu ya da topuz vardır.
- **Pedal animasyonu:** pedal kolları dönüyor, bacaklar ve dizler sırayla ileri-geri hareket ediyor, ayakkabılar pedalla birlikte kalkıp iniyor, gövde pedal ritmiyle hafifçe sallanıyor. Kenarda durunca pedal da duruyor. Gece bisikletlilerin ön beyaz, arka kırmızı ışığı yanar.
- **Polis aracında bazuka yavaş çekimi:** ateş edince oyun yavaşlar (rokete kadar, en fazla ~1,3 sn), isabet olunca kısa ve daha güçlü bir yavaş çekim oynar; ekran hafif grileşir. Bazuka bekleme süresi yavaş çekimden etkilenmez.
- **Bomba geri sayımı:** bombalı tır belirince sol üstteki panelde `BOMBA PATLAMAYA 1.8 sn` yazar (kırmızı yanıp söner). Tır ekranın üstünde kaldığında `▲ BOMBALI TIR 199 m` etiketi görünür.
- **Hata düzeltmesi:** önceki sürümde kaçak tır, nakliye tırının hızına yavaşlayıp ona hiç çarpmıyordu; patlama oluşmuyordu. Artık kaçak tır çarpar ve patlama gerçekten gerçekleşir. Olay sırasında bu iki araç rastgele kazaya karışmaz; aralarındaki şeritte araç varsa kaldırılır.
- Nakliye tırı artık daha uzakta doğar ve kaçak tır daha yavaş yaklaşır; böylece geri sayım izlenebilir.

## v2.9.0 yaması (iki kontrol modu ve dokunmatik hareketler)

- Ayarlara **Kontrol Modu** eklendi: **Hareket / Kaydırma** veya **Klasik Tuşlar**.
- Hareket modunda yatay parmak hareketi direksiyonu yönetir; hızlı yukarı kaydırma 5 saniyelik nitroyu başlatır; ekrana basılı tutmak fren yapar.
- Klasik modda ekrandaki sol/sağ, gaz, fren ve nitro tuşları kullanılır.
- Polis aracı seçiliyken ekrana veya ATEŞ tuşuna çift dokunmak füze gönderir.
- Klasik moddaki SOL, SAĞ, GAZ PEDALI, FREN, NİTRO ve FÜZE tuşları ayarlardan bağımsız açılıp kapatılabilir. Tercihler cihazda saklanır; gaz pedalı kapatılırsa araç otomatik ilerler.
- Ambulans garaj listesinden çıkarıldı.
- Rampalı araçların çıkma sıklığı artırıldı.
- Bomba nakliye aracının römorkuna yanıp sönen kırmızı uyarı lambaları eklendi.

Asfalt Rüzgârı; Canvas tabanlı, çevrimdışı çalışabilen ve bilgisayar/telefon tarayıcılarında oynanabilen sonsuz otoban sürüş oyunudur. Oyun motoru, araç çizimleri ve motor sesleri tarayıcıda üretilir; harici servis veya sunucu gerekmez.

## v2.4.0 yaması (nadir bomba nakliyesi olayı)

- Trafikte çok düşük olasılıkla açık kasasında patlayıcı yükü görünen özel bir bomba nakliye tırı belirir.
- Tır oyuncuya yaklaşırken arkasından kırmızı kaçak tır gelir ve aynı şeritte nakliye tırına çarpar.
- Patlama yakın şeritlerdeki bot araçları ağır hasarlı enkazlara dönüştürür; araçlar savrulur, kendi ekseninde takla atar ve duman çıkarır.
- Patlama oyuncuya çok yakınsa oyuncu aracının canından en az yarısı gider; araç yavaşlar ve yana savrulur.
- Patlama anında ekran kısa süre grileşir, dalgalanma bantları görünür, güçlü kamera sarsıntısı, flaş, parçacık, ses ve titreşim efekti oynar.
- Olay nadirdir ve patlamadan sonra tekrar ortaya çıkması için bekleme süresi vardır.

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

- 11 araçlık garaj: 5 farklı gövde kitli performans otomobili, klasik sedanlar, şehir araçları, spor coupe ve polis aracı.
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

## Mobil dokunmatik sürüş ve polis görevi
- Mobilde gaz otomatik verilir; ekranda direksiyon/joystick/pedal butonları gösterilmez.
- Parmağını ekran üzerinde sağa veya sola kaydırarak aracı yönlendirirsin.
- Polis aracıyla göreve girildiğinde ekrana kısa dokunuş bazukayı ateşler; sağ üst bölgeye kısa dokunuş oyunu duraklatır.
- Polis görevinde sırasıyla beş hedef araç bulunur: kırmızı otomobil, beyaz panelvan, siyah otomobil, ağır tır ve kırmızı tır. Beş hedefin tamamı imha edilince görev tamamlanır.


## v2.5 — Rampalı kamyon olayı
- Orta nadirlikte, arkası açılır yükleme rampalı düz kasalı kamyon trafiğe eklenir.
- Aynı şeritte ve yeterli hızla rampaya yaklaşınca araç otomatik olarak rampadan havalanır.
- Havada yavaş çekim, gri/doygunluğu azalmış görüntü ve yanlamasına takla animasyonu oynar.
- Araç aynı şeride iner; başka bir aracın üzerine denk gelirse kısa süre üstünde kalıp tekrar yola iner.
- Atlama ve iniş koruması sırasında çarpışma hasarı uygulanmaz.


## v2.6 — Altı şerit ve ambulans görevi
- Otoban altı şeride çıkarıldı; şerit çizgileri ve trafik üretimi yeni genişliğe uyarlanır.
- Garaja sürülebilir ambulans eklendi. Ambulans seçilince 112 görev modu başlar.
- Hedef hastaneye hasarsız ulaşılması gerekir; varışta trafik ilgili şeritte yavaşlayıp durur.
- Hastanın sedyeyle indirilmesini anlatan kısa hastane sahnesinden sonra yeni hastane hedefi atanır.
- Trafik araçları zaman zaman hızlanıp sollama yapar; nadiren yapay zekâ kaynaklı trafik kazası yaşanır.


## v2.7 – Bisikletçi sollaması, rampalı kamyon çeşitleri ve ses
- Bisikletçiler hız farklarına göre kısa süreli yana açılarak birbirlerini sollar ve sağ şeride geri döner.
- Rampalı kamyonlar alçak, orta ve yüksek rampa varyantlarıyla rastgele gelir; atlayış süresi ve yükselme yüksekliği varyanta göre değişir.
- Motor sesi temel frekans, harmonik ve alt frekans katmanlarıyla güçlendirildi; gaz ve devir tepkisi daha dolgun hale getirildi.


## v2.8.0 — araç kimlikleri ve ses
- Marka/model çağrışımı yapan beş araç adı özgün sınıf adlarıyla değiştirildi: Vektor S1, Kuzey GT, Anadolu 4x4, Mira S ve Apex R.
- Her yeni araç için ayrı motor karakteri: rölanti, devir eğrisi, alt frekans, gaz tepkisi ve harmonik dengesi.
- Vites değişimlerinde kısa devir kesilmesi ve mekanik kavrama sesi eklendi.
- Önbellek sürümü yenilendi.
