
// ======================================================================
// v3.8.0: GELİŞMİŞ ARAÇ KALİTE KATMANI
// Her araç sprite'ı bir kez, açılışta piksel düzeyinde işlenir (oyun sırasında ek maliyet yoktur).
// Katmanlar: 1) silüetten türetilen yükseklik haritasıyla 3B ışıklandırma (geniş + dar ölçek)
//            2) cilalı boya: güneş parlaması, ikincil yansıma, metalik pul dokusu
//            3) detay netleştirme (panel çizgileri, panjur, şerit daha belirgin)
//            4) cam: gökyüzü yansıması, çapraz parlama bantları, conta çizgisi
//            5) lastik: sırt deseni, yan duvar ışığı • tekerlek yuvası / cam çevresi gölgesi (AO)
//            6) far / stop parlaması • kenar konturu
//            7) iki katmanlı zemin gölgesi (temas + yumuşak)
// Ayarlar js/config.js içindeki carFx bölümündedir (on:false eski düz görünüme döner).
// ======================================================================
(function(){
const FX=Object.assign({on:true,gloss:1,flake:1,sharp:.85,ao:1,tread:1,glass:1,bloom:.8,shadow:1,edge:1,light:1,vivid:1,panel:1},(typeof CFG!=='undefined'&&CFG.carFx)||{});

// Kaplama türleri: gloss = parlak • metal = metalik • pearl = sedef (açıya göre renk kayar) • satin = yarı mat • matte = mat • solid = düz ticari boya
const FIN={
 gloss:{gloss:1.05,flake:.7,sat:1.18,streak:1,grain:0,pearl:0,expo:1.05},
 metal:{gloss:1.15,flake:1.8,sat:1.2,streak:.9,grain:0,pearl:0,expo:1.04},
 pearl:{gloss:1.1,flake:1.1,sat:1.24,streak:1,grain:0,pearl:1,expo:1.05},
 satin:{gloss:.55,flake:.8,sat:1.12,streak:.45,grain:.3,pearl:0,expo:1.02},
 matte:{gloss:.18,flake:.5,sat:1.08,streak:.08,grain:1,pearl:0,expo:1},
 solid:{gloss:.9,flake:.25,sat:1.14,streak:.7,grain:0,pearl:0,expo:1.04}};
// Garaj modellerinin kaplaması (ada göre). Listede olmayan araç 'gloss' alır.
const FIN_BY_NAME={'Spor Mavi':'metal','Spor Kırmızı':'gloss','Spor Sarı':'gloss','Spor Yeşil':'metal','Spor Mor':'pearl',
 'Vektor S1':'satin','Kuzey GT':'satin','Anadolu 4x4':'satin','Mira S':'metal','Apex R':'matte','Polis Aracı':'solid',
 'Delta Kanat K12':'satin','Asil Majestik':'gloss','Boğa Q400':'gloss','Bulvar Kralı V8':'gloss','Kuzgun M36':'metal',
 'Bozkır Atı 69':'gloss','Kor ZX-28':'gloss','Yıldırım E10':'pearl','Panora Gran':'metal','Aura RX V8':'pearl',
 'Fırtına 288 GTX':'gloss','Minik Sprint':'gloss','Alora Q4':'metal','Marmara Gran GT':'metal','Zenit Hiper Z':'matte','Testa Kırmızı':'gloss','Testa Beyaz':'pearl'};
const FIN_BY_KEY={player:'metal',red:'gloss',dark:'metal',grey:'metal',white:'solid',taxi:'solid',npcBlue:'metal',npcSilver:'metal',npcGreen:'satin',npcSand:'satin',npcWine:'pearl',
 truck:'solid',truckRed:'solid',bombTruck:'solid',rampTruck:'solid',rampTruckLow:'solid',rampTruckHigh:'solid',police:'solid',fugitive:'gloss',ambulance:'solid',testaRed:'gloss',testaWhite:'pearl'};
// Kamyon ve ambulansta kaput/bagaj panel çizgisi çizilmez
const NO_PANEL={player:1,red:1,dark:1,grey:1,taxi:1,npcBlue:1,npcSilver:1,npcGreen:1,npcSand:1,npcWine:1,police:1,fugitive:1,testaRed:1,testaWhite:1,truck:1,truckRed:1,bombTruck:1,rampTruck:1,rampTruckLow:1,rampTruckHigh:1,ambulance:1,white:1};

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
let TMP=null;
function boxBlur(src,W,H,r){
  if(!TMP||TMP.length<W*H)TMP=new Float32Array(W*H);
  const tmp=TMP,dst=new Float32Array(W*H),inv=1/(2*r+1);
  for(let y=0;y<H;y++){const o=y*W;let s=0;
    for(let i=-r;i<=r;i++)s+=src[o+(i<0?0:i>=W?W-1:i)];
    for(let x=0;x<W;x++){tmp[o+x]=s*inv;const a=x+r+1,b=x-r;s+=src[o+(a>=W?W-1:a)]-src[o+(b<0?0:b)]}}
  for(let x=0;x<W;x++){let s=0;
    for(let i=-r;i<=r;i++)s+=tmp[(i<0?0:i>=H?H-1:i)*W+x];
    for(let y=0;y<H;y++){dst[y*W+x]=s*inv;const a=y+r+1,b=y-r;s+=tmp[(a>=H?H-1:a)*W+x]-tmp[(b<0?0:b)*W+x]}}
  return dst}
// gauss: iki geçiş (yumuşak) • blur: tek geçiş (hızlı)
const gauss=(a,W,H,r)=>boxBlur(boxBlur(a,W,H,r),W,H,r);
const blur=boxBlur;
function shift(a,W,H,dx,dy){const o=new Float32Array(W*H);for(let y=0;y<H;y++){const sy=y-dy;if(sy<0||sy>=H)continue;for(let x=0;x<W;x++){const sx=x-dx;if(sx<0||sx>=W)continue;o[y*W+x]=a[sy*W+sx]}}return o}
const p13=v=>{const a=v*v,b=a*a,c=b*b;return c*b*v};
const p46=v=>{const a=v*v,b=a*a,c=b*b,d=c*c,e=d*d;return e*c*b*a};
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};

// 4 komşuluklu bağlı bileşenler: mask'taki parçaları filtreleyip cls dizisine yazar
function comps(mask,W,H,keep,cb){
  const seen=new Uint8Array(W*H),st=new Int32Array(W*H);
  for(let s=0;s<W*H;s++){
    if(!mask[s]||seen[s])continue;
    let sp=0,n=0,x0=W,x1=0,y0=H,y1=0;st[sp++]=s;seen[s]=1;const list=[];
    while(sp){const p=st[--sp],px=p%W,py=(p/W)|0;list.push(p);n++;
      if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;
      if(px>0&&mask[p-1]&&!seen[p-1]){seen[p-1]=1;st[sp++]=p-1}
      if(px<W-1&&mask[p+1]&&!seen[p+1]){seen[p+1]=1;st[sp++]=p+1}
      if(py>0&&mask[p-W]&&!seen[p-W]){seen[p-W]=1;st[sp++]=p-W}
      if(py<H-1&&mask[p+W]&&!seen[p+W]){seen[p+W]=1;st[sp++]=p+W}}
    if(keep(n,x1-x0+1,y1-y0+1,x0,y0))for(const p of list)cb(p)}
}


// Kaput/bagaj panel aralıkları ve silecek konumları (ayrı işlev: çok kullanılan döngü değişkenleri bağlama alınmasın)
function panelData(cls,Ab,W,H,gboxes,panels){
  const N=W*H,panel=new Float32Array(N),wipes=[];let ws=null,rw=null;
  if(gboxes.length){
    const big=gboxes.slice().sort((a,b)=>b.n-a.n);
    for(const b of big){if(b.y0+b.h/2<H*.56&&b.w>W*.28){ws=b;break}}
    if(ws){for(const b of big){if(b!==ws&&b.y0>ws.y0+ws.h*.6&&b.w>W*.25){rw=b;break}}}
    else if(big[0].w>W*.3)ws=big[0];
    if(!rw&&ws&&ws.h>H*.3)rw=ws;
  }
  if(panels&&ws){
    const xl=new Int16Array(H).fill(-1),xr=new Int16Array(H).fill(-1);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(cls[i]===0&&Ab[i]>.9){if(xl[y]<0)xl[y]=x;xr[y]=x}}
    const put=(x,y,v)=>{if(x>=0&&x<W&&y>=0&&y<H){const i=y*W+x;if(panel[i]<v)panel[i]=v}};
    const seam=(ya,yb,fr)=>{for(let y=Math.max(0,ya|0);y<=yb;y++){if(xl[y]<0||xr[y]-xl[y]<W*.45)continue;const bw=xr[y]-xl[y],a=Math.round(xl[y]+bw*fr),b=Math.round(xr[y]-bw*fr);put(a,y,1);put(a+1,y,.7);put(b,y,1);put(b-1,y,.7)}};
    const cross=(y,fr)=>{if(y<0||y>=H||xl[y]<0)return;const bw=xr[y]-xl[y],a=Math.round(xl[y]+bw*fr),b=Math.round(xr[y]-bw*fr);for(let x=a;x<=b;x++){put(x,y,.9);put(x,y+1,.6)}};
    const hoodTop=H*.145,cowl=ws.y0-2;
    if(cowl-hoodTop>H*.05){seam(hoodTop,cowl,.17);cross(Math.round(hoodTop),.17)}
    if(rw){const tb=H*.865,tt=rw.y0+rw.h+2;if(tb-tt>H*.04){seam(tt,tb,.17);cross(Math.round(tb),.17)}}
  }
  if(ws&&ws.w>W*.3&&ws.y0+ws.h/2<H*.56){const y1=ws.y0+ws.h-3,w=ws.w,x0=ws.x0;wipes.push([x0+w*.14,y1,x0+w*.5,y1-ws.h*.09],[x0+w*.52,y1-ws.h*.09,x0+w*.88,y1])}
  return{panel,wipes}}
function wipeDist(wipes,x,y){let m=9;for(let k=0;k<wipes.length;k++){const q=wipes[k],dx=q[2]-q[0],dy=q[3]-q[1],t=clamp(((x-q[0])*dx+(y-q[1])*dy)/(dx*dx+dy*dy),0,1),ex=q[0]+dx*t-x,ey=q[1]+dy*t-y;m=Math.min(m,ex*ex+ey*ey)}return m}

function run(src,seed,fin,panels){
  fin=Object.assign({},FIN[fin]||FIN.gloss);
  const W=src.width,H=src.height,N=W*H;
  const c0=document.createElement('canvas');c0.width=W;c0.height=H;
  const g0=c0.getContext('2d',{willReadFrequently:true});g0.drawImage(src,0,0);
  const img=g0.getImageData(0,0,W,H),d=img.data;
  const R=new Float32Array(N),G=new Float32Array(N),B=new Float32Array(N),Ab=new Float32Array(N),L=new Float32Array(N);
  for(let i=0;i<N;i++){const a=d[i*4+3]/255;Ab[i]=smooth(.32,.8,a);R[i]=d[i*4];G[i]=d[i*4+1];B[i]=d[i*4+2];L[i]=.299*R[i]+.587*G[i]+.114*B[i]}

  // ---------- sınıflandırma: 0 boya • 1 cam • 2 lastik • 3 far • 4 stop ----------
  const cls=new Uint8Array(N);
  const glassM=new Uint8Array(N),tireM=new Uint8Array(N);
  for(let i=0;i<N;i++){
    if(Ab[i]<.9)continue;
    const r=R[i],g=G[i],b=B[i],m=Math.max(r,g,b),x=i%W;
    if(m<112&&b-r>=12&&b-r<=62&&b>=g+2)glassM[i]=1;
    if(m<32&&Math.abs(b-r)<18&&(x<W*.23||x>W*.77))tireM[i]=1;
  }
  let bodyN=0;for(let i=0;i<N;i++)bodyN+=Ab[i];
  const gboxes=[];
  comps(glassM,W,H,(n,w,h,x0,y0)=>{const ok=n>=30&&n<bodyN*.28;if(ok)gboxes.push({n,w,h,x0,y0});return ok},p=>{cls[p]=1});
  comps(tireM,W,H,(n,w,h)=>n>=20&&h<=60&&h>=w*1.15,p=>{cls[p]=2});

  // ---------- detay katmanı: kaput / bagaj panel aralıkları ve silecekler ----------
  const pd=panelData(cls,Ab,W,H,gboxes,panels),panel=pd.panel,wipes=pd.wipes;

  // far / stop: yerel kontrast ile (boya rengiyle karışmasın)
  const Lb=blur(L,W,H,4),Rd=new Float32Array(N);for(let i=0;i<N;i++)Rd[i]=R[i]-(G[i]+B[i])/2;const Rdb=blur(Rd,W,H,4);
  const Lh=new Float32Array(N),Lt=new Float32Array(N);
  for(let i=0;i<N;i++){
    if(cls[i]||Ab[i]<.9)continue;
    const y=((i/W)|0)/H,r=R[i],g=G[i],b=B[i];
    if(y<.16&&r>175&&g>135&&r-b>30&&L[i]-Lb[i]>10){cls[i]=3;Lh[i]=1}
    else if(y>.82&&r>125&&g<100&&b<100&&Rd[i]-Rdb[i]>16){cls[i]=4;Lt[i]=1}
  }

  // ---------- yükseklik haritaları (silüetten) ----------
  const Hs=blur(Ab,W,H,4),Hl=gauss(Ab,W,H,9);
  // AO: cam ve lastik çevresi
  const dark=new Float32Array(N),glM=new Float32Array(N);
  for(let i=0;i<N;i++){if(cls[i]===1||cls[i]===2)dark[i]=1;if(cls[i]===1)glM[i]=1}
  const Dm=blur(dark,W,H,3),Gm=blur(glM,W,H,1);
  const Ae=blur(Ab,W,H,2);
  // maskeli bulanıklık (detay netleştirme: yalnız boya pikselleri birbirini etkiler)
  const Bm=new Float32Array(N),Bl=new Float32Array(N);
  for(let i=0;i<N;i++)if(cls[i]===0&&Ab[i]>.5){Bm[i]=1;Bl[i]=L[i]}
  const bw=blur(Bm,W,H,2),bl=blur(Bl,W,H,2);

  // ---------- ışık vektörleri ----------
  const Lx=-.5014,Ly=-.6017,Lz=.6217,Hx=-.2784,Hy=-.3341,Hz=.9004;
  const Ks=7.5,Kl=10;
  const stc=new Float32Array(W);for(let x=0;x<W;x++){const u=x/W-.5;stc[x]=.15*Math.exp(-((u+.14)/.06)*((u+.14)/.06))+.07*Math.exp(-((u-.15)/.035)*((u-.15)/.035))}
  const out=g0.createImageData(W,H),o=out.data;

  // zemin gölgesi: iki katman
  const sh1=blur(shift(Ab,W,H,1,2),W,H,2),sh2=blur(shift(Ab,W,H,3,5),W,H,5);
  // far/stop parlaması
  const bh=blur(Lh,W,H,4),bt=blur(Lt,W,H,3);

  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,k=i*4;
    // kenar pencere solması (gölge/parlama tuval kenarında kesilmesin)
    const ed=Math.min(x,W-1-x,y,H-1-y),fade=smooth(0,7,ed);
    let S=1-(1-clamp(sh1[i]*.46*FX.shadow,0,1))*(1-clamp(sh2[i]*.40*FX.shadow,0,1));S*=fade;
    let aG=clamp((bh[i]*.95+bt[i]*.8)*FX.bloom,0,.75)*fade,cr=0,cg=0,cb=0;
    if(aG>0){const wh=bh[i],wt=bt[i],sw=wh+wt+1e-6;cr=(255*wh+255*wt)/sw;cg=(228*wh+60*wt)/sw;cb=(160*wh+45*wt)/sw}

    const ab=Ab[i];
    let r=R[i],g=G[i],b=B[i];
    if(ab>0){
      const c=cls[i];
      // normaller (dar ve geniş ölçek)
      const xl=x>0?x-1:x,xr=x<W-1?x+1:x,yu=y>0?y-1:y,yd=y<H-1?y+1:y;
      let nx=-(Hs[y*W+xr]-Hs[y*W+xl])*.5*Ks,ny=-(Hs[yd*W+x]-Hs[yu*W+x])*.5*Ks,nl=1/Math.sqrt(nx*nx+ny*ny+1);
      const dS=(nx*Lx+ny*Ly+Lz)*nl-Lz,spS=p46(Math.max(0,(nx*Hx+ny*Hy+Hz)*nl));
      nx=-(Hl[y*W+xr]-Hl[y*W+xl])*.5*Kl;ny=-(Hl[yd*W+x]-Hl[yu*W+x])*.5*Kl;nl=1/Math.sqrt(nx*nx+ny*ny+1);
      const dL=(nx*Lx+ny*Ly+Lz)*nl-Lz,spL=p13(Math.max(0,(nx*Hx+ny*Hy+Hz)*nl));
      const edgeD=clamp((ab-Ae[i])*3.4,0,1)*FX.edge;

      if(c===0||c===3||c===4){
        if(c===0&&bw[i]>.2&&FX.sharp>0){const dl=FX.sharp*(L[i]-bl[i]/bw[i]);r+=dl;g+=dl;b+=dl}
        // canlılık: doygunluk + pozlama (boya pikselleri)
        if(c===0){const l0=.299*r+.587*g+.114*b,sa=1+(fin.sat-1)*FX.vivid;r=(l0+(r-l0)*sa)*fin.expo;g=(l0+(g-l0)*sa)*fin.expo;b=(l0+(b-l0)*sa)*fin.expo}
        const ao=1-.36*FX.ao*Math.min(1,Dm[i]*1.8);
        const f=clamp(1+.95*dS+.6*dL,.42,1.55)*ao*(1-.46*edgeD);
        r*=f;g*=f;b*=f;
        // sedef: ışık yönüne göre renk kayması
        if(fin.pearl&&c===0){const t=clamp(dS*1.7,-1,1)*FX.vivid*fin.pearl;r+=-30*t+8;g+=10*t;b+=36*t}
        const dm=1-.85*Math.min(1,Dm[i]*2.2),gl=fin.gloss*FX.gloss;
        let sp=(.62*spS+.20*spL)*gl*255*dm;
        // uzun cilalı yansıma şeritleri (kaput/tavan boyunca)
        if(c===0&&fin.streak>0&&stc[x]>.002){const hr=clamp((Hs[i]-.35)*3,0,1),ys=1-1.1*Math.abs(y/H-.46);
          if(ys>0)sp+=255*stc[x]*fin.streak*FX.gloss*hr*ys*dm}
        r+=sp*.98;g+=sp*.96;b+=sp*.92;
        // metalik pul dokusu: ışık vuran yerde daha belirgin
        const n=hash(x,y,seed);
        const fl=(n-.5)*.055*FX.flake*fin.flake*(1+1.6*(spS+spL*.4));r*=1+fl;g*=1+fl;b*=1+fl;
        if(n>.985){const t=(n-.985)*30*FX.flake*fin.flake*(.3+spS*2+spL);r+=t*55;g+=t*55;b+=t*55}
        // mat/yarı mat boya: ince tane
        if(fin.grain&&c===0){const n2=hash(x>>0,y,seed+9)-.5,gk=1+n2*.09*fin.grain*FX.flake;r*=gk;g*=gk;b*=gk}
        // panel aralıkları: koyu çizgi + yanında ince ışık
        if(c===0&&panel[i]>0){const pd=1-.3*panel[i]*FX.panel;r*=pd;g*=pd;b*=pd}
        else if(c===0&&x>1&&panel[i-2]>0){const ph=1+.1*panel[i-2]*FX.panel;r*=ph;g*=ph;b*=ph}
        if(c!==0){const q=1.08*FX.light;r=r*q+16;g=g*q+12;b=b*q+6}
      }else if(c===1){
        // cam: koyu taban + gökyüzü yansıması + çapraz bantlar + conta
        const gk=FX.glass,py=y/H,px=x/W;
        let t1=Math.max(0,1-Math.abs(px+py*.55-.64)*7.5)*.34*gk,t2=Math.max(0,1-Math.abs(px+py*.55-.9)*17)*.20*gk;
        const sky=Math.max(0,1-py*1.6)*.20*gk+.07*gk;
        const gf=clamp(.86+.55*dS,.55,1.25);
        r=r*gf+(80*sky+215*(t1+t2));g=g*gf+(118*sky+232*(t1+t2));b=b*gf+(150*sky+250*(t1+t2));
        const gas=clamp(Gm[i]/.78,0,1);const gk2=.5+.5*gas;r*=gk2;g*=gk2;b*=gk2;
        if(wipes.length&&wipeDist(wipes,x,y)<1.3){r*=.38;g*=.38;b*=.4}
        r+=spS*90;g+=spS*100;b+=spS*110;
      }else{
        // lastik: sırt deseni + yan duvar ışığı
        const pat=((y>>1)%3===0)?9*FX.tread:-4*FX.tread;
        const sw=clamp(1+.9*dS,.7,1.5);
        r=r*sw+pat+14*spS;g=g*sw+pat+14*spS;b=b*sw+pat+16*spS;
      }
      r=clamp(r,0,255);g=clamp(g,0,255);b=clamp(b,0,255);
    }
    // katman birleştirme: gölge < parlama < gövde
    let a1=aG+S*(1-aG),r1=0,g1=0,b1=0;
    if(a1>0){r1=cr*aG/a1;g1=cg*aG/a1;b1=cb*aG/a1}
    const aO=ab+a1*(1-ab);
    if(aO<=0)continue;
    o[k]=(r*ab+r1*a1*(1-ab))/aO;o[k+1]=(g*ab+g1*a1*(1-ab))/aO;o[k+2]=(b*ab+b1*a1*(1-ab))/aO;o[k+3]=aO*255;
  }
  const res=document.createElement('canvas');res.width=W;res.height=H;res.getContext('2d').putImageData(out,0,0);
  for(const k of Object.keys(src))if(!(k in res))try{res[k]=src[k]}catch(e){}
  res._cls=cls;
  return res;
}

let seedN=0;const done=new Map();
function polish(src,fin,panels){
  if(!FX.on||!src||!src.width)return src;
  if(done.has(src))return done.get(src);
  let r=src;
  try{r=run(src,(seedN++)*1.37+3,fin,panels!==false)}catch(e){try{console.warn('carFx',e)}catch(_){}}
  done.set(src,r);return r;
}
Sprites.polish=polish;

// İşlem küçük parçalara bölünür: ilk kare hemen çizilir, araçlar tek tek cilalanıp yerine konur (açılışta takılma olmaz).
// Sıra: önce seçili araç, sonra garaj, sonra trafik/kamyon/polis/ambulans/kaçak araç/arkadaş süper otomobilleri.
const jobs=[];
const GC=Sprites.garageCars;let first=0;try{first=(+localStorage.getItem('ar_car')||0)%Math.max(1,GC.length)}catch(e){}
const order=GC.map((_,i)=>i).sort((a,b)=>(a===first?-1:b===first?1:0));
for(const i of order){const m=GC[i];m.fin=FIN_BY_NAME[m.name]||'gloss';jobs.push(()=>{m.sprite=polish(m.sprite,m.fin,false)})}
for(const k of Object.keys(FIN_BY_KEY))jobs.push(()=>{if(Sprites[k])Sprites[k]=polish(Sprites[k],FIN_BY_KEY[k],!NO_PANEL[k])});
jobs.push(()=>{if(Sprites.skins)Sprites.skins=Sprites.skins.map((sp,i)=>polish(sp,FIN_BY_NAME[GC[i]&&GC[i].name]||'gloss',false))});
Sprites.fxDone=false;Sprites.fxLeft=jobs.length;
function tick(){
  const t=performance.now();
  while(jobs.length&&performance.now()-t<9){jobs.shift()();Sprites.fxLeft=jobs.length}
  if(jobs.length)setTimeout(tick,0);else Sprites.fxDone=true;
}
if(FX.on)setTimeout(tick,0);else Sprites.fxDone=true;
})();
