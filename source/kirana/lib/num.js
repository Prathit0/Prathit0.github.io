// Numbers the way shops say them: 250, ₹1,250, २५०, "ढाई सौ", "sawa do sau", "साढ़े तीन हज़ार".
// canon() puts every spelling of a word into one form, so हज़ार and हजार are the same word.
export const canon = (w) => String(w).normalize('NFD').replace(/[\u093c\u200c\u200d]/g, '').replace(/\u0901/g, '\u0902').replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d)).toLowerCase().normalize('NFC');
const LIST = `शून्य,एक,दो,तीन,चार,पाँच,छह,सात,आठ,नौ,दस,ग्यारह,बारह,तेरह,चौदह,पंद्रह,सोलह,सत्रह,अठारह,उन्नीस,बीस,इक्कीस,बाईस,तेईस,चौबीस,पच्चीस,छब्बीस,सत्ताईस,अट्ठाईस,उनतीस,तीस,इकतीस,बत्तीस,तैंतीस,चौंतीस,पैंतीस,छत्तीस,सैंतीस,अड़तीस,उनतालीस,चालीस,इकतालीस,बयालीस,तैंतालीस,चौवालीस,पैंतालीस,छियालीस,सैंतालीस,अड़तालीस,उनचास,पचास,इक्यावन,बावन,तिरपन,चौवन,पचपन,छप्पन,सत्तावन,अट्ठावन,उनसठ,साठ,इकसठ,बासठ,तिरसठ,चौंसठ,पैंसठ,छियासठ,सड़सठ,अड़सठ,उनहत्तर,सत्तर,इकहत्तर,बहत्तर,तिहत्तर,चौहत्तर,पचहत्तर,छिहत्तर,सतहत्तर,अठहत्तर,उन्यासी,अस्सी,इक्यासी,बयासी,तिरासी,चौरासी,पचासी,छियासी,सत्तासी,अट्ठासी,नवासी,नब्बे,इक्यानवे,बानवे,तिरानवे,चौरानवे,पचानवे,छियानवे,सत्तानवे,अट्ठानवे,निन्यानवे`.split(',');
const MORE = { पांच: 5, छः: 6, छ: 6, छे: 6, पन्द्रह: 15, पंद्रा: 15, अठ्ठाईस: 28, इकत्तीस: 31, चवालीस: 44, तिरेपन: 53, अठ्ठावन: 58, उनासी: 79, सतासी: 87, अठासी: 88, अठ्ठासी: 88, इक्यानबे: 91, बानबे: 92, तिरानबे: 93, चौरानबे: 94, पंचानवे: 95, पंचानबे: 95, पचानबे: 95, छियानबे: 96, सत्तानबे: 97, अट्ठानबे: 98, अठानवे: 98, निन्यानबे: 99,
  ek: 1, teen: 3, tin: 3, char: 4, chaar: 4, panch: 5, paanch: 5, paanch: 5, chhe: 6, chhah: 6, che: 6, saat: 7, sat: 7, aath: 8, ath: 8, nau: 9, das: 10, dus: 10, gyarah: 11, barah: 12, baarah: 12, terah: 13, chaudah: 14, pandrah: 15, pandra: 15, solah: 16, satrah: 17, atharah: 18, unnis: 19, bees: 20, bis: 20, ikkis: 21, bais: 22, teis: 23, chaubis: 24, pachis: 25, pachchis: 25, pachees: 25, chhabbis: 26, tees: 30, pentis: 35, paintis: 35, chalis: 40, chaalis: 40, chalees: 40, paintalis: 45, pachas: 50, pachaas: 50, pachpan: 55, saath: 60, painsath: 65, sattar: 70, pachattar: 75, pachhattar: 75, pachhatar: 75, assi: 80, pachasi: 85, nabbe: 90, pachanve: 95,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const UNIT = new Map(); LIST.forEach((w, i) => UNIT.set(canon(w), i)); Object.entries(MORE).forEach(([w, n]) => UNIT.set(canon(w), n));
const map = (o) => new Map(Object.entries(o).flatMap(([k, v]) => k.split(' ').map((w) => [canon(w), v])));
const TIMES = map({ 'सौ sau hundred': 100, 'हज़ार hazaar hazar hajar hajaar thousand': 1000, 'लाख lakh lac': 100000 });
const WHOLE = map({ 'डेढ़ dedh derh dedhh': 1.5, 'ढाई अढ़ाई dhai dhaai adhai': 2.5 }), PLUS = map({ 'सवा sawa sava': 0.25, 'साढ़े saadhe sadhe sadhee saade': 0.5, 'पौने paune pone': -0.25 });
const DO = new Set(['do']); // "do" is two only when a hundred, a thousand or a measure follows

export const isTimes = (w) => TIMES.has(canon(w));
// Reads a number that starts at token i. Returns [value, tokens used, true when it was written in words] or null.
export function numberAt(tok, i, measure = () => false) {
  const c = (k) => canon(tok[k] ?? '');
  if (/^\d+(\.\d+)?$/.test(c(i))) { let v = +c(i), n = 1; if (TIMES.has(c(i + 1)) && v < 1000) { v *= TIMES.get(c(i + 1)); n = 2; const rest = numberAt(tok, i + 2, measure); if (rest && rest[0] < TIMES.get(c(i + 1)) && rest[0] >= (TIMES.get(c(i + 1)) > 100 ? 100 : 1) && !measure(tok[i + 2 + rest[1]])) return [v + rest[0], n + rest[1], true]; } return [v, n, false]; }
  const w = words(i); return w && [w[0], w[1], true];
  function words(k0) {
    let k = k0, sum = 0, top = Infinity, seen = false;
    for (;;) {
      let v = null, used = 0; const a = c(k);
      if (WHOLE.has(a)) { v = WHOLE.get(a); used = 1; } else if (PLUS.has(a)) { const u = UNIT.get(c(k + 1)) ?? (DO.has(c(k + 1)) ? 2 : undefined) ?? (/^\d+$/.test(c(k + 1)) ? +c(k + 1) : undefined); if (u !== undefined) { v = u + PLUS.get(a); used = 2; } else if (TIMES.has(c(k + 1))) { v = 1 + PLUS.get(a); used = 1; } }
      else if (UNIT.has(a)) { v = UNIT.get(a); used = 1; if (v >= 20 && v % 10 === 0 && /^[a-z]/.test(a) && UNIT.get(c(k + 1)) < 10) { v += UNIT.get(c(k + 1)); used = 2; } } else if (DO.has(a) && (TIMES.has(c(k + 1)) || measure(tok[k + 1]))) { v = 2; used = 1; } else if (TIMES.has(a)) { v = 1; used = 0; }
      if (v === null) break;
      const m = TIMES.get(c(k + used)); if (m && m < top) { sum += v * m; top = m; k += used + 1; seen = true; continue; }
      if (used === 0) break; if (v < top && (!seen || Number.isInteger(v))) { sum += v; k += used; seen = true; } break;
    }
    return seen ? [Math.round(sum * 100) / 100, k - k0] : null;
  }
}
