'use client';
import { useCallback, useEffect, useState } from 'react';
import { HABITS } from '../data/syllabus';

// Everything lives in this phone's browser, under the same names the old guest mode used, so old entries carry over.
const PRE = 'upsc_guest_';
const EMPTY = { timetable: [], prelims_log: [], mains_log: [], books: [], habits: HABITS, discipline_log: {}, streak: { count: 0, last_date: null }, syllabus: {}, optional_topics: [], revise: [], focus: [], focus_on: null, exam: null, test: null, tests: [], calib: [], seen: [], marks_log: {} };
const read = (k) => { try { const v = localStorage.getItem(PRE + k); return v === null ? EMPTY[k] : JSON.parse(v) ?? EMPTY[k]; } catch { return EMPTY[k]; } };

export function useStore() {
  const [s, setS] = useState(EMPTY), [ready, setReady] = useState(false), [full, setFull] = useState(false);
  useEffect(() => {
    const all = () => setS(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, read(k)])));
    all(); setReady(true);
    const other = (e) => { if (!e.key || e.key.startsWith(PRE)) all(); };
    addEventListener('storage', other); return () => removeEventListener('storage', other);
  }, []);
  const set = useCallback((k, v) => {
    const next = typeof v === 'function' ? v(read(k)) : v;
    try { localStorage.setItem(PRE + k, JSON.stringify(next)); setFull(false); } catch { setFull(true); }
    setS((p) => ({ ...p, [k]: next }));
  }, []);
  return { s, set, ready, full };
}
export const id = () => `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
export const add = (row) => (list) => [{ ...row, id: id(), created_at: new Date().toISOString() }, ...list];
export const drop = (x) => (list) => list.filter((r) => r.id !== x);
export const patch = (x, c) => (list) => list.map((r) => (r.id === x ? { ...r, ...c } : r));

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (str, n) => { const d = new Date(str + 'T00:00:00'); d.setDate(d.getDate() + n); return day(d); };
export const nice = (str, o = { day: 'numeric', month: 'short' }) => new Date(str + 'T00:00:00').toLocaleDateString('en-IN', o);
export const daysTo = (str) => Math.round((new Date(str + 'T00:00:00') - new Date(day() + 'T00:00:00')) / 864e5);

// A day counts if anything was ticked, logged or timed on it.
export function streakOf(s) {
  const on = new Set([...s.prelims_log, ...s.mains_log, ...s.focus, ...s.tests].map((r) => r.date));
  Object.entries(s.discipline_log).forEach(([d, v]) => { if (Object.values(v).some(Boolean)) on.add(d); });
  let d = day(), n = 0; if (!on.has(d)) d = shift(d, -1);
  while (on.has(d)) { n++; d = shift(d, -1); }
  const old = s.streak; // the count the old version kept
  return old?.last_date && old.last_date >= shift(day(), -1) ? Math.max(n, old.count) : n;
}

export function backup() {
  const out = { app: 'upsc-saathi', saved: new Date().toISOString() };
  Object.keys(EMPTY).forEach((k) => { out[k] = read(k); });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
  a.download = `upsc-saathi-${day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function check(text) { // returns the backup, or null if this is not one of ours
  try {
    const o = JSON.parse(text); if (o.app !== 'upsc-saathi') return null;
    const ok = Object.keys(EMPTY).every((k) => o[k] === undefined || o[k] === null || (Array.isArray(EMPTY[k]) === Array.isArray(o[k]) && typeof o[k] === 'object'));
    const has = (list, ...keys) => (list || []).every((r) => r && keys.every((x) => typeof r[x] === 'string'));
    const rows = has(o.timetable, 'id', 'day', 'subject', 'start_time') && has(o.revise, 'id', 'topic', 'due') && has(o.habits, 'id', 'label') && has(o.books, 'id', 'title') && has(o.prelims_log, 'id', 'date', 'subject') && has(o.mains_log, 'id', 'date', 'question') && has(o.focus, 'date') && has(o.tests, 'id', 'date', 'seed') && has(o.calib, 'id', 'date') && [...(o.tests || []), ...(o.calib || [])].every((r) => r.conf && ['sure', 'half', 'guess'].every((k) => Array.isArray(r.conf[k])));
    return ok && rows ? o : null;
  } catch { return null; }
}
export const restore = (o, set) => Object.keys(EMPTY).forEach((k) => { if (o[k] !== undefined) set(k, o[k] ?? EMPTY[k]); });
