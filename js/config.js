// Asfalt Rüzgârı: tüm ayarlar ve renk şablonu burada
const CFG={ver:'2.9.5',name:'Asfalt Rüzgârı',lane:68,lanes:6,maxSpeed:1000,accel:430,brake:820,nosTop:1.28,nosAcc:380,steerAng:.36,grip:11,drift:3.2,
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
// Görev modu (garajda polis aracı seçilirse): kaçak araç + düz giden bazuka
mission:{time:60,rocketV:1500,rocketCd:2.2,v0:560,dv:18,vMax:820,reward:500,penalty:100},
pal:{grass:['#8a9884','#97a490','#7b8976'],road:'#42474d',line:'#e9e9e4',rail:'#9aa0a6',railPost:'#6b7075',
cars:{player:'#2b9bc4',red:'#c93a3a',white:'#ececec',dark:'#25272b',grey:'#8d9196',redTruck:'#a8302c',taxi:'#f0b81f'}}};
