import { recordAnswer } from './storage.js';
import { addDays, todayKey } from './dates.js';

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNullOrString = (v) => v === null || typeof v === 'string';

export function defaultWeekCheck() {
  return { lastDoneDay: null, since: null, answered: [] };
}

export function weekCheckState(progress) {
  if (!isPlainObject(progress.local)) progress.local = {};
  const wc = progress.local.weekCheck;
  if (
    !isPlainObject(wc)
    || !Array.isArray(wc.answered)
    || !isNullOrString(wc.lastDoneDay)
    || !isNullOrString(wc.since)
  ) {
    progress.local.weekCheck = defaultWeekCheck();
  }
  return progress.local.weekCheck;
}

export function earliestFirstDay(progress) {
  const words = isPlainObject(progress.words) ? progress.words : {};
  let min = null;
  for (const rec of Object.values(words)) {
    if (isPlainObject(rec) && typeof rec.firstDay === 'string' && rec.firstDay) {
      if (min === null || rec.firstDay < min) min = rec.firstDay;
    }
  }
  return min;
}

export function checkSince(progress, today) {
  const wc = weekCheckState(progress);
  return wc.since ?? wc.lastDoneDay ?? earliestFirstDay(progress) ?? today;
}

export function checkWordIds(progress, wordIds, today) {
  const wc = weekCheckState(progress);
  const since = checkSince(progress, today);
  const done = new Set(
    wc.answered.filter((a) => isPlainObject(a) && typeof a.id === 'string').map((a) => a.id),
  );
  const words = isPlainObject(progress.words) ? progress.words : {};
  return wordIds.filter((id) => {
    if (done.has(id)) return false;
    const rec = words[id];
    return !!(isPlainObject(rec) && typeof rec.firstDay === 'string' && rec.firstDay && rec.firstDay >= since);
  });
}

export function checkResult(progress) {
  const { answered } = weekCheckState(progress);
  let remembered = 0;
  const forgotIds = [];
  for (const a of answered) {
    if (!isPlainObject(a) || typeof a.id !== 'string') continue;
    if (a.ok) remembered++;
    else forgotIds.push(a.id);
  }
  return { total: remembered + forgotIds.length, remembered, forgotIds };
}

export function recordCheck(progress, id, ok, now = new Date()) {
  const wc = weekCheckState(progress);
  if (wc.since === null) {
    wc.since = checkSince(progress, todayKey(now));
  }
  if (wc.answered.some((a) => isPlainObject(a) && a.id === id)) return;
  wc.answered.push({ id, ok: !!ok });
  if (!ok) {
    recordAnswer(progress, id, false, now);
  }
}

export function finishCheck(progress, today) {
  const wc = weekCheckState(progress);
  wc.lastDoneDay = today;
  wc.since = null;
  wc.answered = [];
}

export function isCheckDue(progress, wordIds, today) {
  const wc = weekCheckState(progress);
  const ref = wc.lastDoneDay ?? earliestFirstDay(progress);
  if (!ref) return false;
  return today >= addDays(ref, 7) && checkWordIds(progress, wordIds, today).length > 0;
}

export function checkKind(index, canListen) {
  return canListen && index % 2 === 0 ? 'listen' : 'cloze';
}
