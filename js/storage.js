import { todayKey, nowStamp } from './dates.js';
import { applyAnswer } from './srs.js';

export const KEY = 'tuvung.v1';

const CORRUPT_NOTICE = 'Dữ liệu tiến độ bị lỗi nên đã được cất riêng; app bắt đầu lại từ đầu.';

export const STORAGE_BLOCKED_NOTICE = 'Trình duyệt đang chặn lưu dữ liệu, nên tiến độ sẽ mất khi đóng trang. Hãy tắt duyệt riêng tư hoặc cho phép trang web lưu dữ liệu.';

const CORRUPT_PREFIX = `${KEY}.corrupt-`;

// Kho tạm trong bộ nhớ, dùng khi localStorage bị chặn (tiến độ mất khi đóng trang).
export function createMemoryStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

// Đã có bản sao lưu y hệt chưa? (tránh thêm khóa mới mỗi lần nạp lại)
function hasBackupOf(store, raw) {
  try {
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (typeof k === 'string' && k.startsWith(CORRUPT_PREFIX) && store.getItem(k) === raw) return true;
    }
  } catch { /* không duyệt được thì cứ ghi */ }
  return false;
}

const defaultShared = () => ({ newPerDay: 10, startLevel: 'A1', updatedAt: null });
const defaultLocal = () => ({
  theme: 'auto', voice: 'en-US', rate: 0.9, autoSpeak: false, listenInStudy: true,
  syncUrl: null, lastSyncAt: null, lastExportAt: null,
  weekCheck: { lastDoneDay: null, since: null, answered: [] },
});

function newDeviceId() {
  const bytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(bytes);
  return 'd-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function createEmptyProgress(deviceId = newDeviceId()) {
  return {
    schema: 1, deviceId, resetAt: null, words: {}, days: {},
    shared: defaultShared(), local: defaultLocal(),
  };
}

function fillDefaults(p) {
  if (typeof p.deviceId !== 'string' || !p.deviceId) p.deviceId = newDeviceId();
  if (!isPlainObject(p.words)) p.words = {};
  if (!isPlainObject(p.days)) p.days = {};
  p.shared = { ...defaultShared(), ...(isPlainObject(p.shared) ? p.shared : {}) };
  p.local = { ...defaultLocal(), ...(isPlainObject(p.local) ? p.local : {}) };
  if (p.resetAt === undefined) p.resetAt = null;
  if (p.schema === undefined) p.schema = 1;
  return p;
}

export function loadProgress(store = globalThis.localStorage) {
  let raw;
  try {
    raw = store.getItem(KEY);
  } catch {
    return { progress: createEmptyProgress(), notice: STORAGE_BLOCKED_NOTICE };
  }
  if (raw === null || raw === undefined) return { progress: createEmptyProgress(), notice: null };
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = undefined;
  }
  if (!isPlainObject(parsed)) {
    try {
      if (!hasBackupOf(store, raw)) {
        let stamp = Date.now();
        while (store.getItem(`${CORRUPT_PREFIX}${stamp}`) !== null) stamp += 1; // không đè bản sao lưu khác cùng mili giây
        store.setItem(`${CORRUPT_PREFIX}${stamp}`, raw);
      }
    } catch { /* backup is best effort */ }
    return { progress: createEmptyProgress(), notice: CORRUPT_NOTICE };
  }
  return { progress: fillDefaults(parsed), notice: null };
}

// Thay nội dung của target bằng source nhưng giữ nguyên chính object target
// (các màn hình giữ tham chiếu tới ctx.progress).
export function replaceContents(target, source) {
  for (const k of Object.keys(target)) delete target[k];
  return Object.assign(target, source);
}

export function saveProgress(progress, store = globalThis.localStorage) {
  try {
    store.setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function recordAnswer(progress, wordId, remembered, now = new Date()) {
  const today = todayKey(now);
  const isNew = !Object.hasOwn(progress.words, wordId);
  progress.words[wordId] = applyAnswer(progress.words[wordId], remembered, today, nowStamp(now));
  const day = (progress.days[today] ??= {});
  const counts = (day[progress.deviceId] ??= { reviewed: 0, new: 0 });
  counts[isNew ? 'new' : 'reviewed'] += 1;
}

export function resetProgress(progress, now = new Date()) {
  progress.words = {};
  progress.days = {};
  progress.resetAt = nowStamp(now);
  progress.local.weekCheck = { lastDoneDay: null, since: null, answered: [] };
}

export function setShared(progress, patch, now = new Date()) {
  Object.assign(progress.shared, patch, { updatedAt: nowStamp(now) });
}

export function setLocal(progress, patch) {
  Object.assign(progress.local, patch);
}
