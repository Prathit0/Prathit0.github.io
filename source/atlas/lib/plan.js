// What a trip costs for you, and which places fit your days, month and money.
// Every figure comes from the guides (August 2026) and is for two people from Mumbai: [name, class, comfortable, premium].
// Class, first letter: p per person, r per room, v per car. Second letter: n grows with nights, f fixed, h half and half.
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WANTS = [['', 'anything'], ['beach', 'beaches'], ['hills', 'hills'], ['snow', 'snow and high mountains'], ['history', 'history'], ['city', 'a big city'], ['wild', 'wildlife and wild places'], ['water', 'lakes and backwaters']];

const round = (n) => n < 20000 ? Math.round(n / 500) * 500 : Math.round(n / 1000) * 1000;
const lakh = (n) => { const l = n / 1e5; return (l < 10 ? Math.round(l * 10) / 10 : Math.round(l)).toString(); };
export function rs(n) { n = Math.round(n); return n >= 1e5 ? `₹${lakh(n)} lakh` : `₹${n.toLocaleString('en-IN')}`; }
export function span([a, b]) { a = round(a); b = round(b); if (a === b) return rs(a); return a >= 1e5 && b >= 1e5 ? (lakh(a) === lakh(b) ? rs(a) : `₹${lakh(a)} to ${lakh(b)} lakh`) : `${rs(a)} to ${rs(b)}`; }

const heads = (k, n) => k === 'p' ? n / 2 : k === 'r' ? Math.ceil(n / 2) : n <= 3 ? 1 : n <= 6 ? 1.6 : Math.ceil(n / 6) * 1.6;
export function lines(p, nights, people, tier = 0) {
  const t = nights / p.n;
  return p.rows.map(([name, k, ...price]) => { const f = heads(k[0], people) * (k[1] === 'n' ? t : k[1] === 'h' ? 0.5 + 0.5 * t : 1); return [name, price[tier].map((v) => v * f), k]; });
}
export function cost(p, nights, people, tier = 0, month = 0) {
  const all = lines(p, nights, people, tier).reduce((s, [, v]) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
  if (!tier && month && p.off?.[0].includes(month)) { const full = lines(p, p.n, 2).reduce((s, [, v]) => [s[0] + v[0], s[1] + v[1]], [0, 0]); return all.map((v, i) => v * Math.min(1, p.off[1][i] / full[i])); }
  return all;
}
export const needs = (p) => p.ideal[0] + p.air;                                   // the shortest trip that is worth it, in days
export const nightsFor = (p, days) => Math.max(1, Math.min(days - 1 - p.air, Math.max(p.ideal[1], p.n)));

const best = (p, m) => { if (!m) return ''; for (let d = 1; d < 12; d++) for (const s of [1, -1]) { const i = (m - 1 + s * d + 12) % 12; if (p.mon[i] === 'b') return MONTHS[i]; } return ''; };
export function check(p, q) {
  const days = q.days, nights = nightsFor(p, Math.max(days, needs(p))), short = Math.max(0, needs(p) - days), mon = q.month ? p.mon[q.month - 1] : 'b';
  const range = cost(p, nights, q.people, 0, q.month), lean = p.lean && [p.lean[0] * q.people / 2, p.lean[1] * q.people / 2];
  const how = q.money >= range[1] ? 'easy' : q.money >= range[0] ? 'ok' : lean && q.money >= lean[0] ? 'lean' : '', gap = how ? 0 : Math.min(range[0], lean ? lean[0] : Infinity) - q.money;
  return { p, nights, short, mon, range, lean, how, gap, spare: Math.max(0, days - p.air - 1 - nights), swap: mon === 'x' ? best(p, q.month) : '' };
}
export function find(places, q) {
  const all = places.filter((p) => (!q.where || (q.where === 'in') === (p.land === 'India')) && (!q.want || p.want.includes(q.want)) && !(q.been || []).includes(p.id)).map((p) => check(p, q));
  const rank = (c) => c.p.score + (q.month && c.mon === 'b' ? 1.2 : 0) + ({ easy: 0.6, ok: 0.4, lean: 0 }[c.how] || 0) - Math.min(1.5, c.spare * 0.25) + (q.month && c.p.off?.[0].includes(q.month) ? -0.3 : 0);
  const fits = all.filter((c) => c.how && !c.short && c.mon !== 'x').sort((a, b) => rank(b) - rank(a) || a.p.name.localeCompare(b.p.name));
  // One thing missing, and not by much.
  const near = all.filter((c) => (c.how ? 0 : 1) + (c.short ? 1 : 0) + (c.mon === 'x' ? 1 : 0) === 1 && c.short <= 3 && c.gap <= q.money * 0.5).map((c) => [c.gap / Math.max(1, q.money) * 3 + c.short * 0.5 + (c.mon === 'x' ? 0.8 : 0) - c.p.score * 0.05, c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // Nothing within reach: the closest few, whatever they lack.
  if (!fits.length && !near.length) near.push(...all.filter((c) => !(c.how && !c.short && c.mon !== 'x')).sort((a, b) => (a.gap / 5000 + a.short + (a.mon === 'x' ? 2 : 0)) - (b.gap / 5000 + b.short + (b.mon === 'x' ? 2 : 0))).slice(0, 6));
  return { fits, near };
}
export const missing = (c) => [c.gap > 0 && `${rs(Math.max(500, round(c.gap)))} more`, c.short && `${c.short} more ${c.short === 1 ? 'day' : 'days'}`, c.mon === 'x' && `${c.gap || c.short ? '' : 'Go '}in ${c.swap}`].filter(Boolean).join(', ');
