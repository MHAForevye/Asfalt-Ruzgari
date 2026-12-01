// Ayarlar paneli: direksiyon açısı, gaz modu, otomatik mesafe freni (tarayıcı belleğinde saklanır)
(()=>{
const KEY='ar_set',LV=[.8,1,1.3,1.6,2];
let isOpen=false;
const S=window.SET={steer:2,gas:0,assist:1,mul(){return LV[S.steer]||1},isOpen(){return isOpen},open,close};
try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');
  if(Number.isInteger(j.steer)&&j.steer>=0&&j.steer<LV.length)S.steer=j.steer;
  if(j.gas===0||j.gas===1||j.gas===2)S.gas=j.gas;
  if(j.assist===0||j.assist===1)S.assist=j.assist}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({steer:S.steer,gas:S.gas,assist:S.assist}))}catch(e){}};
const rows=[
 ['steer','DİREKSİYON AÇISI',['%80','%100','%130','%160','%200'],()=>'Büyüdükçe sağa/sola dönüş daha açılı ve hızlı olur. Normal: %100.'],
 ['gas','GAZ MODU',['Basılı tut','Otomatik','Kilitli'],()=>['GAZ tuşuna basılı tutarsın.','Gaz hep açık; sadece direksiyon ve FREN kullanırsın.','GAZ’a bir kez dokun: kilitlenir. Tekrar dokun veya fren yap: çözülür.'][S.gas]],
 ['assist','OTOMATİK MESAFE FRENİ',['Kapalı','Açık'],()=>S.assist?'Önündeki araca yaklaşınca hızını kendiliğinden düşürür ve çarpmadan takip eder.':'Tamamen elle sürersin.']];
const el=document.createElement('div');el.id='setp';
el.innerHTML='<div class="card"><h2>AYARLAR</h2>'+rows.map(r=>'<div class="row"><b>'+r[1]+'</b><div class="seg" data-g="'+r[0]+'">'+r[2].map((t,i)=>'<i data-v="'+i+'">'+t+'</i>').join('')+'</div><small data-h="'+r[0]+'"></small></div>').join('')+'<div class="close">TAMAM</div></div>';
function render(){rows.forEach(r=>{const g=el.querySelector('[data-g="'+r[0]+'"]');[...g.children].forEach(c=>c.classList.toggle('on',+c.dataset.v===S[r[0]]));el.querySelector('[data-h="'+r[0]+'"]').textContent=r[3]()})}
function open(){isOpen=true;render();el.classList.add('open')}
function close(){isOpen=false;el.classList.remove('open')}
el.addEventListener('pointerdown',e=>{e.preventDefault();const t=e.target;if(!t.closest)return;
  const v=t.closest('[data-v]');
  if(v){S[v.parentNode.dataset.g]=+v.dataset.v;save();render();return}
  if(t===el||t.closest('.close'))close()},{passive:false});
// Panel açıkken tuşlar oyuna gitmez; Esc / O paneli kapatır
addEventListener('keydown',e=>{if(!isOpen)return;if(e.code=='Escape'||e.code=='KeyO')close();e.stopImmediatePropagation();e.preventDefault()},true);
document.body.appendChild(el);
})();
