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
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : null,
    wordCount: Object.keys(words).length,
    skipped,
  };
}

// Gộp bản nhập vào target (giữ nguyên object target). changed = số từ khác đi.
export function mergeInto(target, incoming) {
  const merged = mergeProgress(target, incoming);
  const ids = new Set([...Object.keys(target.words), ...Object.keys(merged.words)]);
  let changed = 0;
  for (const id of ids) {
    if (JSON.stringify(target.words[id]) !== JSON.stringify(merged.words[id])) changed++;
  }
  replaceContents(target, merged);
  return { changed };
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
export async function shareOrDownload({ filename, text }) {
  const file = new File([text], filename, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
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
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
