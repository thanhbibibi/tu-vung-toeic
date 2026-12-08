import { addDays, computeStreak } from './dates.js';

export const INTERVALS = [1, 2, 4, 7, 14, 30];
export const MASTERED_BOX = 6;

export function applyAnswer(rec, remembered, today, stamp) {
  let box;
  if (!remembered) box = 1;
  else if (!rec) box = 2;
  else box = Math.min(rec.box + 1, MASTERED_BOX);
  return {
    box,
    due: addDays(today, INTERVALS[box - 1]),
    seen: (rec ? rec.seen : 0) + 1,
    wrong: (rec ? rec.wrong : 0) + (remembered ? 0 : 1),
    firstDay: rec ? rec.firstDay : today,
    lastAt: stamp,
  };
}

export function isDue(rec, today) {
  return rec.due <= today;
}

export function newDoneToday(progress, today) {
  const devices = progress.days[today] || {};
  return Object.values(devices).reduce((sum, d) => sum + (d.new || 0), 0);
}

export function newRemainingToday(progress, today) {
  return Math.max(0, progress.shared.newPerDay - newDoneToday(progress, today));
}

export function buildQueue(wordIds, progress, today, newLimit, newIds = wordIds) {
  const reviews = wordIds
    .filter((id) => progress.words[id] && isDue(progress.words[id], today))
    .sort((a, b) => {
      const ra = progress.words[a];
      const rb = progress.words[b];
      if (ra.due !== rb.due) return ra.due < rb.due ? -1 : 1;
      return ra.box - rb.box;
    });
  const fresh = newIds.filter((id) => !progress.words[id]).slice(0, newLimit);
  return { reviews, fresh };
}

export function computeStats(wordIds, progress, today, newIds = wordIds) {
  let due = 0;
  let mastered = 0;
  for (const id of wordIds) {
    const rec = progress.words[id];
    if (!rec) continue;
    if (isDue(rec, today)) due++;
    if (rec.box >= MASTERED_BOX) mastered++;
  }
  const unlearned = newIds.filter((id) => !progress.words[id]).length;
  const studied = new Set(
    Object.keys(progress.days).filter((day) => Object.keys(progress.days[day]).length > 0),
  );
  return {
    due,
    fresh: Math.min(newRemainingToday(progress, today), unlearned),
    streak: computeStreak(studied, today),
    mastered,
  };
}
