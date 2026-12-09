import { checkTyped } from './pick.js';
import { el, revealNode, nextButton } from './common.js';

function isTouchDevice() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    if (window.matchMedia('(pointer: coarse)').matches) return true;
  }
  if (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) return true;
  return false;
}

export function mountListen(host, word, {
  speech,
  onAnswer,
  onNext,
  onCantHear,
}) {
  const canSpeak = !!(speech && speech.supported);

  const prompt = el('div', 'exercise-prompt listen-prompt card');
  const replayBtn = el('button', 'btn listen-replay', '🔊 Nghe lại');
  replayBtn.type = 'button';
  replayBtn.addEventListener('click', () => {
    if (canSpeak) speech.speak(word.word);
  });

  const input = el('input', 'listen-input');
  input.type = 'text';
  input.placeholder = 'Gõ từ tiếng Anh…';
  input.setAttribute('aria-label', 'Nhập từ bạn nghe được');
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocapitalize', 'none');
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('spellcheck', 'false');
  input.setAttribute('enterkeyhint', 'done');

  prompt.append(replayBtn, input);

  const controls = el('div', 'listen-controls');
  const checkBtn = el('button', 'btn btn-primary listen-check', 'Kiểm tra');
  checkBtn.type = 'button';

  const secondary = el('div', 'listen-secondary');
  const dontKnowBtn = el('button', 'btn listen-dont-know', 'Không biết');
  dontKnowBtn.type = 'button';
  const cantHearBtn = el('button', 'btn btn-ghost listen-cant-hear', 'Không nghe được');
  cantHearBtn.type = 'button';
  secondary.append(dontKnowBtn, cantHearBtn);

  controls.append(checkBtn, secondary);
  host.replaceChildren(prompt, controls);

  if (canSpeak) speech.speak(word.word);
  if (!isTouchDevice() && typeof input.focus === 'function') input.focus();

  let done = false;
  let stopNext = null;

  function lockInputs() {
    input.disabled = true;
    checkBtn.disabled = true;
    dontKnowBtn.disabled = true;
    cantHearBtn.disabled = true;
  }

  function finish(correct, showTyped) {
    if (done) return;
    done = true;
    const typed = input.value.trim();
    lockInputs();
    controls.hidden = true;

    onAnswer(correct);

    const verdictBox = el('div', `listen-result card ${correct ? 'is-correct' : 'is-wrong'}`);
    verdictBox.append(el('p', 'listen-verdict', correct ? 'Đúng rồi' : 'Chưa đúng'));
    if (!correct && showTyped && typed) {
      verdictBox.append(el('p', 'listen-typed', `Bạn gõ: ${typed}`));
    }

    const next = nextButton(onNext);
    stopNext = next.cleanup;
    host.append(verdictBox, revealNode(word, speech), next.node);
  }

  function submitTyped() {
    if (done) return;
    if (!input.value.trim()) return;
    finish(checkTyped(input.value, word.word), true);
  }

  checkBtn.addEventListener('click', submitTyped);
  dontKnowBtn.addEventListener('click', () => finish(false, Boolean(input.value.trim())));
  cantHearBtn.addEventListener('click', () => {
    if (done) return;
    done = true;
    lockInputs();
    if (onCantHear) onCantHear();
  });

  function onInputKey(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    e.stopPropagation();
    if (done || e.repeat) return;
    submitTyped();
  }

  input.addEventListener('keydown', onInputKey);

  return () => {
    input.removeEventListener('keydown', onInputKey);
    if (stopNext) {
      stopNext();
      stopNext = null;
    }
  };
}
