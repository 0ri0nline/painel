// Offline copy of the app itself. Your data never passes through here.
const CACHE = "dashboard-25bb117df7", FILES = ["./", "index.html", "app.js", "app.css", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("dashboard-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Text shared by another app comes in a form and not in the address, which the browser would keep in its history.
// It waits here, in memory only, for the page that opens next, and is given once
let shared = null;
async function take(request) {
  try { const form = await request.formData(); shared = ["title", "text", "url"].map(k => String(form.get(k) || "")); } catch { shared = null; }
  return Response.redirect("./?shared=1", 303);
}
self.addEventListener("message", e => { if (e.data !== "shared" || !e.ports[0]) return; e.ports[0].postMessage(shared); shared = null; });
self.addEventListener("fetch", e => {
  if (!e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.method === "POST" && new URL(e.request.url).searchParams.has("shared")) return e.respondWith(take(e.request));
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
