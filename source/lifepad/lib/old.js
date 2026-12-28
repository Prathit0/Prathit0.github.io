// Reads what the earlier LifePads and GlowOS saved, so nobody has to start again. The old copies are never changed.
import { iso } from './read'

export const V4_KEY = 'neev_lifepad_v4', GLOW_KEY = 'glowos_v2'
const KEY = V4_KEY, V3_KEY = 'lifepad_v3'
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36)
const dkey = () => iso(new Date())
const NOTE_COLORS = ['#FFF3B8'], REM_TYPES = { general: 1, birthday: 1, bill: 1, deadline: 1, health: 1 }
export const blankV4 = () => ({ name: '', tasks: [], expenses: [], notes: [], habits: [], moods: {}, reminders: [], collections: [], inbox: [], holidays: [], gratitude: {} })

export const readV3 = () => {
  try {
    const direct = JSON.parse(localStorage.getItem(V3_KEY))
    if (direct && typeof direct === 'object') return direct
  } catch { /* fall through to scan */ }
  try {
    let best = null
    let bestScore = 0
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || k === KEY || !/lifepad|life_pad/i.test(k)) continue
      try {
        const v = JSON.parse(localStorage.getItem(k))
        if (!v || typeof v !== 'object') continue
        const score = (v.tasks?.length || 0) + (v.expenses?.length || 0) + (v.notes?.length || 0)
          + (v.habits?.length || 0) + (v.moodLog?.length || 0) + (v.gratitude?.length || 0)
        if (score > bestScore) { best = v; bestScore = score }
      } catch { /* not JSON */ }
    }
    return best
  } catch { return null }
}

export const migrateV3 = (v3, cur) => {
  const priMap = { urgent: 'high', high: 'high', medium: 'med', low: 'low' }
  const catMap = { food: 'food', travel: 'travel', shopping: 'shopping', bills: 'bills', health: 'health', fun: 'fun' }
  const moodMap = { great: 'great', good: 'good', okay: 'okay', bad: 'low', awful: 'rough' }
  const next = { ...cur }
  const haveTask = new Set(cur.tasks.map((t) => t.id))
  const haveExp = new Set(cur.expenses.map((e) => e.id))
  const haveNote = new Set(cur.notes.map((n) => n.id))
  const haveHabit = new Set(cur.habits.map((h) => h.id))

  next.name = cur.name || v3.userName || ''
  next.tasks = [
    ...cur.tasks,
    ...(v3.tasks || []).filter((t) => t && !haveTask.has(t.id)).map((t) => ({
      id: t.id || uid(),
      title: [t.name, t.note].filter(Boolean).join(' — ') || 'Untitled task',
      pri: priMap[t.priority] || 'med',
      due: t.dueDate || null,
      done: t.status === 'done',
      at: Date.parse(t.createdAt) || Date.now(),
    })),
  ]
  next.expenses = [
    ...cur.expenses,
    ...(v3.expenses || []).filter((e) => e && !haveExp.has(e.id)).map((e) => ({
      id: e.id || uid(),
      amt: Number(e.amount) || 0,
      cat: catMap[e.category] || 'other',
      note: e.note || '',
      date: e.date || dkey(),
    })).filter((e) => e.amt > 0),
  ]
  next.notes = [
    ...cur.notes,
    ...(v3.notes || []).filter((n) => n && !haveNote.has(n.id)).map((n, i) => ({
      id: n.id || uid(),
      text: [n.title, n.content].filter(Boolean).join('\n') || '(empty note)',
      color: NOTE_COLORS[i % NOTE_COLORS.length],
      tilt: ((i % 5) - 2) * 0.7,
    })),
  ]
  const haveRem = new Set((cur.reminders || []).map((r) => r.id))
  next.reminders = [
    ...(cur.reminders || []),
    ...(v3.reminders || []).filter((r) => r && !haveRem.has(r.id)).map((r) => ({
      id: r.id || uid(),
      title: r.title || 'Reminder',
      date: r.date || dkey(),
      time: r.time || '',
      repeat: r.repeat || 'none',
      type: REM_TYPES[r.type] ? r.type : 'general',
      done: !!r.done,
    })),
  ]
  const haveColl = new Set((cur.collections || []).map((c) => c.id))
  next.collections = [
    ...(cur.collections || []),
    ...(v3.collections || []).filter((c) => c && !haveColl.has(c.id)).map((c) => ({
      id: c.id || uid(),
      name: c.name || 'List',
      icon: c.icon || '📋',
      items: (c.items || []).map((it) => ({
        id: it.id || uid(),
        text: [it.text, it.thoughts].filter(Boolean).join(' — '),
        done: !!it.done,
      })),
    })),
  ]
  const haveInbox = new Set((cur.inbox || []).map((m) => m.id))
  next.inbox = [
    ...(cur.inbox || []),
    ...(v3.misc || []).filter((m) => m && !haveInbox.has(m.id)).map((m) => ({
      id: m.id || uid(),
      text: m.content || '',
      at: Date.parse(m.createdAt) || Date.now(),
    })).filter((m) => m.text),
  ]
  // only import the user's own days off — gazetted holidays are built in
  const haveHol = new Set((cur.holidays || []).map((h) => h.date + h.name))
  next.holidays = [
    ...(cur.holidays || []),
    ...(v3.holidays || [])
      .filter((h) => h && h.type !== 'gazetted' && h.date && !haveHol.has(h.date + h.name))
      .map((h) => ({ id: h.id || uid(), name: h.name || 'Day off', date: h.date })),
  ]
  next.gratitude = {
    ...Object.fromEntries((v3.gratitude || []).filter((g) => g && g.date).map((g) => [g.date, g.text || ''])),
    ...(cur.gratitude || {}),
  }
  next.habits = [
    ...cur.habits,
    ...(v3.habits || []).filter((h) => h && !haveHabit.has(h.id)).map((h) => ({
      id: h.id || uid(),
      name: [h.icon, h.name].filter(Boolean).join(' '),
      log: Object.fromEntries((h.completions || []).map((day) => [day, true])),
    })),
  ]
  next.moods = {
    ...Object.fromEntries((v3.moodLog || []).map((m) => [m.date, moodMap[m.mood] || 'okay'])),
    ...cur.moods, // current entries win on conflict
  }
  return next
}

export const looksV3 = (o) => o && (Array.isArray(o.moodLog) || 'userName' in o || (o.tasks || []).some((t) => t && 'name' in t && !('title' in t)))
export const looksV4 = (o) => o && (o.moods !== undefined || (o.tasks || []).some((t) => t && 'title' in t) || 'name' in o)

// The version before this one, turned into the single list used now.
export function fromV4(o) {
  const when = (x) => Number(x) || Date.now(), rep = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }
  const items = [
    ...(o.tasks || []).map((t) => ({ id: t.id, k: 'do', text: t.title || 'Untitled', on: t.due || null, time: '', rep: null, amt: null, done: t.done ? iso(new Date(when(t.at))) : null, at: when(t.at) })),
    ...(o.reminders || []).map((r) => { const u = rep[r.repeat] || (r.type === 'birthday' ? 'year' : null), d = new Date((r.date || dkey()) + 'T12:00:00'); return { id: r.id, k: 'do', text: r.title || 'Reminder', on: r.date || null, time: r.time || '', rep: u ? { u, n: 1, ...(u === 'week' ? { d: [d.getDay()] } : u === 'month' ? { dom: d.getDate() } : {}) } : null, amt: null, done: r.done && !u ? r.date || dkey() : null, at: Date.now() } }),
    ...(o.holidays || []).map((h) => ({ id: h.id || uid(), k: 'do', text: h.name, on: h.date, time: '', rep: null, amt: null, done: null, at: Date.now() })),
    ...(o.expenses || []).map((e) => ({ id: e.id, k: 'pay', text: e.note || 'Spent', amt: Number(e.amt) || 0, in: false, cat: e.cat || 'other', on: e.date || dkey(), at: Date.now() })),
    ...(o.notes || []).map((n) => ({ id: n.id, k: 'note', text: n.text || '', list: null, at: Date.now() })),
    ...(o.inbox || []).map((n) => ({ id: n.id, k: 'note', text: n.text || '', list: null, at: when(n.at) })),
    ...(o.collections || []).map((c) => ({ id: c.id, k: 'note', text: c.name || 'List', list: (c.items || []).map((x) => ({ t: x.text, d: !!x.done })), at: Date.now() })),
    ...Object.entries(o.gratitude || {}).filter(([, v]) => v).map(([d, v]) => ({ id: 'g' + d, k: 'note', text: `Good thing, ${d}: ${v}`, list: null, at: +new Date(d + 'T12:00:00') || Date.now() })),
  ]
  const own = (o.habits || []).map((h) => ({ id: h.id, name: h.name })), ticks = {}
  ;(o.habits || []).forEach((h) => Object.entries(h.log || {}).forEach(([d, v]) => { if (v) (ticks[d] ||= []).push(h.id) }))
  return { items, own, ticks, moods: o.moods || {} }
}
