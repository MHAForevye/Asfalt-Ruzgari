// Asfalt Rüzgârı v3.6: üç kontrol modu, dokunmatik hareketler ve tuş yerleşim editörü.
(()=>{
const root=document.documentElement,ptr=new Map(),gesturePointers=new Map();
const POSITION_IDS=['left','right','gas','brake','nos','fire','fr','ps','st','mu','fs'];
let active=null,lastTapAt=0,lastTapTarget='',nosUntil=0;
let layoutDrag=null,layoutBackup=null,layoutBar=null,lastPositions=null,lastScale=null,lastMode=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clonePositions=o=>{const z={};if(o)Object.keys(o).forEach(k=>{const p=o[k];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))z[k]={x:p.x,y:p.y}});return z};
const mode=()=>window.SET&&Number.isInteger(SET.controlMode)?SET.controlMode:2;
const classic=()=>mode()===1;
const gestureMode=()=>mode()===2;
const wheelMode=()=>mode()===3;
let wheelPtr=null;
const TC=window.TC={wheel:null,wheelAng:0,wheelHeld:false,steer:0,gas:false,brake:false,nos:false,drift:false,nosUntil:0,autoDrive:true,onTap:null,layoutEdit:false,
 reset(){wheelPtr=null;TC.wheelAng=0;TC.wheelHeld=false;ptr.clear();gesturePointers.clear();active=null;layoutDrag=null;TC.steer=0;TC.gas=false;TC.brake=false;TC.nos=false;TC.drift=false;TC.nosUntil=0;nosUntil=0;document.querySelectorAll('[data-hold]').forEach(x=>x.classList.remove('on'))},
 refreshLayout(){syncMode();applyScale(true);applyPositions(true)},
 setLayoutEdit,
 savePositions(){const S=window.SET;if(S&&S.persist)S.persist()}
};
if('ontouchstart' in window||navigator.maxTouchPoints>0)root.classList.add('touch');
if(document.fullscreenEnabled||document.webkitFullscreenEnabled)root.classList.add('fs-ok');
function applyScale(force){
 const S=window.SET;if(!S)return;const val=clamp(Number.isFinite(S.buttonSize)?S.buttonSize:1,.7,1.35);
 if(force||val!==lastScale){root.style.setProperty('--btn-scale',String(val));lastScale=val}
}
function applyPositions(force){
 const S=window.SET;if(!S)return;const positions=S.positions||{};
 if(!force&&positions===lastPositions)return;
 POSITION_IDS.forEach(id=>{
  const el=document.getElementById(id);if(!el)return;const p=positions[id];
  if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
   const cs=getComputedStyle(el),w=el.offsetWidth||parseFloat(cs.width)||56,h=el.offsetHeight||parseFloat(cs.height)||56;
   const left=clamp(p.x*innerWidth-w/2,4,Math.max(4,innerWidth-w-4));
   const top=clamp(p.y*innerHeight-h/2,4,Math.max(4,innerHeight-h-4));
   el.style.left=left+'px';el.style.top=top+'px';el.style.right='auto';el.style.bottom='auto';
  }else{el.style.left='';el.style.top='';el.style.right='';el.style.bottom=''}
 });
 lastPositions=positions;
}
function syncMode(){
 const S=window.SET,prefs=S&&S.buttons||{},m=mode(),isClassic=m===1,isGesture=m===2;
 root.classList.toggle('classic-controls',isClassic);
 root.classList.toggle('gesture-controls',isGesture);
 root.classList.toggle('wheel-controls',m===3);
 ['left','right','gas','brake','nos','fire'].forEach(k=>root.classList.toggle('hide-'+k,isClassic&&prefs[k]===false));
 TC.autoDrive=!isClassic||prefs.gas===false;
 applyScale(false);applyPositions(false);
 if(lastMode!==m){lastMode=m;TC.reset();applyPositions(true)}
}
function fullscreen(){const d=document,el=root;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.catch)p.catch(()=>{})}}
function tap(k,fromBtn){
 if(k==='fs'){fullscreen();return}
 if(k==='fire'){
   if(fromBtn){if(root.classList.contains('cop')&&TC.onTap)TC.onTap('fire');return}
   const now=performance.now();
   if(lastTapTarget==='fire'&&now-lastTapAt<420){lastTapAt=0;lastTapTarget='';if(root.classList.contains('cop')&&TC.onTap)TC.onTap('fire')}
   else{lastTapAt=now;lastTapTarget='fire'}
   return;
 }
 if(TC.onTap)TC.onTap(k)
}
function apply(){const vals=[...ptr.values()];if(!wheelMode())TC.steer=(vals.includes('right')?1:0)-(vals.includes('left')?1:0);TC.gas=vals.includes('gas');TC.brake=vals.includes('brake');TC.nos=vals.includes('nos')||performance.now()<nosUntil;TC.drift=false;
 document.querySelectorAll('[data-hold]').forEach(el=>el.classList.toggle('on',vals.includes(el.dataset.hold)))}
function updateGestureState(){
 let steer=0,brake=false,drift=false;
 const sensitivity=Math.max(48,Math.min(92,innerWidth*.14));
 gesturePointers.forEach(p=>{
  if(p.zone==='steer')steer+=p.dx/sensitivity;
  else if(p.zone==='brake'&&!p.nos)brake=true;
  else if(p.zone==='drift'){if(Math.abs(p.dx)>8)drift=true;steer+=p.dx/sensitivity}
 });
 TC.steer=clamp(steer,-1,1);TC.brake=brake;TC.drift=drift;
 TC.nos=performance.now()<nosUntil;TC.nosUntil=nosUntil;
}
function startGesture(e){
 const nx=clamp(e.clientX/Math.max(1,innerWidth),0,1);
 // Sol alan: direksiyon. Orta-sağ: basılı tutarak fren. En sağ: basılı tutup yatay sürükleyerek drift.
 const zone=nx<.55?'steer':nx<.82?'brake':'drift';
 const p={zone,startX:e.clientX,startY:e.clientY,dx:0,startAt:performance.now(),nos:false};
 gesturePointers.set(e.pointerId,p);
 try{e.target.setPointerCapture(e.pointerId)}catch(_){}
 updateGestureState();e.preventDefault();
}
function moveGesture(e){
 const p=gesturePointers.get(e.pointerId);if(!p)return false;
 p.dx=e.clientX-p.startX;
 if(!p.nos&&p.startY-e.clientY>54&&performance.now()-p.startAt<900){
  p.nos=true;nosUntil=Math.max(nosUntil,performance.now()+5000);
  if(p.zone==='brake')p.zone='nos';
 }
 updateGestureState();e.preventDefault();return true;
}
function holdAt(x,y){const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('[data-hold]'):null}
function makeLayoutBar(){
 if(layoutBar)return;
 layoutBar=document.createElement('div');layoutBar.id='layout-tools';
 layoutBar.innerHTML='<div class="layout-title"><b>TUŞ YERLEŞİMİ</b><span>Taşımak için tuşları sürükle</span></div><div class="layout-actions"><button type="button" data-layout-action="reset">SIFIRLA</button><button type="button" data-layout-action="cancel">İPTAL</button><button type="button" class="save" data-layout-action="save">KAYDET</button></div>';
 layoutBar.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('[data-layout-action]');if(!b)return;e.preventDefault();e.stopPropagation();
  const S=window.SET,action=b.dataset.layoutAction;
  if(action==='reset'){
   if(S){S.positions={};if(S.persist)S.persist();lastPositions=null;applyPositions(true)}
  }else if(action==='cancel'){
   if(S){S.positions=clonePositions(layoutBackup);if(S.persist)S.persist();lastPositions=null;applyPositions(true)}
   setLayoutEdit(false,true);
  }else if(action==='save'){
   if(S&&S.persist)S.persist();setLayoutEdit(false,false);
  }
 },{passive:false});
 document.body.appendChild(layoutBar);
}
function setLayoutEdit(on,cancelled){
 const S=window.SET;if(on){
  if(!S||TC.layoutEdit)return;
  TC.reset();layoutBackup=clonePositions(S.positions);TC.layoutEdit=true;
  applyScale(true);applyPositions(true);root.classList.add('layout-edit');makeLayoutBar();
 }else{
  if(!TC.layoutEdit)return;
  if(cancelled&&S){S.positions=clonePositions(layoutBackup);if(S.persist)S.persist()}
  TC.layoutEdit=false;root.classList.remove('layout-edit');
  if(layoutBar){layoutBar.remove();layoutBar=null}layoutDrag=null;layoutBackup=null;TC.reset();lastPositions=null;applyPositions(true);
 }
}
function beginDrag(e,el){
 const r=el.getBoundingClientRect();layoutDrag={id:el.id,pointerId:e.pointerId,dx:(e.clientX-r.left)*(el.offsetWidth/(r.width||el.offsetWidth||1)),dy:(e.clientY-r.top)*(el.offsetHeight/(r.height||el.offsetHeight||1)),left:parseFloat(el.style.left)||r.left,top:parseFloat(el.style.top)||r.top,current:{x:clamp((r.left+r.width/2)/innerWidth,0,1),y:clamp((r.top+r.height/2)/innerHeight,0,1)}};
 try{el.setPointerCapture(e.pointerId)}catch(_){};e.preventDefault();
}
function moveDrag(e){
 if(!layoutDrag||layoutDrag.pointerId!==e.pointerId)return false;
 const el=document.getElementById(layoutDrag.id);if(!el)return true;
 const w=el.offsetWidth||layoutDragWidth(el),h=el.offsetHeight||layoutDragHeight(el);
 const left=clamp(e.clientX-layoutDrag.dx,4,Math.max(4,innerWidth-w-4));
 const top=clamp(e.clientY-layoutDrag.dy,4,Math.max(4,innerHeight-h-4));
 el.style.left=left+'px';el.style.top=top+'px';el.style.right='auto';el.style.bottom='auto';
 layoutDrag.current={x:clamp((left+w/2)/innerWidth,0,1),y:clamp((top+h/2)/innerHeight,0,1)};
 e.preventDefault();return true;
}
function layoutDragWidth(el){return parseFloat(getComputedStyle(el).width)||56}
function layoutDragHeight(el){return parseFloat(getComputedStyle(el).height)||56}
function finishDrag(e){
 if(!layoutDrag||layoutDrag.pointerId!==e.pointerId)return false;
 const d=layoutDrag;layoutDrag=null;const el=document.getElementById(d.id),S=window.SET;
 if(el&&S){
  const w=el.offsetWidth||layoutDragWidth(el),h=el.offsetHeight||layoutDragHeight(el),left=parseFloat(el.style.left)||0,top=parseFloat(el.style.top)||0;
  const p=d.current||{x:clamp((left+w/2)/innerWidth,0,1),y:clamp((top+h/2)/innerHeight,0,1)};
  S.positions=S.positions||{};S.positions[d.id]=p;if(S.persist)S.persist();lastPositions=S.positions;
 }
 e.preventDefault();return true;
}
addEventListener('pointerdown',e=>{
 const tg=e.target&&e.target.closest?e.target:null;
 if(tg&&tg.closest('#setp,#tune'))return;
 // Düzenleme modunda oyun hareketi devre dışıdır; görünür bütün kontrol tuşları taşınabilir.
 if(TC.layoutEdit){const b=tg&&tg.closest('#ui .btn');if(b&&POSITION_IDS.includes(b.id)){beginDrag(e,b);return}return}
 const target=tg&&tg.closest('[data-tap]');
 if(target){e.preventDefault();tap(target.dataset.tap,true);return}
 syncMode();
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if(root.classList.contains('title')||root.classList.contains('over')||root.classList.contains('paused'))return;
 if(wheelMode()){
  const h=tg&&tg.closest('[data-hold]');if(h){ptr.set(e.pointerId,h.dataset.hold);apply();e.preventDefault();return}
  const w=TC.wheel;if(w&&!wheelPtr&&Math.hypot(e.clientX-w.x,e.clientY-w.y)<w.r*1.45){wheelPtr={id:e.pointerId,a0:Math.atan2(e.clientY-w.y,e.clientX-w.x),base:TC.wheelAng};TC.wheelHeld=true;try{e.target.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}
  return}
 if(gestureMode()){startGesture(e);return}
 if(classic()){
  const h=tg&&tg.closest('[data-hold]');if(h){ptr.set(e.pointerId,h.dataset.hold);apply();e.preventDefault()}return;
 }
 const touchLike=e.pointerType==='touch'||e.pointerType==='pen';
 if(!touchLike&&(e.button>0||!tg||!tg.closest('[data-hold]')))return;
 if(!active){active={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,start:performance.now(),moved:0,up:false};try{e.target.setPointerCapture(e.pointerId)}catch(_){} }
},{passive:false});
addEventListener('pointermove',e=>{
 if(layoutDrag){moveDrag(e);return}
 if(TC.layoutEdit)return;
 if(wheelMode()){
  if(wheelPtr&&wheelPtr.id===e.pointerId&&TC.wheel){let d=Math.atan2(e.clientY-TC.wheel.y,e.clientX-TC.wheel.x)-wheelPtr.a0;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;TC.wheelAng=clamp(wheelPtr.base+d,-1.7,1.7);TC.steer=clamp(TC.wheelAng/1.15,-1,1);e.preventDefault()}
  else if(ptr.has(e.pointerId)){const h=holdAt(e.clientX,e.clientY);ptr.set(e.pointerId,h?h.dataset.hold:'');apply();e.preventDefault()}
  return}
 if(gestureMode()){moveGesture(e);return}
 if(classic()){if(!ptr.has(e.pointerId))return;const h=holdAt(e.clientX,e.clientY);ptr.set(e.pointerId,h?h.dataset.hold:'');apply();e.preventDefault();return}
 if(!active||active.id!==e.pointerId)return;
 const dx=e.clientX-active.x,dy=e.clientY-active.y,elapsed=Math.max(1,performance.now()-active.start);
 active.lastX=e.clientX;active.lastY=e.clientY;active.moved=Math.max(active.moved,Math.hypot(dx,dy));
 if(dy < -58 && elapsed<520 && !active.up){nosUntil=performance.now()+5000;TC.nosUntil=nosUntil;active.up=true;TC.steer=0}
 else if(!active.up)TC.steer=Math.max(-1,Math.min(1,dx/72));
 e.preventDefault();
},{passive:false});
function end(e){
 if(finishDrag(e))return;
 if(TC.layoutEdit)return;
 if(wheelMode()){if(wheelPtr&&wheelPtr.id===e.pointerId){wheelPtr=null;TC.wheelHeld=false}if(ptr.delete(e.pointerId))apply();return}
 if(gestureMode()){if(gesturePointers.delete(e.pointerId))updateGestureState();return}
 if(classic()){if(ptr.delete(e.pointerId))apply();return}
 if(!active||active.id!==e.pointerId)return;
 const a=active;active=null;TC.steer=0;TC.brake=false;TC.drift=false;
 if(a.up){TC.nos=performance.now()<nosUntil;return}
 if(a.moved<12&&performance.now()-a.start<360&&root.classList.contains('cop'))tap('fire');
}
addEventListener('pointerup',end);addEventListener('pointercancel',e=>{
 if(finishDrag(e))return;
 if(gesturePointers.delete(e.pointerId))updateGestureState();
 if(active&&active.id===e.pointerId){active=null;TC.steer=0;TC.brake=false;TC.drift=false}
 if(ptr.delete(e.pointerId))apply();
});
function frame(){
 syncMode();
 if(wheelMode()){if(!wheelPtr){TC.wheelAng*=.8;if(Math.abs(TC.wheelAng)<.01)TC.wheelAng=0;TC.steer=clamp(TC.wheelAng/1.15,-1,1)}TC.nos=performance.now()<nosUntil||TC.nos;return}
 if(gestureMode()){TC.nos=performance.now()<nosUntil;TC.nosUntil=nosUntil;return}
 if(!classic()&&active&&!TC.layoutEdit){TC.brake=(performance.now()-active.start>360&&active.moved<18);TC.nos=performance.now()<nosUntil;TC.nosUntil=nosUntil}
}
setInterval(frame,40);
addEventListener('resize',()=>{applyPositions(true)});
addEventListener('blur',()=>TC.reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)TC.reset()});
['touchstart','touchmove','touchend'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.closest&&(e.target.closest('#setp')||e.target.closest('#layout-tools')))return;if(e.cancelable)e.preventDefault()},{passive:false}));
['gesturestart','gesturechange','contextmenu','dblclick','selectstart'].forEach(ev=>document.addEventListener(ev,e=>{if(!(e.target&&e.target.closest&&e.target.closest('#layout-tools')))e.preventDefault()}));
})();
