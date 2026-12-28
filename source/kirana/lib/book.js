// The shop's book. Every entry says how much came or went, and how: c cash, u UPI, d on the khata.
// A person's balance is one number: above zero they owe the shop, below zero the shop owes them.
import { round, same, whois } from './read.js';
export const blank = () => ({ v: 1, lang: 'hi', shop: null, people: [], items: [], wants: [], days: {}, closed: {}, saved: '' });
export const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const date = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const gap = (a, b) => Math.round((date(b) - date(a)) / 864e5);
export const live = (d, on) => (d.days[on] || []).filter((e) => !e.x);
export const each = (d, fn) => { for (const on of Object.keys(d.days).sort()) for (const e of d.days[on]) if (!e.x) fn(e, on); };

export const onKhata = (e) => (e.k === 'sale' || e.k === 'old' ? e.d : e.k === 'got' ? -e.amt : e.k === 'buy' ? -e.d : e.k === 'paid' ? e.amt : e.k === 'owe' ? -e.amt : 0);
export const inDrawer = (e) => ({ sale: 1, got: 1, buy: -1, paid: -1, cost: -1, home: -1 }[e.k] || 0) * e.c + (e.k === 'open' || e.k === 'fix' ? e.amt : 0);

export function khata(d) {
  const by = new Map(d.people.map((p) => [p.id, { ...p, bal: 0, rows: [], open: [], sup: false }]));
  each(d, (e, on) => {
    const p = by.get(e.who); if (!p) return; const v = round(onKhata(e)); p.rows.push({ ...e, on, v }); p.bal = round(p.bal + v); if (e.k === 'buy' || (e.k === 'paid' && p.bal <= 0)) p.sup = true;
    // the oldest unpaid part, so a khata can say how long money has been waiting
    if (v > 0) p.open.push([on, v]); else for (let left = -v; left > 0.004 && p.open.length;) { const o = p.open[0], n = Math.min(o[1], left); o[1] = round(o[1] - n); left = round(left - n); if (o[1] < 0.005) p.open.shift(); }
    if (p.bal <= 0) p.open = [];
  });
  return [...by.values()].map(({ open, ...p }) => ({ ...p, since: p.bal > 0 && open[0] ? open[0][0] : '', last: p.rows.length ? p.rows[p.rows.length - 1].on : '' }));
}
export const drawer = (d) => { let n = 0; each(d, (e) => { n += inDrawer(e); }); return round(n); };
export function totals(list) { const t = { n: 0, sale: 0, cash: 0, upi: 0, due: 0, got: 0, buy: 0, cost: 0, home: 0 }; for (const e of list) { if (e.k === 'sale') { t.n++; t.sale += e.amt; t.cash += e.c; t.upi += e.u; t.due += e.d; } else if (t[e.k] !== undefined) t[e.k] += e.amt; if (e.k === 'got') t.upi += e.u; } for (const k in t) t[k] = round(t[k]); return t; }
export function month(d, ym) { const days = Object.keys(d.days).filter((x) => x.startsWith(ym)).sort(), t = totals(days.flatMap((x) => live(d, x))); return { ...t, left: round(t.sale - t.buy - t.cost), by: days.map((x) => [x, totals(live(d, x)).sale]) }; }

// Puts what the reader understood into the book, opening a khata for a new name.
export function add(d, list, t = Date.now()) {
  let people = d.people, items = d.items; const days = { ...d.days }, made = [];
  list.forEach((e, i) => {
    let who = ''; if (e.who) { const w = people.find((p) => p.id === e.who) || whois(e.who, people).one; if (w) who = w.id; else { who = uid(); people = [...people, { id: who, name: e.who.trim() }]; } }
    const row = { id: uid(), t: t + i, k: e.k, amt: e.amt, c: e.c || 0, u: e.u || 0, d: e.d || 0, ...(who && { who }), ...(e.what && { what: e.what }), ...(e.cat && { cat: e.cat }) };
    const on = e.on || iso(new Date(t)); days[on] = [...(days[on] || []), row]; made.push({ ...row, on });
    if (e.k === 'sale' && e.what) items = items.map((x) => (e.what.split(', ').some((w) => same(w, x.name)) ? { ...x, n: (x.n || 0) + 1 } : x));
  });
  return [{ ...d, people, items, days }, made];
}
export const change = (d, on, id, patch) => ({ ...d, days: { ...d.days, [on]: d.days[on].map((e) => (e.id === id ? { ...e, ...patch } : e)) } });
// Counting the drawer: the first count sets the starting cash, a later one records the difference.
export function close(d, count, why, on, t = Date.now()) { const should = drawer(d), diff = round(count - should), first = !Object.keys(d.closed).length, day = d.days[on] || []; return { ...d, closed: { ...d.closed, [on]: { count, diff: first ? 0 : diff } }, days: diff ? { ...d.days, [on]: [...day, { id: uid(), t, k: first ? 'open' : 'fix', amt: diff, c: 0, u: 0, d: 0, ...(why && { what: why }) }] } : d.days }; }

const str = (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''), num = (x) => (Number.isFinite(+x) ? round(+x) : 0), arr = (x) => (Array.isArray(x) ? x : []), KINDS = 'sale got paid buy cost home old owe open fix'.split(' ');
// Reads a saved file or an older copy, and keeps only what makes sense.
export function clean(o) {
  if (!o || typeof o !== 'object' || !o.days || typeof o.days !== 'object') return null; const b = blank();
  b.lang = o.lang === 'en' ? 'en' : 'hi'; b.shop = o.shop && typeof o.shop === 'object' && str(o.shop.name, 60) ? { name: str(o.shop.name, 60), upi: str(o.shop.upi, 80), phone: str(o.shop.phone, 15) } : null; b.saved = str(o.saved, 10); if (o.sample === true) b.sample = true;
  b.people = arr(o.people).filter((p) => p && str(p.id, 20) && str(p.name, 60)).map((p) => ({ id: str(p.id, 20), name: str(p.name, 60), ...(str(p.phone, 15) && { phone: str(p.phone, 15) }), ...(num(p.limit) > 0 && { limit: num(p.limit) }) }));
  b.items = arr(o.items).filter((p) => p && str(p.name, 60)).map((p) => ({ id: str(p.id, 20) || uid(), name: str(p.name, 60), price: num(p.price), n: num(p.n), ...(p.shop === false && { shop: false }) })); b.wants = arr(o.wants).filter((p) => p && str(p.text, 80)).map((p) => ({ id: str(p.id, 20) || uid(), text: str(p.text, 80), done: Boolean(p.done) }));
  for (const [on, list] of Object.entries(o.days)) if (/^\d{4}-\d\d-\d\d$/.test(on)) { const rows = arr(list).filter((e) => e && KINDS.includes(e.k) && Number.isFinite(+e.amt)).map((e) => ({ id: str(e.id, 20) || uid(), t: num(e.t), k: e.k, amt: num(e.amt), c: num(e.c), u: num(e.u), d: num(e.d), ...(str(e.who, 20) && { who: str(e.who, 20) }), ...(str(e.what, 200) && { what: str(e.what, 200) }), ...(str(e.cat, 12) && { cat: str(e.cat, 12) }), ...(e.x && { x: 1 }) })); if (rows.length) b.days[on] = rows; }
  for (const [on, c] of Object.entries(o.closed || {})) if (/^\d{4}-\d\d-\d\d$/.test(on) && c) b.closed[on] = { count: num(c.count), diff: num(c.diff) };
  return b;
}
// Brings a saved file into a book that already has entries: nothing is lost and nothing comes twice.
export function merge(a, b) { const days = { ...a.days }; for (const [on, l] of Object.entries(b.days)) { const has = new Map((days[on] || []).map((e) => [e.id, e])); l.forEach((e) => { const h = has.get(e.id); has.set(e.id, h ? { ...e, ...h, ...((e.x || h.x) && { x: 1 }) } : e); }); days[on] = [...has.values()].sort((x, y) => x.t - y.t); } const by = (x, y) => [...x, ...y.filter((q) => !x.some((p) => p.id === q.id))]; return { ...a, shop: a.shop ? { name: a.shop.name, upi: a.shop.upi || b.shop?.upi || '', phone: a.shop.phone || b.shop?.phone || '' } : b.shop, people: by(a.people, b.people), items: by(a.items, b.items.filter((q) => !a.items.some((p) => same(p.name, q.name)))), wants: by(a.wants, b.wants), days, closed: { ...b.closed, ...a.closed } }; }
export function csv(d) { const q = (x) => `"${String(x ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`, name = new Map(d.people.map((p) => [p.id, p.name])), out = [['Date', 'Time', 'Type', 'Name', 'Details', 'Amount', 'Cash', 'UPI', 'Khata'].join(',')]; each(d, (e, on) => { const t = new Date(e.t); out.push([on, `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`, e.k, q(name.get(e.who)), q(e.what), e.amt, e.c, e.u, e.d].join(',')); }); return '\ufeff' + out.join('\r\n'); }
