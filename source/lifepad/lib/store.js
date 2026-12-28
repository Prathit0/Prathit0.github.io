// Everything LifePad knows, kept in this browser only.
import { iso, plus, words } from './read';
import { GLOW_KEY, V4_KEY, blankV4, fromV4, looksV3, looksV4, migrateV3, readV3 } from './old';

const KEY = 'lifepad_v5';
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export const today = () => iso(new Date());
export const blank = () => ({ v: 5, items: [], ticks: {}, own: [], did: {}, small: { goals: ['body', 'mind'], minutes: 10, event: 'none', date: '', start: today(), swaps: {} }, budget: 0, learnt: {}, moods: {}, focus: null, hours: [] });
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// One bad row in a backup must not be able to break the page.
export function clean(o) {
  const b = blank(), str = (v, n = 4000) => (typeof v === 'string' ? v.slice(0, n) : ''), date = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : null);
  const rep = (r) => (isObj(r) && ['day', 'week', 'month', 'year'].includes(r.u) ? { u: r.u, n: Math.max(1, Math.min(60, +r.n || 1)), ...(Array.isArray(r.d) && r.d.length ? { d: r.d.filter((x) => x >= 0 && x < 7) } : {}), ...(+r.dom ? { dom: Math.min(31, +r.dom) } : {}) } : null);
  b.items = (Array.isArray(o.items) ? o.items : []).filter((x) => isObj(x) && ['do', 'pay', 'note'].includes(x.k)).map((x) => ({
    id: str(x.id, 60) || uid(), k: x.k, text: str(x.text), at: +x.at || Date.now(),
    ...(x.k === 'do' ? { on: date(x.on), time: /^\d\d:\d\d$/.test(x.time) ? x.time : '', rep: rep(x.rep), amt: +x.amt > 0 ? +x.amt : null, cat: str(x.cat, 20) || 'other', done: date(x.done) } : {}),
    ...(x.k === 'pay' ? { amt: +x.amt || 0, in: !!x.in, cat: str(x.cat, 20) || 'other', on: date(x.on) || today(), ref: str(x.ref, 12) } : {}),
    ...(x.k === 'note' ? { list: Array.isArray(x.list) ? x.list.filter(isObj).map((y) => ({ t: str(y.t, 400), d: !!y.d })) : null } : {}),
  }));
  const days = (v, f) => Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter(([d, l]) => date(d) && Array.isArray(l)).map(([d, l]) => [d, l.filter(f)]));
  b.ticks = days(o.ticks, (x) => typeof x === 'string'); b.did = days(o.did, (x) => isObj(x) && typeof x.text === 'string');
  b.own = (Array.isArray(o.own) ? o.own : []).filter((x) => isObj(x) && typeof x.name === 'string').map((x) => ({ id: str(x.id, 60) || uid(), name: str(x.name, 200) }));
  const s = isObj(o.small) ? o.small : {}; b.small = { ...b.small, goals: Array.isArray(s.goals) ? s.goals.filter((g) => ['body', 'skin', 'style', 'mind', 'voice'].includes(g)) : b.small.goals, minutes: [6, 10, 15, 25].includes(s.minutes) ? s.minutes : 10, event: ['none', 'interview', 'wedding', 'stage'].includes(s.event) ? s.event : 'none', date: date(s.date) || '', start: date(s.start) || today(), swaps: isObj(s.swaps) ? s.swaps : {} };
  b.budget = Math.max(0, +o.budget || 0); b.learnt = Object.fromEntries(Object.entries(isObj(o.learnt) ? o.learnt : {}).filter(([, v]) => typeof v === 'string')); b.moods = isObj(o.moods) ? o.moods : {};
  b.focus = isObj(o.focus) && +o.focus.start && +o.focus.mins ? { text: str(o.focus.text, 200), mins: Math.min(240, +o.focus.mins), start: +o.focus.start } : null;
  b.hours = (Array.isArray(o.hours) ? o.hours : []).filter((x) => isObj(x) && date(x.on) && +x.mins > 0).map((x) => ({ on: x.on, h: Math.min(23, Math.max(0, +x.h || 0)), mins: Math.min(300, +x.mins), got: Math.min(1, Math.max(0, +x.got || 0)), text: str(x.text, 200) }));
  return b;
}
const fromGlow = (g, d) => { if (g?.start && Array.isArray(g.goals) && g.goals.length) { d.small = { ...d.small, goals: g.goals, minutes: g.minutes || 10, event: g.event || 'none', date: g.date || '', start: g.start, swaps: g.swaps || {} }; Object.entries(g.done || {}).forEach(([day, l]) => { d.ticks[day] = [...new Set([...(d.ticks[day] || []), ...l])]; }); } return d; };
export function merge(d, more) {
  const by = (a, b) => { const have = new Set(a.map((x) => x.id)); return [...a, ...b.filter((x) => !have.has(x.id))]; };
  const ticks = { ...d.ticks }; Object.entries(more.ticks || {}).forEach(([k, l]) => { ticks[k] = [...new Set([...(ticks[k] || []), ...l])]; });
  return clean({ ...d, items: by(d.items, more.items || []), own: by(d.own, more.own || []), ticks, did: { ...(more.did || {}), ...d.did }, learnt: { ...(more.learnt || {}), ...d.learnt }, budget: d.budget || more.budget || 0, hours: [...(d.hours || []), ...(more.hours || []).filter((x) => !(d.hours || []).some((y) => y.on === x.on && y.h === x.h && y.text === x.text))], moods: { ...(more.moods || {}), ...d.moods } });
}
// Old repeating reminders often carry the date they began on, so they are moved to their next day.
const v4 = (o) => { const r = fromV4({ ...blankV4(), ...o }), now = today(); r.items = r.items.map((x) => { if (!x.rep || !x.on || x.on >= now) return x; let on = x.on, n = 0; while (on < now && n++ < 20000) on = next(x.rep, on); return { ...x, on }; }); return r; };
export function open() {
  const now = read(KEY); if (now?.v === 5) return { d: clean(now), brought: 0 };
  let old = read(V4_KEY); const v3 = readV3(), glow = read(GLOW_KEY);
  if (v3) old = migrateV3(v3, { ...blankV4(), ...(old || {}) });
  let d = blank(); if (old) d = merge(d, clean({ ...d, ...v4(old) })); if (d.own.length && !glow) d.small.goals = [];
  if (glow) d = fromGlow(glow, d);
  return { d, brought: d.items.length + d.own.length };
}
export const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };
export function fromFile(text, d) { // a backup from this LifePad or any earlier one
  const o = JSON.parse(text);
  if (o?.v === 5) return merge(d, clean(o));
  if (looksV3(o)) return merge(d, clean({ ...blank(), ...v4(migrateV3(o, blankV4())) }));
  if (looksV4(o)) return merge(d, clean({ ...blank(), ...v4(o) }));
  return null;
}

/* ---------- repeating things ---------- */
const len = (y, m) => new Date(y, m + 1, 0).getDate();
export function next(rep, from) {
  const d = new Date(from + 'T12:00:00');
  if (rep.u === 'day') return plus(from, rep.n);
  if (rep.u === 'week') { const days = rep.d?.length ? rep.d : [d.getDay()]; let x = from; do { x = plus(x, 1); if (new Date(x + 'T12:00:00').getDay() === 1 && rep.n > 1) x = plus(x, 7 * (rep.n - 1)); } while (!days.includes(new Date(x + 'T12:00:00').getDay())); return x; }
  if (rep.u === 'month') { const m = d.getMonth() + rep.n, y = d.getFullYear() + Math.floor(m / 12), mm = m % 12; return iso(new Date(y, mm, Math.min(rep.dom || d.getDate(), len(y, mm)), 12)); }
  const y = d.getFullYear() + rep.n; return iso(new Date(y, d.getMonth(), Math.min(d.getDate(), len(y, d.getMonth())), 12));
}
export function finish(d, id, now = today()) {
  const it = d.items.find((x) => x.id === id); if (!it) return d;
  let items = d.items.map((x) => { if (x.id !== id) return x; if (!x.rep) return { ...x, done: now }; let on = next(x.rep, x.on || now); while (on <= now) on = next(x.rep, on); return { ...x, on }; });
  if (it.amt) items = [{ id: uid(), k: 'pay', text: it.text.replace(/^pay\s+/i, '').replace(/^./, (c) => c.toUpperCase()), amt: it.amt, in: false, cat: it.cat || 'other', on: now, at: Date.now(), ref: '' }, ...items];
  return { ...d, items, did: { ...d.did, [now]: [...(d.did[now] || []), { id, text: it.text }] } };
}

/* ---------- money ---------- */
export function money(d, now = today(), month = now.slice(0, 7)) {
  const [y, m] = month.split('-').map(Number), end = `${month}-${String(len(y, m - 1)).padStart(2, '0')}`;
  const pays = d.items.filter((x) => x.k === 'pay' && x.on.startsWith(month)), sum = (l) => l.reduce((a, x) => a + x.amt, 0);
  const out = pays.filter((x) => !x.in), spent = sum(out), got = sum(pays.filter((x) => x.in));
  let due = 0; const bills = [];
  d.items.forEach((x) => { if (x.k !== 'do' || !x.amt || x.done || !x.on || x.on > end) return; let on = x.on, n = 0; while (on <= end && n < 31) { n++; if (!x.rep) break; on = next(x.rep, on); } due += n * x.amt; bills.push({ ...x, n }); });
  const days = month === now.slice(0, 7) ? len(y, m - 1) - Number(now.slice(8)) + 1 : 0, spentToday = sum(out.filter((x) => x.on === now));
  const left = d.budget - spent - due, share = days ? (left + spentToday) / days : 0;
  return { pays, out, spent, got, due, bills, days, left, spentToday, todayLeft: Math.floor(share - spentToday) };
}
// The payments made again and again, offered as one tap.
export function usual(d, now = today()) {
  const from = plus(now, -45), n = {};
  d.items.forEach((x) => { if (x.k === 'pay' && !x.in && x.on >= from && x.amt < 5000) { const k = `${x.text.toLowerCase()}|${x.amt}`; (n[k] ||= { c: 0, x }).c++; } });
  return Object.values(n).filter((v) => v.c > 1).sort((a, b) => b.c - a.c).slice(0, 4).map((v) => v.x);
}
export function find(d, q) {
  const w = words(q).filter((x) => x.length > 1); if (!w.length || q.length < 3) return [];
  return d.items.filter((x) => { const t = words(`${x.text} ${(x.list || []).map((y) => y.t).join(' ')}`).join(' '); return w.every((y) => t.includes(y)); }).slice(0, 3);
}

/* ---------- files out ---------- */
export function give(name, body, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
export function sheet(d) { // for Excel; a leading = + - @ is made harmless
  const q = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  return '\ufeff' + [['Date', 'What', 'Kind', 'Amount', 'In or out'], ...d.items.filter((x) => x.k === 'pay').sort((a, b) => (a.on < b.on ? 1 : -1)).map((x) => [x.on, x.text, x.cat, x.amt, x.in ? 'in' : 'out'])].map((r) => r.map(q).join(',')).join('\r\n');
}
const stamp = (on, time, add = 0) => { const [h, m] = (time || '09:00').split(':').map(Number), g = new Date(on + 'T12:00:00'); g.setHours(h, m + add, 0, 0); return iso(g).replace(/-/g, '') + 'T' + String(g.getHours()).padStart(2, '0') + String(g.getMinutes()).padStart(2, '0') + '00'; };
const rule = (r) => `FREQ=${{ day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY', year: 'YEARLY' }[r.u]}${r.n > 1 ? `;INTERVAL=${r.n}` : ''}${r.u === 'week' && r.d ? `;BYDAY=${r.d.map((x) => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][x]).join(',')}` : ''}${r.u === 'month' && r.dom ? `;BYMONTHDAY=${r.dom}` : ''}`;
export const google = (x) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: x.text, dates: `${stamp(x.on, x.time)}/${stamp(x.on, x.time, 15)}`, ...(x.rep ? { recur: `RRULE:${rule(x.rep)}` } : {}) })}`;
export const calendar = (x) => { const esc = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LifePad//EN', 'BEGIN:VEVENT', `UID:${x.id}@lifepad`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${stamp(x.on, x.time)}`, `DTEND:${stamp(x.on, x.time, 15)}`, `SUMMARY:${esc(x.text)}`, ...(x.rep ? [`RRULE:${rule(x.rep)}`] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(x.text)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); };

/* ---------- time spent on one thing, from the older Hourly Target Tracker ---------- */
export function focused(d, now = today()) {
  const from = plus(now, -6), week = d.hours.filter((x) => x.on >= from && x.on <= now).reduce((a, x) => a + x.mins, 0), by = {};
  d.hours.filter((x) => x.on >= plus(now, -41)).forEach((x) => { const b = (by[Math.floor(x.h / 2) * 2] ||= [0, 0]); b[0] += x.got; b[1]++; });
  const best = Object.entries(by).filter(([, [, n]]) => n >= 3).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1] || b[1][1] - a[1][1])[0];
  return { week, best: best && Object.values(by).reduce((a, x) => a + x[1], 0) >= 6 ? { h: +best[0], rate: Math.round((best[1][0] / best[1][1]) * 100), n: best[1][1] } : null };
}
