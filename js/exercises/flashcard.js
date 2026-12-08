import { POS_VI } from '../data.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function speakerBtn(label, text, speech) {
  const b = el('button', 'btn btn-ghost btn-icon speak-btn', '🔊');
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    speech.speak(text);
  });
  return b;
}

// Tách câu quanh từ khóa (không phân biệt hoa thường, nguyên từ) và in đậm bằng <strong>.
function exampleNode(sentence, word) {
  const p = el('p', 'card-example');
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`(^|[^\\p{L}\\p{N}])(${escaped})(?![\\p{L}\\p{N}])`, 'iu').exec(sentence);
  if (!m) {
    p.textContent = sentence;
    return p;
  }
  const start = m.index + m[1].length;
  const end = start + m[2].length;
  p.append(sentence.slice(0, start));
  p.append(el('strong', null, sentence.slice(start, end)));
  p.append(sentence.slice(end));
  return p;
}

export function mountFlashcard(host, word, { onRate, speech, autoSpeak = false }) {
  const canSpeak = !!(speech && speech.supported);
  let flipped = false;

  const wrap = el('div', 'flashcard');
  const inner = el('div', 'flashcard-inner');
  inner.tabIndex = 0;
  inner.setAttribute('role', 'button');
  inner.setAttribute('aria-label', 'Thẻ từ vựng, chạm để lật');

  const front = el('div', 'flashcard-face flashcard-front card');
  const head = el('div', 'card-head');
  head.append(el('h2', 'card-word', word.word));
  if (canSpeak) head.append(speakerBtn('Đọc từ', word.word, speech));
  front.append(head);
  if (word.ipa) front.append(el('p', 'card-ipa', word.ipa));
  front.append(el('p', 'card-pos', POS_VI[word.pos] || word.pos));
  front.append(el('p', 'card-hint', '(chạm để lật)'));

  const back = el('div', 'flashcard-face flashcard-back card');
  back.append(el('h2', 'card-meaning', word.meaning));
  if (word.example) {
    const row = el('div', 'card-example-row');
    row.append(exampleNode(word.example, word.word));
    if (canSpeak) row.append(speakerBtn('Đọc câu ví dụ', word.example, speech));
    back.append(row);
    if (word.exampleVi) back.append(el('p', 'card-example-vi', word.exampleVi));
  }
  inner.append(front, back);
  wrap.append(inner);

  const actions = el('div', 'rate-row');
  const no = el('button', 'btn btn-rate btn-no', 'Chưa nhớ');
  const yes = el('button', 'btn btn-rate btn-yes', 'Đã nhớ');
  for (const b of [no, yes]) { b.type = 'button'; b.disabled = true; }
  actions.append(no, yes);

  host.replaceChildren(wrap, actions);

  function setFlipped(v) {
    flipped = v;
    wrap.classList.toggle('is-flipped', v);
    front.setAttribute('aria-hidden', String(v));
    back.setAttribute('aria-hidden', String(!v));
    front.inert = v;
    back.inert = !v;
    no.disabled = yes.disabled = !v;
  }
  setFlipped(false);
  if (autoSpeak && canSpeak) speech.speak(word.word);

  let rated = false;
  function rate(remembered) {
    if (!flipped || rated) return;
    rated = true;
    no.disabled = yes.disabled = true;
    onRate(remembered);
  }

  inner.addEventListener('click', () => { if (!rated) setFlipped(!flipped); });
  no.addEventListener('click', () => rate(false));
  yes.addEventListener('click', () => rate(true));

  function onKey(e) {
    if (e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      // Để nút đang focus tự xử lý phím của nó (tránh lật hai lần).
      if (t && t.closest && t.closest('button, a') ) return;
      e.preventDefault();
      if (!rated) setFlipped(!flipped);
    } else if (e.key === 'ArrowLeft') {
      if (flipped) { e.preventDefault(); rate(false); }
    } else if (e.key === 'ArrowRight') {
      if (flipped) { e.preventDefault(); rate(true); }
    }
  }
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
