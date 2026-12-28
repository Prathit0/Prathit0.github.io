import { PAPERS } from '../data/papers';
const DAY = 864e5, at = (iso) => new Date(`${iso}T12:00:00Z`);
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const days = (a, b) => Math.round((at(b) - at(a)) / DAY);
export const say = (iso) => at(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const DATE = /^\d{4}-\d\d-\d\d$/;
// mine: { id: { have, no, till, hide, name, pics: [Blob] } }. Own papers have ids that start with "x".
export function wall(a, mine, now) {
  const std = PAPERS.filter((p) => p.need(a) && !mine[p.id]?.hide).map((p) => ({ id: p.id, name: p.name(a), by: p.by, date: p.date, ask: p.ask, sure: p.ok, about: p.about(a), docs: p.docs, go: p.go, src: p.src, due: p.due?.(now) || '', m: mine[p.id] || {} }));
  const own = Object.entries(mine).filter(([k, m]) => k[0] === 'x' && !m.hide).map(([id, m]) => ({ id, name: m.name, by: '', date: 'Valid until', about: '', docs: [], m, own: true }));
  return [...std, ...own].map((p) => { const till = p.m.till || (p.m.have ? p.due : ''), left = till ? days(now, till) : null; return { ...p, till, left, state: !p.m.have ? 'gap' : left === null ? 'on' : left < 0 ? 'late' : left <= 30 ? 'soon' : 'on' }; });
}
export const plate = (p) => p.state === 'gap' ? (p.ask ? 'Ask first' : 'Not here yet') : p.left === null ? 'On the wall' : p.left < 0 ? `${-p.left} ${p.left === -1 ? 'day' : 'days'} late` : p.left === 0 ? 'Today' : p.left <= 60 ? `${p.left} ${p.left === 1 ? 'day' : 'days'} left` : say(p.till);
export const order = (l) => { const r = { late: 0, soon: 1, gap: 2, on: 3 }; return [...l].sort((a, b) => r[a.state] - r[b.state] || (a.state === 'gap' ? (a.ask || 0) - (b.ask || 0) || (b.sure || 0) - (a.sure || 0) : (a.left ?? 1e6) - (b.left ?? 1e6))); };
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,'), day = (iso) => iso.replace(/-/g, '');
export function ics(list, place) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), b = new TextEncoder(), fold = (l) => { const out = []; let c = ''; for (const ch of l) { if (b.encode(c + ch).length > (out.length ? 73 : 74)) { out.push(c); c = ''; } c += ch; } out.push(c); return out.join('\r\n '); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LicenceStack//EN', ...list.filter((p) => p.till).flatMap((p) => ['BEGIN:VEVENT', `UID:${p.id}-${day(p.till)}@licencestack`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(p.till)}`, `DTEND;VALUE=DATE:${day(new Date(at(p.till).getTime() + DAY).toISOString().slice(0, 10))}`, `SUMMARY:${esc(`${p.name}: ${(p.date || 'valid until').toLowerCase()} today${place ? ` (${place})` : ''}`)}`, ...(p.m.no ? [`DESCRIPTION:${esc(`Number ${p.m.no}`)}`] : []), ...['-P30D', '-P7D', '-P1D'].flatMap((t) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(p.name)}`, `TRIGGER:${t}`, 'END:VALARM']), 'END:VEVENT']), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export const note = (list, place) => [`${place || 'Our place'}: papers`, ...order(list).map((p) => `${p.state === 'gap' ? '○' : p.state === 'late' ? '!!' : p.state === 'soon' ? '!' : '✓'} ${p.name}: ${plate(p)}`)].join('\n');
