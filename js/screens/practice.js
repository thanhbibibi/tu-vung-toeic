import { Session } from '../session.js';
import { setLabel } from '../data.js';
import { shuffle } from '../exercises/pick.js';
import { el } from '../exercises/common.js';
import { mountExercise } from '../exercises/index.js';

export function render(root, ctx, params = []) {
  const set = ctx.deck.sets.find((s) => s.id === params[0]);
  if (!set) { ctx.navigate('#/'); return; }

  const screen = el('div', 'screen study');
  root.replaceChildren(screen);
  let stopKeys = null;

  function stop() { if (stopKeys) { stopKeys(); stopKeys = null; } }

  function headerNode() {
    const top = el('header', 'topbar');
    const back = el('a', 'btn btn-ghost btn-icon', '✕');
    back.href = '#/';
    back.setAttribute('aria-label', 'Về trang chủ');
    top.append(back, el('h1', 'practice-title', setLabel(set)));
    return top;
  }

  function modeItem(label, { onClick, disabled = false, note = null } = {}) {
    const item = el('li');
    const b = el('button', 'btn mode-item');
    b.type = 'button';
    b.disabled = disabled;
    if (note) {
      b.append(el('span', null, label), el('span', 'mode-note', note));
    } else {
      b.textContent = label;
    }
    if (onClick) b.addEventListener('click', onClick);
    item.append(b);
    return item;
  }

  function showQuizDirections() {
    stop();
    const list = el('ul', 'mode-list');
    list.append(
      modeItem('Anh → Việt', { onClick: () => startRun('quiz-en') }),
      modeItem('Việt → Anh', { onClick: () => startRun('quiz-vi') }),
      modeItem('‹ Quay lại', { onClick: showChooser }),
    );
    screen.replaceChildren(
      headerNode(),
      el('p', 'practice-hint', 'Chọn dạng bài. Luyện tập không ảnh hưởng đến tiến độ học.'),
      list,
    );
  }

  function showChooser() {
    stop();
    const canSpeak = !!(ctx.speech && ctx.speech.supported);
    const list = el('ul', 'mode-list');
    list.append(
      modeItem('Lật thẻ', { onClick: () => startRun('flip') }),
      modeItem('Trắc nghiệm', { onClick: showQuizDirections }),
      modeItem('Điền từ', { onClick: () => startRun('cloze') }),
      canSpeak
        ? modeItem('Nghe và gõ', { onClick: () => startRun('listen') })
        : modeItem('Nghe và gõ', { disabled: true, note: 'Máy không hỗ trợ đọc' }),
    );
    screen.replaceChildren(
      headerNode(),
      el('p', 'practice-hint', 'Chọn dạng bài. Luyện tập không ảnh hưởng đến tiến độ học.'),
      list,
    );
  }

  function startRun(kind) {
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
      const { forgot } = session.summary();
      const total = session.total;
      const box = el('div', 'study-end card');
      box.append(
        el('h2', null, 'Xong bộ này 🎉'),
        el('p', 'study-summary', `Đúng ngay lần đầu: ${total - forgot}/${total}`),
      );
      const again = el('button', 'btn', 'Luyện lại');
      again.type = 'button';
      again.addEventListener('click', () => startRun(kind));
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
      stopKeys = mountExercise(kind, host, ctx.deck.byId.get(id), {
        deck: ctx.deck,
        speech: ctx.speech,
        autoSpeak: !!ctx.progress.local.autoSpeak,
        onAnswer(correct) {
          session.answer(correct); // chỉ trong phiên, không ghi tiến độ
        },
        onNext() {
          showCard();
        },
      });
    }
    showCard();
  }

  showChooser();
  return stop;
}
