// Abre sem internet. Com internet, busca sempre a versão mais nova do site.
const C='bordo-v1',BASE=['./','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bordo-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const fonte=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!fonte)return;
  const nav=r.mode==='navigate',chave=nav?'./':r;
  const rede=fetch(nav?new Request('./',{cache:'no-cache'}):r).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put(chave,x.clone())}return x});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith((async()=>{const g=await caches.match(chave);if(!g)return rede;if(!nav)return g;
    // sinal fraco: depois de 3 segundos usa a cópia guardada
    return Promise.race([rede.then(x=>x.ok?x:g).catch(()=>g),new Promise(f=>setTimeout(()=>f(g),3000))])})())});
