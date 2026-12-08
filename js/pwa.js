// Đăng ký service worker và báo khi có bản mới đang chờ.
export function registerServiceWorker({ onUpdateReady } = {}) {
  if (!('serviceWorker' in navigator)) return;
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!secure) return;

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    location.reload();
  });

  navigator.serviceWorker.register('./sw.js').then((reg) => {
    const apply = (worker) => () => worker.postMessage({ type: 'SKIP_WAITING' });
    const offer = (worker) => {
      // Lần cài đầu (chưa có controller) không phải "bản mới".
      if (navigator.serviceWorker.controller && onUpdateReady) onUpdateReady(apply(worker));
    };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed') offer(w);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        try { reg.update().catch(() => {}); } catch { /* bỏ qua */ }
      }
    });
  }).catch((e) => console.error('Đăng ký service worker lỗi', e));
}
