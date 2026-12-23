const CACHE = 'abo-elmagd-v1';
const CORE = ['./', './index.html', './manifest.json', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function putCopy(req, res) {
  const copy = res.clone();
  caches.open(CACHE).then((c) => c.put(req, copy));
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    // الملفات بتاعة الموقع: من النت الأول، ولو مفيش نت نستخدم المحفوظ
    e.respondWith(
      fetch(req)
        .then((res) => putCopy(req, res))
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
  } else if (url.hostname === 'www.gstatic.com') {
    // مكتبات Firebase: من الكاش الأول عشان تشتغل أوفلاين
    e.respondWith(
      caches.match(req).then((r) => r || fetch(req).then((res) => putCopy(req, res)))
    );
  }
});
