import { setLabel, newWordIds } from '../data.js';
import { computeStats } from '../srs.js';
import { todayKey } from '../dates.js';
import { needsBackupReminder } from '../transfer.js';
import { weekCheckState, checkWordIds, isCheckDue } from '../weekcheck.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function stat(num, label, extra) {
  const s = el('div', 'stat card' + (extra ? ' ' + extra : ''));
  s.append(el('span', 'stat-num', String(num)), el('span', 'stat-label', label));
  return s;
}

export function render(root, ctx) {
  const { deck, progress } = ctx;
  const today = todayKey();
  const st = computeStats(deck.wordIds, progress, today, newWordIds(deck, progress.shared.startLevel));

  const screen = el('div', 'screen');

  const top = el('header', 'topbar');
  top.append(el('h1', null, 'Từ vựng TOEIC'));
  const gear = el('a', 'btn btn-ghost btn-icon', '⚙︎');
  gear.href = '#/settings';
  gear.setAttribute('aria-label', 'Cài đặt');
  top.append(gear);

  const stats = el('section', 'stats');
  stats.setAttribute('aria-label', 'Tiến độ hôm nay');
  stats.append(
    stat(st.due, 'cần ôn'),
    stat(st.fresh, 'từ mới'),
    stat(st.streak, 'ngày liên tiếp', 'stat-streak'),
    stat(st.mastered, 'đã thuộc'),
  );

  const go = el('a', 'btn btn-primary', '▶  Học hôm nay');
  go.href = '#/study';

  const checkCount = checkWordIds(progress, deck.wordIds, today).length;
  const inProgress = weekCheckState(progress).since !== null && checkCount > 0;
  const due = !inProgress && isCheckDue(progress, deck.wordIds, today);
  const checkBtn = el('a', 'btn btn-check' + (inProgress || due ? ' btn-check-due' : ''));
  checkBtn.href = '#/check';
  let checkSub;
  if (inProgress) checkSub = `Làm tiếp · còn ${checkCount} từ`;
  else if (due) checkSub = `Đến lúc kiểm tra rồi · ${checkCount} từ`;
  else checkSub = `${checkCount} từ`;
  checkBtn.append(
    el('span', null, '📝  Kiểm tra tuần'),
    el('span', 'check-sub', checkSub),
  );

  const title = el('h2', 'section-title', 'Luyện tập');
  const list = el('ul', 'set-list');
  for (const set of deck.sets) {
    const total = set.words.length;
    const learned = set.words.filter((w) => progress.words[w.id]).length;
    const li = el('li');
    const a = el('a', 'set-item card');
    a.href = '#/practice/' + encodeURIComponent(set.id);
    a.append(el('div', 'set-name', setLabel(set)));
    const meta = el('div', 'set-meta');
    meta.append(el('span', null, `đã học ${learned}/${total}`));
    const bar = el('div', 'bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(total));
    bar.setAttribute('aria-valuenow', String(learned));
    const fill = el('span');
    fill.style.width = total ? `${Math.round((learned / total) * 100)}%` : '0%';
    bar.append(fill);
    meta.append(bar);
    a.append(meta);
    li.append(a);
    list.append(li);
  }

  screen.append(top, stats, go, checkBtn);
  if (needsBackupReminder(progress, today)) {
    const rem = el('a', 'backup-reminder', 'Đã hơn 7 ngày chưa sao lưu tiến độ. Chạm để xuất file.');
    rem.href = '#/settings';
    screen.append(rem);
  }
  screen.append(title, list);
  root.replaceChildren(screen);
}
