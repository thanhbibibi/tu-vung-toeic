import { loadDeck } from './data.js';
import {
  KEY, STORAGE_BLOCKED_NOTICE, createMemoryStore, loadProgress, saveProgress, replaceContents,
} from './storage.js';
import { createSpeech } from './speech.js';
import * as home from './screens/home.js';
import * as study from './screens/study.js';
import * as practice from './screens/practice.js';
import * as settings from './screens/settings.js';
import * as check from './screens/check.js';
import { registerServiceWorker } from './pwa.js';

// Bảng route: các giai đoạn sau chỉ cần thêm một dòng mỗi route.
// Khóa là đoạn đầu của hash; giá trị là module có render(root, ctx, params).
const routes = {
  '': home,
  study,
  practice,
  settings,
  check,
};

const root = document.getElementById('app');
const toastEl = document.getElementById('toast');
let ctx = null;
let cleanup = null;
let toastTimer = 0;
let store = null; // chọn một lần khi start(); mọi nạp/lưu đều dùng kho này
let lastNotice = null;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

function navigate(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function parse() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  return parts;
}

// Chọn kho lưu: localStorage nếu dùng được, không thì kho tạm trong bộ nhớ.
// Chỉ truy cập window.localStorage trong try vì Safari có chế độ ném SecurityError.
function chooseStore() {
  try {
    const ls = window.localStorage;
    ls.getItem(KEY);
    return ls;
  } catch {
    return null;
  }
}

function route({ keepScroll = false } = {}) {
  if (!ctx) return;
  if (typeof cleanup === 'function') {
    try { cleanup(); } catch (e) { console.error(e); }
  }
  cleanup = null;
  const [name = '', ...params] = parse();
  const screen = routes[name] || routes[''];
  if (!routes[name] && name !== '') history.replaceState(null, '', '#/');
  const scrollY = window.scrollY;
  if (!keepScroll) window.scrollTo(0, 0);
  try {
    const result = screen.render(root, ctx, routes[name] ? params : []);
    if (typeof result === 'function') cleanup = result;
  } catch (e) {
    console.error(e);
    if (screen === home) showError('Có lỗi khi hiển thị màn hình này.', { action: () => route() });
    else showError('Có lỗi khi hiển thị màn hình này.', { label: 'Về trang chủ', action: () => { location.hash = '#/'; } });
    return;
  }
  if (keepScroll) window.scrollTo(0, scrollY);
}

function showError(message, { label = 'Thử lại', action = start } = {}) {
  const box = document.createElement('div');
  box.className = 'error-view';
  const p = document.createElement('p');
  p.textContent = message;
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary';
  btn.textContent = label;
  btn.addEventListener('click', () => action());
  box.append(p, btn);
  root.replaceChildren(box);
}

let updateBannerShown = false;
function showUpdateBanner(apply) {
  if (updateBannerShown) return;
  updateBannerShown = true;
  const btn = document.createElement('button');
  btn.className = 'update-banner';
  btn.textContent = 'Có bản mới — chạm để tải lại';
  btn.addEventListener('click', () => apply());
  document.body.append(btn);
}

async function start() {
  let deck;
  try {
    deck = await loadDeck();
    if (!deck.wordIds.length) throw new Error('Chưa có từ vựng nào để học.');
  } catch (e) {
    showError(e && e.message ? e.message : 'Không tải được dữ liệu từ vựng.');
    return;
  }
  let blocked = false;
  if (!store) {
    store = chooseStore();
    if (!store) {
      store = createMemoryStore();
      blocked = true;
    }
  }
  const { progress, notice } = loadProgress(store);
  ctx = {
    deck,
    progress,
    save() {
      if (!saveProgress(progress, store)) {
        toast('Không lưu được tiến độ. Bộ nhớ trình duyệt có thể đã đầy.');
      }
    },
    navigate,
    toast,
    speech: createSpeech(() => ({ voice: ctx.progress.local.voice, rate: ctx.progress.local.rate })),
  };
  route();
  const shown = blocked ? STORAGE_BLOCKED_NOTICE : notice;
  if (shown) { lastNotice = shown; toast(shown); }
  try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch (e) { /* bỏ qua */ }
}

// Tab/trang khác có thể đã ghi tiến độ mới hơn: nạp lại vào đúng object cũ
// để lần lưu kế tiếp không ghi đè dữ liệu mới bằng bản cũ trong bộ nhớ.
// Phiên học/luyện đang chạy thì giữ nguyên (render lại sẽ mất hàng đợi);
// mỗi câu trả lời đã được lưu ngay nên chỉ cần object được làm mới.
function refreshProgress() {
  if (!ctx) return;
  const { progress, notice } = loadProgress(store);
  replaceContents(ctx.progress, progress);
  // Chỉ báo khi thông báo khác lần trước (tránh lặp mỗi lần quay lại tab).
  if (notice && notice !== lastNotice) toast(notice);
  lastNotice = notice;
  const [name = ''] = parse();
  if (name === '' || name === 'settings' || !routes[name]) route({ keepScroll: true });
}

window.addEventListener('hashchange', route);
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) refreshProgress();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshProgress();
});
window.addEventListener('pageshow', refreshProgress);
// Đăng ký một lần, trước khi tải bộ từ: nếu words.json của một bản phát hành bị lỗi,
// nút "Có bản mới" vẫn hiện để cập nhật (start() chạy lại khi bấm "Thử lại", nên không đặt trong đó).
registerServiceWorker({ onUpdateReady: showUpdateBanner });
start();
