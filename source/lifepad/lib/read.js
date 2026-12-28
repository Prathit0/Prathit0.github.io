// Reads one line of everyday English or Hinglish and works out what it is: something to do, money, or a note.
// Nothing here talks to a server. `now` is passed in so the tests can hold the clock still.
const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const plus = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DOW = { sunday: 0, sun: 0, ravivar: 0, raviwar: 0, itwar: 0, monday: 1, mon: 1, somvar: 1, somwar: 1, tuesday: 2, tues: 2, tue: 2, mangalvar: 2, mangalwar: 2, wednesday: 3, wed: 3, budhvar: 3, budhwar: 3, thursday: 4, thurs: 4, thur: 4, thu: 4, guruvar: 4, guruwar: 4, friday: 5, fri: 5, shukravar: 5, shukrawar: 5, shukrvar: 5, saturday: 6, sat: 6, shanivar: 6, shaniwar: 6 };
const DAY = Object.keys(DOW).sort((a, b) => b.length - a.length).join('|');
const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';

export const CATS = { food: 'Food', travel: 'Travel', bills: 'Bills', shopping: 'Shopping', health: 'Health', fun: 'Fun', other: 'Other' };
const WORDS = {
  food: 'chai tea coffee lunch dinner breakfast brunch nashta khana food snack snacks samosa vada pav pizza burger biryani thali dosa idli momos maggi swiggy zomato restaurant cafe canteen tiffin milk doodh bread eggs vegetables veggies vegetable sabzi sabji fruit fruits grocery groceries kirana ration blinkit zepto instamart bigbasket dmart juice paan sweets mithai icecream starbucks dominos mcdonalds kfc subway haldiram bakery dahi paneer atta rice',
  travel: 'auto rickshaw cab uber ola rapido taxi metro bus train irctc flight indigo petrol diesel fuel cng toll fastag parking redbus makemytrip goibibo yulu hpcl bpcl iocl ticket tickets hotel',
  bills: 'rent electricity bijli gas wifi broadband internet recharge jio airtel maid bai cook driver maintenance emi loan insurance premium fees fee tuition dth bill bills society cylinder',
  health: 'medicine medicines dawai dawa doctor medical pharmacy chemist apollo 1mg pharmeasy hospital gym dentist lab cult clinic physio',
  shopping: 'amazon flipkart myntra ajio nykaa meesho clothes shirt tshirt shoes jeans dress kurta saree bag charger furniture ikea croma decathlon zara gift haircut salon parlour laptop headphones',
  fun: 'movie movies netflix spotify prime hotstar bookmyshow pvr inox concert party drinks beer bar pub game cricket book books museum',
};
const CAT = {}; Object.entries(WORDS).forEach(([c, w]) => w.split(' ').forEach((x) => { CAT[x] = c; }));
export const words = (t) => t.toLowerCase().replace(/[^a-z0-9\u0900-\u097f@]+/g, ' ').trim().split(' ').filter(Boolean);
export function category(text, learnt = {}) {
  const w = words(text), whole = w.join(' ');
  if (learnt[whole]) return learnt[whole];
  for (const x of w) if (learnt[x]) return learnt[x];
  for (const x of w) if (CAT[x]) return CAT[x];
  return 'other';
}
const known = (text) => words(text).some((x) => CAT[x]);

const AMT = '(\\d[\\d,]*(?:\\.\\d{1,2})?)\\s*(k|lakhs?|lacs?|crores?|cr)?';
const SIGN = '(?:₹|\\brs\\.?|\\binr|\\brupees?|\\brupaye?)';
const worth = (n, u) => { const v = parseFloat(String(n).replace(/,/g, '')), x = (u || '').toLowerCase(); return Math.round(v * (x === 'k' ? 1e3 : /^la/.test(x) ? 1e5 : /^cr/.test(x) ? 1e7 : 1) * 100) / 100; };

const SPEND = /\b(spent|spend|paid|cost|gave|bought|kharch|kharcha|diya|diye|liya|kharida|lent|tipped|donated|expense)\b/i;
const GOT = /\b(got|received|salary|refund|refunded|cashback|credited|mila|mile|aaya|aaye|income|bonus|stipend)\b/i;
const TODO = /^(?:please\s+|pls\s+)?(?:remind(?: me)?|remember to|yaad|call|phone|ring|buy|pay|book|send|submit|e?mail|meet|finish|complete|fix|repair|clean|get|pick|renew|check|ask|return|order|read|write|study|revise|wash|go|visit|apply|print|collect|drop|plan|prepare|cancel|reply|message|text|whatsapp|update|upload|download|file|fill|pack|take|bring|give|transfer|recharge|register|schedule|confirm|start|stop|learn|practi[sc]e|water|cook|make|find|talk|speak|attend|join|deposit|withdraw|move|sell|change|open|close|review|follow|invite|wish|discuss|try|do|to ?do|need to|have to|must)\b/i;
const HINDI = /\b(karna|karni|karne|lena|leni|dena|deni|jana|jaana|bhejna|milna|bharna|banana|likhna|padhna|khareedna|kharidna|puchna|dekhna|lana|laana)\b/i;

// Things a notes app should never hold.
function secret(t) {
  if (/\b(otp|one[- ]?time (?:pass(?:word|code)|code|pin)|verification code|cvv|upi pin|atm pin)\b/i.test(t) && /\b\d{3,8}\b/.test(t)) return 'code';
  for (const m of t.matchAll(/(?:\d[ -]?){13,19}/g)) {
    const d = m[0].replace(/\D/g, ''); let s = 0;
    for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; }
    if (d.length >= 13 && d.length <= 19 && s % 10 === 0 && /^[3-6]/.test(d)) return 'card';
  }
  return null;
}

/* ---------- a bank or UPI message ---------- */
const tidyName = (s) => { let x = s.replace(/^(?:vpa|upi|m\/s)\s+/i, '').replace(/@.*$/, '').replace(/^(?:upi|pos|ecom|nfs)[\/*-]+/i, '').replace(/[*_]+/g, ' ').replace(/\b(?:pvt|ltd|limited|private|india|payments?|technologies)\b\.?/gi, '').replace(/[-/.]\d+.*$/, '').replace(/\s+/g, ' ').replace(/[\s.,-]+$/, '').trim(); if (/^\d+$/.test(x)) x = ''; return x === x.toUpperCase() || x === x.toLowerCase() ? x.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()) : x; };
export function bank(t, now, learnt) {
  if (!/\b(debited|credited|spent|withdrawn|withdrawal|sent|paid|received|purchase|txn|transaction|transferred|deposited)\b/i.test(t) || !/(a\/c|\bac\b|acct|account|card|upi|vpa|\bbank\b|atm|wallet)/i.test(t)) return null;
  let amt = null;
  for (const m of t.matchAll(new RegExp(`${SIGN}\\s*${AMT}|\\b(?:debited|credited)\\s+(?:by|with|for)\\s+${AMT}`, 'gi'))) {
    if (/(bal(?:ance)?|lmt|limit|outstanding|due|avl|available|total)\W*(?:is|:|of)?\W*$/i.test(t.slice(Math.max(0, m.index - 22), m.index))) continue;
    amt = worth(m[1] || m[3], m[2] || m[4]); break;
  }
  if (!amt) return null;
  const out = t.search(/\b(debited|spent|withdrawn|withdrawal|sent|paid|purchase)\b/i), back = t.search(/\b(credited|received|refund(?:ed)?|deposited)\b/i);
  const got = back >= 0 && (out < 0 || back < out);
  const stop = '(?=\\s+(?:on|ref|refno|upi|via|avl|avail|if|not|dt|dated|using|from|in|w\\.e\\.f|bal|thru|is|info|call|a\\/c|at)\\b|\\s*[(;,\\n]|\\.\\s|\\.$|\\s-|$)';
  let who = '';
  for (const p of got ? ['from', 'by'] : ['trf to', 'transfer to', 'to vpa', 'at', 'to', 'towards', 'info:?']) {
    const m = t.match(new RegExp(`\\b${p}\\s+([A-Za-z0-9][A-Za-z0-9@&.'*/_ -]{1,48}?)${stop}`, 'i'));
    if (m && !/^(your|a\/c|ac|acct|account|the|hdfc|icici|sbi|axis|kotak|pnb|bank|upi$|\d+$)/i.test(m[1].trim())) { who = tidyName(m[1]); if (who) break; }
  }
  if (/withdraw/i.test(t) || (!who && /\batm\b/i.test(t))) who = 'Cash from ATM';
  let on = iso(now);
  const d = t.match(new RegExp(`(\\d{1,2})[-/ ]?${MONTH}[-/ ,]?'?(\\d{4}|\\d{2})?`, 'i')), e = t.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4}|\d{2})\b/);
  const y = (v) => (v ? (v.length === 2 ? 2000 + +v : +v) : now.getFullYear());
  let g = null;
  if (e && +e[2] <= 12 && +e[1] <= 31) g = new Date(y(e[3]), e[2] - 1, +e[1], 12); else if (d && +d[1] <= 31) g = new Date(y(d[3]), MON.indexOf(d[2].slice(0, 3).toLowerCase()), +d[1], 12);
  if (g && !Number.isNaN(+g) && Math.abs(now - g) < 400 * 864e5) on = iso(g);
  const ref = (t.match(/\b(?:ref(?:erence)?(?:\s*(?:no|id))?|refno|rrn|utr|txn(?:\s*id)?)[\s.:#-]*([a-z]{0,4}\d{6,})/i) || [])[1];
  const text = who || (got ? 'Money in' : 'Payment');
  return { k: 'pay', text, amt, in: got, on, cat: got ? 'other' : category(text, learnt), ref: ref ? ref.slice(-6) : '', sms: true };
}

/* ---------- dates, times and repeats ---------- */
function when(src, now, past) {
  let s = ` ${src} `, on = null, time = '', rep = null, part = null, hit = false;
  const today = iso(now), dow = now.getDay();
  const take = (re) => { const m = s.match(re); if (m) { s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); hit = true; } return m; };
  const coming = (d) => { let n = (d - dow + 7) % 7; if (!n) n = 7; return plus(today, n); };
  const gone = (d) => { let n = (dow - d + 7) % 7; if (!n) n = 7; return plus(today, -n); };
  const daysIn = (yy, mm) => new Date(yy, mm + 1, 0).getDate();
  const dayOfMonth = (n) => { let yy = now.getFullYear(), mm = now.getMonth(); if (n < now.getDate()) { mm++; if (mm > 11) { mm = 0; yy++; } } return iso(new Date(yy, mm, Math.min(n, daysIn(yy, mm)), 12)); };
  const setTime = (h, m = 0) => { time = `${pad(h)}:${pad(m)}`; };
  let m;

  // repeats
  if ((m = take(new RegExp(`\\b(?:every|each|har)\\s+((?:${DAY})(?:\\s*(?:,|and|&|aur)\\s*(?:${DAY}))*)\\b`, 'i')))) rep = { u: 'week', n: 1, d: [...new Set([...m[1].toLowerCase().matchAll(new RegExp(DAY, 'g'))].map((x) => DOW[x[0]]))].sort() };
  else if ((m = take(new RegExp(`\\b(${DAY})s\\b(?!\\s*\\d)`, 'i'))) && /day/i.test(m[1])) rep = { u: 'week', n: 1, d: [DOW[m[1].toLowerCase()]] };
  else if (take(/\b(?:every|on)\s+(?:weekdays?|working days?)\b|\bweekdays\b/i)) rep = { u: 'week', n: 1, d: [1, 2, 3, 4, 5] };
  else if ((m = take(/\bevery\s+(\d{1,2}|other|second|two|three)\s+(day|week|month|year)s?\b/i))) rep = { u: m[2].toLowerCase(), n: { other: 2, second: 2, two: 2, three: 3 }[m[1].toLowerCase()] || +m[1] };
  else if ((m = take(/\b(?:every\s+month|monthly|each month|har mah?ine)(?:\s*(?:on)?\s*(?:the)?\s*(\d{1,2})(?:st|nd|rd|th|\s*tar[ie]e?kh)?(?![\d:.,]))?/i))) rep = { u: 'month', n: 1, dom: m[1] && +m[1] <= 31 ? +m[1] : null };
  else if ((m = take(/\bevery\s+(\d{1,2})(?:st|nd|rd|th)\b/i)) && +m[1] <= 31) rep = { u: 'month', n: 1, dom: +m[1] };
  else if (take(/\b(?:every ?day|daily|each day|roz(?:ana)?|har din)\b/i)) rep = { u: 'day', n: 1 };
  else if (take(/\b(?:every (?:morning|subah)|har subah)\b/i)) { rep = { u: 'day', n: 1 }; setTime(8); }
  else if (take(/\b(?:every (?:night|evening)|har (?:raat|shaam))\b/i)) { rep = { u: 'day', n: 1 }; setTime(21); }
  else if (take(/\b(?:every week|weekly|har hafte)\b/i)) rep = { u: 'week', n: 1 };
  else if (take(/\b(?:every year|yearly|annually|har saal)\b/i)) rep = { u: 'year', n: 1 };

  // times
  const half = (h, ap) => { if (h > 23) return null; if (!ap) return h; if (h > 12) return h; return /^p/i.test(ap) ? (h % 12) + 12 : h % 12; };
  const guess = (h) => (h >= 1 && h <= 7 ? h + 12 : h === 24 ? 0 : h);
  if ((m = take(/\b(subah|dopahar|shaam|sham|raat)\s*(?:ko\s+)?(\d{1,2})(?::(\d{2}))?\s*(?:baje|bje)\b/i))) { const h = +m[2]; if (h <= 12) setTime(/subah/i.test(m[1]) ? h % 12 : /raat/i.test(m[1]) && (h === 12 || h < 4) ? h % 12 : (h % 12) + 12, +(m[3] || 0)); }
  else if ((m = take(/\b(?:at\s+|by\s+|@\s*)?(\d{1,2})[:.](\d{2})\s*([ap])\.?m\.?(?![a-z])/i))) { const h = half(+m[1], m[3]); if (h !== null) setTime(h, +m[2]); }
  else if ((m = take(/\b(?:at\s+|by\s+|@\s*)?(\d{1,2})\s*([ap])\.?m\.?(?![a-z])/i))) { const h = half(+m[1], m[2]); if (h !== null) setTime(h); }
  else if ((m = take(/\b(?:at\s+|by\s+|@\s*)?([01]?\d|2[0-3]):([0-5]\d)\b/i))) setTime(m[1].length === 2 && m[1][0] === '0' ? +m[1] : guess(+m[1]), +m[2]);
  else if ((m = take(/\b(\d{1,2})\s*(?:baje|bje|o'?clock)\b/i))) { if (+m[1] <= 24) setTime(guess(+m[1])); }
  else if ((m = take(/\b(?:at|@)\s*(\d{1,2})(?![\d:.,/%]|\s*(?:rs|rupees|km|kg|people|%))\b/i))) { if (+m[1] <= 23) setTime(guess(+m[1])); }
  else if (take(/\b(?:at\s+)?noon\b/i)) setTime(12);
  else if (take(/\b(?:at\s+)?midnight\b/i)) { setTime(0); part = 'late'; }
  if ((m = take(/\b(?:in the |this )?(morning|afternoon|evening|subah|dopahar|shaam|sham)\b(?:\s+(?:ko|me|mein))?/i))) { const w = m[1].toLowerCase(), t = { morning: 9, subah: 9, afternoon: 15, dopahar: 13, evening: 18, shaam: 18, sham: 18 }[w]; if (!time) setTime(t); else if (t >= 13 && +time.slice(0, 2) < 12) setTime(+time.slice(0, 2) + 12, +time.slice(3)); if (/this/i.test(m[0])) on = today; }

  // "in 20 minutes" is a time today
  if ((m = take(/\b(?:in|after)\s+(\d{1,3}|half an|an|one|two)\s*(min|mins|minutes?|hours?|hrs?)\b|\b(\d{1,3})\s*(minute|min|ghante|ghanta)\s+(?:baad|me|mein)\b/i))) { const q = (m[1] || m[3]).toLowerCase(), n = { 'half an': 0.5, an: 1, one: 1, two: 2 }[q] || +q, g = new Date(+now + n * (/^[hg]/i.test(m[2] || m[4]) ? 36e5 : 6e4)); on = iso(g); setTime(g.getHours(), g.getMinutes()); return { s, on, time, rep, hit }; }

  // dates
  const back = past, far = (dd, mm, yy) => { let g = new Date(yy || now.getFullYear(), mm, dd, 12); if (g.getMonth() !== mm) return null; if (!yy) { if (!back && iso(g) < today) g = new Date(now.getFullYear() + 1, mm, dd, 12); if (back && iso(g) > today) g = new Date(now.getFullYear() - 1, mm, dd, 12); } return iso(g); };
  const yr = (v) => (v ? (String(v).length === 2 ? 2000 + +v : +v) : 0);
  if (take(/\bday after tomorrow\b/i)) on = plus(today, 2);
  else if (take(/\bday before yesterday\b/i)) on = plus(today, -2);
  else if (take(/\bparso+n?\b/i)) on = plus(today, back ? -2 : 2);
  else if (take(/\b(?:tonight|aaj raat)\b/i)) { on = today; if (!time) setTime(21); }
  else if (take(/\b(?:last night|yesterday|yday)\b/i)) on = plus(today, -1);
  else if ((m = take(/\b(?:tomorrow|tomm?orow|tmrw|tmr|tmw)\b(\s+night)?/i))) { on = plus(today, 1); if (m[1] && !time) setTime(21); }
  else if ((m = take(/\bkal\b(?:\s+(raat))?(?:\s+ko\b)?/i))) { on = plus(today, back ? -1 : 1); if (m[1] && !time) setTime(21); }
  else if (take(/\b(?:today|aaj)\b(?:\s+ko\b)?/i)) on = today;
  else if ((m = take(/\b(\d{1,2})\s+days?\s+ago\b/i))) on = plus(today, -m[1]);
  else if ((m = take(/\b(?:in|after)\s+(\d{1,2}|a|one|two|three)\s+(day|week|month)s?\b|\b(\d{1,2})\s+din\s+(?:baad|me|mein)\b/i))) { const n = m[3] ? +m[3] : { a: 1, one: 1, two: 2, three: 3 }[m[1].toLowerCase()] || +m[1], u = m[3] ? 'day' : m[2].toLowerCase(); if (u === 'month') { const g = new Date(now.getFullYear(), now.getMonth() + n, 1, 12); g.setDate(Math.min(now.getDate(), daysIn(g.getFullYear(), g.getMonth()))); on = iso(g); } else on = plus(today, n * (u === 'week' ? 7 : 1)); }
  else if ((m = take(new RegExp(`\\b(?:on\\s+|by\\s+|before\\s+|due\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?${MONTH}\\b,?(?:\\s*'?(20\\d{2}|\\d{2}(?!\\d|:|\\s*[ap]m)))?`, 'i'))) && +m[1] <= 31) on = far(+m[1], MON.indexOf(m[2].slice(0, 3).toLowerCase()), yr(m[3]));
  else if ((m = take(new RegExp(`\\b(?:on\\s+|by\\s+|before\\s+|due\\s+)?${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:.])(?:,?\\s*(20\\d{2}))?`, 'i'))) && +m[2] <= 31) on = far(+m[2], MON.indexOf(m[1].slice(0, 3).toLowerCase()), yr(m[3]));
  else if ((m = take(/\b(?:on\s+|by\s+|before\s+|due\s+)?(\d{1,2})[/-](\d{1,2})[/-](20\d{2}|\d{2})\b/i)) || (m = take(/\b(?:on|by|before|due|till|until)\s+(\d{1,2})\/(\d{1,2})\b/i))) { if (+m[2] <= 12) on = far(+m[1], m[2] - 1, yr(m[3])); }
  else if ((m = take(new RegExp(`\\b(next|last)\\s+(${DAY})\\b`, 'i')))) { const d = DOW[m[2].toLowerCase()]; if (/last/i.test(m[1])) on = gone(d); else on = plus(today, (8 - (dow || 7)) + ((d + 6) % 7)); }
  else if ((m = take(new RegExp(`\\b(?:on\\s+|by\\s+|before\\s+|this\\s+|coming\\s+)?(${DAY})\\b(?:\\s+ko\\b)?`, 'i')))) on = back ? gone(DOW[m[1].toLowerCase()]) : coming(DOW[m[1].toLowerCase()]);
  else if (take(/\bnext week\b/i)) on = plus(today, 8 - (dow || 7));
  else if (take(/\b(?:this |on the |on )?weekend\b/i)) on = dow === 6 ? today : coming(6);
  else if (take(/\bnext month\b/i)) on = iso(new Date(now.getFullYear(), now.getMonth() + 1, 1, 12));
  else if (take(/\b(?:end of (?:the |this )?month|month end|mahine ke end)\b/i)) on = iso(new Date(now.getFullYear(), now.getMonth(), daysIn(now.getFullYear(), now.getMonth()), 12));
  else if ((m = take(/\b(?:on |by |before )?(?:the )?(\d{1,2})(?:st|nd|rd|th|\s*tar[ie]e?kh)\b(?:\s+ko\b)?/i)) && +m[1] >= 1 && +m[1] <= 31) on = dayOfMonth(+m[1]);

  if (rep) {
    if (rep.u === 'month') { const dom = rep.dom || (on ? +on.slice(8) : now.getDate()); rep = { u: 'month', n: rep.n, dom }; if (!on) on = dayOfMonth(dom); }
    else if (rep.u === 'week' && rep.d) { if (!on) { on = today; while (!rep.d.includes(new Date(on + 'T12:00:00').getDay())) on = plus(on, 1); } }
    else if (rep.u === 'week') { rep.d = [new Date((on || today) + 'T12:00:00').getDay()]; on ||= today; }
    else on ||= today;
  }
  if (time && !on) on = today;
  // a time that has already gone today means tomorrow
  if (time && !back && on === today && time < `${pad(now.getHours())}:${pad(now.getMinutes())}` && !/\b(today|aaj|tonight)\b/i.test(src)) on = rep && rep.u === 'week' ? on : plus(today, 1);
  if (part === 'late' && on) on = plus(on, on === today || /tomorrow|kal/i.test(src) ? 0 : 1);
  if (/\b(birthday|b'?day|anniversary)\b/i.test(src) && on && !rep) rep = { u: 'year', n: 1 };
  return { s, on, time, rep, hit };
}

const cut = (t) => {
  let s = ` ${t} `.replace(/\s+/g, ' ');
  s = s.replace(/^\s*(?:please |pls )?(?:remind me (?:to |about |that )?|remember to |to ?do\s*:?\s*|yaad dilana (?:ki )?|note(?:\s*:|\s+that)?\s+|i (?:need|have) to |need to |have to )/i, ' ');
  for (let i = 0; i < 3; i++) s = s.replace(/\s(?:on|at|by|in|for|to|the|ko|due|before|every|from|and|of|,|-)\s*$/i, ' ').replace(/^\s*(?:on|at|by|for|and|,|-|:|to)\s/i, ' ');
  s = s.replace(/\s+([,.;:!?])/g, '$1').replace(/[\s,;:-]+$/, '').replace(/^[\s,;:-]+/, '').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : '';
};

// `force` is the kind the person picked by hand: 'do', 'pay' or 'note'.
export function read(raw, now = new Date(), learnt = {}, force = '') {
  const t = String(raw || '').replace(/\u00a0/g, ' ').trim();
  if (!t) return null;
  const hide = secret(t); if (hide) return { k: 'secret', why: hide };
  if (force === 'note') return { k: 'note', text: t };
  const b = force === 'do' ? null : bank(t, now, learnt); if (b) return b;
  if (/^https?:\/\/\S+$/i.test(t)) return { k: 'note', text: t };

  // lists: "shopping: milk, eggs, bread" or lines that start with a dash
  const head = t.match(/^([^:\n]{2,40}?)\s*:\s*([\s\S]+)$/), lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
  const bits = (x) => x.split(/[,\n;]| and (?=\S+$)/).map((y) => y.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean);
  if (!force && head && /\b(shopping|grocer(?:y|ies)|list|buy|pack(?:ing)?|order|carry|bring|ingredients)\b/i.test(head[1]) && bits(head[2]).length > 1) return { k: 'note', text: cut(head[1]) || 'List', list: bits(head[2]).map((x) => ({ t: x, d: false })) };
  if (!force && lines.length > 2 && lines.slice(1).every((x) => /^[-*•]|^\d+[.)]/.test(x))) return { k: 'note', text: lines[0].replace(/:$/, ''), list: bits(lines.slice(1).join('\n')).map((x) => ({ t: x, d: false })) };
  if (!force && (/^note\b\s*:?/i.test(t) || lines.length > 1)) return { k: 'note', text: lines.length > 1 && !/^note\b/i.test(t) ? t : t.replace(/^note\b\s*:?\s*/i, '') };

  // "study polity for 1 hour" starts a clock now, unless it names a day
  if (!force) {
    const H = '(\\d{1,3}(?:\\.5)?)\\s*(min|mins|minutes?|hours?|hrs?|ghante?|ghanta)', a = t.match(new RegExp(`^(?:focus(?:\\s+on)?\\b\\s*)?(.*?)\\s*(?:\\bfor\\s+)?(?<!\\b(?:in|after|every)\\s+)\\b${H}\\b\\s*(?:now|abhi)?$`, 'i')), z = a ? null : t.match(new RegExp(`^${H}\\s+(?:of\\s+)?(\\D.*)$`, 'i'));
    const what = a ? a[1] : z ? z[3] : '', n = a ? +a[2] : z ? +z[1] : 0, mins = Math.round(n * (/^[hg]/i.test((a ? a[3] : z ? z[2] : '')) ? 60 : 1)), w = n && when(what, now, false);
    if (n && mins >= 5 && mins <= 240 && !w.on && !w.rep && !w.time && !/₹|\brs\b|\d\s*(?:min|hour|hr)/i.test(what)) return { k: 'focus', text: cut(what) || 'Focus', mins };
  }
  const did = force === 'pay' || (force !== 'do' && (SPEND.test(t) || (GOT.test(t) && !TODO.test(t)))), ask = !did && (force === 'do' || TODO.test(t) || HINDI.test(t));
  // money with a sign on it is money whatever else is there
  const signed = /\bbalance\b/i.test(t) && !did ? null : t.match(new RegExp(`${SIGN}\\s*${AMT}(?:\\s*\\/-)?|${AMT}\\s*(?:₹|rs\\b\\.?|rupees?\\b|rupaye?\\b|bucks\\b|\\/-)`, 'i'));
  let amt = null, body = t;
  if (signed) { amt = worth(signed[1] || signed[3], signed[2] || signed[4]); body = t.slice(0, signed.index) + ' ' + t.slice(signed.index + signed[0].length); }
  const plain = (w) => {
    const nums = [...w.s.matchAll(/(?<![\w.:/#+-])(\d[\d,]*(?:\.\d{1,2})?)(k)?(?![\w:/%.-]|\s*(?:%|km|kg|g|gm|ml|l|litres?|min|mins|minutes|hours?|hrs?|days?|people|pages?|times|x)\b)/gi)];
    const n = nums[nums.length - 1]; if (!n || /^0/.test(n[1])) return null;
    const v = worth(n[1], n[2]); if (v >= 1e6) return null; // a phone or ticket number
    const before = w.s.slice(0, n.index), rest = (before + ' ' + w.s.slice(n.index + n[0].length)).trim(), atEnd = !w.s.slice(n.index + n[0].length).trim(), atStart = !before.trim();
    const alone = !/\d/.test(rest) || (/^\s*\d\s+\D+$/.test(before) && v >= 10); // "2 chai 40" is fine, "6E 204 terminal 2" is not
    const ok = !rest ? false : did ? v > 0 : ask ? alone && v >= 10 && ((atEnd && known(t)) || /\b(pay|send|transfer|give|lend|deposit|withdraw|recharge)\s*$/i.test(before) || (atEnd && /\b(pay|recharge|deposit)\b/i.test(t))) : alone && known(t) && ((atEnd && v > 0) || (atStart && v >= 5));
    return ok ? { v, s: before + ' ' + w.s.slice(n.index + n[0].length) } : null;
  };
  const ahead = ask || /\b(tomorrow|tmrw|tmr|next|due|by|before|every|har|daily|monthly|weekly)\b/i.test(t);
  let w = when(body, now, did && !ahead);
  // "dinner tomorrow 8" is a time, not eight rupees
  const hour = amt === null && !did && w.on && !w.time && w.s.match(/(?<![\w.:/])(\d{1,2})\s*$/);
  if (hour && +hour[1] >= 1 && +hour[1] <= 12) { const h = +hour[1]; w.time = `${pad(/\b(dinner|party|movie|drinks|night)\b/i.test(t) && h < 12 ? h + 12 : h <= 7 ? h + 12 : h)}:00`; w.s = w.s.slice(0, hour.index); }
  if (amt === null) { const n = plain(w); if (n) { amt = n.v; w.s = n.s; } }
  if (amt !== null && !ahead && !did && !w.time) { w = when(body, now, true); if (!signed) w.s = plain(w)?.s ?? w.s; }
  const got = GOT.test(t) && !SPEND.test(t);
  const text = cut(w.s);
  if (amt !== null) {
    if (!did && (ahead || w.rep || w.time)) return { k: 'do', text: text || 'Payment', on: w.on, time: w.time, rep: w.rep, amt, cat: category(t, learnt) };
    const label = text.replace(/^(?:i\s+)?(?:spent|paid|gave|bought|got|received|kharch|cost)\b\s*(?:on|for|to|from)?\s*/i, '').replace(/\s+(?:diya|diye|kharch|liya|mila|mile|kharcha)$/i, '').replace(/^(?:on|for|to|from)\s+/i, '').replace(/\s+(?:ko|pe|par|ke liye|se|on|for)$/i, '').trim();
    return { k: 'pay', text: label ? label[0].toUpperCase() + label.slice(1) : got ? 'Money in' : 'Spent', amt, in: got, on: w.on && w.on <= iso(now) ? w.on : iso(now), cat: got ? 'other' : category(t, learnt) };
  }
  if (w.on || w.rep || w.time || ask) return { k: 'do', text: text.replace(/^remind(?: me)?$/i, '') || 'Reminder', on: w.on, time: w.time, rep: w.rep, amt: null };
  return { k: 'note', text: t };
}
// Several things at once: a few bank messages, "chai 20, auto 85", or one task on each line.
export function readAll(raw, now = new Date(), learnt = {}) {
  const t = String(raw || '').trim(); if (!t) return [];
  const sms = t.split(/\n\s*\n|\n(?=(?:dear|rs|inr|₹|sent|alert|your|a\/c|paid|update)\b)/i).map((x) => x.trim()).filter(Boolean);
  if (sms.length > 1) { const all = sms.map((p) => (secret(p) ? null : bank(p, now, learnt))).filter(Boolean); if (all.length > 1) return all; }
  const one = read(t, now, learnt); if (!one || one.k === 'secret' || one.sms || one.list) return one ? [one] : [];
  const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
  if (lines.length > 1) { const all = lines.map((x) => { const y = read(x, now, learnt); return y?.k === 'focus' ? read(x, now, learnt, 'do') : y; }); if (all.every((x) => x && (x.k === 'do' || x.k === 'pay'))) return all; return [one]; }
  const bits = t.split(/,(?!\d)|;|\s\+\s|\s+(?:and|aur)\s+/i).map((x) => x.trim()).filter(Boolean);
  if (bits.length > 1) { const all = bits.map((x) => read(x, now, learnt)); if (all.every((x) => x?.k === 'pay')) return all; }
  return [one];
}
