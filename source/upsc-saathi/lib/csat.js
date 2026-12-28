// Makes a CSAT-style test from a seed. Every answer is worked out by the code, and most are checked by trying every case.
import { PASSAGES } from '../data/passages.js';
import { generate } from './generators.js';
import { listOptions, makeRng, numericOptions } from './rng.js';

const NAMES = ['Asha', 'Bala', 'Chitra', 'Dev', 'Esha', 'Farid', 'Gita', 'Hari'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b;
const num = (r, q, ans, why, f = String) => { const { options, correct } = numericOptions(r, ans, f); return { q, o: options, c: correct, why }; };
const list = (r, q, ans, others, why) => { const { options, correct } = listOptions(r, ans, r.shuffle(others)); return { q, o: options, c: correct, why }; };
const some = (r, f) => { for (let i = 0; i < 3000; i++) { const x = f(); if (x) return x; } return null; };

const TANKS = []; for (let a = 6; a <= 24; a++) for (let b = a + 1; b <= 30; b++) for (let c = 10; c <= 60; c++) { const up = b * c + a * c - a * b, t = (a * b * c) / up; if (up > 0 && Number.isInteger(t) && t > 3 && t < 40 && c !== b) TANKS.push({ a, b, c, t }); }

const NUMBER = {
  lastDigit(r) { const a = r.pick([2, 3, 7, 8]), n = r.int(21, 199), cyc = [1, 2, 3, 4].map((k) => a ** k % 10), ans = cyc[(n - 1) % 4]; return list(r, `What is the digit in the units place of ${a} raised to the power ${n}?`, String(ans), [...new Set([...cyc, 0, 1, 5])].filter((x) => x !== ans).map(String), `The units digits of the powers of ${a} repeat as ${cyc.join(', ')}. ${n} leaves ${n % 4 || 'no'} remainder when divided by 4, so it is number ${n % 4 || 4} in that list: ${ans}.`); },
  divisible(r) { const N = r.pick([200, 250, 300, 400, 500]), a = r.pick([4, 6, 8, 9]), b = r.pick([5, 6, 7, 10, 12].filter((x) => x % a && a % x)), l = lcm(a, b), both = r.bool(); const all = Array.from({ length: N }, (_, i) => i + 1); return both ? num(r, `How many whole numbers from 1 to ${N} can be divided exactly by both ${a} and ${b}?`, all.filter((x) => x % a === 0 && x % b === 0).length, `A number divisible by both is divisible by their LCM, ${l}. ${N} ÷ ${l} gives ${Math.floor(N / l)}.`) : num(r, `How many whole numbers from 1 to ${N} can be divided exactly by ${a} but not by ${b}?`, all.filter((x) => x % a === 0 && x % b).length, `${Math.floor(N / a)} numbers are divisible by ${a}. Of these, ${Math.floor(N / l)} are also divisible by ${b} (multiples of ${l}). ${Math.floor(N / a)} − ${Math.floor(N / l)} = ${Math.floor(N / a) - Math.floor(N / l)}.`); },
  digits(r) { const d = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 5).sort(), even = d.filter((x) => x % 2 === 0).length, odd = 5 - even, want = r.bool() ? 'even' : 'odd', k = want === 'even' ? even : odd; if (!k) return null; return num(r, `Using the digits ${d.join(', ')}, with no digit used twice, how many three-digit ${want} numbers can be made?`, k * 12, `The last digit must be ${want}: ${k} choice${k > 1 ? 's' : ''}. The other two places can then be filled in 4 × 3 = 12 ways. ${k} × 12 = ${k * 12}.`); },
  remainder(r) { const d = r.pick([7, 9, 11, 13]), a = r.int(2, d - 1), m = r.int(2, 6), ans = (a * m) % d; return num(r, `A number leaves a remainder of ${a} when divided by ${d}. What is the remainder when ${m} times that number is divided by ${d}?`, ans, `Only the remainder matters: ${m} × ${a} = ${m * a}, and ${m * a} divided by ${d} leaves ${ans}.`); },
  cube(r) { const n = r.int(4, 8), k = r.int(0, 2), ans = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2)][k], w = ['no face painted', 'exactly one face painted', 'exactly two faces painted'][k]; return num(r, `A solid cube is painted on all six faces and then cut into ${n ** 3} equal small cubes. How many small cubes have ${w}?`, ans, `The cube is ${n} small cubes along each edge. ${['Unpainted ones form an inner cube with side n − 2', 'One-face ones sit inside each of the 6 faces, (n − 2)² on each', 'Two-face ones sit along the 12 edges, n − 2 on each'][k]}, so the count is ${ans}.`); },
};
const ARITH = {
  pipes(r) { const x = r.pick(TANKS); return num(r, `One pipe fills a tank in ${x.a} hours and another in ${x.b} hours. A leak empties the full tank in ${x.c} hours. With both pipes open and the leak running, how many hours does an empty tank take to fill?`, x.t, `In one hour the tank gains 1/${x.a} + 1/${x.b} − 1/${x.c} = 1/${x.t} of itself. So it fills in ${x.t} hours.`); },
  trains(r) { const x = some(r, () => { const l1 = r.int(10, 30) * 10, l2 = r.int(10, 30) * 10, s1 = r.int(4, 12) * 6, s2 = r.int(4, 12) * 6, t = ((l1 + l2) * 18) / (5 * (s1 + s2)); return l1 !== l2 && s1 !== s2 && Number.isInteger(t) && t > 5 ? { l1, l2, s1, s2, t } : null; }); if (!x) return null; return num(r, `Two trains, ${x.l1} m and ${x.l2} m long, run towards each other on parallel tracks at ${x.s1} km/h and ${x.s2} km/h. How many seconds do they take to cross each other?`, x.t, `They close in at ${x.s1 + x.s2} km/h, which is ${((x.s1 + x.s2) * 5) / 18 % 1 ? (((x.s1 + x.s2) * 5) / 18).toFixed(2) : ((x.s1 + x.s2) * 5) / 18} m/s. Together they are ${x.l1 + x.l2} m long, so it takes ${x.t} seconds.`); },
  newcomer(r) { const n = r.int(6, 12), a = r.int(22, 40), old = r.int(a - 12, a + 10), d = r.pick([1, 2, 3]); return num(r, `The average age of ${n} people is ${a} years. One of them, aged ${old}, leaves and a new person joins. The average rises by ${d} year${d > 1 ? 's' : ''}. How old is the new person?`, old + n * d, `The total age rises by ${n} × ${d} = ${n * d}. So the new person is ${n * d} years older than the one who left: ${old} + ${n * d} = ${old + n * d}.`); },
  mixture(r) { const x = some(r, () => { const m = r.int(2, 5), w = 1, k = r.int(4, 12), w2 = r.int(2, 4), milk = m * k, water = w * k, need = (milk * w2) / m; return need > water ? { m, w, w2, all: milk + water, milk, water, add: need - water } : null; }); if (!x) return null; return num(r, `${x.all} litres of a mixture has milk and water in the ratio ${x.m}:${x.w}. How many litres of water must be added to make the ratio ${x.m}:${x.w2}?`, x.add, `There are ${x.milk} litres of milk and ${x.water} of water. For ${x.m}:${x.w2}, the water has to be ${x.water + x.add} litres. ${x.water + x.add} − ${x.water} = ${x.add}.`); },
  chain(r) { const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40].filter((x) => x !== p)), net = Math.round((p - q - (p * q) / 100) * 100) / 100, say = (v) => (v === 0 ? 'No change' : `${v > 0 ? 'Up' : 'Down'} by ${Math.abs(v)}%`); return list(r, `The price of an item goes up by ${p}% and then comes down by ${q}%. What is the change from the first price?`, say(net), [...new Set([p - q, net + 2, net - 2, -net, p - q + 1].map((v) => say(Math.round(v * 100) / 100)))].filter((x) => x !== say(net)), `Take ₹100. It becomes ₹${100 + p}, and ${q}% off that leaves ₹${100 + net}. So the change is ${say(net).toLowerCase()}. The second percentage is taken on a different amount.`); },
  neither(r) { const both = r.int(8, 24), a = both + r.int(10, 40), b = both + r.int(10, 40), none = r.int(5, 25), all = a + b - both + none; return num(r, `Of ${all} students, ${a} play cricket, ${b} play football and ${both} play both. How many play neither?`, none, `At least one game: ${a} + ${b} − ${both} = ${a + b - both}. Neither: ${all} − ${a + b - both} = ${none}.`); },
};
const PROVE = ['Statement 1 alone is enough, but statement 2 alone is not', 'Statement 2 alone is enough, but statement 1 alone is not', 'Both together are enough, but neither alone is', 'Even both together are not enough'];
const REASON = {
  enough(r) { // [question, a statement that settles it, two that settle it only together, two that never do]
    const s = r.int(7, 15), d = r.int(1, 5), k = r.int(2, 4), age = r.int(12, 40), n = r.int(3, 9);
    const T = r.pick([
      { q: 'What is the value of x + y?', yes: [`2x + 2y = ${2 * s}`, `The average of x and y is ${s / 2}`], pair: [`x − y = ${d}`, `x = ${k}y`], no: [[`x = ${k}y`, `2x = ${2 * k}y`]], why: ['x + y follows directly from that equation', 'two different equations fix x and y', 'the two statements say the same thing'] },
      { q: 'Is the whole number n even?', yes: ['n + 1 is odd', 'n is divisible by 4'], pair: ['n is a prime number', 'n is greater than 2'], no: [['n is divisible by 3', 'n is divisible by 5']], why: ['it settles whether n is even', 'the only even prime is 2, so a prime above 2 is odd', '15 and 30 fit both, and only one of them is even'] },
      { q: 'How old is Meera today?', yes: [`In ${n} years Meera will be ${age + n}`, `${n} years ago Meera was ${age - n}`], pair: [`Meera is ${n} years older than her brother`, `Her brother is ${age - n} years old`], no: [[`Meera is ${n} years older than her brother`, `Her brother was born ${n} years after her`]], why: ['her age follows from it', 'her brother’s age and the difference give hers', 'the two statements say the same thing'] },
    ]);
    const type = r.int(0, 3), no = r.pick([...T.pair, ...T.no[0]].filter((x) => x !== 'n is a prime number')), yes = r.pick(T.yes);
    const [a, b, w] = type === 0 ? [yes, no, 0] : type === 1 ? [no, yes, 0] : type === 2 ? [...r.shuffle(T.pair), 1] : [...r.shuffle(T.no[0]), 2];
    return { q: `${T.q}\n1. ${a}.\n2. ${b}.`, o: PROVE, c: type, why: `${type < 2 ? `Statement ${type + 1} is enough because ${T.why[0]}. The other one leaves more than one possibility.` : type === 2 ? `Neither is enough alone, but ${T.why[1]}.` : `Even together they leave more than one possibility: ${T.why[2]}.`}` };
  },
  row(r) {
    const p = r.sample(NAMES, 5), all = []; const perm = (a, l) => { if (!l.length) all.push(a); l.forEach((x, i) => perm([...a, x], [...l.slice(0, i), ...l.slice(i + 1)])); }; perm([], [...p].sort());
    const at = (o, x) => o.indexOf(x), clues = [];
    p.forEach((a, i) => p.forEach((b, j) => { if (i >= j) return; if (j - i === 1) clues.push([`${a} is just to the left of ${b}`, (o) => at(o, b) - at(o, a) === 1, 1]); else clues.push([`${a} and ${b} do not sit next to each other`, (o) => Math.abs(at(o, b) - at(o, a)) > 1, 3]); if (j - i === 3) clues.push([`Exactly two people sit between ${a} and ${b}`, (o) => Math.abs(at(o, b) - at(o, a)) === 3, 2]); clues.push([`${b} sits somewhere to the right of ${a}`, (o) => at(o, b) > at(o, a), 3]); }));
    clues.push([`${p[r.pick([0, 4])]} sits at one end`, null, 2]); const e = clues[clues.length - 1], end = e[0].split(' ')[0]; e[1] = (o) => at(o, end) === 0 || at(o, end) === 4;
    let left = all, used = []; for (const c of r.shuffle(clues)) { const n = left.filter(c[1]); if (n.length < left.length) { left = n; used.push(c); } if (left.length === 1) break; }
    if (left.length !== 1) return null;
    used = used.filter((c, i) => { const rest = used.filter((_, k) => k !== i); if (all.filter((o) => rest.every((x) => x[1](o))).length === 1) { used[i] = [c[0], () => true]; return false; } return true; });
    if (used.length > 5) return null;
    return list(r, `Five friends, ${[...p].sort().join(', ')}, sit in a row facing north.\n${used.map((c) => c[0] + '.').join('\n')}\nWho sits in the middle?`, p[2], p.filter((x) => x !== p[2]), `Only one order fits every clue. From left to right it is ${p.join(', ')}.`);
  },
  weekday(r) { const y = r.int(2027, 2032), m = r.int(0, 11), d = r.int(1, 28), n = r.int(45, 330), a = new Date(Date.UTC(y, m, d)), b = new Date(+a + n * 864e5), A = DAYS[a.getUTCDay()], B = DAYS[b.getUTCDay()]; return list(r, `If today is ${A}, which day will it be ${n} days from now?`, B, DAYS.filter((x) => x !== B), `Every 7 days the same day returns. ${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}, so count ${n % 7} day${n % 7 === 1 ? '' : 's'} on from ${A}: ${B}.`); },
  clock(r) { const h = r.int(1, 11), m = r.pick([10, 20, 24, 30, 36, 40, 48, 50]); let a = Math.abs(30 * h - 5.5 * m); if (a > 180) a = 360 - a; return a % 1 || a === 0 ? null : num(r, `What is the smaller angle, in degrees, between the hands of a clock at ${h}:${String(m).padStart(2, '0')}?`, a, `The hour hand is at 30 × ${h} + ${m} ÷ 2 = ${30 * h + m / 2}°. The minute hand is at 6 × ${m} = ${6 * m}°. The smaller angle between them is ${a}°.`); },
};
const more = { NUMBER: ['series_number', 'perm_comb'], ARITH: ['speed', 'profitloss', 'ci', 'ratio', 'di_table'], REASON: ['syllogism', 'direction', 'relation', 'coding', 'statement'] };
export const PARTS = { read: 'Comprehension', NUMBER: 'Numbers', ARITH: 'Arithmetic and data', REASON: 'Reasoning' };
const SETS = { NUMBER, ARITH, REASON };

export function make(kind, r) { // one question of a kind
  const names = [...Object.keys(SETS[kind]), ...more[kind]];
  for (let i = 0; i < 40; i++) { const n = r.pick(names), x = SETS[kind][n] ? SETS[kind][n](r) : generate(n, r, 9); if (x && new Set(x.o).size === x.o.length && x.o.length === 4) return { ...x, part: kind, name: n }; }
  return null;
}
export const SIZES = [[10, 15], [20, 30], [40, 60]];
export function build(size, seed, seen = []) {
  const r = makeRng(`csat:${seed}`), out = [], texts = new Set(), last = [];
  const fresh = r.shuffle(PASSAGES.filter((p) => !seen.includes(p.id))), used = r.shuffle(PASSAGES.filter((p) => seen.includes(p.id)));
  [...fresh, ...used].slice(0, { 10: 1, 20: 3, 40: 6 }[size]).forEach((p) => p.q.forEach(([q, o, c, why]) => { const keep = /^\d|^(Both|Neither)/.test(o[0]), order = keep ? [0, 1, 2, 3] : r.shuffle([0, 1, 2, 3]); out.push({ passage: p.text, pid: p.id, q, o: order.map((i) => o[i]), c: order.indexOf(c), why, part: 'read' }); }));
  const turn = ['ARITH', 'NUMBER', 'REASON'];
  for (let i = 0, g = 0; out.length < size && g < 2000; g++) { const x = make(turn[i % 3], r); if (!x || texts.has(x.q) || last.slice(-6).includes(x.name)) continue; texts.add(x.q); last.push(x.name); out.push(x); i++; }
  return out;
}
// UPSC marking for CSAT: 2.5 for a right answer, a third of that off for a wrong one, nothing for a blank.
export const score = (ok, bad, each = 2.5) => Math.round((ok * each - (bad * each) / 3) * 100) / 100;
export const PASS = 1 / 3;
