import { Session } from '../session.js';
import { setLabel } from '../data.js';
import { mountFlashcard } from '../exercises/flashcard.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// Fisher–Yates
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const COMING = ['Trắc nghiệm', 'Điền từ', 'Nghe và gõ'];

export function render(root, ctx, params = []) {
  const set = ctx.deck.sets.find((s) => s.id === params[0]);
  if (!set) { ctx.navigate('#/'); return; }

  const screen = el('div', 'screen study');
  root.replaceChildren(screen);
  let stopKeys = null;

  function stop() { if (stopKeys) { stopKeys(); stopKeys = null; } }

  function showChooser() {
    stop();
    const top = el('header', 'topbar');
    const back = el('a', 'btn btn-ghost btn-icon', '✕');
    back.href = '#/';
    back.setAttribute('aria-label', 'Về trang chủ');
    top.append(back, el('h1', 'practice-title', setLabel(set)));
    const list = el('ul', 'mode-list');
    const li = el('li');
    const flip = el('button', 'btn mode-item', 'Lật thẻ');
    flip.type = 'button';
    flip.addEventListener('click', startFlashcards);
    li.append(flip);
    list.append(li);
    for (const name of COMING) {
      const item = el('li');
      const b = el('button', 'btn mode-item');
      b.type = 'button';
      b.disabled = true;
      b.append(el('span', null, name), el('span', 'mode-note', 'Sắp có'));
      item.append(b);
      list.append(item);
    }
    screen.replaceChildren(top, el('p', 'practice-hint', 'Chọn dạng bài. Luyện tập không ảnh hưởng đến tiến độ học.'), list);
  }

  function startFlashcards() {
    const session = new Session(shuffle(set.words.map((w) => w.id)));
    const top = el('header', 'topbar');
    const close = el('a', 'btn btn-ghost btn-icon', '✕');
    close.href = '#/';
    close.setAttribute('aria-label', 'Thoát về trang chủ');
    const counter = el('span', 'study-counter');
    counter.setAttribute('aria-live', 'polite');
    top.append(close, counter);
    const host = el('div', 'study-card');
    screen.replaceChildren(top, host);

    function showEnd() {
      stop();
      top.hidden = true;
      const box = el('div', 'study-end card');
      box.append(el('h2', null, 'Xong bộ này 🎉'));
      const again = el('button', 'btn', 'Luyện lại');
      again.type = 'button';
      again.addEventListener('click', startFlashcards);
      const home = el('button', 'btn btn-primary', 'Về trang chủ');
      home.type = 'button';
      home.addEventListener('click', () => ctx.navigate('#/'));
      host.replaceChildren(box, again, home);
    }

    function showCard() {
      stop();
      const id = session.current();
      if (id === null) { showEnd(); return; }
      counter.textContent = `${session.position} / ${session.total}`;
      stopKeys = mountFlashcard(host, ctx.deck.byId.get(id), {
        speech: ctx.speech,
        autoSpeak: !!ctx.progress.local.autoSpeak,
        onRate(remembered) {
          session.answer(remembered); // chỉ trong phiên, không ghi tiến độ
          showCard();
        },
      });
    }
    showCard();
  }

  showChooser();
  return stop;
}
