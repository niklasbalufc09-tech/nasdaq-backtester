// Offline-Modus: mit Internet immer die neueste Fassung, ohne Internet die zuletzt geladene.
const CACHE = 'backtester-1', PAGE = './', FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@300;700&display=swap';
const isFont = u => u.hostname == 'fonts.googleapis.com' || u.hostname == 'fonts.gstatic.com';

// Schrift samt lateinischer Schriftdateien ablegen; fehlt sie, nimmt die App die Systemschrift
async function fonts(c) {
  const r = await fetch(FONTS, { mode: 'cors' });
  if (!r.ok) return;
  await c.put(FONTS, r.clone());
  const urls = new Set();
  for (const m of (await r.text()).matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\((https:[^)]+)\)/g)) urls.add(m[1]);
  await Promise.all([...urls].map(async u => { const f = await fetch(u, { mode: 'cors' }); if (f.ok) await c.put(u, f); }));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll([PAGE, 'icon.png'].map(u => new Request(u, { cache: 'no-cache' })));
  await fonts(c).catch(() => {});
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('backtester-') && k != CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Seite: erst das Netz fragen, nach 4 Sekunden ohne Antwort die gespeicherte Fassung zeigen
async function page(e) {
  const c = await caches.open(CACHE);
  const net = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(PAGE, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(r => setTimeout(r, 4000));
  const r = await Promise.race([net.catch(() => null), slow]);
  if (r && r.ok) return r;
  return await c.match(PAGE) || net;
}

async function stored(req) {
  const c = await caches.open(CACHE), hit = await c.match(req.url);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) await c.put(req.url, r.clone());
  return r;
}

self.addEventListener('fetch', e => {
  if (e.request.method != 'GET') return;
  const u = new URL(e.request.url);
  if (e.request.mode == 'navigate' && u.origin == location.origin) e.respondWith(page(e));
  else if (isFont(u) || u.origin == location.origin && u.pathname.endsWith('/icon.png')) e.respondWith(stored(e.request));
});
