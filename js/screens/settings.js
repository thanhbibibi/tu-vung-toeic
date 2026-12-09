import { setLocal, setShared, resetProgress } from '../storage.js';
import { nowStamp } from '../dates.js';
import {
  buildExport, parseImport, previewMerge, mergeInto, shareOrDownload, formatDayVi,
  importConfirmText, importResetWarning, importResultText,
} from '../transfer.js';

const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

const THEME_COLORS = { light: '#eef1f7', dark: '#0e1320' };
const SAMPLE = "Let's schedule a meeting for next week.";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// Cùng quy tắc với script trong <head> của index.html.
function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else root.removeAttribute('data-theme');
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    if (!m.dataset.orig) m.dataset.orig = m.getAttribute('content');
    m.setAttribute('content', THEME_COLORS[theme] || m.dataset.orig);
  });
}

function segmented(label, options, current, onPick) {
  const group = el('div', 'setting');
  const lab = el('div', 'setting-label', label);
  const id = 'seg-' + Math.random().toString(36).slice(2, 8);
  lab.id = id;
  const row = el('div', 'segmented');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-labelledby', id);
  const buttons = options.map(([value, text]) => {
    const b = el('button', 'seg-btn', text);
    b.type = 'button';
    b.addEventListener('click', () => {
      mark(value);
      onPick(value);
    });
    row.append(b);
    return [value, b];
  });
  function mark(v) {
    for (const [val, b] of buttons) b.setAttribute('aria-pressed', String(val === v));
  }
  mark(current);
  group.append(lab, row);
  return group;
}

function disabledSection(title) {
  const s = el('section', 'card settings-section is-disabled');
  s.append(el('h2', null, title), el('p', 'setting-note', 'Có ở giai đoạn sau'));
  s.setAttribute('aria-disabled', 'true');
  return s;
}

function exportNote(progress) {
  const at = progress.local.lastExportAt;
  return at ? 'Lần xuất gần nhất: ' + formatDayVi(at) : 'Chưa xuất lần nào.';
}

function transferSection(progress, ctx) {
  const s = el('section', 'card settings-section');
  const note = el('p', 'setting-note', exportNote(progress));

  const exportBtn = el('button', 'btn', 'Xuất file tiến độ');
  exportBtn.type = 'button';
  exportBtn.addEventListener('click', () => {
    if (exportBtn.disabled) return;
    exportBtn.disabled = true;
    // Gọi ngay trong lượt chạm, không await trước, để iOS vẫn tính là thao tác người dùng.
    let pending;
    try { pending = shareOrDownload(buildExport(progress)); } catch (e) { pending = Promise.reject(e); }
    pending.then((r) => {
      if (r === 'cancelled') return;
      setLocal(progress, { lastExportAt: nowStamp() });
      ctx.save();
      ctx.toast(r === 'shared' ? 'Đã tạo file tiến độ.' : 'Đã tải file tiến độ xuống.');
      note.textContent = exportNote(progress);
    }).catch(() => {
      ctx.toast('Không xuất được file. Hãy thử lại.');
    }).finally(() => { exportBtn.disabled = false; });
  });

  const importBtn = el('button', 'btn', 'Nhập file tiến độ');
  importBtn.type = 'button';
  importBtn.addEventListener('click', () => {
    if (importBtn.disabled) return;
    // Input nằm ngoài màn hình: khi quay lại từ bộ chọn file, màn hình có thể đã được vẽ lại.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.hidden = true;
    document.body.append(input);
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.value = '';
      input.remove();
      if (!file) return;
      importBtn.disabled = true;
      try {
        if (file.size > MAX_IMPORT_BYTES) { ctx.toast('File quá lớn (tối đa 5 MB).'); return; }
        const r = parseImport(await file.text());
        if (!r.ok) { ctx.toast(r.error); return; }
        // Xem trước (chưa lưu gì): nếu file mang lần xóa tiến độ muộn hơn thì hỏi thêm lần nữa.
        const warning = importResetWarning(previewMerge(progress, r.progress));
        if (!confirm(importConfirmText(r))) return;
        if (warning && !confirm(warning)) return;
        const result = mergeInto(progress, r.progress);
        ctx.save();
        ctx.toast(importResultText(result));
        ctx.navigate('#/settings');
      } catch (e) {
        ctx.toast('Không đọc được file.');
      } finally {
        importBtn.disabled = false;
      }
    }, { once: true });
    input.click();
  });

  s.append(
    el('h2', null, 'Xuất / Nhập'),
    note,
    exportBtn,
    importBtn,
    el('p', 'setting-note', 'App cài trên màn hình chính lưu tiến độ riêng, tách khỏi tab Safari. Dùng Xuất/Nhập để chuyển tiến độ giữa hai nơi.'),
  );
  return s;
}

export function render(root, ctx) {
  const { progress } = ctx;
  const screen = el('div', 'screen');

  const top = el('header', 'topbar');
  const back = el('a', 'btn btn-ghost btn-icon', '←');
  back.href = '#/';
  back.setAttribute('aria-label', 'Về trang chủ');
  top.append(back, el('h1', null, 'Cài đặt'));

  const local = (patch) => { setLocal(progress, patch); ctx.save(); };

  const display = el('section', 'card settings-section');
  display.append(
    el('h2', null, 'Giao diện'),
    segmented('Chế độ màu', [['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']],
      progress.local.theme, (v) => { applyTheme(v); local({ theme: v }); }),
  );

  const sound = el('section', 'card settings-section');
  sound.append(
    el('h2', null, 'Phát âm'),
    segmented('Giọng đọc', [['en-US', 'Anh – Mỹ'], ['en-GB', 'Anh – Anh']],
      progress.local.voice, (v) => local({ voice: v })),
    segmented('Tốc độ đọc', [[0.75, 'Chậm'], [0.9, 'Bình thường']],
      progress.local.rate, (v) => local({ rate: v })),
  );
  const autoLabel = el('label', 'switch-row');
  const auto = el('input');
  auto.type = 'checkbox';
  auto.checked = !!progress.local.autoSpeak;
  auto.addEventListener('change', () => local({ autoSpeak: auto.checked }));
  autoLabel.append(el('span', null, 'Tự đọc khi thẻ hiện'), auto);
  sound.append(autoLabel);
  if (ctx.speech.supported) {
    const listenLabel = el('label', 'switch-row');
    const listen = el('input');
    listen.type = 'checkbox';
    listen.checked = progress.local.listenInStudy !== false;
    listen.addEventListener('change', () => local({ listenInStudy: listen.checked }));
    listenLabel.append(el('span', null, 'Dùng nghe và gõ khi ôn'), listen);
    sound.append(listenLabel);

    const test = el('button', 'btn', '🔊  Nghe thử');
    test.type = 'button';
    test.addEventListener('click', () => ctx.speech.speak(SAMPLE));
    sound.append(test);
  }

  const study = el('section', 'card settings-section');
  const val = el('output', 'stepper-value', String(progress.shared.newPerDay));
  const dec = el('button', 'btn btn-icon', '−');
  const inc = el('button', 'btn btn-icon', '+');
  dec.type = inc.type = 'button';
  dec.setAttribute('aria-label', 'Giảm số từ mới mỗi ngày');
  inc.setAttribute('aria-label', 'Tăng số từ mới mỗi ngày');
  function setN(n) {
    n = Math.max(5, Math.min(20, n));
    val.textContent = String(n);
    dec.disabled = n <= 5;
    inc.disabled = n >= 20;
    if (n !== progress.shared.newPerDay) {
      setShared(progress, { newPerDay: n });
      ctx.save();
    }
  }
  dec.addEventListener('click', () => setN(progress.shared.newPerDay - 1));
  inc.addEventListener('click', () => setN(progress.shared.newPerDay + 1));
  dec.disabled = progress.shared.newPerDay <= 5;
  inc.disabled = progress.shared.newPerDay >= 20;
  const stepper = el('div', 'stepper');
  const nid = 'newperday-label';
  const nlab = el('div', 'setting-label', 'Số từ mới mỗi ngày (5–20)');
  nlab.id = nid;
  val.setAttribute('aria-labelledby', nid);
  stepper.append(dec, val, inc);
  stepper.setAttribute('role', 'group');
  stepper.setAttribute('aria-labelledby', nid);
  study.append(
    el('h2', null, 'Học tập'), nlab, stepper,
    segmented('Trình độ bắt đầu', [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']],
      progress.shared.startLevel, (v) => { setShared(progress, { startLevel: v }); ctx.save(); }),
    el('p', 'setting-note', 'Từ mới lấy từ trình độ này trở lên (A1 dành cho người mới bắt đầu). Từ đã học vẫn được ôn bình thường.'),
  );

  const danger = el('section', 'card settings-section');
  const reset = el('button', 'btn btn-danger', 'Xóa toàn bộ tiến độ');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    if (!confirm('Xóa toàn bộ tiến độ học của bạn?')) return;
    if (!confirm('Xác nhận lần cuối: việc này không thể hoàn tác. Bạn vẫn muốn xóa?')) return;
    resetProgress(progress);
    ctx.save();
    ctx.toast('Đã xóa toàn bộ tiến độ.');
    ctx.navigate('#/');
  });
  danger.append(el('h2', null, 'Dữ liệu'), reset);

  screen.append(top, display, sound, study, disabledSection('Đồng bộ'), transferSection(progress, ctx), danger);
  root.replaceChildren(screen);
}
