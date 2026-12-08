// Đăng ký service worker và báo khi có bản mới đang chờ.
export function registerServiceWorker({ onUpdateReady } = {}) {
  if (!('serviceWorker' in navigator)) return;
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!secure) return;

  let reloading = false;
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Lần cài đầu: clients.claim() đổi controller từ null sang SW, không cần tải lại.
    if (!hadController) { hadController = true; return; }
    if (reloading) return;
    reloading = true;
    location.reload();
  });

  navigator.serviceWorker.register('./sw.js').then((reg) => {
    // Tìm worker đang chờ lúc chạm (bản chờ có thể đã đổi từ lúc hiện nút).
    const apply = () => {
      const w = reg.waiting;
      if (w) w.postMessage({ type: 'SKIP_WAITING' });
      else location.reload();
    };
    const offer = () => {
      // Lần cài đầu (chưa có controller) không phải "bản mới".
      if (navigator.serviceWorker.controller && onUpdateReady) onUpdateReady(apply);
    };
    if (reg.waiting) offer();
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed') offer();
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        try { reg.update().catch(() => {}); } catch { /* bỏ qua */ }
      }
    });
  }).catch((e) => console.error('Đăng ký service worker lỗi', e));
}
