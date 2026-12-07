// FOREVYE ID girişi + FN -> ALTIN dönüşümü (tek yönlü).
// Kimlik belirteçleri cihazda kalıcı saklanır. Geçici ağ hatası bağlantıyı silmez.
(()=>{
'use strict';
const C=(window.CFG&&CFG.fid)||{api:'https://mikroklimakontrolmerkezi.forevye.workers.dev',id:'https://mhaforevye.github.io/forevye-id',app:'asfalt-ruzgari'};
const BANKS=[String(C.api||'').replace(/\/+$/,'')].filter(Boolean); // Tarayıcıdan yalnızca Mikro-Klima ID/bridge Worker'ı çağrılır.
const K={tok:'ar_fid_tok',pk:'ar_fid_pk',pend:'ar_fid_pend',done:'ar_fid_done',amount:'ar_fid_amount'};
const ls={
 get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem(k);return true}catch(e){return false}}
};
const savedAmount=Number(ls.get(K.amount));
const st={fn:null,amount:Number.isInteger(savedAmount)&&savedAmount>=50&&savedAmount<=10000?savedAmount:200,busy:false,msg:'',err:false,user:null,needsLogin:false,loading:false};
let box=null,observer=null,rfFlight=null;
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rnd=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
const here=()=>location.origin+location.pathname;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function http(path,body,tok,base){
 const r=await fetch((base||C.api)+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},tok?{Authorization:'Bearer '+tok}:{}),body:JSON.stringify(body||{}),cache:'no-store',signal:AbortSignal.timeout(12000)});
 const raw=await r.text().catch(()=>'');let j={};try{j=JSON.parse(raw)||{}}catch(e){}return {s:r.status,j,raw:raw.slice(0,140),base:base||C.api};
}
function pick(j){const t=j.tokens||j;return {accessToken:t.accessToken||t.access_token||null,refreshToken:t.refreshToken||t.refresh_token||null}}
async function login(){
 try{
  const v=rnd(32),s=rnd(18),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
  if(!ls.set(K.pk,{v,s,t:Date.now()})){st.msg='Tarayıcı oturum bilgisini saklayamadı. Gizli sekme yerine normal sekmede açıp tekrar dene.';st.err=true;render();return}
  location.href=C.id.replace(/\/+$/,'')+'/#/baglan?'+new URLSearchParams({app:C.app,redirect:here(),state:s,challenge:ch});
 }catch(e){st.msg='Bu tarayıcı güvenli girişi desteklemiyor.';st.err=true;render()}
}
async function finishLogin(){
 const q=new URLSearchParams(location.search),code=q.get('code'),state=q.get('state');
 if(!code||!state)return;
 const pk=ls.get(K.pk);
 history.replaceState(null,'',here());
 if(!pk||pk.s!==state||Date.now()-pk.t>10*60e3){ls.del(K.pk);st.msg='Giriş doğrulanamadı. FOREVYE ID ile yeniden bağlan.';st.err=true;return}
 try{
  const {s,j}=await http('/identity/token/exchange',{code,verifier:pk.v,app:C.app,redirect:here(),tokens:true});
  const t=pick(j);
  if(s!==200||!t.accessToken){ls.del(K.pk);st.msg='FOREVYE ID girişi tamamlanamadı. Tekrar bağlan.';st.err=true;return}
  const saved=ls.set(K.tok,Object.assign(t,{user:(j.user&&(j.user.username||j.user.email))||null}));
  ls.del(K.pk);
  if(!saved){st.msg='Giriş yapıldı ancak tarayıcı bağlantıyı kalıcı saklayamadı. Gizli sekme kullanmadığından emin ol.';st.err=true;return}
  st.needsLogin=false;st.msg='FOREVYE ID bağlantısı kaydedildi.';st.err=false;
 }catch(e){ls.del(K.pk);st.msg='ID sunucusuna ulaşılamadı. Bağlantı kurulmadı; yeniden deneyebilirsin.';st.err=true}
}
function logout(){ls.del(K.tok);st.fn=null;st.needsLogin=false;st.msg='ID bağlantısı kaldırıldı.';st.err=false;render()}
async function api(path,body,base){
 let t=ls.get(K.tok);if(!t||!t.accessToken)return {s:401,j:{}};
 let r;
 try{r=await http(path,body,t.accessToken,base)}catch(e){throw e}
 if(r.s!==401)return r;
 if(rfFlight){await rfFlight.catch(()=>{});const t2=ls.get(K.tok);if(t2&&t2.accessToken&&t2.accessToken!==t.accessToken)return http(path,body,t2.accessToken,base);return r}
 let done;rfFlight=new Promise(res=>{done=res});
 try{return await api2(path,body,t,r,base)}finally{rfFlight=null;done()}
}
async function api2(path,body,t,r,base){
 // Eski erişim belirteci ise yenilemeyi dene. Ağ/5xx hatasında kayıtlı bağlantıyı silme.
 if(st.needsLogin)return r;
 if(!t.refreshToken){st.needsLogin=true;st.msg='FOREVYE ID erişim süresi dolmuş. Bağlantı kaydın korunuyor; devam etmek için yeniden bağlan.';st.err=true;return r}
 let rf=null;
 try{rf=await http('/identity/app/refresh',{refreshToken:t.refreshToken})}catch(e){
  st.msg='Kimlik sunucusuna geçici olarak ulaşılamadı. Bağlantın korunuyor; tekrar dene.';st.err=true;return r;
 }
 const n=rf&&rf.s===200?pick(rf.j):null;
 if(n&&n.accessToken){
  t=Object.assign({},t,{accessToken:n.accessToken,refreshToken:n.refreshToken||t.refreshToken});
  if(!ls.set(K.tok,t)){st.msg='Oturum yenilendi ancak cihazda saklanamadı.';st.err=true;return r}
  return http(path,body,t.accessToken,base);
 }
 if(rf&&(rf.s===400||rf.s===401||rf.s===403)){
  st.needsLogin=true;st.msg='FOREVYE ID yenileme oturumu sona ermiş. Bağlantı kaydın korunuyor; yeniden bağlan.';st.err=true;
 }else{
  st.msg='Kimlik bağlantısı geçici olarak doğrulanamadı. Kayıtlı oturumun korunuyor.';st.err=true;
 }
 return r;
}
const host=u=>String(u||'').replace(/^https?:\/\//,'').split('/')[0];
async function bank(path,body){
 const order=BANKS;
 let last=null,tried=[];
 for(const b of order){
  let r;
  try{r=await api(path,body,b)}catch(e){tried.push(host(b)+': ağ hatası');last=last||{s:0,j:{},raw:'',base:b,net:true};continue}
  if(r.s===200&&r.j&&r.j.ok){r.tried=tried;return r}
  tried.push(host(b)+': HTTP '+r.s+(r.raw?' '+r.raw.replace(/\s+/g,' ').slice(0,80):''));
  last=r;
  if(r.s===429||r.s>=500&&r.s<600)break;
 }
 if(last){last.tried=tried}
 return last||{s:0,j:{},raw:'',tried}
}
const err=j=>(j&&(j.message||j.err||j.error&&(j.error.message||j.error)))||'İşlem tamamlanamadı.';
async function refreshState(force){
 if(!ls.get(K.tok)||st.loading)return;
 if(st.needsLogin&&!force)return;
 st.loading=true;st.msg='';st.err=false;render();
 try{
  const {s,j,tried}=await bank('/api/asfalt-ruzgari/id/game/state');
  if(s===200&&j&&j.ok){st.fn=Number(j.fn)||0;st.msg='';st.err=false}
  else if(!st.msg){
   st.err=true;
   st.msg=(s===401?'Banka kimliği doğrulamadı. ':'Banka bakiyesi alınamadı. ')+'Denenen: '+((tried&&tried.length)?tried.join(' | '):'—');
  }
 }catch(e){st.msg='Banka bağlantısına ulaşılamadı. ID bağlantın korunuyor; YENİLE’ye basıp tekrar dene.';st.err=true}
 st.loading=false;
}
function credit(ref,gold){
 const d=ls.get(K.done)||[];if(d.includes(ref))return false;
 if(window.ARGold&&gold>0){ARGold.add(gold);d.push(ref);ls.set(K.done,d.slice(-60));return true}
 return false;
}
async function convert(){
 if(st.busy)return;
 const fn=st.amount;
 if(st.fn!=null&&fn>st.fn){st.msg='Bankada yeterli FN yok.';st.err=true;render();return}
 st.busy=true;st.msg='Dönüştürülüyor…';st.err=false;render();
 let p=ls.get(K.pend);if(!p||p.fn!==fn){p={fn,idem:'g'+rnd(16)};ls.set(K.pend,p)}
 try{
  const {s,j,tried}=await bank('/api/asfalt-ruzgari/id/game/convert',{fn,idem:p.idem});
  if(s===200&&j.ok){
   ls.del(K.pend);const added=credit(j.ref,j.gold);st.fn=Number(j.fnBalance!=null?j.fnBalance:j.fn)||0;
   st.msg=added?(j.fn+' FN → '+j.gold+' ALTIN aktarıldı.'):'Bu işlem zaten aktarılmış.';st.err=false;
  }else if(s===401){if(!ls.get(K.tok)){st.msg='Oturum süresi doldu. ID ile yeniden bağlan.'}else if(!st.msg){st.msg='İşlem doğrulanamadı. Bağlantı korunuyor; tekrar dene.'}st.err=true}
  else{if(s>=400&&s<500&&s!==429&&s!==401&&s!==404)ls.del(K.pend);st.msg=err(j)+((tried&&tried.length)?' ['+tried.join(' | ')+']':'');st.err=true}
 }catch(e){st.msg='Bağlantı koptu. Aynı tutarla tekrar dene; çift düşüm olmaz.';st.err=true}
 st.busy=false;render();
}
function render(){
 if(!box)return;
 const t=ls.get(K.tok),on=!!(t&&t.accessToken);
 box.innerHTML='<b>FOREVYE ID · FN → ALTIN</b>'+
 (on?(st.needsLogin?'<small class="fid-status">FOREVYE ID kaydı bulundu · Yeniden doğrulama gerekli</small><div class="fid-line"><button type="button" data-fid="login">FOREVYE ID İLE YENİDEN BAĞLAN</button><button type="button" data-fid="out" class="fid-sec">BAĞLANTIYI KES</button></div><small>Kimlik kaydın silinmedi. Yeniden bağlanınca FN bakiyen tekrar yüklenir.</small>' :'<small class="fid-status">'+(t.user?'Bağlı: '+esc(t.user):'FOREVYE ID bağlı')+' · Bankada: '+(st.fn==null?(st.loading?'yükleniyor…':'alınamadı'):st.fn+' FN')+'</small>'+(st.fn==null&&!st.loading?'<div class="fid-line"><button type="button" data-fid="refresh">BANKAYI YENİLE</button></div>':'')+
  '<div class="fid-line"><button type="button" data-fid="dec" aria-label="Miktarı azalt">−</button><strong>'+st.amount+' FN → '+st.amount+' ALTIN</strong><button type="button" data-fid="inc" aria-label="Miktarı artır">+</button></div>'+
  '<div class="fid-line"><button type="button" data-fid="go"'+(st.busy?' disabled':'')+'>ALTINA ÇEVİR</button><button type="button" data-fid="out" class="fid-sec">BAĞLANTIYI KES</button></div>'+
  '<small>Tek yönlüdür: altın FN’ye geri çevrilemez. Seçtiğin miktar ve ID bağlantısı bu cihazda saklanır.</small>')
  :'<small>FN bakiyeni oyun altınına çevirmek için FOREVYE ID hesabını bağla. Parolan oyunla paylaşılmaz.</small><div class="fid-line"><button type="button" data-fid="login">FOREVYE ID İLE BAĞLAN</button></div>')+
 (st.msg?'<small class="'+(st.err?'fid-err':'fid-ok')+'">'+esc(st.msg)+'</small>':'');
}
function mount(el){
 const slot=el.querySelector('[data-fid-slot]');if(!slot||slot.dataset.mounted==='1')return;
 slot.dataset.mounted='1';box=slot;box.classList.add('fid-box');render();
 box.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-fid]');if(!b)return;e.stopPropagation();
  const a=b.dataset.fid;
  if(a==='login')login();else if(a==='out')logout();else if(a==='go')convert();
  else if(a==='refresh')refreshState(true).then(render).catch(render);
  else if(a==='inc'){st.amount=Math.min(10000,st.amount+(st.amount>=1000?500:50));ls.set(K.amount,st.amount);render()}
  else if(a==='dec'){st.amount=Math.max(50,st.amount-(st.amount>1000?500:50));ls.set(K.amount,st.amount);render()}
 });
 if(observer)observer.disconnect();
 observer=new MutationObserver(()=>{if(el.classList.contains('open')){refreshState().then(render).catch(render)}});
 observer.observe(el,{attributes:true,attributeFilter:['class']});
 refreshState().then(render).catch(render);
}
window.FID={mount,refresh:refreshState};
finishLogin().then(()=>{render();refreshState().then(render).catch(render);if(st.msg&&window.SET&&SET.open)SET.open()});
})();
