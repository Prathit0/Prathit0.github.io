'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AREAS, EVENTS } from '../data/actions';
import { HOLIDAYS } from '../data/holidays';
import { actions, gap } from '../lib/plan';
import { CATS, iso, plus, read, readAll, words } from '../lib/read';
import { calendar, find, finish, focused, fromFile, give, google, money, open, save, sheet, today as todayIs, uid, usual } from '../lib/store';
import Tool from './Tool';

const TABS = [['today', 'Today'], ['money', 'Money'], ['all', 'All']];
const rupees = (n) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: Number.isInteger(n) ? 0 : 2 });
const D = (s, o) => new Date(s + 'T12:00:00').toLocaleDateString('en-IN', o);
const clock = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const dayName = (s, now) => (s === now ? 'today' : s === plus(now, 1) ? 'tomorrow' : s === plus(now, -1) ? 'yesterday' : gap(now, s) > 0 && gap(now, s) < 7 ? D(s, { weekday: 'long' }) : D(s, { weekday: 'short', day: 'numeric', month: 'short', ...(s.slice(0, 4) !== now.slice(0, 4) ? { year: 'numeric' } : {}) }));
const often = (r) => (r.u === 'week' && r.d?.length === 5 && !r.d.includes(0) && !r.d.includes(6) ? 'every weekday' : r.u === 'week' && r.d ? `every ${r.n > 1 ? r.n + ' weeks on ' : ''}${r.d.map((x) => D(`2026-11-0${x + 1}`, { weekday: r.d.length > 1 ? 'short' : 'long' })).join(', ')}` : r.n > 1 ? `every ${r.n} ${r.u}s` : `every ${r.u}`);
const span = (m) => [m >= 60 && `${Math.floor(m / 60)} ${m < 120 ? 'hour' : 'hours'}`, m % 60 > 0 && `${m % 60} minutes`].filter(Boolean).join(' ');
const about = (x, now) => (x.k === 'secret' ? (x.why === 'card' ? 'That looks like a card number. LifePad will not keep it.' : 'That looks like a one-time code or a PIN. LifePad will not keep it.')
  : x.k === 'focus' ? `${span(x.mins)} on the clock, starting now`
  : x.k === 'pay' ? `${x.in ? 'Got' : 'Spent'} ${rupees(x.amt)} ${dayName(x.on, now)}` : x.k === 'do' ? ['To do', x.on && `${dayName(x.on, now)}${x.time ? ` at ${clock(x.time)}` : ''}`, x.rep && often(x.rep), x.amt && rupees(x.amt)].filter(Boolean).join(', ') : x.list ? `A list of ${x.list.length}` : 'A note');

// 21 bulbs round the mirror: five on top, six down each side, four at the bottom. Each thing finished this week lights one.
const BULBS = [...[0, 1, 2, 3, 4].map((i) => [8 + i * 21, 'top']), ...[0, 1, 2, 3, 4, 5].map((i) => [10 + i * 16, 'right']), ...[3, 2, 1, 0].map((i) => [17 + i * 22, 'bottom']), ...[5, 4, 3, 2, 1, 0].map((i) => [10 + i * 16, 'left'])];
const spot = ([p, side]) => (side === 'top' ? { left: p + '%', top: 17 } : side === 'bottom' ? { left: p + '%', top: 'calc(100% - 17px)' } : side === 'right' ? { left: 'calc(100% - 17px)', top: p + '%' } : { left: 17, top: p + '%' });

export default function App() {
  const [d, setD] = useState(null), [now, setNow] = useState(''), [tab, setTab] = useState('today'), [say, setSay] = useState(null), [full, setFull] = useState(false), [edit, setEdit] = useState(null), [seed, setSeed] = useState('');
  const timer = useRef(0), last = useRef(null);
  const tell = useCallback((text, undo) => { setSay({ text, undo }); clearTimeout(timer.current); timer.current = setTimeout(() => setSay(null), 7000); }, []);
  useEffect(() => {
    const o = open(); setD(o.d); last.current = o.d; setNow(todayIs()); if (o.brought) { save(o.d); tell(`Brought over ${o.brought} things from the old LifePad.`); }
    const at = () => { const h = location.hash.slice(1); setTab(TABS.some(([k]) => k === h) ? h : 'today'); }, wake = () => setNow(todayIs());
    const other = (e) => { if (e.key === 'lifepad_v5') { const x = open().d; last.current = x; setD(x); } };
    at(); addEventListener('hashchange', at); addEventListener('storage', other); document.addEventListener('visibilitychange', wake); const t = setInterval(wake, 60000);
    // Text shared from another app waits in a cache on this phone; it is read once and removed.
    if (new URLSearchParams(location.search).has('shared') && 'caches' in window) caches.open('lifepad-shared').then(async (c) => { const r = await c.match('text'); if (r) { setSeed(await r.text()); await c.delete('text'); } }).finally(() => window.history.replaceState(null, '', location.pathname));
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE}/sw.js`).catch(() => {});
    return () => { removeEventListener('hashchange', at); removeEventListener('storage', other); document.removeEventListener('visibilitychange', wake); clearInterval(t); };
  }, [tell]);
  // `text` offers an undo that puts everything back as it was.
  const put = useCallback((change, text) => { const was = last.current, nxt = change(was); last.current = nxt; setD(nxt); setFull(!save(nxt)); if (text) tell(text, () => { last.current = was; setD(was); save(was); setSay(null); }); }, [tell]);
  const go = (k) => { location.hash = k === 'today' ? '' : k; if (k === 'today') window.history.replaceState(null, '', location.pathname); setTab(k); scrollTo(0, 0); };
  const item = edit && d?.items.find((x) => x.id === edit);
  return (
    <div className="room">
      <header><b>LifePad</b><nav aria-label="Pages">{TABS.map(([k, n]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{n}</button>)}</nav></header>
      <main>
        {full && <p className="warn" role="alert">This phone's storage is full, so the last change was not saved. Download a backup from All, then remove some old notes.</p>}
        {!d ? <Mirror lit={0}><h1>Put it down here</h1><div className="box"><textarea rows={2} aria-label="Type anything" placeholder="Type anything" readOnly /></div></Mirror>
          : tab === 'today' ? <Today {...{ d, now, put, setEdit, seed, tell }} /> : tab === 'money' ? <Money {...{ d, now, put, setEdit }} /> : <All {...{ d, now, put, setEdit, tell }} />}
      </main>
      {item && <Edit key={item.id} {...{ x: item, now, close: () => setEdit(null) }} keep={(n) => { put((s) => ({ ...s, items: s.items.map((y) => (y.id === n.id ? n : y)), ...(n.k === 'pay' && n.cat !== item.cat ? { learnt: { ...s.learnt, [words(n.text).join(' ')]: n.cat } } : {}) })); setEdit(null); }} drop={() => { put((s) => ({ ...s, items: s.items.filter((y) => y.id !== item.id) }), 'Deleted.'); setEdit(null); }} />}
      {say && <div className="say" role="status">{say.text}{say.undo && <button onClick={say.undo}>Undo</button>}</div>}
    </div>
  );
}
const Mirror = ({ lit, children }) => <div className="mirror"><div aria-hidden="true">{BULBS.map((b, i) => <span className="bulb" key={i} data-on={i < lit} style={spot(b)} />)}</div><div className="glass">{children}</div></div>;

/* ---------- the one box ---------- */
function Box({ d, now, put, setEdit, seed, tell }) {
  const [t, setT] = useState(''), [force, setForce] = useState(''), [cat, setCat] = useState(''), [hear, setHear] = useState(false), box = useRef(null), rec = useRef(null), [canHear, setCanHear] = useState(false);
  useEffect(() => { setCanHear(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)); return () => rec.current?.abort?.(); }, []);
  useEffect(() => { if (seed) setT(seed); }, [seed]);
  useEffect(() => { const e = box.current; if (e) { e.style.height = 'auto'; e.style.height = Math.min(220, e.scrollHeight + 4) + 'px'; } }, [t]);
  const busy = Boolean(d.focus), auto = useMemo(() => (t.trim() ? readAll(t, new Date(), d.learnt) : []), [t, d.learnt]), timed = !busy && auto.length === 1 && auto[0].k === 'focus';
  const got = useMemo(() => { const as = force || (busy && auto.length === 1 && auto[0].k === 'focus' ? 'do' : ''); if (!as) return auto; const x = t.trim() ? read(t, new Date(), d.learnt, as) : null; return x ? [x] : []; }, [t, force, auto, busy, d.learnt]);
  const one = got.length === 1 ? got[0] : null, found = useMemo(() => (one && one.k !== 'secret' && !force ? find(d, t) : []), [d, t, one, force]), often1 = useMemo(() => usual(d, now), [d, now]);
  const reset = () => { setT(''); setForce(''); setCat(''); };
  const add = (list) => {
    const ok = list.filter((x) => x.k !== 'secret'); if (!ok.length) return;
    if (ok[0].k === 'focus') { put((s) => ({ ...s, focus: { text: ok[0].text, mins: ok[0].mins, start: Date.now() } })); reset(); return; }
    const twice = ok.filter((x) => x.ref && d.items.some((y) => y.ref === x.ref && y.amt === x.amt)), fresh = ok.filter((x) => !twice.includes(x));
    if (!fresh.length) { tell('Already here, so nothing was added.'); reset(); return; }
    const made = fresh.map((x) => ({ id: uid(), at: Date.now(), k: x.k, text: x.text, ...(x.k === 'do' ? { on: x.on || null, time: x.time || '', rep: x.rep || null, amt: x.amt || null, cat: x.cat || 'other', done: null } : x.k === 'pay' ? { amt: x.amt, in: x.in, cat: (one && cat) || x.cat, on: x.on, ref: x.ref || '' } : { list: x.list || null }) }));
    const teach = one && one.k === 'pay' && cat && cat !== one.cat ? { [words(one.text).join(' ')]: cat } : {};
    put((s) => ({ ...s, items: [...made, ...s.items], learnt: { ...s.learnt, ...teach } }), made.length > 1 ? `Added ${made.length} things.` : `${about(made[0], now)}.`); reset();
  };
  const listen = () => {
    if (hear) { rec.current?.stop(); return; }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); rec.current = r; r.lang = 'en-IN'; r.interimResults = true;
    r.onresult = (e) => setT(Array.from(e.results, (x) => x[0].transcript).join('')); r.onend = () => { setHear(false); box.current?.focus(); };
    r.onerror = (e) => { setHear(false); if (e.error === 'not-allowed') tell('The microphone is blocked. Allow it for this site in your browser settings.'); else if (e.error !== 'aborted' && e.error !== 'no-speech') tell('Your browser could not listen just now. Type it instead.'); };
    try { r.start(); setHear(true); } catch { setHear(false); }
  };
  return <form className="box" onSubmit={(e) => { e.preventDefault(); add(got); }}>
    <div className="line1"><textarea ref={box} rows={1} value={t} aria-label="Type anything" placeholder={busy ? 'Put a stray thought here' : 'Type anything'} enterKeyHint="done" autoCapitalize="sentences" onChange={(e) => { setT(e.target.value); if (!e.target.value) { setForce(''); setCat(''); } }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); add(got); } }} />
      {t.trim() ? <button className="go" disabled={!got.some((x) => x.k !== 'secret')}>{one?.k === 'focus' ? 'Start' : 'Add'}</button> : canHear && <button type="button" className="go" aria-pressed={hear} onClick={listen}>{hear ? 'Stop' : 'Speak'}</button>}</div>
    {t.trim() ? <div className="guess" aria-live="polite">
      <p>{got.length > 1 ? `${got.length} things${got.every((x) => x.k === 'pay') ? `, ${rupees(got.reduce((a, x) => a + (x.in ? 0 : x.amt), 0))} spent` : ''}` : one ? about(one, now) : ''}</p>
      {got.length > 1 && <ul>{got.map((x, i) => <li key={i}><b>{x.text}</b> {about(x, now)}</li>)}</ul>}
      {one && one.k !== 'secret' && <div className="pick">{[...(timed ? [['focus', 'Start now']] : []), ['do', 'To do'], ...(timed ? [] : [['pay', 'Money']]), ['note', 'Note']].map(([k, n]) => <button type="button" key={k} aria-pressed={one.k === k} onClick={() => setForce(k === 'focus' ? '' : k)}>{n}</button>)}
        {one.k === 'pay' && !one.in && <select aria-label="Kind of spending" value={cat || one.cat} onChange={(e) => setCat(e.target.value)}>{Object.entries(CATS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>}</div>}
      {force === 'pay' && one?.k !== 'pay' && <p className="soft">Add an amount, like 250.</p>}
      {found.length > 0 && <ul className="found">{found.map((x) => <li key={x.id}><button type="button" onClick={() => setEdit(x.id)}><b>{x.text.slice(0, 90)}</b> {x.k === 'note' ? 'saved note' : about(x, now)}</button></li>)}</ul>}
    </div> : often1.length > 0 ? <div className="pick again" aria-label="Usual payments">{often1.map((x) => <button type="button" key={x.id} onClick={() => add([{ ...x, on: now, ref: '' }])}>{x.text} {rupees(x.amt)}</button>)}</div>
      : !d.items.length && !busy && <ul className="try">{['Call the plumber tomorrow 5pm', 'chai 20, auto 85', 'Rent 25000 every month on 5th', 'Study for 45 minutes', 'Gate code 4471'].map((x) => <li key={x}><button type="button" onClick={() => { setT(x); box.current?.focus(); }}>{x}</button></li>)}</ul>}
  </form>;
}

/* ---------- today ---------- */
function Today({ d, now, put, setEdit, seed, tell }) {
  const [tool, setTool] = useState(null), [asking, setAsking] = useState(false);
  const open = d.items.filter((x) => x.k === 'do' && !x.done), late = open.filter((x) => x.on && x.on < now), due = open.filter((x) => x.on === now).sort((a, b) => ((a.time || '99') < (b.time || '99') ? -1 : 1)), some = open.filter((x) => !x.on);
  const did = d.did[now] || [], ticks = d.ticks[now] || [];
  const picks = d.small.goals.length ? actions({ ...d.small, date: d.small.event === 'none' ? '' : d.small.date }, now) : [];
  const small = [...d.own.map((x) => ({ id: x.id, name: x.name, own: true })), ...picks];
  const monday = plus(now, -((new Date(now + 'T12:00:00').getDay() + 6) % 7)), lit = Array.from({ length: 7 }, (_, i) => plus(monday, i)).reduce((n, k) => n + (d.did[k]?.length || 0) + (d.ticks[k]?.length || 0), 0);
  const tick = (id) => put((s) => { const l = s.ticks[now] || []; return { ...s, ticks: { ...s.ticks, [now]: l.includes(id) ? l.filter((x) => x !== id) : [...l, id] } }; });
  const done = (x) => put((s) => finish(s, x.id, now), x.amt ? `Done, and ${rupees(x.amt)} added to Money.` : x.rep ? 'Done. It comes back next time.' : 'Done.');
  const m = money(d, now), foc = focused(d, now), week = Array.from({ length: 7 }, (_, i) => plus(now, i + 1)).map((k) => [k, open.filter((x) => x.on === k)]).filter(([, l]) => l.length);
  const hol = HOLIDAYS.find((h) => h.date >= now && gap(now, h.date) <= 45), wd = hol && new Date(hol.date + 'T12:00:00').getDay();
  const swap = (i) => put((s) => ({ ...s, small: { ...s.small, swaps: { ...s.small.swaps, [now]: { ...s.small.swaps?.[now], [i]: (s.small.swaps?.[now]?.[i] || 0) + 1 } } } }));
  const Row = ({ x }) => <li className="row"><button className="tick" aria-label={`Finish ${x.text}`} onClick={() => done(x)} /><button className="what" onClick={() => setEdit(x.id)}><b>{x.text}</b>{(x.time || x.amt || x.rep || x.on !== now) && <span>{[x.on && x.on !== now && `from ${dayName(x.on, now)}`, x.time && clock(x.time), x.amt && rupees(x.amt), x.rep && often(x.rep)].filter(Boolean).join(', ')}</span>}</button>{x.time && x.on >= now && <a className="ring" href={google(x)} target="_blank" rel="noopener noreferrer" aria-label={`Set an alert for ${x.text} in Google Calendar`}>Alert</a>}</li>;
  return <div className="wide">
    <Mirror lit={Math.min(21, lit)}>
      <h1>{D(now, { weekday: 'long' })}, {D(now, { day: 'numeric', month: 'long' })}</h1>
      {d.focus && <Clock f={d.focus} put={put} />}
      <Box {...{ d, now, put, setEdit, seed, tell }} />
      {late.length + due.length + some.length > 0 && <ul className="rows">{[...late, ...due, ...some.slice(0, 6)].map((x) => <Row key={x.id} x={x} />)}</ul>}
      {some.length > 6 && <a href="#all" className="plain">{some.length - 6} more without a date</a>}
      {small.length > 0 && <section><div className="hd"><h2>Small things</h2><button className="plain" onClick={() => setAsking(true)}>Change</button></div>
        <ul className="rows">{small.map((a) => { const on = ticks.includes(a.id), i = picks.indexOf(a); return <li className="row" key={a.id} data-done={on}><button className="tick" aria-pressed={on} aria-label={a.name} onClick={() => tick(a.id)} />{a.own ? <span className="what"><b>{a.name}</b></span> : <button className="what" onClick={() => setTool(a)}><b>{a.name}</b><span>{a.mins} {a.mins === 1 ? 'minute' : 'minutes'}</span></button>}{!a.own && !on && <button className="ring" aria-label={`Swap ${a.name}`} onClick={() => swap(i)}>Swap</button>}</li>; })}</ul></section>}
      {!small.length && <button className="plain" onClick={() => setAsking(true)}>Add small daily things</button>}
    </Mirror>
    <div className="side">
      {(d.budget > 0 || m.spent > 0) && <a className="big" href="#money">{d.budget ? <><strong>{m.todayLeft >= 0 ? rupees(m.todayLeft) : `${rupees(m.todayLeft)} over`}</strong><span>{m.todayLeft >= 0 ? 'safe to spend today' : 'today’s share'}. {m.left >= 0 ? `${rupees(m.left)} left for ${m.days} ${m.days === 1 ? 'day' : 'days'}${m.due ? `, after ${rupees(m.due)} of bills` : ''}.` : `This month is ${rupees(m.left)} over your limit.`}</span></> : <><strong>{rupees(m.spent)}</strong><span>spent this month. Set a monthly limit to see what is safe to spend each day.</span></>}</a>}
      {foc.week > 0 && <section><h2>{span(foc.week)} of focus this week</h2><p>{foc.best ? `You finish the most between ${clock(`${foc.best.h}:00`)} and ${clock(`${(foc.best.h + 2) % 24}:00`)}: ${foc.best.rate}% of ${foc.best.n} sessions.` : 'After six sessions, LifePad shows which hours suit you best.'}</p></section>}
      {week.length > 0 && <section><h2>Next seven days</h2>{week.map(([k, l]) => <div className="day" key={k}><b>{D(k, { weekday: 'short', day: 'numeric' })}</b><ul>{l.map((x) => <li key={x.id}><button onClick={() => setEdit(x.id)}>{x.text}{x.time && `, ${clock(x.time)}`}{x.amt ? `, ${rupees(x.amt)}` : ''}</button></li>)}</ul></div>)}</section>}
      <section><h2>{lit ? `${lit} done this week` : 'Each thing you finish lights a bulb'}</h2><p>{lit ? (did.length ? `Today: ${did.map((x) => x.text).join(', ')}.` : 'The bulbs go out on Monday morning.') : 'There are 21, and they start again every Monday.'}</p></section>
      {hol && <section><h2>{hol.name}</h2><p>{D(hol.date, { weekday: 'long', day: 'numeric', month: 'long' })}. {wd === 1 || wd === 5 ? 'That makes a three-day weekend.' : wd === 2 ? 'Take Monday off and it is four days.' : wd === 4 ? 'Take Friday off and it is four days.' : ''}</p></section>}
    </div>
    {tool && <Tool a={tool} close={() => setTool(null)} did={() => { if (!ticks.includes(tool.id)) tick(tool.id); setTool(null); }} />}
    {asking && <Small d={d} put={put} now={now} close={() => setAsking(false)} />}
  </div>;
}

// One thing at a time. When the clock ends, one tap says how it went, and that shows which hours suit you.
function Clock({ f, put }) {
  const [t, setT] = useState(() => Date.now()), rung = useRef(false), end = f.start + f.mins * 6e4, left = Math.max(0, Math.ceil((end - t) / 1000)), over = left === 0;
  const [stop, setStop] = useState(false);
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 500); return () => { clearInterval(i); document.title = 'LifePad: put it down here'; }; }, []);
  useEffect(() => { document.title = over ? 'Time is up' : `${Math.ceil(left / 60)} min left`; if (over && !rung.current && Date.now() - end < 6e4) { rung.current = true; try { navigator.vibrate?.([200, 100, 200]); const A = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.3, 0.6].forEach((d) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.2, A.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + d + 0.25); o.connect(g).connect(A.destination); o.start(A.currentTime + d); o.stop(A.currentTime + d + 0.26); }); } catch { /* sound is a bonus */ } } }, [left, over, end]);
  const log = (got) => { const s = new Date(f.start), mins = Math.max(1, Math.round((Math.min(Date.now(), end) - f.start) / 6e4)); put((o) => ({ ...o, focus: null, hours: [...o.hours, { on: iso(s), h: s.getHours(), mins, got, text: f.text }], ...(got === 1 ? { did: { ...o.did, [iso(s)]: [...(o.did[iso(s)] || []), { id: 'f' + f.start, text: f.text }] } } : {}) }), `${span(mins)} saved.`); };
  return <div className="count"><p>{f.text}</p>{over || stop ? <><h2>How did it go?</h2><div className="pick">{[['Finished it', 1], ['Some of it', 0.5], ['Not really', 0]].map(([n, v]) => <button key={n} onClick={() => log(v)}>{n}</button>)}</div>{!over && <button className="plain" onClick={() => setStop(false)}>Keep going</button>}</> : <><time role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</time><button className="go" onClick={() => { if (Date.now() - f.start < 6e4) put((o) => ({ ...o, focus: null })); else setStop(true); }}>Stop</button></>}</div>;
}
function Sheet({ title, close, children }) {
  const box = useRef(null); useEffect(() => { const e = box.current; if (!e.open) e.showModal(); }, []);
  return <dialog className="sheet" ref={box} onClose={close} onClick={(e) => { if (e.target === box.current) box.current.close(); }} aria-label={title}><div><div className="hd"><h2>{title}</h2><button className="plain" onClick={() => box.current.close()}>Close</button></div>{children}</div></dialog>;
}
function Small({ d, put, now, close }) {
  const s = d.small, up = (c) => put((o) => ({ ...o, small: { ...o.small, ...c } })), [t, setT] = useState('');
  return <Sheet title="Small things" close={close}>
    <p className="soft">Your own come every day. LifePad can also pick three that fit your time.</p>
    <ul className="rows">{d.own.map((x) => <li className="row" key={x.id}><span className="what"><b>{x.name}</b></span><button className="ring" onClick={() => put((o) => ({ ...o, own: o.own.filter((y) => y.id !== x.id) }), 'Removed.')}>Remove</button></li>)}</ul>
    <form className="two" onSubmit={(e) => { e.preventDefault(); const name = t.trim(); if (name) { put((o) => ({ ...o, own: [...o.own, { id: uid(), name }] })); setT(''); } }}><input aria-label="Your own small thing" placeholder="e.g. Drink water before chai" value={t} maxLength={120} onChange={(e) => setT(e.target.value)} /><button className="go">Add</button></form>
    <h3>Pick three a day from</h3><div className="pick">{Object.entries(AREAS).map(([k, v]) => <button key={k} aria-pressed={s.goals.includes(k)} onClick={() => up({ goals: s.goals.includes(k) ? s.goals.filter((g) => g !== k) : [...s.goals, k] })}>{v.name}</button>)}</div>
    {s.goals.length > 0 && <><h3>Time a day</h3><div className="pick">{[6, 10, 15, 25].map((m) => <button key={m} aria-pressed={s.minutes === m} onClick={() => up({ minutes: m })}>{m} minutes</button>)}</div>
      <h3>Getting ready for something?</h3><div className="pick">{Object.entries(EVENTS).map(([k, v]) => <button key={k} aria-pressed={s.event === k} onClick={() => up({ event: k })}>{v[0]}</button>)}</div>
      {s.event !== 'none' && <label>When<input type="date" min={now} value={s.date} onChange={(e) => up({ date: e.target.value })} /></label>}</>}
  </Sheet>;
}

/* ---------- money ---------- */
function Money({ d, now, put, setEdit }) {
  const [month, setMonth] = useState(now.slice(0, 7)), [cat, setCat] = useState('');
  const m = money(d, now, month), here = month === now.slice(0, 7), name = D(month + '-15', { month: 'long', year: 'numeric' });
  const turn = (n) => { const [y, k] = month.split('-').map(Number); setMonth(iso(new Date(y, k - 1 + n, 15, 12)).slice(0, 7)); setCat(''); };
  const by = Object.keys(CATS).map((k) => [k, m.out.filter((x) => x.cat === k).reduce((a, x) => a + x.amt, 0)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]), top = by[0]?.[1] || 1;
  const list = m.pays.filter((x) => !cat || (!x.in && x.cat === cat)).sort((a, b) => (a.on === b.on ? b.at - a.at : a.on < b.on ? 1 : -1)), reg = d.items.filter((x) => x.k === 'do' && x.rep && x.amt && !x.done);
  return <div className="page">
    <div><div className="turn"><button aria-label="Month before" onClick={() => turn(-1)}>‹</button><span>{name}</span><button aria-label="Month after" onClick={() => turn(1)}>›</button></div><h1>{rupees(m.spent)} spent</h1></div>
    <p className="lead">{m.got ? `${rupees(m.got)} came in. ` : ''}{here && d.budget > 0 ? (m.left >= 0 ? `${m.todayLeft >= 0 ? `${rupees(m.todayLeft)} is safe to spend today.` : `Today is ${rupees(m.todayLeft)} over its share.`} ${rupees(m.left)} is left for ${m.days} ${m.days === 1 ? 'day' : 'days'}${m.due ? `, after ${rupees(m.due)} of bills still to pay` : ''}.` : `That is ${rupees(m.left)} over your limit${m.due ? `, counting ${rupees(m.due)} of bills still to pay` : ''}.`) : ''}</p>
    <label className="limit">Monthly limit, in rupees<input inputMode="numeric" value={d.budget || ''} placeholder="e.g. 30000" onChange={(e) => { const v = Number(e.target.value.replace(/\D/g, '').slice(0, 9)); put((s) => ({ ...s, budget: v })); }} /></label>
    {by.length > 0 && <div className="bars">{by.map(([k, v]) => <button key={k} aria-pressed={cat === k} onClick={() => setCat(cat === k ? '' : k)}><span>{CATS[k]}</span><i><b style={{ width: `${(v / top) * 100}%` }} /></i><span>{rupees(v)}</span></button>)}</div>}
    {reg.length > 0 && !cat && <section><h2>Regular bills</h2><ul className="rows">{reg.map((x) => <li className="row" key={x.id}><button className="what" onClick={() => setEdit(x.id)}><b>{x.text}</b><span>{often(x.rep)}, next {dayName(x.on, now)}</span></button><em>{rupees(x.amt)}</em></li>)}</ul></section>}
    <section><div className="hd"><h2>{cat ? CATS[cat] : 'Every payment'}</h2>{d.items.some((x) => x.k === 'pay') && <button className="plain" onClick={() => give('lifepad-money.csv', sheet(d), 'text/csv')}>Download for Excel</button>}</div>
      {list.length ? <ul className="rows">{list.map((x) => <li className="row" key={x.id}><button className="what" onClick={() => setEdit(x.id)}><b>{x.text}</b><span>{dayName(x.on, now)}{x.in ? '' : `, ${CATS[x.cat] || 'Other'}`}</span></button><em className={x.in ? 'in' : ''}>{x.in ? '+' : ''}{rupees(x.amt)}</em></li>)}</ul> : <p>Nothing in {name}. On Today, type “lunch 180”, or paste the message your bank sends you.</p>}</section>
  </div>;
}

/* ---------- everything ---------- */
function All({ d, now, put, setEdit, tell }) {
  const [q, setQ] = useState(''), [f, setF] = useState('do'), file = useRef(null), w = words(q);
  const hit = (x) => w.every((y) => words(`${x.text} ${(x.list || []).map((z) => z.t).join(' ')}`).join(' ').includes(y)), lists = { do: d.items.filter((x) => x.k === 'do' && !x.done).sort((a, b) => ((a.on || '9') < (b.on || '9') ? -1 : 1)), note: d.items.filter((x) => x.k === 'note'), pay: d.items.filter((x) => x.k === 'pay').sort((a, b) => (a.on < b.on ? 1 : -1)), done: d.items.filter((x) => x.done).sort((a, b) => (a.done < b.done ? 1 : -1)) };
  const list = (w.length ? d.items.filter(hit) : lists[f]).slice(0, 300);
  const flip = (x, i) => put((s) => ({ ...s, items: s.items.map((y) => (y.id === x.id ? { ...y, list: y.list.map((z, k) => (k === i ? { ...z, d: !z.d } : z)) } : y)) }));
  const load = async (e) => { const got = e.target.files?.[0]; e.target.value = ''; if (!got) return; try { const n = fromFile(await got.text(), d); if (!n) throw 0; const more = n.items.length - d.items.length; put(() => n, `Added ${more} ${more === 1 ? 'thing' : 'things'} from the backup.`); } catch { tell('That file is not a LifePad backup, so nothing was changed.'); } };
  return <div className="page">
    <h1>Everything</h1><input type="search" aria-label="Search everything" placeholder="Search everything" value={q} onChange={(e) => setQ(e.target.value)} />
    {!w.length && <div className="pick">{[['do', 'To do'], ['note', 'Notes'], ['pay', 'Money'], ['done', 'Done']].map(([k, n]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{n} {lists[k].length}</button>)}</div>}
    {list.length ? <ul className="rows">{list.map((x) => <li className="row" key={x.id} data-done={!!x.done}>{x.k === 'do' && !x.done && <button className="tick" aria-label={`Finish ${x.text}`} onClick={() => put((s) => finish(s, x.id, now), 'Done.')} />}<div className="what"><button onClick={() => setEdit(x.id)}><b>{x.text}</b><span>{x.k === 'note' ? '' : x.done ? `done ${dayName(x.done, now)}` : about(x, now)}</span></button>{x.list && <div className="ticks">{x.list.map((y, i) => <label key={i}><input type="checkbox" checked={y.d} onChange={() => flip(x, i)} />{y.t}</label>)}</div>}</div></li>)}</ul>
      : <p>{w.length ? 'Nothing matches that.' : { do: 'Nothing left to do.', note: 'No notes yet. Type one on Today: a gate code, a shopping list, an idea.', pay: 'No payments yet.', done: 'Finished things show up here.' }[f]}</p>}
    <section className="keep"><h2>Your copy</h2><p>Everything is saved in this browser and nowhere else. Clearing browser data removes it, so keep a backup. The file is not locked: store it somewhere private.</p>
      <div className="acts"><button className="go" onClick={() => { give(`lifepad-${now}.json`, JSON.stringify(d), 'application/json'); tell('Backup downloaded.'); }}>Download backup</button><button className="plain" onClick={() => file.current.click()}>Open a backup</button><Link className="plain" href="/privacy">Privacy and limits</Link></div><input ref={file} type="file" accept=".json,application/json" hidden onChange={load} /></section>
  </div>;
}

/* ---------- change one thing ---------- */
function Edit({ x, now, keep, drop, close }) {
  const [v, setV] = useState({ ...x, how: x.rep ? 'same' : '' }), up = (c) => setV({ ...v, ...c }), day = (v.on || now), g = new Date(day + 'T12:00:00');
  const reps = { '': null, same: x.rep, day: { u: 'day', n: 1 }, work: { u: 'week', n: 1, d: [1, 2, 3, 4, 5] }, week: { u: 'week', n: 1, d: [g.getDay()] }, month: { u: 'month', n: 1, dom: g.getDate() }, year: { u: 'year', n: 1 } };
  const done = (e) => { e.preventDefault(); const { how, ...n } = v; if (x.k === 'do') { n.rep = reps[how]; if (n.rep && !n.on) n.on = now; n.amt = Number(n.amt) || null; if (!n.on) n.time = ''; } if (x.k === 'pay') n.amt = Number(n.amt) || x.amt; n.text = n.text.trim() || x.text; keep(n); };
  return <Sheet title={{ do: 'To do', pay: x.in ? 'Money in' : 'Money', note: 'Note' }[x.k]} close={close}><form className="edit" onSubmit={done}>
    <label className="w">{x.k === 'pay' ? 'What for' : 'Text'}<textarea rows={x.k === 'note' ? 5 : 2} value={v.text} onChange={(e) => up({ text: e.target.value })} /></label>
    {x.k === 'do' && <><label>Day<input type="date" value={v.on || ''} onChange={(e) => up({ on: e.target.value || null })} /></label><label>Time<input type="time" value={v.time} onChange={(e) => up({ time: e.target.value, on: v.on || now })} /></label>
      <label>Repeats<select value={v.how} onChange={(e) => up({ how: e.target.value })}><option value="">Never</option>{x.rep && <option value="same">{often(x.rep).replace(/^e/, 'E')}</option>}<option value="day">Every day</option><option value="work">Every weekday</option><option value="week">Every week</option><option value="month">Every month</option><option value="year">Every year</option></select></label></>}
    {x.k !== 'note' && <label>Amount, ₹<input inputMode="decimal" value={v.amt || ''} onChange={(e) => up({ amt: e.target.value.replace(/[^\d.]/g, '') })} /></label>}
    {x.k === 'pay' && <label>Day<input type="date" value={v.on} max={now} onChange={(e) => up({ on: e.target.value || x.on })} /></label>}
    {(x.k === 'pay' && !x.in) || (x.k === 'do' && Number(v.amt) > 0) ? <label>Kind<select value={v.cat || 'other'} onChange={(e) => up({ cat: e.target.value })}>{Object.entries(CATS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label> : null}
    <div className="acts w"><button className="go">Save</button><button type="button" className="plain" onClick={drop}>Delete</button></div>
    {x.k === 'do' && x.on && !x.done && <p className="w soft">A web page can't ring when it is closed, so your calendar does it. <a href={google({ ...x })} target="_blank" rel="noopener noreferrer">Google Calendar</a> or <button type="button" className="link" onClick={() => give('alert.ics', calendar(x), 'text/calendar')}>iPhone and other calendars</button></p>}
  </form></Sheet>;
}
