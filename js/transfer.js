// Xuất / nhập tiến độ: logic thuần, chạy được cả trong Node (không đụng DOM khi import).
import { mergeProgress } from './merge.js';
import { replaceContents } from './storage.js';
import { LEVELS } from './data.js';
import { todayKey, nowStamp, addDays } from './dates.js';

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const ERR_NOT_JSON = 'File không đọc được: không phải dữ liệu JSON.';
const ERR_NOT_EXPORT = 'File này không phải bản xuất tiến độ của app Từ vựng TOEIC.';
const ERR_NEWER = 'File được tạo bởi phiên bản app mới hơn. Hãy tải lại app rồi thử lại.';

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isParseableDate = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));
// Mốc thời gian hiển thị được bằng formatDayVi: đọc được và bắt đầu bằng YYYY-MM-DD.
const isStamp = (v) => isParseableDate(v) && DAY_RE.test(v.slice(0, 10));
const instant = (v) => (isParseableDate(v) ? Date.parse(v) : -Infinity);

export function exportFileName(now = new Date()) {
  return `tien-do-tuvung-${todayKey(now)}.json`;
}

export function buildExport(progress, now = new Date()) {
  const { schema, deviceId, resetAt, words, days, shared } = progress;
  const text = JSON.stringify({
    app: 'tuvung',
    format: 1,
    exportedAt: nowStamp(now),
    progress: { schema, deviceId, resetAt, words, days, shared },
  }, null, 2);
  return { filename: exportFileName(now), text };
}

function validWord(r) {
  return isPlainObject(r)
    && Number.isInteger(r.box) && r.box >= 1 && r.box <= 6
    && typeof r.due === 'string' && DAY_RE.test(r.due)
    && isParseableDate(r.lastAt);
}

function cleanDays(days) {
  const out = {};
  if (!isPlainObject(days)) return out;
  for (const [day, devices] of Object.entries(days)) {
    if (!DAY_RE.test(day) || !isPlainObject(devices)) continue;
    out[day] = {};
    for (const [dev, counts] of Object.entries(devices)) {
      if (!isPlainObject(counts)) continue;
      out[day][dev] = {};
      for (const [k, v] of Object.entries(counts)) {
        out[day][dev][k] = typeof v === 'number' && Number.isFinite(v) ? v : 0;
      }
    }
  }
  return out;
}

export function parseImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: ERR_NOT_JSON };
  }
  if (!isPlainObject(data) || data.app !== 'tuvung' || typeof data.format !== 'number'
      || !isPlainObject(data.progress) || !isPlainObject(data.progress.words)) {
    return { ok: false, error: ERR_NOT_EXPORT };
  }
  if (data.format > 1) return { ok: false, error: ERR_NEWER };

  const src = data.progress;
  const words = {};
  let skipped = 0;
  for (const [id, r] of Object.entries(src.words)) {
    if (validWord(r)) words[id] = r;
    else skipped++;
  }
  const s = src.shared;
  const shared = isPlainObject(s) && Number.isInteger(s.newPerDay) && s.newPerDay >= 5 && s.newPerDay <= 20
    ? {
      newPerDay: s.newPerDay,
      startLevel: LEVELS.includes(s.startLevel) ? s.startLevel : 'A1',
      updatedAt: isParseableDate(s.updatedAt) ? s.updatedAt : null,
    }
    : { newPerDay: 10, startLevel: 'A1', updatedAt: null };

  return {
    ok: true,
    progress: {
      schema: 1,
      deviceId: typeof src.deviceId === 'string' ? src.deviceId : 'import',
      resetAt: isParseableDate(src.resetAt) ? src.resetAt : null,
      words,
      days: cleanDays(src.days),
      shared,
    },
    exportedAt: isStamp(data.exportedAt) ? data.exportedAt : null,
    wordCount: Object.keys(words).length,
    skipped,
  };
}

// Xem trước kết quả gộp, không đổi gì trên máy này (mergeProgress không sửa đầu vào).
// added: từ mới với máy này; updated: từ đã có nhưng bản ghi đổi;
// removed: từ của máy này bị bỏ vì lần "Xóa toàn bộ tiến độ" muộn hơn (thường do file mang tới);
// blockedByLocalReset: số từ trong file bị bỏ vì máy này đã xóa tiến độ sau lần học các từ đó.
export function previewMerge(mine, incoming) {
  const merged = mergeProgress(mine, incoming);
  const before = mine.words ?? {};
  const after = merged.words;
  let added = 0;
  let updated = 0;
  let removed = 0;
  for (const id of Object.keys(after)) {
    if (!Object.hasOwn(before, id)) added++;
    else if (JSON.stringify(before[id]) !== JSON.stringify(after[id])) updated++;
  }
  for (const id of Object.keys(before)) {
    if (!Object.hasOwn(after, id)) removed++;
  }
  let blockedByLocalReset = 0;
  if (instant(mine.resetAt) > instant(incoming.resetAt)) {
    for (const id of Object.keys(incoming.words ?? {})) {
      if (!Object.hasOwn(after, id)) blockedByLocalReset++;
    }
  }
  return { merged, resetAt: merged.resetAt, added, updated, removed, blockedByLocalReset };
}

// Gộp bản nhập vào target (giữ nguyên object target). changed = số từ khác đi.
export function mergeInto(target, incoming) {
  const { merged, ...summary } = previewMerge(target, incoming);
  replaceContents(target, merged);
  return { changed: summary.added + summary.updated + summary.removed, ...summary };
}

const dayPart = (stamp) => (isStamp(stamp) ? ` ngày ${formatDayVi(stamp)}` : '');

// Hộp xác nhận đầu tiên khi nhập file.
export function importConfirmText({ exportedAt, wordCount }) {
  const head = exportedAt
    ? `File xuất ngày ${formatDayVi(exportedAt)}, có ${wordCount} từ đã học.`
    : `File có ${wordCount} từ đã học.`;
  return `${head}\nGộp vào tiến độ trên máy này? Mỗi từ sẽ giữ lần học gần nhất.`;
}

// Hộp xác nhận thứ hai, chỉ khi gộp sẽ xóa từ trên máy này; null nếu không cần.
export function importResetWarning({ removed, resetAt }) {
  if (!removed) return null;
  return `File này có lần "Xóa toàn bộ tiến độ"${dayPart(resetAt)}. `
    + `Gộp vào sẽ xóa ${removed} từ bạn học trước lần xóa đó trên máy này, cùng số liệu các ngày trước đó. Vẫn gộp?`;
}

// Thông báo sau khi gộp, theo kết quả của mergeInto.
export function importResultText({ added, updated, removed, blockedByLocalReset, resetAt }) {
  const parts = [];
  if (added) parts.push(`${added} từ mới`);
  if (updated) parts.push(`${updated} từ cập nhật`);
  if (removed) parts.push(`${removed} từ bị xóa theo lần xóa tiến độ`);
  const localReset = `lần bạn xóa toàn bộ tiến độ${dayPart(resetAt)} trên máy này`;
  if (!parts.length) {
    return blockedByLocalReset
      ? `Không có gì để gộp: ${blockedByLocalReset} từ trong file đều được học trước ${localReset}.`
      : 'Không có gì mới để gộp: mọi từ trong file đã có trên máy này.';
  }
  const done = `Đã gộp: ${parts.join(', ')}.`;
  return blockedByLocalReset
    ? `${done} ${blockedByLocalReset} từ khác trong file được học trước ${localReset} nên không được gộp.`
    : done;
}

export function needsBackupReminder(progress, today) {
  if (progress.local.syncUrl || Object.keys(progress.words).length === 0) return false;
  let anchor;
  if (progress.local.lastExportAt) {
    anchor = progress.local.lastExportAt.slice(0, 10);
  } else {
    const keys = Object.keys(progress.days).sort();
    if (keys.length === 0) return false;
    anchor = keys[0];
  }
  return addDays(anchor, 7) <= today;
}

export function formatDayVi(stampOrDay) {
  const [y, m, d] = stampOrDay.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

// Chỉ chạy trên trình duyệt; chạm vào navigator/document khi được gọi.
// Bảng chia sẻ chỉ dùng trên máy cảm ứng (iPhone/iPad); máy tính (kể cả Safari trên Mac) tải file xuống.
export async function shareOrDownload({ filename, text }) {
  const file = new File([text], filename, { type: 'application/json' });
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Tiến độ Từ vựng TOEIC' });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // iOS hỏi "Tải xuống?" trước khi tải: giữ URL đủ lâu để lần chạm sau vẫn tải được.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'downloaded';
}
