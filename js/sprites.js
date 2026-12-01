// Asfalt Rüzgârı: araçlar, bitkiler ve dokular kodla çizilir (harici dosya yok)
const Sprites={};
// Eski iOS/Android tarayıcılar için roundRect desteği
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);
this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};

function mk(w,h,fn){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);fn(x,w,h);return c}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function shade(h,a){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v+a));return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'}
function car(col,w,h,o={}){return mk(w+8,h+8,x=>{x.translate(4,4);
x.fillStyle='rgba(0,0,0,.3)';rr(x,3,5,w,h,11);x.fill();
x.fillStyle='#0c0d0f';for(const yy of[.13,.68])for(const xx of[-2,w-2]){rr(x,xx,h*yy,4,h*.19,2);x.fill()}
const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(col,28));gr.addColorStop(.5,col);gr.addColorStop(1,shade(col,-45));
x.fillStyle=gr;rr(x,0,0,w,h,11);x.fill();
const sh=x.createLinearGradient(0,0,0,h);sh.addColorStop(0,'rgba(255,255,255,.2)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.2)');
x.fillStyle=sh;rr(x,0,0,w,h,11);x.fill();
x.fillStyle=shade(col,-35);rr(x,-3,h*.34,4,6,2);x.fill();rr(x,w-1,h*.34,4,6,2);x.fill();
if(o.stripe){x.fillStyle='rgba(255,255,255,.8)';x.fillRect(w*.42,2,w*.06,h-4);x.fillRect(w*.52,2,w*.06,h-4)}
x.fillStyle='#16222d';rr(x,w*.12,h*(o.van?.1:.27),w*.76,h*.15,4);x.fill();
x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(w*.18,h*(o.van?.11:.28));x.lineTo(w*.42,h*(o.van?.11:.28));x.lineTo(w*.3,h*(o.van?.24:.41));x.lineTo(w*.16,h*(o.van?.24:.41));x.fill();
if(o.van){x.fillStyle=shade(col,12);rr(x,w*.1,h*.28,w*.8,h*.64,6);x.fill()}
else{x.fillStyle='#16222d';rr(x,w*.14,h*.7,w*.72,h*.1,4);x.fill();x.fillStyle=shade(col,15);rr(x,w*.14,h*.42,w*.72,h*.28,5);x.fill()}
x.fillStyle='#ffe9a8';x.fillRect(w*.08,1,w*.2,4);x.fillRect(w*.72,1,w*.2,4);
x.fillStyle='rgba(255,255,255,.24)';x.fillRect(w*.30,h*.08,w*.40,2);x.fillRect(w*.18,h*.64,w*.64,1);
x.fillStyle='#9c1d1d';x.fillRect(w*.08,h-5,w*.22,4);x.fillRect(w*.7,h-5,w*.22,4);
// Lastik yanağı ve jant detayları
x.fillStyle='#0a0c0f';for(const yy of[.16,.72])for(const xx of[-2,w-2]){rr(x,xx,h*yy,4,h*.13,2);x.fill();x.fillStyle='#7d858b';x.fillRect(xx+1,h*yy+h*.045,2,h*.035);x.fillStyle='#0a0c0f'}
if(o.taxi){x.fillStyle='#14161a';for(let i=0;i<6;i++)x.fillRect(w*.1+i*w*.14,h*.5,w*.07,3);x.fillStyle='#fff6d2';rr(x,w*.3,h*.43,w*.4,6,2);x.fill();x.fillStyle='#1b1d21';x.fillRect(w*.36,h*.455,w*.28,1.6)}})}
function truck(cab,tr,w,h){return mk(w+8,h+8,x=>{x.translate(4,4);
x.fillStyle='rgba(0,0,0,.28)';rr(x,3,4,w,h,5);x.fill();
x.fillStyle='#0c0d0f';for(const yy of[10,h-46,h-26])for(const xx of[-2,w-2]){rr(x,xx,yy,4,18,2);x.fill()}x.fillStyle=cab;rr(x,2,0,w-4,34,7);x.fill();x.fillStyle='#16222d';rr(x,w*.14,8,w*.72,10,3);x.fill();
x.fillStyle=tr;rr(x,0,36,w,h-36,4);x.fill();x.fillStyle='rgba(0,0,0,.12)';
for(let i=46;i<h-6;i+=14)x.fillRect(2,i,w-4,3);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,36,w*.3,h-36)})}
function palm(){return mk(120,120,x=>{x.translate(60,60);
x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.arc(8,8,34,0,7);x.fill();
for(let i=0;i<9;i++){x.save();x.rotate(i*Math.PI*2/9);x.fillStyle=i%2?'#2f6b2a':'#3f8a35';
x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(15,-20,2,-54);x.quadraticCurveTo(-15,-22,0,0);x.fill();x.restore()}
x.fillStyle='#6b4a2a';x.beginPath();x.arc(0,0,6,0,7);x.fill()})}
function rock(){return mk(60,60,x=>{x.translate(30,30);x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.arc(4,4,22,0,7);x.fill();
x.fillStyle='#8d8f8c';x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28,r=17+(i*7%5)*2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();
x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.arc(-5,-5,9,0,7);x.fill()})}
function agave(){return mk(50,50,x=>{x.translate(25,25);for(let i=0;i<11;i++){x.save();x.rotate(i*.57);x.fillStyle=i%2?'#3d7a45':'#4f9456';
x.beginPath();x.moveTo(-3,0);x.lineTo(0,-22);x.lineTo(3,0);x.fill();x.restore()}})}
function tex(base,fn){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);fn(x);return c}
function glow(c){return mk(64,64,x=>{const r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64)})}
function cone(){return mk(90,300,x=>{const r=x.createLinearGradient(0,300,0,0);r.addColorStop(0,'rgba(255,240,190,.5)');r.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=r;x.beginPath();x.moveTo(33,300);x.lineTo(57,300);x.lineTo(90,0);x.lineTo(0,0);x.fill()})}
function init(){
const P=CFG.pal,C=P.cars;
Sprites.player=car(C.player,40,78,{stripe:1});Sprites.red=car(C.red,38,72);Sprites.dark=car(C.dark,38,74);Sprites.grey=car(C.grey,40,78);
Sprites.white=car(C.white,46,96,{van:1});Sprites.truck=truck('#8d9196','#d9dcde',50,170);Sprites.truckRed=truck(C.redTruck,'#b9bdc0',50,150);
Sprites.glowW=glow('rgba(255,244,205,1)');Sprites.glowR=glow('rgba(255,40,30,1)');Sprites.glowO=glow('rgba(255,160,20,1)');Sprites.cone=cone();
Sprites.taxi=car(C.taxi,40,78,{taxi:1});
Sprites.palm=palm();Sprites.rock=rock();Sprites.agave=agave();
Sprites.grassTile=tex(P.grass[0],x=>{x.globalAlpha=.35;for(let i=0;i<500;i++){x.fillStyle=P.grass[i%3];const px=Math.random()*256,py=Math.random()*256,r=4+Math.random()*14;
for(const dx of[-256,0,256])for(const dy of[-256,0,256]){x.beginPath();x.arc(px+dx,py+dy,r,0,7);x.fill()}}
x.globalAlpha=.5;for(let i=0;i<900;i++){x.fillStyle=i%2?'#5f6a1d':'#a3ad4a';x.fillRect(Math.random()*255,Math.random()*255,2,3)}});
Sprites.roadTile=tex(P.road,x=>{for(let i=0;i<2500;i++){x.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';x.fillRect(Math.random()*255,Math.random()*255,2,2)}});
}
init();

// Araba renk seçenekleri + altın
Sprites.skinCols=['#2b9bc4','#c93a3a','#e8c547','#3fae5a','#8a5bd6'];
Sprites.skins=Sprites.skinCols.map(c=>car(c,40,78,{stripe:1}));
// Garajda seçilebilen 5 yeni model. Tüm araçlar Canvas ile çizilir.
function detailedCar(color,kind,variant=0){
  const specs={
    murat:{w:42,h:82,roof:[.30,.69],window:.18,shape:'round',accent:'#d8d6c8',trim:true},
    sahin:{w:42,h:84,roof:[.29,.70],window:.16,shape:'box',accent:'#d8d8d2',trim:true},
    toros:{w:44,h:92,roof:[.25,.76],window:.15,shape:'wagon',accent:'#d7d0bd',trim:true},
    egea:{w:44,h:84,roof:[.30,.69],window:.17,shape:'modern',accent:'#a9c3d6'},
    bmw:{w:46,h:80,roof:[.32,.68],window:.17,shape:'sport',accent:'#cbd4dc'},
    sport:{w:46,h:82,roof:[.31,.69],window:.17,shape:'sport',accent:'#e2e8ed'}
  }[kind];
  const {w,h,roof,shape,accent}=specs;
  return mk(w+8,h+8,x=>{
    x.translate(4,4);
    // Gölge ve lastikler
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(w/2+2,h/2+4,w*.48,h*.48,0,0,Math.PI*2);x.fill();
    x.fillStyle='#101216';
    for(const yy of [.18,.68])for(const xx of [-2,w-3]){rr(x,xx,h*yy,5,h*.17,2);x.fill();}
    // Kaporta silüeti: her modelin gövde oranı farklı
    const body=x.createLinearGradient(0,0,w,0);body.addColorStop(0,shade(color,34));body.addColorStop(.48,color);body.addColorStop(1,shade(color,-42));
    x.fillStyle=body;x.strokeStyle=shade(color,-65);x.lineWidth=1.1;x.beginPath();
    if(shape==='round'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.12,1,w*.10,h*.16);x.lineTo(w*.055,h*.77);x.quadraticCurveTo(w*.07,h*.98,w*.28,h);x.lineTo(w*.72,h);x.quadraticCurveTo(w*.93,h*.98,w*.945,h*.77);x.lineTo(w*.90,h*.16);x.quadraticCurveTo(w*.88,1,w*.69,0);x.closePath();
    }else if(shape==='box'){
      x.moveTo(w*.25,0);x.lineTo(w*.75,0);x.lineTo(w*.90,h*.10);x.lineTo(w*.94,h*.88);x.lineTo(w*.82,h);x.lineTo(w*.18,h);x.lineTo(w*.06,h*.88);x.lineTo(w*.10,h*.10);x.closePath();
    }else if(shape==='wagon'){
      x.moveTo(w*.27,0);x.lineTo(w*.73,0);x.quadraticCurveTo(w*.91,2,w*.92,h*.11);x.lineTo(w*.94,h*.91);x.quadraticCurveTo(w*.93,h,w*.75,h);x.lineTo(w*.25,h);x.quadraticCurveTo(w*.07,h,w*.06,h*.91);x.lineTo(w*.08,h*.11);x.quadraticCurveTo(w*.09,2,w*.27,0);x.closePath();
    }else if(shape==='modern'){
      x.moveTo(w*.34,0);x.quadraticCurveTo(w*.12,0,w*.10,h*.17);x.lineTo(w*.055,h*.76);x.quadraticCurveTo(w*.04,h*.96,w*.25,h);x.lineTo(w*.75,h);x.quadraticCurveTo(w*.96,h*.96,w*.945,h*.76);x.lineTo(w*.90,h*.17);x.quadraticCurveTo(w*.88,0,w*.66,0);x.closePath();
    }else{
      x.moveTo(w*.30,0);x.quadraticCurveTo(w*.10,0,w*.09,h*.18);x.lineTo(w*.015,h*.78);x.quadraticCurveTo(w*.02,h*.97,w*.26,h);x.lineTo(w*.74,h);x.quadraticCurveTo(w*.98,h*.97,w*.985,h*.78);x.lineTo(w*.91,h*.18);x.quadraticCurveTo(w*.90,0,w*.70,0);x.closePath();
    }
    x.fill();x.stroke();
    // Kaput ve bagaj çizgileri
    x.fillStyle='rgba(255,255,255,.13)';rr(x,w*.18,h*.045,w*.64,h*.19,5);x.fill();
    x.strokeStyle='rgba(20,25,30,.28)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.13,h*.27);x.lineTo(w*.87,h*.27);x.moveTo(w*.13,h*.82);x.lineTo(w*.87,h*.82);x.stroke();
    // Camlar / kabin
    const roofTop=h*roof[0],roofBottom=h*roof[1];
    x.fillStyle='#142532';x.strokeStyle='rgba(220,237,245,.45)';x.lineWidth=1;
    x.beginPath();
    if(shape==='box'){
      x.moveTo(w*.19,roofTop+h*.035);x.lineTo(w*.81,roofTop+h*.035);x.lineTo(w*.78,roofBottom-h*.02);x.lineTo(w*.22,roofBottom-h*.02);
    }else if(shape==='wagon'){
      x.moveTo(w*.17,roofTop);x.lineTo(w*.83,roofTop);x.lineTo(w*.84,roofBottom);x.lineTo(w*.16,roofBottom);
    }else if(shape==='sport'){
      x.moveTo(w*.22,roofTop+h*.02);x.lineTo(w*.78,roofTop+h*.02);x.lineTo(w*.73,roofBottom-h*.02);x.lineTo(w*.27,roofBottom-h*.02);
    }else{
      x.moveTo(w*.20,roofTop+h*.03);x.lineTo(w*.80,roofTop+h*.03);x.lineTo(w*.77,roofBottom-h*.02);x.lineTo(w*.23,roofBottom-h*.02);
    }
    x.closePath();x.fill();x.stroke();
    // Ön ve arka camı ayıran çizgi, yan cam bölmeleri
    const glass=x.createLinearGradient(0,roofTop,0,roofBottom);glass.addColorStop(0,'rgba(152,205,226,.56)');glass.addColorStop(.48,'rgba(42,76,94,.4)');glass.addColorStop(1,'rgba(9,23,35,.78)');
    x.fillStyle=glass;x.beginPath();x.moveTo(w*.22,roofTop+h*.05);x.lineTo(w*.78,roofTop+h*.05);x.lineTo(w*.75,roofTop+(roofBottom-roofTop)*.38);x.lineTo(w*.25,roofTop+(roofBottom-roofTop)*.38);x.closePath();x.fill();
    x.fillStyle='rgba(8,19,29,.75)';x.beginPath();x.moveTo(w*.25,roofTop+(roofBottom-roofTop)*.46);x.lineTo(w*.75,roofTop+(roofBottom-roofTop)*.46);x.lineTo(w*.77,roofBottom-h*.04);x.lineTo(w*.23,roofBottom-h*.04);x.closePath();x.fill();
    if(shape==='wagon'){
      x.strokeStyle='rgba(215,231,238,.45)';x.beginPath();x.moveTo(w*.5,roofTop+2);x.lineTo(w*.5,roofBottom-2);x.stroke();
    }
    // Yan ayna, kapı kolları
    x.fillStyle=shade(color,-28);rr(x,w*.025,h*.31,4,6,2);x.fill();rr(x,w*.90,h*.31,4,6,2);x.fill();
    x.fillStyle='rgba(235,240,240,.75)';x.fillRect(w*.08,h*.50,3,2);x.fillRect(w*.89,h*.50,3,2);
    // Ön farlar / panjur / tamponlar
    x.fillStyle=accent;rr(x,w*.09,1,w*.22,4,2);x.fill();rr(x,w*.69,1,w*.22,4,2);x.fill();
    x.fillStyle='#25282a';rr(x,w*.32,2,w*.36,3,1);x.fill();
    if(kind==='murat'){
      x.strokeStyle=accent;x.lineWidth=2;x.beginPath();x.moveTo(w*.11,h*.075);x.lineTo(w*.89,h*.075);x.stroke();
      x.fillStyle=accent;x.beginPath();x.arc(w*.5,h*.055,2,0,7);x.fill();
    }else if(kind==='sahin'){
      x.fillStyle='#303236';x.fillRect(w*.30,h*.045,w*.40,3);
      x.fillStyle='#e8e4d9';x.fillRect(w*.16,h*.055,w*.12,3);x.fillRect(w*.72,h*.055,w*.12,3);
    }else if(kind==='bmw'){
      x.fillStyle='#dfe6e9';rr(x,w*.43,h*.035,w*.055,4,1);x.fill();rr(x,w*.515,h*.035,w*.055,4,1);x.fill();
    }
    x.fillStyle='#a91f22';rr(x,w*.08,h-5,w*.22,4,1);x.fill();rr(x,w*.70,h-5,w*.22,4,1);x.fill();
    x.fillStyle=accent;x.fillRect(w*.14,h-2,w*.72,1);
    // Model farkını belirginleştiren tavan / sportif detaylar
    if(kind==='murat'||kind==='toros'){
      x.strokeStyle='rgba(238,226,193,.75)';x.lineWidth=1;x.beginPath();x.moveTo(w*.15,h*.43);x.lineTo(w*.85,h*.43);x.stroke();
    }
    if(kind==='bmw'){
      x.fillStyle='rgba(0,0,0,.28)';rr(x,w*.20,h*.76,w*.60,5,2);x.fill();
      x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.moveTo(w*.18,h*.91);x.lineTo(w*.82,h*.91);x.stroke();
    }
    if(kind==='egea'){
      x.fillStyle='rgba(255,255,255,.28)';rr(x,w*.39,h*.06,w*.22,2,1);x.fill();
    }
    // İnce gövde detayları, alaşım jantlar ve ışık camları: küçük ekranda da okunaklı.
    x.save();
    for(const yy of [.23,.76])for(const xx of [w*.035,w*.965]){
      x.fillStyle='#090b0e';x.beginPath();x.arc(xx, h*yy, 2.7, 0, Math.PI*2);x.fill();
      x.fillStyle='#aeb8c0';x.beginPath();x.arc(xx, h*yy, 1.45, 0, Math.PI*2);x.fill();
      x.fillStyle='rgba(255,255,255,.7)';x.fillRect(xx-.35,h*yy-1.2,.7,2.4);
    }
    x.strokeStyle='rgba(240,247,250,.28)';x.lineWidth=.8;x.beginPath();
    x.moveTo(w*.12,h*.48);x.lineTo(w*.88,h*.48);x.moveTo(w*.12,h*.79);x.lineTo(w*.88,h*.79);x.stroke();
    x.strokeStyle='rgba(10,18,24,.55)';x.lineWidth=1;
    x.beginPath();x.moveTo(w*.17,h*.30);x.lineTo(w*.12,h*.63);x.moveTo(w*.83,h*.30);x.lineTo(w*.88,h*.63);x.stroke();
    // Ön tampon, panjur ve gündüz farları.
    x.fillStyle='rgba(10,14,18,.72)';rr(x,w*.29,0,w*.42,4,2);x.fill();
    x.fillStyle='rgba(245,250,255,.95)';rr(x,w*.10,2,w*.15,3,1.5);x.fill();rr(x,w*.75,2,w*.15,3,1.5);x.fill();
    x.fillStyle='rgba(255,35,38,.9)';rr(x,w*.10,h-5,w*.16,3,1);x.fill();rr(x,w*.74,h-5,w*.16,3,1);x.fill();
    // Kaput çizgileri ve cam yansıması.
    x.strokeStyle='rgba(255,255,255,.24)';x.lineWidth=.9;x.beginPath();
    x.moveTo(w*.30,h*.07);x.lineTo(w*.39,h*.22);x.moveTo(w*.70,h*.07);x.lineTo(w*.61,h*.22);x.stroke();
    x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(w*.28,h*.34);x.lineTo(w*.39,h*.29);x.lineTo(w*.44,h*.36);x.lineTo(w*.32,h*.42);x.closePath();x.fill();
    if(kind==='sport'||kind==='bmw'){
      // Sportif difüzör / arka kanat ve kaput hava kanalları.
      x.fillStyle='rgba(8,12,16,.88)';rr(x,w*.20,h*.91,w*.60,3,1.5);x.fill();
      x.fillStyle='rgba(10,13,17,.82)';rr(x,w*.31,h*.13,w*.12,2,1);x.fill();rr(x,w*.57,h*.13,w*.12,2,1);x.fill();
      if(kind==='bmw'||variant%2===0){x.fillStyle=shade(color,-28);rr(x,w*.12,h*.935,w*.76,2,1);x.fill();}
      if(kind==='sport'){
        const stripe=['rgba(255,255,255,.82)','rgba(18,20,24,.68)','rgba(255,245,190,.85)','rgba(8,15,12,.58)','rgba(255,255,255,.72)'][variant%5];
        if(variant===0||variant===2||variant===4){x.fillStyle=stripe;x.fillRect(w*.46,3,w*.055,h*.12);x.fillRect(w*.46,h*.73,w*.055,h*.17)}
        else {x.fillStyle=stripe;rr(x,w*.17,h*.15,w*.07,h*.12,2);x.fill();rr(x,w*.76,h*.15,w*.07,h*.12,2);x.fill()}
        if(variant===1||variant===3){x.fillStyle='rgba(12,15,19,.88)';rr(x,w*.13,h*.88,w*.74,3,1);x.fill();}
      }
    }
    x.restore();
  });
}
// Beş performans otomobili de ayrı gövde kitiyle çizilir; yalnızca renk değişimi değildir.
Sprites.skins=Sprites.skinCols.map((c,i)=>detailedCar(c,'sport',i));
Sprites.newCars=[
  {name:'Murat 124',short:'MURAT 124',kind:'murat',color:'#4d9b87',desc:'Klasik • nostaljik sedan'},
  {name:'Tofaş Şahin',short:'ŞAHİN',kind:'sahin',color:'#e6e1d4',desc:'Köşeli • yerli klasik'},
  {name:'Renault 12 Toros',short:'TOROS',kind:'toros',color:'#c96b35',desc:'Klasik • geniş aile aracı'},
  {name:'Fiat Egea',short:'EGEA',kind:'egea',color:'#27628e',desc:'Modern • şehir sedanı'},
  {name:'BMW M3',short:'BMW M3',kind:'bmw',color:'#333a42',desc:'Sportif • coupe'}
].map(v=>({...v,sprite:detailedCar(v.color,v.kind)}));
Sprites.garageCars=[
  ...Sprites.skinCols.map((color,i)=>({name:['Spor Mavi','Spor Kırmızı','Spor Sarı','Spor Yeşil','Spor Mor'][i],short:['SPOR MAVİ','SPOR KIRM.','SPOR SARI','SPOR YEŞİL','SPOR MOR'][i],desc:'Spor • klasik model',color,sprite:Sprites.skins[i]})),
  ...Sprites.newCars
];
// Polis aracı (oyuncu aracı olarak seçilebilir ve çarpmada peşine düşen takipçi), kaçak araç ve mavi çakar ışığı
Sprites.glowB=glow('rgba(70,120,255,1)');
Sprites.police=(()=>{const base=detailedCar('#f1f3f5','egea');
  return mk(52,92,x=>{x.drawImage(base,0,0,52,92);x.save();x.translate(4,4);const w=44,h=84;
    x.fillStyle='#1f4fc9';rr(x,w*.14,h*.115,w*.72,h*.075,2);x.fill();rr(x,w*.14,h*.835,w*.72,h*.07,2);x.fill();
    x.fillStyle='#fff';x.font='800 6px system-ui,sans-serif';x.textAlign='center';x.fillText('POLİS',w/2,h*.176);x.fillText('POLİS',w/2,h*.89);
    x.fillStyle='#14181d';rr(x,w*.2,h*.445,w*.6,7,2);x.fill();
    x.fillStyle='#e8262c';x.fillRect(w*.23,h*.455,w*.26,4.5);x.fillStyle='#2a62ff';x.fillRect(w*.51,h*.455,w*.26,4.5);
    x.fillStyle='rgba(255,255,255,.55)';x.fillRect(w*.25,h*.457,w*.22,1);x.fillRect(w*.53,h*.457,w*.22,1);
    x.restore()})})();
Sprites.fugitive=(()=>{const base=detailedCar('#9bdc2a','bmw');
  return mk(54,88,x=>{x.drawImage(base,0,0,54,88);x.save();x.translate(4,4);const w=46,h=80;
    x.fillStyle='rgba(12,14,16,.88)';x.fillRect(w*.42,3,w*.06,h-6);x.fillRect(w*.52,3,w*.06,h-6);
    x.fillRect(w*.12,h-10,w*.76,4);x.restore()})})();
Sprites.garageCars.push({name:'Polis Aracı',short:'POLİS',desc:'Görev modu • kaçak aracı bazukayla yakala',color:'#2a62ff',sprite:Sprites.police,cop:true});

// Her araç için ayrı performans karakteri (hız, ivme, direksiyon ve yol tutuşu).
// Top speed oyun içi birim/saniye; ekrandaki km/sa değeri bunun 0.2 katıdır.
const driveTunes=[
  {topSpeed:930,accel:1.08,steer:1.03,grip:1.04,drift:1.02,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.00,idle:42,range:105,shift:10,volume:1.00,filter:1.00,octave:1.48}},
  {topSpeed:970,accel:1.17,steer:.98,grip:.98,drift:1.12,sound:{wave:'square',harmonic:'sawtooth',pitch:1.14,idle:48,range:122,shift:12,volume:.92,filter:1.12,octave:1.92}},
  {topSpeed:1010,accel:1.02,steer:.96,grip:1.00,drift:1.08,sound:{wave:'sawtooth',harmonic:'square',pitch:1.05,idle:44,range:118,shift:11,volume:.96,filter:1.16,octave:1.72}},
  {topSpeed:880,accel:1.00,steer:1.15,grip:1.18,drift:.88,sound:{wave:'triangle',harmonic:'sine',pitch:.82,idle:36,range:92,shift:8,volume:1.06,filter:.82,octave:1.34}},
  {topSpeed:950,accel:1.12,steer:1.12,grip:1.10,drift:.96,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.10,idle:46,range:132,shift:13,volume:.94,filter:1.22,octave:1.58}},
  {topSpeed:735,accel:.79,steer:.88,grip:.88,drift:1.18,sound:{wave:'triangle',harmonic:'square',pitch:.78,idle:32,range:78,shift:7,volume:1.14,filter:.78,octave:1.30}},
  {topSpeed:805,accel:.90,steer:.94,grip:.94,drift:1.12,sound:{wave:'square',harmonic:'triangle',pitch:.90,idle:38,range:93,shift:9,volume:1.08,filter:.92,octave:1.62}},
  {topSpeed:710,accel:.76,steer:.86,grip:.90,drift:1.20,sound:{wave:'triangle',harmonic:'sawtooth',pitch:.72,idle:29,range:72,shift:6,volume:1.18,filter:.72,octave:1.42}},
  {topSpeed:925,accel:1.02,steer:1.04,grip:1.08,drift:.94,sound:{wave:'sawtooth',harmonic:'sine',pitch:.96,idle:40,range:102,shift:10,volume:.88,filter:.94,octave:1.38}},
  {topSpeed:1090,accel:1.23,steer:1.13,grip:1.13,drift:.90,sound:{wave:'sawtooth',harmonic:'square',pitch:1.26,idle:52,range:148,shift:15,volume:1.00,filter:1.32,octave:2.08}},
  {topSpeed:900,accel:1.05,steer:1.00,grip:1.02,drift:1.00,sound:{wave:'square',harmonic:'sawtooth',pitch:1.02,idle:45,range:112,shift:11,volume:1.02,filter:1.08,octave:1.82}}
];
Sprites.garageCars.forEach((model,i)=>{model.stats=driveTunes[i]||driveTunes[0]});

Sprites.coin=mk(24,24,x=>{const gr=x.createRadialGradient(9,9,2,12,12,12);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.6,'#f5c518');gr.addColorStop(1,'#b8860b');
x.fillStyle=gr;x.beginPath();x.arc(12,12,10.5,0,7);x.fill();x.strokeStyle='#8a6208';x.lineWidth=1.5;x.stroke();
x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;x.beginPath();x.arc(12,12,6.5,0,7);x.stroke()});
