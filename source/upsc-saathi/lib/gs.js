// GS practice: polity from data/polity.js, places from data/places.js, and India's rankings from data/india.js.
import { INDEXES, STATES } from '../data/india.js';
import { KIND, PLACES } from '../data/places.js';
import { POLITY } from '../data/polity.js';
import { listOptions, makeRng, numericOptions } from './rng.js';

export const last = (x) => x.past[x.past.length - 1], plain = (x) => x.full.replace(/ \d{4}$/, '');
const mk = ({ options, correct }, q, why, part) => ({ q, o: options, c: correct, why, part });
const place = (r, [k, n, clue]) => mk(listOptions(r, n, r.shuffle(PLACES.filter((p) => p[0] === k && p[1] !== n)).map((p) => p[1])), `Which ${KIND[k]} is this?\n${clue}`, `${n}. ${clue}`, 'place');
const law = (r, [q, o, c, why], i) => { const keep = o.some((x) => /^(None|All) of|^All three|^Both/.test(x)) || o.every((x) => /^[\d,.%₹ ]+$/.test(x)), at = keep ? [0, 1, 2, 3] : r.shuffle([0, 1, 2, 3]); return { q, o: at.map((k) => o[k]), c: at.indexOf(c), why, part: 'polity', pid: 'p' + i }; };

// Made from the table of rankings, so they stay right whenever the table is updated.
export function ranks(r, n) {
  const out = [], bodies = [...new Set(INDEXES.map((x) => x.by)), 'NITI Aayog'], p = r.shuffle([...INDEXES]);
  const who = (x) => mk(listOptions(r, x.by, r.shuffle(bodies.filter((b) => b !== x.by && !b.includes(x.by) && !x.by.includes(b)))), `Who publishes the ${plain(x)}?`, `${x.by}. ${x.what}`, 'rank');
  const where = (x) => mk(numericOptions(r, last(x)[1]), `What is India's rank in the ${x.full}?`, `${last(x)[1]} out of ${x.of} ${x.unit}. ${x.past.length > 1 ? `In the ${x.past[x.past.length - 2][0]} edition it was ${x.past[x.past.length - 2][1]}.` : ''}`, 'rank');
  const what = (x) => mk(listOptions(r, plain(x), r.shuffle(INDEXES.filter((y) => y !== x).map(plain))), `Which index looks at this?\n${x.what}`, `The ${plain(x)}, from ${x.by}.`, 'rank');
  const state = () => { for (let i = 0; i < 80; i++) { const s = r.sample(STATES, 4).sort((a, b) => b[7] - a[7]); if (s[0][7] - s[1][7] >= 3) return mk(listOptions(r, s[0][1], s.slice(1).map((x) => x[1])), 'Which of these scored highest in the SDG India Index 2023-24?', `${s.map((x) => `${x[1]} ${x[7]}`).join(', ')}. NITI Aayog publishes this index.`, 'rank'); } return who(p[0]); };
  const turn = [who, where, what, who, where, who, state, where, what, who]; for (let i = 0; i < n; i++) out.push(turn[i % 10] === state ? state() : turn[i % 10](p[i % p.length])); return r.shuffle(out);
}
export function buildGs(size, seed, seen = []) {
  const r = makeRng(`gs:${seed}`), half = Math.round(size / 2), q = Math.round(size / 4), all = POLITY.map((x, i) => [x, i]);
  const fresh = r.shuffle(all.filter(([, i]) => !seen.includes('p' + i))), used = r.shuffle(all.filter(([, i]) => seen.includes('p' + i)));
  return [...[...fresh, ...used].slice(0, half).map(([x, i]) => law(r, x, i)), ...r.sample(PLACES, q).map((x) => place(r, x)), ...ranks(r, size - half - q)].map((x) => [r.int(0, 1e6), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
