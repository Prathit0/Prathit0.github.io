// Worksheets. A code such as K7Q2 plus the choices always makes the same paper, so nothing needs saving anywhere.
import { generate } from './generators'
import { makeRng } from './rng'
import { SKILLS, START, topicsAt } from './skills'

export const TOPIC = {
  addsub: 'Adding and subtracting', mult: 'Multiplying and dividing', bodmas: 'Order of operations', powerroot: 'Squares and roots', lcm_hcf: 'LCM and HCF', estimation: 'Estimating',
  fraction: 'Fractions', percent: 'Percentages', percent_change: 'Percentage change', ratio: 'Ratio', average: 'Averages',
  discount: 'Discounts', profitloss: 'Profit and loss', si: 'Simple interest', ci: 'Compound interest', emi: 'EMIs', rule72: 'Doubling time',
  algebra: 'Algebra', ages: 'Ages', speed: 'Speed and distance', work: 'Time and work', geometry: 'Shapes and area', unitconv: 'Units',
  di_table: 'Reading tables', probability: 'Probability', perm_comb: 'Counting arrangements', expected_value: 'Expected value',
  series_number: 'Number series', series_letter: 'Letter series', coding: 'Codes', odd_one: 'Odd one out', analogy: 'Analogies',
  syllogism: 'Syllogisms', statement: 'If and then', direction: 'Directions', relation: 'Family puzzles', ordering: 'Order and rank', calendar: 'Calendar', clock: 'Clocks', synonym: 'Synonyms', antonym: 'Opposites',
}
export const offered = (who) => SKILLS.map((s) => ({ ...s, list: topicsAt(s, START[who]) }))
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETTERS[b % LETTERS.length]).join('')

// Every set asks the same topic at the same level in the same place, with different numbers.
export function makeSheet({ who, topics, n, code }, set) {
  const plan = makeRng(`sheet:${code}`), base = START[who], out = [], seen = new Set()
  const order = []; while (order.length < n) order.push(...plan.shuffle(topics))
  for (let i = 0; i < n; i++) {
    const lv = Math.max(1, Math.min(10, base + (i < n * 0.3 ? -1 : i < n * 0.8 ? 0 : 1)))
    let q = null
    for (let k = 0; k < 30 && !q; k++) { const x = generate(order[i], makeRng(`sheet:${code}:${set}:${i}:${k}`), lv); if (x && !seen.has(x.q)) q = x }
    for (let k = 0; k < 30 && !q; k++) { const x = generate(topics[k % topics.length], makeRng(`sheet:${code}:${set}:${i}:x${k}`), lv); if (x && !seen.has(x.q)) q = x }
    if (q) { seen.add(q.q); out.push(q) }
  }
  return out
}
export const pack = (s) => [s.who, s.topics.join(','), s.n, s.code, encodeURIComponent(s.title || '')].join('/')
export function unpack(text) {
  const [who, t, n, code, title] = text.split('/'); let name = ''
  try { name = decodeURIComponent(title || '').slice(0, 80) } catch { /* broken link */ }
  const topics = (t || '').split(',').filter((x) => TOPIC[x])
  return START[who] && topics.length && /^[A-Z2-9]{4}$/.test(code || '') ? { who, topics, n: Math.max(5, Math.min(30, Number(n) || 10)), code, title: name } : null
}
