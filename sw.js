/* Ao alterar qualquer arquivo do app, aumente o número da versão. */
const PREFIXO = "meus-gastos-";
const VERSAO = PREFIXO + "v1";
const ARQUIVOS = ["./", "index.html", "manifest.json", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VERSAO)
      .then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n.startsWith(PREFIXO) && n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

/* Responde primeiro com a cópia salva; só usa a internet se não houver cópia. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSAO)
      .then(c => c.match(e.request, { ignoreSearch: true }))
      .then(salvo => salvo || fetch(e.request))
  );
});
