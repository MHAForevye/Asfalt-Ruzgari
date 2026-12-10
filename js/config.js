// Asfalt Rüzgârı: tüm ayarlar ve renk şablonu burada
const CFG={ver:'3.17.0',name:'Asfalt Rüzgârı',lane:68,lanes:6,maxSpeed:1000,accel:430,brake:820,nosTop:1.28,nosAcc:380,steerAng:.36,grip:11,drift:3.2,
// Çarpma eşikleri (km/h cinsinden çarpma hızı = çarpışma yönündeki göreli hız)
// soft altı: hiçbir şey olmaz • soft-hard arası: polis tetiklenir • hard üstü: kaza (oyun biter)
hit:{soft:30,hard:50},
// Arkadan çarpılma: kaza yok, sadece savrulma • kick: yana yatma (rad) • push: yanal itme • time: savrulma süresi (sn) • stun: bu sürede direksiyon yetkisi çarpanı
rear:{kick:.5,push:230,time:.9,stun:.3},
// Otomatik mesafe freni (ayarlardan açılır/kapanır) • start: frenin devreye girdiği gereken yavaşlama • follow: bu mesafede öndeki aracın hızına eşitler (px)
assist:{start:60,follow:140},
// Polis takibi: arkadan tabancayla ateş
// every: iki atış serisi arası saniye • burst: bir seride kaç mermi • hp: aracı patlatan isabetli mermi sayısı
// slow: ateş sırasındaki yavaşlatma çarpanı • align: hizalanma toleransı (px) • giveUp: bu mesafeden uzakta polis bırakır
police:{hp:25,every:10,burst:5,interval:.14,aim:.9,bulletV:1250,gap:230,vMax:930,vChase:1060,align:24,range:760,giveUp:1900,slow:.28},
// Virajlı yol (v3.3: çok daha yumuşak ve uzun dalgalı): a1/a2 genlik, w1/w2 dalga sıklığı (1/birim), follow: oyuncuyu virajın dışına sürükleme gücü (0 = kapalı), warn: viraj uyarısı eşiği
curve:{on:true,start:900,ramp:3200,a1:110,a2:16,w1:1/1700,w2:1/2600,follow:.06,warn:36},
// Viraj sıklığı seçenekleri (Ayarlar > VİRAJ SIKLIĞI; v3.10): 0 = Az (eski v3.9 yolu) • 1 = Normal • 2 = Çok
// start/ramp: virajların başladığı mesafe ve yumuşak giriş • a1/a2: genlik • w1/w2: dalga sıklığı • ep: düz bölümlerin tekrar aralığı • fl: düz bölüm oranı (büyüdükçe düz bölüm azalır)
curveLv:[
 {start:900,ramp:3200,a1:110,a2:16,w1:1/1700,w2:1/2600,ep:5600,fl:.25},
 {start:700,ramp:2400,a1:140,a2:22,w1:1/1400,w2:1/2000,ep:4800,fl:.5},
 {start:520,ramp:1800,a1:175,a2:30,w1:1/1100,w2:1/1600,ep:4000,fl:.7}],
// U dönüşü (v3.3): v3.13'te KAPATILDI (on:false). Kod duruyor; istersen on:true yapıp tuşu geri ekletebilirsin.
// İşaretli noktalarda sol şeritten girilen isteğe bağlı dönüş; karşı yönün 6 şeritli yoluna alır
// on: açık/kapalı • first: ilk dönüşün mesafesi (m) [min,max] • every: sonrakiler arası (m) [min,max]
// gap: iki yol arası boşluk (px) • v: dönüş sırasındaki hız (px/sn)
uturn:{on:false,first:[2600,3600],every:[6500,9500],gap:300,v:300},
// Motosikletler (v3.10): trafikte hızlı gider, şerit değiştirip arabaları sollar. Aynı anda en çok 2 tane (1 spor + 1 chopper).
// vMin/vMax: seyir hızı (px/sn) • gap: biri gidince yenisi gelene kadar bekleme (sn) [min,max] • back: arkadan gelip oyuncuyu geçme olasılığı
// weave: gereksiz yere de şerit değiştirme aralığı (sn) [min,max] • lane: şerit değiştirme hızı
moto:{on:true,vMin:520,vMax:760,gap:[5,11],back:.45,weave:[2.4,5.2],lane:3.4},
// Üst geçit / alt geçit (v3.10): yolun üstünden geçen köprü (araç yolu ya da yaya üst geçidi) ve altından geçilen tünel
// first: ilk geçidin mesafesi (m) [min,max] • every: sonrakiler arası (m) [min,max] • tunnel: tünel uzunluğu (px) • under: alt geçit (tünel) olasılığı
pass:{on:true,first:[900,1500],every:[1700,3000],tunnel:1500,under:.45,
 // v3.13 GEÇİT ÇIKIŞI: arabayla üst geçide / alt geçide çıkılabilir. Sağ şeritteyken yeşil çıkış kapısını geçersen rampa seni geçit yoluna alır.
 // on: açık/kapalı • chance: bir geçidin çıkışı olma olasılığı • r: rampa yarıçapı (px) • v: rampadaki hız (px/sn)
 // bonus: çıkış puanı • Çıkışta polis ve helikopter peşini bırakır, yeni bir otobana inersin.
 exit:{on:true,chance:.85,r:300,v:380,bonus:150}},
// Polis helikopteri (v3.0): polis peşindeyken gelir, yukarıdan nişan alıp şarjör boşaltır
// delay: takip başladıktan kaç sn sonra gelsin • max: aynı anda en çok helikopter • mag: şarjör (mermi) • every: iki şarjör arası sn [min,max]
// interval: mermi aralığı (sn) • lock: nişan alma uyarısı (sn) • bulletV: mermi hızı • spread: saçılma (px) • life: kalış süresi [min,max] sn • cool: ayrıldıktan sonra yeniden gelme bekleme (sn)
heli:{delay:7,max:2,mag:14,every:[7.5,11],first:[2.4,3.8],interval:.06,lock:.9,bulletV:1750,spread:56,life:[26,38],cool:13,rotorR:78},
// Görev modu (garajda polis aracı seçilirse): kaçak araç + düz giden bazuka
mission:{time:60,rocketV:1500,rocketCd:2.2,v0:560,dv:18,vMax:820,reward:500,penalty:100},
// Arkadaş desteği (v3.1): altınla alınır; kırmızı ve beyaz süper otomobil gelir, sırayla birer füze atar, sonra birlikte hızlanıp gider
// cost: gereken altın • stay: oyuncunun ne kadar gerisinde yan yana gider (px) • arriveV: yetişirken fazladan hız • arriveMax: en çok bekleme (sn)
// ready: hazırlanma (sn) • gap: iki füze arası (sn) • missileV: füze hızı • turn: füze dönüş hızı (rad/sn) • life: füze ömrü (sn)
// show: füzelerden sonra gösteri (drift, ters sürüş, donut) süresi (sn) • hunt: gösteri sırasında kalan polis/helikopterlere füze aralığı (sn)
// leaveV/leaveAcc: gidiş hızı/ivmesi • leaveMax: en çok gidiş süresi (sn)
// FOREVYE ID + banka (FN -> ALTIN, tek yönlü): api = kimlik/banka köprüsü Worker, id = ID sitesi, app = ID uygulama kimliği
// FOREVYE ID + banka köprüsü: tarayıcı yalnızca Mikro-Klima Worker'ına bağlanır; Nexus'a HMAC imzalı geçiş sunucudan-sunucuya yapılır.
fid:{api:'https://mikroklimakontrolmerkezi.forevye.workers.dev',id:'https://mhaforevye.github.io/forevye-id',app:'asfalt-ruzgari'},
// ALTIN HARCAMA NOKTALARI (v3.13) — FN → ALTIN çevirenler altını burada yakar. Hepsi tek tek kapatılabilir.
// shop.on: garaj kilitleri • goldMul: yakın geçiş altını çarpanı (1 = eski, .5 = yarısı) • price: araç adı → altın fiyatı (listede olmayan araç ücretsiz)
shop:{on:true,goldMul:.5,price:{
 'Spor Kırmızı':250,'Spor Sarı':250,'Spor Yeşil':250,'Spor Mor':250,'Delta Kanat K12':350,'Bulvar Kralı V8':350,
 'Kuzgun M36':600,'Bozkır Atı 69':600,'Kor ZX-28':650,'Yıldırım E10':650,'Alora Q4':700,
 'Boğa Q400':1000,'Apex R':1000,'Marmara Gran GT':1100,'Panora Gran':1200,
 'Aura RX V8':1600,'Fırtına 288 GTX':1800,'Zenit Hiper Z':2500,'Testa Kırmızı':2200,'Testa Beyaz':2200}},
// DEVAM ET: oyun sonunda altınla kaldığın yerden devam • cost: ilk bedel • step: her devamda eklenen • max: bir oyunda en çok kaç kez • safe: devamdan sonra çarpışmasız saniye
revive:{on:true,cost:150,step:150,max:3,safe:3},
friends:{cost:200,stay:40,arriveV:760,arriveMax:7,ready:.7,gap:.75,missileV:2400,turn:11,life:2.6,show:5.8,hunt:.45,leaveV:2600,leaveAcc:1700,leaveMax:6},
// Gerçek 3B çevre (v3.17, js/env3d.js): palmiye, kaya, agav, korkuluk ve aydınlatma direkleri WebGL'de, araçlarla aynı derinlik tamponunda.
// on: false → eski 2B çizim • sway: palmiye rüzgâr salınımı çarpanı (0 = durağan) • blob: temas gölgesi koyuluğu (0 = kapalı)
env3d:{on:true,sway:1,blob:1},
// Araç kalite katmanı (v3.8.0, js/carfx.js): açılışta her araç sprite'ı bir kez piksel düzeyinde işlenir.
// on: false → katmanı kapatır (düz eski görünüm; telefon çok eskiyse açılışı hızlandırır)
// gloss: boya parlaklığı • flake: metalik pul dokusu • sharp: panel/panjur netliği • ao: cam ve tekerlek çevresi gölgesi
// tread: lastik sırt deseni • glass: cam yansıması • bloom: far/stop parlaması • shadow: zemin gölgesi • edge: kenar konturu • light: far/stop parlaklığı
// vivid: renk canlılığı (0 = eski renkler) • panel: kaput/bagaj panel aralıkları. Her aracın kaplaması (parlak, metalik, sedef, yarı mat, mat) js/carfx.js başındaki listelerdedir.
carFx:{on:true,gloss:1,flake:1,sharp:.85,ao:1,tread:1,glass:1,bloom:.8,shadow:1,edge:1,light:1,vivid:1,panel:1},
pal:{grass:['#8a9884','#97a490','#7b8976'],road:'#42474d',line:'#e9e9e4',rail:'#9aa0a6',railPost:'#6b7075',
cars:{player:'#2b9bc4',red:'#c93a3a',white:'#ececec',dark:'#25272b',grey:'#8d9196',redTruck:'#a8302c',taxi:'#f0b81f'}}};
