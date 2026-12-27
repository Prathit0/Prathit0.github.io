import { AREAS, EVENTS } from '../data/actions.js';
const KEY = 'glowos_v2';
export const load = () => { try { const p = JSON.parse(localStorage.getItem(KEY)); return p && p.start && Array.isArray(p.goals) && p.done ? p : null; } catch { return null; } };
export const save = (p) => { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); return true; } catch { return false; } };
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return day(d); };
export const gap = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);

// The three actions for day n of a plan. The same day always gives the same three, unless the person swaps one.
export function actions(p, date) {
  const n = gap(p.start, date), week = Math.floor(n / 7), lead = p.date && gap(date, p.date) >= 0 ? EVENTS[p.event]?.[1] || [] : [];
  const order = [...lead, ...p.goals.filter((g) => !lead.includes(g))], swaps = p.swaps?.[date] || {}, out = [], seen = new Set();
  const areaOf = (slot) => order[(n + slot) % order.length];
  const pool = (area) => AREAS[area].list.map((a, i) => ({ id: `${area}.${i}`, area, name: a[0], mins: a[1], how: a[2], level: a[3], tool: a[4] })).filter((a) => a.level <= (week > 0 ? 2 : 1));
  // the fewest minutes the slots after this one can take, so an early long action never crowds them out
  const rest = (slot, used) => { let sum = 0; const u = new Set(used); for (let s = slot + 1; s < 3; s++) { const m = pool(areaOf(s)).filter((a) => !u.has(a.id)).sort((x, y) => x.mins - y.mins)[0]; u.add(m.id); sum += m.mins; } return sum; };
  let left = p.minutes;
  for (let slot = 0; slot < 3; slot++) {
    const list = pool(areaOf(slot)), from = Math.floor(n / order.length) + slot * 2 + week + (swaps[slot] || 0);
    const fits = Array.from(list, (_, k) => list[(from + k) % list.length]).filter((a) => !seen.has(a.id) && a.mins + rest(slot, [...seen, a.id]) <= left);
    const pick = fits[0] || list.filter((a) => !seen.has(a.id)).sort((x, y) => x.mins - y.mins)[0];
    seen.add(pick.id); left -= pick.mins; out.push(pick);
  }
  return out;
}
