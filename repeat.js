// 重複行程：把一筆「重複」的行程展開成實際會出現的每一天。
// 欄位：d 開始日、e 結束日、h 開始時間、h2 結束時間、rp 重複方式、wd 星期幾（"135"）、ru 重複到哪天、x 排除的日子
const D = s => { const [a, b, c] = s.split('-'); return Date.UTC(+a, b - 1, +c); }, DAY = 864e5;
const iso = t => new Date(t).toISOString().slice(0, 10);
export const addDays = (s, n) => iso(D(s) + n * DAY);
export const span = (a, b) => Math.round((D(b) - D(a)) / DAY);
const wday = s => new Date(D(s)).getUTCDay();
export function hits(e, s) { // s 這天是不是這個行程的開始日
  if (!e.rp) return s == e.d;
  if (s < e.d || (e.ru && s > e.ru) || (e.x || []).includes(s)) return false;
  const [y, m, d] = s.split('-').map(Number), [, m0, d0] = e.d.split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const week = () => String(e.wd || wday(e.d)).includes(wday(s));
  if (e.rp == 'day') return true;
  if (e.rp == 'week') return week();
  if (e.rp == 'week2') return week() && Math.round((D(s) - wday(s) * DAY - D(e.d) + wday(e.d) * DAY) / DAY / 7) % 2 == 0;
  if (e.rp == 'month') return d == Math.min(d0, last); // 沒有 31 號的月份算最後一天
  if (e.rp == 'year') return m == m0 && d == Math.min(d0, last);
  return false;
}
export function expand(list, from, to) {
  const out = [];
  for (const e of list) {
    const n = Math.max(0, span(e.d, e.e || e.d));
    if (!e.rp) { if (e.d <= to && addDays(e.d, n) >= from) out.push({ ...e, o: e.d }); continue; }
    let s = addDays(from, -n); if (s < e.d) s = e.d;
    for (; s <= to; s = addDays(s, 1)) if (hits(e, s)) out.push({ ...e, d: s, e: addDays(s, n), o: s });
  }
  return out.sort((a, b) => (a.d + (a.h || '')) < (b.d + (b.h || '')) ? -1 : 1);
}
