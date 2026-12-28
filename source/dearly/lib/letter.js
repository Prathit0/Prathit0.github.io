import { from64, pack, to64, unpack } from './link.js';
// A sealed letter: { v, k: paper, to, from, i: ink, st: stamp, d: open on, m: sealed on, L: [{ t: moment, b: body, s: hidden line }] }.
// With a secret word, L is locked with AES-GCM (PBKDF2, 600,000 rounds) and only the moments stay readable.
export const PAPERS = { inland: 'Inland blue', card: 'Postcard', air: 'Airmail' };
export const INKS = [['#1b2f7c', 'Blue'], ['#1c1b1f', 'Black'], ['#0c5b3f', 'Green'], ['#8a1f4b', 'Wine']];
export const MOMENTS = ['you miss home', 'it’s your birthday', 'you can’t sleep', 'the exam is tomorrow', 'you’re angry with me', 'you got the job', 'you need to laugh', 'we haven’t talked in a while'];
export const word = (w) => String(w || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const page = (x) => ({ t: str(x?.t, 60), b: str(x?.b, 12000), s: str(x?.s, 200) });
export const DATE = /^\d{4}-\d\d-\d\d$/;
export function clean(o) {
  if (!o || typeof o !== 'object' || !(Array.isArray(o.L) || typeof o.e === 'string')) return null;
  const st = o.st && typeof o.st === 'object' && typeof o.st.b === 'string' && /^[0-7]{2816}$/.test(o.st.b) ? { b: o.st.b } : { p: str(o.st?.p, 12) };
  return { k: PAPERS[o.k] ? o.k : 'inland', to: str(o.to, 40), from: str(o.from, 40), i: INKS[o.i] ? o.i : 0, st, d: DATE.test(o.d) ? o.d : '', m: DATE.test(o.m) ? o.m : '', h: str(o.h, 100), ...(o.e ? { e: o.e, T: (Array.isArray(o.T) ? o.T : []).slice(0, 12).map((t) => str(t, 60)) } : { L: o.L.slice(0, 12).map(page) }) };
}
async function key(w, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(word(w)), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
export async function seal(l, w) {
  if (!w) return pack({ v: 3, ...l });
  const { L, ...open } = l, salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(w, salt), new TextEncoder().encode(await pack(L)))), all = new Uint8Array(28 + ct.length);
  all.set(salt); all.set(iv, 16); all.set(ct, 28);
  return pack({ v: 3, ...open, T: L.map((x) => x.t), e: to64(all) });
}
export const read = async (hash) => clean(await unpack(hash));
export async function unlock(l, w) { try { const u = from64(l.e), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(16, 28) }, await key(w, u.slice(0, 16)), u.slice(28)), L = await unpack(new TextDecoder().decode(p)); return Array.isArray(L) ? L.slice(0, 12).map(page) : null; } catch { return null; } }
export async function mark(hash) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(hash))); return to64(d.slice(0, 9)); }

const DAY = 864e5, at = (iso) => new Date(`${iso}T12:00:00Z`);
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const days = (a, b) => Math.round((at(b) - at(a)) / DAY);
export const say = (iso, y = true) => at(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' });
export function ics(l, url) { const e = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,'), d = l.d.replace(/-/g, ''), n = new Date(at(l.d).getTime() + DAY).toISOString().slice(0, 10).replace(/-/g, ''), b = new TextEncoder(), fold = (x) => { const out = []; let c = ''; for (const ch of x) { if (b.encode(c + ch).length > (out.length ? 73 : 74)) { out.push(c); c = ''; } c += ch; } out.push(c); return out.join('\r\n '); }; return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dearly//EN', 'BEGIN:VEVENT', `UID:${d}-${Math.random().toString(36).slice(2)}@dearly`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${e(l.from ? `Open the letter from ${l.from}` : 'Open your letter')}`, `DESCRIPTION:${e(url)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:A letter is waiting', 'TRIGGER:PT8H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'; }
