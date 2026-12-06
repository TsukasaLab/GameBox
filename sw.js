const VERSION='0.3.7',CACHE='gamebox-shell-v'+VERSION;
const assets=['style.css','themes/catalog.js','cards/renderer.js','games/catalog.js','core/storage.js','core/rewards.js','core/audio.js','core/app.js','games/freecell/index.js','games/freecell/engine.js','games/freecell/style.css'];
const CORE=['./','./index.html','./manifest.webmanifest?v='+VERSION,'./icon.png?v='+VERSION,'./icon512.png?v='+VERSION,'./icon180.png?v='+VERSION,'./icon-maskable-512.png?v='+VERSION,'./gamebox-icon.svg?v='+VERSION,...assets.map(p=>'./'+p+'?v='+VERSION)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
e.respondWith((async()=>{const c=await caches.open(CACHE);if(u.searchParams.has('v')){const hit=await caches.match(e.request);if(hit)return hit;const r=await fetch(e.request,{cache:'reload'});if(r.ok&&u.searchParams.get('v')===VERSION)await c.put(e.request,r.clone());return r;}
try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok&&e.request.mode!=='navigate')await c.put(e.request,r.clone());if(r.ok)return r;if(e.request.mode!=='navigate')return r;}catch(err){if(e.request.mode!=='navigate')return await c.match(e.request)||Response.error();}return await c.match('./index.html')||Response.error();})());});
