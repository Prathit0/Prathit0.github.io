// Keeps the book in the phone's own database, one record for each day, so the thousandth day saves as fast as the first.
import { blank, clean } from './book.js';
const NAME = 'smart_kirana_v2'; let opened, line;
const db = () => (opened ||= new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('book'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const run = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('book', mode), out = fn(t.objectStore('book')); t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error); }); };
const main = ({ days, ...rest }) => rest;

export async function load() {
  try { const out = await run('readonly', (s) => ({ k: s.getAllKeys(), v: s.getAll() })), o = { days: {} }; out.k.result.forEach((k, i) => { if (k === 'main') Object.assign(o, out.v.result[i]); else o.days[k] = out.v.result[i]; }); navigator.storage?.persist?.().catch(() => {}); return clean(o) || blank(); } catch { opened = null; }
  try { return clean(JSON.parse(localStorage.getItem(NAME))) || blank(); } catch { return blank(); }
}
// Writes only the days that changed. An entry made in another tab stays, unless this tab removed it.
export async function save(was, now) {
  const days = Object.keys({ ...was.days, ...now.days }).filter((on) => was.days[on] !== now.days[on]);
  try {
    await run('readwrite', (s) => { s.put(main(now), 'main'); for (const on of days) { const r = s.get(on); r.onsuccess = () => { const mine = now.days[on] || [], ids = new Set(mine.map((e) => e.id)), gone = new Set((was.days[on] || []).map((e) => e.id).filter((x) => !ids.has(x))), list = [...(r.result || []).filter((e) => !ids.has(e.id) && !gone.has(e.id)), ...mine].sort((a, b) => a.t - b.t); if (list.length) s.put(list, on); else s.delete(on); }; } });
    line?.postMessage('changed'); return true;
  } catch { try { localStorage.setItem(NAME, JSON.stringify(now)); return true; } catch { return false; } }
}
export function watch(fn) { if (typeof BroadcastChannel === 'undefined') return () => {}; line = new BroadcastChannel(NAME); line.onmessage = fn; return () => { line.close(); line = null; }; }
export async function wipe() { try { await run('readwrite', (s) => s.clear()); } catch { /* nothing was kept there */ } try { localStorage.removeItem(NAME); } catch { /* same */ } }
