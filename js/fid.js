// FOREVYE ID girişi + FN -> ALTIN dönüşümü (tek yönlü). Ayarlar panelinde görünür.
// Giriş: PKCE (parola oyuna hiç gelmez). Altın -> FN yönü YOKTUR. Banka/ID uçları değiştirilmedi; yalnızca yeni uçlar kullanılır.
(()=>{
const C=(window.CFG&&CFG.fid)||{api:'https://mikroklimakontrolmerkezi.forevye.workers.dev',id:'https://mhaforevye.github.io/forevye-id',app:'asfalt-ruzgari'};
const K={tok:'ar_fid_tok',pk:'ar_fid_pk',pend:'ar_fid_pend',done:'ar_fid_done'};
const ls={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const st={fn:null,amount:200,busy:false,msg:'',err:false,user:null};
let box=null;
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rnd=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
const here=()=>location.origin+location.pathname;
async function http(path,body,tok){
 const r=await fetch(C.api+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},tok?{Authorization:'Bearer '+tok}:{}),body:JSON.stringify(body||{}),cache:'no-store',signal:AbortSignal.timeout(12000)});
 const j=await r.json().catch(()=>({}));return {s:r.status,j};
}
function pick(j){const t=j.tokens||j;return {accessToken:t.accessToken||t.access_token||null,refreshToken:t.refreshToken||t.refresh_token||null}}
async function login(){
 try{
  const v=rnd(32),s=rnd(18),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
  ls.set(K.pk,{v,s,t:Date.now()});
  location.href=C.id.replace(/\/+$/,'')+'/#/baglan?'+new URLSearchParams({app:C.app,redirect:here(),state:s,challenge:ch});
 }catch(e){say('Bu tarayıcı güvenli girişi desteklemiyor.',1)}
}
async function finishLogin(){
 const q=new URLSearchParams(location.search),code=q.get('code'),state=q.get('state');
 if(!code||!state)return;
 const pk=ls.get(K.pk);ls.del(K.pk);
 history.replaceState(null,'',here());
 if(!pk||pk.s!==state||Date.now()-pk.t>10*60e3){st.msg='Giriş doğrulanamadı. Tekrar dene.';st.err=true;return}
 try{
  const {s,j}=await http('/identity/token/exchange',{code,verifier:pk.v,app:C.app,redirect:here(),tokens:true});
  const t=pick(j);
  if(s!==200||!t.accessToken){st.msg='FOREVYE ID girişi tamamlanamadı.';st.err=true;return}
  ls.set(K.tok,Object.assign(t,{user:(j.user&&(j.user.username||j.user.email))||null}));
  st.msg='FOREVYE ID bağlandı.';st.err=false;
 }catch(e){st.msg='ID sunucusuna ulaşılamadı.';st.err=true}
}
function logout(){ls.del(K.tok);st.fn=null;st.msg='ID bağlantısı kaldırıldı.';st.err=false;render()}
async function api(path,body){
 let t=ls.get(K.tok);if(!t||!t.accessToken)return {s:401,j:{}};
 let r=await http(path,body,t.accessToken);
 if(r.s===401&&t.refreshToken){
  const rf=await http('/identity/app/refresh',{refreshToken:t.refreshToken}).catch(()=>null);
  const n=rf&&rf.s===200?pick(rf.j):null;
  if(n&&n.accessToken){t=Object.assign(t,{accessToken:n.accessToken,refreshToken:n.refreshToken||t.refreshToken});ls.set(K.tok,t);r=await http(path,body,t.accessToken)}
  else if(rf&&rf.s===401){ls.del(K.tok)}
 }
 // Ağ/CORS/5xx hatasında yerel oturumu silme; yalnızca sunucunun açık 401 cevabı siler.
 if(r.s===401&&!t.refreshToken){ls.del(K.tok)}
 return r;
}
const err=j=>(j&&(j.message||j.error&&(j.error.message||j.error)))||'İşlem tamamlanamadı.';
async function refreshState(){
 if(!ls.get(K.tok))return;
 try{const {s,j}=await api('/api/npass/id/game/state');if(s===200&&j.ok){st.fn=j.fn}else if(s!==401){st.msg=err(j);st.err=true}}catch(e){st.msg='Sunucuya ulaşılamadı.';st.err=true}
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
 // Yarım kalan işlem aynı anahtarla yinelenir; banka aynı işlemi ikinci kez düşmez, altın da ikinci kez eklenmez.
 let p=ls.get(K.pend);if(!p||p.fn!==fn){p={fn,idem:'g'+rnd(16)};ls.set(K.pend,p)}
 try{
  const {s,j}=await api('/api/npass/id/game/convert',{fn,idem:p.idem});
  if(s===200&&j.ok){
   ls.del(K.pend);const added=credit(j.ref,j.gold);st.fn=j.fnBalance;
   st.msg=added?(j.fn+' FN → '+j.gold+' ALTIN aktarıldı.'):'Bu işlem zaten aktarılmış.';st.err=false;
  }else if(s===401){st.msg='Oturum süresi doldu. ID ile yeniden bağlan.';st.err=true}
  else{if(s>=400&&s<500&&s!==429)ls.del(K.pend);st.msg=err(j);st.err=true}
 }catch(e){st.msg='Bağlantı koptu. Aynı tutarla tekrar dene; çift düşüm olmaz.';st.err=true}
 st.busy=false;render();
}
function render(){
 if(!box)return;
 const t=ls.get(K.tok),on=!!(t&&t.accessToken);
 box.innerHTML='<b>FOREVYE ID</b>'+
 (on?'<small>Bağlı'+(t.user?': '+String(t.user).replace(/[<>&"]/g,''):'')+'  •  Bankada: '+(st.fn==null?'…':st.fn+' FN')+'</small>'+
  '<div class="fid-line"><button type="button" data-fid="dec">−</button><strong>'+st.amount+' FN → '+st.amount+' ALTIN</strong><button type="button" data-fid="inc">+</button></div>'+
  '<div class="fid-line"><button type="button" data-fid="go"'+(st.busy?' disabled':'')+'>ALTINA ÇEVİR</button><button type="button" data-fid="out" class="fid-sec">ÇIKIŞ</button></div>'+
  '<small>Tek yönlüdür: altın FN’ye geri çevrilemez.</small>'
  :'<small>Banka FN bakiyeni altına çevirmek için ID ile bağlan. Parola oyuna gelmez.</small><div class="fid-line"><button type="button" data-fid="login">FOREVYE ID İLE BAĞLAN</button></div>')+
 (st.msg?'<small class="'+(st.err?'fid-err':'fid-ok')+'">'+st.msg+'</small>':'');
}
function mount(el){
 const card=el.querySelector('.card'),close=el.querySelector('.close');if(!card||!close)return;
 box=document.createElement('div');box.className='row fid-box';card.insertBefore(box,close);render();
 box.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-fid]');if(!b)return;e.stopPropagation();
  const a=b.dataset.fid;
  if(a==='login')login();else if(a==='out')logout();else if(a==='go')convert();
  else if(a==='inc'){st.amount=Math.min(10000,st.amount+(st.amount>=1000?500:50));render()}
  else if(a==='dec'){st.amount=Math.max(50,st.amount-(st.amount>1000?500:50));render()}
 });
 new MutationObserver(()=>{if(el.classList.contains('open')){refreshState().then(render)}}).observe(el,{attributes:true,attributeFilter:['class']});
}
window.FID={mount};
finishLogin().then(()=>{render();if(st.msg&&window.SET&&SET.open)SET.open()});
})();
