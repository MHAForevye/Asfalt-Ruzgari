// Dokunmatik sürüş: hareket/kaydırma veya klasik ekran tuşları.
(()=>{
const root=document.documentElement,ptr=new Map();
let active=null,lastTapAt=0,lastTapTarget='',nosUntil=0;
const TC=window.TC={steer:0,gas:false,brake:false,nos:false,nosUntil:0,autoDrive:true,onTap:null,
 reset(){ptr.clear();active=null;TC.steer=0;TC.gas=false;TC.brake=false;TC.nos=false;TC.nosUntil=0;nosUntil=0;document.querySelectorAll('[data-hold]').forEach(x=>x.classList.remove('on'))}};
if('ontouchstart' in window||navigator.maxTouchPoints>0)root.classList.add('touch');
if(document.fullscreenEnabled||document.webkitFullscreenEnabled)root.classList.add('fs-ok');
const classic=()=>!!(window.SET&&SET.controlMode===1);
function syncMode(){
 const isClassic=classic(),prefs=window.SET&&SET.buttons||{};
 root.classList.toggle('classic-controls',isClassic);
 ['left','right','gas','brake','nos','fire'].forEach(k=>root.classList.toggle('hide-'+k,isClassic&&prefs[k]===false));
 TC.autoDrive=!isClassic||prefs.gas===false;
}
function fullscreen(){const d=document,el=root;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.catch)p.catch(()=>{})}}
function tap(k){
 if(k==='fs'){fullscreen();return}
 if(k==='fire'){
   const now=performance.now();
   if(lastTapTarget==='fire'&&now-lastTapAt<420){lastTapAt=0;lastTapTarget='';if(root.classList.contains('cop')&&TC.onTap)TC.onTap('fire')}
   else{lastTapAt=now;lastTapTarget='fire'}
   return;
 }
 if(TC.onTap)TC.onTap(k)
}
function apply(){const vals=[...ptr.values()];TC.steer=(vals.includes('right')?1:0)-(vals.includes('left')?1:0);TC.gas=vals.includes('gas');TC.brake=vals.includes('brake');TC.nos=vals.includes('nos')||performance.now()<nosUntil;
 document.querySelectorAll('[data-hold]').forEach(el=>el.classList.toggle('on',vals.includes(el.dataset.hold)))}
function holdAt(x,y){const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('[data-hold]'):null}
addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 syncMode();
 const target=e.target.closest&&e.target.closest('[data-tap]');
 if(target){e.preventDefault();tap(target.dataset.tap);return}
 if(classic()){
   const h=e.target.closest&&e.target.closest('[data-hold]');
   if(h){ptr.set(e.pointerId,h.dataset.hold);apply();e.preventDefault()}
   return;
 }
 if(root.classList.contains('title')||root.classList.contains('over')||root.classList.contains('paused'))return;
 if(!active){active={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,start:performance.now(),moved:0,up:false};try{e.target.setPointerCapture(e.pointerId)}catch(_){}}
},{passive:false});
addEventListener('pointermove',e=>{
 if(classic()){if(!ptr.has(e.pointerId))return;const h=holdAt(e.clientX,e.clientY);ptr.set(e.pointerId,h?h.dataset.hold:'');apply();e.preventDefault();return}
 if(!active||active.id!==e.pointerId)return;
 const dx=e.clientX-active.x,dy=e.clientY-active.y,elapsed=Math.max(1,performance.now()-active.start);
 active.lastX=e.clientX;active.lastY=e.clientY;active.moved=Math.max(active.moved,Math.hypot(dx,dy));
 if(dy < -58 && elapsed<520 && !active.up){nosUntil=performance.now()+5000;TC.nosUntil=nosUntil;active.up=true;TC.steer=0}
 else if(!active.up)TC.steer=Math.max(-1,Math.min(1,dx/72));
 e.preventDefault();
},{passive:false});
function end(e){
 if(classic()){if(ptr.delete(e.pointerId))apply();return}
 if(!active||active.id!==e.pointerId)return;
 const a=active;active=null;TC.steer=0;TC.brake=false;
 if(a.up){TC.nos=performance.now()<nosUntil;return}
 if(a.moved<12&&performance.now()-a.start<360&&root.classList.contains('cop'))tap('fire');
}
addEventListener('pointerup',end);addEventListener('pointercancel',e=>{if(active&&active.id===e.pointerId){active=null;TC.steer=0;TC.brake=false}if(ptr.delete(e.pointerId))apply()});
function frame(){syncMode();if(!classic()&&active){TC.brake=(performance.now()-active.start>360&&active.moved<18);TC.nos=performance.now()<nosUntil;TC.nosUntil=nosUntil}}
setInterval(frame,40);
addEventListener('blur',()=>TC.reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)TC.reset()});
['touchstart','touchmove','touchend'].forEach(ev=>document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
['gesturestart','gesturechange','contextmenu','dblclick','selectstart'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
})();