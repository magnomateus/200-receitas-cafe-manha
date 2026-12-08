/* Animador da Festa: guarda o app no celular para abrir sem internet.
   Ao mudar qualquer arquivo do app, suba a VERSAO. */
const VERSAO = 'animador-v1';
const ARQUIVOS = ['./', './index.html', './dinamicas.json', './manifest.webmanifest',
  './fonts/fredoka.woff2', './fonts/nunito.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* rede primeiro (pega a versão nova quando há internet), cache quando não há */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(resp => {
    if (resp.ok) { const cp = resp.clone(); caches.open(VERSAO).then(c => c.put(r, cp)); }
    return resp;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
