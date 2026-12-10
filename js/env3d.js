// Asfalt Rüzgârı v3.17: gerçek 3B çevre nesneleri (palmiye, kaya, agav, korkuluk, aydınlatma direği).
// Geometriler bir kez kurulur, car3d.js içindeki WebGL bağlamında araçlarla aynı derinlik tamponunda çizilir.
// Malzeme numaraları (car3d.js gölgelendiricisi): 20 gövde kabuğu, 21 palmiye yaprağı, 22 kaya, 23 agav yaprağı,
// 24 korkuluk şeridi, 25 direk/ayak, 26 lamba direği, 27 lamba camı (gece parlar), 28 reflektör, 29 hindistan cevizi.
// Yapraklarda UV: u = enine (-1..1, orta damar 0), v = boyuna (0 taban .. 1 uç).
(()=>{
'use strict';
const C=window.Car3D;if(!C||!C.kit)return;
const{MB,grid,box,ell,cyl,norm,sub,cross}=C.kit,PI=Math.PI;
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%1000003)/1000003}}

// Yaprak şeridi: rows[i]=[sol,orta,sağ,...] noktaları, vs[i]=boyuna uv. Normaller sütun komşularından (yumuşak V kıvrım)
function strip(B,rows,vs,m){
  const ni=rows.length,nj=rows[0].length,id=[];
  for(let i=0;i<ni;i++){id.push([]);const a=rows[Math.min(ni-1,i+1)],b=rows[Math.max(0,i-1)];
    for(let j=0;j<nj;j++){
      const tg=sub(a[j],b[j]),lat=sub(rows[i][Math.min(nj-1,j+1)],rows[i][Math.max(0,j-1)]);
      id[i].push(B.vert(rows[i][j],norm(cross(lat,tg)),(j/(nj-1))*2-1,vs[i],m))}}
  for(let i=0;i<ni-1;i++)for(let j=0;j<nj-1;j++)B.quad(id[i][j],id[i+1][j],id[i+1][j+1],id[i][j+1])}

// Köşeli (flat) yüzeyli ızgara: kaya için. Normaller yüz başına, merkezden dışa doğru
function facets(B,P,cx,cy,cz,m){
  const ni=P.length,nj=P[0].length;
  for(let i=0;i<ni-1;i++)for(let j=0;j<nj;j++){
    const j2=(j+1)%nj,p0=P[i][j],p1=P[i+1][j],p2=P[i+1][j2],p3=P[i][j2];
    let n=norm(cross(sub(p1,p0),sub(p3,p0)));
    const mx=(p0[0]+p2[0])/2-cx,my=(p0[1]+p2[1])/2-cy,mz=(p0[2]+p2[2])/2-cz;
    if(n[0]*mx+n[1]*my+n[2]*mz<0)n=[-n[0],-n[1],-n[2]];
    const a=B.vert(p0,n,0,0,m),b=B.vert(p1,n,0,0,m),c=B.vert(p2,n,0,0,m),d=B.vert(p3,n,0,0,m);B.quad(a,b,c,d)}}

// Boru: pts yolu xz düzleminde, rad[i] yarıçap
function tube(B,pts,rad,seg,m){
  const P=[];
  for(let i=0;i<pts.length;i++){
    const a=pts[Math.min(pts.length-1,i+1)],b=pts[Math.max(0,i-1)],T=norm(sub(a,b)),N1=[0,1,0],N2=cross(T,N1),row=[];
    for(let j=0;j<seg;j++){const q=PI*2*j/seg,c=Math.cos(q)*rad[i],s=Math.sin(q)*rad[i];
      row.push([pts[i][0]+N1[0]*c+N2[0]*s,pts[i][1]+N1[1]*c+N2[1]*s,pts[i][2]+N1[2]*c+N2[2]*s])}
    P.push(row)}
  grid(B,P,true,()=>m,p=>{let bi=0,bd=1e9;for(let i=0;i<pts.length;i++){const d=(p[0]-pts[i][0])**2+(p[1]-pts[i][1])**2+(p[2]-pts[i][2])**2;if(d<bd){bd=d;bi=i}}
    return[p[0]-pts[bi][0],p[1]-pts[bi][1],p[2]-pts[bi][2]]})}

// ---------- PALMİYE ----------
const PV=[{H:200,lx:26,ly:6,k:1.7,ph:0},{H:184,lx:-34,ly:-8,k:1.5,ph:2},{H:214,lx:14,ly:18,k:1.9,ph:4}];
function palm(v){
  const R=rng(1000+v*77),B=new MB(),pv=PV[v%PV.length],H=pv.H;
  const axis=t=>[pv.lx*Math.pow(t,pv.k)+3*t*Math.sin(t*5+pv.ph),pv.ly*Math.pow(t,pv.k)+3*t*Math.cos(t*4+pv.ph),H*t];
  const NR=15,NS=10,P=[];
  for(let i=0;i<NR;i++){const t=i/(NR-1),a=axis(t);
    let r=7.2*(1-.5*t)+3.8*Math.exp(-t*16);r*=1+.045*Math.sin(t*H*.33);
    const row=[];for(let j=0;j<NS;j++){const q=PI*2*j/NS;row.push([a[0]+r*Math.cos(q),a[1]+r*Math.sin(q),a[2]])}P.push(row)}
  grid(B,P,true,()=>20,p=>{const a=axis(Math.max(0,Math.min(1,p[2]/H)));return[p[0]-a[0],p[1]-a[1],0]});
  const top=axis(1);
  ell(B,top[0],top[1],top[2]+2,7,7,8,20,6);                       // tepe şişkinliği
  for(let k=0;k<4;k++){const q=k/4*PI*2+.6;ell(B,top[0]+Math.cos(q)*5.5,top[1]+Math.sin(q)*5.5,top[2]-5,3.2,3.2,3.4,29,5)}  // hindistan cevizleri
  const NF=13,M=9;
  for(let k=0;k<NF;k++){
    const age=k%3,psi=k/NF*PI*2+R()*.35;
    const a0=[-.12,.55,1.05][age]+R()*.18,L=[78,72,58][age]*(.92+R()*.22),dr=[.9,.65,.4][age],wm=[14,13,10][age];
    const dx=Math.cos(psi),dy=Math.sin(psi),bx=-dy,by=dx,rows=[],vs=[];
    for(let i=0;i<M;i++){const t=i/(M-1);
      const reach=L*(t*Math.cos(a0)-.1*t*t),zz=L*(t*Math.sin(a0)-dr*t*t)-L*.25*Math.pow(t,4);
      const cx=top[0]+dx*reach,cy=top[1]+dy*reach,cz=top[2]+zz;
      const w=wm*Math.pow(Math.sin(PI*Math.min(1,t*.88+.08)),.75),dz=w*.38;
      rows.push([[cx-bx*w,cy-by*w,cz-dz],[cx,cy,cz+w*.06],[cx+bx*w,cy+by*w,cz-dz]]);vs.push(t)}
    strip(B,rows,vs,21)}
  return B}

// ---------- KAYA ----------
function rockBody(B,R,cx,cy,rx,ry,rz,ns,nj){
  const ph=[R()*6.28,R()*6.28,R()*6.28],P=[];
  for(let i=0;i<=ns;i++){const lat=-.3+(i/ns)*(PI/2+.3),cl=Math.cos(lat),row=[];
    for(let j=0;j<nj;j++){const a=PI*2*j/nj;
      const f=1+.26*(Math.sin(2*a+ph[0])*.5+Math.sin(3*a+lat*3+ph[1])*.3+Math.sin(5*a-lat*4+ph[2])*.2)+(R()-.5)*.14;
      row.push([cx+rx*cl*f*Math.cos(a),cy+ry*cl*f*Math.sin(a),Math.max(0,rz*Math.sin(lat)*(.85+.3*f))])}
    P.push(row)}
  facets(B,P,cx,cy,rz*.35,22)}
function rock(v){
  const R=rng(500+v*131),B=new MB(),s=[[34,28,26],[40,30,22],[28,26,32],[44,34,20]][v%4];
  rockBody(B,R,0,0,s[0],s[1],s[2],6,10);
  rockBody(B,R,s[0]*.95,s[1]*.5,s[0]*.35,s[1]*.35,s[2]*.38,4,7);
  rockBody(B,R,-s[0]*.7,-s[1]*.7,s[0]*.25,s[1]*.25,s[2]*.28,4,6);
  return B}

// ---------- AGAV ----------
function agave(v){
  const R=rng(900+v*53),B=new MB(),M=7;
  const rings=v?[[6,78,22,5.5],[8,50,30,8],[10,24,34,10],[7,6,30,9]]:[[7,72,24,6],[9,45,30,9],[11,18,34,11]];
  rings.forEach(([n,el,L,wm],ri)=>{for(let k=0;k<n;k++){
    const psi=k/n*PI*2+ri*.4+R()*.25,e=el*PI/180+(R()-.5)*.2,Ln=L*(.9+.2*R()),dx=Math.cos(psi),dy=Math.sin(psi),bx=-dy,by=dx,rows=[],vs=[],z0=3+ri*1.2;
    for(let i=0;i<M;i++){const t=i/(M-1),reach=Ln*t*Math.cos(e)+2,zz=z0+Ln*(t*Math.sin(e)-.28*t*t);
      const w=wm*Math.pow(1-t,.75)*(.55+.45*Math.min(1,t*5)),cx=dx*reach,cy=dy*reach;
      rows.push([[cx-bx*w,cy-by*w,zz+w*.3],[cx,cy,zz],[cx+bx*w,cy+by*w,zz+w*.3]]);vs.push(t)}
    strip(B,rows,vs,23)}});
  return B}

// ---------- KORKULUK (sağ taraf için kurulur: yol -x yönünde; sol taraf aynalanır). Boy 90 birim, +Y ileri ----------
function rail(){
  const B=new MB(),prof=[[2.5,.2],[4,-1.4],[6,-1.4],[8.2,.9],[10.5,.9],[12.5,-1.4],[14.5,-1.4],[16.5,.2]];
  grid(B,[prof.map(q=>[q[1],0,q[0]]),prof.map(q=>[q[1],90,q[0]])].map(r=>r),false,()=>24,()=>[-1,0,0]);
  box(B,3,1.5,8.5,2.4,2.8,17,25);box(B,3,89,8.5,2.4,2.8,17,25);   // ayaklar (seam'de ortak)
  box(B,1.5,1.5,9,1.6,3,5,25);box(B,1.5,89,9,1.6,3,5,25);          // ara parçalar
  box(B,-1,45,9.4,.8,7,2.4,28);                                    // reflektör
  return B}

// ---------- AYDINLATMA DİREĞİ (sağ taraf için: kol -x yönünde yola uzanır) ----------
function lamp(){
  const B=new MB();
  cyl(B,0,0,3,5.5,6,'z',25,10);
  tube(B,[[0,0,6],[0,0,40],[0,0,80],[0,0,118]],[3.2,2.7,2.1,1.7],8,26);
  const arm=[];for(let i=0;i<=8;i++){const t=i/8,u=1-t;
    arm.push([3*u*u*t*0+(3*u*t*t*(-26)+t*t*t*(-44)),0,118*u*u*u+3*u*u*t*142+3*u*t*t*140+t*t*t*130])}
  tube(B,arm,[1.7,1.6,1.5,1.5,1.5,1.4,1.4,1.4,1.4],7,26);
  box(B,-46,0,130.6,30,12,3.4,26);                                  // lamba gövdesi
  box(B,-46,0,128.6,25,9.5,2.6,27);                                 // cam (geceleri parlar)
  return B}

const reg=(n,d)=>C.regEnv(n,d);
reg('palm',{build:palm,nv:3,H:215,aoH:90,sway:5.2,blob:[34,13,.4,6],
  c:t=>[[.1+.05*t,.27+.05*t,.09],[.26+.1*t,.5+.08*t,.15]]});
reg('rock',{build:rock,nv:4,H:40,aoH:36,sway:0,blob:[44,24,.45],
  c:t=>[[.64+.08*t,.61+.05*t,.54],[.3,.29-.02*t,.27]]});
reg('agave',{build:agave,nv:2,H:40,aoH:30,sway:.6,blob:[34,20,.35],
  c:t=>[[.85+.3*t,.9+.2*t,.9],[1,1,1]]});
reg('rail',{build:rail,nv:1,H:17,aoH:40,sway:0});
reg('lamp',{build:lamp,nv:1,H:135,aoH:200,sway:0,blob:[8,5,.45],lamp:true});
})();
