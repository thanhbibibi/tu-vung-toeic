// Tiện ích ngày/giờ theo múi giờ của máy (không dùng toISOString để tránh lệch ngày).

const pad = (n, width = 2) => String(n).padStart(width, '0');

function formatDay(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Ngày YYYY-MM-DD theo giờ máy.
export function todayKey(now = new Date()) {
  return formatDay(now);
}

// Cộng n ngày vào ngày YYYY-MM-DD. Dựng lúc 12:00 trưa để tránh lệch do giờ mùa hè.
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12);
  date.setDate(date.getDate() + n);
  return formatDay(date);
}

// Thời điểm ISO kèm múi giờ máy, ví dụ 2026-12-08T14:32:05.120+07:00.
export function nowStamp(now = new Date()) {
  const offsetMin = -now.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const local =
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
    `T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
  return `${local}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

// Số ngày học liên tiếp. Nếu hôm nay chưa học thì chuỗi tính từ hôm qua (chưa đứt).
export function computeStreak(studied, today) {
  let day = studied.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (studied.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}
