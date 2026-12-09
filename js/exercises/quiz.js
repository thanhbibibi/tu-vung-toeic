import { POS_VI } from '../data.js';
import { pickDistractors, shuffle } from './pick.js';
import { el, speakerBtn, revealNode, nextButton } from './common.js';

export function mountQuiz(host, word, {
  deck,
  direction = 'en',
  speech,
  autoSpeak = false,
  rng = Math.random,
  onAnswer,
  onNext,
}) {
  const canSpeak = !!(speech && speech.supported);
  const isEn = direction === 'en';
  const field = isEn ? 'meaning' : 'word';

  const prompt = el('div', 'exercise-prompt card');
  if (isEn) {
    const head = el('div', 'card-head');
    head.append(el('h2', 'card-word', word.word));
    if (canSpeak) head.append(speakerBtn('Đọc từ', word.word, speech));
    prompt.append(head);
    if (word.ipa) prompt.append(el('p', 'card-ipa', word.ipa));
    prompt.append(el('p', 'card-pos', POS_VI[word.pos] || word.pos));
  } else {
    prompt.append(
      el('h2', 'card-meaning', word.meaning),
      el('p', 'card-pos', POS_VI[word.pos] || word.pos),
    );
  }

  const distractors = pickDistractors(word, deck, { count: 3, by: field, rng });
  const options = shuffle([word, ...distractors], rng);
  const correctIdx = options.findIndex((o) => o.id === word.id);

  const list = el('div', 'quiz-options');
  const buttons = options.map((opt, idx) => {
    const b = el('button', 'btn quiz-option');
    b.type = 'button';
    b.append(
      el('span', 'quiz-num', String(idx + 1)),
      el('span', 'quiz-text', opt[field]),
    );
    b.addEventListener('click', () => choose(idx));
    list.append(b);
    return b;
  });

  host.replaceChildren(prompt, list);
  if (isEn && autoSpeak && canSpeak) speech.speak(word.word);

  let answered = false;
  let stopNext = null;

  function choose(idx) {
    if (answered) return;
    answered = true;
    for (const b of buttons) b.disabled = true;
    if (correctIdx >= 0) buttons[correctIdx].classList.add('is-correct');
    if (idx !== correctIdx && buttons[idx]) buttons[idx].classList.add('is-wrong');

    const correct = idx === correctIdx;
    onAnswer(correct);

    const next = nextButton(onNext);
    stopNext = next.cleanup;
    host.append(revealNode(word, speech), next.node);

    if (!isEn && autoSpeak && canSpeak) speech.speak(word.word);
  }

  function onKey(e) {
    if (answered || e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      if (idx < buttons.length) {
        e.preventDefault();
        choose(idx);
      }
    }
  }

  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('keydown', onKey);
    if (stopNext) {
      stopNext();
      stopNext = null;
    }
  };
}
