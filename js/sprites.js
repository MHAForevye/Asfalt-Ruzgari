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
x.fillStyle='rgba(0,0,0,.3)';rr(x,3,5,w,h,6);x.fill();
// tekerlekler ve jant başları
for(const yy of[10,h-46,h-26])for(const xx of[-2,w-2]){x.fillStyle='#0b0c0e';rr(x,xx,yy,5,18,2);x.fill();x.fillStyle='#737b81';x.fillRect(xx+1.5,yy+6,2,6)}
// dorse / kasa
let gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(tr,24));gr.addColorStop(.5,tr);gr.addColorStop(1,shade(tr,-42));
x.fillStyle=gr;rr(x,0,36,w,h-36,4);x.fill();x.strokeStyle=shade(tr,-75);x.lineWidth=.9;x.stroke();
x.fillStyle='rgba(0,0,0,.14)';for(let i=46;i<h-8;i+=14)x.fillRect(2,i,w-4,2);
x.fillStyle='rgba(255,255,255,.2)';for(let i=47;i<h-8;i+=14)x.fillRect(2,i,w-4,1);
x.fillStyle='rgba(255,255,255,.2)';x.fillRect(2,39,w*.26,h-44);
x.fillStyle='rgba(0,0,0,.35)';x.fillRect(w/2-.5,h-20,1,17);
x.fillStyle='#d42a2a';rr(x,3,h-5,10,3.5,1);x.fill();rr(x,w-13,h-5,10,3.5,1);x.fill();
x.fillStyle='#ffb347';x.fillRect(w/2-4,h-4,8,2);
x.fillStyle='#e9d36a';x.fillRect(1,h-30,2,10);x.fillRect(w-3,h-30,2,10);
// kabin
gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(cab,32));gr.addColorStop(.5,cab);gr.addColorStop(1,shade(cab,-48));
x.fillStyle=gr;rr(x,2,0,w-4,35,8);x.fill();x.strokeStyle=shade(cab,-75);x.lineWidth=.9;x.stroke();
const wg=x.createLinearGradient(0,7,0,19);wg.addColorStop(0,'rgba(165,214,234,.75)');wg.addColorStop(1,'rgba(12,26,38,.96)');
x.fillStyle=wg;rr(x,w*.14,7,w*.72,12,3);x.fill();
x.fillStyle='rgba(255,255,255,.26)';x.beginPath();x.moveTo(w*.2,8);x.lineTo(w*.4,8);x.lineTo(w*.3,18);x.lineTo(w*.18,18);x.fill();
x.fillStyle=shade(cab,16);rr(x,w*.18,21,w*.64,10,3);x.fill();x.fillStyle='rgba(0,0,0,.22)';x.fillRect(w*.18,30,w*.64,1.5);
x.fillStyle='#14181c';rr(x,-1.5,10,3.5,6,1.5);x.fill();rr(x,w-2,10,3.5,6,1.5);x.fill();
x.fillStyle='#fff3c4';rr(x,w*.1,.5,w*.2,3.5,1.5);x.fill();rr(x,w*.7,.5,w*.2,3.5,1.5);x.fill();
x.fillStyle='#1d2024';rr(x,w*.34,1,w*.32,3,1);x.fill();
x.fillStyle='rgba(0,0,0,.45)';x.fillRect(4,35,w-8,2)})}
function bombHauler(){return mk(66,204,x=>{x.translate(5,5);const w=56,h=194;
// Heavy open-bed tractor and exposed hazardous cargo
x.fillStyle='rgba(0,0,0,.32)';rr(x,4,5,w,h,7);x.fill();
x.fillStyle='#101316';for(const yy of[16,42,145,168])for(const xx of[-1,w-3]){rr(x,xx,yy,5,20,2);x.fill();x.fillStyle='#777d82';x.fillRect(xx+1,yy+6,2,7);x.fillStyle='#101316'}
x.fillStyle='#b8bfc4';rr(x,3,0,w-6,42,8);x.fill();x.fillStyle='#1b2b36';rr(x,10,8,w-20,14,4);x.fill();
x.fillStyle='#d2a72d';x.fillRect(6,45,w-12,4);x.fillStyle='#555d62';x.fillRect(5,50,4,118);x.fillRect(w-9,50,4,118);x.fillRect(5,50,w-10,4);x.fillRect(5,164,w-10,4);
// Open cargo bed: four clearly visible strapped bomb canisters
for(let i=0;i<4;i++){const yy=61+i*23;x.fillStyle='#28333a';rr(x,12,yy,32,17,5);x.fill();x.fillStyle='#d6a62b';x.fillRect(14,yy+4,28,3);x.fillStyle='#e4e0c9';x.fillRect(18,yy+7,20,2);x.fillStyle='#b42b20';x.beginPath();x.arc(28,yy+8,3,0,7);x.fill()}
x.fillStyle='#ffcf35';x.fillRect(7,46,5,7);x.fillRect(w-12,46,5,7);x.fillStyle='#b51f1f';x.fillRect(8,h-8,12,5);x.fillRect(w-20,h-8,12,5);
})}

function rampTruck(height=1){return mk(66,224,x=>{x.translate(5,5);const w=56,h=214;
// Medium-duty flatbed with a long rear loading ramp
x.fillStyle='rgba(0,0,0,.3)';rr(x,4,5,w,h,6);x.fill();
x.fillStyle='#101316';for(const yy of[14,40,150,174])for(const xx of[-1,w-3]){rr(x,xx,yy,5,19,2);x.fill();x.fillStyle='#858b90';x.fillRect(xx+1,yy+6,2,7);x.fillStyle='#101316'}
x.fillStyle='#e7edf0';rr(x,3,0,w-6,43,8);x.fill();x.fillStyle='#183344';rr(x,10,8,w-20,15,4);x.fill();
x.fillStyle='#aeb8be';rr(x,4,45,w-8,112,4);x.fill();x.fillStyle='#59646b';x.fillRect(7,49,w-14,4);
// loading deck and visible anti-slip strips
x.fillStyle='#30383d';rr(x,8,54,w-16,99,3);x.fill();x.fillStyle='#aab4ba';for(let y=61;y<150;y+=11)x.fillRect(10,y,w-20,2);
// rear ramp extends beyond the flatbed
x.fillStyle='#6b747a';x.beginPath();x.moveTo(8,151);x.lineTo(w-8,151);x.lineTo(w-2,151+(40*height));x.lineTo(2,151+(40*height));x.closePath();x.fill();
x.strokeStyle='#d5dde1';x.lineWidth=2;x.beginPath();x.moveTo(12,155);x.lineTo(8,151+(36*height));x.moveTo(w-12,155);x.lineTo(w-8,151+(36*height));x.stroke();
x.fillStyle='#d3a83a';for(let y=164;y<151+40*height;y+=10)x.fillRect(7,y,w-14,3);
x.fillStyle='#f5d36b';x.fillRect(7,47,5,5);x.fillRect(w-12,47,5,5);x.fillStyle='#b51f1f';x.fillRect(8,42,12,5);x.fillRect(w-20,42,12,5);
})}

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
Sprites.white=car(C.white,46,96,{van:1});Sprites.truck=truck('#8d9196','#d9dcde',50,170);Sprites.truckRed=truck(C.redTruck,'#b9bdc0',50,150);Sprites.bombTruck=bombHauler();Sprites.rampTruck=rampTruck(1);Sprites.rampTruckLow=rampTruck(.55);Sprites.rampTruckHigh=rampTruck(1.35);
Sprites.glowW=glow('rgba(255,244,205,1)');Sprites.glowR=glow('rgba(255,40,30,1)');Sprites.glowO=glow('rgba(255,160,20,1)');Sprites.cone=cone();
Sprites.taxi=car(C.taxi,40,78,{taxi:1});
Sprites.palm=palm();Sprites.rock=rock();Sprites.agave=agave();
Sprites.grassTile=tex(P.grass[0],x=>{x.globalAlpha=.35;for(let i=0;i<500;i++){x.fillStyle=P.grass[i%3];const px=Math.random()*256,py=Math.random()*256,r=4+Math.random()*14;
for(const dx of[-256,0,256])for(const dy of[-256,0,256]){x.beginPath();x.arc(px+dx,py+dy,r,0,7);x.fill()}}
x.globalAlpha=.5;for(let i=0;i<900;i++){x.fillStyle=i%3?'#536f4b':'#b0c887';x.fillRect(Math.random()*255,Math.random()*255,2,3)}});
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
  {name:'Vektor S1',short:'VEKTOR S1',kind:'murat',color:'#4d9b87',desc:'Klasik • nostaljik sedan'},
  {name:'Kuzey GT',short:'KUZEY GT',kind:'sahin',color:'#e6e1d4',desc:'Köşeli • yerli klasik'},
  {name:'Anadolu 4x4',short:'ANADOLU 4X4',kind:'toros',color:'#c96b35',desc:'Klasik • geniş aile aracı'},
  {name:'Mira S',short:'MIRA S',kind:'egea',color:'#27628e',desc:'Modern • şehir sedanı'},
  {name:'Apex R',short:'APEX R',kind:'bmw',color:'#333a42',desc:'Sportif • coupe'}
].map(v=>({...v,sprite:detailedCar(v.color,v.kind)}));
Sprites.garageCars=[
  ...Sprites.skinCols.map((color,i)=>({name:['Spor Mavi','Spor Kırmızı','Spor Sarı','Spor Yeşil','Spor Mor'][i],short:['SPOR MAVİ','SPOR KIRM.','SPOR SARI','SPOR YEŞİL','SPOR MOR'][i],desc:'Spor • klasik model',color,sprite:Sprites.skins[i]})),
  ...Sprites.newCars
];
// Polis aracı (oyuncu aracı olarak seçilebilir ve çarpmada peşine düşen takipçi), kaçak araç ve mavi çakar ışığı
Sprites.glowB=glow('rgba(70,120,255,1)');Sprites.glowY=glow('rgba(255,184,60,1)');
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
// Oyuncunun kullanabildiği ambulans: beyaz gövde, kırmızı şerit ve mavi tepe lambası.
Sprites.ambulance=(()=>{const base=detailedCar('#f5f7f8','toros');return mk(56,100,x=>{x.drawImage(base,0,0,56,100);x.save();x.fillStyle='#d92732';x.fillRect(5,35,46,8);x.fillRect(5,72,46,7);x.fillStyle='#fff';x.fillRect(23,31,10,17);x.fillRect(19,35,18,9);x.fillStyle='#d92732';x.fillRect(26,32,4,15);x.fillRect(21,37,14,4);x.fillStyle='#14243a';rr(x,20,5,16,8,2);x.fill();x.fillStyle='#28a9ff';x.fillRect(21,6,6,5);x.fillStyle='#ff3a48';x.fillRect(29,6,6,5);x.fillStyle='#fff';x.font='900 5px system-ui';x.textAlign='center';x.fillText('112',28,61);x.restore()})})();
Sprites.garageCars.push({name:'Polis Aracı',short:'POLİS',desc:'Görev modu • kaçak aracı bazukayla yakala',color:'#2a62ff',sprite:Sprites.police,cop:true});


// ---- Trafik araçları: oyuncu modelleriyle aynı kalitede, farklı gövde ve renklerle ----
{const pc=CFG.pal.cars,fit=(b,w,h)=>mk(w+8,h+8,x=>x.drawImage(b,0,0,w+8,h+8));
Sprites.red=fit(detailedCar(pc.red,'egea'),38,72);
Sprites.dark=fit(detailedCar(pc.dark,'bmw'),38,74);
Sprites.grey=fit(detailedCar(pc.grey,'murat'),40,78);
Sprites.white=fit(detailedCar(pc.white,'toros'),46,96);
Sprites.npcBlue=fit(detailedCar('#2f5f9e','sahin'),40,76);
Sprites.npcSilver=fit(detailedCar('#b9bec3','egea'),40,78);
Sprites.npcGreen=fit(detailedCar('#3f7d58','murat'),38,74);
Sprites.npcSand=fit(detailedCar('#cdbf9c','toros'),44,90);
Sprites.npcWine=fit(detailedCar('#7a2433','bmw'),40,76);
{const w=40,h=78,b=detailedCar(pc.taxi,'egea');
Sprites.taxi=mk(w+8,h+8,x=>{x.drawImage(b,0,0,w+8,h+8);x.save();x.translate(4,4);
x.fillStyle='#14161a';x.fillRect(w*.1,h*.52,w*.8,2);
x.fillStyle='#fff6d2';rr(x,w*.3,h*.43,w*.4,6,2);x.fill();x.fillStyle='#1b1d21';x.fillRect(w*.36,h*.455,w*.28,1.6);x.restore()})}}
// Her araç için ayrı performans karakteri (hız, ivme, direksiyon ve yol tutuşu).
// Top speed oyun içi birim/saniye; ekrandaki km/sa değeri bunun 0.2 katıdır.
const driveTunes=[
  {topSpeed:930,accel:1.08,steer:1.03,grip:1.04,drift:1.02,sound:{wave:'sawtooth',harmonic:'triangle',pitch:.91,idle:34,range:88,shift:7,volume:.92,filter:.82,octave:1.42,sub:.30,throttle:.72,rough:.10,shiftDrop:.20}},
  {topSpeed:970,accel:1.17,steer:.98,grip:.98,drift:1.12,sound:{wave:'square',harmonic:'sawtooth',pitch:1.16,idle:48,range:126,shift:11,volume:.90,filter:1.18,octave:1.88,sub:.18,throttle:.92,rough:.16,shiftDrop:.12}},
  {topSpeed:1010,accel:1.02,steer:.96,grip:1.00,drift:1.08,sound:{wave:'sawtooth',harmonic:'square',pitch:.82,idle:30,range:76,shift:8,volume:1.00,filter:.78,octave:1.52,sub:.42,throttle:.60,rough:.08,shiftDrop:.25}},
  {topSpeed:880,accel:1.00,steer:1.15,grip:1.18,drift:.88,sound:{wave:'triangle',harmonic:'sine',pitch:.95,idle:38,range:92,shift:8,volume:.90,filter:.90,octave:1.30,sub:.28,throttle:.64,rough:.04,shiftDrop:.18}},
  {topSpeed:950,accel:1.12,steer:1.12,grip:1.10,drift:.96,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.25,idle:55,range:154,shift:15,volume:.88,filter:1.38,octave:2.04,sub:.14,throttle:1.00,rough:.06,shiftDrop:.10}},
  {topSpeed:735,accel:.79,steer:.88,grip:.88,drift:1.18,sound:{wave:'triangle',harmonic:'square',pitch:.78,idle:32,range:78,shift:7,volume:1.14,filter:.78,octave:1.30}},
  {topSpeed:805,accel:.90,steer:.94,grip:.94,drift:1.12,sound:{wave:'square',harmonic:'triangle',pitch:.90,idle:38,range:93,shift:9,volume:1.08,filter:.92,octave:1.62}},
  {topSpeed:710,accel:.76,steer:.86,grip:.90,drift:1.20,sound:{wave:'triangle',harmonic:'sawtooth',pitch:.72,idle:29,range:72,shift:6,volume:1.18,filter:.72,octave:1.42}},
  {topSpeed:925,accel:1.02,steer:1.04,grip:1.08,drift:.94,sound:{wave:'sawtooth',harmonic:'sine',pitch:.96,idle:40,range:102,shift:10,volume:.88,filter:.94,octave:1.38}},
  {topSpeed:1090,accel:1.23,steer:1.13,grip:1.13,drift:.90,sound:{wave:'sawtooth',harmonic:'square',pitch:1.26,idle:52,range:148,shift:15,volume:1.00,filter:1.32,octave:2.08}},
  {topSpeed:900,accel:1.05,steer:1.00,grip:1.02,drift:1.00,sound:{wave:'square',harmonic:'sawtooth',pitch:1.02,idle:45,range:112,shift:11,volume:1.02,filter:1.08,octave:1.82}}
];
// Five original road cars each have a distinct engine signature and transmission response.
driveTunes[5].sound={wave:'triangle',harmonic:'sine',pitch:.78,idle:29,range:74,shift:7,volume:1.04,filter:.76,octave:1.32,sub:.48,throttle:.56,rough:.10,shiftDrop:.26};
driveTunes[6].sound={wave:'square',harmonic:'sawtooth',pitch:1.02,idle:43,range:116,shift:11,volume:.94,filter:1.08,octave:1.82,sub:.20,throttle:.88,rough:.15,shiftDrop:.13};
driveTunes[7].sound={wave:'sawtooth',harmonic:'triangle',pitch:.88,idle:33,range:86,shift:8,volume:1.02,filter:.84,octave:1.44,sub:.38,throttle:.66,rough:.07,shiftDrop:.22};
driveTunes[8].sound={wave:'triangle',harmonic:'sawtooth',pitch:1.06,idle:46,range:124,shift:12,volume:.90,filter:1.16,octave:1.76,sub:.22,throttle:.90,rough:.05,shiftDrop:.12};
driveTunes[9].sound={wave:'sawtooth',harmonic:'square',pitch:1.28,idle:56,range:158,shift:15,volume:.88,filter:1.42,octave:2.12,sub:.12,throttle:1.00,rough:.04,shiftDrop:.09};
Sprites.garageCars.forEach((model,i)=>{model.stats=driveTunes[i]||driveTunes[0];model.stats.sound=model.stats.sound||driveTunes[0].sound});

Sprites.coin=mk(24,24,x=>{const gr=x.createRadialGradient(9,9,2,12,12,12);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.6,'#f5c518');gr.addColorStop(1,'#b8860b');
x.fillStyle=gr;x.beginPath();x.arc(12,12,10.5,0,7);x.fill();x.strokeStyle='#8a6208';x.lineWidth=1.5;x.stroke();
x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;x.beginPath();x.arc(12,12,6.5,0,7);x.stroke()});

// ---- v2.9.7: nehir gemileri (yukarıdan görünüm, büyük ve ayrıntılı) ----
// Yeşil ışık (sancak) ve gemi çizimleri. Her gemi tek seferde önbelleğe çizilir; dalga, köpük ve duman oyunda canlı çizilir.
Sprites.glowG=glow('rgba(70,255,130,1)');
{
const SPAD=20,hsh=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
// Gövde çizgisi: kıç düz (transom), orta gövde paralel, baş sivri
function hullPath(x,L,W,o){const hl=L/2,hw=W/2,sw=hw*(o.stern||.72),bl=L*(o.bow||.2);
  x.beginPath();x.moveTo(-hl,-sw*.9);
  x.bezierCurveTo(-hl+L*.03,-sw,-hl+L*.09,-hw,-hl+L*.2,-hw);x.lineTo(hl-bl,-hw);
  x.bezierCurveTo(hl-bl*.38,-hw,hl-bl*.06,-hw*.52,hl,0);x.bezierCurveTo(hl-bl*.06,hw*.52,hl-bl*.38,hw,hl-bl,hw);
  x.lineTo(-hl+L*.2,hw);x.bezierCurveTo(-hl+L*.09,hw,-hl+L*.03,sw,-hl,sw*.9);x.closePath()}
function shipCanvas(L,W,fn){const c=mk(L+SPAD*2,W+SPAD*2,x=>{x.translate(SPAD+L/2,SPAD+W/2);fn(x,L,W)});c.shipL=L;c.shipW=W;c.shipPad=SPAD;return c}
function hull(x,L,W,o){const hw=W/2;
  // su çizgisinin altından görünen gövde boyası + üst güverte
  hullPath(x,L,W,o);const hg=x.createLinearGradient(0,-hw,0,hw);hg.addColorStop(0,shade(o.hull,26));hg.addColorStop(.5,o.hull);hg.addColorStop(1,shade(o.hull,-34));x.fillStyle=hg;x.fill();
  x.strokeStyle='rgba(8,12,16,.85)';x.lineWidth=2.2;x.stroke();
  x.save();x.scale((L-10)/L,(W-11)/W);hullPath(x,L,W,o);const dg=x.createLinearGradient(0,-hw,0,hw);dg.addColorStop(0,shade(o.deck,22));dg.addColorStop(.5,o.deck);dg.addColorStop(1,shade(o.deck,-26));x.fillStyle=dg;x.fill();
  x.strokeStyle='rgba(232,238,240,.55)';x.lineWidth=1;x.stroke();x.restore();
  // güverte kaynak/perçin çizgileri
  x.save();x.scale((L-12)/L,(W-13)/W);hullPath(x,L,W,o);x.clip();x.strokeStyle='rgba(0,0,0,.13)';x.lineWidth=.8;for(let i=-L/2;i<L/2;i+=22){x.beginPath();x.moveTo(i,-hw);x.lineTo(i,hw);x.stroke()}x.restore()}
function cyl(x,cx,cy,r,col){const g2=x.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);g2.addColorStop(0,shade(col,50));g2.addColorStop(1,shade(col,-35));x.fillStyle=g2;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=.8;x.stroke()}
function box(x,a,b,w,h,col,r){x.fillStyle='rgba(0,0,0,.3)';rr(x,a+2,b+3,w,h,r||2);x.fill();x.fillStyle=col;rr(x,a,b,w,h,r||2);x.fill();x.fillStyle='rgba(255,255,255,.22)';rr(x,a+1,b+1,w-2,Math.max(1.5,h*.22),r||2);x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.7;rr(x,a,b,w,h,r||2);x.stroke()}
function bridgeBlock(x,ax,hw,col,fun){
  // kıç üst yapı: katlı güverteler, köprü üstü kanatları, camlar, baca ve radar
  box(x,ax,-hw*.6,92,hw*1.2,'#e9eef0',5);box(x,ax+6,-hw*.5,66,hw,'#f7f9f9',4);
  box(x,ax+70,-hw*.88,20,hw*1.76,'#dfe6e8',3);                       // köprü üstü kanatları
  x.fillStyle='#16242e';rr(x,ax+86,-hw*.84,4,hw*1.68,1.5);x.fill();      // ön cam şeridi
  x.fillStyle='rgba(170,215,235,.55)';x.fillRect(ax+86.6,-hw*.8,1.4,hw*1.6);
  x.fillStyle='#1b2c37';for(let i=-3;i<=3;i++)x.fillRect(ax+10+Math.abs(i)*0,i*hw*.13-1.4,48,2.2);
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(ax+8,-hw*.5,1.5,hw);x.fillRect(ax+36,-hw*.5,1.5,hw);
  cyl(x,ax+30,0,fun.r,'#2b2f33');cyl(x,ax+30,0,fun.r*.72,fun.col);x.fillStyle='#14171a';x.beginPath();x.arc(ax+30,0,fun.r*.38,0,7);x.fill();
  // can botları (turuncu)
  for(const s of[-1,1]){box(x,ax+14,s*hw*.78-4,24,8,'#e8742a',3);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(ax+17,s*hw*.78-1,18,1.6)}
  // direk ve radar
  x.strokeStyle='#cfd6d9';x.lineWidth=1.4;x.beginPath();x.moveTo(ax+80,0);x.lineTo(ax+80,-1);x.stroke();
  cyl(x,ax+78,0,3.2,'#a9b3b8');x.strokeStyle='#e6ecee';x.lineWidth=1.1;x.beginPath();x.moveTo(ax+64,-hw*.36);x.lineTo(ax+92,-hw*.36);x.moveTo(ax+64,hw*.36);x.lineTo(ax+92,hw*.36);x.stroke()}
function bowGear(x,bx,hw){for(const yy of[-hw*.22,hw*.22])cyl(x,bx,yy,5.2,'#3a4147');
  x.fillStyle='#2d3338';rr(x,bx-8,-3,16,6,2);x.fill();x.strokeStyle='#8a9399';x.lineWidth=1.2;x.beginPath();x.moveTo(bx+6,0);x.lineTo(bx+40,0);x.stroke();
  for(const s of[-1,1])for(let i=0;i<3;i++)cyl(x,bx+26+i*16,s*hw*.7,2.1,'#e3b23c')}

// 1) Konteyner gemisi
function cargoShip(){return shipCanvas(540,114,(x,L,W)=>{const hl=L/2,hw=W/2,o={hull:'#8e2a22',deck:'#6e7a80',stern:.7,bow:.2};hull(x,L,W,o);
  const pal=['#c93a2f','#2a6fb8','#e08a1e','#2f9b57','#ece9df','#e1c431','#7d2230','#1f8f95','#8a949a','#d86a9a','#4b4f9e'],cw=29.5,ch=15.4;
  for(let c=0;c<8;c++){const bx=-hl+L*.3+c*(cw+1.6)+(c>=5?7:c>=3?3.5:0);
    for(let r=0;r<5;r++){const by=-hw*.74+r*(ch+1.2),h1=hsh(c*7.1+r*3.7+2),col=pal[(h1*pal.length)|0],hgt=hsh(c*3.3+r*9.1+1);
      x.fillStyle='rgba(0,0,0,'+(.22+hgt*.18)+')';rr(x,bx+2.4,by+3.2,cw,ch,1.4);x.fill();
      const cg=x.createLinearGradient(bx,by,bx,by+ch);cg.addColorStop(0,shade(col,26+hgt*14));cg.addColorStop(1,shade(col,-30));x.fillStyle=cg;rr(x,bx,by,cw,ch,1.4);x.fill();
      x.strokeStyle='rgba(0,0,0,.34)';x.lineWidth=.7;rr(x,bx,by,cw,ch,1.4);x.stroke();
      x.strokeStyle='rgba(0,0,0,.17)';x.lineWidth=.6;x.beginPath();for(let k=3;k<cw-1;k+=3.1){x.moveTo(bx+k,by+1.4);x.lineTo(bx+k,by+ch-1.4)}x.stroke();
      x.fillStyle='rgba(255,255,255,.3)';x.fillRect(bx+1.5,by+1.2,cw-3,1.2);
      if(h1>.82){x.fillStyle='rgba(255,255,255,.8)';x.fillRect(bx+4,by+ch*.42,cw*.42,2.4)}}}
  // yürüme yolu çizgileri ve güverte vinçleri
  x.strokeStyle='rgba(240,200,60,.7)';x.lineWidth=1.3;x.beginPath();x.moveTo(-hl+L*.3-3,-hw*.8);x.lineTo(hl-L*.2-4,-hw*.8);x.moveTo(-hl+L*.3-3,hw*.8);x.lineTo(hl-L*.2-4,hw*.8);x.stroke();
  for(const gx of[-hl+L*.4,-hl+L*.62]){x.fillStyle='#e0a823';rr(x,gx,-hw*.9,6,hw*1.8,2);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=.7;x.stroke()}
  bridgeBlock(x,-hl+16,hw,'#fff',{r:11,col:'#c0392b'});bowGear(x,hl-L*.2+14,hw);
  const mx=hl-L*.2-6;x.strokeStyle='#d9dfe1';x.lineWidth=1.3;x.beginPath();x.moveTo(mx,-hw*.35);x.lineTo(mx,hw*.35);x.stroke();
  x.fillStyle='#fff';x.font='800 9px system-ui,sans-serif';x.textAlign='center';x.fillText('ANADOLU LINE',-hl+L*.52,hw*.97);
  })}
// 2) Tanker
function tanker(){return shipCanvas(510,108,(x,L,W)=>{const hl=L/2,hw=W/2,o={hull:'#1f3c5c',deck:'#9a3b30',stern:.74,bow:.19};hull(x,L,W,o);
  const x0=-hl+L*.3,x1=hl-L*.19;
  // tank kubbeleri
  for(let i=0;i<8;i++){const cx=x0+14+i*((x1-x0-28)/7);for(const s of[-1,1]){cyl(x,cx,s*hw*.42,9.2,'#b4483a');x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=.8;x.beginPath();x.arc(cx,s*hw*.42,5.5,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(cx-1,s*hw*.42-1,2,2)}}
  // merkez boru hattı ve vanalar
  x.fillStyle='#4b5559';rr(x,x0-4,-3.4,x1-x0+8,6.8,3);x.fill();x.fillStyle='rgba(255,255,255,.28)';rr(x,x0-3,-2.6,x1-x0+6,2,1);x.fill();
  for(let i=0;i<8;i++){const cx=x0+14+i*((x1-x0-28)/7);x.fillStyle='#d9a82e';rr(x,cx-3,-hw*.42+8,6,hw*.84-16,2);x.fill();x.fillStyle='#c0392b';x.beginPath();x.arc(cx,0,3.2,0,7);x.fill();x.strokeStyle='#222';x.lineWidth=.7;x.stroke()}
  // yangın sistemi köprüsü
  x.strokeStyle='rgba(235,240,242,.8)';x.lineWidth=1.2;x.beginPath();x.moveTo(x0-2,-hw*.84);x.lineTo(x1,-hw*.84);x.moveTo(x0-2,hw*.84);x.lineTo(x1,hw*.84);x.stroke();
  bridgeBlock(x,-hl+16,hw,'#fff',{r:10,col:'#e0a823'});bowGear(x,hl-L*.19+14,hw);
  x.fillStyle='#fff';x.font='800 9px system-ui,sans-serif';x.textAlign='center';x.fillText('KARADENİZ',-hl+L*.2+18,hw*.97)})}
// 3) Yolcu feribotu
function ferry(){return shipCanvas(480,104,(x,L,W)=>{const hl=L/2,hw=W/2,o={hull:'#f1f4f6',deck:'#d9e2e7',stern:.8,bow:.24};hull(x,L,W,o);
  // mavi şerit ve güverte katları
  x.save();x.scale((L-10)/L,(W-11)/W);hullPath(x,L,W,o);x.clip();x.fillStyle='#1e5da8';x.fillRect(-hl,-hw,L,5);x.fillRect(-hl,hw-5,L,5);x.restore();
  box(x,-hl+22,-hw*.7,L*.62,hw*1.4,'#f6f8f9',9);box(x,-hl+44,-hw*.55,L*.5,hw*1.1,'#e5ecef',7);box(x,-hl+78,-hw*.38,L*.34,hw*.76,'#f6f8f9',6);
  // pencere şeritleri
  x.fillStyle='#22404f';for(const yy of[-hw*.64,hw*.58]){x.fillRect(-hl+30,yy,L*.6,3.4)}
  x.fillStyle='#22404f';for(const yy of[-hw*.5,hw*.45]){x.fillRect(-hl+52,yy,L*.46,3)}
  // havuz, şezlong ve güneşlenme alanı
  x.fillStyle='#38a9d6';rr(x,-hl+120,-hw*.28,52,hw*.56,5);x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-hl+124,-hw*.2,44,2);
  x.fillStyle='#e6a935';for(let i=0;i<7;i++){x.fillRect(-hl+184+i*10,-hw*.3,6,3);x.fillRect(-hl+184+i*10,hw*.3-3,6,3)}
  // can botları
  for(let i=0;i<7;i++)for(const s of[-1,1]){box(x,-hl+44+i*34,s*hw*.86-3.5,22,7,'#ee7b26',3)}
  // iki baca
  for(const fx of[-hl+226,-hl+262]){cyl(x,fx,0,10.5,'#26303a');cyl(x,fx,0,7.4,'#ecb21f');x.fillStyle='#14171a';x.beginPath();x.arc(fx,0,3.2,0,7);x.fill()}
  // köprü üstü ve baş güverte
  box(x,hl-L*.24-34,-hw*.46,34,hw*.92,'#f6f8f9',6);x.fillStyle='#16242e';rr(x,hl-L*.24-5,-hw*.42,3.6,hw*.84,1.5);x.fill();
  cyl(x,hl-L*.24-18,0,3.6,'#aab4b9');bowGear(x,hl-L*.24+16,hw);
  x.fillStyle='#1e5da8';x.font='800 9px system-ui,sans-serif';x.textAlign='center';x.fillText('BOĞAZ HATTI',-hl+L*.44,hw*.97)})}
Sprites.ships=[cargoShip(),tanker(),ferry()];
// Çalışma zamanında gece ışıkları için ışık noktaları (gemi yerel koordinatları, baş = +x)
Sprites.ships.forEach(s=>{const L=s.shipL,W=s.shipW;s.lights=[[L/2-L*.12,-W*.46,'R'],[L/2-L*.12,W*.46,'G'],[-L/2+L*.2,0,'W'],[L/2-L*.2-6,0,'W'],[-L/2+L*.13,-W*.5,'O'],[-L/2+L*.13,W*.5,'O']];s.fun=[-L/2+46,0];s.radar=[-L/2+16+78,0]});
Sprites.ships[2].fun=[-480/2+226,0];Sprites.ships[2].radar=[480/2-480*.24-18,0];
}

// ---- v3.1: Arkadaş desteği araçları: Ferrari Testarossa (kırmızı ve beyaz), yukarıdan görünüm ----
// Alçak burun, yatay panjurlu motor kapağı, yanlarda meşhur dilimli hava girişleri, arkada siyah panjurlu panel
function testarossa(col){const w=44,h=98,dk=shade(col,-90);return mk(w+8,h+8,x=>{x.translate(4,4);
x.fillStyle='rgba(0,0,0,.3)';rr(x,3,5,w,h,12);x.fill();
// lastikler: arka daha geniş
x.fillStyle='#0b0c0e';for(const xx of[-3,w-2]){rr(x,xx,h*.13,5,h*.17,2.2);x.fill();rr(x,xx-.9,h*.66,6.4,h*.2,2.4);x.fill()}
x.fillStyle='#aeb5ba';for(const xx of[-1.5,w-1.5])for(const yy of[.205,.755]){x.fillRect(xx,h*yy,2.2,3)}
const body=()=>{x.beginPath();x.moveTo(w*.2,1);x.quadraticCurveTo(w*.5,-2,w*.8,1);x.bezierCurveTo(w*.93,h*.03,w*.97,h*.12,w*.97,h*.22);x.lineTo(w*.97,h*.38);
x.bezierCurveTo(w*1.0,h*.46,w*1.02,h*.55,w*1.02,h*.64);x.lineTo(w*1.02,h*.9);x.quadraticCurveTo(w*1.02,h,w*.9,h);x.lineTo(w*.1,h);x.quadraticCurveTo(-w*.02,h,-w*.02,h*.9);
x.lineTo(-w*.02,h*.64);x.bezierCurveTo(-w*.02,h*.55,0,h*.46,w*.03,h*.38);x.lineTo(w*.03,h*.22);x.bezierCurveTo(w*.03,h*.12,w*.07,h*.03,w*.2,1);x.closePath()};
const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(col,34));gr.addColorStop(.5,col);gr.addColorStop(1,shade(col,-52));
body();x.fillStyle=gr;x.fill();x.strokeStyle=shade(col,-95);x.lineWidth=.9;x.stroke();
const sh=x.createLinearGradient(0,0,0,h);sh.addColorStop(0,'rgba(255,255,255,.22)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.2)');body();x.fillStyle=sh;x.fill();
// kaput: açılır farlar (kapalı), vantiller, sarı at rozeti
x.fillStyle='rgba(255,255,255,.12)';rr(x,w*.25,h*.055,w*.5,h*.21,6);x.fill();
x.fillStyle=dk;for(const yy of[.105,.145])for(const xx of[.31,.54]){rr(x,w*xx,h*yy,w*.15,2,1);x.fill()}
x.fillStyle='rgba(20,20,24,.85)';rr(x,w*.08,h*.04,w*.2,3.4,1.6);x.fill();rr(x,w*.72,h*.04,w*.2,3.4,1.6);x.fill();rr(x,w*.3,1.2,w*.4,2.6,1.2);x.fill();
x.fillStyle='#ffd34a';x.fillRect(w*.04,h*.075,3,2.6);x.fillRect(w*.96-3,h*.075,3,2.6);
x.fillStyle='#f2c400';x.beginPath();x.arc(w*.5,h*.215,2,0,7);x.fill();x.fillStyle='#1b1b1b';x.fillRect(w*.5-.5,h*.215-1.2,1,2.4);
// ön cam, tavan, yan camlar, arka cam
x.fillStyle='#16222d';x.beginPath();x.moveTo(w*.16,h*.3);x.lineTo(w*.84,h*.3);x.lineTo(w*.76,h*.415);x.lineTo(w*.24,h*.415);x.closePath();x.fill();
x.fillStyle='rgba(255,255,255,.24)';x.beginPath();x.moveTo(w*.2,h*.31);x.lineTo(w*.42,h*.31);x.lineTo(w*.32,h*.4);x.lineTo(w*.22,h*.4);x.closePath();x.fill();
x.fillStyle=shade(col,14);rr(x,w*.2,h*.415,w*.6,h*.14,3);x.fill();
x.fillStyle='#16222d';rr(x,w*.12,h*.42,w*.07,h*.15,2);x.fill();rr(x,w*.81,h*.42,w*.07,h*.15,2);x.fill();
x.beginPath();x.moveTo(w*.22,h*.555);x.lineTo(w*.78,h*.555);x.lineTo(w*.7,h*.64);x.lineTo(w*.3,h*.64);x.closePath();x.fillStyle='#16222d';x.fill();
// motor kapağı panjurları
x.fillStyle='rgba(0,0,0,.34)';rr(x,w*.2,h*.65,w*.6,h*.235,3);x.fill();
x.fillStyle='rgba(8,8,10,.82)';for(let i=0;i<8;i++)x.fillRect(w*.24,h*.66+i*h*.028,w*.52,1.7);
// yan hava girişleri (Testarossa dilimleri)
x.strokeStyle='rgba(8,8,10,.9)';x.lineWidth=1.6;x.lineCap='round';
for(let k=0;k<5;k++){const y0=h*.455+k*h*.04;x.beginPath();x.moveTo(w*.0,y0+4);x.lineTo(w*.15,y0-1);x.stroke();x.beginPath();x.moveTo(w,y0+4);x.lineTo(w*.85,y0-1);x.stroke()}
// aynalar
x.fillStyle=shade(col,-30);rr(x,-4,h*.385,5,5,2);x.fill();rr(x,w-1,h*.385,5,5,2);x.fill();
// arka: siyah panjurlu panel, stop lambaları, egzoz
x.fillStyle='#101113';rr(x,w*.19,h*.915,w*.62,h*.07,2);x.fill();x.fillStyle='rgba(120,128,134,.55)';for(let i=0;i<6;i++)x.fillRect(w*.22,h*.922+i*h*.01,w*.56,.8);
x.fillStyle='#b3171c';rr(x,w*.05,h*.925,w*.13,h*.05,1.6);x.fill();rr(x,w*.82,h*.925,w*.13,h*.05,1.6);x.fill();
x.fillStyle='#ff6d5a';x.fillRect(w*.07,h*.932,w*.09,1.3);x.fillRect(w*.84,h*.932,w*.09,1.3);
x.fillStyle='#8f969b';x.beginPath();x.arc(w*.38,h*.995,1.6,0,7);x.arc(w*.62,h*.995,1.6,0,7);x.fill()})}
Sprites.testaRed=testarossa('#d41f1b');Sprites.testaWhite=testarossa('#f1f1ec');
