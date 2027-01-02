const version='latent-kb-v4'
const files=['./','./index.html','./style.css','./app.js','./engine.js','./course.js','./shoot.js','./pictures.js','./recipes.json','./art.js','./manifest.webmanifest','./icon.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('latent-kb-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
