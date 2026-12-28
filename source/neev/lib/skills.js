// The gap check and the daily five. Nine skills, each with a running estimate of how far up the classes it holds.
import { GROUPS, buildChapterQuestions } from './curriculum'
import { generate } from './generators'
import { makeRng, todaySeed } from './rng'

export const SKILLS = [
  { id: 'number', name: 'Numbers', t: ['addsub', 'mult', 'bodmas', 'powerroot', 'lcm_hcf', 'estimation'] },
  { id: 'parts', name: 'Fractions and percent', t: ['fraction', 'percent', 'percent_change', 'ratio', 'average'] },
  { id: 'money', name: 'Money', t: ['discount', 'profitloss', 'si', 'ci', 'emi', 'rule72'] },
  { id: 'rates', name: 'Algebra and speed', t: ['algebra', 'ages', 'speed', 'work'] },
  { id: 'shape', name: 'Shapes and units', t: ['geometry', 'unitconv'] },
  { id: 'data', name: 'Data and chance', t: ['di_table', 'probability', 'perm_comb', 'expected_value'] },
  { id: 'pattern', name: 'Patterns', t: ['series_number', 'series_letter', 'coding', 'odd_one', 'analogy'] },
  { id: 'logic', name: 'Logic', t: ['syllogism', 'statement', 'direction', 'relation', 'ordering', 'calendar', 'clock'] },
  { id: 'word', name: 'Words', t: ['synonym', 'antonym'] },
]
// Level 2 is a Class 6 question here, level 3 is Class 7, and so on up to level 9 for college.
export const STEPS = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'College']
export const START = { class6: 2, class7: 3, class8: 4, class9: 5, class10: 6, class11: 7, class12: 8, college: 9, working: 7, nonworking: 5 }

// The first level at which the chapters use a topic, so nobody in Class 6 is asked about compound interest.
export const FROM = {}
GROUPS.forEach((g) => g.chapters.forEach((c) => (c.topics || []).forEach((t) => { FROM[t] = Math.min(FROM[t] ?? 99, c.level) })))
const upTo = (skill, level) => skill.t.filter((t) => (FROM[t] ?? 1) <= level + 0.5)
// Never empty: below the first chapter of a skill, its easiest topic is asked at a lower level.
export const topicsAt = (skill, level) => { const l = upTo(skill, level); if (l.length) return l; const low = Math.min(...skill.t.map((t) => FROM[t])); return skill.t.filter((t) => FROM[t] === low) }
// The skills someone at this stage has met at all.
export const met = (who) => SKILLS.filter((s) => upTo(s, START[who]).length)
export const skillOf = (topic) => SKILLS.find((s) => s.t.includes(topic))

/* ---------- the estimate: a weight for every level from 0 to 10, moved by each answer ---------- */
const GRID = Array.from({ length: 21 }, (_, i) => i / 2)
const tidy = (w) => { const s = w.reduce((a, b) => a + b, 0) || 1; return w.map((x) => Math.round((x / s) * 1e4) / 1e4) }
const fresh = (level) => tidy(GRID.map((g) => Math.exp(-((g - level) ** 2) / 9)))
const right = (g, b) => 0.12 + 0.86 / (1 + Math.exp(-(1.3 * (g - b) + 1.2)))
export const learn = (w, level, ok) => tidy(w.map((x, i) => (ok ? right(GRID[i], level) : 1 - right(GRID[i], level)) * x + 1e-6))
export const mean = (w) => w.reduce((a, x, i) => a + x * GRID[i], 0) / w.reduce((a, b) => a + b, 0)
export const spread = (w) => { const m = mean(w); return Math.sqrt(w.reduce((a, x, i) => a + x * (GRID[i] - m) ** 2, 0)) }
// How many of the eight class steps the skill holds.
export const height = (w) => Math.max(0, Math.min(8, Math.round(mean(w) - 1)))

/* ---------- what is saved on this device ---------- */
const KEY = 'neev_today_v1'
export const load = () => { try { const p = JSON.parse(localStorage.getItem(KEY)); return p && START[p.who] && p.w ? p : null } catch { return null } }
export const save = (p) => { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY) } catch { /* full or blocked */ } }
export const begin = (who) => ({ who, w: Object.fromEntries(SKILLS.map((s) => [s.id, fresh(START[who])])), log: {}, back: [], checked: false, set: null })
export const shift = (iso, n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return todaySeed(d) }

const clamp = (v) => Math.max(1, Math.min(10, Math.round(v)))
const ask = (topic, level, seed) => generate(topic, makeRng(seed), clamp(level))
export const question = (it) => ask(it.t, it.lv, it.s)

/* ---------- the check: one question for each skill, then the rest go where an answer went wrong ---------- */
export const checkLength = (p) => 2 * met(p.who).length
export function nextCheck(p, asked) {
  const count = (id) => asked.filter((a) => a.k === id).length, open = met(p.who)
  if (asked.length >= checkLength(p)) return null
  const first = open.find((x) => !count(x.id))
  const s = first || open.filter((x) => count(x.id) < 3).sort((a, b) => mean(p.w[a.id]) - mean(p.w[b.id]) || count(a.id) - count(b.id))[0]
  if (!s) return null
  const lv = clamp(mean(p.w[s.id]) - (first ? 1.5 : 0)), rng = makeRng(`check:${p.seed}:${asked.length}`)
  const list = topicsAt(s, lv).filter((t) => !asked.some((a) => a.t === t))
  return { k: s.id, t: rng.pick(list.length ? list : topicsAt(s, lv)), lv, s: `check:${p.seed}:${asked.length}:q` }
}

/* ---------- the daily five ---------- */
export function makeFive(p, date, extra = 0) {
  const seed = `five:${date}:${extra}:${p.seed || 0}`, rng = makeRng(seed), out = []
  const put = (t, lv, why) => { if (out.length < 5 && !out.some((x) => x.t === t)) out.push({ t, k: skillOf(t).id, lv: clamp(lv), why, s: `${seed}:${out.length}` }) }
  p.back.filter((b) => b.on <= date).slice(0, 2).forEach((b) => put(b.t, b.lv, 'back'))
  const goal = START[p.who]
  const weak = met(p.who).map((s) => ({ s, m: mean(p.w[s.id]) })).sort((a, b) => a.m - b.m)
  // Two of the three weakest, so the same skill does not fill every day.
  rng.shuffle(weak.slice(0, 3)).slice(0, 2).forEach((x) => put(rng.pick(topicsAt(x.s, x.m)), x.m, 'gap'))
  const rest = rng.shuffle(weak.slice(3))
  rest.forEach((x, i) => put(rng.pick(topicsAt(x.s, x.m)), Math.min(x.m + (i ? 0 : 0.8), goal + 2), i ? 'keep' : 'reach'))
  weak.forEach((x) => topicsAt(x.s, x.m).forEach((t) => put(t, x.m, 'keep')))
  return out.sort((a, b) => a.lv - b.lv)
}

/* ---------- one answer, from the check or the five ---------- */
const GAPS = [1, 3, 7, 21]
export function answer(p, it, ok, date) {
  const old = p.back.find((b) => b.t === it.t)
  let back = p.back.filter((b) => b.t !== it.t)
  if (!ok) back = [...back, { t: it.t, lv: it.lv, n: 0, on: shift(date, 1) }]
  else if (old && old.on <= date && old.n + 1 < GAPS.length) back = [...back, { ...old, n: old.n + 1, on: shift(date, GAPS[old.n + 1]) }]
  else if (old && old.on > date) back = [...back, old]
  const day = p.log[date] || [0, 0]
  return { ...p, back, w: { ...p.w, [it.k]: learn(p.w[it.k], it.lv, ok) }, log: { ...p.log, [date]: [day[0] + 1, day[1] + (ok ? 1 : 0)] } }
}
export function streak(p, date) {
  let d = date, n = 0
  if (!p.log[d]) d = shift(d, -1)
  while (p.log[d]) { n++; d = shift(d, -1) }
  return n
}

/* ---------- the chapter that teaches a topic at the right height ---------- */
export function chapterFor(topic, level) {
  let best = null
  GROUPS.forEach((g) => g.kind !== 'adult' && g.chapters.forEach((c, i) => {
    if (!(c.topics || []).includes(topic)) return
    const off = Math.abs(c.level - level) + (c.topics.length - 1) * 0.4 + (c.level > level + 1 ? 1 : 0)
    if (!best || off < best.off) best = { off, href: `/learn#${g.id}/${i + 1}`, title: c.title, group: g.name }
  }))
  return best
}
export { buildChapterQuestions }
