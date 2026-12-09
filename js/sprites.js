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


// ---- v3.4: Referans görsellerinden esinlenen beş özel klasik otomobil ----
// Hepsi oyunun yukarıdan görünümüne göre yeniden çizilir; harici görsel/servis gerekmez.
function heritageCar(kind){
  const spec={
    delorean:{w:48,h:94,color:'#b9c0c5'},
    bentley:{w:50,h:98,color:'#b7b2a4'},
    miura:{w:48,h:90,color:'#e8b91d'},
    american:{w:54,h:100,color:'#a91f25'},
    e36:{w:48,h:90,color:'#aeb8c1'}
  }[kind];
  const {w,h,color}=spec;
  return mk(w+14,h+14,x=>{
    x.translate(7,7);
    // Yumuşak zemin gölgesi ve dört ayrı lastik/jant grubu.
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(w*.52,h*.53,w*.53,h*.49,0,0,Math.PI*2);x.fill();
    x.fillStyle='#090c10';
    const wheelYs=kind==='american'?[.20,.72]:kind==='bentley'?[.19,.73]:[.20,.70];
    for(const yy of wheelYs)for(const xx of[-3,w-2]){
      const wh=kind==='american'?h*.16:h*.145;
      rr(x,xx,h*yy,6,wh,2.4);x.fill();
      x.fillStyle='#596168';rr(x,xx+1.2,h*yy+wh*.20,3.5,wh*.58,1.5);x.fill();
      x.fillStyle='#b8c0c5';x.beginPath();x.arc(xx+3,h*yy+wh*.49,1.35,0,Math.PI*2);x.fill();
      x.fillStyle='#090c10';
    }
    // Her modelin kendine özgü gövde oranı ve omuz hattı.
    const body=x.createLinearGradient(0,0,w,0);
    body.addColorStop(0,shade(color,34));body.addColorStop(.23,shade(color,18));body.addColorStop(.52,color);body.addColorStop(.82,shade(color,-12));body.addColorStop(1,shade(color,-46));
    x.beginPath();
    if(kind==='delorean'){
      x.moveTo(w*.30,0);x.lineTo(w*.70,0);x.lineTo(w*.91,h*.12);x.lineTo(w*.98,h*.76);x.lineTo(w*.85,h*.96);x.lineTo(w*.15,h*.96);x.lineTo(w*.02,h*.76);x.lineTo(w*.09,h*.12);x.closePath();
    }else if(kind==='bentley'){
      x.moveTo(w*.30,0);x.quadraticCurveTo(w*.50,-1,w*.70,0);x.quadraticCurveTo(w*.91,h*.015,w*.93,h*.15);x.lineTo(w*.95,h*.82);x.quadraticCurveTo(w*.93,h*.98,w*.73,h);x.lineTo(w*.27,h);x.quadraticCurveTo(w*.07,h*.98,w*.05,h*.82);x.lineTo(w*.07,h*.15);x.quadraticCurveTo(w*.09,h*.015,w*.30,0);x.closePath();
    }else if(kind==='miura'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.50,-2,w*.69,0);x.bezierCurveTo(w*.94,h*.035,w*.96,h*.18,w*.92,h*.31);x.lineTo(w*.99,h*.72);x.quadraticCurveTo(w*.98,h*.95,w*.76,h);x.lineTo(w*.24,h);x.quadraticCurveTo(w*.02,h*.95,w*.01,h*.72);x.lineTo(w*.08,h*.31);x.bezierCurveTo(w*.04,h*.18,w*.06,h*.035,w*.31,0);x.closePath();
    }else if(kind==='american'){
      x.moveTo(w*.27,0);x.lineTo(w*.73,0);x.quadraticCurveTo(w*.94,h*.02,w*.94,h*.19);x.lineTo(w*.91,h*.72);x.lineTo(w,h*.87);x.lineTo(w*.86,h*.98);x.lineTo(w*.14,h*.98);x.lineTo(0,h*.87);x.lineTo(w*.09,h*.72);x.lineTo(w*.06,h*.19);x.quadraticCurveTo(w*.06,h*.02,w*.27,0);x.closePath();
    }else{
      x.moveTo(w*.29,0);x.quadraticCurveTo(w*.50,-1,w*.71,0);x.quadraticCurveTo(w*.91,h*.025,w*.92,h*.17);x.lineTo(w*.97,h*.79);x.quadraticCurveTo(w*.97,h*.97,w*.76,h);x.lineTo(w*.24,h);x.quadraticCurveTo(w*.03,h*.97,w*.03,h*.79);x.lineTo(w*.08,h*.17);x.quadraticCurveTo(w*.09,h*.025,w*.29,0);x.closePath();
    }
    x.fillStyle=body;x.fill();x.strokeStyle=shade(color,-76);x.lineWidth=1.2;x.stroke();
    // Kaporta boyunca metalik ışık ve gölge şeritleri.
    x.strokeStyle='rgba(255,255,255,.36)';x.lineWidth=1;x.beginPath();
    x.moveTo(w*.13,h*.17);x.lineTo(w*.10,h*.72);x.moveTo(w*.87,h*.17);x.lineTo(w*.90,h*.72);x.stroke();
    x.strokeStyle='rgba(12,18,22,.28)';x.lineWidth=.85;x.beginPath();x.moveTo(w*.16,h*.28);x.lineTo(w*.84,h*.28);x.moveTo(w*.14,h*.79);x.lineTo(w*.86,h*.79);x.stroke();
    // Model bazında ön yüz, aydınlatma ve karakteristik detaylar.
    if(kind==='delorean'){
      // Paslanmaz çelik paneller, açılır tavan/kapı çizgileri ve zaman makinesi donanımı.
      x.fillStyle='rgba(255,255,255,.23)';x.fillRect(w*.14,h*.045,w*.72,h*.14);
      x.fillStyle='#171d22';rr(x,w*.23,h*.12,w*.54,h*.12,3);x.fill();
      x.fillStyle='rgba(157,202,220,.50)';x.beginPath();x.moveTo(w*.25,h*.135);x.lineTo(w*.75,h*.135);x.lineTo(w*.70,h*.235);x.lineTo(w*.30,h*.235);x.closePath();x.fill();
      x.fillStyle='#25313a';rr(x,w*.22,h*.30,w*.56,h*.38,3);x.fill();
      const dg=x.createLinearGradient(0,h*.30,0,h*.68);dg.addColorStop(0,'rgba(130,177,193,.58)');dg.addColorStop(.5,'rgba(23,38,48,.84)');dg.addColorStop(1,'rgba(7,13,18,.95)');x.fillStyle=dg;rr(x,w*.25,h*.31,w*.50,h*.35,2);x.fill();
      x.strokeStyle='rgba(235,242,244,.75)';x.lineWidth=1.1;x.beginPath();x.moveTo(w*.08,h*.32);x.lineTo(w*.24,h*.39);x.lineTo(w*.76,h*.39);x.lineTo(w*.92,h*.32);x.moveTo(w*.08,h*.60);x.lineTo(w*.24,h*.56);x.lineTo(w*.76,h*.56);x.lineTo(w*.92,h*.60);x.stroke();
      // Kapı kanadı menteşe izleri ve yan hava kanalları.
      x.strokeStyle='rgba(35,43,49,.72)';x.lineWidth=1;x.beginPath();x.moveTo(w*.10,h*.39);x.lineTo(w*.25,h*.69);x.moveTo(w*.90,h*.39);x.lineTo(w*.75,h*.69);x.stroke();
      x.fillStyle='#343d43';for(let i=0;i<5;i++){x.fillRect(w*.07+i*2.2,h*.48,1.3,h*.12);x.fillRect(w*.83+i*1.7,h*.48,1.3,h*.12)}
      // Arka soğutma ızgarası ve küçük kırmızı/mavi zaman makinesi modülleri.
      x.fillStyle='#20272c';rr(x,w*.16,h*.76,w*.68,h*.13,2);x.fill();
      x.strokeStyle='#8a969d';x.lineWidth=.8;for(let yy=h*.775;yy<h*.88;yy+=3){x.beginPath();x.moveTo(w*.19,yy);x.lineTo(w*.81,yy);x.stroke()}
      for(let i=0;i<3;i++){x.fillStyle=i===1?'#b52d30':'#477e9d';rr(x,w*.25+i*w*.19,h*.80,5,5,1.5);x.fill();x.fillStyle='rgba(255,255,255,.65)';x.fillRect(w*.27+i*w*.19,h*.81,2,1)}
      x.fillStyle='#dce1e2';x.fillRect(w*.12,h*.025,w*.76,2);x.fillRect(w*.12,h*.94,w*.76,2);
      x.fillStyle='#f4f4e7';x.fillRect(w*.16,2,w*.12,2.2);x.fillRect(w*.72,2,w*.12,2.2);
    }else if(kind==='bentley'){
      // Klasik uzun kaput, dikey krom panjur ve çift yuvarlak farlar.
      x.fillStyle='rgba(255,255,255,.25)';rr(x,w*.17,h*.04,w*.66,h*.23,7);x.fill();
      x.fillStyle='#20272c';rr(x,w*.43,h*.025,w*.14,h*.13,2);x.fill();
      x.strokeStyle='#cbd0cf';x.lineWidth=1.2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(w*(.445+i*.027),h*.04);x.lineTo(w*(.445+i*.027),h*.135);x.stroke()}
      for(const xx of[.18,.30,.70,.82]){x.fillStyle='#14191d';x.beginPath();x.arc(w*xx,h*.105,3.1,0,Math.PI*2);x.fill();x.fillStyle='#f0e6c8';x.beginPath();x.arc(w*xx,h*.105,2.1,0,Math.PI*2);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(w*xx-.5,h*.095,.7,0,Math.PI*2);x.fill()}
      x.fillStyle='#cdd1cd';rr(x,w*.12,h*.18,w*.76,3,1);x.fill();
      x.fillStyle='#172631';rr(x,w*.21,h*.32,w*.58,h*.32,4);x.fill();
      const glass=x.createLinearGradient(0,h*.32,0,h*.64);glass.addColorStop(0,'rgba(162,198,210,.75)');glass.addColorStop(.45,'rgba(42,67,78,.85)');glass.addColorStop(1,'rgba(12,25,33,.96)');x.fillStyle=glass;rr(x,w*.24,h*.34,w*.52,h*.28,3);x.fill();
      x.strokeStyle='rgba(226,232,231,.8)';x.lineWidth=1.1;x.beginPath();x.moveTo(w*.50,h*.34);x.lineTo(w*.50,h*.62);x.moveTo(w*.20,h*.51);x.lineTo(w*.80,h*.51);x.stroke();
      x.fillStyle='rgba(255,255,255,.16)';rr(x,w*.18,h*.69,w*.64,h*.15,4);x.fill();
      x.fillStyle='#c5c9c6';rr(x,w*.12,h*.94,w*.76,2.5,1);x.fill();
      x.fillStyle='#a21f20';rr(x,w*.13,h*.89,w*.16,4,1);x.fill();rr(x,w*.71,h*.89,w*.16,4,1);x.fill();
    }else if(kind==='miura'){
      // Alçak kama burun, oval far yuvaları ve arkadaki motor kapağı panjurları.
      x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(w*.28,h*.035);x.quadraticCurveTo(w*.5,h*.005,w*.72,h*.035);x.lineTo(w*.83,h*.23);x.lineTo(w*.17,h*.23);x.closePath();x.fill();
      for(const xx of[.20,.80]){x.fillStyle='#202329';x.beginPath();x.ellipse(w*xx,h*.13,4.5,2.6,0,0,Math.PI*2);x.fill();x.fillStyle='#f7efd2';x.beginPath();x.ellipse(w*xx,h*.13,3.2,1.7,0,0,Math.PI*2);x.fill()}
      x.fillStyle='#151d24';x.beginPath();x.moveTo(w*.26,h*.29);x.lineTo(w*.74,h*.29);x.lineTo(w*.69,h*.64);x.lineTo(w*.31,h*.64);x.closePath();x.fill();
      const glass=x.createLinearGradient(0,h*.29,0,h*.64);glass.addColorStop(0,'rgba(178,218,230,.72)');glass.addColorStop(.5,'rgba(38,68,80,.88)');glass.addColorStop(1,'rgba(8,20,29,.97)');x.fillStyle=glass;x.beginPath();x.moveTo(w*.29,h*.30);x.lineTo(w*.71,h*.30);x.lineTo(w*.66,h*.62);x.lineTo(w*.34,h*.62);x.closePath();x.fill();
      x.strokeStyle='rgba(255,255,255,.48)';x.lineWidth=1;x.beginPath();x.moveTo(w*.5,h*.31);x.lineTo(w*.5,h*.62);x.moveTo(w*.13,h*.36);x.lineTo(w*.26,h*.39);x.moveTo(w*.87,h*.36);x.lineTo(w*.74,h*.39);x.stroke();
      x.fillStyle='rgba(22,28,31,.85)';rr(x,w*.22,h*.70,w*.56,h*.16,3);x.fill();
      x.strokeStyle='rgba(210,218,217,.68)';x.lineWidth=.85;for(let i=0;i<6;i++){const xx=w*(.28+i*.088);x.beginPath();x.moveTo(xx,h*.72);x.lineTo(xx,h*.84);x.stroke()}
      x.fillStyle='#1b2227';rr(x,w*.18,h*.91,w*.64,3,1);x.fill();
      x.fillStyle='#f7edc7';rr(x,w*.12,h*.035,w*.15,2.2,1);x.fill();rr(x,w*.73,h*.035,w*.15,2.2,1);x.fill();
    }else if(kind==='american'){
      // Geniş krom burun, dört yuvarlak far, kuyruk yüzgeçleri ve büyük stoplar.
      x.fillStyle='rgba(255,255,255,.20)';rr(x,w*.12,h*.045,w*.76,h*.20,5);x.fill();
      x.fillStyle='#c9cdd0';rr(x,w*.09,h*.025,w*.82,4,1.5);x.fill();
      x.fillStyle='#20252a';rr(x,w*.31,h*.035,w*.38,3,1);x.fill();
      x.strokeStyle='#d8dcda';x.lineWidth=1.1;for(let i=0;i<7;i++){x.beginPath();x.moveTo(w*(.33+i*.056),h*.04);x.lineTo(w*(.33+i*.056),h*.105);x.stroke()}
      for(const xx of[.17,.29,.71,.83]){x.fillStyle='#13171b';x.beginPath();x.arc(w*xx,h*.13,3.2,0,Math.PI*2);x.fill();x.fillStyle='#f8ebca';x.beginPath();x.arc(w*xx,h*.13,2.1,0,Math.PI*2);x.fill()}
      x.fillStyle='#17232c';rr(x,w*.20,h*.31,w*.60,h*.35,4);x.fill();
      const glass=x.createLinearGradient(0,h*.31,0,h*.66);glass.addColorStop(0,'rgba(170,207,218,.64)');glass.addColorStop(.5,'rgba(38,64,76,.86)');glass.addColorStop(1,'rgba(9,19,27,.96)');x.fillStyle=glass;rr(x,w*.23,h*.33,w*.54,h*.31,3);x.fill();
      x.strokeStyle='rgba(236,229,215,.75)';x.lineWidth=1;x.beginPath();x.moveTo(w*.5,h*.33);x.lineTo(w*.5,h*.64);x.moveTo(w*.16,h*.49);x.lineTo(w*.84,h*.49);x.stroke();
      x.fillStyle='rgba(255,255,255,.18)';rr(x,w*.14,h*.69,w*.72,h*.12,3);x.fill();
      // Arka kanatlar dışarı taşan, simetrik ve metalik gövde parçalarıdır.
      x.fillStyle='#9d1b22';x.beginPath();x.moveTo(w*.12,h*.76);x.lineTo(0,h*.88);x.lineTo(w*.10,h*.96);x.lineTo(w*.25,h*.86);x.closePath();x.fill();
      x.beginPath();x.moveTo(w*.88,h*.76);x.lineTo(w,h*.88);x.lineTo(w*.90,h*.96);x.lineTo(w*.75,h*.86);x.closePath();x.fill();
      x.fillStyle='#dfd9c9';rr(x,w*.08,h*.94,w*.84,3,1);x.fill();
      x.fillStyle='#ff5a45';rr(x,w*.12,h*.87,w*.16,5,1.5);x.fill();rr(x,w*.72,h*.87,w*.16,5,1.5);x.fill();
    }else{
      // Kuzgun M36: dört kapılı sedan, ikiz böbrek ızgara ve çift yuvarlak far.
      x.fillStyle='rgba(255,255,255,.23)';rr(x,w*.15,h*.045,w*.70,h*.18,5);x.fill();
      x.fillStyle='#dce2e5';rr(x,w*.40,h*.025,w*.20,3,1);x.fill();
      x.fillStyle='#252b30';rr(x,w*.405,h*.04,w*.075,h*.09,2);x.fill();rr(x,w*.52,h*.04,w*.075,h*.09,2);x.fill();
      for(const xx of[.19,.31,.69,.81]){x.fillStyle='#14191e';x.beginPath();x.arc(w*xx,h*.13,3.2,0,Math.PI*2);x.fill();x.fillStyle='#f2f2df';x.beginPath();x.arc(w*xx,h*.13,2.0,0,Math.PI*2);x.fill()}
      x.fillStyle='#172630';rr(x,w*.21,h*.31,w*.58,h*.34,4);x.fill();
      const glass=x.createLinearGradient(0,h*.31,0,h*.65);glass.addColorStop(0,'rgba(173,211,224,.73)');glass.addColorStop(.45,'rgba(45,73,87,.86)');glass.addColorStop(1,'rgba(8,20,29,.96)');x.fillStyle=glass;rr(x,w*.24,h*.33,w*.52,h*.30,3);x.fill();
      x.strokeStyle='rgba(237,243,245,.78)';x.lineWidth=1;x.beginPath();x.moveTo(w*.5,h*.33);x.lineTo(w*.5,h*.63);x.moveTo(w*.21,h*.49);x.lineTo(w*.79,h*.49);x.stroke();
      // Kapı ayrımları, M tamponu, yan marşpiyel ve bagaj çizgisi.
      x.strokeStyle='rgba(30,39,44,.48)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.10,h*.39);x.lineTo(w*.90,h*.39);x.moveTo(w*.10,h*.62);x.lineTo(w*.90,h*.62);x.stroke();
      x.fillStyle='#252d33';rr(x,w*.15,h*.79,w*.70,4,1.5);x.fill();
      x.fillStyle='#d5dce0';rr(x,w*.14,h*.94,w*.72,2.5,1);x.fill();
      x.fillStyle='#c72b32';rr(x,w*.12,h*.87,w*.18,4,1);x.fill();rr(x,w*.70,h*.87,w*.18,4,1);x.fill();
    }
    // Tüm modellerde krom tampon vurgusu ve kaporta yansıması.
    x.fillStyle='rgba(236,241,242,.78)';rr(x,w*.12,h*.015,w*.76,1.4,.7);x.fill();
    x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(w*.30,h*.18);x.lineTo(w*.43,h*.23);x.lineTo(w*.37,h*.28);x.lineTo(w*.24,h*.23);x.closePath();x.fill();
  });
}

const heritageCars=[
  {name:'Delta Kanat K12',short:'DELTA K12',desc:'Fırçalı çelik görünüm • martı kanat kapılar',kind:'delorean',color:'#b9c0c5',sprite:heritageCar('delorean')},
  {name:'Asil Majestik',short:'ASİL MAJ.',desc:'Klasik lüks sedan • çift yuvarlak far',kind:'bentley',color:'#b7b2a4',sprite:heritageCar('bentley')},
  {name:'Boğa Q400',short:'BOĞA Q400',desc:'Gürleyen V12 • alçak orta motorlu coupe',kind:'miura',color:'#e8b91d',sprite:heritageCar('miura')},
  {name:'Bulvar Kralı V8',short:'BULVAR V8',desc:'60’lar tarzı klasik • krom ve kuyruk kanatları',kind:'american',color:'#a91f25',sprite:heritageCar('american')},
  {name:'Kuzgun M36',short:'KUZGUN M36',desc:'90’lar performans sedanı • sıralı altı',kind:'e36',color:'#aeb8c1',sprite:heritageCar('e36')}
];
Sprites.garageCars.push({name:'Polis Aracı',short:'POLİS',desc:'Görev modu • kaçak aracı bazukayla yakala',color:'#2a62ff',sprite:Sprites.police,cop:true});
heritageCars.forEach((v,i)=>Sprites.garageCars.push({...v}));

// ---- v3.5: dört yeni ikon otomobil; oyunun üstten görünümüne özel çizimler ----
// Görseller harici dosya olarak yüklenmez. Her model ayrı kaporta, cam, tampon,
// jant, far ve gövde çizgileriyle iki kat çözünürlüklü Canvas sprite olarak üretilir.
function featuredCar(kind){
  const spec={
    mustang:{w:54,h:104,color:'#e6c84a'},
    camaro:{w:54,h:100,color:'#e66d32'},
    togg:{w:56,h:106,color:'#c5263c'},
    panamera:{w:52,h:104,color:'#b87535'}
  }[kind];
  const {w,h,color}=spec;
  return mk(w+16,h+16,x=>{
    x.translate(8,8);
    // Taban gölgesi ve jantları belirgin dört lastik.
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(w*.5,h*.53,w*.55,h*.49,0,0,Math.PI*2);x.fill();
    for(const yy of[.20,.70])for(const xx of[-3,w-3]){
      x.fillStyle='#080b0e';rr(x,xx,h*yy,7,h*.145,2.5);x.fill();
      x.fillStyle='#414a50';rr(x,xx+1,h*yy+2,5,h*.115,2);x.fill();
      x.fillStyle='#aeb8bf';x.beginPath();x.ellipse(xx+3.5,h*(yy+.073),1.9,4.2,0,0,Math.PI*2);x.fill();
      x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=.65;x.beginPath();x.moveTo(xx+3.5,h*(yy+.025));x.lineTo(xx+3.5,h*(yy+.12));x.stroke();
      x.fillStyle='#080b0e';
    }
    // Geniş ve model bazlı kaslı gövde silueti.
    const body=x.createLinearGradient(0,0,w,0);
    body.addColorStop(0,shade(color,34));body.addColorStop(.18,shade(color,18));body.addColorStop(.48,color);body.addColorStop(.78,shade(color,-10));body.addColorStop(1,shade(color,-43));
    x.beginPath();
    if(kind==='mustang'){
      x.moveTo(w*.29,0);x.lineTo(w*.71,0);x.quadraticCurveTo(w*.91,h*.02,w*.94,h*.15);
      x.lineTo(w*.98,h*.72);x.quadraticCurveTo(w*.99,h*.89,w*.83,h*.98);
      x.lineTo(w*.17,h*.98);x.quadraticCurveTo(w*.01,h*.89,w*.02,h*.72);
      x.lineTo(w*.06,h*.15);x.quadraticCurveTo(w*.09,h*.02,w*.29,0);x.closePath();
    }else if(kind==='camaro'){
      x.moveTo(w*.28,0);x.quadraticCurveTo(w*.5,-2,w*.72,0);x.quadraticCurveTo(w*.94,h*.025,w*.94,h*.17);
      x.lineTo(w*.91,h*.82);x.quadraticCurveTo(w*.89,h*.98,w*.72,h);
      x.lineTo(w*.28,h);x.quadraticCurveTo(w*.11,h*.98,w*.09,h*.82);
      x.lineTo(w*.06,h*.17);x.quadraticCurveTo(w*.06,h*.025,w*.28,0);x.closePath();
    }else if(kind==='togg'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.5,-1,w*.69,0);x.quadraticCurveTo(w*.91,h*.02,w*.94,h*.16);
      x.lineTo(w*.97,h*.83);x.quadraticCurveTo(w*.96,h*.98,w*.77,h);
      x.lineTo(w*.23,h);x.quadraticCurveTo(w*.04,h*.98,w*.03,h*.83);
      x.lineTo(w*.06,h*.16);x.quadraticCurveTo(w*.09,h*.02,w*.31,0);x.closePath();
    }else{
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.5,-1,w*.69,0);x.bezierCurveTo(w*.91,h*.02,w*.96,h*.12,w*.94,h*.27);
      x.lineTo(w*.91,h*.82);x.quadraticCurveTo(w*.89,h*.98,w*.72,h);
      x.lineTo(w*.28,h);x.quadraticCurveTo(w*.11,h*.98,w*.09,h*.82);
      x.lineTo(w*.06,h*.27);x.bezierCurveTo(w*.04,h*.12,w*.09,h*.02,w*.31,0);x.closePath();
    }
    x.fillStyle=body;x.fill();x.strokeStyle=shade(color,-76);x.lineWidth=1.2;x.stroke();
    // Çamurluk üstleri, omuz çizgisi ve kapı ayrımları.
    x.strokeStyle='rgba(255,255,255,.36)';x.lineWidth=1.1;x.beginPath();
    x.moveTo(w*.13,h*.16);x.lineTo(w*.10,h*.71);x.moveTo(w*.87,h*.16);x.lineTo(w*.90,h*.71);x.stroke();
    x.strokeStyle='rgba(18,24,28,.30)';x.lineWidth=.8;x.beginPath();
    x.moveTo(w*.13,h*.43);x.lineTo(w*.87,h*.43);x.moveTo(w*.13,h*.67);x.lineTo(w*.87,h*.67);x.stroke();
    // Cam ve tavan mimarisi.
    const glass=x.createLinearGradient(0,h*.25,0,h*.78);
    glass.addColorStop(0,'rgba(180,218,232,.84)');glass.addColorStop(.35,'rgba(65,103,121,.90)');glass.addColorStop(1,'rgba(8,20,29,.98)');
    if(kind==='mustang'){
      x.fillStyle='#151d24';x.beginPath();x.moveTo(w*.22,h*.27);x.lineTo(w*.78,h*.27);x.lineTo(w*.72,h*.67);x.lineTo(w*.28,h*.67);x.closePath();x.fill();
      x.fillStyle=glass;x.beginPath();x.moveTo(w*.255,h*.30);x.lineTo(w*.745,h*.30);x.lineTo(w*.69,h*.65);x.lineTo(w*.31,h*.65);x.closePath();x.fill();
      x.strokeStyle='rgba(255,255,255,.48)';x.lineWidth=.9;x.beginPath();x.moveTo(w*.5,h*.30);x.lineTo(w*.5,h*.65);x.stroke();
      // Uzun kaput ve çift siyah yarış şeridi.
      x.fillStyle='rgba(18,21,24,.92)';x.fillRect(w*.405,h*.035,w*.075,h*.205);x.fillRect(w*.52,h*.035,w*.075,h*.205);
      x.fillStyle='rgba(255,255,255,.12)';x.fillRect(w*.49,h*.045,w*.018,h*.19);
      x.fillStyle='#161a1e';rr(x,w*.25,h*.075,w*.50,h*.035,2);x.fill();
      for(const xx of[.17,.29,.71,.83]){x.fillStyle='#15191d';x.beginPath();x.arc(w*xx,h*.09,2.8,0,Math.PI*2);x.fill();x.fillStyle='#fff1c9';x.beginPath();x.arc(w*xx,h*.09,1.9,0,Math.PI*2);x.fill()}
      x.fillStyle='#c9c9c2';rr(x,w*.12,h*.13,w*.76,2.3,1);x.fill();
      x.fillStyle='rgba(0,0,0,.82)';rr(x,w*.32,h*.17,w*.36,3,1);x.fill();
      x.fillStyle='#20262b';rr(x,w*.27,h*.75,w*.46,h*.11,2);x.fill();
      x.strokeStyle='rgba(210,215,216,.7)';x.lineWidth=.8;for(let i=0;i<5;i++){x.beginPath();x.moveTo(w*(.32+i*.075),h*.76);x.lineTo(w*(.32+i*.075),h*.85);x.stroke()}
      x.fillStyle='#bd2429';rr(x,w*.12,h*.88,w*.20,h*.045,1);x.fill();rr(x,w*.68,h*.88,w*.20,h*.045,1);x.fill();
    }else if(kind==='camaro'){
      // Kor ZX-28: kare burun, dört far ve iki geniş açık renk şerit.
      x.fillStyle='#20252a';rr(x,w*.20,h*.055,w*.60,h*.12,2);x.fill();
      x.fillStyle='#ced1ce';rr(x,w*.10,h*.035,w*.80,2.5,1);x.fill();
      for(const xx of[.20,.34,.66,.80]){x.fillStyle='#11171c';x.beginPath();x.arc(w*xx,h*.12,2.6,0,Math.PI*2);x.fill();x.fillStyle='#f4e9c9';x.beginPath();x.arc(w*xx,h*.12,1.8,0,Math.PI*2);x.fill()}
      x.fillStyle='rgba(255,255,255,.82)';x.fillRect(w*.405,h*.025,w*.075,h*.20);x.fillRect(w*.52,h*.025,w*.075,h*.20);
      x.fillStyle='#171d24';x.beginPath();x.moveTo(w*.25,h*.29);x.lineTo(w*.75,h*.29);x.lineTo(w*.70,h*.68);x.lineTo(w*.30,h*.68);x.closePath();x.fill();
      x.fillStyle=glass;x.beginPath();x.moveTo(w*.285,h*.31);x.lineTo(w*.715,h*.31);x.lineTo(w*.67,h*.65);x.lineTo(w*.33,h*.65);x.closePath();x.fill();
      x.strokeStyle='rgba(255,255,255,.46)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.5,h*.31);x.lineTo(w*.5,h*.65);x.stroke();
      x.fillStyle='#20272b';rr(x,w*.18,h*.76,w*.64,h*.10,2);x.fill();
      x.fillStyle='#bfc5c8';rr(x,w*.12,h*.90,w*.76,2.4,1);x.fill();
      x.fillStyle='#e8e4da';rr(x,w*.13,h*.86,w*.17,4,1);x.fill();rr(x,w*.70,h*.86,w*.17,4,1);x.fill();
    }else if(kind==='togg'){
      // T10X: SUV tavanı, geniş panoramik cam, dikey ön ızgara ve keskin LED ışıklar.
      x.fillStyle='rgba(255,255,255,.20)';rr(x,w*.17,h*.22,w*.66,h*.55,8);x.fill();
      x.fillStyle='#111a21';rr(x,w*.17,h*.27,w*.66,h*.43,6);x.fill();
      x.fillStyle=glass;rr(x,w*.205,h*.30,w*.59,h*.37,5);x.fill();
      x.strokeStyle='rgba(245,250,252,.55)';x.lineWidth=1;x.beginPath();x.moveTo(w*.5,h*.30);x.lineTo(w*.5,h*.67);x.stroke();
      x.fillStyle='rgba(255,255,255,.20)';rr(x,w*.25,h*.34,w*.20,h*.09,3);x.fill();
      // İnce ön ışıklar ve krom dikey ızgara.
      x.fillStyle='#151c22';rr(x,w*.25,h*.035,w*.50,h*.12,3);x.fill();
      x.fillStyle='#dce5e8';rr(x,w*.14,h*.075,w*.19,2.5,1);x.fill();rr(x,w*.67,h*.075,w*.19,2.5,1);x.fill();
      x.fillStyle='#242c32';rr(x,w*.365,h*.045,w*.27,h*.105,3);x.fill();
      x.strokeStyle='#b9c2c5';x.lineWidth=.75;for(let i=0;i<7;i++){const xx=w*(.39+i*.036);x.beginPath();x.moveTo(xx,h*.055);x.lineTo(xx,h*.14);x.stroke()}
      x.fillStyle='#d8e2e6';x.beginPath();x.moveTo(w*.5,h*.08);x.lineTo(w*.54,h*.115);x.lineTo(w*.5,h*.15);x.lineTo(w*.46,h*.115);x.closePath();x.fill();
      x.fillStyle='#20282e';rr(x,w*.16,h*.15,w*.68,3,1.5);x.fill();
      x.fillStyle='#171d22';rr(x,w*.20,h*.81,w*.60,h*.075,3);x.fill();
      x.fillStyle='#d9e0e2';rr(x,w*.12,h*.91,w*.76,2.2,1);x.fill();
      x.fillStyle='#ff384d';rr(x,w*.13,h*.84,w*.17,3.5,1);x.fill();rr(x,w*.70,h*.84,w*.17,3.5,1);x.fill();
      x.fillStyle='#151a1f';rr(x,w*.35,h*.92,w*.30,3,1.5);x.fill();
    }else{
      // Panora Gran: alçalan fastback tavan, uzun kaput ve dört noktalı LED imzası.
      x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(w*.22,h*.20);x.quadraticCurveTo(w*.5,h*.13,w*.78,h*.20);x.lineTo(w*.73,h*.73);x.quadraticCurveTo(w*.5,h*.79,w*.27,h*.73);x.closePath();x.fill();
      x.fillStyle='#111a21';x.beginPath();x.moveTo(w*.20,h*.25);x.quadraticCurveTo(w*.5,h*.18,w*.80,h*.25);x.lineTo(w*.72,h*.69);x.quadraticCurveTo(w*.5,h*.75,w*.28,h*.69);x.closePath();x.fill();
      x.fillStyle=glass;x.beginPath();x.moveTo(w*.24,h*.27);x.quadraticCurveTo(w*.5,h*.21,w*.76,h*.27);x.lineTo(w*.69,h*.66);x.quadraticCurveTo(w*.5,h*.71,w*.31,h*.66);x.closePath();x.fill();
      x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=.9;x.beginPath();x.moveTo(w*.5,h*.24);x.lineTo(w*.5,h*.70);x.stroke();
      x.fillStyle='rgba(255,255,255,.22)';rr(x,w*.22,h*.045,w*.56,h*.17,7);x.fill();
      x.fillStyle='#161d23';rr(x,w*.23,h*.05,w*.54,h*.115,6);x.fill();
      for(const xx of[.18,.30,.70,.82]){x.fillStyle='#edf0e9';rr(x,w*(xx-.035),h*.105,w*.07,2.4,1.2);x.fillStyle='#9bb9c7';x.fillRect(w*(xx-.02),h*.11,w*.04,1)}
      x.fillStyle='#252b30';rr(x,w*.18,h*.175,w*.64,3,1.5);x.fill();
      x.fillStyle='#171e24';rr(x,w*.17,h*.81,w*.66,h*.075,3);x.fill();
      x.fillStyle='#c5ccd0';rr(x,w*.12,h*.91,w*.76,2,1);x.fill();
      x.fillStyle='#e4313d';rr(x,w*.12,h*.86,w*.76,3.5,1.5);x.fill();
      x.fillStyle='#11161b';rr(x,w*.25,h*.93,w*.50,3,1.5);x.fill();
    }
    // Yan aynalar, kapı kolları, ince krom çizgiler ve tampon uçları.
    x.fillStyle=shade(color,-28);rr(x,w*.015,h*.31,3.5,7,1.5);x.fill();rr(x,w-3.5,h*.31,3.5,7,1.5);x.fill();
    x.fillStyle='rgba(255,255,255,.72)';rr(x,w*.08,h*.16,w*.84,1.2,.6);x.fill();
    x.fillStyle='rgba(235,240,242,.78)';rr(x,w*.13,h*.965,w*.74,1.4,.7);x.fill();
    // Jant göbekleri en üstte küçük metalik parıltı alır.
    x.fillStyle='rgba(230,238,242,.7)';for(const yy of[.20,.70])for(const xx of[.5]){x.beginPath();x.arc(w*xx,h*yy,1.2,0,Math.PI*2);x.fill()}
  });
}
const featuredCars=[
  {name:'Bozkır Atı 69',short:'BOZKIR 69',desc:'Klasik muscle car • çift siyah kaput şeridi',color:'#e6c84a',sprite:featuredCar('mustang')},
  {name:'Kor ZX-28',short:'KOR ZX28',desc:'V8 muscle • turuncu gövde ve çift şerit',color:'#e66d32',sprite:featuredCar('camaro')},
  {name:'Yıldırım E10',short:'YILDIRIM E10',desc:'Elektrikli SUV • geniş panoramik tavan',color:'#c5263c',sprite:featuredCar('togg')},
  {name:'Panora Gran',short:'PANORA',desc:'Performans sedanı • fastback gövde',color:'#b87535',sprite:featuredCar('panamera')}
];
Sprites.garageCars.push(...featuredCars);


// ---- v3.6: orta motorlu spor otomobil ve süper otomobil koleksiyonu ----
// Her model üstten görünüm için ayrı siluet, kabin oranı, jant, far ve gövde detaylarıyla çizilir.
function v36Car(kind){
  const spec={
    audi:{w:52,h:102,color:'#168fd0'},
    ferrari:{w:52,h:100,color:'#c82825'},
    fiat:{w:42,h:80,color:'#f0c84a'},
    alfa:{w:50,h:100,color:'#245f9b'},
    maserati:{w:52,h:104,color:'#47657e'},
    pagani:{w:54,h:102,color:'#a98a59'}
  }[kind];
  const {w,h,color}=spec;
  return mk(w+18,h+18,x=>{
    x.translate(9,9);
    // Zemine düşen gölge ve dört ayrı lastik/jant grubu.
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(w*.5,h*.53,w*.54,h*.49,0,0,Math.PI*2);x.fill();
    for(const yy of[.19,.70])for(const xx of[-3,w-3]){
      x.fillStyle='#080b0e';rr(x,xx,h*yy,7,h*.145,2.5);x.fill();
      x.fillStyle='#343d44';rr(x,xx+1,h*yy+2,5,h*.115,2);x.fill();
      x.fillStyle='#aab5bc';x.beginPath();x.ellipse(xx+3.5,h*(yy+.072),1.9,4.2,0,0,Math.PI*2);x.fill();
      x.strokeStyle='rgba(255,255,255,.62)';x.lineWidth=.65;x.beginPath();x.moveTo(xx+3.5,h*(yy+.025));x.lineTo(xx+3.5,h*(yy+.12));x.stroke();
    }
    // Her otomobilin kendine özgü gövde oranı.
    x.beginPath();
    if(kind==='audi'){
      x.moveTo(w*.30,0);x.quadraticCurveTo(w*.5,-2,w*.70,0);x.quadraticCurveTo(w*.96,h*.035,w*.97,h*.20);
      x.lineTo(w*.94,h*.79);x.quadraticCurveTo(w*.91,h*.98,w*.72,h);
      x.lineTo(w*.28,h);x.quadraticCurveTo(w*.09,h*.98,w*.06,h*.79);
      x.lineTo(w*.03,h*.20);x.quadraticCurveTo(w*.04,h*.035,w*.30,0);x.closePath();
    }else if(kind==='ferrari'){
      x.moveTo(w*.39,0);x.quadraticCurveTo(w*.5,-1,w*.61,0);x.lineTo(w*.82,h*.10);
      x.quadraticCurveTo(w*.96,h*.16,w*.94,h*.35);x.lineTo(w*.99,h*.76);
      x.quadraticCurveTo(w*.98,h*.96,w*.75,h);x.lineTo(w*.25,h);
      x.quadraticCurveTo(w*.02,h*.96,w*.01,h*.76);x.lineTo(w*.06,h*.35);
      x.quadraticCurveTo(w*.04,h*.16,w*.18,h*.10);x.closePath();
    }else if(kind==='fiat'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.5,-2,w*.69,0);x.quadraticCurveTo(w*.96,h*.025,w*.98,h*.22);
      x.lineTo(w*.98,h*.77);x.quadraticCurveTo(w*.95,h*.98,w*.70,h);
      x.lineTo(w*.30,h);x.quadraticCurveTo(w*.05,h*.98,w*.02,h*.77);
      x.lineTo(w*.02,h*.22);x.quadraticCurveTo(w*.04,h*.025,w*.31,0);x.closePath();
    }else if(kind==='alfa'){
      x.moveTo(w*.28,0);x.quadraticCurveTo(w*.5,-2,w*.72,0);x.quadraticCurveTo(w*.94,h*.025,w*.94,h*.17);
      x.lineTo(w*.97,h*.82);x.quadraticCurveTo(w*.95,h*.98,w*.74,h);
      x.lineTo(w*.26,h);x.quadraticCurveTo(w*.05,h*.98,w*.03,h*.82);
      x.lineTo(w*.06,h*.17);x.quadraticCurveTo(w*.06,h*.025,w*.28,0);x.closePath();
    }else if(kind==='maserati'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.5,-2,w*.69,0);x.quadraticCurveTo(w*.94,h*.025,w*.96,h*.17);
      x.lineTo(w*.92,h*.83);x.quadraticCurveTo(w*.88,h*.98,w*.69,h);
      x.lineTo(w*.31,h);x.quadraticCurveTo(w*.12,h*.98,w*.08,h*.83);
      x.lineTo(w*.04,h*.17);x.quadraticCurveTo(w*.06,h*.025,w*.31,0);x.closePath();
    }else{
      x.moveTo(w*.35,0);x.quadraticCurveTo(w*.5,-2,w*.65,0);x.quadraticCurveTo(w*.93,h*.04,w*.96,h*.23);
      x.lineTo(w*.99,h*.76);x.quadraticCurveTo(w*.96,h*.97,w*.76,h);
      x.lineTo(w*.24,h);x.quadraticCurveTo(w*.04,h*.97,w*.01,h*.76);
      x.lineTo(w*.04,h*.23);x.quadraticCurveTo(w*.07,h*.04,w*.35,0);x.closePath();
    }
    const body=x.createLinearGradient(0,0,w,0);
    body.addColorStop(0,shade(color,34));body.addColorStop(.20,shade(color,17));body.addColorStop(.49,color);body.addColorStop(.78,shade(color,-12));body.addColorStop(1,shade(color,-42));
    x.fillStyle=body;x.fill();x.strokeStyle=shade(color,-68);x.lineWidth=1.35;x.stroke();
    // Kaporta boyunca yumuşak ışık yansımaları.
    x.fillStyle='rgba(255,255,255,.19)';x.beginPath();x.moveTo(w*.19,h*.10);x.quadraticCurveTo(w*.28,h*.035,w*.38,h*.10);x.lineTo(w*.30,h*.82);x.quadraticCurveTo(w*.22,h*.89,w*.17,h*.78);x.closePath();x.fill();
    x.strokeStyle='rgba(255,255,255,.30)';x.lineWidth=.9;x.beginPath();x.moveTo(w*.13,h*.28);x.lineTo(w*.10,h*.72);x.moveTo(w*.87,h*.28);x.lineTo(w*.90,h*.72);x.stroke();
    // Cam alanı: modelin tavan/cam uzunluğu ve arka eğimi farklıdır.
    const glass=x.createLinearGradient(0,h*.24,0,h*.72);glass.addColorStop(0,'rgba(183,222,237,.78)');glass.addColorStop(.44,'rgba(44,76,94,.92)');glass.addColorStop(1,'rgba(8,19,29,.97)');
    if(kind==='fiat'){
      x.fillStyle='#202a31';rr(x,w*.17,h*.25,w*.66,h*.50,8);x.fill();
      x.fillStyle=glass;rr(x,w*.21,h*.29,w*.58,h*.42,6);x.fill();
    }else if(kind==='ferrari'||kind==='pagani'){
      x.fillStyle='#17232b';x.beginPath();x.moveTo(w*.24,h*.29);x.quadraticCurveTo(w*.5,h*.22,w*.76,h*.29);x.lineTo(w*.70,h*.70);x.quadraticCurveTo(w*.5,h*.77,w*.30,h*.70);x.closePath();x.fill();
      x.fillStyle=glass;x.beginPath();x.moveTo(w*.28,h*.31);x.quadraticCurveTo(w*.5,h*.255,w*.72,h*.31);x.lineTo(w*.67,h*.68);x.quadraticCurveTo(w*.5,h*.73,w*.33,h*.68);x.closePath();x.fill();
    }else{
      x.fillStyle='#17232b';rr(x,w*.19,h*.29,w*.62,h*.42,kind==='fiat'?6:5);x.fill();
      x.fillStyle=glass;rr(x,w*.23,h*.32,w*.54,h*.36,kind==='fiat'?4:3);x.fill();
    }
    x.strokeStyle='rgba(240,247,249,.55)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.5,h*.30);x.lineTo(w*.5,h*.69);x.stroke();
    // Kaput çizgileri, ayna, kapı ayrımları ve ön/arka ışıklar.
    x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.18,h*.17);x.lineTo(w*.31,h*.26);x.moveTo(w*.82,h*.17);x.lineTo(w*.69,h*.26);x.moveTo(w*.15,h*.75);x.lineTo(w*.85,h*.75);x.stroke();
    x.fillStyle=shade(color,-28);rr(x,w*.015,h*.32,3.4,7,1.5);x.fill();rr(x,w*.92,h*.32,3.4,7,1.5);x.fill();
    x.fillStyle='rgba(255,255,255,.72)';rr(x,w*.08,h*.15,w*.12,2,1);x.fill();rr(x,w*.80,h*.15,w*.12,2,1);x.fill();
    x.fillStyle='#f4f1df';rr(x,w*.13,h*.035,w*.22,3.2,1.3);x.fill();rr(x,w*.65,h*.035,w*.22,3.2,1.3);x.fill();
    x.fillStyle='#d72e35';rr(x,w*.11,h*.925,w*.25,4,1.2);x.fill();rr(x,w*.64,h*.925,w*.25,4,1.2);x.fill();
    x.fillStyle='#d8dee1';rr(x,w*.12,h*.975,w*.76,2,1);x.fill();
    // Markaya/model ailesine özgü ayırt edici gövde ayrıntıları.
    if(kind==='audi'){
      // Aura RX'in yan blade panelleri ve geniş arka kanadı.
      x.fillStyle='#17242d';rr(x,w*.075,h*.47,w*.15,h*.17,3);x.fill();rr(x,w*.775,h*.47,w*.15,h*.17,3);x.fill();
      x.fillStyle='rgba(13,23,31,.8)';rr(x,w*.08,h*.87,w*.84,4,1.5);x.fill();
      x.fillStyle='#d6e0e4';rr(x,w*.10,h*.835,w*.80,2,1);x.fill();
      x.strokeStyle='rgba(238,242,244,.8)';x.lineWidth=1.1;x.beginPath();x.moveTo(w*.14,h*.89);x.lineTo(w*.86,h*.89);x.stroke();
      x.fillStyle='#ed853e';x.fillRect(w*.09,h*.63,w*.82,2);
    }else if(kind==='ferrari'){
      // 288 GTO'nun uzun kaputu, havalandırma panjurları ve arka motor kapağı.
      x.fillStyle='rgba(23,29,34,.75)';for(let i=0;i<5;i++)x.fillRect(w*(.30+i*.085),h*.20,w*.045,1.7);
      x.fillStyle='rgba(20,27,32,.82)';rr(x,w*.28,h*.79,w*.44,h*.07,2);x.fill();
      x.strokeStyle='rgba(225,232,234,.48)';x.lineWidth=.8;for(let i=0;i<4;i++){x.beginPath();x.moveTo(w*(.32+i*.10),h*.80);x.lineTo(w*(.32+i*.10),h*.855);x.stroke()}
      x.fillStyle='#e0b33d';x.beginPath();x.moveTo(w*.5,h*.08);x.lineTo(w*.535,h*.11);x.lineTo(w*.5,h*.14);x.lineTo(w*.465,h*.11);x.closePath();x.fill();
    }else if(kind==='fiat'){
      // Kısa şehir otomobili: yuvarlak farlar, krom tampon ve kontrast tavan.
      x.fillStyle='#fff0bd';for(const xx of[.23,.77]){x.beginPath();x.arc(w*xx,h*.085,3.5,0,Math.PI*2);x.fill();x.strokeStyle='#c4bda7';x.lineWidth=.8;x.stroke()}
      x.fillStyle='rgba(255,255,255,.48)';rr(x,w*.24,h*.39,w*.52,h*.20,4);x.fill();
      x.fillStyle='#303b40';rr(x,w*.24,h*.72,w*.52,h*.04,2);x.fill();
      x.fillStyle='#d9dfe0';rr(x,w*.12,h*.025,w*.76,2,1);x.fill();
    }else if(kind==='alfa'){
      // Üçgen ön ızgara ve sportif dört kapılı sedan çizgileri.
      x.fillStyle='#171f25';x.beginPath();x.moveTo(w*.39,h*.05);x.lineTo(w*.61,h*.05);x.lineTo(w*.5,h*.19);x.closePath();x.fill();
      x.strokeStyle='#c9d3d8';x.lineWidth=.8;x.beginPath();x.moveTo(w*.5,h*.065);x.lineTo(w*.5,h*.17);x.stroke();
      x.strokeStyle='rgba(16,25,31,.42)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.13,h*.42);x.lineTo(w*.87,h*.42);x.moveTo(w*.13,h*.61);x.lineTo(w*.87,h*.61);x.stroke();
      x.fillStyle='#d2dae0';rr(x,w*.43,h*.12,w*.14,2,1);x.fill();
    }else if(kind==='maserati'){
      // Uzun GT kaputu, dikey ön ızgara ve üçlü yan hava çıkışı.
      x.fillStyle='#18232c';x.beginPath();x.moveTo(w*.40,h*.045);x.lineTo(w*.60,h*.045);x.lineTo(w*.56,h*.16);x.lineTo(w*.44,h*.16);x.closePath();x.fill();
      x.strokeStyle='#aab9c3';x.lineWidth=.8;for(let i=0;i<4;i++){x.beginPath();x.moveTo(w*(.46+i*.027),h*.06);x.lineTo(w*(.46+i*.027),h*.145);x.stroke()}
      x.fillStyle='#1b2a34';for(const xx of[.12,.79])for(let i=0;i<3;i++)x.fillRect(w*xx,h*(.49+i*.045),w*.09,1.5);
      x.fillStyle='#d2e0e6';x.beginPath();x.arc(w*.5,h*.105,1.7,0,Math.PI*2);x.fill();
    }else{
      // Zenit Z'nin orta karbon omurgası, çoklu arka egzoz ve geniş arka güverte.
      x.fillStyle='rgba(19,24,29,.55)';x.fillRect(w*.465,h*.11,w*.07,h*.76);
      x.strokeStyle='rgba(229,207,158,.5)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.5,h*.14);x.lineTo(w*.5,h*.84);x.stroke();
      x.fillStyle='#171c21';for(const xx of[.28,.40,.60,.72]){x.beginPath();x.arc(w*xx,h*.90,2.3,0,Math.PI*2);x.fill();x.strokeStyle='#b8c1c5';x.lineWidth=.65;x.stroke()}
      x.fillStyle='#e8ddc4';rr(x,w*.18,h*.84,w*.64,2,1);x.fill();
    }
    // Alt gövde boyunca ince metalik kontur.
    x.strokeStyle='rgba(233,239,241,.62)';x.lineWidth=.9;x.beginPath();x.moveTo(w*.14,h*.985);x.lineTo(w*.86,h*.985);x.stroke();
  });
}
const v36Cars=[
  {name:'Aura RX V8',short:'AURA RX',desc:'Orta motorlu spor otomobil • V8',kind:'audi',color:'#168fd0'},
  {name:'Fırtına 288 GTX',short:'FIRTINA 288',desc:'Çift turbo V8 • klasik süper otomobil',kind:'ferrari',color:'#c82825'},
  {name:'Minik Sprint',short:'MİNİK SPR.',desc:'Şehir klasiği • kompakt sportif gövde',kind:'fiat',color:'#f0c84a'},
  {name:'Alora Q4',short:'ALORA Q4',desc:'Performans sedanı • sportif dört kapı',kind:'alfa',color:'#245f9b'},
  {name:'Marmara Gran GT',short:'MARMARA GT',desc:'Lüks GT • uzun kaput ve V6 karakteri',kind:'maserati',color:'#47657e'},
  {name:'Zenit Hiper Z',short:'ZENİT Z',desc:'El yapımı hiper otomobil • karbon detaylar',kind:'pagani',color:'#a98a59'}
].map(v=>({...v,sprite:v36Car(v.kind)}));
Sprites.garageCars.push(...v36Cars);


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

const heritageTunes=[
  {topSpeed:900,accel:.98,steer:1.02,grip:1.08,drift:.98,sound:{wave:'triangle',harmonic:'sawtooth',pitch:.88,idle:33,range:86,shift:8,volume:.98,filter:.88,octave:1.48,sub:.32,throttle:.72,rough:.08,shiftDrop:.19}},
  {topSpeed:755,accel:.80,steer:.88,grip:.94,drift:1.12,sound:{wave:'triangle',harmonic:'sine',pitch:.70,idle:25,range:66,shift:6,volume:1.08,filter:.70,octave:1.22,sub:.50,throttle:.52,rough:.07,shiftDrop:.25}},
  {topSpeed:1045,accel:1.20,steer:1.12,grip:1.15,drift:.91,sound:{wave:'sawtooth',harmonic:'square',pitch:1.30,idle:58,range:164,shift:16,volume:.96,filter:1.42,octave:2.18,sub:.12,throttle:1.00,rough:.05,shiftDrop:.08}},
  {topSpeed:875,accel:1.10,steer:.92,grip:.91,drift:1.15,sound:{wave:'square',harmonic:'sawtooth',pitch:.82,idle:29,range:88,shift:8,volume:1.14,filter:.82,octave:1.50,sub:.52,throttle:.72,rough:.18,shiftDrop:.22}},
  {topSpeed:1020,accel:1.18,steer:1.16,grip:1.17,drift:.91,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.18,idle:50,range:148,shift:14,volume:.94,filter:1.30,octave:2.00,sub:.16,throttle:.98,rough:.06,shiftDrop:.10}}
];
const featuredTunes=[
  // Bozkır Atı 69: torklu kalkış ve kontrollü kaslı gövde salınımı.
  {topSpeed:1000,accel:1.16,steer:1.00,grip:1.02,drift:1.12,sound:{wave:'sawtooth',harmonic:'square',pitch:1.08,idle:48,range:142,shift:14,volume:1.02,filter:1.18,octave:1.82,sub:.24,throttle:.96,rough:.16,shiftDrop:.12}},
  // Kor ZX-28: daha yüksek son hız, biraz daha arkadan kaymaya yatkın.
  {topSpeed:1035,accel:1.13,steer:.98,grip:.98,drift:1.16,sound:{wave:'square',harmonic:'sawtooth',pitch:1.14,idle:52,range:150,shift:15,volume:1.00,filter:1.24,octave:1.90,sub:.22,throttle:.98,rough:.14,shiftDrop:.11}},
  // Yıldırım E10: elektrikli tork hissi, hızlı tepki ve SUV tutuşu.
  {topSpeed:930,accel:1.24,steer:1.02,grip:1.20,drift:.82,sound:{wave:'sine',harmonic:'triangle',pitch:.64,idle:18,range:104,shift:2,volume:.78,filter:.92,octave:1.18,sub:.18,throttle:.88,rough:.015,shiftDrop:.02}},
  // Panora Gran: dengeli lüks performans sedanı ve uzun oranlı motor sesi.
  {topSpeed:1080,accel:1.20,steer:1.14,grip:1.18,drift:.88,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.18,idle:47,range:146,shift:13,volume:.96,filter:1.28,octave:1.98,sub:.16,throttle:.96,rough:.055,shiftDrop:.10}}
];
const v36Tunes=[
  // Aura RX V8: yüksek devirli, dengeli dört teker tutuşlu orta motor.
  {topSpeed:1090,accel:1.24,steer:1.16,grip:1.18,drift:.91,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.27,idle:54,range:156,shift:15,volume:.96,filter:1.38,octave:2.10,sub:.18,throttle:1.0,rough:.06,shiftDrop:.09}},
  // Fırtına 288 GTX: çok güçlü turbo ivmesi, arkadan itişli canlı karakter.
  {topSpeed:1120,accel:1.29,steer:1.12,grip:1.13,drift:1.02,sound:{wave:'sawtooth',harmonic:'square',pitch:1.24,idle:51,range:154,shift:16,volume:1.0,filter:1.34,octave:2.02,sub:.20,throttle:1.0,rough:.10,shiftDrop:.10}},
  // Minik Sprint: kısa dingil mesafesi, hafif gövde ve çevik dönüş.
  {topSpeed:790,accel:.91,steer:1.26,grip:1.13,drift:1.02,sound:{wave:'square',harmonic:'triangle',pitch:.90,idle:38,range:98,shift:9,volume:1.02,filter:.94,octave:1.58,sub:.28,throttle:.76,rough:.12,shiftDrop:.16}},
  // Alora Q4: hızlı sedan, dengeli yol tutuş ve yön değiştirme.
  {topSpeed:1060,accel:1.19,steer:1.14,grip:1.16,drift:.96,sound:{wave:'sawtooth',harmonic:'triangle',pitch:1.13,idle:49,range:144,shift:14,volume:.96,filter:1.25,octave:1.92,sub:.20,throttle:.96,rough:.06,shiftDrop:.11}},
  // Marmara Gran GT: ağırbaşlı ama yüksek hızlı uzun yol GT.
  {topSpeed:1040,accel:1.14,steer:1.04,grip:1.20,drift:.91,sound:{wave:'triangle',harmonic:'sawtooth',pitch:1.02,idle:43,range:132,shift:12,volume:1.0,filter:1.12,octave:1.78,sub:.30,throttle:.86,rough:.07,shiftDrop:.13}},
  // Zenit Hiper Z: koleksiyonun en yüksek son hızına sahip hiper otomobil.
  {topSpeed:1150,accel:1.31,steer:1.18,grip:1.19,drift:.90,sound:{wave:'sawtooth',harmonic:'square',pitch:1.38,idle:60,range:174,shift:17,volume:.98,filter:1.48,octave:2.20,sub:.14,throttle:1.0,rough:.05,shiftDrop:.08}}
];
Sprites.garageCars.forEach((model,i)=>{
  // Önceki 20 aracın sıra ve performansları aynen korunur; yeni altı araç sona eklenir.
  const tune=i<11?driveTunes[i]:i<16?heritageTunes[i-11]:i<20?featuredTunes[i-16]:i<26?v36Tunes[i-20]:driveTunes[0];
  model.stats=tune||driveTunes[0];model.stats.sound=model.stats.sound||driveTunes[0].sound;
});

// (v3.8.0: eski polish() kaldırıldı; yeni araç kalite katmanı dosyanın sonundadır)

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

// ---- v3.1: Arkadaş desteği araçları: kırmızı ve beyaz süper otomobil, yukarıdan görünüm ----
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
// yan hava girişleri (dilimli panjurlar)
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

// ---- v3.10: Motosikletler (yukarıdan görünüm, ön = yukarı). Özgün çizim: marka/logo yok ----
// motoSport: kırmızı gövdeli, beyaz-mavi şeritli spor motosiklet • motoCruiser: siyah gövdeli, kromlu chopper
function motoSport(){const W=26,H=58;return mk(W,H,x=>{x.translate(W/2,H/2);
const lg=(x0,x1,c0,c1,c2)=>{const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c2);return g};
// zemin gölgesi
x.fillStyle='rgba(0,0,0,.26)';x.beginPath();x.ellipse(1.6,2.2,9.5,25,0,0,7);x.fill();
// lastikler
x.fillStyle='#121417';rr(x,-2.7,-25,5.4,15,2.6);x.fill();rr(x,-3.6,9,7.2,17,3);x.fill();
x.fillStyle='#3a3f45';x.fillRect(-.5,-23,1,11);x.fillRect(-.6,11,1.2,13);
// egzoz (sağ), salıncak
x.fillStyle=lg(4.3,7,'#b9c0c6','#f1f3f4','#7c848b');rr(x,4.4,8,2.7,17,1.3);x.fill();x.fillStyle='#2a2d31';x.fillRect(4.5,24.2,2.5,1.4);
x.strokeStyle='#4a5057';x.lineWidth=1.6;x.beginPath();x.moveTo(-2.2,8);x.lineTo(-2.4,19);x.moveTo(2.2,8);x.lineTo(2.4,19);x.stroke();
// ön çamurluk + çatal
x.strokeStyle='#8e969d';x.lineWidth=1.3;x.beginPath();x.moveTo(-1.6,-12);x.lineTo(-1.6,-5);x.moveTo(1.6,-12);x.lineTo(1.6,-5);x.stroke();
x.fillStyle=lg(-3.5,3.5,'#e63a40','#c8161d','#8c0e13');rr(x,-3.5,-22,7,11,3.2);x.fill();
// kaporta (burun, cam, yanlarda beyaz-mavi şerit)
x.save();x.beginPath();x.moveTo(0,-15);x.bezierCurveTo(4,-14.2,7.4,-9,7.8,-2.5);x.bezierCurveTo(8,1.5,7,5,5.4,8);x.lineTo(-5.4,8);x.bezierCurveTo(-7,5,-8,1.5,-7.8,-2.5);x.bezierCurveTo(-7.4,-9,-4,-14.2,0,-15);x.closePath();
x.fillStyle=lg(-8,8,'#ee4a4e','#d3171e','#8e0d12');x.fill();x.clip();
x.fillStyle='#f4f6f8';x.beginPath();x.moveTo(-8,-1.5);x.lineTo(-3.6,-8.5);x.lineTo(-2.2,-8.5);x.lineTo(-8,3.2);x.fill();x.beginPath();x.moveTo(8,-1.5);x.lineTo(3.6,-8.5);x.lineTo(2.2,-8.5);x.lineTo(8,3.2);x.fill();
x.fillStyle='#1d3f9c';x.beginPath();x.moveTo(-8,3.2);x.lineTo(-2.2,-8.5);x.lineTo(-1,-8.5);x.lineTo(-8,6.6);x.fill();x.beginPath();x.moveTo(8,3.2);x.lineTo(2.2,-8.5);x.lineTo(1,-8.5);x.lineTo(8,6.6);x.fill();
x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(-3.2,-9,1.2,5,.25,0,7);x.fill();x.restore();
// ön far ve cam
x.fillStyle='#fff7c9';rr(x,-3.7,-13.2,2.6,1.5,.7);x.fill();rr(x,1.1,-13.2,2.6,1.5,.7);x.fill();
x.fillStyle='rgba(30,56,96,.78)';x.beginPath();x.ellipse(0,-6.2,3.3,3.1,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.ellipse(-1,-7.3,1,1.4,.4,0,7);x.fill();
// depo
x.fillStyle=lg(-5,5,'#e8393f','#c8161d','#7f0b10');rr(x,-4.9,-1.5,9.8,13,4.4);x.fill();
x.fillStyle='rgba(255,255,255,.4)';rr(x,-3.3,-.2,1.5,8,.8);x.fill();x.fillStyle='#1d3f9c';rr(x,-.7,-.4,1.4,11,.7);x.fill();
// kuyruk
x.fillStyle=lg(-4,4,'#e0343a','#bf141b','#7b0b0f');rr(x,-3.9,12,7.8,12,3.6);x.fill();x.fillStyle='#ff4a3d';rr(x,-1.9,23,3.8,1.6,.8);x.fill();
// sürücü: dizler, kollar, sırt, kask
x.fillStyle='#232830';x.beginPath();x.ellipse(-5.7,6.5,2.1,4,.12,0,7);x.fill();x.beginPath();x.ellipse(5.7,6.5,2.1,4,-.12,0,7);x.fill();
x.strokeStyle='#2b313a';x.lineWidth=2.5;x.lineCap='round';x.beginPath();x.moveTo(-3.6,6.2);x.lineTo(-7.1,-1.8);x.moveTo(3.6,6.2);x.lineTo(7.1,-1.8);x.stroke();
x.fillStyle='#1b1f26';x.beginPath();x.ellipse(0,10.6,4.9,6.6,0,0,7);x.fill();
x.fillStyle='#f4f6f8';x.fillRect(-4.2,8.4,8.4,1.2);x.fillStyle='#c8161d';x.fillRect(-4.2,9.6,8.4,1);
x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(-1.6,9.2,1.6,3.6,.1,0,7);x.fill();
const hg=x.createRadialGradient(-1.2,2.4,.6,0,3.6,4.8);hg.addColorStop(0,'#ffffff');hg.addColorStop(1,'#bfc6cd');x.fillStyle=hg;x.beginPath();x.ellipse(0,4.4,3.8,4.3,0,0,7);x.fill();
x.fillStyle='#16306f';x.beginPath();x.ellipse(0,2.5,3,1.7,0,Math.PI,0,true);x.fill();x.fillStyle='#c8161d';x.fillRect(-.5,1.2,1,6.6);
// gidon, el tutacağı, aynalar
x.strokeStyle='#14171b';x.lineWidth=1.5;x.beginPath();x.moveTo(-8,-2);x.lineTo(8,-2);x.stroke();x.fillStyle='#0f1114';x.fillRect(-8.9,-3,1.8,2.6);x.fillRect(7.1,-3,1.8,2.6);
x.strokeStyle='#31363c';x.lineWidth=.8;x.beginPath();x.moveTo(-6.8,-3.6);x.lineTo(-9,-6);x.moveTo(6.8,-3.6);x.lineTo(9,-6);x.stroke();x.fillStyle='#1a1d21';x.beginPath();x.ellipse(-9.2,-6.4,1.7,1.1,.5,0,7);x.fill();x.beginPath();x.ellipse(9.2,-6.4,1.7,1.1,-.5,0,7);x.fill()})}
function motoCruiser(){const W=36,H=66;return mk(W,H,x=>{x.translate(W/2,H/2);
const lg=(x0,x1,c0,c1,c2)=>{const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c2);return g};
const chrome=(a,b,w,h,r)=>{x.fillStyle=lg(a,a+w,'#8d949a','#f5f7f8','#6f777d');rr(x,a,b,w,h,r);x.fill()};
x.fillStyle='rgba(0,0,0,.27)';x.beginPath();x.ellipse(1.8,2.2,10,29,0,0,7);x.fill();
// lastikler (arka kalın)
x.fillStyle='#111316';rr(x,-2.3,-30,4.6,17,2.3);x.fill();rr(x,-5.2,13,10.4,19,4.2);x.fill();
x.fillStyle='#3a3f45';x.fillRect(-.5,-28,1,13);
// egzozlar (sağda iki, solda bir krom boru)
chrome(7.2,2,2.6,28,1.3);chrome(4.6,6,2.4,26,1.2);chrome(-9.8,5,2.4,24,1.2);
x.fillStyle='#22252a';x.fillRect(7.3,29.2,2.4,1.5);x.fillRect(4.7,30,2.2,1.4);x.fillRect(-9.7,28.2,2.2,1.4);
// ön çamurluk (krom) ve çatal
x.strokeStyle='#c4cacf';x.lineWidth=1.1;x.beginPath();x.moveTo(-2.1,-13);x.lineTo(-2.1,-4);x.moveTo(2.1,-13);x.lineTo(2.1,-4);x.stroke();
chrome(-3.8,-27,7.6,13,3.8);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(-.35,-26,.7,11);
// far kovanı
const fg=x.createRadialGradient(-.8,-12.2,.4,0,-11,3.4);fg.addColorStop(0,'#fffbe0');fg.addColorStop(.5,'#e6d89a');fg.addColorStop(1,'#7c848a');x.fillStyle=fg;x.beginPath();x.arc(0,-11,3.2,0,7);x.fill();x.strokeStyle='#d8dde0';x.lineWidth=.8;x.stroke();
// motor (V-twin): iki yana taşan kanatlı silindirler
for(const s of[-1,1]){x.save();x.translate(s*7.2,5.5);x.rotate(s*.1);chrome(-2.5,-5.5,5,11,1.6);x.strokeStyle='rgba(30,34,38,.55)';x.lineWidth=.6;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-2.5,-4.2+i*1.7);x.lineTo(2.5,-4.2+i*1.7);x.stroke()}x.restore()}
// arka çamurluk (siyah, krom kenarlı)
x.fillStyle=lg(-6.3,6.3,'#2c3036','#0e0f11','#050506');rr(x,-6.3,13,12.6,17,5.4);x.fill();x.strokeStyle='#cfd5d9';x.lineWidth=.8;x.beginPath();x.moveTo(-5.9,16);x.lineTo(-5.9,28);x.moveTo(5.9,16);x.lineTo(5.9,28);x.stroke();
x.fillStyle='#d9232a';rr(x,-1.8,29.6,3.6,1.5,.7);x.fill();
// depo (siyah damla) ve yansıma
x.fillStyle=lg(-6.3,6.3,'#33383f','#0d0e10','#050506');x.beginPath();x.ellipse(0,1.2,5.9,9.6,0,0,7);x.fill();
x.fillStyle='rgba(255,255,255,.34)';x.beginPath();x.ellipse(-2.5,-1.6,1.1,5,.1,0,7);x.fill();chrome(-2.2,-2.6,4.4,2,1);
// koltuk
x.fillStyle=lg(-5.8,5.8,'#2a2420','#16110f','#0a0807');x.beginPath();x.ellipse(0,12.4,5.8,6.2,0,0,7);x.fill();
// sürücü: bacaklar, kollar (yukarı kalkık gidon), gövde, yarım kask
x.fillStyle='#2e3643';x.beginPath();x.ellipse(-5.6,8.4,2.5,5,.2,0,7);x.fill();x.beginPath();x.ellipse(5.6,8.4,2.5,5,-.2,0,7);x.fill();
x.fillStyle='#17181b';x.beginPath();x.ellipse(-8.6,1.2,1.8,2.7,.2,0,7);x.fill();x.beginPath();x.ellipse(8.6,1.2,1.8,2.7,-.2,0,7);x.fill();
x.strokeStyle='#d0d6da';x.lineWidth=1.6;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(-14.5,-4.6);x.quadraticCurveTo(-8,-2.4,0,-6.2);x.quadraticCurveTo(8,-2.4,14.5,-4.6);x.stroke();
x.strokeStyle='#1a1b1e';x.lineWidth=3;x.beginPath();x.moveTo(-14.4,-4.6);x.lineTo(-12.2,-4.2);x.moveTo(14.4,-4.6);x.lineTo(12.2,-4.2);x.stroke();
x.strokeStyle='#2b2118';x.lineWidth=3.3;x.beginPath();x.moveTo(-4.6,9);x.lineTo(-12.2,-2.6);x.moveTo(4.6,9);x.lineTo(12.2,-2.6);x.stroke();
x.fillStyle='#1b1613';x.beginPath();x.ellipse(0,9.6,6.4,5.3,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.ellipse(-2,8,2.2,3,.2,0,7);x.fill();
x.fillStyle='#c6a15a';x.fillRect(-3,13,6,1);
const hg=x.createRadialGradient(-1.4,6,.6,0,7.4,5.6);hg.addColorStop(0,'#4b4f55');hg.addColorStop(1,'#0c0d0f');x.fillStyle=hg;x.beginPath();x.arc(0,7.6,4.3,0,7);x.fill();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(-1.4,6,1.2,2,.3,0,7);x.fill();
// aynalar
x.fillStyle='#d6dbde';x.beginPath();x.ellipse(-14.6,-6.8,1.8,1.2,.4,0,7);x.fill();x.beginPath();x.ellipse(14.6,-6.8,1.8,1.2,-.4,0,7);x.fill()})}
Sprites.motoSport=motoSport();Sprites.motoCruiser=motoCruiser();

// ---- v3.14: Standart gövde. Tüm binek araçlar aynı boyda (44x94), Testarossa kalitesinde ----
(()=>{const W=44,H=94;
function gt(col,o={}){return mk(W+8,H+8,x=>{x.translate(4,4);const w=W,h=H;
const fill=(c,a,b,cw,ch,r)=>{x.fillStyle=c;rr(x,a,b,cw,ch,r);x.fill()};
const poly=(c,p)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](w*q[0],h*q[1]));x.closePath();x.fill()};
fill('rgba(0,0,0,.3)',3,5,w,h,12);
for(const a of[-2,w-3]){fill('#0b0c0e',a,h*.13,5,h*.17,2.2);fill('#0b0c0e',a,h*.68,5,h*.18,2.2)}
const body=()=>{x.beginPath();x.moveTo(w*.22,1);x.quadraticCurveTo(w*.5,-1.5,w*.78,1);x.bezierCurveTo(w*.94,h*.03,w*.98,h*.12,w*.97,h*.24);
x.bezierCurveTo(w*.93,h*.42,w*.93,h*.52,w,h*.66);x.lineTo(w,h*.91);x.quadraticCurveTo(w,h,w*.88,h);x.lineTo(w*.12,h);x.quadraticCurveTo(0,h,0,h*.91);
x.lineTo(0,h*.66);x.bezierCurveTo(w*.07,h*.52,w*.07,h*.42,w*.03,h*.24);x.bezierCurveTo(w*.02,h*.12,w*.06,h*.03,w*.22,1);x.closePath()};
const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(col,-38));gr.addColorStop(.22,shade(col,30));gr.addColorStop(.5,col);gr.addColorStop(.78,shade(col,8));gr.addColorStop(1,shade(col,-55));
body();x.fillStyle=gr;x.fill();x.strokeStyle=shade(col,-95);x.lineWidth=.9;x.stroke();
fill('rgba(255,255,255,.12)',w*.25,h*.055,w*.5,h*.22,6);
if(o.stripe)for(const a of[.40,.54]){x.fillStyle=o.stripe;x.fillRect(w*a,2,w*.06,h*.28);x.fillRect(w*a,h*.66,w*.06,h*.32)}
for(const a of[.08,.7])fill('#15171b',w*a,h*.045,w*.22,3.4,1.6);
x.fillStyle='#fff3c4';x.fillRect(w*.11,h*.052,w*.12,1.4);x.fillRect(w*.77,h*.052,w*.12,1.4);
const glass='#16222d';
poly(glass,[[.15,.305],[.85,.305],[.76,.43],[.24,.43]]);poly('rgba(255,255,255,.22)',[[.2,.315],[.42,.315],[.31,.415],[.23,.415]]);
fill(shade(col,14),w*.21,h*.43,w*.58,h*.15,3);
fill(glass,w*.11,h*.43,w*.08,h*.16,2);fill(glass,w*.81,h*.43,w*.08,h*.16,2);
poly(glass,[[.23,.58],[.77,.58],[.7,.655],[.3,.655]]);
if(o.rear!=='trunk'){fill('rgba(0,0,0,.3)',w*.2,h*.67,w*.6,h*.21,3);x.fillStyle='rgba(8,8,10,.8)';for(let i=0;i<7;i++)x.fillRect(w*.25,h*.682+i*h*.028,w*.5,1.6)}
else fill('rgba(255,255,255,.1)',w*.18,h*.68,w*.64,h*.19,4);
if(o.strakes){x.strokeStyle='rgba(8,8,10,.85)';x.lineWidth=1.5;for(let k=0;k<5;k++){const y=h*.47+k*h*.038;x.beginPath();x.moveTo(1,y+4);x.lineTo(w*.1,y);x.moveTo(w-1,y+4);x.lineTo(w*.9,y);x.stroke()}}
fill(shade(col,-30),-3,h*.36,5,5,2);fill(shade(col,-30),w-2,h*.36,5,5,2);
if(o.wing){fill('rgba(0,0,0,.35)',w*.04,h*.885,w*.92,6,2);fill(shade(col,-25),w*.03,h*.865,w*.94,5,2)}
fill('#101113',w*.2,h*.93,w*.6,h*.05,2);
for(const a of[.05,.78])fill('#c4191f',w*a,h*.935,w*.17,h*.038,1.5);
if(o.taxi){x.fillStyle='#14161a';for(let i=0;i<7;i++)x.fillRect(w*(.1+i*.12),h*.6+(i%2)*2,w*.08,2);fill('#fff6d2',w*.3,h*.47,w*.4,7,2)}
if(o.police){fill('#1747b5',w*.14,h*.14,w*.72,10,2);x.fillStyle='#fff';x.font='900 8px sans-serif';x.textAlign='center';x.fillText('POLİS',w/2,h*.14+8);
fill('#e0242c',w*.18,h*.47,w*.32,6,2);fill('#1e63ff',w*.5,h*.47,w*.32,6,2)}})}
const OPT=[{strakes:1},{wing:1},{rear:'trunk'},{stripe:'rgba(255,255,255,.85)'},{stripe:'rgba(15,17,20,.85)',wing:1}];
Sprites.garageCars.forEach((m,i)=>{if(m.cop)return;const c=m.color||Sprites.skinCols[i%5];m.sprite=gt(c,OPT[i%OPT.length])});
Sprites.skins=Sprites.skinCols.map((c,i)=>gt(c,OPT[i%OPT.length]));Sprites.player=Sprites.skins[0];
const C=CFG.pal.cars;
Sprites.red=gt(C.red,{strakes:1});Sprites.dark=gt(C.dark,{rear:'trunk'});Sprites.grey=gt(C.grey,{wing:1});Sprites.taxi=gt(C.taxi,{rear:'trunk',taxi:1});
Sprites.npcBlue=gt('#2f5f9e',{rear:'trunk'});Sprites.npcSilver=gt('#b9bec3');Sprites.npcGreen=gt('#3f7d58',{rear:'trunk'});Sprites.npcSand=gt('#cdbf9c',{rear:'trunk'});Sprites.npcWine=gt('#7a2433',{strakes:1});
Sprites.police=gt('#eef1f4',{police:1,rear:'trunk'});Sprites.garageCars.forEach(m=>{if(m.cop)m.sprite=Sprites.police});
Sprites.fugitive=gt('#8fd321',{stripe:'#111',wing:1});
Sprites.testaRed=gt('#d41f1b',{strakes:1});Sprites.testaWhite=gt('#f1f1ec',{strakes:1});
const fit2=s=>mk(W+8,H+8,x=>x.drawImage(s,0,0,W+8,H+8));
Sprites.white=fit2(Sprites.white);Sprites.ambulance=fit2(Sprites.ambulance);
})();

// ---- v3.15: Arkadaş desteğindeki iki Testa süper otomobili artık garajdan satın alınıp sürülebilir ----
(()=>{const t=Sprites.garageCars.find(m=>m.stats&&m.stats.topSpeed>=1090)||Sprites.garageCars[0];
const base=(t&&t.stats)||{topSpeed:1090,accel:1.23,steer:1.13,grip:1.13,drift:.9};
const mk2=(sp,over)=>({...base,...over,sound:{...(base.sound||{}),pitch:1.34,idle:58,range:168,octave:2.2,sub:.1}});
Sprites.garageCars.push(
 {name:'Testa Kırmızı',short:'TESTA KIRM.',desc:'Arkadaş süper otomobili • orta motorlu V12 klasik',color:'#d41f1b',sprite:Sprites.testaRed,stats:mk2(0,{topSpeed:1110,accel:1.26,steer:1.14,grip:1.14})},
 {name:'Testa Beyaz',short:'TESTA BEYAZ',desc:'Arkadaş süper otomobili • beyaz sedef, aynı V12',color:'#f1f1ec',sprite:Sprites.testaWhite,stats:mk2(0,{topSpeed:1100,accel:1.25,steer:1.15,grip:1.15})});
})();
