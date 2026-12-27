'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useStore, add, drop, patch, id, day, shift, nice, daysTo, streakOf, backup, check, restore } from '../lib/store';
import { Bubble, Exam, Guess } from './Test';
import { PAPERS, TOTAL, MARKS, DAYS, SUBJECTS, MAINS, BOOKS } from '../data/syllabus';

const India = dynamic(() => import('./India'), { ssr: false, loading: () => <p role="status" style={{ paddingTop: 28 }}>Opening…</p> });
const TABS = [['today', 'Today'], ['sheet', 'Syllabus'], ['test', 'Test'], ['india', 'India'], ['more', 'More']];
const INNER = { revise: 'today', practice: 'test' }; // old addresses that still open
const EXAMS = [['Prelims 2027', '2027-05-23'], ['Mains 2027', '2027-08-20']]; // from the UPSC calendar of 20 May 2026
const GAP = [1, 3, 7, 21, 60];
const num = (v) => Math.max(0, Math.round(Number(v) || 0));
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
// UPSC marking: a wrong answer costs a third of the marks for a right one. GS gives 2 marks, CSAT 2.5.
const marks = (sub, ok, all) => { const m = sub === 'CSAT' ? 2.5 : 2; return Math.round((ok * m - ((all - ok) * m) / 3) * 100) / 100; };
const weekday = (d) => DAYS[(new Date(d + 'T00:00:00').getDay() + 6) % 7];

export default function App() {
  const store = useStore(), { s, set, ready, full } = store;
  const [tab, setTab] = useState('today'), [say, setSay] = useState(null), [dark, setDark] = useState(false);
  const wait = useRef();
  const tell = (text, undo) => { clearTimeout(wait.current); setSay({ text, undo }); wait.current = setTimeout(() => setSay(null), 6000); };
  const go = (t) => { location.hash = t; };
  useEffect(() => {
    const at = () => { const h = location.hash.slice(1); setTab(TABS.some((t) => t[0] === h) || INNER[h] ? h : 'today'); scrollTo(0, 0); };
    at(); addEventListener('hashchange', at); setDark(document.documentElement.dataset.theme === 'dark');
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE}/sw.js`).catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
    return () => removeEventListener('hashchange', at);
  }, []);
  const night = () => { const d = !dark; setDark(d); document.documentElement.dataset.theme = d ? 'dark' : ''; try { localStorage.setItem('upsc_dark_mode', d); } catch {} };
  const due = ready ? s.revise.filter((r) => r.due <= day()) : [];
  const View = { today: Today, sheet: Sheet, test: Practice, practice: Practice, india: India, revise: Revise, more: More }[tab];
  return <>
    <header className="bar"><b>UPSC Saathi</b><button onClick={night}>{dark ? 'Day' : 'Night'}</button></header>
    <nav className="nav" aria-label="Main">{TABS.map(([k, n]) => <button key={k} aria-current={(INNER[tab] || tab) === k ? 'page' : undefined} onClick={() => go(k)}><i aria-hidden="true" />{n}</button>)}</nav>
    <main className="wrap">
      {full && <p className="none" role="alert" style={{ marginTop: 16 }}><b>Not saved.</b> This browser has no room left or blocks saving. Download a backup from More, then free some space.</p>}
      <View {...{ s, set, ready, tell, go, due }} />
    </main>
    {say && <div className="say" role="status">{say.text}{say.undo && <button onClick={() => { say.undo(); setSay(null); }}>Undo</button>}</div>}
  </>;
}

const darkened = (s) => Object.values(s.syllabus).reduce((n, v) => n + [0, 1, 2, 3].filter((b) => v & (1 << b)).length, 0);

function Today({ s, set, ready, go, due, tell }) {
  const [d, setD] = useState(null); const now = d || (ready ? day() : null), today = ready && now === day();
  const [edit, setEdit] = useState(false);
  const log = (now && s.discipline_log[now]) || {};
  const flip = (k) => set('discipline_log', (o) => ({ ...o, [now]: { ...o[now], [k]: !o[now]?.[k] } }));
  const slots = now ? s.timetable.filter((x) => x.day === weekday(now)).sort((a, b) => a.start_time.localeCompare(b.start_time)) : [];
  const mcq = s.prelims_log.filter((x) => x.date === now).reduce((n, x) => n + x.total, 0), ans = s.mains_log.filter((x) => x.date === now).length;
  const left = ready && s.exam?.date ? daysTo(s.exam.date) : null, streak = ready ? streakOf(s) : 0;
  const share = (x) => { const l = s.discipline_log[x] || {}, sl = s.timetable.filter((t) => t.day === weekday(x)), all = sl.length + s.habits.length; return pct(sl.filter((t) => l[t.id]).length + s.habits.filter((h) => l['habit_' + h.id]).length, all); };
  const week = ready ? Array.from({ length: 7 }, (_, i) => shift(day(), i - 6)) : [];
  const setExam = (e) => { e.preventDefault(); const f = new FormData(e.target); if (f.get('date')) { set('exam', { name: f.get('name') || 'the exam', date: f.get('date') }); setEdit(false); } };
  return <>
    <section>
      {left !== null && !edit ? <><h1 className="big">{left > 0 ? `${left} day${left === 1 ? '' : 's'} to ${s.exam.name}` : left === 0 ? `${s.exam.name} is today` : `${s.exam.name} is over`}</h1>
        <p className="soft" style={{ marginTop: 8 }}>{nice(s.exam.date, { day: 'numeric', month: 'long', year: 'numeric' })}. <button style={{ textDecoration: 'underline', minHeight: 44 }} onClick={() => setEdit(true)}>Change</button></p></>
        : <><h1 className="big">The whole UPSC syllabus on one sheet</h1><p style={{ marginTop: 10, maxWidth: '58ch' }}>Darken a bubble when you have read a topic, made notes or revised it. Take GS and CSAT tests with UPSC marking, find out when a guess pays, and learn where India stands. There is no account, and everything stays on this phone.</p>
          <div className="set" style={{ margin: '16px 0 4px' }}>{EXAMS.map(([n, x]) => <button key={n} type="button" className="go" onClick={() => { set('exam', { name: n, date: x }); setEdit(false); }}>{n}, {nice(x, { day: 'numeric', month: 'long' })}</button>)}</div><form onSubmit={setExam}><label>Exam<input name="name" defaultValue={s.exam?.name || 'Prelims'} /></label><label>Date<input name="date" type="date" required defaultValue={s.exam?.date} /></label><button className="alt">Use this date</button></form></>}
    </section>
    {left > 0 && !edit && <Pace {...{ s, left, go }} />}
    {due.length > 0 && <Due {...{ s, set, due, tell }} />}
    <Timer {...{ s, set, ready }} />
    <section><div className="head"><h2>{!now || today ? 'Today' : nice(now, { weekday: 'long', day: 'numeric', month: 'short' })}</h2><span className="soft">{streak > 0 ? `${streak} day${streak === 1 ? '' : 's'} in a row` : 'Nothing marked yet'}</span></div>
      <div className="week">{week.map((x) => <button key={x} onClick={() => setD(x)} aria-pressed={x === now} aria-label={`${nice(x, { weekday: 'long', day: 'numeric', month: 'long' })}, ${share(x)}% done`} style={{ textAlign: 'center', minHeight: 60, fontWeight: x === now ? 800 : 500 }}>{nice(x, { weekday: 'short' })}<i style={{ '--h': share(x) + '%' }} /></button>)}</div></section>
    <div className="two">
      <section><div className="head"><h3>Timetable</h3><button className="alt" onClick={() => { go('more'); }}>Edit</button></div>
        {slots.length ? <ul>{slots.map((x) => <li className="row" key={x.id}><time>{x.start_time}</time><div>{x.subject}{x.notes && <small>{x.notes}</small>}</div><Bubble on={log[x.id]} mark="✓" label={`${x.subject} done`} onClick={() => flip(x.id)} /></li>)}</ul> : <p className="none">No study slots for this day. Add your week once and it repeats.</p>}</section>
      <section><div className="head"><h3>Habits</h3></div><ul>{s.habits.map((h) => <li className="row" key={h.id}><div>{h.label}</div><Bubble on={log['habit_' + h.id]} mark="✓" label={`${h.label}, done`} onClick={() => now && flip('habit_' + h.id)} /></li>)}</ul></section>
    </div>
    <section className="two"><div><p className="sum">{mcq} of 20 MCQs</p><div className="meter"><i style={{ width: Math.min(100, mcq * 5) + '%' }} /></div></div><div><p className="sum">{ans} of 5 answers</p><div className="meter"><i style={{ width: Math.min(100, ans * 20) + '%' }} /></div></div></section>
    <section className="set"><button className="go" onClick={() => go('test')}>Take a test</button><button className="alt" onClick={() => go('revise')}>All revision</button><button className="alt" onClick={() => go('sheet')}>{pct(darkened(s), TOTAL * 4)}% of the sheet is dark</button></section>
  </>;
}

// How fast the sheet has to darken to be done in time, and the next three topics nobody has read yet.
function Pace({ s, left, go }) {
  const mains = /main/i.test(s.exam?.name || ''), papers = PAPERS.filter((p) => mains || p.id === 'p1' || p.id === 'p2'), all = papers.flatMap((p) => p.topics.map((n, i) => [p.id + '.' + i, n]));
  const dark = all.reduce((n, [k]) => n + [0, 1, 2, 3].filter((b) => (s.syllabus[k] || 0) & (1 << b)).length, 0), rest = all.length * 4 - dark, weeks = Math.max(1, Math.floor(left / 7)), need = Math.ceil(rest / weeks);
  const week = Array.from({ length: 7 }, (_, i) => shift(day(), -i)).reduce((n, d) => n + (Number(s.marks_log[d]) || 0), 0), next = all.filter(([k]) => !((s.syllabus[k] || 0) & 1)).slice(0, 3);
  if (!rest) return <section><p className="sum">Every bubble for {s.exam.name} is dark. Keep revising and testing.</p></section>;
  return <section><div className="head"><h2>{need} bubble{need === 1 ? '' : 's'} a week gets you there</h2><span className="soft">{week} in the last seven days</span></div><div className="meter"><i style={{ width: Math.min(100, (week / need) * 100) + '%' }} /></div>{next.length > 0 && <p style={{ marginTop: 10 }}>Not read yet: {next.map(([, n]) => n).join('; ')}. <button style={{ textDecoration: 'underline', minHeight: 44, fontWeight: 700 }} onClick={() => go('sheet')}>Open the sheet</button></p>}</section>;
}
function Timer({ s, set, ready }) {
  const [, tick] = useState(0), on = s.focus_on, [sub, setSub] = useState('');
  useEffect(() => { if (!on) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [on]);
  const sec = on ? Math.max(0, Math.floor((Date.now() - on.start) / 1000)) : 0, h = Math.floor(sec / 3600), two = (n) => String(n).padStart(2, '0');
  const mins = ready ? s.focus.filter((f) => f.date === day()).reduce((n, f) => n + f.mins, 0) : 0;
  const stop = () => { const m = Math.round(sec / 60); if (m > 0) set('focus', add({ date: day(), mins: m, subject: on.subject })); set('focus_on', null); };
  return <section style={{ borderBlock: '2px solid var(--p)', marginTop: 28, padding: '16px 0' }}>
    {on ? <><p className="clock" role="timer">{h ? h + ':' : ''}{two(Math.floor(sec / 60) % 60)}:{two(sec % 60)}</p><p className="sum">{on.subject}</p><button className="go" style={{ marginTop: 12 }} onClick={stop}>Stop and save</button></>
      : <div className="set" style={{ alignItems: 'end' }}><label style={{ flex: '1 1 220px' }}>What are you studying?<input value={sub} onChange={(e) => setSub(e.target.value)} placeholder="Polity, chapter 5" /></label><button className="go" onClick={() => set('focus_on', { start: Date.now(), subject: sub.trim() || 'Study' })}>Start timer</button></div>}
    {mins > 0 && <p style={{ marginTop: 10 }}>{Math.floor(mins / 60) ? `${Math.floor(mins / 60)} h ` : ''}{mins % 60} min studied today</p>}
  </section>;
}

function Sheet({ s, set, tell }) {
  const [p, setP] = useState('p1'), [t, setT] = useState('');
  const papers = [...PAPERS, { id: 'opt', name: 'Optional', topics: s.optional_topics }], cur = papers.find((x) => x.id === p);
  const count = (x) => x.topics.reduce((n, _, i) => n + [0, 1, 2, 3].filter((b) => (s.syllabus[x.id + '.' + i] || 0) & (1 << b)).length, 0);
  const flip = (k, b, name) => {
    const was = (s.syllabus[k] || 0) & (1 << b), now = day(); set('marks_log', (o) => ({ ...o, [now]: Math.max(0, (Number(o[now]) || 0) + (was ? -1 : 1)) })); set('syllabus', (o) => ({ ...o, [k]: (o[k] || 0) ^ (1 << b) }));
    if (b === 0 && !was && !s.revise.some((r) => r.sid === k)) { const row = { id: id(), sid: k, topic: name, step: 0, due: shift(day(), 1) }; set('revise', (l) => [...l, row]); tell('It comes back in Revise tomorrow.', () => set('revise', drop(row.id))); }
  };
  return <section><div className="head"><h1 className="big" style={{ fontSize: 'clamp(32px,5vw,50px)' }}>{darkened(s)} of {(TOTAL + s.optional_topics.length) * 4} bubbles dark</h1></div>
    <div className="tabs" role="group" aria-label="Paper">{papers.map((x) => <button key={x.id} className="alt" aria-pressed={p === x.id} onClick={() => setP(x.id)}>{x.name} {pct(count(x), x.topics.length * 4)}%</button>)}</div>
    <p className="soft" style={{ marginBottom: 10 }}>{MARKS.map(([m, n]) => `${m}: ${n.toLowerCase()}`).join(', ')}.</p>
    <ul>{cur.topics.map((name, i) => { const k = p + '.' + i; return <li className="row" key={k}><div>{name}</div>{MARKS.map(([m, n], b) => <Bubble key={m} on={(s.syllabus[k] || 0) & (1 << b)} mark={m} label={`${name}: ${n.toLowerCase()}`} onClick={() => flip(k, b, name)} />)}</li>; })}</ul>
    {p === 'opt' && <form onSubmit={(e) => { e.preventDefault(); if (t.trim()) { set('optional_topics', (l) => [...l, t.trim()]); setT(''); } }}><label className="w">Add a topic from your optional subject<input value={t} onChange={(e) => setT(e.target.value)} /></label><button className="go">Add topic</button></form>}
    <p className="soft" style={{ marginTop: 14 }}>Topics are shortened. The full text is in the official notice on <a href="https://upsc.gov.in" rel="noopener">upsc.gov.in</a>.</p>
  </section>;
}

function Practice({ s, set, tell }) {
  const [m, setM] = useState('csat'), Room = { csat: Exam, guess: Guess, pre: Pre, mains: Main }[m];
  return <section>{!s.test && <div className="tabs" role="group" aria-label="What to practise" style={{ flexWrap: 'wrap', paddingBottom: 20 }}>{[['csat', 'Take a test'], ['guess', 'Guess or skip'], ['mains', 'Mains answers'], ['pre', 'Log MCQs']].map(([k, n]) => <button key={k} className="alt" aria-pressed={m === k} onClick={() => setM(k)}>{n}</button>)}</div>}{s.test ? <Exam {...{ s, set, tell }} /> : <Room {...{ s, set, tell }} />}</section>;
}
function Pre({ s, set, tell }) {
  const [f, setF] = useState({ subject: SUBJECTS[0], total: 20, correct: '', year: '', notes: '' }), up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const all = num(f.total), ok = Math.min(num(f.correct), all), typed = f.correct !== '';
  const save = (e) => { e.preventDefault(); if (!all) return; set('prelims_log', add({ date: day(), subject: f.subject, total: all, correct: ok, year: f.year, time_taken: '', notes: f.notes })); setF({ ...f, correct: '', notes: '' }); tell(`Saved: ${ok} of ${all}.`); };
  const by = {}; s.prelims_log.forEach((l) => { const x = (by[l.subject] ||= [0, 0]); x[0] += l.correct; x[1] += l.total; });
  const lost = s.prelims_log.reduce((n, l) => n + ((l.total - l.correct) * (l.subject === 'CSAT' ? 2.5 : 2)) / 3, 0);
  return <><h2>Log a set of MCQs</h2>
    <form onSubmit={save}><label className="w">Subject<select value={f.subject} onChange={up('subject')}>{SUBJECTS.map((x) => <option key={x}>{x}</option>)}</select></label><label>Attempted<input inputMode="numeric" value={f.total} onChange={up('total')} /></label><label>Correct<input inputMode="numeric" value={f.correct} onChange={up('correct')} required /></label><label>Paper year<input inputMode="numeric" value={f.year} onChange={up('year')} placeholder="2025" /></label><label className="w">What went wrong?<input value={f.notes} onChange={up('notes')} placeholder="Confused two articles" /></label>
      <p className="w sum" aria-live="polite">{typed ? `${marks(f.subject, ok, all)} marks. The ${all - ok} wrong cost you ${Math.round(((all - ok) * (f.subject === 'CSAT' ? 2.5 : 2) / 3) * 100) / 100}.` : 'Type how many were right to see your marks after negative marking.'}</p><button className="go">Save this set</button></form>
    {s.prelims_log.length > 0 && <><section><div className="head"><h3>Weakest first</h3><span className="soft">{Math.round(lost)} marks lost to wrong answers so far</span></div><ul>{Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k, [c, t]]) => <li key={k} style={{ padding: '6px 0' }}><div className="head" style={{ margin: 0 }}><span>{k}</span><b>{pct(c, t)}% of {t}</b></div><div className="meter"><i style={{ width: pct(c, t) + '%' }} /></div></li>)}</ul></section>
      <section><h3 style={{ marginBottom: 10 }}>Past sets</h3><ul>{s.prelims_log.slice(0, 40).map((l) => <li className="row" key={l.id}><div>{l.subject}<small>{nice(l.date)}{l.year ? `, ${l.year} paper` : ''}{l.notes ? `. ${l.notes}` : ''}</small></div><b>{l.correct}/{l.total}</b><Del what={l.subject} go={() => { set('prelims_log', drop(l.id)); tell('Set deleted.', () => set('prelims_log', (x) => [l, ...x])); }} /></li>)}</ul></section></>}
  </>;
}
function Main({ s, set, tell }) {
  const [f, setF] = useState({ paper: 'gs1', question: '', word_count: '', self_score: '', notes: '' }), up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [t0, setT0] = useState(null), [used, setUsed] = useState(0), [, tick] = useState(0);
  useEffect(() => { if (!t0) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [t0]);
  const sec = t0 ? Math.floor((Date.now() - t0) / 1000) : used;
  const save = (e) => { e.preventDefault(); if (!f.question.trim()) return; set('mains_log', add({ date: day(), paper: f.paper, question: f.question.trim(), year: '', word_count: num(f.word_count), time_taken: Math.round(sec / 60), self_score: Math.min(10, num(f.self_score)), notes: f.notes })); setF({ ...f, question: '', word_count: '', self_score: '', notes: '' }); setT0(null); setUsed(0); tell('Answer saved.'); };
  return <><h2>Write an answer</h2><p className="soft" style={{ marginTop: 6 }}>A GS paper has 20 questions in three hours, so you get about nine minutes each.</p>
    <form onSubmit={save}><label className="w">Question<textarea value={f.question} onChange={up('question')} required /></label>
      <div className="w set" style={{ alignItems: 'center' }}><span className="clock" style={{ fontSize: 54, color: sec > 540 ? 'var(--p)' : undefined }} role="timer">{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</span><button type="button" className="alt" onClick={() => { if (t0) { setUsed(sec); setT0(null); } else setT0(Date.now() - used * 1000); }}>{t0 ? 'Pen down' : used ? 'Keep writing' : 'Start writing'}</button></div>
      <label>Paper<select value={f.paper} onChange={up('paper')}>{Object.entries(MAINS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label><label>Words<input inputMode="numeric" value={f.word_count} onChange={up('word_count')} placeholder="150" /></label><label>Your score, out of 10<input inputMode="numeric" value={f.self_score} onChange={up('self_score')} /></label><label className="w">What to do better<input value={f.notes} onChange={up('notes')} /></label><button className="go">Save this answer</button></form>
    {s.mains_log.length > 0 && <section><h3 style={{ marginBottom: 10 }}>{s.mains_log.length} answer{s.mains_log.length === 1 ? '' : 's'} so far</h3><ul>{s.mains_log.slice(0, 40).map((l) => <li className="row" key={l.id}><div>{l.question}<small>{nice(l.date)}, {MAINS[l.paper] || l.paper}{l.time_taken ? `, ${l.time_taken} min` : ''}{l.word_count ? `, ${l.word_count} words` : ''}{l.notes ? `. ${l.notes}` : ''}</small></div><b>{l.self_score}/10</b><Del what="answer" go={() => { set('mains_log', drop(l.id)); tell('Answer deleted.', () => set('mains_log', (x) => [l, ...x])); }} /></li>)}</ul></section>}
  </>;
}
const Del = ({ what, go }) => <button className="x" aria-label={`Delete ${what}`} onClick={go}>✕</button>;

const reviser = ({ s, set, tell }) => (r, ok) => {
    const step = ok ? r.step + 1 : 0, out = step > GAP.length, old = s.syllabus;
    if (ok && r.sid && r.step < 2) set('syllabus', (o) => ({ ...o, [r.sid]: (o[r.sid] || 0) | (1 << (r.step + 2)) }));
    set('revise', out ? drop(r.id) : patch(r.id, { step, due: shift(day(), ok ? GAP[Math.min(step, GAP.length - 1)] : 1) }));
    tell(out ? 'Finished. You know this one.' : ok ? `Back in ${GAP[Math.min(step, GAP.length - 1)]} days.` : 'Back tomorrow.', () => { set('syllabus', old); set('revise', (l) => [...l.filter((x) => x.id !== r.id), r]); });
  };
// What is due shows on Today, so revising is one tap away.
function Due({ s, set, due, tell }) {
  const did = reviser({ s, set, tell });
  return <section><h2 style={{ marginBottom: 8 }}>Revise today: {due.length}</h2><ul>{due.slice(0, 5).map((r) => <li className="row" key={r.id} style={{ flexWrap: 'wrap', paddingBlock: 8 }}><div style={{ flexBasis: 200 }}>{r.topic}</div><div className="set" style={{ flex: 'none' }}><button className="alt" onClick={() => did(r, true)}>Remembered</button><button className="alt" onClick={() => did(r, false)}>Forgot</button></div></li>)}</ul></section>;
}
function Revise({ s, set, due, tell }) {
  const [t, setT] = useState('');
  const later = s.revise.filter((r) => !due.includes(r)).sort((a, b) => a.due.localeCompare(b.due));
  const did = reviser({ s, set, tell });
  return <section><h1 className="big" style={{ fontSize: 'clamp(32px,5vw,50px)' }}>{due.length ? `${due.length} topic${due.length === 1 ? '' : 's'} to revise today` : 'Nothing to revise today'}</h1><p className="soft" style={{ margin: '8px 0 14px', maxWidth: '62ch' }}>Each topic comes back after 1, 3, 7, 21 and 60 days. Try to recall it before you open the book, then say honestly how it went.</p>
    <ul>{due.map((r) => <li className="row" key={r.id} style={{ flexWrap: 'wrap', paddingBlock: 10 }}><div style={{ flexBasis: 200 }}>{r.topic}</div><div className="set" style={{ flex: 'none' }}><button className="alt" onClick={() => did(r, true)}>Remembered</button><button className="alt" onClick={() => did(r, false)}>Forgot</button></div></li>)}</ul>
    <form onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; set('revise', (l) => [...l, { id: id(), topic: t.trim(), step: 0, due: shift(day(), 1) }]); setT(''); tell('Added. It comes back tomorrow.'); }}><label className="w">Add something you read today<input value={t} onChange={(e) => setT(e.target.value)} placeholder="Article 356 and the Bommai case" /></label><button className="go">Remind me</button></form>
    {later.length > 0 && <section><h3 style={{ marginBottom: 10 }}>Coming up</h3><ul>{later.map((r) => <li className="row" key={r.id}><div>{r.topic}</div><time>{nice(r.due)}</time><Del what={r.topic} go={() => { set('revise', drop(r.id)); tell('Removed.', () => set('revise', (l) => [...l, r])); }} /></li>)}</ul></section>}
  </section>;
}

function More({ s, set, tell, ready }) {
  const blank = { subject: '', start_time: '06:00', end_time: '08:00', notes: '' };
  const [d, setD] = useState('Monday'), [f, setF] = useState(blank), [ed, setEd] = useState(null), [b, setB] = useState({ title: '', subject: '' }), [h, setH] = useState(''), [file, setFile] = useState(null);
  useEffect(() => { if (ready) setD(weekday(day())); }, [ready]);
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value }), slots = s.timetable.filter((x) => x.day === d).sort((x, y) => x.start_time.localeCompare(y.start_time));
  const save = (e) => { e.preventDefault(); if (!f.subject.trim()) return; if (ed) set('timetable', patch(ed, f)); else set('timetable', add({ ...f, day: d })); setF({ ...blank, start_time: f.end_time, end_time: f.end_time }); setEd(null); };
  const copy = (to) => { const old = s.timetable; set('timetable', (l) => [...l.filter((x) => !to.includes(x.day)), ...to.flatMap((t) => slots.map((x) => ({ ...x, id: id(), day: t })))]); tell(`Copied to ${to.length === 1 ? to[0] : to.length + ' days'}.`, () => set('timetable', old)); };
  const open = async (e) => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; const o = check(await x.text()); if (o) setFile(o); else tell('That file is not a UPSC Saathi backup.'); };
  return <>
    <section><h2 style={{ marginBottom: 10 }}>Weekly timetable</h2><div className="tabs" role="group" aria-label="Day">{DAYS.map((x) => <button key={x} className="alt" aria-pressed={x === d} onClick={() => { setD(x); setEd(null); }}>{x.slice(0, 3)}</button>)}</div>
      <ul>{slots.map((x) => <li className="row" key={x.id}><time>{x.start_time} to {x.end_time}</time><div>{x.subject}{x.notes && <small>{x.notes}</small>}</div><button className="x" style={{ textDecoration: 'underline' }} onClick={() => { setEd(x.id); setF({ subject: x.subject, start_time: x.start_time, end_time: x.end_time, notes: x.notes || '' }); }}>Edit</button><Del what={x.subject} go={() => { set('timetable', drop(x.id)); tell('Slot deleted.', () => set('timetable', (l) => [...l, x])); }} /></li>)}</ul>
      <form onSubmit={save}><label className="w">{ed ? 'Change this slot' : `Add a slot on ${d}`}<input value={f.subject} onChange={up('subject')} placeholder="Polity, Laxmikanth chapter 5" /></label><label>From<input type="time" value={f.start_time} onChange={up('start_time')} /></label><label>To<input type="time" value={f.end_time} onChange={up('end_time')} /></label><button className="go">{ed ? 'Save slot' : 'Add slot'}</button></form>
      {slots.length > 0 && <div className="set"><button className="alt" onClick={() => copy(DAYS.slice(0, 5).filter((x) => x !== d))}>Copy to weekdays</button><button className="alt" onClick={() => copy(DAYS.filter((x) => x !== d))}>Copy to every day</button></div>}</section>
    <section><div className="head"><h2>Books</h2><span className="soft">{s.books.filter((x) => x.reads > 0).length} of {s.books.length} started</span></div>
      <ul>{s.books.map((x) => <li className="row" key={x.id}><div>{x.title}<small>{x.subject}</small></div><button className="x" aria-label={`One read less, ${x.title}`} onClick={() => set('books', patch(x.id, { reads: Math.max(0, x.reads - 1) }))}>−</button><b aria-label={`${x.reads} reads`}>{x.reads}</b><button className="x" aria-label={`One more read, ${x.title}`} onClick={() => set('books', patch(x.id, { reads: x.reads + 1 }))}>+</button><Del what={x.title} go={() => { set('books', drop(x.id)); tell('Book removed.', () => set('books', (l) => [...l, x])); }} /></li>)}</ul>
      <form onSubmit={(e) => { e.preventDefault(); if (b.title.trim()) { set('books', (l) => [...l, { id: id(), title: b.title.trim(), subject: b.subject, target_reads: 3, reads: 0, revisions: 0, notes: '' }]); setB({ title: '', subject: '' }); } }}><label className="w">Add a book<input value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} /></label><label>Subject<input value={b.subject} onChange={(e) => setB({ ...b, subject: e.target.value })} /></label><button className="go">Add book</button></form>
      {s.books.length === 0 && <button className="alt" onClick={() => set('books', BOOKS.map(([subject, title]) => ({ id: id(), title, subject, target_reads: 3, reads: 0, revisions: 0, notes: '' })))}>Start with 14 common books</button>}</section>
    <section><h2 style={{ marginBottom: 10 }}>Habits</h2><ul>{s.habits.map((x) => <li className="row" key={x.id}><div>{x.label}</div><Del what={x.label} go={() => { set('habits', drop(x.id)); tell('Habit removed.', () => set('habits', (l) => [...l, x])); }} /></li>)}</ul>
      <form onSubmit={(e) => { e.preventDefault(); if (h.trim()) { set('habits', (l) => [...l, { id: id(), label: h.trim() }]); setH(''); } }}><label className="w">Add a habit<input value={h} onChange={(e) => setH(e.target.value)} /></label><button className="go">Add habit</button></form></section>
    <section><h2>Keep your work safe</h2><p style={{ margin: '8px 0 14px', maxWidth: '64ch' }}>Everything is stored only in this browser. Clearing its data deletes your work, so download a backup every week. Use the same file to move to a new phone.</p>
      <div className="set"><button className="go" onClick={backup}>Download a backup</button><label className="alt" style={{ display: 'grid', alignContent: 'center', cursor: 'pointer' }}>Open a backup<input type="file" accept="application/json,.json" onChange={open} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} /></label></div>
      {file && <div className="none" role="alert" style={{ marginTop: 14 }}><p>Replace everything here with the backup from {nice(day(new Date(file.saved)), { day: 'numeric', month: 'long', year: 'numeric' })}?</p><div className="set" style={{ marginTop: 10 }}><button className="go" onClick={() => { restore(file, set); setFile(null); tell('Backup opened.'); }}>Replace</button><button className="alt" onClick={() => setFile(null)}>Keep what is here</button></div></div>}</section>
    <section><h2>Help</h2><p style={{ marginTop: 8, maxWidth: '64ch' }}>The older version had sign-in accounts. Its server no longer answers, so sign-in has been removed. Entries made at the old address, upsc-saathi.vercel.app, stay there and can't be carried over.</p><p style={{ marginTop: 10 }}>Stuck, or have an idea? <a href="https://wa.me/918107890381?text=Hi%2C%20I%20need%20help%20with%20UPSC%20Saathi%20app" rel="noopener">WhatsApp</a> or <a href="mailto:mukeshbackup366@gmail.com?subject=UPSC%20Saathi">email</a>. UPSC Saathi is free and is not connected to UPSC.</p></section>
  </>;
}
