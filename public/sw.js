const STATIC_CACHE = 'bridge5-static-v2';
const LEGACY_CACHES = ['bridge5-static-v1', 'bridge5-runtime-v1'];

const PRECACHE_URLS = [
  '/manifest.json',
  '/favicon.svg',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

const STATIC_ASSET_PATTERN =
  /^\/(?:_next\/static\/|icons\/|favicon\.(?:svg|ico)$|manifest\.json$)/i;

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Offline | Bridge5</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f5f7f3;color:#16282e;font-family:Inter,system-ui,-apple-system,sans-serif}
    main{max-width:460px;background:#fff;border:1px solid #dce5e2;border-radius:16px;padding:28px;box-shadow:0 12px 32px rgba(18,77,67,.08)}
    .badge{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;background:#caec6b;color:#153d37;font-weight:900;margin-bottom:14px}
    h1{margin:0 0 8px;font-size:22px;color:#124d43}
    p{margin:0 0 18px;font-size:14px;line-height:1.55;color:#526569}
    .actions{display:flex;flex-wrap:wrap;gap:10px}
    a,button{min-height:40px;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer;border:0}
    button{background:#124d43;color:#fff}
    a{background:#edf2ef;color:#124d43;display:inline-flex;align-items:center}
  </style>
</head>
<body>
  <main>
    <div class="badge">B5</div>
    <h1>You are offline</h1>
    <p>Reconnect to open the workspace and resume from your last confirmed save.</p>
    <div class="actions">
      <button type="button" onclick="window.location.reload()">Retry connection</button>
      <a href="/">Open Bridge5</a>
    </div>
  </main>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    self.caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
    ).then(async () => {
      const keys = await self.caches.keys();
      if (LEGACY_CACHES.some((key) => keys.includes(key))) await self.skipWaiting();
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all(LEGACY_CACHES.map((key) => self.caches.delete(key)))
      .then(() => self.clients.claim())
  );
});

function shouldBypass(request, url) {
  if (request.method !== 'GET') return true;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  if (url.hostname.endsWith('supabase.co')) return true;
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) {
    return true;
  }
  if (request.headers.has('authorization')) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (shouldBypass(request, url)) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .catch(() => new Response(OFFLINE_FALLBACK_HTML, {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
          }))
    );
    return;
  }

  if (['script', 'style', 'font', 'image', 'manifest'].includes(request.destination) && STATIC_ASSET_PATTERN.test(url.pathname)) {
    event.respondWith(
      self.caches.open(STATIC_CACHE).then((cache) => cache.match(request)).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            self.caches
              .open(STATIC_CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return response;
        });
      })
    );
  }
});
