// Asfalt Rüzgârı: tüm ayarlar ve renk şablonu burada
const CFG={ver:'3.9.0',name:'Asfalt Rüzgârı',lane:68,lanes:6,maxSpeed:1000,accel:430,brake:820,nosTop:1.28,nosAcc:380,steerAng:.36,grip:11,drift:3.2,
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
// U dönüşü (v3.3): işaretli noktalarda sol şeritten girilen isteğe bağlı dönüş; karşı yönün 6 şeritli yoluna alır
// on: açık/kapalı • first: ilk dönüşün mesafesi (m) [min,max] • every: sonrakiler arası (m) [min,max]
// gap: iki yol arası boşluk (px) • v: dönüş sırasındaki hız (px/sn)
uturn:{on:true,first:[2600,3600],every:[6500,9500],gap:300,v:300},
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
friends:{cost:200,stay:40,arriveV:760,arriveMax:7,ready:.7,gap:.75,missileV:2400,turn:11,life:2.6,show:5.8,hunt:.45,leaveV:2600,leaveAcc:1700,leaveMax:6},
// Araç kalite katmanı (v3.8.0, js/carfx.js): açılışta her araç sprite'ı bir kez piksel düzeyinde işlenir.
// on: false → katmanı kapatır (düz eski görünüm; telefon çok eskiyse açılışı hızlandırır)
// gloss: boya parlaklığı • flake: metalik pul dokusu • sharp: panel/panjur netliği • ao: cam ve tekerlek çevresi gölgesi
// tread: lastik sırt deseni • glass: cam yansıması • bloom: far/stop parlaması • shadow: zemin gölgesi • edge: kenar konturu • light: far/stop parlaklığı
// vivid: renk canlılığı (0 = eski renkler) • panel: kaput/bagaj panel aralıkları. Her aracın kaplaması (parlak, metalik, sedef, yarı mat, mat) js/carfx.js başındaki listelerdedir.
carFx:{on:true,gloss:1,flake:1,sharp:.85,ao:1,tread:1,glass:1,bloom:.8,shadow:1,edge:1,light:1,vivid:1,panel:1},
pal:{grass:['#8a9884','#97a490','#7b8976'],road:'#42474d',line:'#e9e9e4',rail:'#9aa0a6',railPost:'#6b7075',
cars:{player:'#2b9bc4',red:'#c93a3a',white:'#ececec',dark:'#25272b',grey:'#8d9196',redTruck:'#a8302c',taxi:'#f0b81f'}}};
