// Ayarlar paneli: sürüş ve klasik kontrol tuşları (tarayıcı belleğinde saklanır)
(()=>{
const KEY='ar_set',LV=[.8,1,1.3,1.6,2];
let isOpen=false;
const buttonRows=[['left','SOL'],['right','SAĞ'],['gas','GAZ PEDALI'],['brake','FREN'],['nos','NİTRO'],['fire','FÜZE / ATEŞ']];
const S=window.SET={steer:2,gas:0,assist:1,controlMode:0,
 buttons:{left:true,right:true,gas:true,brake:true,nos:true,fire:true},
 mul(){return LV[S.steer]||1},isOpen(){return isOpen},open,close};
try{
 const j=JSON.parse(localStorage.getItem(KEY)||'{}');
 if(Number.isInteger(j.steer)&&j.steer>=0&&j.steer<LV.length)S.steer=j.steer;
 if([0,1,2].includes(j.gas))S.gas=j.gas;
 if([0,1].includes(j.assist))S.assist=j.assist;
 if([0,1].includes(j.controlMode))S.controlMode=j.controlMode;
 if(j.buttons&&typeof j.buttons==='object')buttonRows.forEach(([k])=>{if(typeof j.buttons[k]==='boolean')S.buttons[k]=j.buttons[k]});
}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({steer:S.steer,gas:S.gas,assist:S.assist,controlMode:S.controlMode,buttons:S.buttons}))}catch(e){}};
const rows=[
 ['steer','DİREKSİYON AÇISI',['%80','%100','%130','%160','%200'],()=>'Büyüdükçe sağa/sola dönüş daha açılı ve hızlı olur. Normal: %100.'],
 ['gas','GAZ MODU',['Basılı tut','Otomatik','Kilitli'],()=>['GAZ tuşuna basılı tutarsın.','Gaz hep açık; sadece direksiyon ve FREN kullanırsın.','GAZ’a bir kez dokun: kilitlenir. Tekrar dokun veya fren yap: çözülür.'][S.gas]],
 ['assist','OTOMATİK MESAFE FRENİ',['Kapalı','Açık'],()=>S.assist?'Önündeki araca yaklaşınca hızını kendiliğinden düşürür.':'Tamamen elle sürersin.'],
 ['controlMode','KONTROL MODU',['Hareket / Kaydırma','Klasik Tuşlar'],()=>S.controlMode===0?'Yatay hareket direksiyon. Yukarı hızlı kaydır: 5 sn nitro. Basılı tut: fren.':'Aşağıdaki klasik tuşları ayrı ayrı açıp kapatabilirsin.'],
 ['buttonPrefs','KLASİK TUŞLAR',[],()=>'Klasik modda görünmesini istediğin tuşları seç. Gazı kapatırsan araç otomatik ilerler.']
];
const el=document.createElement('div');el.id='setp';
el.innerHTML='<div class="card"><h2>AYARLAR</h2>'+
 rows.map(r=>'<div class="row"><b>'+r[1]+'</b>'+(r[2].length?'<div class="seg" data-g="'+r[0]+'">'+r[2].map((t,i)=>'<i data-v="'+i+'">'+t+'</i>').join('')+'</div>':'')+'<small data-h="'+r[0]+'"></small></div>').join('')+
 '<div class="button-prefs">'+buttonRows.map(r=>'<div class="toggle-row"><span>'+r[1]+'</span><i class="toggle" data-button="'+r[0]+'"><em></em></i></div>').join('')+'</div><div class="close">TAMAM</div></div>';
function render(){
 rows.forEach(r=>{const g=el.querySelector('[data-g="'+r[0]+'"]');if(g)[...g.children].forEach(c=>c.classList.toggle('on',+c.dataset.v===S[r[0]]));el.querySelector('[data-h="'+r[0]+'"]').textContent=r[3]()});
 buttonRows.forEach(([k])=>el.querySelector('[data-button="'+k+'"]').classList.toggle('on',S.buttons[k]));
 el.querySelector('.button-prefs').classList.toggle('disabled',S.controlMode!==1);
}
function open(){isOpen=true;render();el.classList.add('open')}
function close(){isOpen=false;el.classList.remove('open')}
el.addEventListener('pointerdown',e=>{
 e.preventDefault();const t=e.target;if(!t.closest)return;
 const bt=t.closest('[data-button]');if(bt){const k=bt.dataset.button;S.buttons[k]=!S.buttons[k];save();render();return}
 const v=t.closest('[data-v]');if(v){S[v.parentNode.dataset.g]=+v.dataset.v;save();render();return}
 if(t===el||t.closest('.close'))close();
},{passive:false});
addEventListener('keydown',e=>{if(!isOpen)return;if(e.code==='Escape'||e.code==='KeyO')close();e.stopImmediatePropagation();e.preventDefault()},true);
document.body.appendChild(el);
})();
