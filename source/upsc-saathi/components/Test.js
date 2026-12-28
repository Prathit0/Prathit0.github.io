'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PARTS as P1, PASS, SIZES, build, score } from '../lib/csat';
import { POLITY } from '../data/polity';
import { buildGs } from '../lib/gs';
import { add, day, drop, id, nice } from '../lib/store';

const PARTS = { ...P1, polity: 'Polity', place: 'Places on the map', rank: 'India in world rankings' };
const GS = [[10, 12], [20, 24], [50, 60]], SUBJECT = { polity: 'Indian Polity', place: 'Geography', rank: 'Current Affairs' }; // the real GS paper: 100 questions in 120 minutes
const make = (t) => (t.kind === 'gs' ? buildGs(t.size, t.seed, t.seen) : build(t.size, t.seed, t.seen)), each = (t) => (t.kind === 'gs' ? 2 : 2.5);
const SURE = [['sure', 'Sure'], ['half', 'Half sure'], ['guess', 'Guess']];
const two = (n) => String(n).padStart(2, '0'), signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(Math.round(n * 100) / 100)}`;
export const Bubble = ({ on, mark, label, onClick }) => <button className="b" aria-pressed={!!on} aria-label={label} onClick={onClick}><span aria-hidden="true">{mark}</span></button>;

/* ---------- a marked test, CSAT or GS ---------- */
export function Exam({ s, set, tell }) {
  const [seen, setSeen] = useState(null); // the result being read
  if (s.test) return <Run {...{ s, set }} done={(r) => setSeen(r)} />;
  if (seen) return <Result r={seen} back={() => setSeen(null)} />;
  const start = (kind, size, mins) => { const now = Date.now(); set('test', { kind, seed: Math.random().toString(36).slice(2, 10), size, start: now, end: now + mins * 6e4, at: 0, a: {}, seen: s.seen }); scrollTo(0, 0); };
  return <>
    <h1 className="big">A test, marked the UPSC way</h1>
    <p style={{ margin: '10px 0 0', maxWidth: '62ch' }}>The pace and the negative marking of the real papers. A wrong answer costs a third of a right one.</p>
    {[['gs', 'General Studies', 'Polity, places on the map, and India in world rankings. 2 marks each.', GS], ['csat', 'CSAT', 'Comprehension, numbers and reasoning. 2.5 marks each, and one mark in three to pass. Numbers are made fresh each time.', SIZES]].map(([k, n, about, sizes]) => <section key={k}><h2>{n}</h2><p style={{ margin: '6px 0 12px', maxWidth: '62ch' }}>{about}</p><div className="set">{sizes.map(([q, m]) => <button key={q} className={q === 20 ? 'go' : 'alt'} onClick={() => start(k, q, m)}>{q} questions, {m} minutes</button>)}</div></section>)}
    {s.tests.length > 0 && <section><h2 style={{ marginBottom: 10 }}>Past tests</h2><ul>{s.tests.slice(0, 30).map((t) => <li className="row" key={t.id}><div>{t.kind === 'gs' ? 'GS' : 'CSAT'}, {t.score} of {t.max}<small>{nice(t.date)}, {t.ok} right, {t.bad} wrong, {t.blank} blank</small></div><b>{t.kind === 'gs' ? `${Math.round((t.score / t.max) * 100)}%` : t.score >= t.max * PASS ? 'Pass' : 'Below'}</b><button className="x" aria-label={`Delete the test of ${nice(t.date)}`} onClick={() => { set('tests', drop(t.id)); tell('Test deleted.', () => set('tests', (l) => [t, ...l])); }}>✕</button></li>)}</ul></section>}
    <p className="soft" style={{ marginTop: 22, maxWidth: '62ch' }}>These are practice questions, not past UPSC questions, and GS here covers only three parts of the paper. Do full past papers from <a href="https://upsc.gov.in" rel="noopener">upsc.gov.in</a> too.</p>
  </>;
}
function Run({ s, set, done }) {
  const t = s.test, qs = useMemo(() => make(t), [t.size, t.seed]), i = Math.min(t.at, qs.length - 1), q = qs[i], got = t.a[i] || [-1, '']; // eslint-disable-line react-hooks/exhaustive-deps
  const [now, setNow] = useState(() => Date.now()), [ask, setAsk] = useState(false), head = useRef(null);
  useEffect(() => { const x = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(x); }, []);
  useEffect(() => { head.current?.focus({ preventScroll: true }); scrollTo(0, 0); }, [i]);
  const left = Math.max(0, Math.ceil((t.end - now) / 1000)), up = (c) => set('test', (o) => ({ ...o, ...c }));
  const finish = () => {
    const conf = { sure: [0, 0], half: [0, 0], guess: [0, 0] }, parts = {}; let ok = 0, bad = 0;
    qs.forEach((x, k) => { const p = (parts[x.part] ||= [0, 0]); p[1]++; const [o, c] = t.a[k] || [-1]; if (o < 0) return; const r = o === x.c; if (r) { ok++; p[0]++; } else bad++; const y = conf[c] || conf.sure; y[1]++; if (r) y[0]++; });
    const m = each(t), row = { id: id(), date: day(), kind: t.kind || 'csat', size: t.size, seed: t.seed, seen: t.seen, a: t.a, ok, bad, blank: qs.length - ok - bad, score: score(ok, bad, m), max: qs.length * m, mins: Math.max(1, Math.round((Math.min(Date.now(), t.end) - t.start) / 6e4)), conf, parts };
    set('tests', (l) => [row, ...l].slice(0, 200)); 
    const by = {}; qs.forEach((x, k) => { const o = t.a[k]?.[0] ?? -1; if (o < 0) return; const y = (by[t.kind === 'gs' ? SUBJECT[x.part] : 'CSAT'] ||= [0, 0]); y[1]++; if (o === x.c) y[0]++; });
    Object.entries(by).forEach(([subject, [c, n]]) => set('prelims_log', add({ date: day(), subject, total: n, correct: c, year: '', time_taken: '', notes: `${t.size} question test` })));
    set('seen', (l) => { let n = [...new Set([...l, ...qs.map((x) => x.pid).filter(Boolean)])]; const isLaw = (x) => /^p\d+$/.test(x); if (n.filter(isLaw).length >= POLITY.length) n = n.filter((x) => !isLaw(x)); if (n.filter((x) => !isLaw(x)).length >= 8) n = n.filter(isLaw); return n; }); set('test', null); done(row); scrollTo(0, 0);
  };
  useEffect(() => { if (left === 0) finish(); }, [left === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (k) => { setAsk(false); up({ at: Math.max(0, Math.min(qs.length - 1, k)) }); };
  const lock = (c) => { up({ a: { ...t.a, [i]: [got[0], c] }, at: Math.min(qs.length - 1, i + 1) }); if (i === qs.length - 1) setAsk(true); };
  const skip = () => { const a = { ...t.a }; delete a[i]; up({ a, at: Math.min(qs.length - 1, i + 1) }); if (i === qs.length - 1) setAsk(true); };
  const n = Object.values(t.a).filter((x) => x[0] >= 0).length;
  return <div className="run">
    <div className="head"><b>Question {i + 1} of {qs.length}</b><time role="timer" className="sum" style={{ color: left < 120 ? 'var(--p)' : undefined }}>{two(Math.floor(left / 60))}:{two(left % 60)}</time><button className="alt" onClick={() => setAsk(true)}>Finish</button></div>
    {ask && <div className="none" role="alert"><p className="sum">{n} of {qs.length} answered. Finish and see your marks?</p><div className="set" style={{ marginTop: 10 }}><button className="go" onClick={finish}>Finish</button><button className="alt" onClick={() => setAsk(false)}>Keep going</button></div></div>}
    <div ref={head} tabIndex={-1} style={{ outline: 0 }}>{q.passage && <blockquote>{q.passage}</blockquote>}<p className="q">{q.q}</p></div>
    <ul>{q.o.map((o, k) => <li className="row pickrow" key={k} onClick={() => up({ a: { ...t.a, [i]: [k, got[1]] } })}><div>{o}</div><Bubble on={got[0] === k} mark={'ABCD'[k]} label={`${'ABCD'[k]}: ${o}`} onClick={(e) => { e.stopPropagation(); up({ a: { ...t.a, [i]: [k, got[1]] } }); }} /></li>)}</ul>
    <p style={{ margin: '16px 0 8px' }}>How sure are you? Your answer teaches you when a guess is worth it.</p>
    <div className="set">{SURE.map(([k, l]) => <button key={k} className={got[1] === k ? 'go' : 'alt'} disabled={got[0] < 0} onClick={() => lock(k)}>{l}</button>)}<button className="alt" onClick={skip}>Skip</button></div>
    <div className="omr" role="group" aria-label="Go to a question">{qs.map((_, k) => <button key={k} aria-current={k === i ? 'true' : undefined} data-on={(t.a[k]?.[0] ?? -1) >= 0} aria-label={`Question ${k + 1}${(t.a[k]?.[0] ?? -1) >= 0 ? ', answered' : ''}`} onClick={() => go(k)}>{k + 1}</button>)}</div>
  </div>;
}
function Result({ r, back }) {
  const qs = useMemo(() => make(r), [r]), m = each(r), line = Math.round(r.max * PASS * 100) / 100;
  return <>
    <h1 className="big">{r.score} of {r.max}</h1>
    <p style={{ margin: '8px 0 18px', maxWidth: '60ch' }}>{r.kind === 'gs' ? 'The Prelims cut-off changes every year, so watch your own trend. ' : r.score >= line ? `That clears the pass line, which is ${line} here.` : `The pass line here is ${line}, so you were ${Math.round((line - r.score) * 100) / 100} short.`} {r.ok} right, {r.bad} wrong and {r.blank} blank in {r.mins} {r.mins === 1 ? 'minute' : 'minutes'}. Wrong answers cost you {Math.round((r.bad * m * 100) / 3) / 100}.</p>
    <div className="two"><section style={{ paddingTop: 0 }}><h2 style={{ marginBottom: 8 }}>How sure you were</h2><ul>{SURE.map(([k, l]) => { const [a, n] = r.conf[k]; return <li className="row" key={k}><div>{l}<small>{n ? `${a} right out of ${n}` : 'none'}</small></div><b>{n ? `${signed(score(a, n - a, m))} marks` : ''}</b></li>; })}</ul></section>
      <section style={{ paddingTop: 0 }}><h2 style={{ marginBottom: 8 }}>By part</h2><ul>{Object.entries(r.parts).map(([k, [a, n]]) => <li className="row" key={k}><div>{PARTS[k]}</div><b>{a} of {n}</b></li>)}</ul></section></div>
    <section><h2 style={{ marginBottom: 10 }}>Every question, with the reason</h2>{qs.map((q, i) => { const o = r.a[i]?.[0] ?? -1, ok = o === q.c; return <details className="rev" key={i} open={!ok && o >= 0}><summary><b>{i + 1}. {o < 0 ? 'Blank' : ok ? 'Right' : 'Wrong'}</b><span>{q.q.split('\n')[0]}</span></summary><div>{q.passage && (i === 0 || qs[i - 1].passage !== q.passage) && <blockquote>{q.passage}</blockquote>}<p style={{ whiteSpace: 'pre-line' }}>{q.q}</p><p><b>{'ABCD'[q.c]}. {q.o[q.c]}</b>{o >= 0 && !ok && ` You chose ${'ABCD'[o]}. ${q.o[o]}`}</p><p>{q.why}</p></div></details>; })}</section>
    <div className="set" style={{ marginTop: 20 }}><button className="go" onClick={back}>Take another</button></div>
  </>;
}

/* ---------- when a guess is worth it ---------- */
export function Guess({ s, set, tell }) {
  const blank = { sure: ['', ''], half: ['', ''], guess: ['', ''] }, [f, setF] = useState(blank);
  const sum = (k, rows) => rows.reduce(([a, n], r) => { const c = r.conf?.[k] || [0, 0]; return [a + (+c[0] || 0), n + (+c[1] || 0)]; }, [0, 0]);
  const rows = [...s.tests, ...s.calib], any = SURE.some(([k]) => sum(k, rows)[1]);
  const save = (e) => { e.preventDefault(); const n = (v) => Math.min(200, Math.max(0, parseInt(v, 10) || 0)), conf = Object.fromEntries(Object.entries(f).map(([k, [a, b]]) => [k, [n(a), n(a) + n(b)]])); if (!Object.values(conf).some((x) => x[1])) return; set('calib', add({ date: day(), paper: 'GS', conf })); setF(blank); tell('Mock added.'); };
  const EV = (k, m) => { const p = 1 / (4 - k); return Math.round(m * (p - (1 - p) / 3) * 100) / 100; };
  return <>
    <h1 className="big">{any ? 'When your guesses pay' : 'Should you guess?'}</h1>
    <p style={{ margin: '10px 0 18px', maxWidth: '62ch' }}>A wrong answer costs a third of a right one, so any kind of answer that comes right more than one time in four is worth marking. {any ? 'This is how yours have done.' : 'Take a test here, or add a mock below, and this page works out which of yours are.'}</p>
    {any && <ul>{SURE.map(([k, l]) => { const [a, n] = sum(k, rows), p = n ? a / n : 0, each = 2 * (p - (1 - p) / 3); return <li className="row tall" key={k}><div><b>{l}</b><small>{n ? `${a} right out of ${n}, which is ${Math.round(p * 100)}%` : 'None marked yet'}</small><i className="meter" aria-hidden="true"><i style={{ width: `${p * 100}%` }} /><u /></i></div><strong>{!n ? '' : n < 15 ? `${15 - n} more to be fair` : p > 0.25 ? `Mark them: ${signed(each)} a question in GS` : `Leave blank: ${signed(each)} a question in GS`}</strong></li>; })}</ul>}
    {any && <p className="soft" style={{ marginTop: 6 }}>The thin line is one in four, where a guess earns nothing.</p>}
    <section><h2 style={{ marginBottom: 10 }}>If you can rule some out</h2><ul>{[['None', 0], ['One option', 1], ['Two options', 2]].map(([l, k]) => <li className="row" key={k}><div>{l}<small>{k ? 'Mark it' : 'It makes no difference over a full paper'}</small></div><b>{signed(EV(k, 2)) || 0} in GS, {signed(EV(k, 2.5)) || 0} in CSAT</b></li>)}</ul><p className="soft" style={{ marginTop: 8 }}>Average marks for each question you guess. One paper can go either way.</p></section>
    <section><h2>Add a mock you took elsewhere</h2><form onSubmit={save} className="mock">{SURE.map(([k, l]) => <fieldset key={k}><legend>{l}</legend>{['Right', 'Wrong'].map((w, j) => <label key={w}>{w}<input inputMode="numeric" value={f[k][j]} onChange={(e) => setF({ ...f, [k]: j ? [f[k][0], e.target.value] : [e.target.value, f[k][1]] })} /></label>)}</fieldset>)}<button className="go">Add this mock</button></form>
      <p className="soft">In your next mock, put a small S, H or G beside each answer as you mark it. Then count them here.</p>
      {s.calib.length > 0 && <ul style={{ marginTop: 12 }}>{s.calib.slice(0, 20).map((r) => <li className="row" key={r.id}><div>Mock on {nice(r.date)}<small>{SURE.map(([k, l]) => `${l} ${r.conf[k][0]} of ${r.conf[k][1]}`).join(', ')}</small></div><button className="x" aria-label="Delete this mock" onClick={() => { set('calib', drop(r.id)); tell('Mock deleted.', () => set('calib', (x) => [r, ...x])); }}>✕</button></li>)}</ul>}</section>
  </>;
}
