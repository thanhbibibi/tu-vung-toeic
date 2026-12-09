// Service worker: học offline. Không đụng localStorage; không chặn yêu cầu khác origin.
// Sau khi sửa bất kỳ file nào của app, chạy `npm run bump` để đổi VERSION.
const VERSION = '265b235c208a';
const CACHE = 'tuvung-' + VERSION;
const ASSETS = [
  './',
  './css/style.css',
  './data/words.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './index.html',
  './js/app.js',
  './js/data.js',
  './js/dates.js',
  './js/exercises/cloze.js',
  './js/exercises/common.js',
  './js/exercises/flashcard.js',
  './js/exercises/index.js',
  './js/exercises/listen.js',
  './js/exercises/pick.js',
  './js/exercises/quiz.js',
  './js/merge.js',
  './js/pwa.js',
  './js/screens/check.js',
  './js/screens/home.js',
  './js/screens/practice.js',
  './js/screens/settings.js',
  './js/screens/study.js',
  './js/session.js',
  './js/speech.js',
  './js/srs.js',
  './js/storage.js',
  './js/transfer.js',
  './js/weekcheck.js',
  './manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' bỏ qua HTTP cache để bản mới không bao giờ lưu file cũ.
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tuvung-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
