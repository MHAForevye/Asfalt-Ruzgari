// Çevrimdışı önbellek: çevrimiçiyken her zaman sunucudaki yeni dosyayı al;
// ağ yoksa son başarılı önbellek kopyasını kullan.
const V='asfalt-ruzgari-v3.12.0',FILES=['./','index.html','style.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','js/config.js','js/sprites.js','js/carfx.js','js/touch.js','js/fid.js','js/settings.js','js/game.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;
 const same=new URL(q.url).origin===location.origin;
 e.respondWith((async()=>{
  const cached=await caches.match(q,{ignoreSearch:true});
  try{
   const fresh=await fetch(q,{cache:'no-store'});
   if(fresh&&fresh.ok&&same){const cp=fresh.clone();caches.open(V).then(c=>c.put(q,cp)).catch(()=>{})}
   return fresh;
  }catch(err){
   if(cached)return cached;
   if(q.mode==='navigate')return (await caches.match('index.html'))||Response.error();
   return Response.error();
  }
 })());
});
