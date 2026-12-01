// Mobil: ekranda buton yok; parmakla yatay kaydırma direksiyonu kontrol eder.
(()=>{
const root=document.documentElement;
const TC=window.TC={steer:0,gas:false,brake:false,nos:false,autoDrive:('ontouchstart' in window||navigator.maxTouchPoints>0),onTap:null,reset(){TC.steer=0;TC.gas=false;TC.brake=false;TC.nos=false;active=null}};
let active=null;
if('ontouchstart' in window||navigator.maxTouchPoints>0)root.classList.add('touch');
if(document.fullscreenEnabled||document.webkitFullscreenEnabled)root.classList.add('fs-ok');
function fullscreen(){const d=document,el=root;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.catch)p.catch(()=>{})}}
addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  if(e.target.closest&&e.target.closest('[data-tap]')){const tap=e.target.closest('[data-tap]');if(tap.dataset.tap==='fs')fullscreen();if(TC.onTap)TC.onTap(tap.dataset.tap);e.preventDefault();return}
  if(e.target.closest&&e.target.closest('[data-hold]'))return;
  if(root.classList.contains('title')||root.classList.contains('over'))return;
  if(!active){active={id:e.pointerId,x:e.clientX,last:e.clientX,moved:0};try{e.target.setPointerCapture(e.pointerId)}catch(_){}}
},{passive:false});
addEventListener('pointermove',e=>{
  if(!active||active.id!==e.pointerId)return;
  const dx=e.clientX-active.x;active.last=e.clientX;active.moved=Math.max(active.moved,Math.abs(dx));
  // Parmağın başlangıç noktasından yatay uzaklığı yumuşakça direksiyon açısına çevrilir.
  TC.steer=Math.max(-1,Math.min(1,dx/72));e.preventDefault();
},{passive:false});
function end(e){if(!active||active.id!==e.pointerId)return;const was=active;active=null;TC.steer=0;
  if(was.moved<12&&!root.classList.contains('title')&&!root.classList.contains('over')&&TC.onTap){if(was.last>innerWidth*.82&&e.clientY<innerHeight*.18)TC.onTap('ps');else if(root.classList.contains('cop'))TC.onTap('fire');}
}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
addEventListener('blur',()=>TC.reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)TC.reset()});
['touchstart','touchmove','touchend'].forEach(ev=>document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
['gesturestart','gesturechange','contextmenu','dblclick','selectstart'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
})();
