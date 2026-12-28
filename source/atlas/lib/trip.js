// A plan you can tick off: what to do, how many days before you leave.
const DAY = 864e5, at = (iso) => new Date(`${iso}T12:00:00Z`);
export const add = (iso, n) => new Date(at(iso).getTime() + n * DAY).toISOString().slice(0, 10);
export const gap = (a, b) => Math.round((at(b) - at(a)) / DAY);
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const say = (iso, long) => at(iso).toLocaleDateString('en-IN', { weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', timeZone: 'UTC' });
const VISA = { sch: [60, 'Apply for the Schengen visa. The last date is 15 days before you fly, and slots fill early.'], uk: [60, 'Apply for the UK visa and book the fingerprint slot.'], us: [200, 'Book the US visa interview.'], ae: [14, 'Get the UAE visa through your airline or hotel.'], sg: [14, 'Get the Singapore e-visa through an authorised agent.'], th: [3, 'Fill in Thailand\'s free arrival card (TDAC) online.'], id: [3, 'Get the visa on arrival online, and fill in the arrival card.'], vn: [14, 'Get the Vietnam e-visa on the government site.'], lk: [7, 'Get Sri Lanka\'s free ETA on the government site.'], mv: [4, 'Fill in the Maldives arrival form online.'], eg: [30, 'Apply for the Egypt e-visa, with the guarantee letter from an Egyptian travel company.'], ke: [14, 'Apply for Kenya\'s eTA and buy its travel health insurance.'], tr: [45, 'Apply for the Türkiye visa at the visa centre, or online if you hold a US, UK, Irish or Schengen visa.'], pe: [45, 'Apply for the Peru visa, unless your US, UK, Canadian, Australian or Schengen visa covers you.'], jp: [30, 'Apply for the Japan visa.'], au: [42, 'Apply for the Australia visitor visa (600).'], nz: [42, 'Apply for the New Zealand visitor visa.'] };
const MONEY = { Netherlands: 'euros', France: 'euros', Italy: 'euros', Greece: 'euros', Indonesia: 'rupiah', Thailand: 'baht', Egypt: 'Egyptian pounds', 'Türkiye': 'lira', Peru: 'soles', UAE: 'dirhams', Vietnam: 'dong', Iceland: 'krónur', Switzerland: 'francs', 'United Kingdom': 'pounds', Maldives: 'US dollars', Kenya: 'shillings', USA: 'dollars', Czechia: 'koruna', 'New Zealand': 'New Zealand dollars', Singapore: 'Singapore dollars', 'Sri Lanka': 'Sri Lankan rupees', Australia: 'Australian dollars', Japan: 'yen' };
export function tasks(p, doc) {
  const out = p.land !== 'India', L = [], put = (d, t, url) => L.push({ d, t, url, k: t.slice(0, 28) });
  if (out) put(200, 'Check every passport: valid for six months after you come back, with two blank pages.');
  if (out) put(...VISA[p.visa], doc.visa[2]);
  if (p.high) put(21, 'This trip goes very high. Anyone with a heart, lung or blood pressure problem, or who is pregnant, should ask a doctor first.');
  if (p.id === 'masai-mara' || p.id === 'cusco-machu-picchu') put(30, 'Get the yellow fever vaccine at least 10 days before you fly and carry the card. India can quarantine you on return without it.');
  if (!doc.book.some(([, t]) => /flights/i.test(t))) put(out ? 75 : 45, out ? 'Book the flights.' : 'Book the flights or the train.');
  put(out ? 60 : 45, 'Book the stay. Pick one you can cancel for free.');
  if (p.id === 'ladakh') put(7, 'Get the permit for Nubra, Pangong and the border areas.');
  for (const [d, t] of doc.book) if (!(p.visa && VISA[p.visa][0] === d && /arrival (card|form)/i.test(t) && d < 5)) put(d, t.replace(/\.?$/, '.'));
  if (out) { put(14, 'Buy travel insurance for the whole trip.'); put(7, `Get a forex card with no markup, and a little cash${MONEY[p.land] ? ` in ${MONEY[p.land]}` : ''}.`); put(3, 'Switch on foreign use for your card, and buy an eSIM or roaming pack.'); }
  put(2, 'Check in online and save the tickets and maps on your phone.');
  put(1, 'Pack.');
  return L.sort((a, b) => b.d - a.d);
}
const PACK = { base: ['Phone, charger and power bank (cabin bag only)', 'Medicines, with the prescription', 'Water bottle', 'Cards and some cash'], beach: ['Swimwear and a quick-dry towel', 'Sunscreen, hat and sunglasses', 'Dry bag', 'Sandals'], hills: ['Warm layer and windproof jacket', 'Walking shoes with grip', 'Tablets for motion sickness'], snow: ['Thermals, gloves and cap', 'Strong sunscreen and sunglasses', 'Lip balm'], wild: ['Clothes in dull colours', 'Binoculars', 'Warm layer for early drives'], history: ['Shoes that come off easily', 'A scarf, and clothes that cover shoulders and knees', 'Hat'], city: ['Comfortable walking shoes', 'A small bag that zips shut'], water: ['Insect repellent', 'Light cotton clothes'] };
export function pack(p, month) {
  const out = p.land !== 'India', wet = (!out && month >= 6 && month <= 9 && !['ladakh', 'spiti'].includes(p.id)) || ['bali', 'bangkok', 'phuket-krabi', 'singapore', 'hanoi-halong', 'maldives', 'london'].includes(p.id);
  return [...new Set([out ? 'Passport, and a photo of it on your phone' : 'Photo ID for everyone', ...(out ? ['Printed hotel booking, return ticket and insurance', 'Plug adapter'] : []), ...PACK.base, ...p.want.flatMap((w) => PACK[w] || []), ...(wet ? ['Umbrella or rain jacket'] : [])])];
}
export const code = (id, t) => `#${id}.${t.date}.${t.nights}.${t.people}`;
export function read(hash, ids) { const m = /^#([a-z-]+)(?:\.(\d{4}-\d\d-\d\d)\.(\d{1,2})\.(\d))?$/.exec(hash || ''); if (!m || !ids.includes(m[1])) return null; if (!m[2]) return { id: m[1] }; const d = at(m[2]), nights = +m[3], people = +m[4]; return Number.isNaN(+d) || d.toISOString().slice(0, 10) !== m[2] || nights < 1 || nights > 30 || people < 1 || people > 6 ? { id: m[1] } : { id: m[1], date: m[2], nights, people }; }
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (l) => { const b = new TextEncoder(), out = []; let cur = ''; for (const c of l) { if (b.encode(cur + c).length > (out.length ? 73 : 74)) { out.push(cur); cur = ''; } cur += c; } out.push(cur); return out.join('\r\n '); };
export function ics(p, t, list, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), day = (iso) => iso.replace(/-/g, ''), ev = (uid, from, to, name, note, remind) => ['BEGIN:VEVENT', `UID:${uid}@travellers-atlas`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(from)}`, `DTEND;VALUE=DATE:${day(to)}`, `SUMMARY:${esc(name)}`, note && `DESCRIPTION:${esc(note)}`, ...(remind ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(name)}`, 'TRIGGER:PT9H', 'END:VALARM'] : []), 'END:VEVENT'].filter(Boolean);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Travellers Atlas//EN', 'CALSCALE:GREGORIAN', ...ev(`${p.id}-${t.date}-trip`, t.date, add(t.date, t.nights + 1 + p.air), p.name, '', false), ...list.flatMap((x, i) => ev(`${p.id}-${t.date}-${i}`, add(t.date, -x.d), add(t.date, -x.d + 1), `${p.name}: ${x.t}`, x.url || '', true)), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export const fares = (p, t) => `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from BOM to ${p.fly || p.code} on ${t.date} through ${add(t.date, t.nights + p.air)}`)}`;
