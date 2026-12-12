// v3.19 Modifiye atölyesi: araç başına boya, jant, ışık, neon, cam, spoiler ve parçalar
(()=>{'use strict';
let all={};try{all=JSON.parse(localStorage.getItem('ar_tune'))||{}}catch(e){}
let cur=null,seen=0,open=false;
const C=['#c8102e','#ff6a13','#ffd100','#1f9d55','#00b5c8','#1b5fd9','#6b2fbf','#ff4f9a','#f2f2f2','#15171b'];
const ROWS=[['paint','Boya',C],['c2','Şerit / tavan rengi',C],['stripe','Yarış şeridi',[['Yok',0],['Var',1]]],
['sp','Jant kol sayısı',[['4',2],['5',2.5],['6',3],['10',5],['12',6],['18',9]]],['rimC','Jant rengi',C],
['light','Far rengi',['#ffffff','#7fb8ff','#ffd100','#4dff9a','#c46bff','#ff6a6a']],['glow','Neon alt ışık',['#ff2d55','#00e5ff','#39ff14','#b026ff','#ff9500','#ffffff']],
['glass','Cam filmi',['#000000','#123a5c','#5c430c','#4a1010','#10462a']],['wing','Spoiler',[['Yok',''],['Küçük','d'],['Büyük','w']]],
['kit','Ek parçalar',[['Tavan rafı','r'],['Hava girişi','s'],['Egzoz','e'],['Çamurluk','f']]]];
const el=(t,css,txt)=>{const e=document.createElement(t);e.style.cssText=css||'';if(txt)e.textContent=txt;return e};
const chip=(txt,on,fn,bg)=>{const b=el('button',`min-width:38px;height:38px;margin:3px;padding:0 9px;border-radius:9px;border:3px solid ${on?'#ffd84a':'#ffffff26'};background:${bg||'#1d2530'};color:#fff;font:700 12px system-ui`,txt);b.onclick=fn;return b};
const root=el('div');root.id='tune';
const btn=el('button','position:fixed;right:8px;top:34%;z-index:40;display:none;padding:11px 14px;border:0;border-radius:22px;background:#ffd84a;color:#111;font:800 13px system-ui','MODİFİYE');
const pan=el('div','position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;background:#0b0f15;color:#fff;font:13px system-ui;padding:max(8px,env(safe-area-inset-top)) 10px max(8px,env(safe-area-inset-bottom))');
const cv=el('canvas','position:static;display:block;flex:none;width:min(70vw,34vh);height:min(70vw,34vh)');cv.width=cv.height=256;
const list=el('div','flex:1;min-height:0;overflow:auto;touch-action:pan-y;width:100%;max-width:520px');
list.addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});
function save(){try{localStorage.setItem('ar_tune',JSON.stringify(all))}catch(e){}render()}
function set(k,v){const t=all[cur.name]||(all[cur.name]={});if(v===undefined)delete t[k];else t[k]=v;save()}
function render(){const t=all[cur.name]||{},top=list.scrollTop;list.textContent='';
 for(const[k,title,opts]of ROWS){const row=el('div','display:flex;flex-wrap:wrap'),multi=k==='kit';
  list.append(el('div','margin:8px 3px 2px;opacity:.7',title),row);if(!multi)row.append(chip('Orijinal',t[k]===undefined,()=>set(k)));
  for(const o of opts){const col=typeof o==='string',v=col?o:o[1],on=multi?(t[k]||'').includes(v):t[k]===v;
   row.append(chip(col?'':o[0],on,()=>set(k,multi?(on?t[k].replace(v,''):(t[k]||'')+v):v),col?o:''))}}
 list.scrollTop=top}
function loop(){if(!open)return;const c=Car3D.thumb(cur,performance.now()/1400),x=cv.getContext('2d');x.clearRect(0,0,256,256);if(c)x.drawImage(c,0,0);requestAnimationFrame(loop)}
function show(v){open=v;pan.style.display=v?'flex':'none';if(v){btn.style.display='none';render();loop()}}
btn.onclick=()=>show(true);
const foot=el('div','flex:none;display:flex');foot.append(chip('SIFIRLA',false,()=>{delete all[cur.name];save()}),chip('TAMAM',true,()=>show(false)));
pan.append(cv,list,foot);root.append(btn,pan);document.body.append(root);
setInterval(()=>{btn.style.display=!open&&cur&&!cur.cop&&performance.now()-seen<300?'block':'none'},150);
window.Tuning={get:n=>all[n],tick(m){if(open||!window.Car3D||!Car3D.ready())return;cur=m;seen=performance.now()}};
})();
