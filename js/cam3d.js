// Asfalt Rüzgârı v3.15: eğik arkadan 3B kamera, kokpit (araç içi) görünümü ve 3B araç çizimi.
// Yol (düz dünya) ayrı bir tuvale çizilir, CSS perspektif matrisiyle yatırılır. Araçlar, ağaçlar, korkuluklar ve direkler
// bu modülde gerçek perspektif projeksiyonuyla ekranda çizilir. Üstten (klasik) görünümde bu dosyaya hiç dokunulmaz.
(()=>{
const D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// Kamera ayarları: camH yükseklik, phi öne eğim (derece), back kameranın oyuncunun gerisindeki mesafesi, cy ekranda ufuk odağı (yükseklik oranı)
// flat: yol tuvalinin kapsadığı alan (zf: birim başına piksel, Y: ileri aralığı, X: yarı genişlik)
const MODES={
 1:{name:'ARKADAN 3B',camH:300,phi:46,back:230,carY:.78,fk:.6,follow:.62,auto:1,flat:{zf:1.0,y0:-320,y1:980,xh:640}},
 2:{name:'KOKPİT',camH:36,phi:2.2,back:-14,cy:.43,fk:.66,follow:1,flat:{zf:1.3,y0:-40,y1:820,xh:560}}};
const C3={MODES,mode:0,p:null,sky:null,fcv:null,fg:null,vis:false};
function ensureDom(){
 if(C3.fcv)return;
 const sky=document.createElement('div');sky.id='sky';sky.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;display:none';
 const fcv=document.createElement('canvas');fcv.id='fw';fcv.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;z-index:0;display:none;pointer-events:none;max-width:none';
 const c=document.getElementById('c');c.parentNode.insertBefore(sky,c);c.parentNode.insertBefore(fcv,c);
 C3.sky=sky;C3.fcv=fcv;C3.fg=fcv.getContext('2d');
}
// Ekran boyutuna ve moda göre kamera + homografi hesapla
function setup(mode,W,H,QL){
 ensureDom();const m=MODES[mode];if(!m)return null;
 const q=QL>=2?.8:QL>=1?.9:1,fl=Object.assign({},m.flat),zf=fl.zf*q;
 const phi=m.phi*D2R,cp=Math.cos(phi),sp=Math.sin(phi);
 let f=(W>H?m.fk*Math.min(W,H*1.5):W*m.fk*1.45),cyv=m.cy;
 if(m.carY!=null){const ry=-45+m.back,zc=ry*cp-(-m.camH)*sp,yc=ry*sp+(-m.camH)*cp;cyv=(m.carY*H+f*yc/zc)/H}
 if(m.auto){const k=(H*cyv+30)/f,den=sp-k*cp;if(den>.05){const ry=m.camH*(k*sp+cp)/den;fl.y1=Math.min(fl.y1,Math.round(ry-m.back));const zcf=ry*cp+m.camH*sp;fl.xh=Math.min(fl.xh,Math.round(.5*W*zcf/f+60))}}
 const Wf=Math.round(fl.xh*2*zf),Hf=Math.round((fl.y1-fl.y0)*zf),FOC=fl.y1/(fl.y1-fl.y0);
 const p={mode,W,H,f,camH:m.camH,phi,cp,sp,back:m.back,cy:cyv,follow:m.follow,zf,y0:fl.y0,y1:fl.y1,xh:fl.xh,Wf,Hf,FOC,dpr:1,WM:Math.ceil(Wf*.2)};
 // yer düzlemi homografisi: tuval pikseli (u,v) -> ekran
 const c0=cp*p.back+p.camH*sp,cyp=H*p.cy;
 const M=[[f,W/2*cp,W/2*c0],[0,cyp*cp-f*sp,cyp*c0-f*(sp*p.back-p.camH*cp)],[0,cp,c0]];
 const A=[[1/zf,0,-Wf/(2*zf)],[0,-1/zf,Hf*FOC/zf],[0,0,1]];
 const N=[0,1,2].map(i=>[0,1,2].map(j=>M[i][0]*A[0][j]+M[i][1]*A[1][j]+M[i][2]*A[2][j]));
 const fcv=C3.fcv;
 if(fcv.width!==Wf*p.dpr||fcv.height!==Hf*p.dpr){fcv.width=Wf*p.dpr;fcv.height=Hf*p.dpr}
 fcv.style.width=Wf+'px';fcv.style.height=Hf+'px';
 fcv.style.transform='matrix3d('+[N[0][0],N[1][0],0,N[2][0],N[0][1],N[1][1],0,N[2][1],0,0,1,0,N[0][2],N[1][2],0,N[2][2]].join(',')+')';
 C3.p=p;C3.mode=mode;return p}
// Dünya (X' yanal, Y' ileri, Z yükseklik) -> ekran
function proj(X,Y,Z){const p=C3.p,ry=Y+p.back,rz=Z-p.camH,zc=ry*p.cp-rz*p.sp,yc=ry*p.sp+rz*p.cp;
 if(zc<8)return null;const s=p.f/zc;return{x:p.W/2+X*s,y:p.H*p.cy-yc*s,s,zc}}
function show(on){ensureDom();if(C3.vis===on)return;C3.vis=on;C3.fcv.style.display=on?'block':'none';C3.sky.style.display=on?'block':'none'}
// Gökyüzü: ufuk çizgisinde sisle birleşir. night 0..1
function skyStyle(night,mode){const p=C3.p;if(!p)return;
 const hy=p.H*p.cy-p.f*Math.tan(p.phi),k=night,mix=(a,b)=>Math.round(a+(b-a)*k);
 const top='rgb('+mix(70,6)+','+mix(135,10)+','+mix(205,28)+')',hz='rgb('+mix(190,16)+','+mix(214,24)+','+mix(232,46)+')';
 const key=top+hz+Math.round(hy);if(C3.skyKey===key)return;C3.skyKey=key;
 C3.sky.style.background='linear-gradient(to bottom,'+top+' 0,'+hz+' '+Math.max(10,Math.round(hy))+'px,'+hz+' 100%)';C3.fog=hz;C3.hy=hy}

// ---------- 3B araç sprite'ı: üstten sprite'tan perspektif "kutu" model türetilir ----------
const VAR=[5,10,17,26,37,50,63];
const cache=new WeakMap();
function tallOf(k,bw){k=k||'';
 if(/truck|Truck|tir/.test(k))return{H:bw*1.55,box:true};if(/ambul|white$/.test(k)&&k!=='npcWhite'&&/ambul/.test(k))return{H:bw*1.3,box:true};
 if(/moto/.test(k))return{H:bw*.95,box:true,moto:true};return{H:bw*.74,box:false}}
function avg(c,x,y,w,h){try{const t=mk(1,1),g=t.getContext('2d');g.drawImage(c,x,y,w,h,0,0,1,1);const d=g.getImageData(0,0,1,1).data;return[d[0],d[1],d[2]]}catch(e){return[160,160,165]}}
const rgb=(c,k)=>'rgb('+clamp(Math.round(c[0]*k),0,255)+','+clamp(Math.round(c[1]*k),0,255)+','+clamp(Math.round(c[2]*k),0,255)+')';
function build(T,key,vi){
 const th=VAR[vi]*D2R,sT=Math.sin(th),cT=Math.cos(th),mg=4,bw=T.width/2-8,bh=T.height/2-8,info=tallOf(key,bw),Hc=info.H,hb=info.box?Hc:Hc*.5;
 const up=(u,z)=>u*sT+z*cT,pad=5,SC=2,Wl=bw+pad*2,Ht=up(bh,Hc)+pad+2,c=mk(Wl*SC,Ht*SC),g=c.getContext('2d');
 g.scale(SC,SC);g.imageSmoothingQuality='high';
 const X0=pad,YB=Ht-1; // ground baseline (rear bottom)
 const sx=mg*2,sw=bw*2,sy=mg*2,sh=bh*2;
 const body=avg(T,sx+sw*.3,sy+sh*.45,sw*.4,sh*.12),roofC=body;
 // kaynak bantlarını (öndeki=0 ... arkadaki=1) hedef dikdörtgene çiz
 const band=(f0,f1,z,c0,c1)=>{c0=c0==null?0:c0;c1=c1==null?1:c1;const uh=(1-f0)*bh,ul=(1-f1)*bh,yt=YB-up(uh,z),hh=Math.max(.3,(uh-ul)*sT);
  g.drawImage(T,sx+sw*c0,sy+sh*f0,sw*(c1-c0),sh*(f1-f0),X0+bw*c0,yt,bw*(c1-c0),hh)};
 const quad=(f0,f1,c0,c1,zUp,zLow)=>{ // eğik yüzey: üst kenar (arka kenar) zUp, alt kenar (ön kenar) zLow yüksekliğinde
  const yTop=YB-up((1-f1)*bh,zUp),yLow=YB-up((1-f0)*bh,zLow);let h2=yTop-yLow; if(h2<=.2)return;
  g.drawImage(T,sx+sw*c0,sy+sh*f0,sw*(c1-c0),sh*(f1-f0),X0+bw*c0,yLow,bw*(c1-c0),h2)};
 g.fillStyle='rgba(0,0,0,.0)';
 if(info.box){ // kamyon / ambulans / motosiklet: tek kutu
  const rh=Hc*cT,topH=bh*sT;
  // arka yüz
  const rx=X0+(info.moto?bw*.18:0),rw=bw*(info.moto?.64:1);
  const gr=g.createLinearGradient(0,YB-rh,0,YB);gr.addColorStop(0,rgb(body,1.02));gr.addColorStop(1,rgb(body,.62));
  // üst yüz
  g.drawImage(T,sx,sy,sw,sh,X0,YB-rh-topH,bw,topH);
  g.fillStyle=gr;g.beginPath();g.roundRect(rx,YB-rh,rw,rh*.96,[2,2,3,3]);g.fill();
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(rx,YB-rh*.28,rw,rh*.18);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(rx+rw*.5-.4,YB-rh,.8,rh*.72);
  g.fillStyle='#c4191f';g.beginPath();g.roundRect(rx+rw*.05,YB-rh*.34,rw*.16,rh*.13,1.2);g.roundRect(rx+rw*.79,YB-rh*.34,rw*.16,rh*.13,1.2);g.fill();
  g.fillStyle='#0c0d0f';g.fillRect(rx+rw*.03,YB-rh*.1,rw*.2,rh*.1);g.fillRect(rx+rw*.77,YB-rh*.1,rw*.2,rh*.1);
 }else{
  const rh=hb*cT; // arka yüz yüksekliği
  // lastikler (arka yüzün iki köşesinde)
  g.fillStyle='#08090b';g.beginPath();g.roundRect(X0-1.2,YB-rh*.62,6,rh*.62,1.8);g.roundRect(X0+bw-4.8,YB-rh*.62,6,rh*.62,1.8);g.fill();
  // kaput, gövde omuzları, ön cam, tavan, arka cam, bagaj (uzaktan yakına)
  band(0,.305,hb);
  band(.305,.655,hb);
  quad(.305,.43,.13,.87,Hc,hb);
  band(.43,.58,Hc,.21,.79);
  quad(.58,.655,.2,.8,Hc,hb);
  band(.655,.93,hb);
  band(.93,1,hb);
  // tavan yan kenarı (kabin duvarı): çok hafif gölge
  // arka yüz: gövde rengi, tampon, stop lambaları, plaka, egzoz
  const rx=X0,rw=bw,ry=YB-rh;
  const gv=g.createLinearGradient(0,ry,0,YB);gv.addColorStop(0,rgb(body,1.12));gv.addColorStop(.45,rgb(body,.92));gv.addColorStop(1,rgb(body,.5));
  g.fillStyle=gv;g.beginPath();g.moveTo(rx+bw*.03,ry);g.lineTo(rx+bw*.97,ry);g.lineTo(rx+bw,ry+rh*.35);g.lineTo(rx+bw,YB-rh*.1);g.quadraticCurveTo(rx+bw,YB,rx+bw*.92,YB);g.lineTo(rx+bw*.08,YB);g.quadraticCurveTo(rx,YB,rx,YB-rh*.1);g.lineTo(rx,ry+rh*.35);g.closePath();g.fill();
  const hg=g.createLinearGradient(rx,0,rx+rw,0);hg.addColorStop(0,'rgba(0,0,0,.34)');hg.addColorStop(.25,'rgba(255,255,255,.1)');hg.addColorStop(.5,'rgba(255,255,255,0)');hg.addColorStop(.8,'rgba(0,0,0,.08)');hg.addColorStop(1,'rgba(0,0,0,.4)');
  g.fillStyle=hg;g.fillRect(rx,ry,rw,rh);
  g.fillStyle='rgba(0,0,0,.34)';g.fillRect(rx+bw*.04,ry+rh*.52,bw*.92,Math.max(.6,rh*.05)); // tampon çizgisi
  g.fillStyle='#0b0c0e';g.beginPath();g.roundRect(rx+bw*.16,YB-rh*.33,bw*.68,rh*.28,1.6);g.fill(); // alt panel
  g.fillStyle='#d8d6c8';g.beginPath();g.roundRect(rx+bw*.36,ry+rh*.5,bw*.28,Math.max(2,rh*.2),.8);g.fill(); // plaka
  g.fillStyle='rgba(20,20,24,.75)';g.fillRect(rx+bw*.4,ry+rh*.57,bw*.2,Math.max(.7,rh*.05));
  const tl=g.createLinearGradient(0,ry+rh*.12,0,ry+rh*.42);tl.addColorStop(0,'#ff5a4a');tl.addColorStop(1,'#a30f16');
  g.fillStyle=tl;g.beginPath();g.roundRect(rx+bw*.04,ry+rh*.12,bw*.27,rh*.3,1.4);g.roundRect(rx+bw*.69,ry+rh*.12,bw*.27,rh*.3,1.4);g.fill();
  g.fillStyle='rgba(255,210,190,.55)';g.fillRect(rx+bw*.07,ry+rh*.16,bw*.2,Math.max(.5,rh*.05));g.fillRect(rx+bw*.73,ry+rh*.16,bw*.2,Math.max(.5,rh*.05));
  g.fillStyle='#7f868b';g.beginPath();g.arc(rx+bw*.27,YB-rh*.12,rh*.07+.4,0,7);g.arc(rx+bw*.73,YB-rh*.12,rh*.07+.4,0,7);g.fill();
  g.fillStyle='#0a0a0c';g.beginPath();g.arc(rx+bw*.27,YB-rh*.12,rh*.04+.2,0,7);g.arc(rx+bw*.73,YB-rh*.12,rh*.04+.2,0,7);g.fill();
  // üst kenar parlaması (bagaj kapağı kıvrımı)
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(rx+bw*.08,ry+.4);g.lineTo(rx+bw*.92,ry+.4);g.stroke();
 }
 return{c,ox:X0+bw/2,oy:YB,Wl,Ht,bw,bh,sT}}
function chase(T,key,deg){let a=cache.get(T);if(!a){a={};cache.set(T,a)}
 let vi=0,bd=1e9;for(let i=0;i<VAR.length;i++){const d=Math.abs(VAR[i]-deg);if(d<bd){bd=d;vi=i}}
 const k=key||'';let e=a[vi+k];if(!e){try{e=a[vi+k]=build(T,k,vi)}catch(err){e=a[vi+k]=null;try{console.warn('cam3d',err)}catch(_){}}}return e}

// Bir aracı ekrana çiz: o.x/o.y dünya, lift yükseklik (birim), ang yatış (rad)
function drawVehicle(g,o,X,Y,lift,ang){
 if(window.Car3D&&Car3D.add(o,X,Y,lift,ang))return;
 const T=o.s||o,rear=o.y+(o.h||80)/2;void rear;
 const P=proj(X,Y,lift||0);if(!P)return;
 const p=C3.p,P2=proj(X,Y+1,0),P0=proj(X,Y,0);if(!P2||!P0)return;
 const rho=Math.abs(P0.y-P2.y)/P0.s;                  // yer düzleminin dikey/yatay çarpanı
 const elev=Math.atan2(p.camH,Math.max(1,Y+p.back))/D2R; // bu noktaya bakış açısı (derece)
 const e=chase(T,o.k,Math.min(70,elev));if(!e)return;
 const vAdj=clamp(rho/e.sT,.82,1.2);
 g.save();g.translate(P0.x,P0.y-(lift||0)*P0.s*p.cp);g.scale(P0.s,P0.s*vAdj);
 if(ang){g.transform(1,0,-clamp(ang/Math.max(.35,e.sT),-1.4,1.4)*.9,1,0,0)}
 g.drawImage(e.c,-e.ox,-e.oy,e.c.width/2,e.c.height/2);g.restore()}

// ---------- Prosedürel arka plan nesneleri (palmiye, kaya, agav) ----------
const bb={};
function palm(){const w=130,h=240,c=mk(w*2,h*2),g=c.getContext('2d');g.scale(2,2);
 const bx=w*.46,by=h-6,tx=w*.54,ty=h*.3;
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(bx+6,by,26,6,0,0,7);g.fill();
 const tg=g.createLinearGradient(bx-8,0,bx+8,0);tg.addColorStop(0,'#5d4630');tg.addColorStop(.5,'#9b7a55');tg.addColorStop(1,'#4a3724');
 g.fillStyle=tg;g.beginPath();g.moveTo(bx-7,by);g.quadraticCurveTo(bx-4,h*.6,tx-3.6,ty);g.lineTo(tx+3.6,ty);g.quadraticCurveTo(bx+5,h*.6,bx+7,by);g.closePath();g.fill();
 g.strokeStyle='rgba(40,28,16,.45)';g.lineWidth=.9;for(let i=1;i<20;i++){const t=i/20,x=bx+(tx-bx)*t,y=by+(ty-by)*t,wd=7-3.4*t;g.beginPath();g.moveTo(x-wd,y);g.quadraticCurveTo(x,y+2.2,x+wd,y);g.stroke()}
 const fr=[[-1.6,.9],[-1.15,1],[-.7,1.1],[-.25,1.08],[.2,1.1],[.65,1.1],[1.1,1],[1.55,.9],[2.0,.8],[-2.0,.8]];
 fr.forEach(([a,l],i)=>{g.save();g.translate(tx,ty);const dir=a-Math.PI/2;g.rotate(a*.62);const L=62*l;
  const gg=g.createLinearGradient(0,0,0,-L);gg.addColorStop(0,'#1f5f2a');gg.addColorStop(1,i%2?'#4aa044':'#3b8a3a');g.fillStyle=gg;
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-9,-L*.3,-12,-L*.7,-2,-L);g.bezierCurveTo(10,-L*.6,9,-L*.25,0,0);g.fill();
  g.strokeStyle='rgba(15,60,20,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-2,-L*.5,-2,-L);g.stroke();void dir;g.restore()});
 g.fillStyle='#5a3d22';for(const[dx,dy]of[[-4,3],[3,4],[0,6]]){g.beginPath();g.arc(tx+dx,ty+dy,3.2,0,7);g.fill()}
 return{c,w,h,ox:bx,oy:by}}
function rock(){const w=80,h=60,c=mk(w*2,h*2),g=c.getContext('2d');g.scale(2,2);
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(w/2+4,h-8,30,9,0,0,7);g.fill();
 const pts=[[8,h-10],[4,h-26],[16,h-44],[34,h-54],[54,h-46],[70,h-28],[74,h-12],[56,h-6],[26,h-4]];
 const gr=g.createLinearGradient(10,0,70,h);gr.addColorStop(0,'#b7b3a8');gr.addColorStop(.55,'#8c887e');gr.addColorStop(1,'#5d5a53');
 g.fillStyle=gr;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();
 g.strokeStyle='rgba(40,38,34,.5)';g.lineWidth=1;g.stroke();
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(16,h-42);g.lineTo(34,h-52);g.lineTo(52,h-44);g.lineTo(34,h-38);g.fill();
 g.strokeStyle='rgba(30,28,25,.35)';g.beginPath();g.moveTo(36,h-50);g.lineTo(32,h-26);g.lineTo(44,h-10);g.stroke();
 return{c,w,h,ox:w/2+1,oy:h-5}}
function agave(){const w=90,h=60,c=mk(w*2,h*2),g=c.getContext('2d');g.scale(2,2);
 g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(w/2+3,h-6,24,6,0,0,7);g.fill();
 for(let i=0;i<13;i++){const a=-Math.PI/2+(i-6)*.27,L=36-Math.abs(i-6)*1.7;g.save();g.translate(w/2,h-8);g.rotate(a+Math.PI/2);
  const gg=g.createLinearGradient(0,0,0,-L);gg.addColorStop(0,'#2c6b4a');gg.addColorStop(1,i%2?'#7db38a':'#5e9d78');g.fillStyle=gg;
  g.beginPath();g.moveTo(-4,0);g.quadraticCurveTo(-5,-L*.6,0,-L);g.quadraticCurveTo(5,-L*.6,4,0);g.fill();g.restore()}
 return{c,w,h,ox:w/2,oy:h-6}}
function bill(g,kind,X,Y,sc,hOnWorld){const P=proj(X,Y,0);if(!P)return;
 let b=bb[kind];if(!b){b=bb[kind]=kind==='palm'?palm():kind==='rock'?rock():agave()}
 const s=P.s*sc,w=b.w*s,h=b.h*s;if(P.y-h>C3.p.H||P.y<-20||P.x<-w||P.x>C3.p.W+w)return;
 g.drawImage(b.c,P.x-b.ox*s,P.y-b.oy*s,w,h)}
// Korkuluk parçası: x yanal, [y0,y1] ileri aralığı (Y')
function rail(g,x,y0,y1,night){
 const a=proj(x,y0,2),b=proj(x,y1,2),c=proj(x,y1,17),d=proj(x,y0,17);if(!a||!b||!c||!d)return;
 const gr=g.createLinearGradient(0,d.y,0,a.y);gr.addColorStop(0,'#d9dde0');gr.addColorStop(.35,'#9aa0a6');gr.addColorStop(1,'#5b6065');
 g.fillStyle=gr;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.lineTo(d.x,d.y);g.closePath();g.fill();
 g.strokeStyle='rgba(20,22,25,.55)';g.lineWidth=Math.max(.6,a.s*1.6);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(d.x,d.y);g.stroke();
 const m1=proj(x,y0,10),m2=proj(x,y1,10);if(m1&&m2){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=Math.max(.5,a.s*1.1);g.beginPath();g.moveTo(m1.x,m1.y);g.lineTo(m2.x,m2.y);g.stroke()}}
// Aydınlatma direği
function lamp(g,px,hx,Y,night){const b=proj(px,Y,0),t=proj(px,Y,128),h=proj(hx,Y,128);if(!b||!t||!h)return;
 g.strokeStyle='#4d5359';g.lineCap='round';g.lineWidth=Math.max(1,b.s*5);g.beginPath();g.moveTo(b.x,b.y);g.lineTo(t.x,t.y);g.lineTo(h.x,h.y);g.stroke();
 g.fillStyle=night>.25?'#ffd88a':'#d8d6c8';g.beginPath();g.ellipse(h.x,h.y+b.s*2,Math.max(1.5,b.s*9),Math.max(1,b.s*4),0,0,7);g.fill();
 if(night>.2){g.save();g.globalCompositeOperation='lighter';const r=b.s*70,gg=g.createRadialGradient(h.x,h.y,0,h.x,h.y,r);gg.addColorStop(0,'rgba(255,200,110,'+(.7*night)+')');gg.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gg;g.fillRect(h.x-r,h.y-r,r*2,r*2);g.restore()}}

// ---------- Kokpit ----------
function wheel(g,cx,cy,R,ang){g.save();g.translate(cx,cy);g.rotate(ang);
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(R*.04,R*.06,R*1.02,0,7);g.fill();
 // kollar
 g.fillStyle='#17181b';
 for(const a of[Math.PI,0,Math.PI/2]){g.save();g.rotate(a);const gr=g.createLinearGradient(0,-R*.07,0,R*.07);gr.addColorStop(0,'#2b2d31');gr.addColorStop(1,'#101113');g.fillStyle=gr;g.beginPath();g.roundRect(R*.1,-R*.07,R*.78,R*.14,R*.05);g.fill();g.restore()}
 // simit
 const rg=g.createLinearGradient(-R,-R,R,R);rg.addColorStop(0,'#2f3237');rg.addColorStop(.5,'#141518');rg.addColorStop(1,'#26282c');
 g.strokeStyle=rg;g.lineWidth=R*.17;g.beginPath();g.arc(0,0,R*.9,0,Math.PI*2);g.stroke();
 g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=R*.025;g.beginPath();g.arc(0,0,R*.96,Math.PI*1.1,Math.PI*1.7);g.stroke();
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=R*.02;g.setLineDash([R*.035,R*.035]);g.beginPath();g.arc(0,0,R*.9,0,Math.PI*2);g.stroke();g.setLineDash([]);
 g.strokeStyle='#e8c43a';g.lineWidth=R*.05;g.beginPath();g.moveTo(0,-R*.99);g.lineTo(0,-R*.81);g.stroke(); // 12 yönü işareti
 // göbek
 const hg=g.createRadialGradient(-R*.05,-R*.06,R*.02,0,0,R*.26);hg.addColorStop(0,'#4a4d54');hg.addColorStop(1,'#16171a');
 g.fillStyle=hg;g.beginPath();g.arc(0,0,R*.24,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=R*.012;g.stroke();
 g.fillStyle='#caa22e';g.beginPath();g.arc(0,0,R*.075,0,7);g.fill();
 g.restore()}
function mirror(g,W,H,behind,cop,t){const mw=W*.27,mh=H*.085,mx=W/2-mw/2,my=H*.025;
 g.fillStyle='#0d0e10';g.beginPath();g.roundRect(mx-5,my-5,mw+10,mh+10,mh*.35);g.fill();
 const gr=g.createLinearGradient(mx,my,mx,my+mh);gr.addColorStop(0,'#5a6872');gr.addColorStop(1,'#232a31');
 g.save();g.beginPath();g.roundRect(mx,my,mw,mh,mh*.3);g.clip();g.fillStyle=gr;g.fillRect(mx,my,mw,mh);
 g.fillStyle='#3a434a';g.fillRect(mx,my+mh*.62,mw,mh*.4);
 for(const b of behind){const k=1/(1+b.d/160),cw=mw*.2*k+3,ch=mh*.5*k+2,cx=mx+mw/2+clamp(b.dx/430,-.6,.6)*mw*.9;
  g.fillStyle=b.col||'#cfd3d6';g.beginPath();g.roundRect(cx-cw/2,my+mh*.62-ch,cw,ch,2);g.fill();
  g.fillStyle='#fff6c8';g.fillRect(cx-cw*.38,my+mh*.62-ch*.35,cw*.2,Math.max(1,ch*.14));g.fillRect(cx+cw*.18,my+mh*.62-ch*.35,cw*.2,Math.max(1,ch*.14))}
 if(cop){const on=Math.floor(t*6)%2;g.fillStyle=on?'rgba(255,40,40,.9)':'rgba(60,110,255,.9)';g.fillRect(mx+(on?mw*.35:mw*.5),my+mh*.1,mw*.15,mh*.16);g.globalAlpha=.25;g.fillRect(mx,my,mw,mh);g.globalAlpha=1}
 g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(mx,my);g.lineTo(mx+mw*.45,my);g.lineTo(mx+mw*.2,my+mh);g.lineTo(mx,my+mh);g.fill();
 g.restore();g.fillStyle='#0d0e10';g.fillRect(W/2-4,0,8,my)}
// info: {steer (rad), kmh, rpm 0..1, gear, night, behind[], cop, t, nitro}
function cockpit(g,W,H,info){
 const t=info.t||0;
 // tavan ve A sütunları
 const rg=g.createLinearGradient(0,0,0,H*.14);rg.addColorStop(0,'#08090a');rg.addColorStop(1,'rgba(8,9,10,0)');g.fillStyle=rg;g.fillRect(0,0,W,H*.14);
 g.fillStyle='#0a0b0d';g.beginPath();g.moveTo(0,0);g.lineTo(W*.075,0);g.lineTo(W*.02,H*.62);g.lineTo(0,H*.66);g.closePath();g.fill();
 g.beginPath();g.moveTo(W,0);g.lineTo(W*.925,0);g.lineTo(W*.98,H*.62);g.lineTo(W,H*.66);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(W*.075,0);g.lineTo(W*.082,0);g.lineTo(W*.028,H*.6);g.lineTo(W*.02,H*.62);g.fill();
 // yan camlardan görünen kapı üstleri
 g.fillStyle='#101214';g.beginPath();g.moveTo(0,H*.66);g.lineTo(W*.02,H*.62);g.lineTo(W*.2,H*.74);g.lineTo(W*.05,H*.8);g.lineTo(0,H*.84);g.closePath();g.fill();
 g.beginPath();g.moveTo(W,H*.66);g.lineTo(W*.98,H*.62);g.lineTo(W*.8,H*.74);g.lineTo(W*.95,H*.8);g.lineTo(W,H*.84);g.closePath();g.fill();
 // gösterge paneli
 const dy=H*.735,dg=g.createLinearGradient(0,dy-H*.05,0,H);dg.addColorStop(0,'#2a2d32');dg.addColorStop(.12,'#17191c');dg.addColorStop(1,'#08090a');
 g.fillStyle=dg;g.beginPath();g.moveTo(0,dy+H*.04);g.quadraticCurveTo(W*.25,dy-H*.012,W*.5,dy-H*.02);g.quadraticCurveTo(W*.75,dy-H*.012,W,dy+H*.04);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
 g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1.4;g.beginPath();g.moveTo(0,dy+H*.04);g.quadraticCurveTo(W*.25,dy-H*.012,W*.5,dy-H*.02);g.quadraticCurveTo(W*.75,dy-H*.012,W,dy+H*.04);g.stroke();
 g.strokeStyle='rgba(210,170,70,.35)';g.setLineDash([5,4]);g.lineWidth=1;g.beginPath();g.moveTo(0,dy+H*.062);g.quadraticCurveTo(W*.25,dy+H*.008,W*.5,dy);g.quadraticCurveTo(W*.75,dy+H*.008,W,dy+H*.062);g.stroke();g.setLineDash([]);
 // direksiyon boyutu ve konumu
 const R=Math.min(W*.34,H*.40),cx=W/2,cy=H*.99+R*.12;
 // gösterge kümesi (simidin içinden görünür)
 const gx=cx,gy=cy-R*.5,gr2=Math.min(R*.4,W*.2);
 g.fillStyle='#050607';g.beginPath();g.ellipse(gx,gy,gr2*1.55,gr2*.95,0,0,7);g.fill();
 g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1.2;g.stroke();
 const a0=Math.PI*.78,a1=Math.PI*2.22;g.lineCap='round';
 g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=gr2*.1;g.beginPath();g.arc(gx,gy,gr2*.82,a0,a1);g.stroke();
 g.strokeStyle='hsl('+(130-info.rpm*130)+',90%,55%)';g.beginPath();g.arc(gx,gy,gr2*.82,a0,a0+(a1-a0)*clamp(info.rpm,0,1));g.stroke();
 g.fillStyle='#fff';g.textAlign='center';g.font='800 '+Math.round(gr2*.62)+'px system-ui,sans-serif';g.fillText(info.kmh,gx,gy+gr2*.18);
 g.fillStyle='rgba(255,255,255,.6)';g.font='700 '+Math.round(gr2*.2)+'px system-ui,sans-serif';g.fillText('km/sa',gx,gy+gr2*.46);
 g.fillStyle='#ffd84a';g.font='800 '+Math.round(gr2*.26)+'px system-ui,sans-serif';g.fillText(info.gear,gx,gy-gr2*.42);
 g.fillStyle='rgba(60,155,255,.25)';g.fillRect(gx-gr2*.5,gy+gr2*.62,gr2,gr2*.07);g.fillStyle=info.nitro>.99?'#9fdcff':'#3b9bff';g.fillRect(gx-gr2*.5,gy+gr2*.62,gr2*clamp(info.nitroV==null?0:info.nitroV,0,1),gr2*.07);
 g.textAlign='left';
 wheel(g,cx,cy,R,info.steer);
 mirror(g,W,H,info.behind||[],info.cop,t);
 return{x:cx,y:cy,r:R}}
// Ekran direksiyonu (kokpit dışı görünümler için dokunmatik gösterge)
function wheelWidget(g,x,y,R,ang,active){g.save();g.globalAlpha=active?.92:.7;wheel(g,x,y,R,ang);g.restore()}

Object.assign(C3,{setup,proj,show,skyStyle,drawVehicle,bill,rail,lamp,cockpit,wheelWidget,chase});
window.Cam3D=C3;
})();
