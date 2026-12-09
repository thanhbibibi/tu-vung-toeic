import { Session } from '../session.js';
import { newWordIds } from '../data.js';
import { buildQueue, newRemainingToday } from '../srs.js';
import { recordAnswer } from '../storage.js';
import { todayKey } from '../dates.js';
import { el } from '../exercises/common.js';
import { exerciseFor } from '../exercises/pick.js';
import { mountExercise } from '../exercises/index.js';

const MORE_COUNT = 5;

function homeButton(ctx, label = 'Về trang chủ') {
  const b = el('button', 'btn btn-primary', label);
  b.type = 'button';
  b.addEventListener('click', () => ctx.navigate('#/'));
  return b;
}

export function render(root, ctx, params = []) {
  const { deck, progress } = ctx;
  const more = params[0] === 'more';
  const today = todayKey();

  const newIds = newWordIds(deck, progress.shared.startLevel);
  const { reviews, fresh } = buildQueue(
    deck.wordIds, progress, today, more ? MORE_COUNT : newRemainingToday(progress, today), newIds,
  );
  const ids = more ? fresh : [...reviews, ...fresh];
  const freshSet = new Set(fresh);
  // Để Back/tải lại không tạo thêm 5 từ mới nữa (replaceState không bắn hashchange).
  if (more) history.replaceState(null, '', '#/study');

  const screen = el('div', 'screen study');
  root.replaceChildren(screen);

  if (!ids.length) {
    const box = el('div', 'study-end card');
    box.append(el('h2', null, 'Hôm nay xong rồi 🎉'));
    box.append(el('p', null, 'Bạn đã ôn hết các từ đến hạn.'));
    screen.append(box);
    if (newIds.some((id) => !progress.words[id])) {
      const extra = el('a', 'btn btn-primary', `Học thêm ${MORE_COUNT} từ`);
      extra.href = '#/study/more';
      screen.append(extra);
    }
    const back = el('a', 'btn', 'Về trang chủ');
    back.href = '#/';
    screen.append(back);
    return;
  }

  const session = new Session(ids);
  const shown = new Set();
  let reviewed = 0;
  let newCount = 0;
  let stopKeys = null;

  const top = el('header', 'topbar');
  const close = el('a', 'btn btn-ghost btn-icon', '✕');
  close.href = '#/';
  close.setAttribute('aria-label', 'Thoát về trang chủ');
  const counter = el('span', 'study-counter');
  counter.setAttribute('aria-live', 'polite');
  top.append(close, counter);
  const host = el('div', 'study-card');
  screen.append(top, host);

  function showEnd() {
    const { forgot } = session.summary();
    top.hidden = true;
    const box = el('div', 'study-end card');
    box.append(el('h2', null, 'Xong phiên học 🎉'));
    box.append(el('p', 'study-summary', `Đã ôn ${reviewed} · Từ mới ${newCount} · Chưa nhớ ${forgot}`));
    host.replaceChildren(box, homeButton(ctx));
  }

  function showCard() {
    if (stopKeys) { stopKeys(); stopKeys = null; }
    const id = session.current();
    if (id === null) { showEnd(); return; }
    counter.textContent = `${session.position} / ${session.total}`;
    const canListen = !!(ctx.speech && ctx.speech.supported)
      && (!progress.local || progress.local.listenInStudy !== false);
    const kind = shown.has(id) ? 'flip' : exerciseFor(progress.words[id], { canListen });
    shown.add(id);
    const word = deck.byId.get(id);
    const autoSpeak = !!(progress.local && progress.local.autoSpeak);
    stopKeys = mountExercise(kind, host, word, {
      deck,
      speech: ctx.speech,
      autoSpeak,
      onAnswer(correct) {
        const res = session.answer(correct);
        if (res && res.first) {
          recordAnswer(progress, res.id, correct);
          ctx.save();
          if (freshSet.has(res.id)) newCount++; else reviewed++;
        }
      },
      onNext() {
        showCard();
      },
    });
  }

  showCard();
  return () => { if (stopKeys) { stopKeys(); stopKeys = null; } };
}
