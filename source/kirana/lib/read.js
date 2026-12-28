// Turns what a shopkeeper types or says into entries for the book.
// "रमेश 250 उधार", "ramesh ne 500 diye", "गुप्ता से 8000 का माल, 5000 दिए", "चीनी 45, तेल 120", "45+30"
import { canon, numberAt } from './num.js';
const set = (s) => new Set(s.split(/[\s,]+/).filter(Boolean).map(canon));
const UNITS = set('किलो किग्रा केजी kg kgs kilo ग्राम gram grams gm gms g लीटर litre liter litres ltr l एमएल ml पैकेट packet packets pkt पीस piece pieces pcs pc दर्जन dozen darjan बोरी बोरियाँ bori बोरा bora कट्टा katta कट्टे पेटी peti पेटियाँ carton box डिब्बा डिब्बे dibba dibbe बोतल बोतलें bottle bottles थैली थैलियाँ thaili नग nag मीटर meter गड्डी gaddi जोड़ी jodi प्लेट plate टिन tin पाउच pouch');
const MONEY = set('₹ रु रुपये रुपए रूपये रुपया रुपयों rs inr rupees rupee rupaye rupay rupye');
const UPI = set('upi यूपीआई phonepe फोनपे फ़ोनपे gpay जीपे googlepay paytm पेटीएम bhim भीम online ऑनलाइन आनलाइन transfer ट्रांसफर neft bank बैंक qr'), CASH = set('नकद नगद cash कैश nakad nagad');
const DUE = set('उधार उधारी udhaar udhar udhari udhaari credit खाते khate khaate बाकी baki baaki'), IN = set('जमा jama आए आये आया aaye aaya aya aye मिले मिला मिली mile mila mili चुकाए चुकाया चुकाये chukaye chukaya लौटाए लौटाया lautaye received recd');
const GAVE = set('दिए दिये दिया दी दे diye diya di de paid pay दिए। चुकता'), GOODS = set('माल maal mal खरीद खरीदा ख़रीदा खरीदी kharid kharida kharidi purchase purchased bought stock स्टॉक');
const HOME = set('घर ghar home घरखर्च'), BACK = set('वापसी wapsi vapsi return returned वापस wapas'), OLD = set('पुराना पुरानी purana purani पिछला pichla');
const COST = [['rent', set('किराया kiraya rent भाड़ा bhada')], ['power', set('बिजली bijli light electricity लाइट')], ['staff', set('मज़दूरी mazdoori majduri तनख्वाह तनख़्वाह tankhwah पगार pagar salary सैलरी स्टाफ staff कर्मचारी')], ['travel', set('ट्रांसपोर्ट transport ऑटो auto टेम्पो tempo पेट्रोल petrol डीज़ल diesel ढुलाई')], ['other', set('खर्च खर्चा kharch kharcha expense चाय-पानी रिचार्ज recharge मरम्मत repair सफाई safai पैकिंग packing कैरीबैग फोटोकॉपी चंदा chanda टैक्स tax लाइसेंस licence license')]];
// Goods every kirana sells. In "रमेश आटा 420 उधार" the name is रमेश, and आटा is what he took.
const THING = set('आटा atta aata maida मैदा सूजी sooji suji रवा rava बेसन besan चावल chawal chaval rice दाल daal dal चना chana राजमा rajma छोले chole मूंग moong उड़द urad अरहर arhar तुअर toor मसूर masoor चीनी chini cheeni sugar शक्कर shakkar गुड़ gud नमक namak salt तेल tel oil घी ghee दूध doodh dudh milk दही dahi curd पनीर paneer मक्खन makhan butter चाय chai tea चायपत्ती chaipatti कॉफी coffee बिस्कुट biscuit biscuits biskut ब्रेड bread अंडा अंडे anda ande egg eggs मैगी maggi नूडल नूडल्स noodles चिप्स chips कुरकुरे kurkure नमकीन namkeen साबुन sabun soap सर्फ surf शैंपू shampoo मंजन manjan टूथपेस्ट toothpaste कोल्डड्रिंक कोला cola pepsi coke पानी pani water माचिस machis अगरबत्ती agarbatti मसाला masala हल्दी haldi मिर्च mirch धनिया dhaniya जीरा jeera zeera आलू aloo aalu potato प्याज pyaz pyaaz onion टमाटर tamatar tomato सब्जी sabzi sabji vegetables फल fruit fruits सिगरेट cigarette बीड़ी beedi bidi गुटखा gutkha पान paan चॉकलेट chocolate टॉफी toffee आइसक्रीम icecream झाड़ू jhadu jhaadu बल्ब bulb पेन pen कॉपी राशन rashan ration गेहूं gehu gehun wheat बाजरा bajra पोहा poha साबूदाना sabudana काजू kaju बादाम badam किशमिश kishmish मूंगफली moongfali अचार achar पापड़ papad डिटर्जेंट detergent');
const FROM = set('से se from'), TO = set('को ko to'), BY = set('ने ne by'), OF = set('का के की ka ke ki of'), WALA = /^(वाला|वाले|वाली|wala|wale|wali|vala|vale)$/;
const TRADE = /(ट्रेडर|ट्रेडिंग|एजेंसी|एजेन्सी|सप्लायर|होलसेल|डिस्ट्रीब्यूटर|कंपनी|कम्पनी|एंटरप्राइज|मंडी|डेयरी|trader|trading|agenc|supplier|wholesale|distribut|company|enterprise|mandi|dairy)/;
const FILL = set('लिखो लिख लो likho likh lo है hai हैं था थे गया गए गई ले le gaya gaye gayi सामान saman samaan item कुल kul total बिक्री bikri sale sold बेचा becha में mein me पर par हुआ hua हुई और aur and जी ji खाता khata नाम भाई का। उसने usne आज aaj today की। रुपे');
const YESTERDAY = set('कल kal yesterday'), BEFORE = set('परसों परसो parso parson');
const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const round = (n) => Math.round(n * 100) / 100;

// 45+30*2 as a shop calculator reads it
export function sum(t) { const m = String(t).replace(/[x×]/gi, '*').replace(/\s+/g, '').replace(/[+*.]+$/, ''); if (!/^\d+(\.\d+)?([+*]\d+(\.\d+)?)*$/.test(m)) return null; return round(m.split('+').reduce((a, p) => a + p.split('*').reduce((x, y) => x * +y, 1), 0)); }
const tokens = (t) => t.replace(/[।|]/g, ' ').replace(/₹\s*/g, ' ₹ ').replace(/(\d)\/-/g, '$1 ').replace(/(\d+(?:\.\d+)?)\s*[x×*]\s*(?=\d)/gi, '$1*').replace(/(\d)\s*\+\s*(?=\d)/g, '$1+').replace(/(\d)([a-zA-Z\u0900-\u097f])/g, '$1 $2').replace(/([a-zA-Z\u0900-\u097f])(\d)/g, '$1 $2').split(/\s+/).map((w) => w.replace(/^[.:;!?'"()\-–]+|[.:;!?'"()\-–]+$/g, '')).filter(Boolean);
// रमेश and "ramesh" are one person: compare the consonants, and the vowel at the end.
const HEAR = { क: 'k', ख: 'k', ग: 'g', घ: 'g', ङ: 'n', च: 'c', छ: 'c', ज: 'j', झ: 'j', ञ: 'n', ट: 't', ठ: 't', ड: 'd', ढ: 'd', ण: 'n', त: 't', थ: 't', द: 'd', ध: 'd', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'b', म: 'm', य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v', श: 's', ष: 's', स: 's', 'ं': 'n', 'ृ': 'r' }, END = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o', ई: 'i', इ: 'i', ऊ: 'u', उ: 'u', आ: 'a', ए: 'e', ओ: 'o' };
export function sound(name) {
  const w = canon(name).trim(), dev = /[\u0900-\u097f]/.test(w); let k, end = '', first = '';
  if (dev) { k = [...w.replace(/ज्ञ/g, 'गय')].map((c) => HEAR[c] || '').join(''); end = END[w[w.length - 1]] || ''; first = /^[अ-औ]/.test(w) ? 'a' : ''; }
  else { const l = w.replace(/[^a-z]/g, ''); end = /[aeiou]$|[^aeiou]y$/.test(l) ? l.slice(-1).replace('y', 'i') : ''; if (/(ee|ii)$/.test(l)) end = 'i'; if (/oo$/.test(l)) end = 'u'; first = /^[aeiou]/.test(l) ? 'a' : ''; k = l.replace(/ksh/g, 'ks').replace(/chh?/g, 'C').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/([tdbgkj])h/g, '$1').replace(/c/g, 'k').replace(/C/g, 'c').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/([^aeiou])y$/, '$1').replace(/[aeiouh]/g, ''); }
  return first + k.replace(/(.)\1+/g, '$1').replace(/m(?=[pb])/g, 'n') + '|' + end;
}
export const same = (a, b) => { const x = canon(a).split(/\s+/).filter(Boolean), y = canon(b).split(/\s+/).filter(Boolean); return x.length === y.length && x.every((w, i) => w === y[i] || (/[a-z]/.test(w) !== /[a-z]/.test(y[i]) && sound(w) === sound(y[i]))); };
// Someone already in the khata with this name, or the few it could mean ("रमेश" when there are two)
export function whois(name, people) { const hit = people.filter((p) => same(p.name, name)); if (hit.length) return { one: hit[0], some: hit }; const w = String(name).trim().split(/\s+/), some = w[0] ? people.filter((p) => { const q = p.name.trim().split(/\s+/); return w.length === 1 ? q.length > 1 && q.some((x) => same(x, w[0])) : same(q[0], w[0]); }) : []; return { one: null, some, must: w.length === 1 && some.length > 0 }; }

// One piece of the sentence, broken into what matters.
function part(t, people) {
  const tok = tokens(t), f = {}, amts = [], left = []; let mark = -1;
  const known = people.filter((p) => p.name).sort((a, b) => b.name.length - a.name.length).find((p) => { const n = tokens(p.name).map(canon); for (let i = 0; i + n.length <= tok.length; i++) if (n.every((w, k) => same(tok[i + k], w))) { p.at = [i, n.length]; return true; } return false; });
  const inName = (i) => known && i >= known.at[0] && i < known.at[0] + known.at[1];
  for (let i = 0; i < tok.length; i++) {
    const w = canon(tok[i]), isUnit = (x) => x !== undefined && UNITS.has(canon(x)); if (inName(i)) { left.push([tok[i], i, 1]); continue; }
    if (/^\d+(\.\d+)?([+*]\d+(\.\d+)?)+$/.test(w)) { amts.push([sum(w), i]); continue; }
    const n = numberAt(tok, i, isUnit);
    if (n) { const next = tok[i + n[1]], real = n[0] >= 1; if (isUnit(next) || (/^\d+(\.\d+)?$/.test(w) && n[0] < 1)) { left.push([tok.slice(i, i + n[1] + (isUnit(next) ? 1 : 0)).join(' '), i]); i += n[1] - (isUnit(next) ? 0 : 1); continue; } if (real) { amts.push([n[0], i]); i += n[1] - 1; continue; } }
    if (MONEY.has(w)) continue;
    if (UPI.has(w)) f.upi = 1; else if (CASH.has(w)) f.cash = 1; else if (DUE.has(w)) f.due = 1; else if (IN.has(w)) f.in = 1; else if (GAVE.has(w)) f.gave = 1; else if (GOODS.has(w)) f.goods = 1; else if (HOME.has(w)) f.home = 1; else if (BACK.has(w)) f.back = 1; else if (OLD.has(w)) f.old = 1;
    else if (YESTERDAY.has(w)) f.ago = 1; else if (BEFORE.has(w)) f.ago = 2; else if (FROM.has(w)) { f.from = 1; mark = i; } else if (TO.has(w)) { f.to = 1; mark = i; } else if (BY.has(w)) { f.by = 1; mark = i; } else if (OF.has(w)) { f.of = 1; if (mark < 0 && !amts.length && left.length) f.ofAt = i; } else if (FILL.has(w)) f.fill = 1;
    else { const c = COST.find(([, s]) => s.has(w)); if (c) { f.cost = c[0]; if (c[0] !== 'other' || !/^(खर्च|खर्चा|kharch|kharcha|expense)$/.test(w)) f.costWord = tok[i]; } else left.push([tok[i], i]); }
  }
  // the words before "ne", "ko" or "se" are the name; without one, the words before the first amount
  const words = left.filter((x) => !x[2]), cut = mark >= 0 ? mark : f.ofAt ?? amts[0]?.[1] ?? 99, thing = (x) => THING.has(canon(x[0])) && !WALA.test(canon(tok[x[1] + 1] || '')), nameish = (x) => !/\d/.test(x[0]) && !thing(x);
  const name = known ? known.name : words.filter((x) => x[1] < cut && nameish(x)).map((x) => x[0]).join(' ') || (mark < 0 ? words.filter((x) => x[1] > cut && nameish(x)).map((x) => x[0]).join(' ') : '');
  const what = (known ? words : words.filter((x) => !(x[1] < cut && nameish(x)))).map((x) => x[0]).join(' ');
  const took = words.filter((x) => !nameish(x)).map((x) => x[0]).join(' ');
  return { f, amts, name, what, took, all: words.map((x) => x[0]).join(' '), known, tok };
}

// k: sale, got (someone paid us), paid (we paid someone), buy, cost, home, old (an old balance)
export function read(text, { people = [], now = new Date(), as = '', how = '', who = '' } = {}) {
  const t = String(text || '').replace(/(\d),(?=\d{2,3}(\D|$))/g, '$1').trim(); if (!t) return [];
  const order = bill(t); if (order) return [{ ...order, on: day(now) }];
  const flat = sum(t.replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d))); if (flat !== null) return flat > 0 ? [make({ f: {}, name: '', what: '' }, flat)] : [];
  let bits = t.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  bits = bits.flatMap((b) => { const s = b.split(/\s+(?:और|aur|and)\s+/i); return s.length > 1 && s.every((x) => part(x, people).amts.length) ? s : [b]; });
  const P = bits.map((b) => part(b, people)), out = [];
  for (const p of P) {
    const last = out[out.length - 1], plain = !p.name || p.f.fill;
    // "8000 का माल, 5000 दिए" and "500 का सामान, 200 नकद" are one entry with a part paid now
    if (last && p.amts.length === 1 && !p.name && !p.f.cost && !p.f.home && (p.f.gave || p.f.cash || p.f.upi || p.f.in || p.f.due) && ((last.k === 'buy') || (last.k === 'sale' && last.who)) && p.amts[0][0] <= last.amt) { const a = p.f.due && !p.f.gave && !p.f.cash && !p.f.upi ? last.amt - p.amts[0][0] : p.amts[0][0]; settle(last, a, p.f.upi ? 'upi' : 'cash'); last.split = true; continue; }
    if (!p.amts.length) { if (last && last.k === 'sale' && !last.who && plain) last.what = [last.what, p.all].filter(Boolean).join(', '); else if (P.length === 1) return []; continue; }
    const amt = round(p.amts.reduce((a, [n]) => a + n, 0)), e = make(p, amt);
    if (last && e.k === 'sale' && last.k === 'sale' && !e.who && !last.who && !as) { last.amt = round(last.amt + e.amt); last.what = [last.what, e.what].filter(Boolean).join(', '); settle(last, last.d ? 0 : last.amt, last.u ? 'upi' : 'cash'); continue; }
    out.push(e);
  }
  return out;

  function make({ f, name, what, took = '', all = '', known, tok = [] }, amt) {
    const pay = how || (f.upi ? 'upi' : 'cash'), date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (f.ago || 0)), e = { k: 'sale', amt, c: 0, u: 0, d: 0, who: '', what: '', on: day(date), sure: true };
    const owe = known ? known.bal || 0 : 0, trade = TRADE.test(canon(name)) || tok.some((w) => WALA.test(canon(w))), person = who || name;
    let k = as;
    if (!k) {
      if (f.home && !f.due) k = 'home'; else if (f.cost && !(f.due && known)) k = 'cost'; else if (f.old && person) k = 'old'; else if (f.goods && !f.by) k = f.from || f.gave || f.due || f.of || !known ? 'buy' : 'sale';
      else if (f.by && (f.gave || f.in || f.cash || f.upi)) k = 'got'; else if (f.to && f.due) k = 'due'; else if (f.to && (f.gave || f.cash || f.upi)) k = known ? (owe < 0 || known.sup ? 'paid' : 'lend') : trade ? 'buy' : 'due';
      else if (f.in && (person || f.from)) k = 'got'; else if (f.from && f.gave) k = 'got'; else if (f.from && (f.cash || f.upi)) k = 'got'; else if (f.due) k = person ? (trade && !known && f.from ? 'buy' : 'due') : 'due'; else if (f.back) k = 'back';
      else if (known && f.gave) k = 'got'; else if (known && !f.of && !f.cash && !f.upi) { k = known.sup ? 'paid' : 'due'; e.sure = false; } else if (trade && f.gave) k = 'buy'; else if (f.gave && name) { k = 'got'; e.sure = false; } else if (f.gave && took && !f.by) { k = 'buy'; e.sure = false; } else k = 'sale';
    }
    if (k === 'due') { e.k = 'sale'; e.who = person; e.what = known || f.to || f.by ? what : took; e.d = amt; e.need = !person; }
    else if (k === 'sale' || k === 'back') { e.k = 'sale'; e.what = all; if (k === 'back') { e.amt = -amt; e.back = true; } if (how === 'khata' || (who && !how)) { e.who = person; e.d = e.amt; e.what = known ? what : who ? all : ''; } else settle(e, e.amt, pay); }
    else if (k === 'got') { e.k = 'got'; e.who = person; settle(e, amt, pay); e.d = 0; e.need = !person; }
    else if (k === 'paid' || k === 'lend') { e.k = 'paid'; e.who = person; settle(e, amt, pay); e.d = 0; e.need = !person; }
    else if (k === 'buy') { e.k = 'buy'; e.who = person; e.what = known || f.from || f.to ? what : ''; if (f.due && !f.gave) { e.d = amt; e.need = !person; } else settle(e, amt, pay); if (!known && !f.from && !f.to && !trade && !who) { e.who = ''; e.what = all; } }
    else if (k === 'cost') { e.k = 'cost'; e.cat = f.cost || 'other'; e.what = f.costWord ? [f.costWord, all].filter(Boolean).join(' ') : all; settle(e, amt, pay); }
    else if (k === 'home') { e.k = 'home'; e.what = all; settle(e, amt, pay); }
    else if (k === 'old') { e.k = 'old'; e.who = person; e.d = amt; e.need = !person; }
    return e;
  }
}
// An order from the shop's own page, pasted in from WhatsApp
function bill(t) { const rows = [...t.matchAll(/^\s*\d+\.\s*(.+?)\s*×\s*(\d+)\s*=\s*₹?\s*([\d,.]+)\s*$/gm)]; if (!rows.length) return null; const amt = round(rows.reduce((a, m) => a + +m[3].replace(/,/g, ''), 0)), name = /^(?:नाम|Name):\s*(.+)$/m.exec(t); return { k: 'sale', amt, c: amt, u: 0, d: 0, who: name ? name[1].trim().slice(0, 40) : '', what: rows.map((m) => (+m[2] > 1 ? `${m[1]} ×${m[2]}` : m[1])).join(', '), order: true, sure: true }; }
// How much of an entry is paid now, and how. The rest goes on the khata.
export function settle(e, now, how = 'cash') { const n = round(Math.abs(now) > Math.abs(e.amt) ? e.amt : now); e.c = how === 'upi' ? 0 : n; e.u = how === 'upi' ? n : 0; e.d = e.k === 'sale' || e.k === 'buy' ? round(e.amt - n) : 0; return e; }

// "चीनी 45, आटा 5 किलो 240" becomes a price list, and "चीनी 2 बोरी, माचिस" a list of things to order.
export function prices(text) { return String(text).replace(/(\d),(?=\d{3}(\D|$))/g, '$1').split(/[\n,;]+/).map((x) => { const p = part(x, []), a = p.amts[p.amts.length - 1]; return a && p.all ? { name: p.all, price: a[0] } : null; }).filter(Boolean); }
export const wants = (text) => String(text).split(/[\n,;]+|\s+(?:और|aur|and)\s+/i).map((x) => x.trim()).filter(Boolean);
