// Ayarlar paneli: üç kontrol modu, ekran tuşu boyutu ve yerleşimi cihazda saklanır.
(()=>{
const KEY='ar_set',LV=[.8,1,1.3,1.6,2];
const POSITION_IDS=['left','right','gas','brake','nos','fire','fr','ps','st','mu','fs'];
let isOpen=false;
const buttonRows=[['left','SOL'],['right','SAĞ'],['gas','GAZ PEDALI'],['brake','FREN'],['nos','NİTRO'],['fire','FÜZE / ATEŞ']];
// v3.10: hıza bağlı ekran efektleri tek tek kapatılabilir (hareket hastalığı / mide bulantısı için)
const fxRows=[['lines','HIZ ÇİZGİLERİ'],['vig','KENAR KARARTMA'],['zoom','HIZLA UZAKLAŞMA'],['shake','EKRAN SARSINTISI'],['flash','FLAŞ VE RENK FİLTRESİ']];
const FX_PRESETS=[{lines:1,vig:1,zoom:1,shake:1,flash:1},{lines:0,vig:0,zoom:0,shake:1,flash:1},{lines:0,vig:0,zoom:0,shake:0,flash:0}];
const S=window.SET={cam:0,steer:2,gas:0,assist:1,curve:2,fxPreset:0,fx:{lines:true,vig:true,zoom:true,shake:true,flash:true},controlMode:2,buttonSize:1,positions:{},
 buttons:{left:true,right:true,gas:true,brake:true,nos:true,fire:true},
 mul(){return LV[S.steer]||1},isOpen(){return isOpen},open,close,persist:save};
try{
 const j=JSON.parse(localStorage.getItem(KEY)||'{}');
 if(Number.isInteger(j.steer)&&j.steer>=0&&j.steer<LV.length)S.steer=j.steer;
 if([0,1,2].includes(j.gas))S.gas=j.gas;
 if([0,1].includes(j.assist))S.assist=j.assist;
 if([0,1,2].includes(j.curve))S.curve=j.curve;
 if(j.fx&&typeof j.fx==='object')fxRows.forEach(([k])=>{if(typeof j.fx[k]==='boolean')S.fx[k]=j.fx[k]});
 if([0,1,2,3].includes(j.controlMode))S.controlMode=j.controlMode;
 if([0,1,2].includes(j.cam))S.cam=j.cam;
 // İlk v3.6 açılışında yeni dokunmatik modu varsayılan yap; kullanıcı daha sonra eski modu seçerse tercihini koru.
 try{if(localStorage.getItem('ar_controls_v36_defaulted')!=='1'){S.controlMode=2;localStorage.setItem('ar_controls_v36_defaulted','1');save()}}catch(e){S.controlMode=2}
 if(j.buttons&&typeof j.buttons==='object')buttonRows.forEach(([k])=>{if(typeof j.buttons[k]==='boolean')S.buttons[k]=j.buttons[k]});
 if(Number.isFinite(j.buttonSize))S.buttonSize=Math.max(.7,Math.min(1.35,j.buttonSize));
 if(j.positions&&typeof j.positions==='object')POSITION_IDS.forEach(id=>{
  const p=j.positions[id];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)S.positions[id]={x:p.x,y:p.y};
 });
}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({cam:S.cam,steer:S.steer,gas:S.gas,assist:S.assist,curve:S.curve,fx:S.fx,controlMode:S.controlMode,buttons:S.buttons,buttonSize:S.buttonSize,positions:S.positions}))}catch(e){}}
const fxMatch=()=>{for(let i=0;i<FX_PRESETS.length;i++)if(fxRows.every(([k])=>!!S.fx[k]===!!FX_PRESETS[i][k]))return i;return -1};
function fxPreset(i){const p=FX_PRESETS[i];if(p)fxRows.forEach(([k])=>{S.fx[k]=!!p[k]})}
function modeDescription(){
 if(S.controlMode===2)return 'Yeni dokunmatik: solda sürükle = direksiyon, orta-sağda basılı tut = fren, yukarı kaydır = nitro, en sağda basılı tutup sağa/sola sürükle = drift.';
 if(S.controlMode===3)return 'Ekran direksiyonu: direksiyonu parmağınla (ya da fareyle) çevir. Sağ tarafta FREN ve NİTRO tuşları vardır. Kokpitte araçtaki direksiyon doğrudan döner.';
 if(S.controlMode===0)return 'Eski kaydırma düzeni: ekranda yatay sürükle = direksiyon, yukarı hızlı kaydır = nitro, dokunup bekle = fren.';
 return 'Klasik ekrandaki tuşlar: sol/sağ direksiyon, gaz, fren ve nitro. Aşağıdan görünmesini istediğin tuşları seçebilirsin.';
}
const rows=[
 ['cam','KAMERA (V tuşu / kamera düğmesi)',['Üstten','Arkadan 3B','Kokpit'],()=>['Klasik kuşbakışı görünüm.','Arkadan eğik 3B görünüm: araçlar arkadan, perspektifle çizilir.','Araç içinden bakış: direksiyon, gösterge paneli ve dikiz aynası.'][S.cam]],
 ['steer','DİREKSİYON AÇISI',['%80','%100','%130','%160','%200'],()=>'Büyüdükçe sağa/sola dönüş daha açılı ve hızlı olur. Normal: %100.'],
 ['gas','GAZ MODU',['Basılı tut','Otomatik','Kilitli'],()=>['GAZ tuşuna basılı tutarsın.','Gaz hep açık; sadece direksiyon ve FREN kullanırsın.','GAZ’a bir kez dokun: kilitlenir. Tekrar dokun veya fren yap: çözülür.'][S.gas]],
 ['assist','OTOMATİK MESAFE FRENİ',['Kapalı','Açık'],()=>S.assist?'Önündeki araca yaklaşınca hızını kendiliğinden düşürür.':'Tamamen elle sürersin.'],
 ['curve','VİRAJ SIKLIĞI',['Az','Normal','Çok'],()=>['Yol neredeyse hiç dönmez (eski düzen).','Orta sıklıkta sağa ve sola virajlar.','Sık sık sağa ve sola virajlar.'][S.curve]],
 ['fxPreset','HIZ EFEKTLERİ',['Tam','Sakin','Kapalı'],()=>[ 'Tüm efektler açık.','Hız çizgileri, kenar karartma ve hızla uzaklaşma kapalı. Mide bulantısı için önerilir.','Tüm ekran efektleri kapalı: en sakin görüntü.'][S.fxPreset]||'Özel seçim: aşağıdan tek tek aç veya kapat.'],
 ['controlMode','KONTROL MODU',['Kaydırma','Tuşlar','Dokunmatik','Direksiyon'],modeDescription],
 ['buttonPrefs','KLASİK TUŞLAR',[],()=>'Klasik modda görünmesini istediğin tuşları seç. Gazı kapatırsan araç otomatik ilerler.']
];
const el=document.createElement('div');el.id='setp';
el.innerHTML='<div class="card"><h2>AYARLAR</h2>'+
 '<div class="fid-slot" data-fid-slot><b>FOREVYE ID · FN → ALTIN</b><small>FN bakiyeni oyun altınına çevirmek için hesap bağlantısı yükleniyor…</small></div>'+
 rows.map(r=>'<div class="row"><b>'+r[1]+'</b>'+(r[2].length?'<div class="seg" data-g="'+r[0]+'">'+r[2].map((t,i)=>'<i data-v="'+i+'">'+t+'</i>').join('')+'</div>':'')+'<small data-h="'+r[0]+'"></small>'+(r[0]==='fxPreset'?'<div class="fx-prefs">'+fxRows.map(f=>'<div class="toggle-row" data-fx="'+f[0]+'"><span>'+f[1]+'</span><i class="toggle"><em></em></i></div>').join('')+'</div>':'')+'</div>').join('')+
 '<div class="gesture-guide" data-gesture-guide><div class="gesture-head"><b>YENİ DOKUNMATİK KONTROLLER</b><span>Varsayılan sürüş düzeni</span></div><div class="gesture-screen"><div class="zone steer-zone"><i>↔</i><b>DİREKSİYON</b><small>Dokun ve sürükle</small></div><div class="zone brake-zone"><i>Ⅱ</i><b>FREN</b><small>Orta-sağda basılı tut</small></div><div class="zone drift-zone"><i>↝</i><b>DRİFT</b><small>Sağ kenarda tut ve çevir</small></div><div class="nitro-hint">↑ YUKARI KAYDIR · NİTRO</div></div><small class="guide-note">Gaz otomatik verilir. Nitro dokunuşundan sonra 5 saniye etkinleşir. Eski kontrol düzenleri yukarıdaki seçimden her zaman açılabilir.</small></div>'+
 '<div class="button-prefs">'+buttonRows.map(r=>'<div class="toggle-row"><span>'+r[1]+'</span><i class="toggle" data-button="'+r[0]+'"><em></em></i></div>').join('')+'</div>'+
 '<div class="row size-control"><b>EKRAN TUŞLARININ BOYUTU</b><div class="size-line"><input type="range" min="70" max="135" step="5" value="100" data-size><strong data-size-value>100%</strong></div><small>Küçült veya büyüt. Değişiklik hemen uygulanır ve bu cihazda saklanır.</small></div>'+
 '<div class="layout-control"><div><b>TUŞLARIN KONUMU</b><small>Yerleştirme modunda klasik tuşları parmağınla sürükleyerek istediğin yere taşı.</small></div><button type="button" data-layout>YERLEŞİMİ DÜZENLE</button><button type="button" class="reset-layout" data-reset-layout>VARSAYILAN KONUM</button></div>'+
 '<div class="close">TAMAM</div></div>';
function render(){
 S.fxPreset=fxMatch();
 fxRows.forEach(([k])=>{const t=el.querySelector('[data-fx="'+k+'"] .toggle');if(t)t.classList.toggle('on',!!S.fx[k])});
 rows.forEach(r=>{const g=el.querySelector('[data-g="'+r[0]+'"]');if(g)[...g.children].forEach(c=>c.classList.toggle('on',+c.dataset.v===S[r[0]]));el.querySelector('[data-h="'+r[0]+'"]').textContent=r[3]()});
 buttonRows.forEach(([k])=>el.querySelector('[data-button="'+k+'"]').classList.toggle('on',S.buttons[k]));
 el.querySelector('.button-prefs').classList.toggle('disabled',S.controlMode!==1);
 el.querySelector('[data-gesture-guide]').classList.toggle('hidden',S.controlMode!==2);
 el.querySelector('[data-size]').value=String(Math.round(S.buttonSize*100));
 el.querySelector('[data-size-value]').textContent=Math.round(S.buttonSize*100)+'%';
}
function open(){isOpen=true;render();el.classList.add('open')}
function close(){isOpen=false;el.classList.remove('open')}
function refresh(){if(window.TC&&TC.refreshLayout)TC.refreshLayout()}
el.addEventListener('input',e=>{
 const r=e.target.closest&&e.target.closest('[data-size]');if(!r)return;
 S.buttonSize=Math.max(.7,Math.min(1.35,(+r.value||100)/100));save();
 el.querySelector('[data-size-value]').textContent=Math.round(S.buttonSize*100)+'%';refresh();
});
el.addEventListener('click',e=>{
 e.preventDefault();const t=e.target;if(!t.closest)return;
 const act=t.closest('[data-layout],[data-reset-layout]');
 if(act){
  if(act.hasAttribute('data-layout')){close();if(window.TC&&TC.setLayoutEdit)TC.setLayoutEdit(true)}
  else{S.positions={};save();refresh()}
  return;
 }
 const bt=t.closest('[data-button]');if(bt){const k=bt.dataset.button;S.buttons[k]=!S.buttons[k];save();render();refresh();return}
 const fb=t.closest('[data-fx]');if(fb){const k=fb.dataset.fx;S.fx[k]=!S.fx[k];save();render();return}
 const v=t.closest('[data-v]');if(v){const gk=v.parentNode.dataset.g;if(gk==='fxPreset')fxPreset(+v.dataset.v);else S[gk]=+v.dataset.v;save();render();refresh();return}
 if(t===el||t.closest('.close'))close();
},{passive:false});
addEventListener('keydown',e=>{if(!isOpen)return;if(e.code==='Escape'||e.code==='KeyO')close();e.stopImmediatePropagation();e.preventDefault()},true);
document.body.appendChild(el);
if(window.FID&&typeof FID.mount==='function')FID.mount(el);
else{const slot=el.querySelector('[data-fid-slot]');if(slot)slot.innerHTML='<b>FOREVYE ID · FN → ALTIN</b><small class="fid-err">Dönüştürme modülü yüklenemedi. Güncel oyun dosyalarını yeniden yükleyip sayfayı yenile.</small>'}
})();
