export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function exerciseFor(rec, { canListen = false } = {}) {
  if (!rec || typeof rec.box !== 'number') return 'flip';
  if (rec.box <= 2) return 'quiz-en';
  if (rec.box === 3) return 'quiz-vi';
  if (rec.box === 4) return 'cloze';
  return canListen ? 'listen' : 'cloze';
}

const normField = (w, by) => String((w && w[by]) ?? '').trim().toLowerCase();

export function pickDistractors(word, deck, { count = 3, by = 'word', rng = Math.random } = {}) {
  if (!word || !deck || count <= 0) return [];
  const all = Array.isArray(deck.sets)
    ? deck.sets.flatMap((s) => s.words)
    : deck.byId ? [...deck.byId.values()] : [];

  const others = all.filter((w) => w && w.id !== word.id);
  const tiers = [
    others.filter((w) => w.setId === word.setId && w.pos === word.pos),
    others.filter((w) => w.setId === word.setId && w.pos !== word.pos),
    others.filter((w) => w.setId !== word.setId && w.level === word.level),
    others.filter((w) => w.setId !== word.setId && w.level !== word.level),
  ];

  const seen = new Set([normField(word, by)]);
  const out = [];

  for (const tier of tiers) {
    if (out.length >= count) break;
    for (const candidate of shuffle(tier, rng)) {
      if (out.length >= count) break;
      const key = normField(candidate, by);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(candidate);
    }
  }
  return out;
}

export function blankSentence(sentence, word) {
  if (typeof sentence !== 'string' || !sentence || typeof word !== 'string' || !word.trim()) {
    return null;
  }
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`(^|[^\\p{L}\\p{N}])(${escaped})(?![\\p{L}\\p{N}])`, 'iu').exec(sentence);
  if (!m) return null;
  const start = m.index + m[1].length;
  const end = start + m[2].length;
  return {
    before: sentence.slice(0, start),
    answer: sentence.slice(start, end),
    after: sentence.slice(end),
  };
}

const normTyped = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

export function checkTyped(input, word) {
  const a = normTyped(input);
  const b = normTyped(word);
  return a.length > 0 && b.length > 0 && a === b;
}
