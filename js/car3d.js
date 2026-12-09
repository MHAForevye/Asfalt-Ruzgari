// Asfalt Rüzgârı v3.16: gerçek 3B araç motoru (WebGL, harici kütüphane yok).
// Her araç gerçek bir 3B ağ (gövde, cam, tekerlek, jant, far, stop, çakar) olarak çizilir; piksel başına aydınlatma,
// fresnel yansıma (gökyüzü/ufuk ortam haritası), lake parlaması, gece far/stop ışığı ve gerçek derinlik tamponu vardır.
// Kamera cam3d.js ile birebir aynıdır (aynı f, camH, phi, back, cy), böylece yol düzlemiyle tam oturur.
// WebGL yoksa ya da bağlam kaybolursa Car3D.ready() false döner ve eski sprite tabanlı çizim çalışır.
(()=>{
'use strict';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let gl=null,cvs=null,prog=null,U=null,A=null,ok=0,lost=false,gw=0,gh=0;
const queue=[],cache=new Map(),tint=new WeakMap();

// ---------- küçük vektör yardımcıları ----------
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:[0,0,1]};
// parçalı yumuşak enterpolasyon
function ip(a,t){if(t<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++){if(t<=a[i][0]){const u=(t-a[i-1][0])/(a[i][0]-a[i-1][0]),s=u*u*(3-2*u)*.55+u*.45;return a[i-1][1]+(a[i][1]-a[i-1][1])*s}}return a[a.length-1][1]}

// ---------- ağ kurucu ----------
function MB(){this.V=[];this.I=[]}
MB.prototype.vert=function(p,n,u,v,m){this.V.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v,m);return this.V.length/9-1};
MB.prototype.quad=function(a,b,c,d){this.I.push(a,b,c,a,c,d)};
// ızgara: P[i][j] noktalarından yumuşak normalli yüzey. ref verilirse normaller tümden ref yönüne göre çevrilir
function grid(B,P,closed,matFn,ref){
  const ni=P.length,nj=P[0].length,N=[];let tot=0;
  for(let i=0;i<ni;i++){N[i]=[];const row=P[i];let cx=0,cy=0,cz=0;for(const p of row){cx+=p[0];cy+=p[1];cz+=p[2]}cx/=nj;cy/=nj;cz/=nj;
    for(let j=0;j<nj;j++){
      const a=P[Math.min(ni-1,i+1)][j],b=P[Math.max(0,i-1)][j],c=row[closed?(j+1)%nj:Math.min(nj-1,j+1)],d=row[closed?(j+nj-1)%nj:Math.max(0,j-1)];
      let n=norm(cross(sub(a,b),sub(c,d)));const p=row[j];
      if(ref){tot+=dot(n,ref(p))}else if(dot(n,[p[0]-cx,p[1]-cy,p[2]-cz])<0)n=[-n[0],-n[1],-n[2]];
      N[i][j]=n}}
  if(ref&&tot<0)for(const r of N)for(let j=0;j<nj;j++)r[j]=[-r[j][0],-r[j][1],-r[j][2]];
  const je=closed?nj:nj-1;
  for(let i=0;i<ni-1;i++)for(let j=0;j<je;j++){const j2=(j+1)%nj,p0=P[i][j],p1=P[i+1][j],p2=P[i+1][j2],p3=P[i][j2];
    const m=matFn?matFn([(p0[0]+p2[0])/2,(p0[1]+p2[1])/2,(p0[2]+p2[2])/2],i,j):0;if(m<0)continue;
    const a=B.vert(p0,N[i][j],0,0,m),b=B.vert(p1,N[i+1][j],0,0,m),c=B.vert(p2,N[i+1][j2],0,0,m),d=B.vert(p3,N[i][j2],0,0,m);B.quad(a,b,c,d)}}
// düz yüzeyli kutu (merkez, boyut), isteğe bağlı X ekseni etrafında eğim
function box(B,cx,cy,cz,sx,sy,sz,m,pitch){
  const cp=Math.cos(pitch||0),sp=Math.sin(pitch||0),hx=sx/2,hy=sy/2,hz=sz/2;
  const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],
    [[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],
    [[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]]];
  const rot=(x,y,z)=>[x,y*cp-z*sp,y*sp+z*cp];
  for(const[n,vs]of F){const nn=rot(n[0],n[1],n[2]),ids=vs.map(v=>{const r=rot(v[0]*hx,v[1]*hy,v[2]*hz);return B.vert([cx+r[0],cy+r[1],cz+r[2]],nn,0,0,m)});B.quad(ids[0],ids[1],ids[2],ids[3])}}
// elipsoit
function ell(B,cx,cy,cz,rx,ry,rz,m,ns){ns=ns||8;const P=[];
  for(let i=0;i<=ns;i++){const a=-Math.PI/2+Math.PI*i/ns,r=Math.cos(a),z=Math.sin(a),row=[];
    for(let j=0;j<ns*2;j++){const b=Math.PI*2*j/(ns*2);row.push([cx+rx*r*Math.cos(b),cy+ry*r*Math.sin(b),cz+rz*z])}P.push(row)}
  grid(B,P,true,()=>m,p=>[p[0]-cx,p[1]-cy,p[2]-cz])}
// jant yüzü diski (X eksenine dik); uv kutupsal, jant deseni için
function disc(B,cx,cy,cz,sgn,r,m,seg){seg=seg||20;const n=[sgn,0,0],c=B.vert([cx,cy,cz],n,0,0,m),ids=[];
  for(let j=0;j<=seg;j++){const a=Math.PI*2*j/seg;ids.push(B.vert([cx,cy+r*Math.cos(a),cz+r*Math.sin(a)],n,Math.cos(a),Math.sin(a),m))}
  for(let j=0;j<seg;j++)B.I.push(c,ids[j],ids[j+1])}
// silindir (eksen: 'y' ya da 'z')
function cyl(B,cx,cy,cz,r,len,axis,m,seg){seg=seg||10;const P=[];
  for(let i=0;i<2;i++){const row=[],o=(i-.5)*len;for(let j=0;j<seg;j++){const a=Math.PI*2*j/seg,c=Math.cos(a)*r,s=Math.sin(a)*r;
    row.push(axis==='y'?[cx+c,cy+o,cz+s]:[cx+c,cy+s,cz+o])}P.push(row)}
  grid(B,P,true,()=>m,p=>axis==='y'?[p[0]-cx,0,p[2]-cz]:[p[0]-cx,p[1]-cy,0])}
// tekerlek: lastik (X ekseni etrafında torna profili) + jant diski
function wheel(B,xc,yc,zc,R,tw,out,rimM){
  const rr=R*.6,pr=[[-tw*.5,rr*1.02],[-tw*.5,R*.8],[-tw*.46,R*.93],[-tw*.3,R*.99],[tw*.3,R*.99],[tw*.46,R*.93],[tw*.5,R*.8],[tw*.5,rr*1.02]];
  const P=pr.map(q=>{const row=[];for(let j=0;j<20;j++){const a=Math.PI*2*j/20;row.push([xc+q[0],yc+q[1]*Math.cos(a),zc+q[1]*Math.sin(a)])}return row});
  grid(B,P,true,()=>6,p=>[0,p[1]-yc,p[2]-zc]);
  disc(B,xc+out*(tw*.5-.003),yc,zc,out,rr*1.04,rimM||3,20);
  // iç gövde (koyu)
  disc(B,xc-out*(tw*.5-.02),yc,zc,-out,rr*1.0,2,10)}
// yuvarlatılmış kutu kesiti (X yanal, Z yukarı); [x,z] noktaları, alt ortadan başlayıp sol-üst-sağ-alt
function ringBox(w,zb,zt,rt,rb,ns,crown){
  const pts=[[0,zb]],arc=(cx,cz,r,a0,a1)=>{for(let k=0;k<=ns;k++){const a=(a0+(a1-a0)*k/ns)*Math.PI/180;pts.push([cx+r*Math.cos(a),cz+r*Math.sin(a)])}};
  rt=Math.min(rt,(zt-zb)*.45,w*.5);rb=Math.min(rb,(zt-zb)*.3,w*.5);
  arc(-w+rb,zb+rb,rb,270,180);arc(-w+rt,zt-rt,rt,180,90);pts.push([0,zt+crown]);arc(w-rt,zt-rt,rt,90,0);arc(w-rb,zb+rb,rb,0,-90);
  return pts}

// ---------- araç tipleri ----------
// Ölçüler genişlik (W) cinsindendir. prof: gövde üst çizgisi [t,z], wid: yarı genişlik [t,k]; t: 0 arka, 1 ön
const SPEC={
 sedan:{zb:.08,rt:.1,rb:.05,crown:.012,belt:.5,roof:.8,cab:[.2,.34,.58,.73],wB:.88,tum:.8,cp:.3,R:.2,tw:.15,wt:[.17,.8],
  prof:[[0,.44],[.03,.5],[.12,.51],[.7,.51],[.82,.49],[.93,.43],[1,.32]],wid:[[0,.44],[.03,.48],[.1,.5],[.9,.5],[.97,.47],[1,.42]],nose:.32,tail:.44},
 boxy:{zb:.1,rt:.05,rb:.04,crown:.006,belt:.52,roof:.84,cab:[.18,.3,.62,.76],wB:.9,tum:.86,cp:.34,R:.2,tw:.15,wt:[.17,.8],
  prof:[[0,.46],[.03,.52],[.12,.53],[.72,.53],[.84,.51],[.95,.46],[1,.38]],wid:[[0,.46],[.03,.49],[.1,.5],[.92,.5],[.97,.48],[1,.45]],nose:.38,tail:.46},
 coupe:{zb:.07,rt:.11,rb:.05,crown:.014,belt:.45,roof:.67,cab:[.27,.42,.56,.7],wB:.88,tum:.74,cp:.3,R:.21,tw:.17,wt:[.18,.8],
  prof:[[0,.42],[.04,.46],[.2,.47],[.62,.46],[.8,.4],[.93,.33],[1,.26]],wid:[[0,.45],[.04,.49],[.1,.5],[.9,.5],[.97,.47],[1,.42]],nose:.25,tail:.4,wing:1},
 super:{zb:.06,rt:.13,rb:.05,crown:.016,belt:.4,roof:.6,cab:[.3,.45,.52,.67],wB:.9,tum:.7,cp:.3,R:.22,tw:.2,wt:[.2,.78],
  prof:[[0,.4],[.05,.45],[.28,.45],[.5,.42],[.68,.37],[.86,.28],[1,.2]],wid:[[0,.47],[.05,.51],[.15,.53],[.85,.53],[.96,.49],[1,.43]],nose:.2,tail:.4,wing:1},
 suv:{zb:.14,rt:.08,rb:.06,crown:.01,belt:.58,roof:.94,cab:[.06,.14,.62,.75],wB:.92,tum:.86,cp:.2,R:.25,tw:.17,wt:[.18,.8],
  prof:[[0,.54],[.03,.6],[.14,.61],[.74,.61],[.88,.57],[1,.44]],wid:[[0,.47],[.03,.49],[.1,.5],[.92,.5],[1,.46]],nose:.42,tail:.52},
 van:{zb:.12,rt:.07,rb:.05,crown:.008,belt:.6,roof:1.12,cab:[.03,.08,.56,.74],wB:.94,tum:.92,cp:.1,R:.22,tw:.16,wt:[.17,.82],
  prof:[[0,.6],[.02,.64],[.72,.64],[.9,.58],[1,.44]],wid:[[0,.48],[.03,.5],[.92,.5],[1,.46]],nose:.44,tail:.6},
 cab:{zb:.18,rt:.1,rb:.05,crown:.006,belt:.74,roof:1.3,cab:[.0,.05,.6,.92],wB:.95,tum:.9,cp:.1,R:.27,tw:.2,wt:[.2,.85],
  prof:[[0,.76],[.1,.78],[.8,.78],[.95,.7],[1,.55]],wid:[[0,.5],[.1,.5],[.95,.5],[1,.47]],nose:.55,tail:.76},
 trailer:{zb:.2,rt:.05,rb:.03,crown:0,prof:[[0,1.45],[1,1.45]],wid:[[0,.5],[1,.5]],nose:1.45,tail:1.45}};

// gövde (alt kısım)
function loft(B,S,W,y0,y1,pm){
  const n=S.n||28,P=[],zb=S.zb*W;
  for(let i=0;i<n;i++){const u=i/(n-1),t=.5-.5*Math.cos(Math.PI*u),hw=ip(S.wid,t)*W,zt=ip(S.prof,t)*W;
    P.push(ringBox(hw,zb,zt,S.rt*W,S.rb*W,3,S.crown*W).map(q=>[q[0],y0+(y1-y0)*t,q[1]]))}
  const lim=zb+.075*W;grid(B,P,true,c=>c[2]<lim?2:pm);
  // uç kapakları (arka ve ön yüz)
  for(const end of[0,1]){const ring=P[end?n-1:0];let cx=0,cz=0;for(const q of ring){cx+=q[0];cz+=q[2]}cx/=ring.length;cz/=ring.length;
    const nn=[0,end?1:-1,0],c=B.vert([cx,ring[0][1],cz],nn,0,0,pm),ids=ring.map(q=>B.vert(q,nn,0,0,pm));
    for(let j=0;j<ids.length;j++)B.I.push(c,ids[j],ids[(j+1)%ids.length])}}
// kabin (cam + tavan + sütunlar)
function cabin(B,S,W,y0,y1,pm){
  const[tA,tB,tC,tD]=S.cab,n=20,P=[],belt=S.belt*W,roof=S.roof*W;
  for(let i=0;i<n;i++){const t=tA+(tD-tA)*i/(n-1);let z;
    if(t<tB){z=belt+(roof-belt)*Math.sin((t-tA)/Math.max(1e-6,tB-tA)*Math.PI/2)}else if(t>tC){z=belt+(roof-belt)*Math.cos((t-tC)/Math.max(1e-6,tD-tC)*Math.PI/2)}else z=roof;
    const wb=ip(S.wid,t)*W*S.wB,wr=wb*S.tum,rr=Math.min(.05*W,(z-belt)*.4),cr=.012*W,y=y0+(y1-y0)*t,zz=belt-.04*W;
    P.push([[-wb,zz],[-wb*.995,belt+(z-belt)*.35],[-wr,z-rr],[-wr*.82,z],[-wr*.4,z+cr*.8],[0,z+cr],[wr*.4,z+cr*.8],[wr*.82,z],[wr,z-rr],[wb*.995,belt+(z-belt)*.35],[wb,zz]].map(q=>[q[0],y,q[1]]))}
  const pil=(tD-tC)*.22,rp=(tB-tA)*S.cp;
  grid(B,P,false,(c,i,j)=>{const t=tA+(tD-tA)*(i+.5)/(n-1);
    if(j<2||j>7){if(t<tA+rp+.003||t>tD-pil)return pm;return 1}
    if(j===2||j===7)return(t>tB&&t<tC)?pm:(t<tA+rp*.5||t>tD-pil*.5?pm:1);
    return(t>tB-.005&&t<tC+.005)?pm:1})}

// tüm araç tipi için ağ üret
function build(type,W,L,k){
  const B=new MB(),h=L/2;let S=SPEC[type]||SPEC.sedan,spec=type;
  const lights=(sp,y0,y1,Wd)=>{ // far/stop/plaka/tampon
    const nz=sp.nose*Wd,tz=sp.tail*Wd,hw=Wd*.5;
    box(B,-hw*.58,y1+.4,nz-.1*Wd,hw*.5,1.2,.075*Wd,4);box(B,hw*.58,y1+.4,nz-.1*Wd,hw*.5,1.2,.075*Wd,4); // farlar
    box(B,0,y1+.45,nz-.12*Wd,hw*.5,1.1,.1*Wd,2); // ızgara
    box(B,0,y1+.35,sp.zb*Wd+.045*Wd,hw*1.82,1,.09*Wd,2); // ön tampon alt
    box(B,-hw*.6,y0-.4,tz-.09*Wd,hw*.52,1.2,.085*Wd,5);box(B,hw*.6,y0-.4,tz-.09*Wd,hw*.52,1.2,.085*Wd,5); // stoplar
    box(B,0,y0-.35,tz-.2*Wd,hw*.48,.8,.1*Wd,7); // plaka
    box(B,0,y0-.35,sp.zb*Wd+.05*Wd,hw*1.8,1,.1*Wd,2); // arka tampon alt
    for(const sx of[-1,1])cyl(B,sx*hw*.5,y0-1.2,sp.zb*Wd+.02*Wd,.035*Wd,2.4,'y',8,8)}; // egzoz
  if(type==='moto'){
    const R=L*.2,y=h*.62;wheel(B,0,y,R,R,W*.28,1,3);wheel(B,0,-y,R,R,W*.3,1,3);
    box(B,0,y-L*.02,R*1.5,W*.06,L*.05,R*1.1,8,.32); // çatal
    box(B,0,-.0,R*1.25,W*.4,L*.34,R*.7,2); // motor
    ell(B,0,h*.08,R*2.15,W*.3,L*.16,R*.62,0,8); // depo
    box(B,0,-h*.32,R*1.95,W*.34,L*.2,R*.22,2); // koltuk
    ell(B,0,y-.04*L,R*1.7,W*.2,L*.04,R*.3,4,6); // far
    box(B,0,y-.05*L,R*2.5,W*1.1,L*.025,R*.07,8); // gidon
    cyl(B,W*.2,-h*.45,R*.65,R*.14,L*.4,'y',8,8);
    // sürücü
    box(B,-W*.1,-h*.2,R*2.2,W*.12,L*.2,R*.28,12,-.15);box(B,W*.1,-h*.2,R*2.2,W*.12,L*.2,R*.28,12,-.15);
    box(B,0,-h*.35,R*3.0,W*.46,L*.1,R*1.1,16,-.55); // gövde
    box(B,-W*.28,h*.05,R*3.1,W*.1,L*.22,R*.2,16,-.2);box(B,W*.28,h*.05,R*3.1,W*.1,L*.22,R*.2,16,-.2);
    ell(B,0,h*.02,R*4.0,W*.17,L*.07,R*.45,17,7);
    box(B,0,-h*.98,R*1.7,W*.18,.8,R*.16,5);
    return B}
  if(type==='truck'){
    const cl_=L*.27,gap=L*.012,yc=h-cl_;
    loft(B,SPEC.cab,W,yc,h,0);cabin(B,SPEC.cab,W,yc,h,0);
    loft(B,SPEC.trailer,W,-h,yc-gap,17);
    box(B,0,yc-gap*.5,.3*W,W*.82,gap,.36*W,2); // şasi
    lights(SPEC.cab,yc,h,W);
    // dorse arka lambaları
    box(B,-W*.34,-h-.4,.32*W,W*.2,1.2,.1*W,5);box(B,W*.34,-h-.4,.32*W,W*.2,1.2,.1*W,5);box(B,0,-h-.35,.26*W,W*.26,.8,.1*W,7);
    const Rr=SPEC.cab.R*W,tw=SPEC.cab.tw*W;
    for(const ax of[h-cl_*.2,-h*.45,-h*.7,-h*.9+Rr*0]){for(const s of[-1,1])wheel(B,s*W*.4,ax,Rr,Rr,tw*(ax>yc?1:1.15),s,3)}
    // egzoz bacaları
    cyl(B,-W*.52,yc+cl_*.2,1.12*W,.04*W,.9*W,'z',8,8);cyl(B,W*.52,yc+cl_*.2,1.12*W,.04*W,.9*W,'z',8,8);
    return B}
  // genel otomobil / van / ambulans
  if(type==='police'||type==='taxi')spec='sedan';
  S=SPEC[spec]||SPEC.sedan;const pm=0;
  loft(B,S,W,-h,h,pm);cabin(B,S,W,-h,h,pm);lights(S,-h,h,W);
  // tekerlekler ve kemer koyuluğu
  const R=S.R*W,tw=S.tw*W;
  for(const tt of S.wt){const y=-h+L*tt,hw=ip(S.wid,tt)*W;
    for(const s of[-1,1]){wheel(B,s*hw*.86,y,R,R,tw,s,3);
      // tekerlek yuvası: yan düzlemde koyu disk
      const dx=s*(hw+.5),P=[];const c=B.vert([dx,y,R*1.05],[s,0,0],0,0,2);const ids=[];for(let j=0;j<=16;j++){const a=Math.PI*2*j/16;ids.push(B.vert([dx,y+R*1.18*Math.cos(a),R*1.05+R*1.12*Math.sin(a)],[s,0,0],0,0,2))}
      for(let j=0;j<16;j++)B.I.push(c,ids[j],ids[j+1])}}
  // dikiz aynaları
  const hwm=ip(S.wid,S.cab[3]-.02)*W*S.wB;for(const s of[-1,1])box(B,s*(hwm+.05*W),-h+L*(S.cab[3]-.03),S.belt*W+.04*W,.1*W,.06*L,.07*W,pm);
  // yan eşik şeridi
  if(S.wing){const hw0=ip(S.wid,.12)*W;box(B,0,-h+.02*L,S.tail*W+.18*W,W*.96,.035*L,.028*W,2);box(B,-hw0*.7,-h+.04*L,S.tail*W+.09*W,.04*W,.05*L,.17*W,2);box(B,hw0*.7,-h+.04*L,S.tail*W+.09*W,.04*W,.05*L,.17*W,2)}
  if(type==='police'){ // çakar çubuğu
    const z=S.roof*W+.03*W,yb=-h+L*.5;box(B,0,yb,z,W*.5,L*.07,.05*W,2);box(B,-W*.14,yb,z+.05*W,W*.24,L*.06,.06*W,10);box(B,W*.14,yb,z+.05*W,W*.24,L*.06,.06*W,11)}
  if(type==='taxi'){const z=S.roof*W+.03*W;box(B,0,-h+L*.5,z+.05*W,W*.34,L*.07,.12*W,14)}
  if(type==='ambulance'||type==='van'&&k==='ambulance'){
    const z=S.roof*W+.03*W,yb=-h+L*.46;box(B,-W*.15,yb,z,W*.26,L*.06,.06*W,10);box(B,W*.15,yb,z,W*.26,L*.06,.06*W,11);
    for(const s of[-1,1]){box(B,s*(W*.5+.4),-h+L*.42,S.belt*W-.1*W,.8,L*.7,.09*W,15);box(B,s*(W*.5+.4),-h+L*.42,S.belt*W-.3*W,.8,L*.7,.05*W,15)}}
  return B}

// ---------- tür tespiti ----------
function classify(o){const k=o.k||'';let gm=null;
  try{if(window.Sprites&&Sprites.garageCars)gm=Sprites.garageCars.find(m=>m.sprite===o.s)||null}catch(e){}
  const r=(o.h||80)/(o.w||40),nm=gm?(gm.name||'')+' '+(gm.desc||''):'';
  if(/moto/i.test(k))return'moto';
  if(/truck|tir|hauler/i.test(k))return'truck';
  if(/ambul/i.test(k))return'ambulance';
  if(/police/i.test(k)||(gm&&gm.cop))return'police';
  if(/taxi/i.test(k))return'taxi';
  if(/testa/i.test(k)||/Testa|süper/i.test(nm))return'super';
  if(k==='white'||r>2.3)return'van';
  if(gm){const kd=gm.kind||'';if(kd==='toros'||/4x4/i.test(nm))return'suv';if(kd==='sahin'||kd==='murat'||/klasik|nostaljik|Köşeli/i.test(nm))return'boxy';if(kd==='bmw'||/Spor|coupe|Sportif/i.test(nm))return'coupe';return'sedan'}
  if(k==='player'||/skin|fugitive/i.test(k))return'coupe';
  if(k==='npcSand'||r>2.15)return'suv';
  if(k==='grey'||k==='red')return'sedan';
  return'sedan'}

// sprite'tan boya rengi
function paintOf(o,type){const T=o.s;if(!T)return{a:[.7,.7,.72],b:[.8,.8,.8]};let e=tint.get(T);if(e)return e;
  const px=(fx0,fx1,fy0,fy1)=>{try{const sw=T.width,sh=T.height,c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');
    g.drawImage(T,sw*fx0,sh*fy0,sw*(fx1-fx0),sh*(fy1-fy0),0,0,1,1);const d=g.getImageData(0,0,1,1).data;return[d[0]/255,d[1]/255,d[2]/255]}catch(err){return[.7,.7,.72]}};
  const mix=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];
  if(type==='truck')e={a:px(.2,.8,.02,.14),b:px(.2,.8,.5,.9)};
  else if(type==='moto')e={a:px(.3,.7,.35,.5),b:[.1,.1,.1]};
  else{const c=mix(px(.2,.34,.08,.22),px(.66,.8,.08,.22));e={a:c,b:c}}
  tint.set(T,e);return e}

function getMesh(o){
  const type=classify(o),W=Math.max(8,o.w||40),L=Math.max(16,o.h||78),key=type+'|'+Math.round(W)+'|'+Math.round(L)+'|'+(o.k==='ambulance'?'a':'');
  let m=cache.get(key);if(m)return m;
  const B=build(type,W,L,o.k);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B.V),gl.STATIC_DRAW);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(B.I),gl.STATIC_DRAW);
  m={vb,ib,n:B.I.length,type,W,L,R:Math.max(2,(SPEC[type]||SPEC.sedan).R*W)};cache.set(key,m);return m}

// ---------- gölgelendiriciler ----------
const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec2 aUV;attribute float aM;
uniform vec4 uC1;uniform vec4 uC2;uniform vec4 uPos;
varying vec3 vN;varying vec3 vW;varying vec2 vUV;varying float vM;varying float vZ;varying float vD;
void main(){float c=cos(uPos.w),s=sin(uPos.w);
 vec3 wp=vec3(aP.x*c+aP.y*s,-aP.x*s+aP.y*c,aP.z)+uPos.xyz;
 vN=vec3(aN.x*c+aN.y*s,-aN.x*s+aN.y*c,aN.z);vW=wp;vUV=aUV;vM=aM;vZ=aP.z;
 float ry=wp.y+uC2.w,rz=wp.z-uC1.y,zc=ry*uC1.z-rz*uC1.w,yc=ry*uC1.w+rz*uC1.z;vD=zc;
 float N=8.,F=4000.;
 float nx=wp.x*uC1.x/zc/(uC2.x*.5),ny=1.-2.*uC2.z+2.*yc*uC1.x/(zc*uC2.y);
 float nz=(F+N)/(F-N)-2.*F*N/((F-N)*max(zc,.001));
 gl_Position=vec4(nx*zc,ny*zc,nz*zc,zc);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec3 vN;varying vec3 vW;varying vec2 vUV;varying float vM;varying float vZ;varying float vD;
uniform vec3 uPaint;uniform vec3 uPaint2;uniform vec3 uCam;uniform vec3 uSun;uniform vec3 uTop;uniform vec3 uHor;uniform vec3 uGnd;uniform vec3 uFog;
uniform vec4 uM;uniform vec4 uM2;
vec3 env(vec3 r){float h=r.z;vec3 sky=mix(uHor,uTop,smoothstep(0.,.75,h));vec3 gr=mix(uHor*.5,uGnd,smoothstep(0.,-.4,h));
 vec3 c=h>0.?sky:gr;float sd=max(dot(r,uSun),0.);
 c+=vec3(1.,.95,.82)*(pow(sd,48.)*1.4+pow(sd,5.)*.14)*uM.x;
 c+=vec3(.85,.9,1.)*smoothstep(.02,.2,h)*smoothstep(.5,.2,h)*.12*uM.x;return c;}
void main(){
 vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;
 int m=int(vM+.5);float day=uM.x;float night=1.-day;
 vec3 alb=uPaint;float gloss=.9,refl=.85,spec=.8,metal=0.,emi=0.;vec3 emc=vec3(0.);bool glass=false;
 if(m==1){alb=vec3(.025,.035,.045);glass=true;}
 else if(m==2){alb=vec3(.045,.047,.05);refl=.18;spec=.25;}
 else if(m==3){float rad=length(vUV);float a=atan(vUV.y,vUV.x)+uM.w;float sp=smoothstep(.12,.3,abs(sin(a*2.5)));float hub=smoothstep(.22,.18,rad);
   alb=mix(vec3(.05),vec3(.74,.77,.8),max(sp,hub)*smoothstep(1.,.9,rad));refl=.7;spec=1.;metal=1.;}
 else if(m==4){alb=vec3(.9,.9,.85);emi=.25+night*1.5+uM2.z*.5;emc=vec3(1.,.93,.75);refl=.5;}
 else if(m==5){alb=vec3(.35,.02,.03);emi=.3+uM.z*1.6+night*.35;emc=vec3(1.,.12,.08);refl=.4;}
 else if(m==6){alb=vec3(.03);refl=.08;spec=.12;}
 else if(m==7){alb=vec3(.85,.84,.76);refl=.1;spec=.2;}
 else if(m==8){alb=vec3(.7,.72,.75);metal=1.;refl=.8;}
 else if(m==10){float on=step(0.,sin(uM.y*13.));alb=vec3(.1,.2,.7);emi=.35+on*1.7;emc=vec3(.25,.45,1.);refl=.5;}
 else if(m==11){float on=step(0.,-sin(uM.y*13.));alb=vec3(.7,.1,.1);emi=.35+on*1.7;emc=vec3(1.,.2,.15);refl=.5;}
 else if(m==12){alb=vec3(.08,.09,.1);refl=.1;spec=.2;}
 else if(m==14){alb=vec3(1.,.9,.5);emi=.5+night;emc=vec3(1.,.88,.5);refl=.3;}
 else if(m==15){alb=vec3(.82,.1,.1);refl=.6;}
 else if(m==16){alb=vec3(.12,.12,.14);refl=.15;spec=.2;}
 else if(m==17){alb=uPaint2;gloss=.6;refl=.45;}
 else if(m==0){gloss=.92;refl=.85;}
 vec3 L=normalize(uSun);float nl=max(dot(N,L),0.);
 vec3 sunc=mix(vec3(.25,.3,.5),vec3(1.,.96,.88),day)*(.35+.65*day);
 vec3 amb=mix(uGnd*.8,mix(uHor,uTop,.5)*1.05,N.z*.5+.5);
 float ao=mix(.5,1.,smoothstep(0.,.3,vZ/max(uM2.x,1.)));if(m==6)ao=1.;
 vec3 col=alb*(amb*.62+sunc*nl*.78)*ao*(1.-metal*.7);
 vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);float fr=pow(1.-nv,5.);
 float f0=glass?.07:(m==0||m==17)?.05:.03;float F=(f0+(1.-f0)*fr);
 vec3 e=env(R);
 if(glass){col+=e*(.28+.85*F)*1.1;}
 else{vec3 tintc=metal>.5?alb:vec3(1.);col+=e*F*refl*tintc*(m==0||m==17?1.15:1.)+e*metal*.55*alb;}
 vec3 H=normalize(L+V);float sh=pow(max(dot(N,H),0.),glass?120.:(m==0||m==17)?70.:30.);
 col+=sunc*sh*spec*(glass?1.3:(m==0||m==17)?.8:.3)*step(.0,dot(N,L));
 col+=emc*emi;
 // gece: far ışığıyla yakın ön yüzey aydınlanması
 col*=1.+ .0;
 col=col/(1.+col*.08);
 col=mix(col,uFog,smoothstep(520.,1250.,vD)*.85);
 gl_FragColor=vec4(col,1.);}`;

function sh(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x}
function init(){
  if(ok||lost)return ok===1;
  try{
    cvs=document.createElement('canvas');cvs.width=cvs.height=2;
    gl=cvs.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})||cvs.getContext('experimental-webgl');
    if(!gl)throw new Error('webgl yok');
    prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);U={};['uC1','uC2','uPos','uPaint','uPaint2','uCam','uSun','uTop','uHor','uGnd','uFog','uM','uM2'].forEach(n=>U[n]=gl.getUniformLocation(prog,n));
    A={aP:gl.getAttribLocation(prog,'aP'),aN:gl.getAttribLocation(prog,'aN'),aUV:gl.getAttribLocation(prog,'aUV'),aM:gl.getAttribLocation(prog,'aM')};
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
    cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;ok=0;cache.clear();queue.length=0},false);
    ok=1;
  }catch(err){ok=-1;try{console.warn('car3d',err)}catch(_){}}
  return ok===1}
function ready(){return ok===1?true:ok===0&&!lost?init():false}

// sıraya al (kamera uzayı: X yanal, Y ileri, Z yukarı). Yc araç merkezi
function add(o,X,Y,lift,ang){
  if(!ready()||!o||!o.s)return false;
  queue.push({o,X,Y:Y+(o.h||80)/2,lift:lift||0,ang:ang||0});return true}
const col=(r,g,b)=>[r/255,g/255,b/255];
function parseCol(s,d){const m=/(\d+)\D+(\d+)\D+(\d+)/.exec(s||'');return m?[+m[1]/255,+m[2]/255,+m[3]/255]:d}
// env: {p, night, fog, time, W, H, DPR, ql}
function flush(g,env){
  const n=queue.length;if(!n||!ok){queue.length=0;return}
  const p=env.p,dpr=Math.min(env.DPR||1,2)*(env.ql>=2?.75:1),w=Math.max(2,Math.round(env.W*dpr)),h=Math.max(2,Math.round(env.H*dpr));
  if(w!==gw||h!==gh){cvs.width=gw=w;cvs.height=gh=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(prog);
  const k=cl(env.night||0,0,1),mix=(a,b)=>a+(b-a)*k,day=1-k;
  gl.uniform4f(U.uC1,p.f,p.camH,p.cp,p.sp);gl.uniform4f(U.uC2,p.W,p.H,p.cy,p.back);
  gl.uniform3f(U.uCam,0,-p.back,p.camH);
  const sl=Math.hypot(-.42,-.5,.76);gl.uniform3f(U.uSun,-.42/sl,-.5/sl,.76/sl);
  gl.uniform3f(U.uTop,mix(70,6)/255,mix(135,10)/255,mix(205,28)/255);gl.uniform3f(U.uHor,mix(190,16)/255,mix(214,24)/255,mix(232,46)/255);
  const gk=.26*day+.035*k;gl.uniform3f(U.uGnd,gk,gk*1.03,gk*1.08);
  const fg=parseCol(env.fog,[.74,.84,.91]);gl.uniform3f(U.uFog,fg[0],fg[1],fg[2]);
  const t=env.time||performance.now()/1000;
  gl.bindBuffer(gl.ARRAY_BUFFER,null);
  // yakından uzağa değil; derinlik tamponu sıralar
  for(const q of queue){
    const m=getMesh(q.o);if(!m)continue;
    const pt=paintOf(q.o,m.type);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
    gl.enableVertexAttribArray(A.aP);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,36,0);
    gl.enableVertexAttribArray(A.aN);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,36,12);
    gl.enableVertexAttribArray(A.aUV);gl.vertexAttribPointer(A.aUV,2,gl.FLOAT,false,36,24);
    gl.enableVertexAttribArray(A.aM);gl.vertexAttribPointer(A.aM,1,gl.FLOAT,false,36,32);
    gl.uniform4f(U.uPos,q.X,q.Y,q.lift,q.ang);
    gl.uniform3f(U.uPaint,pt.a[0],pt.a[1],pt.a[2]);gl.uniform3f(U.uPaint2,pt.b[0],pt.b[1],pt.b[2]);
    const br=q.o.br>.2||q.o.braking?1:0;
    gl.uniform4f(U.uM,day,t,br,-(q.o.y||0)/m.R);gl.uniform4f(U.uM2,m.W,0,k>.25?1:0,0);
    gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
  queue.length=0;
  g.drawImage(cvs,0,0,env.W,env.H)}
function clear(){queue.length=0}

window.Car3D={ready,add,flush,clear,build,classify,SPEC,_dbg:()=>({gl,cvs,cache,ok,lost})};
})();
