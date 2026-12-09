import { blankSentence, pickDistractors, shuffle } from './pick.js';
import { el, speakerBtn, revealNode, nextButton } from './common.js';
import { mountQuiz } from './quiz.js';

export function mountCloze(host, word, {
  deck,
  speech,
  autoSpeak = false,
  rng = Math.random,
  onAnswer,
  onNext,
}) {
  const parts = blankSentence(word.example, word.word);
  if (!parts) {
    return mountQuiz(host, word, {
      deck, direction: 'en', speech, autoSpeak, rng, onAnswer, onNext,
    });
  }

  const canSpeak = !!(speech && speech.supported);

  const prompt = el('div', 'exercise-prompt cloze-prompt card');
  const sentenceRow = el('div', 'cloze-sentence-row');
  const sentenceP = el('p', 'cloze-sentence');
  sentenceP.append(parts.before, el('span', 'cloze-blank', '____'), parts.after);
  sentenceRow.append(sentenceP);
  prompt.append(sentenceRow);
  if (word.exampleVi) prompt.append(el('p', 'card-example-vi', word.exampleVi));

  const distractors = pickDistractors(word, deck, { count: 3, by: 'word', rng });
  const options = shuffle([word, ...distractors], rng);
  const correctIdx = options.findIndex((o) => o.id === word.id);

  const list = el('div', 'quiz-options');
  const buttons = options.map((opt, idx) => {
    const b = el('button', 'btn quiz-option');
    b.type = 'button';
    b.append(
      el('span', 'quiz-num', String(idx + 1)),
      el('span', 'quiz-text', opt.word),
    );
    b.addEventListener('click', () => choose(idx));
    list.append(b);
    return b;
  });

  host.replaceChildren(prompt, list);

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

    sentenceP.replaceChildren(parts.before, el('strong', null, parts.answer), parts.after);
    if (canSpeak) sentenceRow.append(speakerBtn('Đọc câu ví dụ', word.example, speech));

    const next = nextButton(onNext);
    stopNext = next.cleanup;
    host.append(revealNode(word, speech), next.node);

    if (autoSpeak && canSpeak) speech.speak(word.word);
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
