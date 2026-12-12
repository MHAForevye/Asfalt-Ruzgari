// Asfalt Rüzgârı: sonsuz otoban sürüş oyunu (fizik, trafik, ses, garaj ve çizim)
(()=>{
const cv=document.getElementById('c'),gM0=cv.getContext('2d'),probe=document.getElementById('safe'),TC=window.TC;let gM=gM0,g=gM0;
const root=document.documentElement,body=document.body,muBtn=document.getElementById('mu');
let W=360,H=640,S=.7,DPR=1,safe={t:0,b:0,l:0,r:0},lastLand=null,resizeT=0,vigN=null,vigB=null,copGr=[null,null];
let wcv=null,wg=null,WM=123,swap=null,CM=0,FOCv=.66,tcv=cv;
// Kalite seviyesi (0 = en iyi): kare süresi uzarsa çözünürlük ve ağır efektler kademeli düşer; sonraki açılışta bir kademe geri denenir.
const QDPR=[2,1.5,1.25,1];let QL=0;
try{QL=Math.max(0,Math.min(3,(+localStorage.getItem('ar_q')||0)-1));if(navigator.deviceMemory&&navigator.deviceMemory<=2)QL=Math.max(QL,1)}catch(e){}
function buildGrads(){const m=Math.min(W,H),M=Math.max(W,H);
vigN=g.createRadialGradient(W/2,H/2,m*.35,W/2,H/2,M*.75);vigN.addColorStop(0,'rgba(0,0,0,0)');vigN.addColorStop(1,'rgba(0,0,0,1)');
vigB=g.createRadialGradient(W/2,H/2,m*.35,W/2,H/2,M*.75);vigB.addColorStop(0,'rgba(20,70,190,0)');vigB.addColorStop(1,'rgba(20,70,190,1)');
copGr=[0,1].map(i=>{const q=g.createLinearGradient(0,H,0,H*.78);q.addColorStop(0,i?'rgba(255,40,40,1)':'rgba(50,100,255,1)');q.addColorStop(1,'rgba(0,0,0,0)');return q})}
// Geçici 0 boyutlu ölçüm (döndürme/PWA açılışı) önceki ölçüyü korur; boyut değişmediyse tuval yeniden oluşturulmaz.
function resize(force){const w=innerWidth,h=innerHeight;if(!(w>=80&&h>=80))return;
const d=Math.min(QDPR[QL],window.devicePixelRatio||1);if(force!==true&&w===W&&h===H&&d===DPR)return;
const land=w>h;if(lastLand!==null&&land!==lastLand)clearInput();lastLand=land;
W=w;H=h;DPR=d;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';wcv=null;wg=null;WM=Math.ceil(W*.34);
S=W>H?Math.min(H/560,W/960):Math.min(H/760,W/560);
const cs=getComputedStyle(probe);safe={t:parseFloat(cs.paddingTop)||0,b:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0,r:parseFloat(cs.paddingRight)||0};buildGrads()}
const onResize=()=>{clearTimeout(resizeT);resizeT=setTimeout(resize,90)};
addEventListener('resize',onResize);addEventListener('orientationchange',()=>{setTimeout(resize,120);setTimeout(resize,450)});
if(window.visualViewport)visualViewport.addEventListener('resize',onResize);
addEventListener('load',()=>resize());
resize(true);
const touchUI=()=>root.classList.contains('touch');
const L=CFG.lane,half=L*CFG.lanes/2,lim=half+10,laneX=i=>-half+L*(i+.5);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const keys={},P=[],K=[],lk=[null,null],GEAR_R=[0,.18,.36,.56,.78,1.16];
let Kcursor=0,lastGear=-1,shiftDrop=0;
// ---------- Virajlı yol (v3.0) ----------
// Dünya yol eksenine göre tutulur (şeritler, çarpışmalar, trafik hep yola göre). Viraj, çizimde satır satır yatay kaydırma
// (bkz. composeWorld) ve oyuncuya uygulanan hafif yana sürüklenme ile verilir. CFG.curve.on=false ile kapanır.
const CU=CFG.curve;let cuPh=[0,0,0,0],curveSide=0,cRef=0,cvLv=-1;
// v3.10: viraj sıklığı ayarlardan seçilir (Az / Normal / Çok); seçim değişince yol parametreleri güncellenir
function applyCurve(){const k=SET.curve;if(cvLv===k)return;const lv=(CFG.curveLv||[])[k];if(!lv)return;cvLv=k;Object.assign(CU,lv)}
function curveSeed(){cuPh=[rnd(0,6.283),rnd(0,6.283),rnd(0,6.283),rnd(0,6.283)];curveSide=0}
// y: dünya konumu (ileri = küçük y). Dönüş: yol eksenin yanal kayması (birim). Zarf, bazı bölümlerde yolu düz bırakır.
function roadC(y){const u=-y;if(!CU.on||u<=CU.start)return 0;
const q=clamp((u-CU.start)/CU.ramp,0,1),ramp=q*q*(3-2*q),env=clamp((Math.sin(u/(CU.ep||5600)+cuPh[3])+(CU.fl==null?.25:CU.fl))/.7,0,1),e=env*env*(3-2*env);
return ramp*e*uFlat(y)*(CU.a1*Math.sin(u*CU.w1+cuPh[0])+CU.a2*Math.sin(u*CU.w2+cuPh[1]))}

// ---------- U dönüşü (v3.3) ----------
// İşaretli noktada (kapı çizgisi) sol şeritteyken geçersen araç sol tarafa açılan kavisli yola girer ve karşı yönün
// 6 şeritli yoluna iner. Dönüş sırasında dünya araç etrafında 180° döner; sonunda yeni yol (ters yön) ana yol olur.
// Yol, bölge çevresinde düz tutulur (viraj yok). Dönüş yalnızca bu noktalarda gerçekleşir.
const UC=CFG.uturn;let uZones=[],nextUDist=0,uT=null,uRot=0,uFade=0,counterFlow=false;
const U_XB=-(2*(CFG.lane*CFG.lanes/2+10)+UC.gap);
function uReset(){uZones=[];nextUDist=0;uT=null;uRot=0;uFade=0}
const uFlat=y=>{let f=1;for(const z of uZones){const d=Math.abs(y-z.cy);if(d<5200){const q=Math.min(1,Math.max(0,(d-1700)/3500));f=Math.min(f,q*q*(3-2*q))}}return f};
const uClash=d=>{for(const z of uZones)if(Math.abs(z.dist-d)<450)return true;return false};
const uCover=y=>{for(const z of uZones)if(!z.hide&&y>z.cy-2050&&y<z.cy+2150)return true;return false};
// Sol korkuluktaki açıklık: yalnızca sol tarafta [cy-330, cy+80] arası korkuluk yok
function uCut(a,b,s){let o=[[a,b]];const cuts=[];
  if(s<0){for(const z of uZones)if(!z.hide)cuts.push([z.cy-330,z.cy+80])}
  else for(const z of ovZones)if(z.exit)cuts.push([z.cy+20,z.cy+XC.r-60]);
  for(const c of cuts){const u0=c[0],u1=c[1],n=[];for(const q of o){if(u1<=q[0]||u0>=q[1]){n.push(q);continue}if(u0>q[0])n.push([q[0],u0]);if(u1<q[1])n.push([u1,q[1]])}o=n}return o}
function scheduleUTurns(){
  if(!UC.on||copMode||ambulanceMode)return;
  if(!nextUDist)nextUDist=rnd(UC.first[0],UC.first[1]);
  while(dist>=nextUDist-300){let d=nextUDist;
    for(let k=0;k<8;k++){let bad=Math.abs(nextBridgeDist-d)<450||ovClash(d);for(const b of riverBridges)if(Math.abs(b.distance-d)<450)bad=true;if(!bad)break;d+=500}
    uZones.push({cy:-d*10,dist:d,used:false,passed:false,hide:false,warned:false});nextUDist=d+rnd(UC.every[0],UC.every[1])}
  uZones=uZones.filter(z=>car.y>z.cy-2800||(uT&&uT.z===z));
  if(state==='play'&&!uT&&!pop)for(const z of uZones)if(!z.warned&&!z.used&&car.y>z.cy+300&&car.y<z.cy+1300){z.warned=true;say('U DÖNÜŞÜ YAKLAŞIYOR  •  İSTERSEN SOL ŞERİT',2.4)}
}
function uTurnCheck(){
  if(uT||rampJump||state!=='play'||!UC.on)return;
  for(const z of uZones){if(z.used||z.passed||car.y>z.cy)continue;z.passed=true;if(car.x<-CFG.lane*CFG.lanes/2+CFG.lane&&car.v>100){startUTurn(z)}break}
}
function startUTurn(z){
  z.used=true;const xe=U_XB-laneX(2),xs=car.x;
  uT={z,xs,ys:car.y,xe,R:(xs-xe)/2,phi:0,v:Math.max(car.v,UC.v),phase:0,t:0,settle:0};
  cop=null;bullets.length=0;helis.length=0;hbul.length=0;heat=0;chaseT=0;heliCd=0;heliAlert=0;bombTruck=bombChaser=null;friendsReset();steerSm=0;
  say('U DÖNÜŞÜ!',1.8);tone('triangle',420,200,.35,.07)}
function requestUTurn(){
  if(state!=='play'||uT||rampJump||!UC.on||copMode||ambulanceMode||car.v<90)return;
  // Kullanıcı istediği anda güvenli bir U dönüşü başlatabilir; yolun sol dışından karşı şeride bağlanır.
  startUTurn({cy:car.y,dist,used:false,hide:false,manual:true});
}
function runUTurn(dt){const u=uT;u.t+=dt;rampSafeT=Math.max(rampSafeT,.3);steerSm=0;
  if(u.phase===0){u.v+=(UC.v-u.v)*Math.min(1,dt*1.7);u.phi=Math.min(Math.PI,u.phi+u.v/u.R*dt);if(u.phi>=Math.PI){u.phase=1;u.settle=0}}else u.settle+=dt;
  const f=u.phase?Math.PI:u.phi;
  if(u.phase===0){car.x=u.xs-u.R+u.R*Math.cos(f);car.y=u.ys-u.R*Math.sin(f)}
  else{car.x=u.xe;car.y=u.ys+u.v*u.settle}
  car.ang=car.yaw=-f;car.vx=0;car.v=u.v;skid=false;skidMarks(false);
  uRot+=((u.phase?Math.PI:u.phi)-uRot)*Math.min(1,dt*7);
  if(u.phase){uFade=Math.min(1,u.settle/.28);if(u.settle>=.3)finishUTurn()}}
function finishUTurn(){
  const u=uT,v=u.v;u.z.hide=true;
  car.x=laneX(2);car.y=2*u.ys-car.y;car.ang=car.yaw=0;car.vx=0;car.v=v;uT=null;uRot=0;
  npcs=[];coins=[];cyclists=[];P.length=K.length=0;lk[0]=lk[1]=null;riverBridges.length=0;rings.length=0;bullets.length=0;rampJump=null;
  curveSeed();ovReset();nextBridgeDist=dist+rnd(1050,1450);nextUDist=dist+rnd(UC.every[0],UC.every[1]);spawnT=0;
  camX=car.x*.35;camLA=0;camY=car.y;for(let i=0;i<6;i++)spawn(car.y-300-i*260,false);
  say(counterFlow?'KARŞI YÖNDESİN  •  TERS YÖN TRAFİĞİ':'NORMAL YÖNE DÖNDÜN',2.1)}
// Çizim: karşı yol (ikinci 6 şerit), kavisli bağlantı, şerit boyası ve tabelalar
function uArrow(x,y){g.beginPath();g.moveTo(x+9,y+26);g.lineTo(x+9,y-4);g.arc(x,y-4,9,0,-Math.PI,true);g.lineTo(x-9,y+12);g.stroke();
  g.beginPath();g.moveTo(x-16,y+10);g.lineTo(x-9,y+24);g.lineTo(x-2,y+10);g.closePath();g.fill()}
function uSign(x,y,t1,t2){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.roundRect(x-39,y-14,84,40,5);g.fill();
  g.fillStyle='#1769aa';g.beginPath();g.roundRect(x-42,y-17,84,40,5);g.fill();g.strokeStyle='#eaf3fb';g.lineWidth=1.5;g.beginPath();g.roundRect(x-39,y-14,78,34,3);g.stroke();
  g.fillStyle='#fff';g.textAlign='center';g.font='800 12px system-ui,sans-serif';g.fillText(t1,x,y-1);g.font='700 10px system-ui,sans-serif';g.fillText(t2,x,y+13);g.textAlign='left'}
function drawUZones(top,bot){
  for(const z of uZones){if(z.hide)continue;const cy=z.cy;if(cy-2000>bot||cy+2150<top)continue;
    const R0=(laneX(0)-(U_XB-laneX(2)))/2,Cx=laneX(0)-R0,half=CFG.lane*CFG.lanes/2;
    // karşı yol
    const a=Math.max(top,cy-2000),b=Math.min(bot,cy+2150);
    if(b>a){g.fillStyle=pat.road;g.fillRect(U_XB-lim-6,a,(lim+6)*2,b-a);g.save();g.translate(U_XB,0);drawRoadMarks(a,b);g.restore();
      for(const s of[-1,1]){const x=U_XB+s*(lim+10);g.fillStyle=CFG.pal.rail;g.fillRect(x-4,a,8,b-a);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-1,a,2,b-a);g.fillStyle=CFG.pal.railPost;for(let y=Math.ceil(a/60)*60;y<b;y+=60)g.fillRect(x-6,y,12,5)}}
    // kavisli bağlantı yolu
    g.save();g.lineCap='butt';
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=122;g.beginPath();g.arc(Cx,cy,R0,0,-Math.PI,true);g.stroke();
    g.strokeStyle='#e9e9e4';g.lineWidth=110;g.beginPath();g.arc(Cx,cy,R0,0,-Math.PI,true);g.stroke();
    g.strokeStyle=CFG.pal.road;g.lineWidth=102;g.beginPath();g.arc(Cx,cy,R0,0,-Math.PI,true);g.stroke();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.setLineDash([16,14]);g.beginPath();g.arc(Cx,cy,R0,0,-Math.PI,true);g.stroke();g.setLineDash([]);
    g.restore()}
}
// Ana yolun üstüne çizilenler: sol şerit boyası, ok işaretleri, kapı çizgisi, portal ve tabelalar
function drawUMarks(top,bot){
  for(const z of uZones){if(z.hide)continue;const cy=z.cy;if(cy-400>bot||cy+1700<top)continue;const half=CFG.lane*CFG.lanes/2,lx0=-half+3;
    g.fillStyle='rgba(60,140,230,.2)';g.fillRect(lx0,cy,CFG.lane-6,1150);
    g.fillStyle='rgba(120,185,255,.75)';g.fillRect(lx0,cy-2,CFG.lane-6,4);
    g.strokeStyle='rgba(255,255,255,.8)';g.fillStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.lineJoin='round';
    for(let y=cy+70;y<cy+1150;y+=190)if(y>top-40&&y<bot+40)uArrow(laneX(0),y);
    // portal
    const py=cy+170;if(py>top-60&&py<bot+60){
      g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-lim-8,py+4,lim-60,5);
      g.fillStyle='#6b7075';g.fillRect(-lim-8,py-2,lim-62,5);g.fillRect(-lim-10,py-8,10,16);g.fillRect(-half+L*2-6,py-8,10,16);
      uSign(-half+L,py-1,'U DÖNÜŞÜ','SOL ŞERİT');g.fillStyle='#fff';}
    const sx=-lim-50;
    if(cy+1500>top-40&&cy+1500<bot+40)uSign(sx,cy+1500,'U DÖNÜŞÜ','150 m');
    if(cy+600>top-40&&cy+600<bot+40)uSign(sx,cy+600,'U DÖNÜŞÜ','60 m')}
}
// Eğim: ileri gidildikçe yolun sağa (+) ya da sola (-) kayma oranı
const roadS=y=>(roadC(y-40)-roadC(y+40))/80;
// Dünya satırının ekrandaki yatay kayması (CSS px): oyuncunun bulunduğu satır 0, uzaktaki satırlar yolun kıvrımına göre kayar
const shiftOf=y=>{if(!CU.on)return 0;const m=WM*.94,raw=(roadC(y)-cRef)*zz;return m*Math.tanh(raw/m)};
function curveWarn(){if(!CU.on)return;const a=roadC(car.y-650)-roadC(car.y),side=a>CU.warn?1:a<-CU.warn?-1:0;
if(side!==curveSide){curveSide=side;if(side&&!pop&&dist>60)say(side>0?'SAĞA VİRAJ  ▶':'◀  SOLA VİRAJ',1.1)}}
// Dünya, geniş bir ara tuvale çizilir; sonra satır grupları halinde (parçalı eğik kesim) kaydırılarak ana tuvale aktarılır.
function beginWorld(){if(wcv&&(wcv.height!==tcv.height||wcv.width!==Math.round((W+2*WM)*DPR)))wcv=null;if(!wcv){wcv=document.createElement('canvas');wcv.width=Math.round((W+2*WM)*DPR);wcv.height=tcv.height;wg=wcv.getContext('2d')}
swap={W};g=wg;W=W+2*WM}
function endWorld(){if(swap){W=swap.W;g=gM;swap=null}}
function composeWorld(){const Hd=tcv.height,Md=Math.round(WM*DPR),sH=Math.max(16,Math.round(36*DPR));
g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
const sh=y=>shiftOf(camY+(y/DPR-H*FOCv-shy)/zz)*DPR;
for(let y0=0;y0<Hd;y0+=sH){const y1=Math.min(Hd,y0+sH),s0=sh(y0),s1=sh(y1),k=(s1-s0)/(y1-y0);
g.setTransform(1,0,k,1,-Md+s0-k*y0,0);g.drawImage(wcv,0,y0,wcv.width,y1-y0,0,y0,wcv.width,y1-y0)}
g.setTransform(DPR,0,0,DPR,0,0)}
let state='title',shake=0,best=0,dist=0,bonus=0,score=0,newBest=false,camX=0,camY=0,camZ=1,camLA=0,zz=1,shx=0,shy=0,
overAt=0,crashT=0,paused=false,muted=false,tm=0,combo=0,comboT=0,pop=null,nos=1,nosOn=false,steerSm=0,gear=0,rpm=0,skid=false,
nb=0,night=0,coins=[],cn=0,topV=0,mile=0,skin=0,garageHit=[],garageStartHit=null;
// v2.3: gaz modu (0 basılı • 1 otomatik • 2 kilitli), otomatik mesafe freni, arkadan çarpma savrulması
let gasOn=false,lockGas=false,gasPrev=false,gasMode=0,assistBr=false;
const gasEl=document.getElementById('gas'),frEl=document.getElementById('fr');
// Polis takibi, çarpma, görev ve bazuka durumu
const PC=CFG.police,MC=CFG.mission;
const HC=CFG.heli,helis=[],hbul=[];let heat=0,chaseT=0,heliCd=0,hpRegen=0,heliAlert=0,lastShooter='cop';
let hp=PC.hp,cop=null,copSt='chase',copFireT=0,copPh=0,copShots=0,copShotT=0,copLockX=0,copFar=0,copTail=0,muzzle=0,bullets=[],rings=[],hurt=0,flare=0,copMode=false,
ambulanceMode=false,medMission=0,medGoal=0,medUnload=0,medLane=0,medHospital=0,medTrips=0,ambulanceModeUnused=false,fug=null,fugT=0,fugLvl=0,fugSpawnT=0,caught=0,rockets=[],rockCd=0,tsNow=1,grayNow=0,focus=0,rtm=0,exploded=false,overMsg='KAZA!',overNote='',padFire=false,bombTruck=null,bombChaser=null,bombEventCd=0,bombGray=0,bombShock=0,bombRipple=0,cyclists=[],cyclistWaveCd=42,rampJump=null,rampEventCd=0,rampSafeT=0,rampLandT=0,rockSlow=0,rockHold=0,rockHit=0,bombEta=-1,riverBridges=[],nextBridgeDist=1200,riverBridgeSerial=0;
// Kayıtlar (tarayıcı belleği)
try{best=+localStorage.getItem('ar_best')||0;cn=Math.max(0,Math.floor(+localStorage.getItem('ar_gold')||0));const sv=localStorage.getItem('ar_car');skin=sv!==null?clamp(+sv||0,0,Sprites.garageCars.length-1):0;muted=localStorage.getItem('ar_mute')=='1'}catch(e){}
const saveGold=()=>{try{localStorage.setItem('ar_gold',cn)}catch(e){}};
window.ARGold={get:()=>cn,add:n=>{n=Math.floor(+n)||0;if(n>0){cn+=n;saveGold()}}};
// ---------- Altın harcama noktaları (v3.13): garaj kilitleri ve DEVAM ET ----------
const SH=CFG.shop||{on:false,price:{}},RV=CFG.revive||{on:false};let owned={},reviveN=0,garMsg='',garMsgT=0;
try{const o=JSON.parse(localStorage.getItem('ar_own')||'[]');if(Array.isArray(o))o.forEach(n=>{owned[n]=1})}catch(e){}
const carPrice=i=>{const c=Sprites.garageCars[i];return SH.on&&c&&SH.price[c.name]||0};
const isLocked=i=>{const p=carPrice(i);return p>0&&!owned[Sprites.garageCars[i].name]};
if(isLocked(skin)){let k=0;while(k<Sprites.garageCars.length-1&&isLocked(k))k++;skin=k}
function tryBuyCar(){
  const i=skin,p=carPrice(i);if(!isLocked(i))return true;
  if(cn<p){garMsg='ALTIN YETERSİZ  '+cn+' / '+p+'  •  FN ile altın al';garMsgT=performance.now();SET.open();return false}
  cn-=p;saveGold();owned[Sprites.garageCars[i].name]=1;try{localStorage.setItem('ar_own',JSON.stringify(Object.keys(owned)))}catch(e){}
  garMsg='KİLİT AÇILDI!  -'+p+' ALTIN';garMsgT=performance.now();vib(30);tone('triangle',520,900,.25,.07);return true}
const reviveCost=()=>RV.cost+RV.step*reviveN;
const canRevive=()=>!!RV.on&&state==='over'&&reviveN<RV.max&&overMsg!=='GÖREV TAMAMLANDI!';
function doRevive(){
  if(!canRevive())return false;const c=reviveCost();
  if(cn<c){SET.open();return false}
  cn-=c;saveGold();reviveN++;
  state='play';crashT=0;exploded=false;overMsg='KAZA!';overNote='';newBest=false;
  car.spin=0;car.ang=car.yaw=0;car.vx=0;car.fl=0;car.damage=0;car.v=Math.max(300,car.stats.topSpeed*.35);
  hp=PC.hp;hurt=0;cop=null;heat=0;chaseT=0;heliCd=0;heliAlert=0;helis.length=0;hbul.length=0;bullets.length=0;rings.length=0;
  bombTruck=bombChaser=null;rampJump=null;tsNow=1;grayNow=0;shake=0;friendsReset();
  npcs=npcs.filter(n=>!n.isBombHauler&&!n.isBombChaser&&Math.abs(n.y-car.y)>900);
  car.x=laneX(clamp(Math.round((car.x+half)/L-.5),0,CFG.lanes-1));
  rampSafeT=RV.safe;clearInput();resumeT=1.5;say('DEVAM!  -'+c+' ALTIN',2.2);tone('triangle',380,880,.3,.07);return true}
function lockIcon(x,y,s){g.save();g.translate(x,y);g.fillStyle='#ffd84a';g.strokeStyle='#ffd84a';g.lineWidth=Math.max(2,s*.16);g.beginPath();g.roundRect(-s*.55,-s*.1,s*1.1,s*.85,s*.14);g.fill();g.beginPath();g.arc(0,-s*.1,s*.34,Math.PI,0);g.stroke();g.fillStyle='#1a1a1a';g.beginPath();g.arc(0,s*.3,s*.1,0,7);g.fill();g.restore()}

const saveMute=()=>{try{localStorage.setItem('ar_mute',muted?1:0)}catch(e){}};
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
function applyCarSkin(o){const m=Sprites.garageCars[skin]||Sprites.garageCars[0];o.s=m.sprite;o.gar=m;o.stats=m.stats||Sprites.garageCars[0].stats;o.sound=o.stats.sound;copMode=!!m.cop;ambulanceMode=false;o.w=m.sprite.width/2-8;o.h=m.sprite.height/2-8;calcGears()}
function setSkin(i){const old=skin;skin=(i+Sprites.garageCars.length)%Sprites.garageCars.length;if(skin!==old){swapDir=i>=old?1:-1;swapAt=performance.now()}if(car)applyCarSkin(car);try{localStorage.setItem('ar_car',skin)}catch(e){}}
function calcGears(){if(!car||!car.stats)return;const vmax=car.stats.topSpeed,prev=gear;gear=0;while(gear<4&&car.v>=vmax*GEAR_R[gear+1])gear++;rpm=clamp((car.v-vmax*GEAR_R[gear])/(vmax*(GEAR_R[gear+1]-GEAR_R[gear])),0,1);if(state==='play'&&lastGear>=0&&gear!==lastGear&&car.v>170){shiftDrop=.16;shiftSnd(gear>lastGear,car.sound||{})}lastGear=gear}
function startGame(){if(isLocked(skin)){tryBuyCar();return}state='play';lastGear=-1;shiftDrop=0;lockGas=false;gasPrev=false;car.v=260;clearInput();missionInit();if(copMode)say('GÖREV: KAÇAK ARACI YAKALA!',3);else if(ambulanceMode){medMission=1;medTrips=0;medGoal=1800;medUnload=0;medLane=2;say('112 GÖREVİ: HASTAYI HASTANEYE YETİŞTİR!',4)}}
// Menü/duraklatma durumu, otomatik kalite ve yardımcılar
let resumeT=0,pressId=null,pressAt=0,swapAt=0,swapDir=1,titleAt=performance.now(),pauseAt=0,ovHit=[],pauseHit=[],arrowHit=[],tSwipe=null,perfN=0,perfSum=0,perfWait=1.5,lastDraw=0,booted=false,lastUI='';
const press=id=>{pressId=id;pressAt=performance.now();vib(8)},pressed=id=>pressId===id&&performance.now()-pressAt<150;
function setPause(p){if(p){if(!paused)pauseAt=performance.now();paused=true;resumeT=0}else if(paused){paused=false;resumeT=1.5;clearInput()}}
const togglePause=()=>setPause(!paused);
function toTitle(){reset();state='title';car.v=0;paused=false;resumeT=0;titleAt=performance.now()}
function pauseAct(i){if(i===0)setPause(false);else if(i===1){reset();resumeT=1.5}else if(i===2)toTitle();else if(i===3)openSettings();else{muted=!muted;saveMute()}}
function openSettings(){if((state=='play'||state=='crash')&&!paused)setPause(true);SET.open()}
function setQuality(n){QL=Math.max(0,Math.min(3,n));try{localStorage.setItem('ar_q',QL)}catch(e){}perfWait=2;resize(true);say('GRAFİK KALİTESİ OTOMATİK AYARLANDI',2)}
// Görünür yol uzunluğuna göre trafik doğum mesafesi (uzun telefonlarda araçlar ekranın içinde belirmesin)
function spawnAhead(){return clamp(H*.66/(S*.75)+300,1000,1700)}

// ---------- Ses (WebAudio, dosyasız): motor + vites, rüzgâr, nitro, fren, kaza ----------
let AC,eo,eo2,esub,ef,eg,nf,ng,so,sg,audUnl=0,ho,hf,hg,hl,hlg;
function audioInit(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();
  eo=AC.createOscillator();eo2=AC.createOscillator();esub=AC.createOscillator();ef=AC.createBiquadFilter();eg=AC.createGain();eo.type='sawtooth';eo2.type='triangle';esub.type='sine';ef.type='lowpass';ef.Q.value=1.15;eg.gain.value=0;
  const mix=AC.createGain();mix.gain.value=.72;eo.connect(mix);eo2.connect(mix);esub.connect(mix);mix.connect(ef);ef.connect(eg);eg.connect(AC.destination);eo.start();eo2.start();esub.start();so=AC.createOscillator();so.type='triangle';sg=AC.createGain();sg.gain.value=0;so.connect(sg);sg.connect(AC.destination);so.start();
  ho=AC.createOscillator();ho.type='sawtooth';ho.frequency.value=44;hf=AC.createBiquadFilter();hf.type='lowpass';hf.frequency.value=240;hg=AC.createGain();hg.gain.value=0;hl=AC.createOscillator();hl.type='sine';hl.frequency.value=19;hlg=AC.createGain();hlg.gain.value=0;hl.connect(hlg);hlg.connect(hg.gain);ho.connect(hf);hf.connect(hg);hg.connect(AC.destination);ho.start();hl.start();
  const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;nf=AC.createBiquadFilter();nf.type='bandpass';ng=AC.createGain();ng.gain.value=0;s.connect(nf);nf.connect(ng);ng.connect(AC.destination);s.start();
  }if(AC&&AC.state!=='running'&&AC.resume){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}
  if(AC&&!audUnl){audUnl=1;const b=AC.createBuffer(1,1,22050),q=AC.createBufferSource();q.buffer=b;q.connect(AC.destination);q.start(0)}}catch(e){AC=null}}
function shiftSnd(up,eng){if(!AC||muted||paused)return;try{const t=AC.currentTime,o=AC.createOscillator(),q=AC.createGain(),f=AC.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(up?170:125,t);o.frequency.exponentialRampToValueAtTime(up?82:65,t+.095);f.type='lowpass';f.frequency.setValueAtTime(850,t);f.frequency.exponentialRampToValueAtTime(260,t+.12);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(.045*(eng.volume||1),t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(f);f.connect(q);q.connect(AC.destination);o.start(t);o.stop(t+.15);tone('square',up?950:680,up?420:300,.045,.018)}catch(e){}}
function sfx(dt){if(!AC||!eg)return;const t=AC.currentTime,on=!paused&&resumeT<=0&&!muted&&state!='over'&&state!='title',drv=state=='play',
thr=drv&&gasOn?1:0,eng=(car&&car.sound)||{wave:'sawtooth',harmonic:'triangle',pitch:1,idle:42,range:100,shift:10,volume:1,filter:1,octave:1.5};
nb*=Math.exp(-dt*5);
shiftDrop=Math.max(0,shiftDrop-dt*2.8);const sl=.6+.4*tsNow,load=thr*(eng.throttle||.75),rough=eng.rough||.08,f=(eng.idle+rpm*eng.range+gear*eng.shift+(nosOn?eng.range*.24:0))*eng.pitch*sl*(1-shiftDrop*(eng.shiftDrop||.16));
eo.type=eng.wave;eo2.type=eng.harmonic;eo.frequency.setTargetAtTime(Math.max(24,f),t,.045);eo2.frequency.setTargetAtTime(Math.max(30,f*eng.octave),t,.04);if(esub)esub.frequency.setTargetAtTime(Math.max(18,f*(eng.sub||.28)),t,.06);ef.frequency.setTargetAtTime((260+rpm*1320+load*520+rough*260)*eng.filter,t,.07);
eg.gain.setTargetAtTime(on?(drv?(eng.volume*(.034+.040*thr+.048*rpm+load*.012)):.013*eng.volume):0,t,.055);
const wind=drv?clamp(car.v/1400,0,1)*.055:0;
ng.gain.setTargetAtTime(on?wind+(nosOn?.13:0)+(skid?.09:0)+nb:0,t,.05);
nf.frequency.setTargetAtTime(skid?1800:nosOn?650:220+car.v*.48,t,.08);
if(so){const sOn=on&&drv&&(cop||(copMode&&fug));sg.gain.setTargetAtTime(sOn?.016:0,t,.08);so.frequency.setTargetAtTime((720+260*Math.sin(t*5.4))*sl,t,.03)}
if(hg){let near=9e9;if(on&&helis.length)for(const h of helis)near=Math.min(near,Math.hypot(h.rx,h.ry));const hv=near<9e9?clamp(1.15-near/950,.25,1)*.075:0;hg.gain.setTargetAtTime(hv,t,.15);hlg.gain.setTargetAtTime(hv,t,.15);ho.frequency.setTargetAtTime(44+(helis.some(h=>h.st==='burst')?5:0),t,.2)}}
function tone(type,f0,f1,dur,vol){if(!AC||muted||paused)return;try{const t=AC.currentTime,o=AC.createOscillator(),q=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
q.gain.setValueAtTime(vol,t);q.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(q);q.connect(AC.destination);o.start(t);o.stop(t+dur+.02)}catch(e){}}
const shot=()=>{tone('square',260,50,.1,.08);nb=Math.max(nb,.06)},warnSnd=()=>{tone('square',520,520,.12,.05);setTimeout(()=>tone('square',390,390,.16,.05),130)},rocketSnd=()=>{tone('sawtooth',110,520,.35,.07);nb=Math.max(nb,.3)};
function blip(){if(!AC||muted||paused)return;try{const t=AC.currentTime,o=AC.createOscillator(),q=AC.createGain();o.type='square';o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(1320,t+.06);
q.gain.setValueAtTime(.06,t);q.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(q);q.connect(AC.destination);o.start(t);o.stop(t+.17)}catch(e){}}

// ---------- Parçacıklar ----------
const pt=o=>{if(P.length<320){o.m=o.l;P.push(o)}};
const smoke=(x,y,a,r)=>pt({x,y,vx:rnd(-12,12),vy:rnd(-6,6),l:rnd(.5,.9),r:r||4,gr:16,a:a||.3,k:0});
const sparks=(x,y,s)=>{for(let i=0;i<6;i++)pt({x,y:y+rnd(-20,20),vx:-s*rnd(20,120),vy:rnd(-260,60)-car.v*.3,l:rnd(.15,.35),k:1})};
function debris(x,y){for(let i=0;i<24;i++)pt({x:x+rnd(-14,14),y:y+rnd(-30,30),vx:rnd(-240,240),vy:rnd(-320,120)-car.v*.3,l:rnd(.5,1.2),k:3,c:i%3?'#2b9bc4':'#d9dcde'});
for(let i=0;i<10;i++)smoke(x+rnd(-12,12),y+rnd(-20,20),.5,8)}

// ---------- Araçlar / trafik ----------
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
let tvN=0;const mkV=(s,x,y,v)=>({tv:/^(red|white|dark|grey|npc)/.test(s)?(tvN=(tvN+1+(Math.random()*5|0))%13):null,k:s,s:Sprites[s],x,y,v,ang:0,yaw:0,vx:0,spin:0,w:Sprites[s].width/2-8,h:Sprites[s].height/2-8,tx:x,nx:x,sig:0,sigT:0,lt:rnd(2,7),nm:0,br:0,damage:0,hc:0});
const TYPES=['red','white','dark','grey','white','truck','truckRed','npcBlue','npcSilver','npcGreen','npcSand','npcWine','npcSilver','npcBlue'];
let car,npcs,spawnT;
const pat={grass:g.createPattern(Sprites.grassTile,'repeat'),road:g.createPattern(Sprites.roadTile,'repeat')};
function reset(){reviveN=0;counterFlow=false;lastGear=-1;shiftDrop=0;cyclists=[];applyCurve();curveSeed();uReset();ovReset();motoCd=rnd(2.5,4.5);helis.length=0;hbul.length=0;heat=0;chaseT=0;heliCd=0;hpRegen=0;heliAlert=0;lastShooter='cop';cyclistWaveCd=rnd(8,14);medMission=0;medGoal=0;medUnload=0;medTrips=0;car=mkV('player',laneX(2),0,260);applyCarSkin(car);npcs=[];coins=[];topV=mile=0;P.length=K.length=0;lk[0]=lk[1]=null;spawnT=0;
state='play';lockGas=false;gasPrev=false;gasOn=false;assistBr=false;dist=bonus=score=0;shake=0;camX=camY=camLA=0;camZ=1;combo=comboT=0;pop=null;nos=1;steerSm=0;crashT=0;paused=false;newBest=false;Kcursor=0;clearInput();
hp=PC.hp;cop=null;bombTruck=bombChaser=null;bombEventCd=0;bombGray=bombShock=bombRipple=0;rampJump=null;rampEventCd=0;rampSafeT=0;rampLandT=0;riverBridges.length=0;nextBridgeDist=rnd(1050,1450);riverBridgeSerial=0;copSt='chase';bullets.length=0;rings.length=0;hurt=flare=muzzle=0;exploded=false;overMsg='KAZA!';overNote='';tsNow=1;grayNow=0;focus=0;rockSlow=rockHold=rockHit=0;bombEta=-1;missionInit();friendsReset();
for(let i=0;i<6;i++)spawn(-300-i*260,false)}
function spawn(y,fast){const lv=Math.min(1,dist/8000),x=laneX((Math.random()*CFG.lanes)|0);
if(nearBridge(y,150)||npcs.some(n=>Math.abs(n.x-x)<L*.6&&Math.abs(n.y-y)<260))return;
const rareBomb=!bombTruck&&!bombChaser&&bombEventCd<=0&&!fast&&Math.random()<.012;const rampSpawn=!rampJump&&rampEventCd<=0&&!fast&&!rareBomb&&Math.random()<.082;const k=rareBomb?'bombTruck':rampSpawn?'rampTruck':(Math.random()<.045&&Sprites.ambulance?'ambulance':Math.random()<.07?'taxi':TYPES[(Math.random()*TYPES.length)|0]),n=mkV(k,x,y,fast?rnd(600,750)+lv*150:rnd(200,520)+lv*140);
if(k==='ambulance')n.v*=1.12;if(k.startsWith('truck')||k==='bombTruck'||k==='rampTruck'){n.v*=.8;n.lt=1e9}if(k==='rampTruck'){n.v=Math.min(n.v,300);n.isRampTruck=true;n.rampHeight=[.55,1,1.35][(Math.random()*3)|0];n.s=n.rampHeight<.8?Sprites.rampTruckLow:n.rampHeight>1.2?Sprites.rampTruckHigh:Sprites.rampTruck;n.w=n.s.width/2-8;n.h=n.s.height/2-8;rampEventCd=11}if(k==='bombTruck'){n.v=Math.min(n.v,310);n.isBombHauler=true;n.w=Sprites.bombTruck.width/2-8;n.h=Sprites.bombTruck.height/2-8;n.y=car.y-Math.min(2150,spawnAhead()+560+Math.random()*180);if(nearBridge(n.y,260))return;bombTruck=n}npcs.push(n)}
function spawnCoins(y){const x=laneX((Math.random()*CFG.lanes)|0),n=4+((Math.random()*4)|0);
if(nearBridge(y,220)||npcs.some(b=>Math.abs(b.x-x)<L*.6&&Math.abs(b.y-y)<400))return;for(let i=0;i<n;i++)coins.push({x,y:y-i*64,t:Math.random()*6})}
// Trafik yapay zekası: öndekini takip, sinyal verip şerit değiştirme
function npcAI(n,dt){n.br=Math.max(0,n.br-dt);n.hc=Math.max(0,n.hc-dt);
if(n.sig){n.sigT-=dt;if(n.sigT<=0){n.tx=n.nx;n.sig=0;n.lt=rnd(5,12)}}
else{n.lt-=dt;if(n.lt<=0){n.lt=rnd(3,8);const d=Math.random()<.5?-1:1,li=Math.round((n.tx+half)/L-.5)+d;
if(li>=0&&li<CFG.lanes){const nx=laneX(li);
if(!cyclists.some(c=>!c.down&&Math.abs(c.x-nx)<L*.62&&Math.abs(c.y-n.y)<n.h/2+190)&&!npcs.some(b=>b!==n&&Math.abs(b.x-nx)<L*.6&&Math.abs(b.y-n.y)<(b.h+n.h)/2+130)&&!(Math.abs(car.x-nx)<L*.6&&Math.abs(car.y-n.y)<300)&&!(fug&&Math.abs(fug.x-nx)<L*.6&&Math.abs(fug.y-n.y)<260)&&!(cop&&Math.abs(cop.x-nx)<L*.6&&Math.abs(cop.y-n.y)<300)){n.sig=d;n.nx=nx;n.sigT=.9}}}}
if(!n.wrecked&&!n.isBombChaser&&!n.isBombHauler&&!n.bridgeAirborne&&!nearBridge(n.y,160)&&Math.random()<dt*.0018&&n.v>500){n.wrecked=true;n.damage=4;n.wreckT=0;n.wreckSpin=rnd(-7,7);n.vx=rnd(-150,150);say('TRAFİK KAZASI!',1.4)}if(!n.wrecked&&!n.isBombChaser&&!n.isBombHauler&&Math.random()<dt*.012&&n.v<760){n.v+=rnd(90,210);n.fastOvertake=true}
// Bisikletli de trafiktir: aynı şeritte önünde gidiyorsa araç hız kesip takip mesafesi bırakır.
let rider=null,riderGap=1e9;
for(const c of cyclists){if(c.down||c.stopped||c.y>=n.y)continue;const gap=n.y-c.y;if(gap<=0||gap>250)continue;if(Math.min(Math.abs(c.x-n.tx),Math.abs(c.x-n.x))>L*.46)continue;if(gap<riderGap){rider=c;riderGap=gap}}
if(rider){const follow=Math.max(135,rider.v-(riderGap<95?24:12));n.v+=clamp(follow-n.v,-950*dt,260*dt);n.br=Math.max(n.br,riderGap<100?.72:.34)}
n.x+=(n.tx-n.x)*Math.min(1,dt*2.4);n.ang=clamp((n.tx-n.x)*.011,-.22,.22)}

function clearInput(){for(const k in keys)keys[k]=0;TC.reset()}
function pad(){const o={steer:0,gas:0,brake:0,nos:0,fire:0};try{const list=navigator.getGamepads&&navigator.getGamepads(),p=list&&(list[0]||list[1]||list[2]||list[3]);
if(p){const ax=p.axes[0]||0,b=i=>!!(p.buttons[i]&&p.buttons[i].pressed);o.steer=Math.abs(ax)>.12?ax:0;o.gas=b(7)||b(0);o.brake=b(6)||b(1);o.nos=b(5)||b(2);o.fire=b(3)||b(4)}}catch(e){}return o}
function crash(n){state='crash';crashT=0;shake=1;car.spin=(Math.random()<.5?-1:1)*(3+car.v/260);car.vx+=(n?(car.x>=n.x?1:-1):(Math.random()<.5?-1:1))*240;if(n){n.v*=.5;n.damage=3}
debris(car.x,car.y);nb=.7;combo=0;comboT=0;clearInput();vib(220)}
function finish(){state='over';overAt=performance.now();pop=null;shake=0;score=Math.max(0,dist+bonus);newBest=score>best;
if(newBest){best=score;try{localStorage.setItem('ar_best',best)}catch(e){}}}
function skidMarks(on){if(!on){lk[0]=lk[1]=null;return}
const c=Math.cos(car.yaw),s=Math.sin(car.yaw),oy=car.h*.3;
for(let i=0;i<2;i++){const ox=(i?1:-1)*car.w*.34,x=car.x+ox*c-oy*s,y=car.y+ox*s+oy*c;if(lk[i]){const seg=[lk[i][0],lk[i][1],x,y];if(K.length<600)K.push(seg);else{K[Kcursor]=seg;Kcursor=(Kcursor+1)%600}}lk[i]=[x,y]}}

// ---------- Çarpma eşikleri, polis takibi, kaçak araç ve bazuka ----------
const say=(s,t)=>{t=t||1.6;pop={t,m:t,s}};
// Nadir bisikletçi konvoyu: 10-20 kişi, en sağ şeritte 120 km/sa
function spawnCyclistWave(){
  if(cyclists.length)return;
  // Grup ekranın üst kenarının hemen dışında doğar; oyuncu yavaşsa bile ekrandan kaçıp gitmesin diye hızı oyuncuya göre ayarlanır.
  const count=8+((Math.random()*8)|0),x=laneX(CFG.lanes-1),base=car.y-spawnAhead()+60,vMax=Math.max(220,Math.min(rnd(470,580),car.v*.7));
  for(let i=0;i<count;i++){if(inGap(base-i*92,96))continue;const riderV=vMax*rnd(.94,1.04);cyclists.push({x:x+rnd(-5,5),y:base-i*92,v:riderV,cruiseV:riderV,gender:Math.random()<.5?'female':'male',hair:Math.random()<.5?'pony':'bun',variant:i%4,phase:Math.random()*6.28,lean:rnd(-.035,.035),targetX:x,evading:false,stopped:false,escapeT:0,passCd:rnd(1,4),passing:0,passState:0,passLeader:null});}
  cyclistWaveCd=rnd(16,30);
}
let cyHitCd=0;
function cyKnock(c,k){
  c.down=true;c.stopped=true;c.evading=false;c.passing=0;c.fallT=0;c.norm=false;c.injured=Math.random()<.6;
  c.sy=-Math.max(150,car.v*.5*k+c.v*.35);c.v=0;c.tx=nearBridge(c.y,80)?half-16:lim+rnd(34,64);c.lean0=c.lean;
  const dir=Math.random()<.5?-1:1;c.finalRot=dir*rnd(1.35,1.7)+dir*6.2832;c.restRot=c.finalRot-dir*6.2832;
  for(let i=0;i<7;i++)smoke(c.x+rnd(-8,8),c.y+rnd(-8,8),.35,3);
}
function cyclistCrash(c){
  const rel=Math.abs(car.v-c.v);cyHitCd=.9;
  if(rel<50){c.x+=Math.sign(c.x-car.x||1)*7;c.lean+=.25;car.v*=.97;shake=Math.max(shake,.15);vib(30);return}
  const k=clamp(rel/300,.4,1.3),d=Math.abs(car.x-c.x)>4?Math.sign(car.x-c.x):(car.x>0?-1:1);
  car.fd=d;car.fl=CFG.rear.time*(.7+.4*k);car.vx+=d*CFG.rear.push*k*1.1;car.v*=1-.16*k;
  shake=Math.max(shake,.6*k);vib(110);nb=Math.max(nb,.3);car.damage=Math.min(2,car.damage+1);
  sparks(car.x,car.y-car.h*.3,d);
  cyKnock(c,k);
  for(const o of cyclists){if(o===c||o.down||o.bj)continue;
    if(Math.abs(o.y-c.y)<130&&Math.abs(o.x-c.x)<60){if(Math.random()<.55)cyKnock(o,k*.8);else{o.lean+=rnd(-.4,.4);o.v*=.85}}}
  medHit(c);
  say('BİSİKLETÇİYE ÇARPTIN!  SAVRULDUN',2);
}
function cyFallen(c,dt){
  c.fallT+=dt;const u=Math.min(1,c.fallT/1),e=1-Math.pow(1-u,3);
  if(c.fallT<1){c.lean=c.lean0+(c.finalRot-c.lean0)*e}
  else if(!c.norm){c.lean=c.restRot;c.norm=true}
  c.y+=c.sy*dt;c.sy*=Math.max(0,1-dt*2.4);c.x+=(c.tx-c.x)*Math.min(1,dt*2.4);
  if(!c.injured&&c.fallT>2.8){c.lean+=(0-c.lean)*Math.min(1,dt*5);if(Math.abs(c.lean)<.03){c.lean=0;c.down=false;c.stopped=true}}
}
function drawInjured(c){
  if(c.fallT<.8)return;const p=.75+.25*Math.sin(tm*6+c.phase);
  g.save();g.translate(c.x+15,c.y-6);g.scale(p,p);
  g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(0,0,6.5,0,7);g.fill();
  g.fillStyle='#d62828';g.fillRect(-1.6,-4.2,3.2,8.4);g.fillRect(-4.2,-1.6,8.4,3.2);g.restore();
}
function cyclistLaneClear(c,x,ahead,behind){
  for(const n of npcs){if(n.wrecked||n.bridgeAirborne)continue;const lateral=Math.min(Math.abs(n.x-x),Math.abs((n.tx??n.x)-x));if(lateral<(n.w||40)*.5+14&&n.y>c.y-ahead&&n.y<c.y+behind)return false}
  for(const other of cyclists){if(other===c||other.down)continue;if(Math.abs(other.x-x)<28&&other.y>c.y-ahead&&other.y<c.y+behind)return false}
  return true;
}
function cyclistLeaderAhead(c){
  let best=null,bestGap=1e9;
  const consider=o=>{if(!o||o===c||o.down||o.stopped||o.wrecked||o.bridgeAirborne)return;const gap=c.y-o.y;if(gap<=10||gap>240||o.v>=c.v-24)return;if(Math.abs(o.x-c.x)>L*.46)return;if(gap<bestGap){best=o;bestGap=gap}};
  for(const o of cyclists)consider(o);
  for(const o of npcs)consider(o);
  return best;
}
function updateCyclists(dt){
  cyclistWaveCd-=dt;
  if(cyclistWaveCd<=0&&cyclists.length===0&&state==='play'&&car.v>260)spawnCyclistWave();
  // Bisikletli oyuncuyla çarpışabilir; diğer trafik araçları ise bisikletliyi takip eder.
  cyHitCd=Math.max(0,cyHitCd-dt);
  if(state==='play'&&cyHitCd<=0&&!(rampJump&&!rampJump.landed))for(const c of cyclists){if(c.down||c.bj)continue;if(Math.abs(c.x-car.x)<car.w/2+8&&Math.abs(c.y-car.y)<car.h/2+20){cyclistCrash(c);break}}
  const rightX=laneX(CFG.lanes-1),passX=laneX(Math.max(0,CFG.lanes-2));
  for(const c of cyclists){
    if(c.down){cyFallen(c,dt);continue}
    if(!c.stopped)updateBridgeJump(c,26,230);
    c.phase+=dt*(c.stopped?0:10+(c.v-600)*.018);c.rot=(c.rot||0)+(c.stopped?0:c.v*dt);c.passCd-=dt;
    if(c.passState===1){
      const leader=c.passLeader;
      if(!leader||leader.down||leader.wrecked||c.y<leader.y-90){
        if(cyclistLaneClear(c,rightX,75,75)){c.passState=2;c.targetX=rightX}
      }
    }else if(c.passState===2&&Math.abs(c.x-rightX)<5){
      c.passState=0;c.passLeader=null;c.passCd=rnd(2.5,5);
    }
    if(c.passState===0){
      const leader=cyclistLeaderAhead(c);
      if(leader){
        if(c.passCd<=0&&!c.bj&&!nearBridge(c.y,340)&&cyclistLaneClear(c,passX,230,280)){
          c.passState=1;c.passLeader=leader;c.targetX=passX;c.passCd=rnd(1.3,2.1);
        }else c.v+=clamp(Math.max(145,leader.v-14)-c.v,-380*dt,220*dt);
      }else c.v+=clamp(c.cruiseV-c.v,-200*dt,150*dt);
    }else c.v+=clamp(c.cruiseV-c.v,-180*dt,130*dt);
    if(c.evading&&!c.stopped){c.escapeT+=dt;c.x+=(c.targetX-c.x)*Math.min(1,dt*2.8);c.lean+=(.16-c.lean)*Math.min(1,dt*3);if(Math.abs(c.targetX-c.x)<5||c.escapeT>2.8){c.x=c.targetX;c.stopped=true;c.v=0;c.lean=0;}}
    else if(!c.stopped){c.y-=c.v*dt;c.x+=(c.targetX-c.x)*Math.min(1,dt*2.2);const lean=Math.sign(c.targetX-c.x)*.13;c.lean+=(lean+Math.sin(c.phase*.35)*.018-c.lean)*Math.min(1,dt*2.4);}
  }
  let w=0;for(const c of cyclists)if(Math.abs(c.y-car.y)<3200)cyclists[w++]=c;cyclists.length=w;
}
// ---------- Nehir, açılır köprü ve gemi (v2.9.7) ----------
// RV_W: nehrin yarı genişliği • RV_G: açık köprü boşluğunun yarı yüksekliği (gemi buradan geçer)
// RV_J: rampanın boşluğa uzaklığı • RV_D: köprü güvertesinin merkezden uzunluğu
const RV_W=250,RV_G=88,RV_J=74,RV_D=284;
const nearBridge=(y,m)=>{for(const b of riverBridges)if(Math.abs(y-b.centerY)<RV_W+(m||0))return true;return false};
const inGap=(y,m)=>{for(const b of riverBridges)if(Math.abs(y-b.centerY)<RV_G+(m||0))return true;return false};
// Gemi zamana bağlı yüzer: oyuncu köprüye geldiği anda açıklığın ortasına denk gelecek şekilde başlatılır
const shipX=b=>b.x0+b.dir*b.spd*(tm-b.t0);
function scheduleRiverBridges(){
  while(dist>=nextBridgeDist-260){
    while(uClash(nextBridgeDist)||ovClash(nextBridgeDist))nextBridgeDist+=500;
    const d=nextBridgeDist,cy=-d*10,dir=Math.random()<.5?-1:1,spd=rnd(44,66),eta=clamp((car.y-cy)/Math.max(car.v,380),2,9);
    riverBridges.push({id:++riverBridgeSerial,distance:d,centerY:cy,dir,spd,type:(Math.random()*Sprites.ships.length)|0,t0:tm,x0:rnd(-80,80)-dir*spd*eta,playerUsed:false});
    nextBridgeDist+=rnd(4800,6400);
  }
  let keep=0;for(const b of riverBridges)if(dist<=b.distance+300)riverBridges[keep++]=b;riverBridges.length=keep;
}
// Köprü atlayışı konuma göre yürür: rampaya gelen araç (trafik, polis, kaçak araç, bisikletli) havalanır ve
// boşluğun ötesine inene kadar havada kalır. Havada fren yapsa da suya düşmez.
const bjLand=(b,hh)=>b.centerY-RV_G-26-hh;
function updateBridgeJump(o,hh,minV){
  if(o.bj){if(o.y<=o.bj.y1){o.bj=null;o.bridgeAirborne=false}else o.v=Math.max(o.v,minV);return}
  if(o.wrecked)return;
  for(const b of riverBridges){
    if(o.bjId===b.id)continue;
    const y1=bjLand(b,hh);
    if(o.y-hh<=b.centerY+RV_G+RV_J&&o.y>y1){o.bjId=b.id;o.bj={y0:o.y,y1};o.bridgeAirborne=true;o.v=Math.max(o.v,minV);break}
  }
}
const bjLift=o=>{const j=o&&o.bj;if(!j)return 0;const p=clamp((j.y0-o.y)/Math.max(1,j.y0-j.y1),0,1);return Math.pow(Math.max(0,Math.sin(p*Math.PI)),.8)};
function updateBridgeTraffic(dt){
  for(const n of npcs){
    if(n.wrecked){if(n.bj){n.bj=null;n.bridgeAirborne=false}continue}
    updateBridgeJump(n,n.h/2,330);
  }
  if(fug)updateBridgeJump(fug,fug.h/2,330);
  if(cop)updateBridgeJump(cop,cop.h/2,330);
  // Kaza yapmış araç açık boşluğa düştüyse suya gömülür (yolda suyun üstünde enkaz kalmaz)
  for(let i=npcs.length-1;i>=0;i--){const n=npcs[i];if(n.wrecked&&inGap(n.y,6)){for(let k=0;k<6;k++)smoke(n.x+rnd(-10,10),n.y+rnd(-10,10),.4,7);npcs.splice(i,1)}}
}
// ---------- Bisikletçi çizimi (yukarıdan görünüm): ince tekerlekler, dönen pedallar, bacak/diz hareketi ----------
const CY_JERSEY=[['#d7263d','#ffffff'],['#1f6fd0','#ffe14a'],['#1fa86a','#ffffff'],['#f28a1c','#1f2630'],['#7a4fd1','#ffffff'],['#f4f4f2','#d7263d'],['#13a9b8','#ffffff'],['#e8c71a','#1f2630']],
CY_SKIN=['#f0c7a8','#e0b08c','#c98f68','#a5714d','#80523a'],CY_HAIR=['#2b1d17','#4a3125','#6b4a2f','#b07a3c','#1c1c1f'],CY_FRAME=['#1d2229','#c0392b','#1b6ec2','#e4e8ea','#2f8f5b','#e08a1e','#7a4fd1'];
function cyLimb(x1,y1,x2,y2,w,col){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function drawCyclist(c){
  if(!c.pal){c.pal=CY_JERSEY[(Math.random()*CY_JERSEY.length)|0];c.skin=CY_SKIN[(Math.random()*CY_SKIN.length)|0];c.hairC=CY_HAIR[(Math.random()*CY_HAIR.length)|0];c.frameC=CY_FRAME[(Math.random()*CY_FRAME.length)|0]}
  const air=bjLift(c),lift=air*46/zz;
  if(air>0){g.save();g.globalAlpha=.3*(1-.45*air);g.fillStyle='#000';g.beginPath();g.ellipse(c.x+3,c.y+1,8*(1+air*.4),27*(1+air*.2),c.lean||0,0,Math.PI*2);g.fill();g.restore()}
  const jc=c.pal[0],ac=c.pal[1],moving=!c.stopped,ph=c.phase,R=5,bbY=4.5,hipY=7.2,
  pz0=Math.sin(ph),pz1=-pz0,py0=bbY-R*Math.cos(ph),py1=bbY+R*Math.cos(ph);
  g.save();g.translate(c.x,c.y-lift);g.scale(1.16,1.16);g.rotate(c.lean+(moving?Math.sin(ph*.18)*.012:0));g.lineCap='round';g.lineJoin='round';
  // yumuşak gölge
  if(!air){g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.ellipse(4.4,2,8.2,26.5,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(3,1,7.2,25,0,0,Math.PI*2);g.fill()}
  // tekerlekler: yukarıdan bakınca ince lastik şeritleri; lastik tırtılları gidiş hızıyla akar
  const tick=((c.rot||0)*.22)%6;
  for(const wy of[-17,17]){
    g.fillStyle='#10151b';g.beginPath();g.roundRect(-1.8,wy-9.5,3.6,19,1.8);g.fill();
    g.strokeStyle='rgba(185,200,212,.5)';g.lineWidth=.9;g.beginPath();g.moveTo(0,wy-8);g.lineTo(0,wy+8);g.stroke();
    g.strokeStyle='rgba(110,125,138,.7)';g.lineWidth=.8;g.beginPath();
    for(let k=-1;k<3;k++){const ty=wy-9+tick+k*6;if(ty>wy-9&&ty<wy+9){g.moveTo(-1.8,ty);g.lineTo(1.8,ty)}}
    g.stroke()}
  // çatal, arka çatal ve ana kadro
  g.strokeStyle='#2a323b';g.lineWidth=1.3;g.beginPath();g.moveTo(-2,-17);g.lineTo(-1,-9.5);g.moveTo(2,-17);g.lineTo(1,-9.5);g.moveTo(-2,17);g.lineTo(-1,5);g.moveTo(2,17);g.lineTo(1,5);g.stroke();
  g.strokeStyle=c.frameC;g.lineWidth=2.5;g.beginPath();g.moveTo(0,-10);g.lineTo(0,6);g.stroke();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(-.6,-9);g.lineTo(-.6,5);g.stroke();
  g.fillStyle='#dfe9ec';g.beginPath();g.roundRect(-1.1,-4.8,2.2,4.6,1);g.fill();g.fillStyle='#e0412f';g.fillRect(-1.1,-5.4,2.2,1.3);
  g.fillStyle='#ff3b30';g.fillRect(-1,24.8,2,2.4);g.fillStyle='rgba(255,59,48,.35)';g.fillRect(-2,24.2,4,3.6);
  // gidon (damper) ve gidon başı
  g.strokeStyle='#1d2229';g.lineWidth=1.8;g.beginPath();g.moveTo(-7.4,-10);g.lineTo(-7.4,-12.4);g.lineTo(7.4,-12.4);g.lineTo(7.4,-10);g.stroke();
  g.lineWidth=1.6;g.beginPath();g.moveTo(0,-10);g.lineTo(0,-12.4);g.stroke();
  // sele
  g.fillStyle='#1b1f26';g.beginPath();g.ellipse(0,7.6,2.4,3.6,0,0,Math.PI*2);g.fill();
  // pedal kolları ve pedallar (ileri-geri dönüyor)
  cyLimb(-2,bbY,-4.6,py0,1.3,'#3a444f');cyLimb(2,bbY,4.6,py1,1.3,'#3a444f');
  g.fillStyle='#161b21';g.fillRect(-6.3,py0-1.1,3.4,2.2);g.fillRect(2.9,py1-1.1,3.4,2.2);
  // bacaklar: yüksekteki pedal tarafı üstte çizilir; diz pedal yükseldikçe öne ve dışa açılır
  const first=pz0<pz1?0:1;
  for(let n=0;n<2;n++){
    const i=n?1-first:first,s=i?1:-1,z=i?pz1:pz0,fy=(i?py1:py0)-.3,zp=Math.max(0,z),
    hx=s*3,fx=s*4.6,kx=(hx+fx)/2+s*(2.6+1.8*zp),ky=(hipY+fy)/2-1.6-2.4*zp;
    cyLimb(hx,hipY,kx,ky,3.9,'#1e2832');
    cyLimb(kx,ky,fx,fy,2.5,c.skin);
    g.fillStyle=c.skin;g.beginPath();g.arc(kx,ky,1.5,0,Math.PI*2);g.fill();
    const fs=1+.14*z;g.fillStyle='#f1f3f5';g.beginPath();g.ellipse(fx,fy-.4,1.8*fs,3.1*fs,0,0,Math.PI*2);g.fill();
    g.fillStyle='rgba(0,0,0,.28)';g.fillRect(fx-1.1,fy+1.1,2.2,.8)}
  // gövde, kollar ve kafa: pedal ritmiyle hafifçe sallanır
  g.save();g.translate(0,7);g.rotate(moving?pz0*.05:0);g.translate(0,-7);
  g.fillStyle=jc;g.beginPath();g.moveTo(-3.7,8.2);g.quadraticCurveTo(-6.3,2,-6.7,-3);g.quadraticCurveTo(0,-6.6,6.7,-3);g.quadraticCurveTo(6.3,2,3.7,8.2);g.quadraticCurveTo(0,10,-3.7,8.2);g.fill();
  g.fillStyle=ac;g.fillRect(-6.1,-2.4,12.2,1.8);
  if(c.variant%4===1){g.fillStyle='rgba(22,28,36,.88)';g.beginPath();g.roundRect(-3.7,-.4,7.4,9,2.4);g.fill();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.7;g.beginPath();g.moveTo(-3.7,2);g.lineTo(3.7,2);g.stroke()}
  g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.8;g.beginPath();g.moveTo(-6.7,-3);g.quadraticCurveTo(0,-6.6,6.7,-3);g.stroke();
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-3.6,3.4,2.2,2.6);g.fillRect(-1.1,3.4,2.2,2.6);g.fillRect(1.4,3.4,2.2,2.6);
  g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=.7;g.beginPath();g.moveTo(0,-2);g.lineTo(0,8.4);g.stroke();
  for(const s of[-1,1]){
    const sx=s*6.2,sy=-3.2,ex=s*7.6,ey=-7.2,hx=s*6.3,hy=-11.6;
    cyLimb(sx,sy,ex,ey,3.4,jc);cyLimb(ex,ey,hx,hy,2.5,c.skin);
    g.fillStyle='#1b2128';g.beginPath();g.arc(hx,hy,1.8,0,Math.PI*2);g.fill()}
  // saç (kask arkasından görünür): kadınlarda at kuyruğu ya da topuz
  g.fillStyle=c.hairC;
  if(c.gender==='female'){
    if(c.hair==='pony'){const sw=(moving?Math.sin(ph*.5):0)*1.6;g.beginPath();g.moveTo(-1.3,-5.2);g.quadraticCurveTo(sw*1.6,-1.8,sw,2.6);g.quadraticCurveTo(sw+1.9,-1.5,1.3,-5.2);g.fill()}
    else{g.beginPath();g.arc(0,-3.8,2.3,0,Math.PI*2);g.fill()}}
  // kask
  const hY=-9.6,hc=c.variant%2?ac:jc;
  g.fillStyle=hc;g.beginPath();g.ellipse(0,hY,4.3,5.3,0,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=.8;g.stroke();
  g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(-1.2,hY-1.6,1.6,2.6,0,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.9;g.beginPath();for(const vx of[-1.9,0,1.9]){g.moveTo(vx,hY-3.8);g.lineTo(vx*1.15,hY+3.4)}g.stroke();
  g.fillStyle='#1b2128';g.beginPath();g.ellipse(0,hY-5,2.6,1,0,0,Math.PI*2);g.fill();
  g.restore();
  g.restore();
}

function missionInit(){fug=null;fugLvl=0;caught=0;rockets.length=0;rockCd=0;fugSpawnT=2.6;fugT=0}
function boom(x,y,s){s=s||1;
for(let i=0;i<Math.round(22*s);i++){const a=Math.random()*6.283,sp=rnd(40,320)*s;pt({x:x+rnd(-8,8),y:y+rnd(-8,8),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:rnd(.35,.8),r:rnd(7,15)*s,gr:-16,a:.95,k:4})}
for(let i=0;i<Math.round(10*s);i++)smoke(x+rnd(-14,14),y+rnd(-14,14),.6,10*s);
for(let i=0;i<14;i++)pt({x,y,vx:rnd(-300,300)*s,vy:rnd(-340,200)*s,l:rnd(.5,1.1),k:3,c:i%2?'#ff9a2e':'#2b2b2b'});
rings.push({x,y,t:0,s});flare=Math.max(flare,.5*Math.min(1.4,s));shake=Math.max(shake,.6*Math.min(1.3,s));nb=Math.max(nb,.8);tone('sawtooth',120,28,.45,.12);vib(120)}
// Polis: çarpma (30-50 km/h) ile tetiklenir, arkadan yetişir, 10 sn'de bir hizalanırsa ateş eder
function spawnCop(){const c=mkV('police',car.x,car.y+1100,Math.max(car.v+260,540));c.tx=car.x;c.cop=true;cop=c;copSt='chase';copFireT=PC.every*.5;copFar=0;bullets.length=0;heat=Math.max(heat,1)}
function triggerCop(){if(!cop){spawnCop();say('ÇARPMA!  POLİS PEŞİNDE',2.2)}else{heat=Math.min(4,heat+1);copFireT=Math.max(1.5,copFireT-3);say('ÇARPMA!  POLİS ÇOK KIZDI',1.6)}}
const laneBlocked=(x,y,w,ahead)=>npcs.some(n=>Math.abs(n.x-x)<(n.w+w)/2+8&&n.y<y+40&&y-n.y<ahead);
function updateCop(dt,rdt){const c=cop,gap=c.y-car.y,chase=copSt==='chase';c.hc=Math.max(0,c.hc-dt);
let want=car.v+clamp((gap-PC.gap)*(chase?1.1:.6),-260,chase?380:80);
for(const n of npcs)if(Math.abs(n.x-c.x)<(n.w+c.w)/2+10&&n.y<c.y&&c.y-n.y<240)want=Math.min(want,n.v-5);
want=Math.min(want,gap>520?PC.vChase:PC.vMax);c.br=want<c.v-60?.15:0;
const ac=want>c.v?560:1150;c.v+=clamp(want-c.v,-ac*dt,ac*dt);c.v=Math.max(0,c.v);c.y-=c.v*dt;copFireT-=rdt;
if(chase){let tx=car.x;
  if(laneBlocked(tx,c.y,c.w,300)){let best=null;for(let i=0;i<CFG.lanes;i++){const lx=laneX(i);if(!laneBlocked(lx,c.y,c.w,300)&&(best===null||Math.abs(lx-car.x)<Math.abs(best-car.x)))best=lx}tx=best===null?c.x:best}
  c.tx=tx;c.x+=(tx-c.x)*Math.min(1,dt*2.6);c.ang=clamp((tx-c.x)*.011,-.22,.22);
  if(gap>PC.giveUp){copFar+=rdt;if(copFar>5){cop=null;bullets.length=0;say('POLİS PEŞİNİ BIRAKTI',2);return}}else copFar=0;
  if(copFireT<=0&&Math.abs(c.x-car.x)<PC.align&&gap>110&&gap<PC.range&&!npcs.some(n=>Math.abs(n.x-c.x)<n.w/2+3&&n.y<c.y-c.h/2&&n.y>car.y)){
    copSt='aim';copFireT=PC.every;copPh=0;copLockX=c.x;copShots=0;copShotT=0;copTail=0;say('POLİS ATEŞ EDİYOR!',1.5);warnSnd()}
}else{c.x=copLockX;c.tx=copLockX;c.ang=0;
  if(copSt==='aim'){copPh+=rdt;if(copPh>=PC.aim){copSt='burst';copShotT=0}}
  else{copShotT-=rdt;if(copShots<PC.burst&&copShotT<=0){copShotT=PC.interval;copShots++;fireBullet()}
    if(copShots>=PC.burst){copTail+=rdt;if((!bullets.length&&copTail>.25)||copTail>1.4){copSt='chase'}}}}}
function fireBullet(){const c=cop;bullets.push({x:c.x+rnd(-1.5,1.5),y:c.y-c.h/2-6,vy:-(c.v+PC.bulletV),l:2});muzzle=.09;shot()}
function hitPlayer(src){lastShooter=src||'cop';hp--;hurt=.4;shake=Math.max(shake,.35);vib(30);nb=Math.max(nb,.15);
for(let i=0;i<5;i++)pt({x:car.x+rnd(-12,12),y:car.y+rnd(-10,10),vx:rnd(-160,160),vy:rnd(-220,40),l:rnd(.15,.35),k:1});
smoke(car.x,car.y,.4,5);if(hp<=0&&state==='play')explodeCar()}
function explodeCar(){exploded=true;overMsg='ARAÇ PATLADI!';overNote=(lastShooter==='heli'?'Helikopter ve polis ':'Polis ')+PC.hp+' isabetli mermiyle aracı vurdu';crash(null);boom(car.x,car.y,1.7);car.v*=.4}
function updateBullets(dt){for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.y+=b.vy*dt;b.l-=dt;let dead=b.l<=0||b.y<car.y-700;
  if(!dead&&state==='play'&&Math.abs(b.x-car.x)<car.w*.5&&Math.abs(b.y-car.y)<car.h*.5){dead=true;hitPlayer()}
  if(!dead)for(const n of npcs)if(Math.abs(b.x-n.x)<n.w/2&&Math.abs(b.y-n.y)<n.h/2){dead=true;smoke(b.x,b.y,.3,4);break}
  if(dead)bullets.splice(i,1)}}
// ---------- Polis helikopteri (v3.0): yukarıdan nişan alır, şarjör boşaltır ----------
// Polis peşindeyken belirli bir süre sonra gelir; kırmızı nişan hattı ve halka ile uyarır (HC.lock sn), sonra mermileri
// oyuncunun öngörülen konumuna yağdırır. Mermiler yere varınca isabet kontrolü yapılır: yan yana kırıp hız değiştirerek kaçılır.
function spawnHeli(){const side=Math.random()<.5?-1:1;
helis.push({rx:side*rnd(600,720),ry:rnd(-180,100),x:car.x,y:car.y,yaw:0,rot:rnd(0,6),ph:rnd(0,6.28),ph2:rnd(0,6.28),side,st:'move',t:0,lt:0,cd:rnd(HC.first[0],HC.first[1]),life:rnd(HC.life[0],HC.life[1]),shots:0,shotT:0,flash:0,gun:1});
say('POLİS HELİKOPTERİ GELİYOR!',2.2);warnSnd();heliAlert=1}
function heliShoot(h){const g1=h.gun=-h.gun,mx=h.x+g1*20,my=h.y-8,bv=HC.bulletV;let T=Math.hypot(car.x-mx,car.y-my)/bv,px=car.x,py=car.y;
for(let i=0;i<2;i++){px=car.x+car.vx*T;py=car.y-car.v*T;T=Math.hypot(px-mx,py-my)/bv}
const lv=Math.min(1,dist/8000),sp=HC.spread*(1.15-.35*lv);px+=rnd(-sp,sp);py+=rnd(-sp*1.3,sp*1.3);T=Math.max(.08,Math.hypot(px-mx,py-my)/bv);
hbul.push({x:mx,y:my,vx:(px-mx)/T,vy:(py-my)/T,t:0,T,tx:px,ty:py});h.flash=1;
pt({x:mx+g1*5,y:my+4,vx:g1*rnd(40,120),vy:rnd(10,90),l:.55,k:3,c:'#e2bb4c'});
if(h.shots%2===0){tone('square',360,90,.05,.03);nb=Math.max(nb,.04)}}
function heliImpact(b){const x=b.tx,y=b.ty;
if(state==='play'&&!(rampJump&&!rampJump.landed)&&Math.abs(x-car.x)<car.w*.5+5&&Math.abs(y-car.y)<car.h*.5+7){hitPlayer('heli');sparks(x,y,Math.random()<.5?-1:1);return}
for(const n of npcs)if(Math.abs(x-n.x)<n.w/2&&Math.abs(y-n.y)<n.h/2){smoke(x,y,.35,4);for(let k=0;k<3;k++)pt({x,y,vx:rnd(-90,90),vy:rnd(-120,30),l:rnd(.12,.28),k:1});return}
for(let k=0;k<4;k++)pt({x,y,vx:rnd(-90,90),vy:rnd(-130,30),l:rnd(.12,.3),k:1});smoke(x,y,.22,3)}
function updateHeliBullets(dt){for(let i=hbul.length-1;i>=0;i--){const b=hbul[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>=b.T){hbul.splice(i,1);heliImpact(b)}}}
function updateHelis(dt,rdt){const play=state==='play';
if(play&&cop&&!copMode){chaseT+=rdt;heliCd=Math.max(0,heliCd-rdt);const want=(heat>=3||chaseT>40)?HC.max:1;
if(helis.length<want&&heliCd<=0&&chaseT>(heat>=2?HC.delay*.45:HC.delay))spawnHeli()}
else if(!cop){chaseT=0;heat=0}
// Polis ve helikopter yokken araç yavaş yavaş onarılır (10 sn'de 1 can)
if(play&&!cop&&!helis.length&&hp<PC.hp){hpRegen+=rdt;if(hpRegen>=10){hpRegen=0;hp++}}else hpRegen=0;
heliAlert=Math.max(0,heliAlert-rdt);
for(let i=helis.length-1;i>=0;i--){const h=helis[i];h.t+=rdt;h.rot+=dt*46;h.flash=Math.max(0,h.flash-rdt*9);
if(h.st!=='leave'&&(!cop||copMode||h.t>h.life)){h.st='leave';heliCd=Math.max(heliCd,HC.cool)}
if(!play&&(h.st==='lock'||h.st==='burst'))h.st='move';
let tx,ty;
if(h.st==='leave'){tx=h.side*1000;ty=-640}
else if(h.st==='lock'||h.st==='burst'){tx=Math.sin(h.t*.8+h.ph)*55;ty=-40+Math.sin(h.t*.6+h.ph2)*90}
else{tx=Math.sin(h.t*.55+h.ph)*190;ty=-70+Math.sin(h.t*.38+h.ph2)*230}
const k=Math.min(1,dt*(h.st==='leave'?.9:1.7));h.rx+=(tx-h.rx)*k;h.ry+=(ty-h.ry)*k;
h.yaw+=(clamp((tx-h.rx)*.0016,-.32,.32)-h.yaw)*Math.min(1,dt*4);h.x=car.x+h.rx;h.y=car.y+h.ry;
if(h.st==='leave'){if(Math.abs(h.rx)>900||h.t>h.life+12)helis.splice(i,1);continue}
if(!play)continue;
if(h.st==='move'){h.cd-=rdt;if(h.cd<=0&&Math.abs(h.rx)<330&&h.ry>-330&&h.ry<260){h.st='lock';h.lt=0;heliAlert=HC.lock+.4;say('HELİKOPTER ATEŞ EDİYOR!',1.4);warnSnd()}}
else if(h.st==='lock'){h.lt+=rdt;if(h.lt>=HC.lock){h.st='burst';h.shots=0;h.shotT=0}}
else if(h.st==='burst'){h.shotT-=rdt;if(h.shots<HC.mag&&h.shotT<=0){h.shotT=HC.interval;h.shots++;heliShoot(h)}
if(h.shots>=HC.mag){h.st='move';h.cd=rnd(HC.every[0],HC.every[1])}}}}
// Çizim: gölge yerde (irtifa kadar kaymış), gövde ve rotor en üstte
function drawHeliShadow(h){g.save();g.globalAlpha=.24;g.fillStyle='#000';g.translate(h.x+40,h.y+58);g.rotate(h.yaw);
g.beginPath();g.ellipse(0,-4,17,36,0,0,6.283);g.fill();g.fillRect(-3,28,6,56);g.globalAlpha=.1;g.beginPath();g.arc(0,-2,HC.rotorR,0,6.283);g.fill();g.restore()}
function drawHeli(h){const R=HC.rotorR;g.save();g.translate(h.x,h.y);g.rotate(h.yaw);g.scale(1.05,1.05);
g.strokeStyle='#20242b';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-17,-34);g.lineTo(-17,28);g.moveTo(17,-34);g.lineTo(17,28);g.moveTo(-17,-14);g.lineTo(17,-14);g.moveTo(-17,12);g.lineTo(17,12);g.stroke();
g.fillStyle='#e9edf2';g.beginPath();g.moveTo(-6,24);g.lineTo(6,24);g.lineTo(3.2,88);g.lineTo(-3.2,88);g.closePath();g.fill();
g.fillStyle='#1b2a4b';g.fillRect(-14,78,28,6);g.fillRect(-1.6,66,3.2,26);
g.save();g.translate(7,86);g.rotate(h.rot*1.6);g.strokeStyle='rgba(30,34,42,.7)';g.lineWidth=2.5;g.beginPath();g.moveTo(-10,0);g.lineTo(10,0);g.moveTo(0,-10);g.lineTo(0,10);g.stroke();g.restore();
g.fillStyle='#14171c';g.fillRect(-23,-16,5,15);g.fillRect(18,-16,5,15);
const bg=g.createLinearGradient(-18,0,18,0);bg.addColorStop(0,'#141e38');bg.addColorStop(.5,'#2d4373');bg.addColorStop(1,'#141e38');
g.fillStyle=bg;g.beginPath();g.ellipse(0,-2,18,38,0,0,6.283);g.fill();
g.fillStyle='#f2f4f7';g.beginPath();g.ellipse(0,8,8.5,21,0,0,6.283);g.fill();
g.fillStyle='#3a4660';g.beginPath();g.roundRect(-8,6,16,24,6);g.fill();
g.save();g.rotate(-Math.PI/2);g.fillStyle='#d93636';g.font='900 7px system-ui,sans-serif';g.textAlign='center';g.fillText('POLİS',-8,2.5);g.restore();
const cg=g.createLinearGradient(-10,-34,10,-10);cg.addColorStop(0,'#bfe3ff');cg.addColorStop(1,'#3f78b4');g.fillStyle=cg;g.beginPath();g.ellipse(0,-22,11.5,15,0,0,6.283);g.fill();
g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-4,-27,3,6,.3,0,6.283);g.fill();
g.fillStyle='rgba(18,22,30,.13)';g.beginPath();g.arc(0,-2,R,0,6.283);g.fill();
g.strokeStyle='rgba(20,24,32,.5)';g.lineWidth=5;g.lineCap='butt';
for(let i=0;i<4;i++){const a=h.rot+i*1.5708;g.beginPath();g.moveTo(Math.cos(a)*9,-2+Math.sin(a)*9);g.lineTo(Math.cos(a)*R,-2+Math.sin(a)*R);g.stroke()}
g.strokeStyle='rgba(205,214,228,.2)';g.lineWidth=3;g.beginPath();g.arc(0,-2,R-4,0,6.283);g.stroke();
g.fillStyle='#2a2f38';g.beginPath();g.arc(0,-2,6,0,6.283);g.fill();g.fillStyle='#8c95a3';g.beginPath();g.arc(0,-2,2.5,0,6.283);g.fill();
g.restore()}
// Toplamsal ışıklar: çakar, namlu alevi ve gece arama ışığı
function heliGlow(h){const c=Math.cos(h.yaw),s=Math.sin(h.yaw),P=(x,y)=>[h.x+(x*c-y*s)*1.05,h.y+(x*s+y*c)*1.05],ph=Math.floor(rtm*6)%2;
let p=P(0,90);gl(ph?Sprites.glowR:Sprites.glowB,p[0],p[1],54,.95);p=P(0,-44);gl(ph?Sprites.glowB:Sprites.glowR,p[0],p[1],46,.8);
if(h.flash>0){p=P(h.gun*21,-14);gl(Sprites.glowW,p[0],p[1],78,Math.min(1,h.flash));gl(Sprites.glowO,p[0],p[1],120,.55*Math.min(1,h.flash))}
if(night>.05&&h.st!=='leave'){const dx=car.x-h.x,dy=car.y-h.y,len=Math.hypot(dx,dy)||1,nx=-dy/len*66,ny=dx/len*66;
g.globalAlpha=Math.min(.2,.06+.12*night);g.fillStyle='#fff6d6';g.beginPath();g.moveTo(h.x,h.y);g.lineTo(car.x+nx,car.y+ny);g.lineTo(car.x-nx,car.y-ny);g.closePath();g.fill();
gl(Sprites.glowW,car.x,car.y,230,.4*night)}}
// Nadir bomba nakliyesi: açık kasa tırın arkasından gelen kaçak tır çarpar.
function startBombAmbush(){if(!bombTruck||bombChaser||bombTruck.ambushed)return;const b=bombTruck,lane=b.x,dy0=clamp((car.y-b.y)-(spawnAhead()-120),700,1150),y=b.y+dy0;b.ambushed=true;
// Kaçak tırla nakliye tırı arasındaki şeritte araç kalmasın: kaçak tır takılıp patlamayı geciktirmesin
for(let i=npcs.length-1;i>=0;i--){const n=npcs[i];if(n!==b&&Math.abs(n.x-lane)<L*.6&&n.y>b.y-90&&n.y<y+130)npcs.splice(i,1)}
const f=mkV('truckRed',lane,y,b.v+270);f.isBombChaser=true;f.targetBomb=b;f.w=Sprites.truckRed.width/2-8;f.h=Sprites.truckRed.height/2-8;f.lt=1e9;bombChaser=f;npcs.push(f);say('UYARI! BOMBA NAKLİYESİNE KAÇAK TIR YAKLAŞIYOR!',3);warnSnd()}
function wreckVehicle(n,dir){if(!n||n.wrecked)return;n.wrecked=true;n.damage=4;n.wreckT=0;n.wreckSpin=(dir||1)*rnd(5.5,9);n.vx=rnd(-190,190);n.v*=.15;n.br=0;}
function detonateBombHauler(){if(!bombTruck||bombTruck.detonated)return;const b=bombTruck;b.detonated=true;const x=b.x,y=b.y;boom(x,y,3.1);shake=Math.max(shake,2.2);bombShock=1.5;bombGray=1.8;bombRipple=1.4;grayNow=Math.max(grayNow,.92);flare=Math.max(flare,.95);hurt=Math.max(hurt,.75);vib([90,45,180,60,260]);tone('sawtooth',95,24,.9,.24);say('BOMBA YÜKLÜ TIR PATLADI!',3);
// Yakın mesafede oyuncu aracının canı en az yarıya iner.
const dx=Math.abs(car.x-x),dy=Math.abs(car.y-y),near=Math.hypot(dx,dy*.72);if(near<520){hp=Math.max(1,hp-Math.ceil(PC.hp*.5));car.damage=3;car.v*=.48;car.vx+=(car.x<x?-1:1)*rnd(150,280);car.fl=1.2;}
// Patlama çevresindeki bütün botlar ağır hasar alır ve takla atarak savrulur.
for(const n of npcs){if(n===b||n===bombChaser)continue;const d=Math.hypot(n.x-x,(n.y-y)*.72);if(d<760){wreckVehicle(n,n.x<x?-1:1);n.vx+=(n.x-x<0?-1:1)*rnd(160,300);}}
wreckVehicle(b,-1);b.vx-=180;if(bombChaser){wreckVehicle(bombChaser,1);bombChaser.vx+=260;}
bombEventCd=38;bombTruck=null;bombChaser=null;}
function updateBombConvoy(dt){bombEta=-1;if(bombTruck&&!bombTruck.detonated&&!npcs.includes(bombTruck)){bombTruck=null;bombChaser=null;bombEventCd=25}if(bombChaser&&!npcs.includes(bombChaser))bombChaser=null;bombEventCd=Math.max(0,bombEventCd-dt);
if(bombTruck&&!bombTruck.detonated){const b=bombTruck;const gap=car.y-b.y;if(!bombChaser&&!b.ambushed&&gap<2380&&gap>120)startBombAmbush();
if(bombChaser&&!bombChaser.detonated){const f=bombChaser,dx=Math.abs(f.x-b.x),dy=f.y-b.y,rel=f.v-b.v;if(rel>8)bombEta=Math.max(0,(dy-(f.h+b.h)*.55)/rel);if(Math.abs(dx)<(f.w+b.w)*.45&&dy>0&&dy<(f.h+b.h)*.55){detonateBombHauler()}}
if(gap>2600||gap< -900){bombTruck=null;bombChaser=null;bombEventCd=25}}
for(const n of npcs){if(!n.wrecked)continue;n.wreckT+=dt;n.y-=n.v*dt;n.x=clamp(n.x+n.vx*dt,-lim+n.w/2,lim-n.w/2);n.vx*=Math.max(0,1-dt*.85);n.ang+=n.wreckSpin*dt;n.wreckSpin*=Math.max(0,1-dt*.8);if(Math.random()<dt*10)smoke(n.x,n.y,.55,7)}
}
// Görev: kaçak araç (polis aracı seçilince) ve düz giden bazuka
const TARGETS=[['red','KIRMIZI OTOMOBİL'],['white','BEYAZ PANELVAN'],['dark','SİYAH OTOMOBİL'],['truck','AĞIR TIR'],['truckRed','KIRMIZI TIR']];
function spawnFug(){const v=Math.min(MC.vMax,MC.v0+fugLvl*MC.dv);let x,y=car.y-Math.max(1300,spawnAhead()+120),t=0;
do{x=laneX((Math.random()*CFG.lanes)|0);t++}while(t<8&&npcs.some(n=>Math.abs(n.x-x)<L*.6&&Math.abs(n.y-y)<260));
const target=TARGETS[Math.min(fugLvl,TARGETS.length-1)],f=mkV(target[0],x,y,v);f.targetName=target[1];f.isMissionTarget=true;f.vBase=v;f.lt=rnd(1.2,2.4);f.tx=x;fug=f;fugT=MC.time;say('KAÇAK ARAÇ GÖRÜLDÜ!',2.2)}
function updateFug(dt){const f=fug,gap=car.y-f.y;f.hc=Math.max(0,f.hc-dt);
let want=f.vBase+Math.sin(tm*.7)*35,blocked=false;if(gap>-60&&gap<420)want+=80;
for(const n of npcs)if(Math.abs(n.x-f.x)<(n.w+f.w)/2+10&&n.y<f.y&&f.y-n.y<260){want=Math.min(want,n.v*.97);blocked=true}
f.br=want<f.v-40?.15:0;f.v+=clamp(want-f.v,-700*dt,380*dt);f.y-=f.v*dt;f.lt-=dt;
if(f.lt<=0||(blocked&&f.lt<1.3)){f.lt=rnd(1.3,3);const cur=Math.round((f.tx+half)/L-.5),opts=[];
  for(const d of[-1,1]){const li=cur+d;if(li<0||li>=CFG.lanes)continue;const lx=laneX(li);
    if(!npcs.some(b=>Math.abs(b.x-lx)<L*.6&&Math.abs(b.y-f.y)<(b.h+f.h)/2+150)&&!(Math.abs(car.x-lx)<L*.6&&Math.abs(car.y-f.y)<(car.h+f.h)/2+60))opts.push(lx)}
  if(opts.length)f.tx=opts[(Math.random()*opts.length)|0]}
f.x+=(f.tx-f.x)*Math.min(1,dt*3);f.ang=clamp((f.tx-f.x)*.011,-.22,.22);
fugT-=dt;if(fugT<=0||gap>3400||gap<-900)loseFug()}
function loseFug(){bonus-=MC.penalty;say('KAÇAK ARAÇ KAÇTI!  -'+MC.penalty,2);fug=null;fugSpawnT=3.5}
function catchFug(){const r=MC.reward+fugLvl*50;boom(fug.x,fug.y,1.3);bonus+=r;caught++;fugLvl++;say('HEDEF İMHA EDİLDİ!  +'+r,2.4);fug=null;if(caught>=TARGETS.length){fugSpawnT=999;finish();overMsg='GÖREV TAMAMLANDI!';overNote='5 hedef araç imha edildi';}else fugSpawnT=4}
function fireRocket(){if(state!=='play'||paused||resumeT>0||!copMode||rockCd>0)return;rockCd=MC.rocketCd;
rockets.push({x:car.x,y:car.y-car.h/2-10,vy:-(Math.max(car.v,300)+MC.rocketV),l:1.2});car.v=Math.max(0,car.v-25);rockSlow=1.3;rockHold=.55;flare=Math.max(flare,.16);shake=Math.max(shake,.12);
for(let i=0;i<6;i++)smoke(car.x+rnd(-6,6),car.y-car.h/2,.5,6);rocketSnd()}
function updateRockets(dt){for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.y+=r.vy*dt;r.l-=dt;
  pt({x:r.x+rnd(-1.5,1.5),y:r.y+16,vx:rnd(-8,8),vy:rnd(20,80),l:.35,r:4,gr:10,a:.5,k:0});
  let dead=r.l<=0||r.y<car.y-2200;
  if(!dead&&fug&&Math.abs(r.x-fug.x)<fug.w/2+4&&Math.abs(r.y-fug.y)<fug.h/2+8){dead=true;catchFug();rockHit=.85}
  if(!dead)for(let j=0;j<npcs.length;j++){const n=npcs[j];if(Math.abs(r.x-n.x)<n.w/2+4&&Math.abs(r.y-n.y)<n.h/2+8){dead=true;rockHit=.6;boom(n.x,n.y,1);npcs.splice(j,1);bonus-=MC.penalty;say('SİVİL ARAÇ VURULDU!  -'+MC.penalty,2);break}}
  if(dead)rockets.splice(i,1)}}
// Çarpma: çarpışma yönündeki göreli hıza (km/h) göre: <30 hiçbir şey, 30-50 polis (görevde süre cezası), >50 kaza
function medHit(n){combo=0;comboT=0;if(copMode){fugT=Math.max(1,fugT-8);say('ÇARPMA!  -8 sn',1.5)}else if(n!==cop)triggerCop()}
// Arkadan çarpılınca kaza yok: araç sadece yana savrulur, kısa süre direksiyon yetkisi azalır
function frontCar(){let b=null,bg=1e9;for(const n of npcs){if(n.y>=car.y||Math.abs(n.x-car.x)>(n.w+car.w)/2*.9+6)continue;const gap=car.y-n.y-(n.h+car.h)/2*.92;if(gap<bg){bg=gap;b=n}}return b?{n:b,gap:bg}:null}
function flingCar(n,cl){const k=clamp(cl/260,.3,1.4),d=Math.abs(car.x-n.x)>6?Math.sign(car.x-n.x):(car.x>0?-1:1);
car.fd=d;car.fl=CFG.rear.time*(.6+.4*k);car.vx+=d*CFG.rear.push*k;shake=Math.max(shake,.45*k);vib(60);sparks(car.x,car.y+car.h*.4,d);nb=Math.max(nb,.3);
if(k>.6)car.damage=Math.min(2,car.damage+1);n.damage=Math.max(n.damage,1);combo=0;comboT=0;if(n===cop)copFireT=Math.max(1.5,copFireT-1);say('ARKADAN ÇARPTILAR!  SAVRULDUN',1.2)}
function contact(n){const ox=(n.w+car.w)/2*.9-Math.abs(n.x-car.x),oy=(n.h+car.h)/2*.92-Math.abs(n.y-car.y);
if(ox<=0||oy<=0)return false;
const nvx=(n.tx-n.x)*2.4,side=ox<oy,s=car.x<n.x?-1:1,rear=!side&&n.y>car.y;let cl;
if(side)cl=s<0?car.vx-nvx:nvx-car.vx;else cl=car.y>n.y?car.v-n.v:n.v-car.v;
cl=Math.max(0,cl);const imp=cl*.2,fresh=n.hc<=0;
if(fresh&&imp>CFG.hit.hard&&!rear){crash(n);return true}
const lm=lim-car.w/2;
if(side){car.x+=s*ox*.6;n.x-=s*ox*.4;if(cl>0){car.vx=car.vx*-.25+s*60;car.ang*=.5}car.x=clamp(car.x,-lm,lm)}
else if(car.y>n.y){car.y+=oy*.6;n.y-=oy*.4;if(cl>0){const cv=car.v,nv=n.v;car.v=nv+(cv-nv)*.15;n.v=nv+(cv-nv)*.3}}
else{car.y-=oy*.6;n.y+=oy*.4;if(cl>0){const cv=car.v,nv=n.v;n.v=cv+(nv-cv)*.15;car.v=cv+(nv-cv)*.3}}
if(fresh&&cl>0){n.hc=.55;
  if(rear){if(imp>3)flingCar(n,cl)}
  else if(imp>=CFG.hit.soft){shake=Math.max(shake,.5);vib(80);sparks(car.x,car.y,-s);nb=Math.max(nb,.35);car.damage=Math.min(2,car.damage+1);n.damage=Math.max(n.damage,1);medHit(n)}
  else if(imp>3){shake=Math.max(shake,.16);nb=Math.max(nb,.12)}}
return false}
// Çakar ışığı, hap etiketleri ve efektler
function siren(v){const a=v===car?car.yaw:v.ang,c=Math.cos(a),s=Math.sin(a),ph=Math.floor(rtm*6)%2;
for(const sx of[-1,1]){const ox=sx*v.w*.15,oy=-v.h*.03,red=(sx<0)===(ph==0);gl(red?Sprites.glowR:Sprites.glowB,v.x+ox*c-oy*s,v.y+ox*s+oy*c,red?72:78,.95)}}
function pill(x,y,txt,col){g.font='800 12px system-ui,sans-serif';const w=g.measureText(txt).width+26;g.fillStyle='rgba(0,0,0,.62)';g.beginPath();g.roundRect(x-w/2,y-13,w,26,13);g.fill();
g.strokeStyle=col;g.lineWidth=1.5;g.stroke();g.fillStyle=col;g.textAlign='center';g.fillText(txt,x,y+4)}
// ---------- Arkadaş desteği (v3.1) ----------
// 200 altınla alınır (tuş ya da H). Kırmızı ve beyaz süper otomobil arkadan yetişip oyuncunun iki yanında gider; sırayla birer füze atar.
// Füzeler önce polis aracına, sonra helikoptere gider (ikisi de yoksa yoldaki rastgele araçlara). İkisi de inince aranma söner, arkadaşlar birlikte hızlanıp gider.
const FC=CFG.friends,friends=[],fmis=[];
let frPhase='',frT=0,frStep=0,frWait=0,frTargets=[],frActive=false;
{const e=document.getElementById('fr'),sp=e&&e.querySelector('span');if(sp)sp.textContent=FC.cost}
function friendsReset(){friends.length=0;fmis.length=0;frPhase='';frT=0;frStep=0;frWait=0;frTargets=[];frActive=false}
const frLaneOf=x=>clamp(Math.round((x+half)/L-.5),0,CFG.lanes-1);
function frBlocked(f,x,ahead){
  if(Math.abs(x-car.x)<L*.6&&Math.abs(f.y-car.y)<(car.h+f.h)/2+24)return true;
  for(const o of friends)if(o!==f&&Math.abs(o.tx-x)<L*.6&&Math.abs(o.y-f.y)<(o.h+f.h)/2+30)return true;
  for(const n of npcs){if(n.wrecked||Math.abs(n.x-x)>(n.w+f.w)/2+6)continue;if(n.y<f.y+(n.h+f.h)*.35&&f.y-n.y<ahead+Math.max(0,f.v-n.v)*.45)return true}
  return false}
function frPick(f,pref){const order=[];for(let d=0;d<CFG.lanes;d++)for(const s of d?[-1,1]:[1]){const li=pref+s*d;if(li>=0&&li<CFG.lanes)order.push(li)}
  for(const li of order){const lx=laneX(li);if(!frBlocked(f,lx,260))return lx}return f.tx}
// Oyuncunun şeridi hariç en yakın iki şerit: kırmızı soldaki, beyaz sağdaki (kenardaysa ikisi aynı yanda)
function frLanes(){const p=frLaneOf(car.x),o=[];for(let d=1;d<CFG.lanes;d++)for(const s of[-1,1]){const li=p+s*d;if(li>=0&&li<CFG.lanes)o.push(li)}return[o[0],o[1]!==undefined?o[1]:o[0]]}
function buyFriends(){if(state!=='play'||paused||resumeT>0||frActive)return;
  if(cn<FC.cost){say('ARKADAŞ DESTEĞİ: '+cn+' / '+FC.cost+' ALTIN',1.8);return}
  cn-=FC.cost;saveGold();frActive=true;frPhase='arrive';frT=0;frStep=0;frWait=0;friends.length=0;fmis.length=0;const ln=frLanes();
  ['testaRed','testaWhite'].forEach((k,i)=>{const f=mkV(k,laneX(ln[i]),car.y+1000+i*90,car.v+FC.arriveV);f.tx=f.x;f.pref=ln[i];f.off=i?26:-22;f.lt=0;f.friend=true;f.nitro=0;friends.push(f)});
  say('ARKADAŞ DESTEĞİ GELİYOR!  -'+FC.cost+' ALTIN',2.4);warnSnd();vib(40)}
function frCivs(n){const c=npcs.filter(o=>!o.wrecked&&!o.bridgeAirborne&&!o.isBombHauler&&!o.isBombChaser&&!o.isMissionTarget&&o.y>car.y-1000&&o.y<car.y+260&&!inGap(o.y,70)),out=[];
  while(out.length<n&&c.length)out.push(c.splice((Math.random()*c.length)|0,1)[0]);return out}
function frPickTargets(){const T=[];if(cop)T.push({t:'cop',o:cop});for(const h of helis)if(T.length<2)T.push({t:'heli',o:h});
  if(T.length<2)for(const o of frCivs(2-T.length))T.push({t:'civ',o});
  while(T.length<2)T.push({t:'air',o:null,x:car.x+rnd(-80,80),y:car.y-rnd(900,1300)});return T}
const frAng=(a,b)=>{let d=b-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d};
function frLaunch(f,tg){const sp=Math.max(f.v+350,900);fmis.push({x:f.x,y:f.y-f.h*.3,a:-Math.PI/2,sp,t:0,tg,lx:tg.o?tg.o.x:tg.x,ly:tg.o?tg.o.y:tg.y});
  for(let i=0;i<8;i++)smoke(f.x+rnd(-5,5),f.y-f.h*.3+rnd(-4,4),.5,6);flare=Math.max(flare,.1);nb=Math.max(nb,.25);rocketSnd()}
function wreckCop(c){if(!c)return;c.cop=false;wreckVehicle(c,Math.random()<.5?-1:1);c.vx=rnd(-120,120);if(!npcs.includes(c))npcs.push(c)}
function frImpact(m){const tg=m.tg,o=tg.o;boom(m.x,m.y,1.6);
  if(tg.t==='cop'){if(cop===o){wreckCop(cop);cop=null;bullets.length=0;copSt='chase'}say('POLİS ARACI İMHA EDİLDİ!',1.8)}
  else if(tg.t==='heli'){const i=helis.indexOf(o);if(i>=0)helis.splice(i,1);boom(o.x,o.y,2.1);if(!helis.length)hbul.length=0;say('POLİS HELİKOPTERİ DÜŞTÜ!',1.8)}
  else if(tg.t==='civ'){if(o&&!o.wrecked&&npcs.includes(o)){wreckVehicle(o,Math.random()<.5?-1:1);o.vx+=rnd(-200,200);o.v+=rnd(60,160)}say('ARKADAŞLAR YOLDAKİ ARACI VURDU!',1.6)}}
function clearWanted(){const had=!!cop||helis.length>0||heat>0;if(cop){wreckCop(cop);cop=null}bullets.length=0;hbul.length=0;heat=0;chaseT=0;heliCd=Math.max(heliCd,HC.cool);heliAlert=0;copSt='chase';
  for(const h of helis)h.st='leave';if(had)say('ARANMA SÖNDÜ!',2.6)}
// Yaşayan hedef: önce polis aracı, sonra helikopterler (zaten füzesi yoldakiler hariç)
function frHuntTarget(){const hit=o=>fmis.some(m=>m.tg.o===o);if(cop&&!hit(cop))return{t:'cop',o:cop};for(const h of helis)if(!hit(h))return{t:'heli',o:h};return null}
// Gösteri sırasında lastik izi: iki arka tekerlekten dünyaya çizgi bırakır
function frSkid(f,on){if(!on){f.lk=null;return}const c=Math.cos(f.ang),s=Math.sin(f.ang),oy=f.h*.3,n=[];
  for(let i=0;i<2;i++){const ox=(i?1:-1)*f.w*.34,x=f.x+ox*c-oy*s,y=f.y+ox*s+oy*c;n.push([x,y]);
    if(f.lk&&f.lk[i]){const seg=[f.lk[i][0],f.lk[i][1],x,y];if(K.length<600)K.push(seg);else{K[Kcursor]=seg;Kcursor=(Kcursor+1)%600}}
    if(Math.random()<.9)smoke(x+rnd(-3,3),y+rnd(-3,3),.5,rnd(6,11))}
  f.lk=n}
function updateFriends(dt){if(!frActive)return;frT+=dt;const leaving=frPhase==='leave',show=frPhase==='show',ts=frT;
  if(!leaving&&!show){const ln=frLanes();friends.forEach((f,i)=>f.pref=ln[i])}
  friends.forEach((f,fi)=>{f.hc=Math.max(0,f.hc-dt);f.lt-=dt;let want,tAng=0,spin=false;
    if(show){
      // Gösteri: oyuncunun iki yanında dönerek gider: sağa sola drift, ters (arkası dönük) sürüş ve yerinde dönme (donut)
      const sd=fi?1:-1,ph=fi*2.1,sy=car.y+FC.stay+f.off+Math.sin(ts*1.3+ph)*110,mode=Math.floor(ts/1.7+fi*.5)%3;
      f.tx=clamp(car.x+sd*(78+46*Math.sin(ts*1.9+ph)),-(lim-f.w/2),lim-f.w/2);
      want=car.v+clamp((f.y-sy)*2.4,-380,600);
      if(mode===0)tAng=Math.sin(ts*3.2+ph)*.95;else if(mode===1)tAng=Math.PI+Math.sin(ts*4+ph)*.3;else spin=true;
      f.br=0;
      if(spin)f.ang+=dt*8*sd;else f.ang+=frAng(f.ang,tAng)*Math.min(1,dt*7);
      frSkid(f,true);if(Math.random()<dt*6)sparks(f.x,f.y+f.h*.3,sd);nb=Math.max(nb,.08);if(Math.random()<dt*2.5)tone('sawtooth',1100,520,.16,.018);
    }else{
      if(f.lt<=0){f.lt=.25;f.tx=frPick(f,leaving?frLaneOf(f.x):f.pref)}
      if(leaving)want=FC.leaveV;else{const sy=car.y+FC.stay+f.off;want=car.v+clamp((f.y-sy)*2.2,-320,FC.arriveV)}
      for(const n of npcs)if(!n.wrecked&&Math.abs(n.x-f.x)<(n.w+f.w)/2+6&&n.y<f.y&&f.y-n.y<(n.h+f.h)/2+30){want=Math.min(want,n.v+20)}
      tAng=clamp((f.tx-f.x)*.011,-.22,.22);f.ang+=frAng(f.ang,tAng)*Math.min(1,dt*8);frSkid(f,false);
    }
    const ac=leaving?FC.leaveAcc:(want>f.v?900:1300);if(!show)f.br=want<f.v-80?.15:0;f.v+=clamp(want-f.v,-ac*dt,ac*dt);f.v=Math.max(0,f.v);f.y-=f.v*dt;
    f.x+=(f.tx-f.x)*Math.min(1,dt*(show?2.6:3));
    const ox=(f.w+car.w)/2-Math.abs(f.x-car.x),oy=(f.h+car.h)/2-Math.abs(f.y-car.y);if(ox>0&&oy>0&&!rampJump)f.x+=(f.x>=car.x?1:-1)*Math.min(ox,6);
    updateBridgeJump(f,f.h/2,330);
    if(leaving&&f.v>600&&Math.random()<dt*70)pt({x:f.x+rnd(-5,5),y:f.y+f.h*.5,vx:rnd(-20,20),vy:rnd(40,160),l:.2,r:7,gr:-22,a:.9,k:2});
    else if(f.br>0&&Math.random()<dt*10)smoke(f.x+rnd(-8,8),f.y+f.h*.5,.2,3)});
  if(frPhase==='arrive'){if(friends.every(f=>Math.abs(f.y-(car.y+FC.stay+f.off))<70&&Math.abs(f.x-f.tx)<12)||frT>FC.arriveMax){frPhase='ready';frT=0}}
  else if(frPhase==='ready'){if(frT>=FC.ready){frTargets=frPickTargets();frStep=0;frWait=0;frPhase='fire';frT=0;say('ARKADAŞLAR ATEŞ EDİYOR!',1.6);warnSnd()}}
  else if(frPhase==='fire'){frWait-=dt;
    if(frWait<=0){if(frStep<2){frLaunch(friends[frStep],frTargets[frStep]);frStep++;frWait=FC.gap}
      else if(!fmis.length||frT>9){for(const m of fmis.splice(0))frImpact(m);frPhase='show';frT=0;frWait=0;say('ARKADAŞLAR GÖSTERİ YAPIYOR!',2)}}}
  else if(frPhase==='show'){frWait-=dt;
    // Sınırsız av: ne kadar polis aracı ve helikopter varsa (sonradan gelenler dahil) sırayla füzeyle vurulur
    if(frWait<=0){const tg=frHuntTarget();if(tg){frLaunch(friends[frStep++%2],tg);frWait=FC.hunt}}
    if((frT>=FC.show&&!fmis.length&&!frHuntTarget())||frT>FC.show+6){for(const m of fmis.splice(0))frImpact(m);clearWanted();frPhase='leave';frT=0;friends.forEach(f=>{f.ang=Math.atan2(Math.sin(f.ang),Math.cos(f.ang));f.lk=null});say('BİRLİKTE GİDİYORLAR!',1.6)}}
  else if(frPhase==='leave'){if(frT>FC.leaveMax||friends.every(f=>f.y<car.y-2100)){friends.length=0;frActive=false;frPhase=''}}}
function updateFriendMissiles(dt){for(let i=fmis.length-1;i>=0;i--){const m=fmis[i],tg=m.tg,o=tg.o;m.t+=dt;
    if(o){m.lx=o.x;m.ly=o.y}else{m.lx=tg.x;m.ly=tg.y}
    const dd=Math.hypot(m.lx-m.x,m.ly-m.y),da=Math.atan2(m.ly-m.y,m.lx-m.x),tr=clamp(m.sp/Math.max(dd*.45,50),FC.turn,45);m.a+=clamp(frAng(m.a,da),-tr*dt,tr*dt);m.sp=Math.min(FC.missileV,m.sp+3500*dt);
    m.x+=Math.cos(m.a)*m.sp*dt;m.y+=Math.sin(m.a)*m.sp*dt;
    pt({x:m.x-Math.cos(m.a)*12,y:m.y-Math.sin(m.a)*12,vx:rnd(-14,14),vy:rnd(-14,14),l:.55,r:4,gr:16,a:.55,k:0});
    const hr=tg.t==='heli'?70:Math.max(34,(o?o.h:40)*.42);
    if(Math.hypot(m.lx-m.x,m.ly-m.y)<hr+m.sp*dt*.6||m.t>FC.life){fmis.splice(i,1);frImpact(m)}}}
function drawFx(){
for(const r of rings){const q=r.t/.5;g.strokeStyle='rgba(255,210,140,'+(1-q)*.8+')';g.lineWidth=6*(1-q)+1;g.beginPath();g.arc(r.x,r.y,18+q*150*r.s,0,7);g.stroke()}
if(fug&&state=='play'){const p=.5+.5*Math.sin(rtm*8),hw=fug.w/2+10,hh=fug.h/2+10,k=14;g.save();g.translate(fug.x,fug.y);g.strokeStyle='rgba(170,255,60,'+(.55+.4*p)+')';g.lineWidth=2.5;g.beginPath();
  for(const sx of[-1,1])for(const sy of[-1,1]){g.moveTo(sx*hw,sy*(hh-k));g.lineTo(sx*hw,sy*hh);g.lineTo(sx*(hw-k),sy*hh)}g.stroke();g.restore()}
// polis nişan çizgisi: mermilerin gideceği hat ve oyuncunun hizasındaki hedef halkası
if(cop&&(copSt=='aim'||copSt=='burst')){const x=copLockX,y0=cop.y-cop.h/2,y1=Math.min(car.y,cop.y)-560,p=.5+.5*Math.sin(rtm*20);
  g.fillStyle='rgba(255,50,40,'+(.12+.1*p)+')';g.fillRect(x-7,y1,14,y0-y1);
  g.strokeStyle='rgba(255,90,70,'+(.65+.35*p)+')';g.lineWidth=2;g.setLineDash([16,10]);g.lineDashOffset=-rtm*220;g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke();g.setLineDash([]);
  const k=copSt=='aim'?Math.min(1,copPh/PC.aim):1,tr=car.w*.9+(1-k)*60+3*p;g.strokeStyle='rgba(255,70,60,.95)';g.lineWidth=2.5;g.beginPath();g.arc(x,car.y,tr,0,7);
  g.moveTo(x-tr-8,car.y);g.lineTo(x-tr+8,car.y);g.moveTo(x+tr-8,car.y);g.lineTo(x+tr+8,car.y);g.moveTo(x,car.y-tr-8);g.lineTo(x,car.y-tr+8);g.moveTo(x,car.y+tr-8);g.lineTo(x,car.y+tr+8);g.stroke()}
if(state=='play')for(const h of helis){if(h.st!=='lock'&&h.st!=='burst')continue;
  const p=.5+.5*Math.sin(rtm*22),k=h.st==='lock'?Math.min(1,h.lt/HC.lock):1,tr=car.w*.8+(1-k)*70+3*p;
  g.strokeStyle='rgba(255,70,55,'+(.35+.4*p)+')';g.lineWidth=1.6;g.setLineDash([12,9]);g.lineDashOffset=-rtm*260;g.beginPath();g.moveTo(h.x,h.y);g.lineTo(car.x,car.y);g.stroke();g.setLineDash([]);
  g.strokeStyle='rgba(255,70,60,.95)';g.lineWidth=2.5;g.beginPath();g.arc(car.x,car.y,tr,0,7);
  g.moveTo(car.x-tr-8,car.y);g.lineTo(car.x-tr+8,car.y);g.moveTo(car.x+tr-8,car.y);g.lineTo(car.x+tr+8,car.y);g.moveTo(car.x,car.y-tr-8);g.lineTo(car.x,car.y-tr+8);g.moveTo(car.x,car.y+tr-8);g.lineTo(car.x,car.y+tr+8);g.stroke()}
g.globalCompositeOperation='lighter';
for(const r of rockets)gl(Sprites.glowO,r.x,r.y+14,54,.95);
for(const m of fmis){gl(Sprites.glowO,m.x-Math.cos(m.a)*15,m.y-Math.sin(m.a)*15,70,.95);gl(Sprites.glowW,m.x-Math.cos(m.a)*7,m.y-Math.sin(m.a)*7,30,.9)}
if(frPhase==='leave')for(const f of friends)gl(Sprites.glowO,f.x,f.y+f.h*.55,80,.9);
for(const b of bullets){g.strokeStyle='rgba(255,230,130,.95)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x,b.y+34);g.stroke();gl(Sprites.glowO,b.x,b.y,28,.9)}
if(muzzle>0&&cop)gl(Sprites.glowW,cop.x,cop.y-cop.h/2-4,72,Math.min(1,muzzle*12));
for(const b of hbul){g.strokeStyle='rgba(255,226,120,.95)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.05,b.y-b.vy*.05);g.stroke();gl(Sprites.glowO,b.x,b.y,20,.85)}
g.globalCompositeOperation='source-over';g.globalAlpha=1}

// ---------- Oyun döngüsü (sabit zaman adımlı) ----------
function update(dt,rdt){rdt=rdt||dt;applyCurve();
hurt=Math.max(0,hurt-dt*1.6);flare=Math.max(0,flare-dt*2.2);muzzle=Math.max(0,muzzle-rdt);rampEventCd=Math.max(0,rampEventCd-dt);rampSafeT=Math.max(0,rampSafeT-dt);
for(let i=rings.length-1;i>=0;i--){rings[i].t+=dt;if(rings[i].t>.5)rings.splice(i,1)}
// v3.10: patlama efektleri (gri filtre, sarsıntı, dalga) oyun durumu ne olursa olsun söner; önceden yalnızca 'play' durumunda azalıyordu ve
// patlamadan hemen sonra çarpılınca ekran kararık/gri takılı kalıyordu.
bombShock=Math.max(0,bombShock-dt);bombGray=Math.max(0,bombGray-dt);bombRipple=Math.max(0,bombRipple-dt);
if(state==='over')return;
if(shake>0)shake=Math.max(0,shake-dt*1.5);if(bombShock>0)shake=Math.max(shake,bombShock*1.05);
for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P[i]=P[P.length-1];P.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.r+=p.gr*dt}
if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}if(pop){pop.t-=dt;if(pop.t<=0)pop=null}
night=Math.pow(clamp(.5+.5*Math.sin(dist/2000-1.1),0,1),1.4)*.9;
if(night>.32&&car.v>40&&Math.random()<dt*10)pt({x:car.x+rnd(-6,6),y:car.y+car.h/2+3,vx:rnd(-8,8),vy:rnd(10,40),l:rnd(.7,1.2),r:3,gr:10,a:.32,k:5});
if(night>.32)for(const n of npcs)if(n.y>car.y-1100&&n.y<car.y+500&&Math.random()<dt*2.2)pt({x:n.x+rnd(-5,5),y:n.y+n.h/2+3,vx:rnd(-8,8),vy:rnd(10,40),l:rnd(.7,1.1),r:3,gr:9,a:.26,k:5});
nosOn=false;skid=false;gasOn=false;assistBr=false;
if(state=='crash'){
  car.v*=1-Math.min(1,dt*2.4);car.spin*=1-Math.min(1,dt*1.8);car.ang+=car.spin*dt;car.yaw=car.ang;car.x=clamp(car.x+car.vx*dt,-(lim-car.w/2),lim-car.w/2);car.vx*=1-Math.min(1,dt*2);car.y-=car.v*dt;
  if(Math.random()<dt*30)smoke(car.x,car.y,.4,6);if(exploded&&Math.random()<dt*45)pt({x:car.x+rnd(-8,8),y:car.y+rnd(-14,14),vx:rnd(-20,20),vy:rnd(-40,40),l:.4,r:9,gr:-12,a:.8,k:4});crashT+=dt;if(crashT>(exploded?1.8:1.1))finish();
  calcGears()}
else{
  const gp=pad();if(gp.fire&&!padFire)fireRocket();padFire=!!gp.fire;
  if(gasMode!==SET.gas){gasMode=SET.gas;lockGas=false}
  if(TC.gas&&!gasPrev&&gasMode===2)lockGas=!lockGas;gasPrev=!!TC.gas;
  const up=keys.ArrowUp||keys.KeyW||TC.gas||gp.gas||TC.autoDrive||gasMode===1||(gasMode===2&&lockGas),dn=keys.ArrowDown||keys.KeyS||keys.Space||TC.brake||gp.brake;
  if(dn)lockGas=false;gasOn=!!up&&!dn;
  nosOn=!!(keys.ShiftLeft||keys.ShiftRight||TC.nos||gp.nos)&&nos>.02&&car.v>120&&!dn;
  const top=car.stats.topSpeed*(nosOn?CFG.nosTop:1);let a;
  if(dn)a=-CFG.brake;else if(up||nosOn)a=CFG.accel*car.stats.accel*Math.max(.12,1-Math.pow(car.v/top,1.7));else a=-(35+car.v*.1);
  // Otomatik mesafe freni: şeridimizdeki öndeki araca yaklaşınca hızı kendiliğinden düşür, çarpmadan takip et
  if(SET.assist&&!nosOn&&!dn){const f=frontCar();if(f){const rel=car.v-f.n.v;
    if(rel>0){const need=rel*rel/(2*Math.max(f.gap-26,10));if(need>CFG.assist.start)a=Math.min(a,-Math.min(CFG.brake,need*1.15))}
    if(f.gap<CFG.assist.follow)a=Math.min(a,(f.n.v-car.v)*2.5);
    assistBr=a<-260}}
  if(nosOn){a+=CFG.nosAcc;nos=Math.max(0,nos-dt*.28)}else nos=Math.min(1,nos+dt*(up?.03:.07));
  car.v+=a*dt;if(car.v>top)car.v-=(car.v-top)*Math.min(1,dt*2);car.v=Math.max(0,car.v);topV=Math.max(topV,car.v);
  // direksiyon: yumuşak giriş, hıza göre azalan yetki, kaymalı tutuş
  const raw=clamp(((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0)+TC.steer+gp.steer,-1,1);
  steerSm+=(raw-steerSm)*Math.min(1,dt*(raw?(Math.sign(raw)==Math.sign(steerSm)||!steerSm?7:14):10));
  const sp=Math.min(1,car.v/car.stats.topSpeed),auth=Math.min(1,car.v/140)*(1-.4*sp);
  const fl=car.fl||0,stun=fl>0;if(stun)car.fl=Math.max(0,fl-dt);
  const tgt=steerSm*CFG.steerAng*SET.mul()*car.stats.steer*auth*(stun?CFG.rear.stun:1)+(stun?car.fd*CFG.rear.kick*Math.min(1,fl/.5):0);
  car.ang+=(tgt-car.ang)*Math.min(1,dt*9);
  const cdr=(state==='play'&&!rampJump)?-roadS(car.y)*car.v*CU.follow:0,tv=Math.sin(car.ang)*Math.min(car.v,640)*1.5+cdr,slide=(dn&&car.v>420)||(TC.drift&&car.v>280);
  car.vx+=(tv-car.vx)*Math.min(1,dt*(slide?CFG.drift*car.stats.drift:CFG.grip*car.stats.grip));car.x+=car.vx*dt;
  car.yaw=car.ang+clamp((tv-car.vx)*.0011,-.4,.4)*(slide?1:.4);
  const mx=lim-car.w/2;
  if(!uT&&Math.abs(car.x)>mx){const s=Math.sign(car.x);if(Math.abs(car.vx)>30&&car.v>150)sparks(car.x+s*car.w/2,car.y,s);
    car.x=s*mx;car.vx*=-.25;car.ang*=-.3;car.v*=1-Math.min(.9,dt*1.4);shake=Math.max(shake,.22)}
  car.y-=car.v*dt;dist=Math.max(dist,(-car.y/10)|0);scheduleRiverBridges();
  if(!rampJump){for(const b of riverBridges){const y1=bjLand(b,car.h/2);if(!b.playerUsed&&car.y-car.h/2<=b.centerY+RV_G+RV_J&&car.y>y1){b.playerUsed=true;car.v=Math.max(car.v,360);const bridgeX=clamp(car.x,-half+car.w/2,half-car.w/2);rampJump={t:0,duration:99,truck:null,bridge:b,x:bridgeX,hold:0,landed:false,height:1.15,y0:car.y,y1,prog:0};car.x=bridgeX;car.vx=0;steerSm=0;shake=Math.max(shake,.2);tone('triangle',180,560,.3,.09);say('AÇILIR KÖPRÜ! GEMİ GEÇİYOR',2.1);break}}}
  if(!rampJump){for(const rt of npcs){if(rt.isRampTruck&&!rt.rampUsed){const gap=car.y-rt.y;if(gap>35&&gap<Math.max(120,rt.h*.72)&&Math.abs(car.x-rt.x)<L*.34&&car.v>210){rt.rampUsed=true;rampJump={t:0,duration:1.35+(rt.rampHeight||1)*.32,truck:rt,x:rt.x,hold:0,landed:false,height:rt.rampHeight||1};car.x=rt.x;car.vx=0;steerSm=0;shake=Math.max(shake,.18);tone('triangle',180,520,.28,.08);say('RAMPA! HAVALANIYORSUN!',1.5);break}}}}
  if(rampJump){const j=rampJump;j.t+=dt;if(j.bridge&&!j.landed){car.v=Math.max(car.v,300);j.prog=clamp((j.y0-car.y)/Math.max(1,j.y0-j.y1),0,1)}car.x=j.x;car.vx=0;car.ang=0;car.yaw=0;steerSm=0;if((j.bridge?car.y<=j.y1:j.t>=j.duration)&&!j.landed){j.landed=true;rampLandT=.62;shake=Math.max(shake,.34);tone('triangle',125,65,.18,.07);const under=j.bridge?null:npcs.find(n=>n!==j.truck&&!n.wrecked&&!n.bridgeAirborne&&Math.abs(n.x-j.x)<(n.w+car.w)*.38&&Math.abs(n.y-car.y)<(n.h+car.h)*.42);if(under){j.hold=.42;j.under=under;say('ARACIN ÜZERİNE İNDİN!',1.1)}}if(j.landed&&j.hold>0)j.hold=Math.max(0,j.hold-dt);if(j.landed&&j.hold<=0){rampJump=null;rampSafeT=.7;}}
  rampLandT=Math.max(0,rampLandT-dt);
  skid=!rampJump&&((dn&&car.v>380)||(TC.drift&&car.v>280)||Math.abs(tv-car.vx)>150);skidMarks(skid);if(skid&&Math.random()<dt*40)smoke(car.x,car.y+car.h*.3,.35,5);
  if(up&&car.v<500&&Math.random()<dt*14)smoke(car.x+rnd(-8,8),car.y+car.h*.5,.22,3);
  if(nosOn)for(let i=0;i<2;i++)pt({x:car.x+rnd(-5,5),y:car.y+car.h*.5,vx:rnd(-20,20),vy:rnd(40,160),l:.2,r:7,gr:-22,a:.9,k:2});
  if(state==='play'){if(uT){if(uT.exit)runExit(dt);else runUTurn(dt)}else{uTurnCheck();exitCheck()}}
  calcGears();
}
if(uT&&state!=='play'){uT=null;uRot=0}
if(!uT&&uFade>0)uFade=Math.max(0,uFade-dt*2.2);
if(state=='play'&&dist>=(mile+1)*1000){mile++;bonus+=50;pop={t:1.6,s:'MESAFE '+mile*1000+' m  +50'}}
score=Math.max(0,dist+bonus);
// Trafik üretimi ve güncellemesi
spawnT-=dt;if(spawnT<=0){const lv=Math.min(1,dist/8000);spawnT=rnd(.5,1.1)*(1.25-.5*lv);{const ah=spawnAhead();(!counterFlow&&Math.random()<.25)?spawn(car.y+850,true):spawn(car.y-ah-Math.random()*300,false);if(Math.random()<.2)spawnCoins(car.y-ah-150)}}
for(const a of npcs)for(const b of npcs)if(a!==b&&!a.bridgeAirborne&&!b.bridgeAirborne&&!(a.isBombChaser&&b.isBombHauler)&&Math.abs(a.x-b.x)<L*.55&&b.y<a.y&&a.y-b.y<(a.h+b.h)/2+60&&a.v>b.v){a.v=b.v;a.br=.25}
for(const n of npcs){if(n.wrecked)continue;if(n.isMoto)motoAI(n,dt);else npcAI(n,dt);n.y+=counterFlow?n.v*dt:-n.v*dt}
updateBridgeTraffic(dt);
let nw=0;for(let i=0;i<npcs.length;i++){const n=npcs[i];if(Math.abs(n.y-car.y)<2400)npcs[nw++]=n}npcs.length=nw;
updateCyclists(dt);
if(ambulanceMode&&state==='play'){if(medUnload>0){medUnload=Math.max(0,medUnload-dt);car.v=Math.min(car.v,35);if(medUnload===0){medGoal=rnd(2100,3600);say('YENİ GÖREV: BAŞKA HASTANEYE HAREKET ET!',3);}for(const n of npcs){if(Math.abs(n.x-laneX(medLane))<L*.58&&Math.abs(n.y-car.y)<520)n.v=Math.min(n.v,12);}}else{medGoal-=Math.max(0,car.v)*dt;if(medGoal<=0){medUnload=4.8;medLane=clamp(Math.round((car.x+half)/L-.5),0,CFG.lanes-1);car.v=0;car.vx=0;for(const n of npcs)if(Math.abs(n.x-laneX(medLane))<L*.62&&Math.abs(n.y-car.y)<700)n.v=0;medTrips++;say('HASTANEYE ULAŞTIN — SEDYEYLE İNDİRİLİYOR',4.8);vib([80,60,80]);} }}
let cw=0;for(let i=0;i<coins.length;i++){const c=coins[i];if(Math.abs(c.y-car.y)<2400)coins[cw++]=c}coins.length=cw;
updateHelis(dt,rdt);updateHeliBullets(dt);
if(state=='play'){
  curveWarn();scheduleUTurns();scheduleOverheads();updateMotos(dt);updateBombConvoy(dt);
  rockCd=Math.max(0,rockCd-rdt);
  if(copMode){if(!fug){fugSpawnT-=dt;if(fugSpawnT<=0)spawnFug()}else updateFug(dt)}
  if(cop)updateCop(dt,rdt);
  updateBullets(dt);updateRockets(dt);updateFriends(dt);updateFriendMissiles(dt);
  if(hp<=PC.hp*.4&&Math.random()<dt*(hp<=PC.hp*.2?40:18))smoke(car.x+rnd(-6,6),car.y+car.h*.1,.5,5);
  if(hp<=PC.hp*.2&&Math.random()<dt*30)pt({x:car.x+rnd(-5,5),y:car.y,vx:rnd(-15,15),vy:rnd(20,80),l:.3,r:6,gr:-14,a:.8,k:4});
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];if(Math.abs(c.x-car.x)<car.w/2+14&&Math.abs(c.y-car.y)<car.h/2+14){coins.splice(i,1);cn++;bonus+=5;saveGold();blip()}}
  for(const n of npcs){if(n.wrecked||n.bridgeAirborne)continue;if(rampJump||rampSafeT>0)continue;
    const dx=Math.abs(n.x-car.x)-(n.w+car.w)/2*.9,dy=Math.abs(n.y-car.y)-(n.h+car.h)/2*.92;
    if(dx<0&&dy<0){if(n.isMoto){motoHit(n);continue}if(contact(n))break;continue}
    if(!n.nm&&dy<0&&dx<22&&car.v>260){n.nm=1;combo=comboT>0?combo+1:1;comboT=3;const p=10*combo,gp=Math.max(1,Math.round(p*(SH.goldMul==null?1:SH.goldMul)));bonus+=p;cn+=gp;saveGold();pop={t:1.4,s:'YAKIN GEÇİŞ +'+gp+' ALTIN'+(combo>1?'  x'+combo:'')};nb=Math.max(nb,.2)}}
  if(state=='play'&&fug&&!fug.bridgeAirborne)contact(fug);
  if(state=='play'&&cop&&!cop.bridgeAirborne)contact(cop)}
}

// ---------- Motosikletler (v3.10): trafikte hızlı gider, şerit değiştirip arabaları sollar ----------
// Aynı anda en çok 2 tane (1 spor + 1 chopper). Yapay zekâ: önünde yavaş araç varsa boş bir yan şeride geçer, yoksa ara sıra
// kendiliğinden de şerit değiştirir. Oyuncuya çarparsa motosiklet savrulur (oyun bitmez), oyuncu hafif savrulur.
const MO=CFG.moto,MOTO_KINDS=['motoSport','motoCruiser'];let motoCd=3;
const motoAlive=k=>npcs.some(n=>n.isMoto&&n.k===k&&!n.wrecked);
// x şeridinde, motosikletin önünde (ahead) ya da arkasında (behind) o ana kadar yakın araç/bisikletli/oyuncu var mı?
function motoBusy(m,x,ahead,behind){
  for(const o of npcs){if(o===m||o.wrecked||o.bridgeAirborne)continue;
    if(Math.min(Math.abs(o.x-x),Math.abs((o.tx==null?o.x:o.tx)-x))>=(o.w+m.w)/2+9)continue;
    const dy=o.y-m.y;
    if(dy<0?-dy<(o.h+m.h)/2+ahead+Math.max(0,m.v-o.v)*.25:dy<(o.h+m.h)/2+behind+Math.max(0,o.v-m.v)*.6)return true}
  for(const c of cyclists){if(c.down)continue;if(Math.abs(c.x-x)<L*.5&&c.y<m.y+120&&c.y>m.y-ahead-120)return true}
  if(state==='play'&&Math.abs(car.x-x)<(car.w+m.w)/2+10){const dy=car.y-m.y;
    if(dy<0?-dy<(car.h+m.h)/2+ahead+Math.max(0,m.v-car.v)*.3:dy<(car.h+m.h)/2+behind+Math.max(0,car.v-m.v)*.6)return true}
  return false}
function motoAI(n,dt){
  n.br=Math.max(0,n.br-dt);n.hc=Math.max(0,n.hc-dt);n.lcCd=Math.max(0,(n.lcCd||0)-dt);
  // şu anki ve hedef şeritteki en yakın yavaş engel
  let blk=null,bg=1e9;
  for(const o of npcs){if(o===n||o.wrecked||o.bridgeAirborne||o.y>=n.y||o.v>=n.v-5)continue;
    if(Math.min(Math.abs(o.x-n.x),Math.abs(o.x-n.tx),Math.abs((o.tx==null?o.x:o.tx)-n.tx))>=(o.w+n.w)/2+8)continue;
    const gap=n.y-o.y-(o.h+n.h)/2;if(gap<bg){bg=gap;blk={v:o.v,gap}}}
  for(const c of cyclists){if(c.down||c.y>=n.y||c.v>=n.v-5||Math.abs(c.x-n.tx)>=L*.46)continue;const gap=n.y-c.y-n.h/2-10;if(gap<bg){bg=gap;blk={v:c.v,gap}}}
  if(state==='play'&&car.y<n.y&&car.v<n.v-5&&Math.abs(car.x-n.tx)<(car.w+n.w)/2+8){const gap=n.y-car.y-(car.h+n.h)/2;if(gap<bg){bg=gap;blk={v:car.v,gap}}}
  const look=210+Math.max(0,n.v-(blk?blk.v:n.v))*.55,li=Math.round((n.tx+half)/L-.5);let moved=false;
  const tryLane=l2=>{if(l2<0||l2>=CFG.lanes)return false;const x=laneX(l2);if(motoBusy(n,x,200,190))return false;n.tx=x;n.lcCd=.9;return true};
  if(blk&&blk.gap<look&&n.lcCd<=0){const ds=Math.random()<.5?[-1,1]:[1,-1];for(const d of ds)if(tryLane(li+d)){moved=true;break}}
  else if(!blk&&n.lcCd<=0){n.lt-=dt;if(n.lt<=0){n.lt=rnd(MO.weave[0],MO.weave[1]);moved=tryLane(li+(Math.random()<.5?-1:1))}}
  if(blk&&!moved&&blk.gap<look*.75){n.v+=clamp(Math.max(110,blk.v-6)-n.v,-1000*dt,120*dt);n.br=Math.max(n.br,.2)}
  else n.v+=clamp(n.cruise-n.v,-260*dt,230*dt);
  n.x+=(n.tx-n.x)*Math.min(1,dt*MO.lane);n.ang=clamp((n.tx-n.x)*.022,-.34,.34);n.sig=Math.abs(n.tx-n.x)>4?Math.sign(n.tx-n.x):0}
function spawnMoto(k){
  const back=!counterFlow&&Math.random()<(car.v>560?Math.min(.85,MO.back+.3):MO.back),y=back?car.y+rnd(760,1100):car.y-spawnAhead()-rnd(0,260),x=laneX((Math.random()*CFG.lanes)|0);
  if(nearBridge(y,420)||inGap(y,420))return false;
  if(npcs.some(o=>!o.wrecked&&Math.abs(o.x-x)<L*.62&&Math.abs(o.y-y)<460)||(Math.abs(car.x-x)<L*.62&&Math.abs(car.y-y)<600))return false;
  const v=back?Math.min(1150,Math.max(MO.vMin,car.v+rnd(150,240))):rnd(MO.vMin,MO.vMax),m=mkV(k,x,y,v);
  m.isMoto=true;m.cruise=v;m.lt=rnd(1,3);m.lcCd=0;m.w=k==='motoSport'?16:19;m.h=k==='motoSport'?46:54;npcs.push(m);return true}
function updateMotos(dt){
  if(!MO.on)return;motoCd-=dt;if(motoCd>0)return;
  const ks=MOTO_KINDS.filter(k=>!motoAlive(k));if(!ks.length){motoCd=1;return}
  motoCd=spawnMoto(ks[(Math.random()*ks.length)|0])?rnd(MO.gap[0],MO.gap[1]):.4}
function motoHit(n){if(n.hc>0)return;n.hc=1;
  const d=Math.abs(car.x-n.x)>3?Math.sign(car.x-n.x):(car.x>0?-1:1),k=clamp(Math.abs(car.v-n.v)/300,.45,1.2);
  car.fd=d;car.fl=CFG.rear.time*(.6+.35*k);car.vx+=d*CFG.rear.push*k;car.v*=1-.1*k;shake=Math.max(shake,.45*k);vib(90);nb=Math.max(nb,.3);sparks(car.x,car.y,d);car.damage=Math.min(2,car.damage+1);
  wreckVehicle(n,-d);n.damage=0;n.vx=-d*rnd(170,260);n.v=Math.max(n.v*.55,160);combo=0;comboT=0;
  for(let i=0;i<8;i++)pt({x:n.x+rnd(-6,6),y:n.y+rnd(-10,10),vx:rnd(-160,160),vy:rnd(-200,60),l:rnd(.35,.8),k:3,c:i%2?'#c8161d':'#1b1f26'});
  say('MOTOSİKLETE ÇARPTIN!  SAVRULDUN',1.8)}

// ---------- Üst geçit ve alt geçit (v3.10) ----------
// Üst geçit: otoyolun üstünden geçen köprü (araç yolu ya da yaya üst geçidi); araçlar altından geçer, köprü araçların üstüne çizilir.
// Alt geçit: yolun altından geçtiği tünel; çatı yarı saydamdır, içeride farlar yanar, üstünden kesişen bir yol geçer.
const OV=CFG.pass,XC=OV.exit||{on:false},CROSS=['npcBlue','npcSilver','npcGreen','npcSand','red','dark','taxi'];let ovZones=[],nextOvDist=0;
const ovClash=d=>{for(const z of ovZones)if(Math.abs(z.dist-d)<520)return true;return false};
function ovReset(){ovZones=[];nextOvDist=0}
// Tünelin çevresinde (kenar payı dahil) ağaç ve sokak lambası çizilmez
const ovCover=y=>{for(const z of ovZones){if(z.type==='under'&&y>z.cy-z.len/2-130&&y<z.cy+z.len/2+130)return true;if(z.exit&&y>z.cy-90&&y<z.cy+XC.r+560)return true}return false};
// Tünelin içi: 0 = dışarıda, .9 = tam içeride (araç farları yanar)
function ovIn(y){for(const z of ovZones){if(z.type!=='under')continue;const a=z.cy-z.len/2,b=z.cy+z.len/2;if(y>a-30&&y<b+30)return clamp(Math.min(y-a+30,b+30-y)/80,0,1)*.9}return 0}
function scheduleOverheads(){
  if(!OV.on||uT)return;
  if(!nextOvDist)nextOvDist=dist+rnd(OV.first[0],OV.first[1]);
  while(dist>=nextOvDist-320){let d=nextOvDist;
    for(let k=0;k<10;k++){let bad=uClash(d)||Math.abs(nextBridgeDist-d)<520;for(const b of riverBridges)if(Math.abs(b.distance-d)<520)bad=true;if(!bad)break;d+=520}
    const last=ovZones[ovZones.length-1],under=Math.random()<(last&&last.type==='under'?OV.under*.5:OV.under+.15),vr=under?0:(Math.random()<.4?1:0);
    ovZones.push({type:under?'under':'over',variant:vr,cy:-d*10,dist:d,len:under?OV.tunnel:(vr?44:84),seed:Math.random()*1000,sounded:false,exit:!!(XC.on&&(under||!vr)&&Math.random()<XC.chance),exUsed:false,exPassed:false,exWarn:false});
    nextOvDist=d+rnd(OV.every[0],OV.every[1])}
  ovZones=ovZones.filter(z=>car.y>z.cy-3000);
  for(const z of ovZones)if(!z.sounded&&car.y<z.cy+z.len*.2){z.sounded=true;nb=Math.max(nb,z.type==='under'?.16:.24);if(z.type==='under')tone('triangle',150,90,.35,.04)}}
// Yere ait kısım: üst geçidin gölgesi, tünelin toprak dolgusu ve istinat duvarları (araçların altına çizilir)
function drawOvUnder(lx,rx,top,bot){
  for(const z of ovZones){const a=z.cy-z.len/2,b=z.cy+z.len/2;if(b+200<top||a-200>bot)continue;
    if(z.type==='over'){g.fillStyle='rgba(0,0,0,.27)';g.fillRect(-lim-30,a+16,(lim+30)*2,z.len+8);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(lx,a+16,-lim-30-lx,z.len+8);g.fillRect(lim+30,a+16,rx-lim-30,z.len+8);continue}
    const fd=130,tot=b-a+fd*2;
    for(const s of[-1,1]){const x0=s<0?lx:lim+14,w=s<0?-lim-14-lx:rx-lim-14;
      const gr=g.createLinearGradient(0,a-fd,0,b+fd);gr.addColorStop(0,'rgba(108,101,82,0)');gr.addColorStop(fd/tot,'rgba(108,101,82,1)');gr.addColorStop(1-fd/tot,'rgba(108,101,82,1)');gr.addColorStop(1,'rgba(108,101,82,0)');
      g.fillStyle=gr;g.fillRect(x0,a-fd,w,tot);
      g.fillStyle='rgba(70,76,52,.28)';for(let y=Math.ceil(a/110)*110;y<b;y+=110)g.fillRect(x0,y,w,46);
      for(const q of exSegs(a-40,b+40,z,s)){g.fillStyle='#9ba1a7';g.fillRect(s<0?-lim-22:lim+14,q[0],8,q[1]-q[0]);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(s<0?-lim-14:lim+14,q[0],2,q[1]-q[0])}}}}
// Çatı ve köprü gövdeleri: araçların, parçacıkların ve ağaçların üstüne çizilir
function drawCrossCars(cy,D,lx,rx,seed){
  const span=rx-lx+420;for(let i=0;i<3;i++){const dir=i%2?-1:1,sp=90+((seed*7+i*37)%70),t=(((tm*sp+seed*53+i*span/3.1)%span)+span)%span,x=dir>0?lx-210+t:rx+210-t,s0=Sprites[CROSS[((seed|0)+i*2)%CROSS.length]];
    if(!s0)continue;g.save();g.translate(x,cy+(dir>0?D*.18:-D*.18));g.rotate(dir>0?Math.PI/2:-Math.PI/2);g.scale(.74,.74);g.drawImage(s0,-s0.width/4,-s0.height/4,s0.width/2,s0.height/2);g.restore()}}
function drawOvOver(lx,rx,top,bot){
  for(const z of ovZones){const a=z.cy-z.len/2,b=z.cy+z.len/2;if(b+260<top||a-260>bot)continue;
    if(z.type==='under'){drawTunnel(z,a,b,lx,rx,top,bot);continue}
    const cy=z.cy,D=z.len,w=lim+14;
    if(z.variant){ // yaya üst geçidi: mavi çelik korkuluklu, iki ucunda basamaklı rampalar
      const X=lim+118;g.fillStyle='#b5bbc1';g.fillRect(-X,a,X*2,D);
      for(const s of[-1,1])for(let i=0;i<8;i++){const xx=s>0?X+i*13:-X-(i+1)*13;g.fillStyle=i%2?'#a4abb2':'#bcc2c8';g.fillRect(xx,a+4,13,D-8)}
      g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-X,a,X*2,2);
      for(const e of[a+2,b-2]){g.strokeStyle='#2b5f94';g.lineWidth=3;g.beginPath();g.moveTo(-X-104,e);g.lineTo(X+104,e);g.stroke();
        g.strokeStyle='rgba(43,95,148,.55)';g.lineWidth=1;g.beginPath();for(let x=-X-100;x<X+104;x+=9){g.moveTo(x,e);g.lineTo(x,e+(e<cy?6:-6))}g.stroke()}
      for(const s of[-1,1]){const px=s*(lim+28);g.fillStyle='rgba(0,0,0,.32)';g.fillRect(px-9+6,a+6,18,D);g.fillStyle='#7c838b';g.fillRect(px-9,a+1,18,D-2);g.fillStyle='#a2a9b0';g.fillRect(px-9,a+1,18,4)}
      for(let i=0;i<2;i++){const px=-X+(((tm*(26+i*9)+z.seed*40+i*210)%(X*2))+X*2)%(X*2);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(px+2,cy+4,4,3,0,0,7);g.fill();g.fillStyle=i?'#2f6fb5':'#c64545';g.beginPath();g.ellipse(px,cy,4.4,3.4,0,0,7);g.fill();g.fillStyle='#e2b690';g.beginPath();g.arc(px,cy,2.3,0,7);g.fill()}
    }else{ // araç yolu köprüsü
      g.fillStyle='#8b9198';g.fillRect(lx,a,rx-lx,D);g.fillStyle='#41464c';g.fillRect(lx,a+9,rx-lx,D-18);
      g.fillStyle='#c4c9ce';g.fillRect(lx,a+1,rx-lx,5);g.fillRect(lx,b-6,rx-lx,5);g.fillStyle='rgba(0,0,0,.32)';g.fillRect(lx,b-1,rx-lx,2);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(lx,a,rx-lx,2);
      g.fillStyle='#e6e8ea';g.fillRect(lx,a+13,rx-lx,2);g.fillRect(lx,b-15,rx-lx,2);g.fillStyle='#e8c53a';for(let x=Math.ceil(lx/48)*48;x<rx;x+=48)g.fillRect(x,cy-1,26,2);
      for(const s of[-1,1]){const px=s*(lim+30);g.fillStyle='rgba(0,0,0,.34)';g.fillRect(px-18+8,a+8,36,D);g.fillStyle='#7a8088';g.fillRect(px-18,a+2,36,D-4);g.fillStyle='#9ca3aa';g.fillRect(px-18,a+2,36,6);g.fillStyle='#5b6168';g.fillRect(px-18,b-9,36,6)}
      drawCrossCars(cy,D,lx,rx,z.seed)}}}
function drawTunnel(z,a,b,lx,rx,top,bot){
  const w=lim+14,cy=z.cy,D=96;
  // yarı saydam beton çatı (altındaki araçlar seçilir) ve derz çizgileri
  g.fillStyle='rgba(52,57,63,.52)';g.fillRect(-w,a,w*2,b-a);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-w,a,w*2,b-a);
  g.fillStyle='rgba(18,20,24,.32)';for(let y=Math.ceil(a/150)*150;y<b;y+=150)if(y>top-6&&y<bot+6)g.fillRect(-w,y,w*2,3);
  // tavan lambaları (üç sıra)
  g.globalCompositeOperation='lighter';
  for(let y=a+80;y<b-40;y+=140){if(y<top-80||y>bot+80)continue;for(const x of[-L*2,0,L*2]){gl(Sprites.glowY,x,y,150,.34);g.globalAlpha=.9;g.fillStyle='#fff3c6';g.fillRect(x-1.6,y-9,3.2,18)}}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  // yan kirişler ve iki ucunda portal kirişleri
  g.fillStyle='#4d535a';g.fillRect(-w-4,a,8,b-a);for(const q of exSegs(a,b,z,1))g.fillRect(w-4,q[0],8,q[1]-q[0]);
  for(const e of[a,b]){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-w-12,e-6,w*2+24,22);g.fillStyle='#a1a7ad';g.fillRect(-w-12,e-10,w*2+24,16);g.fillStyle='#caced2';g.fillRect(-w-12,e-10,w*2+24,3);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-w,e+4,w*2,4)}
  // üstten geçen kesişen yol (otoyolun üstünde yarı saydam, dışında dolu)
  g.fillStyle='#3d4247';g.fillRect(lx,cy-D/2,-w-lx,D);g.fillRect(w,cy-D/2,rx-w,D);g.fillStyle='rgba(61,66,71,.5)';g.fillRect(-w,cy-D/2,w*2,D);
  g.fillStyle='#d9dcdf';g.fillRect(lx,cy-D/2+6,rx-lx,2);g.fillRect(lx,cy+D/2-8,rx-lx,2);g.fillStyle='#e8c53a';for(let x=Math.ceil(lx/48)*48;x<rx;x+=48)g.fillRect(x,cy-1,26,2);
  g.fillStyle='#c3c8cd';g.fillRect(lx,cy-D/2-2,rx-lx,4);g.fillRect(lx,cy+D/2-2,rx-lx,4);
  drawCrossCars(cy,D,lx,rx,z.seed);
  // tünel girişi tabelası (sağ banket)
  if(b+270>top-40&&b+270<bot+40)uSign(lim+52,b+270,'ALT GEÇİT','TÜNEL')}

// ---------- Geçit çıkışı (v3.13) ----------
// Üst geçit (köprü) ve alt geçit (tünel) bölgelerinde sağ şeritten yeşil çıkış kapısını geçersen arabayla rampaya girersin:
// dünya 90° döner, geçit yolundan yeni bir otobana inersin. Çıkışta polis ve helikopter peşini bırakır. Ayar: CFG.pass.exit
const exSegs=(y0,y1,z,s)=>{if(s<0||!z.exit)return[[y0,y1]];const g0=z.cy+20,g1=z.cy+XC.r-60,o=[];if(g0>y0)o.push([y0,Math.min(g0,y1)]);if(g1<y1)o.push([Math.max(g1,y0),y1]);return o};
function exitCheck(){
  if(!XC.on||uT||rampJump||copMode||ambulanceMode||state!=='play')return;
  for(const z of ovZones){if(!z.exit||z.exUsed)continue;const ys=z.cy+XC.r;
    if(!z.exWarn&&!pop&&car.y<ys+1500&&car.y>ys+300){z.exWarn=true;say((z.type==='under'?'ALT GEÇİT':'ÜST GEÇİT')+' ÇIKIŞI YAKLAŞIYOR  •  İSTERSEN SAĞ ŞERİT',2.4)}
    if(!z.exPassed&&car.y<=ys){z.exPassed=true;if(car.x>laneX(CFG.lanes-1)-L*.55&&car.v>100){startExit(z);return}}}}
function startExit(z){
  const R=XC.r,xs=laneX(CFG.lanes-1),A=R*Math.PI/2,S=XC.len||2600;z.exUsed=true;
  const cols=['npcBlue','npcSilver','npcWine','red'];
  uT={exit:true,z,xs,ys:z.cy+R,R,A,S,end:A*2+S+420,s:0,o:clamp(car.x-xs,-L*.5,L*.5),h:0,t:0,
    tr:[0,1,2,3].map(i=>({s:A+420+i*S/4.3,o:(i%2?1:-1)*L*.48,v:190+i*18,k:cols[i]}))};
  cop=null;bullets.length=0;helis.length=0;hbul.length=0;heat=0;chaseT=0;heliCd=0;heliAlert=0;bombTruck=bombChaser=null;friendsReset();steerSm=0;
  say((z.type==='under'?'ALT GEÇİT':'ÜST GEÇİT')+'  •  DİREKSİYON SENDE',2.4);tone('triangle',420,200,.35,.07)}
// Geçit yolunun orta çizgisi: s = yol boyunca mesafe, h = yön (0 yukarı, +90° sağ)
function exPos(u,s){const R=u.R,Q=Math.PI/2,cx=u.xs+R,A=u.A,S=u.S;
  if(s<=0)return{x:u.xs,y:u.ys-s,h:0};
  if(s<A){const f=s/R;return{x:cx-R*Math.cos(f),y:u.ys-R*Math.sin(f),h:f}}
  if(s<A+S)return{x:cx+s-A,y:u.z.cy,h:Q};
  if(s<A*2+S){const t=(s-A-S)/R;return{x:cx+S+R*Math.sin(t),y:u.z.cy-R+R*Math.cos(t),h:Q-t}}
  return{x:cx+S+R,y:u.z.cy-R-(s-A*2-S),h:0}}
// Sürüş oyuncuda: gaz/fren hızı (ana döngüden), sağ/sol rampadaki yeri belirler
function runExit(dt){const u=uT,gp=pad();u.t+=dt;rampSafeT=Math.max(rampSafeT,.3);cop=null;helis.length=0;hbul.length=0;heat=0;chaseT=0;
  const raw=clamp(((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0)+TC.steer+gp.steer,-1,1);
  steerSm+=(raw-steerSm)*Math.min(1,dt*8);
  car.v=Math.min(car.v,620);u.s+=car.v*dt;
  const lim2=L-car.w/2-6;u.o+=steerSm*Math.min(1,car.v/140)*190*dt;
  if(Math.abs(u.o)>lim2){u.o=Math.sign(u.o)*lim2;car.v*=1-Math.min(.5,dt*.8)}
  for(const n of u.tr){n.s+=n.v*dt;if(Math.abs(n.s-u.s)<car.h*.92&&Math.abs(n.o-u.o)<car.w*.92){car.v=Math.min(car.v,n.v*.7);u.s=n.s+(u.s<n.s?-1:1)*car.h*.93;shake=Math.max(shake,.2)}}
  const p=exPos(u,u.s);car.x=p.x+Math.cos(p.h)*u.o;car.y=p.y+Math.sin(p.h)*u.o;
  car.ang=car.yaw=p.h+steerSm*.12;car.vx=0;skid=false;skidMarks(false);
  uRot+=(-p.h-uRot)*Math.min(1,dt*7);
  uFade=clamp((u.s-(u.end-160))/160,0,1);if(u.s>=u.end)finishExit()}
function finishExit(){
  const u=uT,v=car.v,z=u.z;
  car.x=laneX(2);car.ang=car.yaw=0;car.vx=0;uT=null;uRot=0;steerSm=0;
  npcs=[];coins=[];cyclists=[];P.length=K.length=0;lk[0]=lk[1]=null;riverBridges.length=0;rings.length=0;bullets.length=0;rampJump=null;
  curveSeed();ovReset();nextBridgeDist=dist+rnd(1050,1450);spawnT=0;
  camX=car.x*.35;camLA=0;camY=car.y;for(let i=0;i<6;i++)spawn(car.y-300-i*260,false);car.v=v;
  bonus+=XC.bonus;say((z.type==='under'?'ALT GEÇİTTEN ÇIKTIN':'ÜST GEÇİTTEN İNDİN')+'  •  YENİ OTOBAN  •  +'+XC.bonus+' PUAN',2.4)}
function xSign(x,y,t1,t2){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.roundRect(x-39,y-14,84,40,5);g.fill();
  g.fillStyle='#0d7a45';g.beginPath();g.roundRect(x-42,y-17,84,40,5);g.fill();g.strokeStyle='#e8f6ee';g.lineWidth=1.5;g.beginPath();g.roundRect(x-39,y-14,78,34,3);g.stroke();
  g.fillStyle='#fff';g.textAlign='center';g.font='800 12px system-ui,sans-serif';g.fillText(t1,x,y-1);g.font='700 10px system-ui,sans-serif';g.fillText(t2,x,y+13);g.textAlign='left'}
// Zemin katmanı: sağ şeritte yeşil boya + oklar, kapı çizgisi, çeyrek daire rampa ve (tünelde) geçit yolu
function drawExitRamps(top,bot,lx,rx){
  for(const z of ovZones){if(!z.exit)continue;const R=XC.r,xs=laneX(CFG.lanes-1),ys=z.cy+R,cx=xs+R;
    if(z.cy-420>bot||ys+620<top)continue;
    g.fillStyle='rgba(40,170,100,.26)';g.fillRect(xs-L/2+2,ys,L-4,560);
    g.fillStyle='rgba(235,255,240,.9)';g.fillRect(xs-L/2,ys-2,L,4);
    for(let y=ys+60;y<ys+540;y+=95){g.beginPath();g.moveTo(xs,y-18);g.lineTo(xs+16,y+10);g.lineTo(xs+5,y+6);g.lineTo(xs+5,y+24);g.lineTo(xs-5,y+24);g.lineTo(xs-5,y+6);g.lineTo(xs-16,y+10);g.closePath();g.fill()}
    g.save();g.lineCap='butt';
    g.strokeStyle='#42474d';g.lineWidth=L;g.beginPath();g.arc(cx,ys,R,Math.PI,Math.PI*1.5);g.stroke();
    if(z.type==='under'){g.fillStyle='#42474d';g.fillRect(cx-1,z.cy-L/2,rx-cx+30,L)}
    g.strokeStyle='rgba(233,233,228,.85)';g.lineWidth=2;
    for(const dr of[-1,1]){g.beginPath();g.arc(cx,ys,R+dr*(L/2-3),Math.PI,Math.PI*1.5);g.stroke();if(z.type==='under'){g.beginPath();g.moveTo(cx,z.cy+dr*(L/2-3));g.lineTo(rx+30,z.cy+dr*(L/2-3));g.stroke()}}
    g.restore();
    if(ys+300>top-40&&ys+300<bot+40)xSign(lim+52,ys+300,z.type==='under'?'ALT GEÇİT':'ÜST GEÇİT','SAĞ ŞERİT')}}
// Çıkış sırasında oyuncu aracı köprü/çatı katmanının da üstünde görünür (köprüde yükselir, tünelde gölgede kalır)
function drawExitCar(){
  if(!uT||!uT.exit||state!=='play')return;const u=uT;
  const line=(w,col,off,dash,dy)=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();
    for(let s=Math.max(-60,u.s-1500);s<=Math.min(u.end+900,u.s+1500);s+=24){const p=exPos(u,s);g.lineTo(p.x+Math.cos(p.h)*off,p.y+Math.sin(p.h)*off+(dy||0))}g.stroke()};
  g.save();g.lineCap='butt';g.lineJoin='round';
  line(L*2+22,'rgba(0,0,0,.28)',0,0,18);line(L*2+18,'#aeb4ba',0);line(L*2+4,'#6d737a',0);line(L*2-6,'#42474d',0);
  line(3,'#e9e9e4',-L+10);line(3,'#e9e9e4',L-10);line(3,'#e8c53a',0,[28,26]);g.restore();
  for(const n of u.tr){const p=exPos(u,n.s);spr(Sprites[n.k],p.x+Math.cos(p.h)*n.o,p.y+Math.sin(p.h)*n.o,p.h)}
  spr(car,car.x,car.y,car.yaw)}

// ---------- Arayüz senkronu ----------
function syncUI(){const k=(muted?1:0)+''+(copMode?1:0)+(state=='title'?1:0)+(state=='over'?1:0)+SET.gas+(lockGas?1:0)+(paused?1:0)+(cn>=FC.cost?1:0)+(frActive?1:0);if(k===lastUI)return;lastUI=k;root.classList.toggle('paused',paused);root.classList.toggle('over',state=='over');root.classList.toggle('ag',SET.gas==1);if(gasEl)gasEl.classList.toggle('lock',SET.gas==2&&lockGas);muBtn.classList.toggle('off',muted);if(frEl){frEl.classList.toggle('ready',cn>=FC.cost&&!frActive);frEl.classList.toggle('busy',frActive)}root.classList.toggle('cop',copMode);root.classList.toggle('title',state=='title');body.classList.toggle('over',state=='over'||state=='title')}

// ---------- 3B kamera (v3.15): arkadan eğik görünüm ve kokpit ----------
// Yol düz tuvale çizilir (yukarıdaki kod aynen çalışır), CSS perspektifle yatırılır; araçlar, ağaçlar, korkuluk ve direkler
// js/cam3d.js içinde gerçek perspektifle ekrana çizilir. Çarpışma ve fizik hiç değişmez; yalnızca çizim.
const C3=window.Cam3D;let c3p=null,c3real=null,c3q=[],c3key='',c3wheel=null;
const CAM_NAMES=['ÜSTTEN','ARKADAN 3B','KOKPİT'];
function camModeNow(){if(!C3||state==='title'||uT||uRot)return 0;const m=SET.cam|0;return m>0&&m<3?m:0}
function setCam(m){SET.cam=((m%3)+3)%3;SET.persist();say('KAMERA: '+CAM_NAMES[SET.cam],1.2)}
function enter3D(dt){
  const key=CM+'|'+W+'|'+H+'|'+QL;
  if(key!==c3key||!c3p){c3p=C3.setup(CM,W,H,QL);c3key=key;wcv=null}
  const p=c3p;c3real={W,H,DPR,zz,WM};C3.show(true);
  W=p.Wf;H=p.Hf;DPR=p.dpr;WM=p.WM;zz=p.zf;FOCv=p.FOC;tcv=C3.fcv;gM=C3.fg;g=gM;shx*=.35;shy*=.35;camY=car.y;c3q.length=0}
// Düz dünya çizimi sırasında bir araç 3B olarak çizilecekse sıraya alınır (yer gölgesi yine düz çizilir). true: 3B çizilecek
function v3(o,lift,ang){
  const gl3=window.Car3D&&Car3D.ready();if(!o.s||(!gl3&&Math.abs(ang)>.5))return false;
  lift=lift||0;g.save();g.globalAlpha=.3*(1-Math.min(.6,lift/200));g.fillStyle='#000';g.translate(o.x+3,o.y+5);g.rotate(gl3?ang:0);g.beginPath();g.roundRect(-o.w*.5,-o.h*.5,o.w,o.h,9);g.fill();g.restore();
  if(CM===2&&o===car)return true;
  c3q.push({o,lift,ang});return true}
function exit3D(dt){
  const p=c3p,fx=camX,fy=camY,cu=cRef;
  W=c3real.W;H=c3real.H;DPR=c3real.DPR;WM=c3real.WM;zz=c3real.zz;FOCv=.66;tcv=cv;gM=gM0;g=gM0;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  const shW=y=>{if(!CU.on)return 0;const m=p.WM*.94,raw=(roadC(y)-cu)*p.zf;return m*Math.tanh(raw/m)/p.zf};
  C3.skyStyle(night,CM);
  // ufuk sisi: düz tuvalin uzak kenarını yumuşatır
  const far=C3.proj(0,p.y1,0),fog=C3.fog||'#bcd';
  if(far&&far.y>-4){const fy2=Math.min(H,far.y);g.fillStyle=fog;g.fillRect(0,0,W,fy2+1);const gr=g.createLinearGradient(0,fy2,0,fy2+H*.14);gr.addColorStop(0,fog);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,fy2,W,H*.14)}
  else if(CM===1){const gr=g.createLinearGradient(0,0,0,H*.2);gr.addColorStop(0,fog);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.55;g.fillStyle=gr;g.fillRect(0,0,W,H*.2);g.globalAlpha=1}
  const items=[],Yr=y=>fy-y,Xr=(x,y)=>x-fx+shW(y);
  // v3.17: palmiye, kaya, agav, korkuluk ve direkler WebGL'de (araçlarla aynı derinlik tamponu). CFG.env3d.on:false ya da WebGL yoksa eski 2B çizim.
  const E3=!!(window.Car3D&&Car3D.hasEnv&&Car3D.hasEnv()&&!(CFG.env3d&&CFG.env3d.on===false));
  const yTop=fy-p.y1-60,yBot=fy-p.y0+60;
  // yol kenarı bitkileri ve kayalar
  for(let k=Math.floor(yTop/110);k<=Math.floor(yBot/110);k++)for(const sd of[-1,1]){
    const h=n=>hs(k*13.7+sd*5.3+n),r=h(1),t=r<.38?'palm':r<.52?'rock':r<.64?'agave':null;if(!t)continue;
    const wy=k*110+h(3)*110;if(nearBridge(wy,60)||ovCover(wy)||(sd<0&&uCover(wy)))continue;
    const wx=sd*(lim+70+h(2)*240),sc=(.8+h(4)*.6)*(t==='palm'?1.15:1.05);
    if(E3)Car3D.addEnv(t,Xr(wx,wy),Yr(wy),{s:sc,v:Math.floor(h(5)*12),yaw:h(6)*6.2832,ph:h(7)*60,t:h(8)});
    else items.push({y:wy,f:()=>C3.bill(g,t,Xr(wx,wy),Yr(wy),sc)})}
  // korkuluklar (90 birimlik parçalar)
  for(const sg of railSegs(yTop,yBot))for(const sd of[-1,1])for(const sub of uCut(sg[0],sg[1],sd)){
    for(let a=Math.max(sub[0],yTop);a<Math.min(sub[1],yBot);a+=90){const b2=Math.min(a+90,sub[1],yBot),x=sd*(lim+10);
      if(E3){const X0=Xr(x,b2),Y0=Yr(b2),X1=Xr(x,a),Y1=Yr(a);Car3D.addEnv('rail',X0,Y0,{mx:sd,sy:Math.max(.02,Math.hypot(X1-X0,Y1-Y0)/90),yaw:Math.atan2(X1-X0,Y1-Y0)});continue}
      items.push({y:(a+b2)/2-1000,f:()=>C3.rail(g,Xr(x,a),Yr(b2),Yr(a),night),yy:(a+b2)/2});items[items.length-1].y=(a+b2)/2}}
  eachLamp(yTop,yBot,(sd,y,px,hx)=>{if(E3)Car3D.addEnv('lamp',Xr(px,y),Yr(y),{mx:sd});else items.push({y:y,f:()=>C3.lamp(g,Xr(px,y),Xr(hx,y),Yr(y),night)})});
  // araçlar
  let vmax=-1e9;for(const q of c3q){const o=q.o,ry=o.y+o.h/2;items.push({y:o.y,f:()=>C3.drawVehicle(g,o,Xr(o.x,ry),Yr(ry),q.lift,q.ang)});if(o.y>vmax)vmax=o.y}
  if(E3)items.push({y:1e12,f:()=>Car3D.flush(g,{p,W,H,DPR,night,fog,time:rtm,ql:QL,wind:(CFG.env3d&&CFG.env3d.sway!=null)?CFG.env3d.sway:1,blob:(CFG.env3d&&CFG.env3d.blob!=null)?CFG.env3d.blob:1})});
  else if(window.Car3D&&vmax>-1e9)items.push({y:vmax+.01,f:()=>Car3D.flush(g,{p,W,H,DPR,night,fog,time:rtm,ql:QL})});
  items.sort((a,b)=>a.y-b.y);
  for(const it of items)it.f();
  c3q.length=0;
  if(CM===2){
    const behind=[];for(const n of npcs){const d=n.y-car.y;if(d>20&&d<760&&!n.wrecked)behind.push({dx:n.x-car.x,d,col:'#cfd3d6'})}
    const tcW=SET.controlMode===3&&TC.wheelHeld;
    c3wheel=C3.cockpit(g,W,H,{steer:tcW?TC.wheelAng:steerSm*1.45,kmh:Math.round(car.v*.2),rpm,gear:(gear+1)+'. VİTES',night,behind,cop:!!cop&&cop.y>car.y,t:rtm,nitroV:nos,nitro:nosOn?1:0})}
  else c3wheel=null}
// ---------- Çizim ----------
function wt(){g.setTransform(DPR,0,0,DPR,0,0);g.translate(W/2+shx,H*FOCv+shy);if(uRot)g.rotate(uRot);g.scale(zz,zz);g.translate(-camX,-camY)}
function spr(o,x,y,a){const c=(o.s&&window.Car3D&&Car3D.top(o))||o.s||o;g.save();g.translate(x,y);g.rotate(a||0);g.drawImage(c,-c.width/4,-c.height/4,c.width/2,c.height/2);g.restore()}
function drawVehicleDamage(v,level,dy){
  if(level<=0)return;const c=v.s||v,w=c.width/2,h=c.height/2,amount=clamp(level,0,4);g.save();g.translate(v.x,v.y-(dy||0));g.rotate(v===car?(v.yaw||v.ang||0):(v.ang||v.yaw||0));
  // Ön camdaki çatlak, kaportadaki çizikler ve ezik paneller hasar seviyesiyle belirginleşir.
  g.globalAlpha=Math.min(.92,.3+amount*.16);g.strokeStyle='rgba(16,20,25,.9)';g.lineWidth=1.5+amount*.35;g.beginPath();g.moveTo(-2,-h*.24);g.lineTo(-w*.11,-h*.33);g.lineTo(-w*.02,-h*.37);g.lineTo(w*.06,-h*.27);g.lineTo(w*.16,-h*.34);g.moveTo(-w*.02,-h*.37);g.lineTo(-w*.07,-h*.18);g.moveTo(w*.06,-h*.27);g.lineTo(w*.13,-h*.14);g.stroke();
  g.strokeStyle='rgba(226,229,225,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(-w*.02,-h*.36);g.lineTo(-w*.10,-h*.28);g.moveTo(w*.06,-h*.27);g.lineTo(w*.18,-h*.31);g.stroke();
  if(amount>1){g.strokeStyle='rgba(20,24,27,.78)';g.lineWidth=2;g.beginPath();g.moveTo(-w*.43,h*.03);g.lineTo(-w*.27,h*.08);g.lineTo(-w*.32,h*.16);g.moveTo(w*.42,h*.22);g.lineTo(w*.25,h*.26);g.lineTo(w*.31,h*.32);g.stroke()}
  if(amount>2){g.fillStyle='rgba(12,15,18,.48)';g.beginPath();g.ellipse(w*.31,h*.1,w*.13,h*.07,-.25,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,220,150,.72)';g.fillRect(-w*.45,-h*.46,5,2)}
  g.restore()}
function gl(img,x,y,sz,a){g.globalAlpha=a;g.drawImage(img,x-sz/2,y-sz/2,sz,sz)}
// Yol kenarı bitkileri ve kayalar (nehir bölgesinde çizilmez)
function decor(pass,top,bot){for(let k=Math.floor(top/110);k<=Math.floor(bot/110);k++)for(const s of[-1,1]){
const h=n=>hs(k*13.7+s*5.3+n),r=h(1),t=r<.38?'palm':r<.52?'rock':r<.64?'agave':null;
if(!t||(t=='palm')!=(pass==1)||nearBridge(k*110+h(3)*110,60)||ovCover(k*110+h(3)*110)||(s<0&&uCover(k*110+h(3)*110)))continue;
const c=Sprites[t],sc=.8+h(4)*.6;g.save();g.translate(s*(lim+70+h(2)*240),k*110+h(3)*110);g.rotate(h(5)*6.28);g.scale(sc,sc);
g.drawImage(c,-c.width/4,-c.height/4,c.width/2,c.height/2);g.restore()}}
// ---------- Nehir çizimi: akarsu, kıyılar, açılır köprü ve gemi (v2.9.7) ----------
const bankY=(x,s,b)=>s*(RV_W-14+9*Math.sin(x*.0105+s*1.9+b.id*2.3)+6*Math.sin(x*.027+b.id*.7+s)+3*Math.sin(x*.061+s*4));
// Su yüzeyi: derinliğe göre renk, akıntı çizgileri, koyu dalga izleri ve güneş parıltısı
function riverWater(b,lx,rx,clipFn){
  const y=b.centerY,span=rx-lx+260;
  g.save();clipFn();g.clip();
  const gr=g.createLinearGradient(0,y-RV_W,0,y+RV_W);gr.addColorStop(0,'#4aa9b2');gr.addColorStop(.14,'#2c8ba6');gr.addColorStop(.5,'#195e82');gr.addColorStop(.86,'#2c8ba6');gr.addColorStop(1,'#4aa9b2');
  g.fillStyle=gr;g.fillRect(lx-30,y-RV_W-40,rx-lx+60,RV_W*2+80);
  g.lineCap='round';g.strokeStyle='rgba(205,238,242,.24)';g.lineWidth=2;g.beginPath();
  for(let i=0;i<22;i++){const f=i/21,yy=y-RV_W+26+f*(RV_W*2-52),mid=1-Math.abs(f-.5)*2,sp=16+mid*34+hs(i*3.7)*10,len=40+hs(i*5.1+b.id)*100,xx=lx-130+((tm*sp+hs(i*9.3+b.id)*span)%span);g.moveTo(xx,yy);g.quadraticCurveTo(xx+len*.5,yy-2.4,xx+len,yy)}
  g.stroke();
  g.strokeStyle='rgba(6,44,66,.2)';g.lineWidth=2.6;g.beginPath();
  for(let i=0;i<14;i++){const yy=y-RV_W+40+hs(i*2.3+b.id)*(RV_W*2-80),len=60+hs(i*6.1)*120,xx=lx-150+((tm*(10+hs(i*1.7)*16)+hs(i*4.9+b.id)*span)%span);g.moveTo(xx,yy);g.quadraticCurveTo(xx+len*.5,yy+3,xx+len,yy)}
  g.stroke();
  g.fillStyle='#fff';
  for(let j=0;j<34;j++){const a=Math.pow(Math.max(0,Math.sin(tm*2.4+j*1.93)),8);if(a<.05)continue;g.globalAlpha=a*.55;g.fillRect(lx+hs(j*3.1+b.id)*(rx-lx),y-RV_W+24+hs(j*7.7+b.id)*(RV_W*2-48),5,1.6)}
  g.globalAlpha=1;g.restore();
}
// Kıyılar: kum/çamur şeridi, köpük, sazlıklar ve kayalar (dünya koordinatına sabit, kaydırırken titremez)
function riverBanks(b,lx,rx){
  const y=b.centerY,x0=Math.floor(lx/24)*24-24,n=Math.ceil((rx+24-x0)/24);
  for(const s of[-1,1]){
    const e=i=>y+bankY(x0+i*24,s,b);
    g.beginPath();for(let i=0;i<=n;i++){const x=x0+i*24;i?g.lineTo(x,e(i)):g.moveTo(x,e(i))}
    for(let i=n;i>=0;i--){const x=x0+i*24;g.lineTo(x,e(i)+s*(16+5*Math.sin(x*.05+s)))}
    g.closePath();g.fillStyle='#b4a77f';g.fill();
    g.beginPath();for(let i=0;i<=n;i++){const x=x0+i*24;i?g.lineTo(x,e(i)):g.moveTo(x,e(i))}
    for(let i=n;i>=0;i--){const x=x0+i*24;g.lineTo(x,e(i)+s*7)}
    g.closePath();g.fillStyle='rgba(66,82,76,.5)';g.fill();
    g.lineJoin='round';g.beginPath();for(let i=0;i<=n;i++){const x=x0+i*24,yy=e(i)-s*1.5;i?g.lineTo(x,yy):g.moveTo(x,yy)}
    g.strokeStyle='rgba(236,249,250,.5)';g.lineWidth=3.4;g.stroke();
    g.setLineDash([10,16]);g.lineDashOffset=-tm*14;g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=2;g.stroke();g.setLineDash([]);
    // sazlık, kaya ve kıyı taşları
    g.beginPath();g.strokeStyle='#5f8238';g.lineWidth=1.5;g.lineCap='round';
    const rocks=[],heads=[];
    for(let i=0;i<=n;i++){const x=x0+i*24,k=Math.round(x/24),r=hs(k*1.37+s*9.1+b.id*3.1),bx=x+(hs(k*2.9+s)-.5)*18,by=e(i)+s*(6+hs(k*5.3+s)*13);
      if(r<.4){const sw=Math.sin(tm*1.6+k)*1.6;for(let j=0;j<5;j++){const a=(s>0?Math.PI/2:-Math.PI/2)+(j-2)*.55+(hs(k+j*3.3)-.5)*.5,len=9+hs(k*7.7+j)*8;g.moveTo(bx,by);g.lineTo(bx+Math.cos(a)*len+sw,by+Math.sin(a)*len)}if(r<.2)heads.push([bx,by+s*11])}
      else if(r<.56)rocks.push([bx,by+s*4,3+hs(k*4.1)*4.5]);
    }
    g.stroke();
    g.fillStyle='#7a5a32';for(const h of heads){g.beginPath();g.ellipse(h[0],h[1],1.7,4,0,0,7);g.fill()}
    for(const r of rocks){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(r[0]+1.5,r[1]+2,r[2]*1.1,r[2]*.8,0,0,7);g.fill();g.fillStyle='#8c908b';g.beginPath();g.ellipse(r[0],r[1],r[2],r[2]*.78,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(r[0]-r[2]*.25,r[1]-r[2]*.25,r[2]*.45,r[2]*.3,0,0,7);g.fill()}
  }
}
function drawRiverWater(lx,rx,top,bot){
  for(const b of riverBridges){const y=b.centerY;if(y+RV_W+70<top||y-RV_W-70>bot)continue;
    riverBanks(b,lx,rx);
    const x0=Math.floor(lx/24)*24-24,n=Math.ceil((rx+24-x0)/24);
    riverWater(b,lx,rx,()=>{g.beginPath();for(let i=0;i<=n;i++){const x=x0+i*24,yy=y+bankY(x,-1,b);i?g.lineTo(x,yy):g.moveTo(x,yy)}for(let i=n;i>=0;i--){const x=x0+i*24;g.lineTo(x,y+bankY(x,1,b))}g.closePath()});
  }
}
// Gemi: büyük, ayrıntılı sprite + canlı baş dalgası, kıç izi, köpük, baca dumanı ve dönen radar
function drawRiverShip(b,lx,rx){
  const S=Sprites.ships[b.type],L=S.shipL,W=S.shipW,x=shipX(b);
  if(x+L/2+330<lx||x-L/2-330>rx)return;
  const y=b.centerY+Math.sin(tm*1.15+b.id)*1.3,sx=-L/2+6;
  g.save();g.translate(x,y);g.scale(b.dir,1);g.rotate(Math.sin(tm*.7+b.id*2)*.004);
  g.fillStyle='rgba(2,28,42,.3)';g.beginPath();g.ellipse(6,9,L*.5,W*.54,0,0,7);g.fill();
  g.lineCap='round';
  for(const s of[-1,1]){
    let gr=g.createLinearGradient(sx,0,sx-310,0);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.strokeStyle=gr;g.lineWidth=2.6;g.beginPath();g.moveTo(sx+6,s*W*.4);g.quadraticCurveTo(sx-120,s*W*.66,sx-310,s*(W*.98+14));g.stroke();
    g.lineWidth=1.5;g.beginPath();g.moveTo(sx+4,s*W*.3);g.quadraticCurveTo(sx-90,s*W*.46,sx-230,s*(W*.72+6));g.stroke()}
  for(let i=0;i<16;i++){const ph=(tm*1.25+i/16)%1,px=sx-ph*270,py=Math.sin(tm*4+i*1.7)*(5+ph*W*.34);g.fillStyle='rgba(236,249,251,'+(.4*(1-ph))+')';g.beginPath();g.arc(px,py,5+ph*11,0,7);g.fill()}
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2.4;g.setLineDash([16,14]);g.lineDashOffset=tm*30;
  for(const s of[-1,1]){g.beginPath();g.moveTo(-L/2+L*.2,s*(W/2+2.5));g.lineTo(L/2-L*.2,s*(W/2+2.5));g.stroke()}
  g.setLineDash([]);
  g.drawImage(S,-S.width/4,-S.height/4,S.width/2,S.height/2);
  const bx=L/2;
  for(const s of[-1,1]){g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(bx-3,0);g.quadraticCurveTo(bx-32,s*W*.47,bx-104,s*(W/2+18));g.lineTo(bx-84,s*(W/2+3));g.quadraticCurveTo(bx-24,s*W*.34,bx+4,0);g.fill();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.moveTo(bx-1,s*2);g.quadraticCurveTo(bx-30,s*W*.45,bx-100,s*(W/2+14));g.stroke()}
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(bx+2,0,9,5.5,0,0,7);g.fill();
  for(let k=0;k<6;k++){const age=(tm*.5+k/6)%1,px=S.fun[0]-age*150,py=-age*36+Math.sin(tm*.9+k*2)*3,a=.36*(1-age)*Math.min(1,age/.08);g.fillStyle='rgba(74,78,82,'+a+')';g.beginPath();g.arc(px,py,6+age*22,0,7);g.fill()}
  g.save();g.translate(S.radar[0],S.radar[1]);g.rotate(tm*2.6);g.strokeStyle='#eef3f4';g.lineWidth=1.8;g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.fillStyle='#d42a2a';g.fillRect(7,-1,2.4,2);g.restore();
  g.restore();
}
function riverLamps(b){const o=[],W2=lim+6;for(const s of[-1,1])for(const t of[-1,1]){o.push([t*(W2-12),b.centerY+s*(RV_G+8),'R',(Math.floor(tm*2.2+s*.5+(t>0?.5:0))%2)?1:.25]);o.push([t*(W2+34),b.centerY+s*(RV_G+38),'W',1])}return o}
// Yolun işaretleri (şerit çizgileri); köprü kanatlarında da aynı çizim kullanılır
function drawRoadMarks(top,bot){
  g.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<CFG.lanes;i++){const cx=laneX(i);g.fillRect(cx-22,top,9,bot-top);g.fillRect(cx+13,top,9,bot-top)}
  g.fillStyle='rgba(255,255,255,.5)';for(let y=Math.floor(top/24)*24;y<bot;y+=24){g.fillRect(-half-8,y,8,12);g.fillRect(half,y,8,12)}
  g.fillStyle=CFG.pal.line;g.fillRect(-half+2,top,4,bot-top);g.fillRect(half-6,top,4,bot-top);
  const y0=Math.floor(top/80)*80;
  for(let i=1;i<CFG.lanes;i++){const x=-half+L*i;if(i==CFG.lanes/2){g.fillStyle='#e8c547';g.fillRect(x-5,top,3,bot-top);g.fillRect(x+2,top,3,bot-top);g.fillStyle=CFG.pal.line}else for(let y=y0;y<bot;y+=80)g.fillRect(x-2,y,4,40)}
}
// Açılır köprü: ortada gemi için açık kanal, iki yanda yükselmiş kanatlar, kuleler ve uyarı ışıkları
function drawRiverBridgeDecks(top,bot,lx,rx){
  const W2=lim+6;
  for(const b of riverBridges){const y=b.centerY;if(y+RV_D+80<top||y-RV_D-80>bot)continue;
    g.save();g.beginPath();g.rect(-W2-2,y-RV_G,W2*2+4,RV_G*2);g.clip();
    riverWater(b,lx,rx,()=>{g.beginPath();g.rect(-W2-2,y-RV_G,W2*2+4,RV_G*2)});
    for(const s of[-1,1]){const sg=g.createLinearGradient(0,y+s*RV_G,0,y+s*(RV_G-36));sg.addColorStop(0,'rgba(2,22,34,.65)');sg.addColorStop(1,'rgba(2,22,34,0)');g.fillStyle=sg;g.fillRect(-W2-2,Math.min(y+s*RV_G,y+s*(RV_G-36)),W2*2+4,36)}
    g.restore();
    drawRiverShip(b,lx,rx);
    for(const s of[-1,1]){
      const y1=y+s*RV_G,y2=y+s*RV_D,lo=Math.min(y1,y2),hi=Math.max(y1,y2),h=hi-lo;
      g.fillStyle='rgba(2,24,36,.36)';g.fillRect(-W2-14,lo+9,W2*2+28,h);
      g.fillStyle=pat.road;g.fillRect(-W2,lo,W2*2,h);
      const dg=g.createLinearGradient(0,y1,0,y2);dg.addColorStop(0,'rgba(190,204,208,.34)');dg.addColorStop(.4,'rgba(130,146,152,.2)');dg.addColorStop(1,'rgba(70,84,90,.16)');g.fillStyle=dg;g.fillRect(-W2,lo,W2*2,h);
      g.save();g.beginPath();g.rect(-W2,lo,W2*2,h);g.clip();drawRoadMarks(lo,hi);
      g.strokeStyle='rgba(20,26,30,.42)';g.lineWidth=2;for(let d=70;d<RV_D-RV_G;d+=70){const yy=y1+s*d;g.beginPath();g.moveTo(-W2,yy);g.lineTo(W2,yy);g.stroke()}
      g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1;for(let d=71.5;d<RV_D-RV_G;d+=70){const yy=y1+s*d;g.beginPath();g.moveTo(-W2,yy);g.lineTo(W2,yy);g.stroke()}
      // kanat ucundaki sarı-siyah uyarı şeridi
      const bandH=20,ya=y1,yb=y1+s*bandH;g.fillStyle='#22282c';g.fillRect(-W2,Math.min(ya,yb),W2*2,bandH);g.fillStyle='#f0c231';
      for(let x=-W2-bandH;x<W2;x+=26){g.beginPath();g.moveTo(x,ya);g.lineTo(x+13,ya);g.lineTo(x+13+bandH*.55,yb);g.lineTo(x+bandH*.55,yb);g.closePath();g.fill()}
      g.restore();
      // çelik ucu, ana kirişler ve bağlantı derzi
      g.fillStyle='#e0e7e8';g.fillRect(-W2,y1-s*3,W2*2,6);g.fillStyle='#2f393e';g.fillRect(-W2,y1-s*3+(s>0?3:0),W2*2,3);
      for(const t of[-1,1]){const gx=t<0?-W2:W2-10;const gg=g.createLinearGradient(gx,0,gx+10,0);gg.addColorStop(0,'#59666c');gg.addColorStop(1,'#3a454a');g.fillStyle=gg;g.fillRect(gx,lo,10,h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(gx+(t<0?1:8),lo,1.2,h)}
      g.fillStyle='#262e32';g.fillRect(-W2,y2-s*3,W2*2,6);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-W2,y2+(s>0?-3:2),W2*2,1.2);
      // mafsal kuleleri (beton ayak + çelik kule)
      for(const t of[-1,1]){const tx=t*(W2+34),ty=y+s*(RV_G+38);
        g.fillStyle='rgba(2,24,36,.4)';g.fillRect(tx-22+7,ty-22+9,44,44);
        g.fillStyle='#9ba4a2';g.fillRect(tx-22,ty-22,44,44);g.strokeStyle='#59625f';g.lineWidth=1.5;g.strokeRect(tx-22,ty-22,44,44);
        const tg=g.createLinearGradient(tx-15,ty-15,tx+15,ty+15);tg.addColorStop(0,'#7a888e');tg.addColorStop(1,'#46545b');g.fillStyle=tg;g.fillRect(tx-15,ty-15,30,30);
        g.fillStyle='#1b2b35';g.fillRect(tx-10,ty-4,20,5);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(tx-15,ty-15,30,3);
        g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.strokeRect(tx-15,ty-15,30,30)}
    }
    for(const l of riverLamps(b)){g.fillStyle=l[2]==='R'?'rgba(255,50,40,'+(.35+.65*l[3])+')':'#fff2c4';g.beginPath();g.arc(l[0],l[1],l[2]==='R'?3.4:3,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.stroke()}
  }
}
// Gece: gemi seyir ışıkları, ileri projektör, köprü uyarı lambaları (toplamsal ışık geçişinde)
function drawRiverLights(){
  for(const b of riverBridges){if(Math.abs(b.centerY-camY)>1500)continue;
    const S=Sprites.ships[b.type],sx=shipX(b),y=b.centerY,d=b.dir;
    for(const l of S.lights){const img=l[2]==='R'?Sprites.glowR:l[2]==='G'?Sprites.glowG:l[2]==='O'?Sprites.glowO:Sprites.glowW;gl(img,sx+l[0]*d,y+l[1],l[2]==='W'?46:30,.22+.7*night)}
    if(night>.08&&QL<2){g.save();g.translate(sx+d*S.shipL/2,y);g.rotate(d>0?Math.PI/2:-Math.PI/2);g.globalAlpha=night*.6;g.drawImage(Sprites.cone,-45,-320,90,320);g.restore();g.globalAlpha=1}
    for(const l of riverLamps(b))gl(l[2]==='R'?Sprites.glowR:Sprites.glowW,l[0],l[1],l[2]==='R'?44:60,l[2]==='R'?.85*l[3]:.18+.6*night);
  }
}
// Korkuluk parçaları: açık köprü boşluğunda korkuluk kesilir
function railSegs(top,bot){let segs=[[top,bot]];for(const b of riverBridges){const a=b.centerY-RV_G-6,z=b.centerY+RV_G+6,out=[];for(const s of segs){if(z<=s[0]||a>=s[1]){out.push(s);continue}if(a>s[0])out.push([s[0],a]);if(z<s[1])out.push([z,s[1]])}segs=out}return segs}
// Havadaki araç/bisikletli için gölge
function airShadow(o,k,sc){g.save();g.globalAlpha=.34-.18*k;g.fillStyle='#000';g.beginPath();g.ellipse(o.x,o.y+(o.h||40)*.34,(o.w||40)*.55*(1+k*.5)*(sc||1),(o.h||40)*.21*(1+k*.5)*(sc||1),0,0,7);g.fill();g.restore()}
function sprAir(o){const k=bjLift(o);if(k>0)airShadow(o,k);if(CM&&!counterFlow&&v3(o,k*86/zz,o.ang||0))return;spr(o,o.x,o.y-k*86/zz,(o.ang||0)+(counterFlow?Math.PI:0))}

// Aydınlatma direkleri: iki yanda dönüşümlü, geceleri yolu aydınlatır
const LAMP=388; // şerit 68 px = 3,5 m  =>  20 m ≈ 388 px
function eachLamp(top,bot,fn){for(let k=Math.floor(top/LAMP)-1;k<=Math.floor(bot/LAMP)+1;k++)for(const s of[-1,1]){const y=k*LAMP;if(y<top-60||y>bot+60||nearBridge(y,24)||ovCover(y))continue;fn(s,y,s*(lim+34),s*(lim+34)-s*44)}}
function drawLamps(top,bot){g.lineCap='round';eachLamp(top,bot,(s,y,px,hx)=>{
g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=4;g.beginPath();g.moveTo(px+3,y+4);g.lineTo(hx+3,y+4);g.stroke();
g.strokeStyle='#50565c';g.lineWidth=4;g.beginPath();g.moveTo(px,y);g.lineTo(hx,y);g.stroke();
g.fillStyle='#2e3237';g.beginPath();g.arc(px,y,6,0,7);g.fill();
g.fillStyle=night>.25?'#ffc24d':'#cfcdc0';g.beginPath();g.ellipse(hx,y,8,4.5,0,0,7);g.fill()})}
// Kilometre tabelaları: her 1000 m'de bir
function drawKmSigns(top,bot){const k0=Math.max(1,Math.ceil(-bot/10000)),k1=Math.floor(-top/10000);
for(let k=k0;k<=k1;k++){const y=-k*10000,x=lim+58;if(nearBridge(y,40))continue;
g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.roundRect(x-26,y-11,58,28,5);g.fill();
g.fillStyle='#1f6b4a';g.beginPath();g.roundRect(x-29,y-14,58,28,5);g.fill();
g.strokeStyle='#e9f3ec';g.lineWidth=1.5;g.beginPath();g.roundRect(x-26,y-11,52,22,3);g.stroke();
g.fillStyle='#fff';g.font='800 13px system-ui,sans-serif';g.textAlign='center';g.fillText(k+' KM',x,y+4.5);g.textAlign='left'}}
function lights(v,ang,nt,brake,isP){const c=Math.cos(ang),s=Math.sin(ang),hw=v.w*.3,hh=v.h/2;
for(const sx of[-1,1]){
gl(Sprites.glowR,v.x+sx*hw*c-hh*s,v.y+sx*hw*s+hh*c,brake?58:34,brake?.95:.3+.3*nt);
if(nt>.05)gl(Sprites.glowW,v.x+sx*hw*c+hh*s,v.y+sx*hw*s-hh*c,52,.9*nt)}
if(nt>.05&&(isP||QL<2)){g.save();g.translate(v.x+hh*s,v.y-hh*c);g.rotate(ang);g.globalAlpha=nt*(isP?1:.45);g.drawImage(Sprites.cone,-45,-300,90,300);g.restore()}
if(v.sig&&Math.floor(tm*5)%2){for(const e of[-1,1])gl(Sprites.glowO,v.x+v.sig*v.w*.5*c-e*hh*s,v.y+v.sig*v.w*.5*s+e*hh*c,34,.95)}}
// Ekrana sığan en büyük yazı boyutu
function fitFont(txt,weight,maxPx,maxW){let px=maxPx;g.font=weight+' '+px+'px system-ui,sans-serif';while(px>10&&g.measureText(txt).width>maxW){px--;g.font=weight+' '+px+'px system-ui,sans-serif'}}
// ---------- Menüler: garaj, oyun sonu, duraklatma, geri sayım ----------
const ease=q=>1-Math.pow(1-clamp(q,0,1),3),prevCache=new Map();
// Seçili araç önizlemesi bir kez ışıltılı olarak önbelleğe alınır (shadowBlur her karede çizilirse mobilde çok yavaştır)
function previewOf(m){let c=prevCache.get(m);if(c&&c.src!==m.sprite)c=null;if(!c){const pad=24,w=m.sprite.width/2,h=m.sprite.height/2;c=document.createElement('canvas');c.width=Math.ceil((w+pad*2)*2);c.height=Math.ceil((h+pad*2)*2);
const x=c.getContext('2d');x.scale(2,2);x.shadowColor=m.color;x.shadowBlur=13;x.drawImage(m.sprite,pad,pad,w,h);c.pad=pad;c.sw=w;c.sh=h;c.src=m.sprite;prevCache.set(m,c)}return c}
function mbtn(id,x,y,w,h,fill,stroke,label,font,col,sc){const pr=pressed(id);g.save();g.translate(x+w/2,y+h/2);const k=(pr?.95:1)*(sc||1);g.scale(k,k);g.translate(-x-w/2,-y-h/2);if(pr)g.globalAlpha*=.82;
g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,Math.min(14,h/2));g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke()}
if(label){g.fillStyle=col;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(label,x+w/2,y+h/2+1,w-16);g.textBaseline='alphabetic'}g.restore()}
// ---------- Garaj (v3.9.0): sade showroom — dönen platform, tek büyük araç, kaydırmalı araç şeridi ----------
let gPos=-1,gLast=0,gbg=null,gbgKey='';
const hexA=(c,a)=>{const n=parseInt(((c&&c[0]=='#'?c:'#ffd84a')+'').slice(1,7),16)||0;return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'};
// Yerleşim: alttan yukarı hesaplanır, her ekran boyunda taşmadan sığar
function garLayout(){
const land=W>H,tu=touchUI(),sb=safe.b,N=Sprites.garageCars.length,L={land,tu,N};
const px=Math.max(12,safe.l+8),pr=Math.max(12,safe.r+8);L.px=px;L.pr=pr;
L.ty=Math.max(H*(land?.105:.095),safe.t+(tu&&!land?82:34));L.subY=L.ty+(land?17:Math.max(20,H*.036));
L.th=land?clamp(H*.13,40,54):clamp(H*.085,46,64);L.bh=land?clamp(H*.105,36,44):clamp(H*.07,44,52);
L.revY=H-sb-9;L.by=L.revY-16-(tu?0:14)-L.bh;
L.aw=land?34:40;
if(!land){
 L.carY=L.by-14-L.th;L.barY=L.carY-14-36;L.descY=L.barY-10;L.nameY=L.descY-18;
 const top=L.subY+14,bot=L.nameY-24;L.top=top;L.bot=bot;L.R=clamp(Math.min(W*.36,(bot-top)/2,120),46,120);L.cx=W/2;L.cy=(top+bot)/2;
}else{
 L.carY=L.revY-22-L.th;L.by=L.carY-12-L.bh;
 const top=L.subY+12,bot=L.carY-12;L.top=top;L.bot=bot;L.cx=px+(W*.5-px)/2;L.R=clamp(Math.min((W*.5-px)/2.15,(bot-top)/2,120),40,120);L.cy=(top+bot)/2;
 L.colX=W*.54;L.colW=W-L.colX-pr;L.y1=Math.max(L.subY+30,L.cy-74);L.by=Math.max(L.by,L.y1+118);L.by=Math.min(L.by,L.carY-12-L.bh);
}
return L}
// Sabit arka plan (zemin, spot ışığı, platform, park çizgileri) bir kez önbelleğe çizilir
function garBg(L){
const key=[W,H,DPR,L.tu?1:0,safe.t,safe.b,safe.l,safe.r].join('x');if(gbg&&gbgKey===key)return gbg;
const c=document.createElement('canvas');c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);const x=c.getContext('2d');x.scale(DPR,DPR);
let gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#090c13');gr.addColorStop(.5,'#121827');gr.addColorStop(1,'#07090e');x.fillStyle=gr;x.fillRect(0,0,W,H);
// zemin karoları
const T=Math.max(46,Math.round(Math.min(W,H)/7));x.strokeStyle='rgba(255,255,255,.04)';x.lineWidth=1;x.beginPath();
for(let X=L.cx%T;X<W;X+=T){x.moveTo(X+.5,0);x.lineTo(X+.5,H)}for(let Y=L.cy%T;Y<H;Y+=T){x.moveTo(0,Y+.5);x.lineTo(W,Y+.5)}x.stroke();
// tavan spot ışığı
gr=x.createRadialGradient(L.cx,L.cy-L.R*.2,0,L.cx,L.cy,L.R*2.7);gr.addColorStop(0,'rgba(255,240,205,.27)');gr.addColorStop(.45,'rgba(255,240,205,.08)');gr.addColorStop(1,'rgba(255,240,205,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
// park alanı köşe çizgileri
const bw=Math.min(L.R*1.4,L.cx-6),bh=Math.min(L.R*1.3,(L.bot-L.top)/2),cl=Math.min(26,L.R*.3);x.strokeStyle='rgba(255,216,74,.7)';x.lineWidth=3;x.lineCap='square';
for(const sx of[-1,1])for(const sy of[-1,1]){const px=L.cx+sx*bw,py=L.cy+sy*bh;x.beginPath();x.moveTo(px-sx*cl,py);x.lineTo(px,py);x.lineTo(px,py-sy*cl);x.stroke()}
// dönen platform
x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(L.cx+2,L.cy+5,L.R+4,0,7);x.fill();
gr=x.createRadialGradient(L.cx,L.cy-L.R*.25,L.R*.1,L.cx,L.cy,L.R);gr.addColorStop(0,'#2a3348');gr.addColorStop(.7,'#141a28');gr.addColorStop(1,'#0b0f18');
x.fillStyle=gr;x.beginPath();x.arc(L.cx,L.cy,L.R,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.24)';x.lineWidth=2;x.stroke();
x.strokeStyle='rgba(255,216,74,.32)';x.lineWidth=1.5;x.beginPath();x.arc(L.cx,L.cy,L.R+7,0,7);x.stroke();
x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;x.beginPath();x.arc(L.cx,L.cy,L.R*.72,0,7);x.stroke();
x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.2;x.beginPath();
for(let i=0;i<60;i++){const a=i/60*6.2832,r1=L.R*.955,r2=L.R*(i%5?.975:.99);x.moveTo(L.cx+Math.cos(a)*r1,L.cy+Math.sin(a)*r1);x.lineTo(L.cx+Math.cos(a)*r2,L.cy+Math.sin(a)*r2)}x.stroke();
// araç şeridi rafı
const rx=L.px,rw=W-L.px-L.pr;x.fillStyle='rgba(255,255,255,.035)';x.beginPath();x.roundRect(rx,L.carY-8,rw,L.th+16,16);x.fill();x.strokeStyle='rgba(255,255,255,.09)';x.lineWidth=1;x.stroke();
// kenar karartması
gr=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.78);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.62)');x.fillStyle=gr;x.fillRect(0,0,W,H);
gbg=c;gbgKey=key;return c}
function drawTitle(){
const now=performance.now(),te=ease((now-titleAt)/520),L=garLayout(),land=L.land,tu=L.tu,N=L.N,px=L.px,pr=L.pr,
model=Sprites.garageCars[skin]||Sprites.garageCars[0],st=model.stats||Sprites.garageCars[0].stats,ac=model.color;
const dt=Math.min(.05,Math.max(0,(now-gLast)/1000));gLast=now;
if(gPos<0||!isFinite(gPos))gPos=skin;
const dl=((skin-gPos+N/2)%N+N)%N-N/2;gPos+=dl*Math.min(1,dt*11);if(Math.abs(dl)<.003)gPos=skin;gPos=((gPos%N)+N)%N;
g.drawImage(garBg(L),0,0,W,H);g.textAlign='center';
// başlık
g.save();g.globalAlpha=te;g.translate(0,(1-te)*-16);
g.fillStyle='#fff';fitFont('ASFALT RÜZGÂRI','900',40,W-32);g.fillText('ASFALT RÜZGÂRI',W/2,L.ty);
g.fillStyle='#ffd84a';g.font='800 12px system-ui,sans-serif';g.fillText('GARAJ  •  '+(skin+1)+' / '+N+(SH.on?'  •  ALTIN '+cn:''),W/2,L.subY);g.restore();
// platform üstünde seçili araç
const sq=ease((now-swapAt)/240);
g.save();g.globalAlpha=te;
let gl=g.createRadialGradient(L.cx,L.cy,0,L.cx,L.cy,L.R*1.02);gl.addColorStop(0,hexA(ac,.36*(.45+.55*sq)));gl.addColorStop(1,hexA(ac,0));g.fillStyle=gl;g.beginPath();g.arc(L.cx,L.cy,L.R,0,7);g.fill();
g.save();g.translate(L.cx,L.cy);g.rotate(now*.00035+(1-sq)*swapDir*1.7);g.strokeStyle=hexA(ac,.62);g.lineWidth=2;g.lineCap='round';g.setLineDash([L.R*.17,L.R*.11]);g.beginPath();g.arc(0,0,L.R*.9,0,7);g.stroke();g.restore();
const pc=previewOf(model),k=Math.min(L.R*1.62/pc.sh,1.85),dw=pc.width/2*k,dh=pc.height/2*k;
const lkNow=isLocked(skin);g.globalAlpha=te*(.3+.7*sq)*(lkNow?.5:1);g.save();g.translate(L.cx+swapDir*70*(1-sq),L.cy);g.rotate(Math.sin(now/950)*.03*sq);const t3=window.Car3D&&Car3D.thumb(model,now/1400);if(t3)g.drawImage(t3,-dh*.72,-dh*.72,dh*1.44,dh*1.44);else g.drawImage(pc,-dw/2,-dh/2,dw,dh);g.restore();g.globalAlpha=te;if(lkNow)lockIcon(L.cx,L.cy-L.R*.06,Math.max(20,L.R*.34));
// araç adı, açıklama, özellik çubukları
const nameY=land?L.y1:L.nameY,descY=land?L.y1+17:L.descY,cx2=land?L.colX+L.colW/2:W/2,tw=land?L.colW:W-px-pr;
g.fillStyle='#fff';fitFont(model.name,'900',land?24:Math.min(26,W/14),tw-8);g.fillText(model.name,cx2,nameY);
g.fillStyle=lkNow?'#ffb84a':'rgba(255,255,255,.66)';g.font=(lkNow?'800 ':'600 ')+(land?10:11)+'px system-ui,sans-serif';g.fillText(lkNow?'KİLİTLİ  •  '+carPrice(skin)+' ALTIN':model.desc,cx2,descY,tw-8);
const bars=[['HIZ '+Math.round(st.topSpeed*.2),(st.topSpeed-650)/450],['İVME',(st.accel-.7)/.55],['DİREKSİYON',(st.steer-.8)/.4],['YOL TUTUŞ',(st.grip-.8)/.4]];
const gw=land?L.colW:Math.min(300,W-px-pr),gx0=land?L.colX:(W-gw)/2,two=!land,cw=two?(gw-14)/2:gw,by0=land?L.y1+36:L.barY+8;
bars.forEach((q,i)=>{const cx=two?gx0+(i%2)*(cw+14):gx0,cy=two?by0+(i>>1)*18:by0+i*17,lw=two?62:70,tw2=cw-lw,v=clamp(q[1],.06,1)*(.3+.7*sq);
g.textAlign='left';g.fillStyle='rgba(255,255,255,.7)';g.font='700 9px system-ui,sans-serif';g.fillText(q[0],cx,cy+4);
g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.roundRect(cx+lw,cy-1,tw2,6,3);g.fill();
g.fillStyle='hsl('+(40+v*80|0)+',85%,58%)';g.beginPath();g.roundRect(cx+lw,cy-1,tw2*v,6,3);g.fill()});g.textAlign='center';
// araç şeridi (kaydırmalı, yalnız birkaç araç görünür)
garageHit=[];arrowHit=[];window.Tuning&&Tuning.tick(Sprites.garageCars[skin]);
const cyC=L.carY+L.th/2,aw=L.aw,avail=W-2*(px+aw+8),sp=Math.min(land?84:78,avail/(land?7:5));
for(const d of[-1,1]){const ax=d<0?px+4:W-pr-aw-4,ay=L.carY-2,ah=L.th+4;mbtn('arr'+d,ax,ay,aw,ah,'rgba(255,255,255,.08)','rgba(255,255,255,.22)');
g.strokeStyle='#ffd84a';g.lineWidth=3;g.lineCap='round';g.lineJoin='round';g.beginPath();const ccx=ax+aw/2,ccy=ay+ah/2;g.moveTo(ccx-d*4,ccy-8);g.lineTo(ccx+d*4,ccy);g.lineTo(ccx-d*4,ccy+8);g.stroke();arrowHit.push([ax-8,ay-8,aw+16,ah+16,d])}
// seçili aracın arkasında sarı ışık
gl=g.createRadialGradient(W/2,cyC,0,W/2,cyC,L.th*.8);gl.addColorStop(0,'rgba(255,216,74,.24)');gl.addColorStop(1,'rgba(255,216,74,0)');g.fillStyle=gl;g.fillRect(W/2-L.th,cyC-L.th,L.th*2,L.th*2);
const f0=Math.floor(gPos)-4,f1=Math.ceil(gPos)+4;
for(let i=f0;i<=f1;i++){const o=i-gPos,ao=Math.abs(o);if(ao*sp>avail/2-4)continue;
 const idx=((i%N)+N)%N,v=Sprites.garageCars[idx],scl=1-Math.min(ao,3)*.16,al=ao<.5?1:clamp(1.1-ao*.3,.15,.78),xx=W/2+o*sp,sa=v.sprite.width/v.sprite.height,ih=L.th*.84*scl,iw=ih*sa;
 const lki=isLocked(idx);g.globalAlpha=te*al*(lki?.45:1);const t3=window.Car3D&&Car3D.thumb(v,ao<.5?performance.now()/1400:undefined);if(t3){const z=ih*(ao<.5?1.5:1.2);g.drawImage(t3,xx-z/2,cyC-z/2,z,z)}else g.drawImage(v.sprite,xx-iw/2,cyC-ih/2,iw,ih);if(lki){g.globalAlpha=te*al;lockIcon(xx,cyC,Math.max(9,ih*.2))}if(ao>.5)garageHit.push([xx-sp/2,L.carY-6,sp,L.th+12,idx])}
g.globalAlpha=te;g.fillStyle='#ffd84a';g.beginPath();g.roundRect(W/2-11,L.carY+L.th+1,22,3,2);g.fill();
// başla düğmesi ve alt yazı
const bw=land?Math.min(L.colW,260):Math.min(260,W-64),bx=land?L.colX+(L.colW-bw)/2:(W-bw)/2;
const sp0=carPrice(skin),canBuy=cn>=sp0;mbtn('start',bx,L.by,bw,L.bh,lkNow?(canBuy?'#38c172':'#d35a3f'):'#ffd84a',null,lkNow?(canBuy?'KİLİDİ AÇ  •  '+sp0+' ALTIN':'ALTIN AL (FN)  •  '+sp0):'SÜRÜŞE BAŞLA','900 15px system-ui,sans-serif',lkNow&&canBuy?'#06210f':lkNow?'#fff':'#171717',1+.018*Math.sin(now/260));garageStartHit=[bx,L.by,bw,L.bh];
if(garMsg&&now-garMsgT<2400){g.fillStyle='#ffd84a';g.font='800 12px system-ui,sans-serif';g.fillText(garMsg,W/2,L.by-7,W-24)}
g.fillStyle='rgba(255,255,255,.5)';g.font='600 10px system-ui,sans-serif';
if(!tu)g.fillText('← / → araç seç  •  ENTER başla',W/2,L.revY-14);
g.fillStyle='rgba(255,255,255,.4)';g.font='10px system-ui,sans-serif';g.fillText('Rekor '+best+'  •  v'+CFG.ver,W/2,L.revY);
g.restore();g.textAlign='left'}
function drawOver(){
const now=performance.now(),oa=clamp((now-overAt)/320,0,1),oe=ease(oa),land=W>H,tu=touchUI(),sb=safe.b;
g.fillStyle='rgba(0,0,0,'+.55*oa+')';g.fillRect(0,0,W,H);g.save();g.globalAlpha=oa;g.translate(0,(1-oe)*22);g.textAlign='center';
const cy=H*(land?.36:.38);
g.fillStyle='#fff';fitFont(overMsg,'800',Math.min(56,W/7),W-24);g.fillText(overMsg,W/2,cy);
g.font='700 20px system-ui,sans-serif';g.fillStyle=newBest?'#ffd84a':'#fff';g.fillText(newBest?'YENİ REKOR!  Skor '+score:'Skor '+score+'  •  Rekor '+best,W/2,cy+36,W-24);
g.fillStyle='rgba(255,255,255,.7)';g.font='14px system-ui,sans-serif';g.fillText('Altın '+cn+'  •  En yüksek hız '+Math.round(topV*.2)+' km/h',W/2,cy+64,W-24);
let oy=cy+90;if(copMode){g.fillText('Yakalanan kaçak: '+caught,W/2,oy);oy+=24}if(overNote){g.fillStyle='rgba(255,200,160,.9)';g.fillText(overNote,W/2,oy,W-24);oy+=24}
const bh=land?42:48,bw=Math.min(158,(W-48)/2),gx=10,rv=canRevive();let by=Math.min(oy+14,H-sb-bh-34-(rv?bh+10:0));const bx=W/2-bw-gx/2;ovHit=[];
if(rv){const c=reviveCost(),ok=cn>=c,fw=bw*2+gx;mbtn('orev',bx,by,fw,bh,ok?'#38c172':'rgba(56,193,114,.22)',ok?null:'rgba(56,193,114,.75)',ok?'DEVAM ET  •  '+c+' ALTIN':'ALTIN AL  •  '+c+' GEREK','900 14px system-ui,sans-serif',ok?'#06210f':'#d6f5e1');ovHit.push([bx,by,fw,bh,'revive']);by+=bh+10}
mbtn('oretry',bx,by,bw,bh,'#ffd84a',null,'TEKRAR DENE','900 14px system-ui,sans-serif','#171717');ovHit.push([bx,by,bw,bh,'retry']);
mbtn('ogarage',bx+bw+gx,by,bw,bh,'rgba(255,255,255,.10)','rgba(255,255,255,.4)','GARAJ','800 14px system-ui,sans-serif','#fff');ovHit.push([bx+bw+gx,by,bw,bh,'garage']);
if(!tu){g.fillStyle='rgba(255,255,255,.55)';g.font='600 11px system-ui,sans-serif';g.fillText((rv?'C: devam et  •  ':'')+'Boşluk: tekrar dene  •  G: garaj',W/2,by+bh+22)}
g.restore();g.textAlign='left'}
function drawPause(){
const now=performance.now(),pa=ease((now-pauseAt)/220),land=W>H,sb=safe.b,tu=touchUI();
g.fillStyle='rgba(0,0,0,'+.62*pa+')';g.fillRect(0,0,W,H);g.save();g.globalAlpha=pa;g.translate(0,(1-pa)*16);g.textAlign='center';
g.fillStyle='#fff';g.font='800 '+Math.min(land?34:44,W/9)+'px system-ui,sans-serif';g.fillText('DURAKLATILDI',W/2,H*(land?.2:.26));
const bw=Math.min(250,W-64),bh=land?34:46,gp=land?7:12,x=(W-bw)/2,gh='rgba(255,255,255,.10)',gs='rgba(255,255,255,.4)';let y=H*(land?.27:.33);pauseHit=[];
[['DEVAM','#ffd84a',null,'#171717'],['YENİDEN BAŞLA',gh,gs,'#fff'],['GARAJA DÖN',gh,gs,'#fff'],['AYARLAR',gh,gs,'#fff'],['SES: '+(muted?'KAPALI':'AÇIK'),gh,gs,'#fff']].forEach((it,i)=>{
mbtn('p'+i,x,y,bw,bh,it[1],it[2],it[0],(i?'800 ':'900 ')+'14px system-ui,sans-serif',it[3]);pauseHit.push([x,y,bw,bh,i]);y+=bh+gp});
g.fillStyle='rgba(255,255,255,.55)';g.font='600 11px system-ui,sans-serif';g.fillText(tu?'Boş yere dokun: devam':'P: devam  •  G: garaj  •  O: ayarlar  •  M: ses',W/2,Math.min(y+10,H-sb-10));
g.restore();g.textAlign='left'}
function drawResume(){const n=Math.ceil(resumeT/.5),f=(resumeT/.5)%1||1;g.textAlign='center';g.fillStyle='rgba(0,0,0,'+.25*Math.min(1,resumeT*2)+')';g.fillRect(0,0,W,H);
g.save();g.translate(W/2,H*.4);const k=1+.35*f;g.scale(k,k);g.globalAlpha=Math.min(1,.4+f);g.fillStyle='#ffd84a';g.font='900 72px system-ui,sans-serif';g.fillText(n,0,0);g.restore();
g.globalAlpha=1;g.fillStyle='#fff';g.font='700 13px system-ui,sans-serif';g.fillText('HAZIR OL',W/2,H*.4+40);g.textAlign='left'}

function drawMedOverlay(){g.save();g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(5,12,20,.48)';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.font='900 18px system-ui';g.fillText('HASTANE • ACİL SERVİS',W/2,H*.36);g.font='700 13px system-ui';g.fillText('Hasta sedyeyle ambulansa alınıyor...',W/2,H*.36+28);g.fillStyle='#e8f4ff';g.fillRect(W/2-46,H*.36+48,92,24);g.fillStyle='#d92732';g.fillRect(W/2-5,H*.36+51,10,18);g.fillRect(W/2-14,H*.36+55,28,10);g.restore()}
function draw(dt){
camLA+=((uT?0:clamp(car.v*.15,0,170)*(1-focus)-focus*50)-camLA)*Math.min(1,dt*(uT?6:3));
camZ+=((((SET.fx.zoom?1-.2*Math.min(1,car.v/car.stats.topSpeed)-(nosOn?.05:0):.9))*(1-.14*focus))-camZ)*Math.min(1,dt*2.5);
CM=camModeNow();camX+=((uT?car.x:car.x*(CM&&c3p?c3p.follow:.35))-camX)*Math.min(1,dt*(uT?9:6));camY=car.y-camLA;
zz=Math.max(.12,S*camZ);{const shk=SET.fx.shake?shake:0;shx=(Math.random()-.5)*shk*16;shy=(Math.random()-.5)*shk*16}
if(CM)enter3D(dt);else if(C3&&C3.vis){C3.show(false);wcv=null}
cRef=roadC(car.y);if(CU.on&&state!=='title'){const v0=H*.7/zz+140;for(let i=0;i<=8;i++){if(Math.abs(roadC(camY-v0+2*v0*i/8)-cRef)*zz>.3){beginWorld();break}}}
g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);wt();
let vh=H*.7/zz+140,top=camY-vh,bot=camY+vh,lx=camX-W/zz/2-140,rx=camX+W/zz/2+140;
if(CM){top=camY-c3p.y1-90;bot=camY-c3p.y0+90;lx=camX-c3p.xh-90;rx=camX+c3p.xh+90}
if(uRot){const RR=Math.hypot(W,H)/zz+140;vh=RR;top=camY-RR;bot=camY+RR;lx=camX-RR;rx=camX+RR}
g.fillStyle=pat.grass;g.fillRect(lx,top,rx-lx,bot-top);
if(!CM)decor(0,top,bot);drawKmSigns(top,bot);drawRiverWater(lx,rx,top,bot);
drawUZones(top,bot);
g.fillStyle=pat.road;g.fillRect(-lim-6,top,(lim+6)*2,bot-top);
drawRoadMarks(top,bot);drawUMarks(top,bot);drawOvUnder(lx,rx,top,bot);drawExitRamps(top,bot,lx,rx);
drawRiverBridgeDecks(top,bot,lx,rx);
g.strokeStyle='rgba(12,12,12,.42)';g.lineWidth=4;g.lineCap='round';g.beginPath();for(const k of K)if(k&&k[1]>top&&k[1]<bot){g.moveTo(k[0],k[1]);g.lineTo(k[2],k[3])}g.stroke();
if(!CM)for(const sg of railSegs(top,bot))for(const s of[-1,1])for(const sub of uCut(sg[0],sg[1],s)){const ta=sub[0],bo=sub[1],x=s*(lim+10);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-4+s*5,ta,10,bo-ta);
g.fillStyle=CFG.pal.rail;g.fillRect(x-4,ta,8,bo-ta);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-1,ta,2,bo-ta);
g.fillStyle=CFG.pal.railPost;for(let y=Math.ceil(ta/60)*60;y<bo;y+=60)g.fillRect(x-6,y,12,5)}
for(const c of coins){const k=Math.abs(Math.cos(tm*4+c.t));g.save();g.translate(c.x,c.y);g.scale(.25+.75*k,1);g.drawImage(Sprites.coin,-12,-12,24,24);g.restore()}
for(const n of npcs){const nk=bjLift(n);sprAir(n);
 if(n.isBombHauler){const blink=(Math.sin(performance.now()/105)>0)?1:.18,yy=n.y+n.h*.43,xx=n.w*.28;g.save();g.globalCompositeOperation='lighter';for(const side of[-1,1]){g.fillStyle='rgba(255,24,20,'+blink+')';g.beginPath();g.arc(n.x+side*xx,yy,5.5,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,70,55,'+(blink*.48)+')';g.beginPath();g.arc(n.x+side*xx,yy,11,0,Math.PI*2);g.fill()}g.restore()}
 if(n.damage>0&&!n.isMoto)drawVehicleDamage(n,n.damage,nk*86/zz)}
for(const rider of cyclists){drawCyclist(rider);if(rider.down&&rider.injured)drawInjured(rider)}
if(fug)sprAir(fug);if(cop)sprAir(cop);
for(const f of friends)sprAir(f);
for(const r of rockets){g.fillStyle='#e9ebed';g.fillRect(r.x-2.5,r.y-10,5,22);g.fillStyle='#d6402d';g.beginPath();g.moveTo(r.x-2.5,r.y-10);g.lineTo(r.x,r.y-17);g.lineTo(r.x+2.5,r.y-10);g.fill()}
for(const m of fmis){g.save();g.translate(m.x,m.y);g.rotate(m.a+Math.PI/2);g.fillStyle='#8d9196';g.fillRect(-6,9,12,3);g.fillStyle='#eef0f1';g.fillRect(-2.8,-9,5.6,22);g.fillStyle='#d6402d';g.beginPath();g.moveTo(-2.8,-9);g.lineTo(0,-18);g.lineTo(2.8,-9);g.fill();g.restore()}
if(exploded&&crashT>.25){g.save();g.translate(car.x,car.y);g.rotate(car.yaw||0);g.fillStyle='rgba(12,12,12,.9)';g.beginPath();g.roundRect(-car.w/2,-car.h/2,car.w,car.h,9);g.fill();g.restore()}
else{if(rampJump){const j=rampJump,prog=j.bridge?(j.landed?1:j.prog):clamp(j.t/j.duration,0,1),arc=Math.pow(Math.max(0,Math.sin(prog*Math.PI)),.82),lift=(j.landed?0:arc*(138+((j.height||1)*38)))/zz,roll=j.landed?0:Math.sin(prog*Math.PI*3)*.16+prog*Math.PI*2;const shadowScale=1+arc*.72;g.save();g.globalAlpha=.34-arc*.2;g.fillStyle='#000';g.beginPath();g.ellipse(car.x,car.y+car.h*.38,car.w*.48*shadowScale,car.h*.2*shadowScale,0,0,Math.PI*2);g.fill();g.restore();if(!(CM&&Math.abs(roll)<.5&&v3(car,lift,car.yaw)))spr(car,car.x,car.y-lift,car.yaw+roll)}else{const bounce=rampLandT>0?Math.sin((1-rampLandT/.62)*Math.PI*3)*Math.min(5,rampLandT*12)/zz:0;if(!(CM&&v3(car,-bounce,car.yaw)))spr(car,car.x,car.y+bounce,car.yaw)}if(!CM)drawVehicleDamage(car,(state=='crash'||state=='over')?3:Math.max(car.damage,Math.min(3,Math.floor((1-hp/PC.hp)*4))))}
for(const h of helis)drawHeliShadow(h);
if(!CM){decor(1,top,bot);drawLamps(top,bot)}
for(const p of P){const q=p.l/p.m;
if(p.k==0){g.fillStyle='rgba(150,150,150,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r),0,7);g.fill()}
else if(p.k==1){g.strokeStyle='rgba(255,190,80,'+q+')';g.lineWidth=2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);g.stroke()}
else if(p.k==2){g.globalCompositeOperation='lighter';g.fillStyle='rgba(90,170,255,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r*q),0,7);g.fill();g.globalCompositeOperation='source-over'}
else if(p.k==4){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,'+(110+q*100|0)+',40,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r*(.4+.6*q)),0,7);g.fill();g.globalCompositeOperation='source-over'}
else if(p.k==5){g.fillStyle='rgba(236,243,250,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r),0,7);g.fill()}
else{g.fillStyle=p.c;g.globalAlpha=q;g.fillRect(p.x-2,p.y-2,4,4);g.globalAlpha=1}}
for(const h of helis)drawHeli(h);
drawOvOver(lx,rx,top,bot);drawExitCar();
// gece: karartma + farlar, stop lambaları, sinyaller, sokak lambaları (toplamsal ışık)
g.setTransform(DPR,0,0,DPR,0,0);if(night>.01){g.fillStyle='rgba(135,178,226,'+(.12*night)+')';g.fillRect(0,0,W,H);}
{const mg=g.createLinearGradient(0,0,0,H*.5);mg.addColorStop(0,'rgba(222,233,244,.2)');mg.addColorStop(1,'rgba(222,233,244,0)');g.globalAlpha=night*.72;g.fillStyle=mg;g.fillRect(0,0,W,H*.5);g.globalAlpha=1}wt();
if(night>.01){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(4,8,30,'+.66*night+')';g.fillRect(0,0,W,H);wt()}
g.globalCompositeOperation='lighter';
if(night>.05)eachLamp(top,bot,(s,y,px,hx)=>{gl(Sprites.glowY,hx,y,310,.62*night);gl(Sprites.glowY,hx-s*70,y,180,.30*night)});
const dnk=keys.ArrowDown||keys.KeyS||keys.Space||TC.brake;
for(const n of npcs){lights(n,n.ang,Math.max(night,ovIn(n.y)),n.br>0,false);if(n.k==='ambulance')siren(n)}
drawRiverLights();
if(night>.12)for(const c of cyclists){if(c.down)continue;gl(Sprites.glowW,c.x,c.y-30,30,.8*night);gl(Sprites.glowR,c.x,c.y+27,22,(.45+.4*(Math.floor(tm*3)%2))*night)}
for(const f of friends)lights(f,f.ang,night,f.br>0,false);
if(fug)lights(fug,fug.ang,night,fug.br>0,false);if(cop){lights(cop,cop.ang,night,cop.br>0,false);siren(cop)}if(copMode&&state!='title')siren(car);
lights(car,car.yaw,Math.max(night,ovIn(car.y)),state=='play'&&(dnk||assistBr)&&car.v>0,true);
for(const h of helis)heliGlow(h);
g.globalCompositeOperation='source-over';g.globalAlpha=1;
// polis ateş ederken oyun grileşir (doygunluk karışımı), ardından nişan hattı ve mermiler renkli çizilir
if(SET.fx.flash&&Math.max(grayNow,bombGray)>.01){grayNow=Math.min(1,Math.max(grayNow,bombGray*.72));g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation='saturation';const okSat=QL<2&&g.globalCompositeOperation==='saturation';if(!okSat)g.globalCompositeOperation='source-over';g.globalAlpha=okSat?grayNow:grayNow*.3;g.fillStyle='#808080';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=grayNow*.22;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=1}
wt();drawFx();if(swap){endWorld();composeWorld()}
if(CM)exit3D(dt);
if(ambulanceMode&&medUnload>0)drawMedOverlay();
if(SET.fx.flash&&bombRipple>0){g.setTransform(DPR,0,0,DPR,0,0);const q=bombRipple/1.4;g.globalAlpha=.22*q;for(let i=0;i<7;i++){const yy=(H*.22+i*H*.105+Math.sin(rtm*18+i)*10);g.fillStyle=i%2?'#d5d9dc':'#30343a';g.fillRect(0,yy,W,2+q*3)}g.globalAlpha=1}
// ekran efektleri: hız çizgileri, vinyet, nitro
g.setTransform(DPR,0,0,DPR,0,0);
const sp=car.v/car.stats.topSpeed;
if(SET.fx.lines&&sp>.45&&QL<3){g.strokeStyle='rgba(255,255,255,'+Math.min(.3,(sp-.45)*.5+(nosOn?.12:0))+')';g.lineWidth=2;g.beginPath();
for(let i=0;i<16;i++){const xx=W/2+(i%2?1:-1)*(W*.28+hs(i*3.1)*W*.28),len=60+sp*160,yy=((hs(i*7.7)*H*1.4+tm*car.v*1.6)%(H+200))-100;g.moveTo(xx,yy);g.lineTo(xx,yy+len)}g.stroke()}
if(SET.fx.vig){g.globalAlpha=nosOn?.5:.3+.15*night;g.fillStyle=nosOn?vigB:vigN;g.fillRect(0,0,W,H);g.globalAlpha=1}
if(SET.fx.flash&&cop&&state=='play'){g.globalAlpha=.3;g.fillStyle=copGr[Math.floor(rtm*6)%2];g.fillRect(0,H*.78,W,H*.22);g.globalAlpha=1}
if(SET.fx.flash&&heliAlert>0&&state=='play'){const hp2=.5+.5*Math.sin(rtm*18);g.fillStyle='rgba(255,40,30,'+((.09+.08*hp2)*Math.min(1,heliAlert*3))+')';g.fillRect(0,0,W,H)}
if(SET.fx.flash&&hurt>0){g.fillStyle='rgba(255,30,20,'+Math.min(.35,hurt)+')';g.fillRect(0,0,W,H)}
if(SET.fx.flash&&flare>0){g.fillStyle='rgba(255,235,200,'+Math.min(.6,flare)+')';g.fillRect(0,0,W,H)}
if(uFade>.01){g.fillStyle='rgba(8,10,14,'+uFade+')';g.fillRect(0,0,W,H)}
// Küçük HUD: sürüş alanını kapatmadan hız, vites ve görev bilgisini gösterir.
const tu=touchUI(),hx=10+safe.l,hy=10+safe.t,kmh=Math.round(car.v*.2),hpShow=!!cop||hp<PC.hp,
model=Sprites.garageCars[skin]||Sprites.garageCars[0],hudW=Math.min(172,W-20),bombOn=state=='play'&&!!bombTruck&&!bombTruck.detonated,ph=80+(hpShow?12:0)+(helis.length?13:0)+(bombOn?14:0)+(copMode?27:0)+13;
if(state!='title'){
  g.fillStyle='rgba(0,0,0,.52)';g.beginPath();g.roundRect(hx,hy,hudW,ph,10);g.fill();
  g.fillStyle='rgba(255,255,255,.64)';g.font='700 9px system-ui,sans-serif';g.fillText(model.short||model.name,hx+9,hy+12);
  g.fillStyle='#fff';g.font='800 25px system-ui,sans-serif';g.fillText(kmh,hx+9,hy+39);const tw=g.measureText(kmh).width;
  g.fillStyle='rgba(255,255,255,.7)';g.font='600 9px system-ui,sans-serif';g.fillText('km/sa',hx+13+tw,hy+37);
  g.textAlign='right';g.fillStyle='#fff';g.font='800 12px system-ui,sans-serif';g.fillText((gear+1)+'. VİTES',hx+hudW-9,hy+37);g.textAlign='left';
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(hx+9,hy+45,hudW-18,4);g.fillRect(hx+9,hy+53,hudW-18,4);
  g.fillStyle='hsl('+(120-rpm*120)+',85%,55%)';g.fillRect(hx+9,hy+45,(hudW-18)*rpm,4);
  g.fillStyle=nosOn?'#9fdcff':'#3b9bff';g.fillRect(hx+9,hy+53,(hudW-18)*nos,4);
  g.fillStyle='rgba(255,255,255,.88)';g.font='600 10px system-ui,sans-serif';g.fillText('SKOR '+score,hx+9,hy+71);
  g.textAlign='right';g.fillStyle='#ffd84a';g.fillText('ALTIN '+cn,hx+hudW-9,hy+71);g.textAlign='left';
  let ry=hy+83;
  if(hpShow){g.fillStyle='rgba(255,255,255,.74)';g.font='700 9px system-ui,sans-serif';g.fillText('CAN',hx+9,ry);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(hx+38,ry-7,hudW-48,5);g.fillStyle='hsl('+(Math.max(0,hp)/PC.hp*120)+',80%,50%)';g.fillRect(hx+38,ry-7,(hudW-48)*Math.max(0,hp/PC.hp),5);ry+=13}
  if(helis.length){const hb=helis.some(h=>h.st==='lock'||h.st==='burst');g.fillStyle=hb?'#ff6a5a':'#ffb347';g.font='800 10px system-ui,sans-serif';g.fillText('HELİKOPTER x'+helis.length+(hb?'  •  ATEŞ!':''),hx+9,ry);ry+=13}
  {const rd=cn>=FC.cost&&!frActive;g.fillStyle=frActive?'#9fdcff':rd?'#ffd84a':'rgba(255,255,255,.55)';g.font='800 10px system-ui,sans-serif';g.fillText(frActive?'ARKADAŞLAR YOLDA':rd?'DESTEK HAZIR  •  '+(touchUI()?'TUŞA DOKUN':'H'):'DESTEK  '+cn+' / '+FC.cost+' ALTIN',hx+9,ry);ry+=13}
  if(ambulanceMode){g.fillStyle='#fff';g.font='800 10px system-ui,sans-serif';g.fillText(medUnload>0?'HASTA TESLİMİ: '+medUnload.toFixed(1)+' sn':'HEDEF HASTANE: '+Math.max(0,Math.ceil(medGoal/10))+' m',hx+9,ry);ry+=13;}
  if(bombOn){const pulse=Math.sin(rtm*16)>0,armed=!!bombChaser&&bombEta>=0,sec=Math.max(0,bombEta/Math.max(.2,tsNow));
    if(armed){g.strokeStyle='rgba(255,70,60,'+(pulse?.85:.35)+')';g.lineWidth=1.5;g.beginPath();g.roundRect(hx,hy,hudW,ph,10);g.stroke()}
    g.fillStyle=armed?(pulse?'#ff5a4d':'#ffc2bc'):'#ffb347';g.font='800 10px system-ui,sans-serif';
    g.fillText(armed?'BOMBA PATLAMAYA  '+sec.toFixed(1)+' sn':'BOMBALI TIR  '+Math.max(0,Math.round((car.y-bombTruck.y)/10))+' m',hx+9,ry);ry+=13}
  if(copMode){g.fillStyle='#b8ff3a';g.font='700 9px system-ui,sans-serif';g.fillText(fug?(fug.targetName+'  '+Math.max(0,Math.round((car.y-fug.y)/10))+' m  /  '+Math.ceil(fugT)+' sn'):'HEDEF ARAÇ ARANIYOR',hx+9,ry);ry+=12;
    g.fillStyle='rgba(255,255,255,.72)';g.fillText('BAZUKA',hx+9,ry);g.fillStyle=rockCd>0?'#ffb347':'#7dff7d';g.fillRect(hx+55,ry-7,54*(1-rockCd/MC.rocketCd),4);g.textAlign='right';g.fillStyle='#fff';g.fillText('YAKALANAN '+caught,hx+hudW-9,ry);g.textAlign='left'}
}
if(state=='play'&&SET.controlMode===3){let wx,wy,wr;if(c3wheel){wx=c3wheel.x;wy=c3wheel.y;wr=c3wheel.r}else{wr=Math.min(W,H)*(W>H?.2:.17);wx=wr*1.1+safe.l+78;wy=H-wr*1.05-safe.b;C3&&C3.wheelWidget(g,wx,wy,wr,TC.wheelHeld?TC.wheelAng:steerSm*1.45,TC.wheelHeld)}TC.wheel={x:wx,y:wy,r:wr}}else TC.wheel=null;
g.textAlign='center';
if(pop){g.globalAlpha=Math.min(1,pop.t*2);g.fillStyle='#ffd84a';fitFont(pop.s,'800',Math.round(20+Math.max(0,pop.t-((pop.m||1.6)-.5))*50),W-24);g.fillText(pop.s,W/2,H*.3);g.globalAlpha=1}
if(state=='play'){
  if(fug){const sy=(fug.y-camY)*zz+H*.66+shy,sx=W/2+(fug.x-camX)*zz+shx+shiftOf(fug.y);if(sy<24)pill(clamp(sx,72,W-72),hy+ph+60,'▲ KAÇAK  '+Math.max(0,Math.round((car.y-fug.y)/10))+' m','#b8ff3a')}
  if(bombOn){const b=bombTruck,sy=(b.y-camY)*zz+H*.66+shy,sx=W/2+(b.x-camX)*zz+shx+shiftOf(b.y);if(sy<24)pill(clamp(sx,72,W-72),hy+ph+(fug?92:60),'▲ BOMBALI TIR  '+Math.max(0,Math.round((car.y-b.y)/10))+' m','#ff7a5a')}
  if(cop){const sy=(cop.y-camY)*zz+H*.66+shy;if(sy>H+8)pill(W/2,H-30-safe.b,'POLİS  '+Math.max(0,Math.round((cop.y-car.y)/10))+' m',Math.floor(rtm*6)%2?'#ff7070':'#79a8ff')}}
if(state=='play'&&dist<40){const hint=tu?(copMode?'Kaydır: direksiyon  •  Dokun: bazuka':'Parmağını sağa / sola kaydır'):'W / ↑ gaz  •  A D / ← → direksiyon  •  Shift nitro  •  H arkadaş desteği  •  '+(copMode?'F bazuka  •  ':'')+'P duraklat',hintY=tu?hy+ph+34:H-30-safe.b;
g.font='600 14px system-ui,sans-serif';const w=Math.min(W-16,g.measureText(hint).width+24);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.roundRect(W/2-w/2,hintY-19,w,28,14);g.fill();g.fillStyle='#fff';g.fillText(hint,W/2,hintY,w-16)}
if(state=='title')drawTitle();
if(state=='over')drawOver();
if(paused)drawPause();else if(resumeT>0)drawResume();
g.textAlign='left'}

// ---------- Girdi olayları ----------
addEventListener('keydown',e=>{audioInit();keys[e.code]=1;
if(state=='title'){if(e.code=='ArrowLeft')setSkin(skin-1);else if(e.code=='ArrowRight')setSkin(skin+1);else if((e.code=='Space'||e.code=='Enter')&&!e.repeat)startGame()}
if((e.code=='KeyP'||e.code=='Escape')&&!e.repeat&&state!='over'&&state!='title')togglePause();
if(e.code=='KeyG'&&!e.repeat&&(state=='over'||paused))toTitle();
if(e.code=='KeyC'&&!e.repeat&&state=='over'&&performance.now()-overAt>500)doRevive();
if(e.code=='Escape'&&!e.repeat&&state=='over')toTitle();
if((e.code=='KeyF'||e.code=='KeyE')&&!e.repeat)fireRocket();
if(e.code=='KeyH'&&!e.repeat)buyFriends();
if(e.code=='KeyV'&&!e.repeat&&state!=='title')setCam((SET.cam|0)+1);
if(e.code=='KeyM'&&!e.repeat){muted=!muted;saveMute()}
if(e.code=='KeyO'&&!e.repeat)openSettings();
if((e.code=='Space'||e.code=='Enter')&&state=='over'&&!e.repeat&&performance.now()-overAt>500)reset();
if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
const inRect=(e,r)=>r&&e.clientX>=r[0]&&e.clientX<=r[0]+r[2]&&e.clientY>=r[1]&&e.clientY<=r[1]+r[3];
addEventListener('pointerdown',e=>{audioInit();if(e.target.closest&&e.target.closest('#ps,#mu,#fs,#fire,#st,#fr,#setp,#tune'))return;
if(state=='title'){const ar=arrowHit.find(h=>inRect(e,h)),hit=garageHit.find(h=>inRect(e,h));
  if(ar){press('arr'+ar[4]);setSkin(skin+ar[4])}else if(hit)setSkin(hit[4]);else if(inRect(e,garageStartHit)){press('start');startGame()}else tSwipe={x:e.clientX,y:e.clientY,id:e.pointerId};return}
if(paused){const b=pauseHit.find(h=>inRect(e,h));if(b){press('p'+b[4]);pauseAct(b[4])}else setPause(false);return}
if(resumeT>0)return;
if(state=='over'&&performance.now()-overAt>450){const b=ovHit.find(h=>inRect(e,h));if(b){press('o'+b[4]);if(b[4]=='revive')doRevive();else if(b[4]=='retry')reset();else toTitle()}else if(performance.now()-overAt>700)reset()}});
// Garajda yana kaydırarak araç değiştirme
addEventListener('pointerup',e=>{if(!tSwipe||tSwipe.id!==e.pointerId)return;const dx=e.clientX-tSwipe.x,dy=e.clientY-tSwipe.y;tSwipe=null;
if(state=='title'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)setSkin(skin+(dx<0?1:-1))});
addEventListener('pointercancel',()=>{tSwipe=null});
// Ses kilidi: iOS/Android yalnızca dokunma bırakma/tıklama ile sesi açar; kesintiden (arama, uygulama değişimi) sonra da yeniden başlatır
['touchend','pointerup','click'].forEach(ev=>addEventListener(ev,audioInit,{passive:true}));
TC.onTap=k=>{if(k=='ps'&&(state=='play'||state=='crash'))togglePause();else if(k=='mu'){muted=!muted;saveMute()}else if(k=='cam'){if(state!=='title')setCam((SET.cam|0)+1)}else if(k=='fire')fireRocket();else if(k=='fr')buyFriends();else if(k=='st')openSettings()};
const autoPause=()=>{clearInput();if(state=='play'||state=='crash')setPause(true)};addEventListener('pagehide',autoPause);
addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();if(AC){const p=document.hidden?AC.suspend():AC.resume();if(p&&p.catch)p.catch(()=>{})}last=performance.now()});
let last=performance.now(),accumulator=0;const FIXED_DT=1/60;
reset();state='title';
let errN=0,padPrev=[];
function loopErr(err){endWorld();errN++;if(errN===1){try{console.error(err)}catch(_){}}if(errN>=3){errN=0;try{clearInput();hbul.length=0;if(state!=='title')toTitle()}catch(_){}}}
// Oyun kolu: Başlat/A = başlat-duraklat-tekrar, B = garaj, D-pad/omuz = araç seç (yalnızca menülerde)
function menuPad(){try{const l=navigator.getGamepads&&navigator.getGamepads(),p=l&&(l[0]||l[1]||l[2]||l[3]);if(!p){padPrev=[];return}
if(SET.isOpen())return;
const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),e=i=>b(i)&&!padPrev[i];
if(state==='title'){if(e(0)||e(9))startGame();else if(e(14)||e(4))setSkin(skin-1);else if(e(15)||e(5))setSkin(skin+1)}
else if(state==='over'){if(performance.now()-overAt>500){if(e(0)||e(9))reset();else if(e(1))toTitle();else if(e(2))doRevive()}}
else if(paused){if(e(9)||e(0))setPause(false);else if(e(1))toTitle()}
else if(e(9)&&(state==='play'||state==='crash'))setPause(true);
padPrev=[];for(let i=0;i<p.buttons.length;i++)padPrev[i]=b(i)}catch(_){}}
(function loop(t){try{
  menuPad();
  const raw=(t-last)/1000,frameDt=Math.min(.05,Math.max(0,raw)),frozen=paused||resumeT>0;
  // Sabit içerikli ekranlarda (garaj, duraklatma) 30 kare/sn yeter: pil ve ısınma için çizimi seyrelt
  if((state==='title'||paused)&&t-lastDraw<30){requestAnimationFrame(loop);return}
  lastDraw=t;last=t;
  if(resumeT>0)resumeT=Math.max(0,resumeT-frameDt);
  if(!frozen){rtm+=frameDt;const slowT=state==='play'&&cop&&copSt!=='chase'?1:0,jumpSlow=state==='play'&&rampJump&&!rampJump.landed;
    if(state!=='play'){rockSlow=rockHit=0}rockHold=Math.max(0,rockHold-frameDt);rockHit=Math.max(0,rockHit-frameDt);if(rockSlow>0){rockSlow=Math.max(0,rockSlow-frameDt);if(rockHold<=0&&rockHit<=0&&!rockets.length)rockSlow=0}
    const rockOn=rockSlow>0||rockHit>0;let targetSlow=jumpSlow ? .28 : (slowT?PC.slow:1);if(rockOn)targetSlow=Math.min(targetSlow,rockHit>0?.2:.33);
    tsNow+=(targetSlow-tsNow)*Math.min(1,frameDt*(jumpSlow?8:rockOn?16:9));grayNow+=(Math.max(slowT,jumpSlow ? .9 : 0,rockOn?(rockHit>0?.5:.32):0)-grayNow)*Math.min(1,frameDt*8);focus+=(slowT-focus)*Math.min(1,frameDt*4)}
  if(state==='title'){clearInput();car.v=0;accumulator=0}
  else if(!frozen){accumulator=Math.min(.12,accumulator+frameDt);let steps=0;while(accumulator>=FIXED_DT&&steps<5){tm+=FIXED_DT*tsNow;update(FIXED_DT*tsNow,FIXED_DT);accumulator-=FIXED_DT;steps++}}
  // Otomatik kalite: ısınma sonrası ~45 kare (en çok 2,5 sn) ortalaması 40 ms'yi aşarsa (≈25 kare/sn altı) çözünürlük/efekt kademesi düşer
  if(state==='play'&&!frozen&&raw<2){if(perfWait>0)perfWait-=raw;else{perfSum+=Math.min(250,raw*1000);if(++perfN>=45||perfSum>2500){const avg=perfSum/perfN;perfSum=perfN=0;if(avg>40&&QL<3)setQuality(QL+1)}}}
  else{perfN=perfSum=0;if(perfWait<.8)perfWait=.8}
  syncUI();draw(frozen?0:frameDt);sfx(frameDt);
  if(!booted){booted=true;root.classList.add('ready')}
  errN=0;requestAnimationFrame(loop)
}catch(err){loopErr(err);requestAnimationFrame(loop)}})(last);
})();
