import { Session } from '../session.js';
import { todayKey } from '../dates.js';
import { el, speakerBtn } from '../exercises/common.js';
import { shuffle } from '../exercises/pick.js';
import { mountExercise } from '../exercises/index.js';
import {
  weekCheckState,
  checkWordIds,
  checkResult,
  recordCheck,
  finishCheck,
  checkKind,
} from '../weekcheck.js';

function homeButton(ctx) {
  const b = el('button', 'btn btn-primary', 'Về trang chủ');
  b.type = 'button';
  b.addEventListener('click', () => ctx.navigate('#/'));
  return b;
}

function formatDayMonth(day) {
  const [, m, d] = String(day).slice(0, 10).split('-');
  return `${d}/${m}`;
}

export function render(root, ctx) {
  const { deck, progress } = ctx;
  const today = todayKey();
  const ids = checkWordIds(progress, deck.wordIds, today);

  const screen = el('div', 'screen study');
  root.replaceChildren(screen);

  function renderEnd(container) {
    const { total, remembered, forgotIds } = checkResult(progress);
    finishCheck(progress, todayKey());
    ctx.save();

    const pct = total ? Math.round((remembered * 100) / total) : 0;
    const canSpeak = !!(ctx.speech && ctx.speech.supported);
    const forgotWords = forgotIds.map((id) => deck.byId.get(id)).filter(Boolean);

    const box = el('div', 'study-end card');
    box.append(
      el('h2', null, 'Xong bài kiểm tra 🎉'),
      el('p', 'study-summary', `Nhớ ${remembered}/${total} (${pct}%)`),
    );
    if (forgotIds.length === 0) {
      box.append(el('p', null, 'Bạn nhớ hết rồi!'));
    }

    const nodes = [box];

    if (forgotWords.length > 0) {
      const sub = el('h2', 'section-title', 'Từ cần ôn lại');
      const list = el('ul', 'check-forgot');
      for (const w of forgotWords) {
        const item = el('li', 'check-forgot-item card');
        const info = el('div', 'check-forgot-info');
        info.append(
          el('strong', 'check-forgot-word', w.word),
          el('span', 'check-forgot-meaning', w.meaning),
        );
        item.append(info);
        if (canSpeak) item.append(speakerBtn('Đọc từ', w.word, ctx.speech));
        list.append(item);
      }
      const note = el('p', 'check-forgot-note', 'Các từ này sẽ quay lại trong Học hôm nay từ ngày mai.');
      nodes.push(sub, list, note);
    }

    nodes.push(homeButton(ctx));
    container.replaceChildren(...nodes);
  }

  if (!ids.length) {
    if (checkResult(progress).total > 0) {
      renderEnd(screen);
      return;
    }
    const wc = weekCheckState(progress);
    const msg = wc.lastDoneDay
      ? `Chưa có từ mới nào kể từ lần kiểm tra ngày ${formatDayMonth(wc.lastDoneDay)}.`
      : 'Các từ bạn học trong 7 ngày gần nhất sẽ có ở đây.';
    const box = el('div', 'study-end card');
    box.append(
      el('h2', null, 'Chưa có từ để kiểm tra'),
      el('p', 'study-summary', msg),
    );
    screen.append(box, homeButton(ctx));
    return;
  }

  const session = new Session(shuffle(ids));
  const kinds = new Map();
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
    if (stopKeys) { stopKeys(); stopKeys = null; }
    top.hidden = true;
    renderEnd(host);
  }

  function showCard() {
    if (stopKeys) { stopKeys(); stopKeys = null; }
    const id = session.current();
    if (id === null) { showEnd(); return; }
    counter.textContent = `${session.position} / ${session.total}`;
    const canListen = !!(ctx.speech && ctx.speech.supported)
      && (!progress.local || progress.local.listenInStudy !== false);
    let kind;
    if (kinds.has(id)) {
      kind = 'flip';
    } else {
      kind = checkKind(kinds.size, canListen);
      kinds.set(id, kind);
    }
    const word = deck.byId.get(id);
    const autoSpeak = !!(progress.local && progress.local.autoSpeak);
    stopKeys = mountExercise(kind, host, word, {
      deck,
      speech: ctx.speech,
      autoSpeak,
      onAnswer(correct) {
        const res = session.answer(correct);
        if (res && res.first) {
          recordCheck(progress, res.id, correct);
          ctx.save();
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
