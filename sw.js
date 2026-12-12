// Çevrimdışı önbellek: önce ağ (en çok 3 sn bekler), olmazsa önbellek (HTTP önbelleğini atlayarak güncel dosyayı al)
const V='asfalt-ruzgari-v3.19.0',FILES=['./','index.html','style.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','js/config.js','js/car3d.js','js/env3d.js','js/cam3d.js','js/sprites.js','js/carfx.js','js/touch.js','js/fid.js','js/settings.js','js/tuning.js','js/game.js'];
// Tek bir dosya eksik olsa bile kurulum başarısız olmasın
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET'||new URL(q.url).origin!=location.origin)return;
const net=fetch(q,{cache:'no-cache'}).then(async res=>{if(res.ok){const cp=res.clone();await (await caches.open(V)).put(q,cp).catch(()=>{})}return res});
const old=()=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode=='navigate'?caches.match('index.html'):undefined));
e.waitUntil(net.catch(()=>{}));
e.respondWith(new Promise(done=>{const t=setTimeout(()=>old().then(r=>r&&done(r)),3000);
  net.then(res=>{clearTimeout(t);done(res)}).catch(()=>{clearTimeout(t);old().then(r=>done(r||Response.error()))})}))});
