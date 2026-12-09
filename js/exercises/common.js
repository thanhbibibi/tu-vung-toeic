export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

export function speakerBtn(label, text, speech) {
  const b = el('button', 'btn btn-ghost btn-icon speak-btn', '🔊');
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    speech.speak(text);
  });
  return b;
}

export function revealNode(word, speech) {
  const canSpeak = !!(speech && speech.supported);
  const box = el('div', 'reveal-box card');
  const head = el('div', 'reveal-head');
  const info = el('div', 'reveal-title');
  info.append(el('strong', 'reveal-word', word.word));
  if (word.ipa) info.append(el('span', 'reveal-ipa', word.ipa));
  head.append(info);
  if (canSpeak) head.append(speakerBtn('Đọc từ', word.word, speech));
  box.append(head, el('p', 'reveal-meaning', word.meaning));
  return box;
}

export function nextButton(onNext) {
  const node = el('button', 'btn btn-primary', 'Tiếp');
  node.type = 'button';
  let done = false;

  function cleanup() {
    document.removeEventListener('keydown', onKey);
  }

  function fire() {
    if (done) return;
    done = true;
    node.disabled = true;
    cleanup();
    onNext();
  }

  function onKey(e) {
    if (done || e.repeat || e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable]')) {
      if (!t.disabled) return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      fire();
    }
  }

  node.addEventListener('click', fire);
  document.addEventListener('keydown', onKey);
  return { node, cleanup };
}
