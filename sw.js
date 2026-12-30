/* CanaCalc: funciona sem internet. Ao mudar o app, troque o número da versão abaixo. */
const VERSAO = "canacalc-v3";
const ARQUIVOS = ["./", "index.html", "colheita.jpg", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  /* Mapa de satélite: não guarda as imagens (ocupariam muito espaço). */
  if (e.request.url.includes("arcgisonline.com")) return;
  /* Página: tenta a internet primeiro (pega atualizações); sem sinal, usa a cópia guardada. */
  if (e.request.mode === "navigate") {
    /* Cada página é guardada com o próprio endereço (o teste não toma o lugar do app). */
    e.respondWith(fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request).then(h => h || caches.match("index.html"))));
    return;
  }
  /* Imagens, fontes e o resto: usa a cópia guardada e atualiza por trás. */
  e.respondWith(caches.match(e.request).then(hit => {
    const rede = fetch(e.request).then(r => { if (r && (r.ok || r.type === "opaque")) { const c = r.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); } return r; }).catch(() => hit || Response.error());
    return hit || rede;
  }));
});
