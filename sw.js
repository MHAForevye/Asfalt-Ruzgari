// Çevrimdışı önbellek: önce önbellek, arkadan tazele (HTTP önbelleğini atlayarak güncel dosyayı al)
const V='asfalt-ruzgari-v3.11.0',FILES=['./','index.html','style.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','js/config.js','js/sprites.js','js/carfx.js','js/touch.js','js/fid.js','js/settings.js','js/game.js'];
// Tek bir dosya eksik olsa bile kurulum başarısız olmasın
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;
const same=new URL(q.url).origin==location.origin;
e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>{
  const n=fetch(q,{cache:'no-cache'}).then(res=>{if(res&&res.ok&&same){const cp=res.clone();caches.open(V).then(c=>c.put(q,cp)).catch(()=>{})}return res}).catch(()=>r||(q.mode=='navigate'?caches.match('index.html'):Response.error()));
  return r||n}))});
