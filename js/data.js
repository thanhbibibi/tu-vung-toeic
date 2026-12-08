export const POS_VI = {
  noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ',
  preposition: 'giới từ', conjunction: 'liên từ', pronoun: 'đại từ',
  determiner: 'từ hạn định', phrase: 'cụm từ',
};

const SET_FIELDS = ['id', 'name', 'level'];
const WORD_FIELDS = ['id', 'word', 'ipa', 'pos', 'meaning', 'example', 'exampleVi'];

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const hasText = (v) => typeof v === 'string' && v.trim() !== '';
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Nguyên từ: hai bên không dính chữ cái hay chữ số. Không dùng \b vì \b hỏng
// khi `word` bắt đầu hoặc kết thúc bằng ký tự không phải chữ, ví dụ "a.m.".
// Phía trước dùng (?:^|[^A-Za-z0-9]) thay cho lookbehind (?<!…), vì Safari
// dưới 16.4 không hiểu lookbehind và new RegExp sẽ ném lỗi.
function containsWholeWord(text, word) {
  const re = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegExp(word)}(?![A-Za-z0-9])`, 'i');
  return re.test(text);
}

export function validateDeck(raw) {
  const warnings = [];
  const sets = [];
  const wordIds = [];
  const byId = new Map();

  if (!isPlainObject(raw) || !Array.isArray(raw.sets)) {
    warnings.push('Dữ liệu từ vựng không có mảng "sets".');
    return { deck: { sets, wordIds, byId }, warnings };
  }

  const seenSetIds = new Set();
  raw.sets.forEach((rawSet, i) => {
    const where = `Bộ thứ ${i + 1}`;
    if (!isPlainObject(rawSet)) {
      warnings.push(`${where}: không phải một đối tượng, bỏ qua.`);
      return;
    }
    for (const f of SET_FIELDS) {
      if (!hasText(rawSet[f])) warnings.push(`${where} (${rawSet.id ?? '?'}): thiếu trường "${f}".`);
    }
    if (hasText(rawSet.id)) {
      if (seenSetIds.has(rawSet.id)) warnings.push(`${where}: trùng mã bộ "${rawSet.id}".`);
      seenSetIds.add(rawSet.id);
    }

    const set = { id: rawSet.id, name: rawSet.name, level: rawSet.level, number: sets.length + 1, words: [] };
    sets.push(set);

    if (!Array.isArray(rawSet.words)) {
      warnings.push(`${where} (${rawSet.id ?? '?'}): thiếu mảng "words".`);
      return;
    }

    rawSet.words.forEach((rawWord, j) => {
      const at = `Bộ ${rawSet.id ?? i + 1}, từ thứ ${j + 1}`;
      if (!isPlainObject(rawWord)) {
        warnings.push(`${at}: không phải một đối tượng, bỏ qua.`);
        return;
      }
      if (!hasText(rawWord.id)) {
        warnings.push(`${at} ("${rawWord.word ?? '?'}"): thiếu trường "id", bỏ qua vì tiến độ gắn với id.`);
        return;
      }
      const label = `${at} (${rawWord.id})`;
      if (byId.has(rawWord.id)) {
        warnings.push(`${label}: trùng id "${rawWord.id}", bỏ bản sau, giữ bản đầu.`);
        return;
      }
      for (const f of WORD_FIELDS) {
        if (!hasText(rawWord[f])) warnings.push(`${label}: thiếu trường "${f}".`);
      }
      if (hasText(rawWord.pos) && !Object.hasOwn(POS_VI, rawWord.pos)) {
        warnings.push(`${label}: "pos" không hợp lệ: "${rawWord.pos}".`);
      }
      if (hasText(rawWord.word) && hasText(rawWord.example) && !containsWholeWord(rawWord.example, rawWord.word)) {
        warnings.push(`${label}: câu ví dụ không chứa nguyên từ "${rawWord.word}".`);
      }

      const w = { ...rawWord, setId: set.id };
      set.words.push(w);
      wordIds.push(w.id);
      byId.set(w.id, w);
    });
  });

  return { deck: { sets, wordIds, byId }, warnings };
}

export function setLabel(set) {
  return `Bộ ${set.number} · ${set.name} (${set.level})`;
}

export async function loadDeck(url = './data/words.json') {
  let res;
  try {
    res = await fetch(url, { cache: 'no-cache' });
  } catch (cause) {
    throw new Error('Không tải được dữ liệu từ vựng. Bạn kiểm tra kết nối mạng rồi thử lại nhé.', { cause });
  }
  if (!res.ok) {
    throw new Error(`Không tải được dữ liệu từ vựng (lỗi ${res.status}).`);
  }
  let raw;
  try {
    raw = await res.json();
  } catch (cause) {
    throw new Error('Tệp dữ liệu từ vựng bị lỗi định dạng nên không đọc được.', { cause });
  }
  const { deck, warnings } = validateDeck(raw);
  for (const w of warnings) console.warn(w);
  return deck;
}
