import { loadDeck } from './data.js';
import { KEY, loadProgress, saveProgress, replaceContents } from './storage.js';
import { createSpeech } from './speech.js';
import * as home from './screens/home.js';
import * as study from './screens/study.js';
import * as practice from './screens/practice.js';
import * as settings from './screens/settings.js';

// Bảng route: các giai đoạn sau chỉ cần thêm một dòng mỗi route.
// Khóa là đoạn đầu của hash; giá trị là module có render(root, ctx, params).
const routes = {
  '': home,
  study,
  practice,
  settings,
};

const root = document.getElementById('app');
const toastEl = document.getElementById('toast');
let ctx = null;
let cleanup = null;
let toastTimer = 0;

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

function route() {
  if (!ctx) return;
  if (typeof cleanup === 'function') {
    try { cleanup(); } catch (e) { console.error(e); }
  }
  cleanup = null;
  const [name = '', ...params] = parse();
  const screen = routes[name] || routes[''];
  if (!routes[name] && name !== '') history.replaceState(null, '', '#/');
  window.scrollTo(0, 0);
  const result = screen.render(root, ctx, routes[name] ? params : []);
  if (typeof result === 'function') cleanup = result;
}

function showError(message) {
  const box = document.createElement('div');
  box.className = 'error-view';
  const p = document.createElement('p');
  p.textContent = message;
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary';
  btn.textContent = 'Thử lại';
  btn.addEventListener('click', start);
  box.append(p, btn);
  root.replaceChildren(box);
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
  const { progress, notice } = loadProgress(localStorage);
  ctx = {
    deck,
    progress,
    save() {
      if (!saveProgress(progress, localStorage)) {
        toast('Không lưu được tiến độ. Bộ nhớ trình duyệt có thể đã đầy.');
      }
    },
    navigate,
    toast,
    speech: createSpeech(() => ({ voice: ctx.progress.local.voice, rate: ctx.progress.local.rate })),
  };
  route();
  if (notice) toast(notice);
  try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch (e) { /* bỏ qua */ }
}

// Tab/trang khác có thể đã ghi tiến độ mới hơn: nạp lại vào đúng object cũ
// để lần lưu kế tiếp không ghi đè dữ liệu mới bằng bản cũ trong bộ nhớ.
// Phiên học/luyện đang chạy thì giữ nguyên (render lại sẽ mất hàng đợi);
// mỗi câu trả lời đã được lưu ngay nên chỉ cần object được làm mới.
function refreshProgress() {
  if (!ctx) return;
  const { progress, notice } = loadProgress(localStorage);
  replaceContents(ctx.progress, progress);
  if (notice) toast(notice);
  const [name = ''] = parse();
  if (name === '' || name === 'settings' || !routes[name]) route();
}

window.addEventListener('hashchange', route);
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) refreshProgress();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshProgress();
});
window.addEventListener('pageshow', refreshProgress);
start();
