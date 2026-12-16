/* Fa funzionare l'app senza internet. Mostra subito la copia salvata e intanto scarica
   l'eventuale nuova versione, che compare alla riapertura successiva. */
const CACHE = 'ricettario-v1';
const FILE = ['./','index.html','manifest.webmanifest','icona-180.png','icona-192.png','icona-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f,{cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ricettario-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const rete = fetch(r.url,{cache:'no-cache'}).then(async x => { if (x.ok) { const c = await caches.open(CACHE); await c.put(r.url, x.clone()); } return x; });
  e.waitUntil(rete.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(r.url,{ignoreSearch:true})).then(m => m || rete));
});
