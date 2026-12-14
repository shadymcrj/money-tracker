// Guarda o app no celular para abrir sem sinal. Abre da cópia e atualiza por trás:
// uma versão nova publicada aparece na segunda abertura.
const CACHE = "money-v1";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "icone-180.png", "icone-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("money-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, {ignoreSearch: true});
    const rede = fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r });
    if (guardado) { e.waitUntil(rede.catch(() => {})); return guardado }
    return rede;
  }));
});
