'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AREAS, EVENTS, PASSAGES } from '../data/actions';
import { actions, day, gap, load, save, shift } from '../lib/plan';

// 21 bulbs, three a day for a week: five on top, six down each side, four at the bottom.
const BULBS = [...[0, 1, 2, 3, 4].map((i) => [8 + i * 21, 'top']), ...[0, 1, 2, 3, 4, 5].map((i) => [10 + i * 16, 'right']), ...[3, 2, 1, 0].map((i) => [17 + i * 22, 'bottom']), ...[5, 4, 3, 2, 1, 0].map((i) => [10 + i * 16, 'left'])];
const spot = ([p, side]) => (side === 'top' ? { left: p + '%', top: 17 } : side === 'bottom' ? { left: p + '%', top: 'calc(100% - 17px)' } : side === 'right' ? { left: 'calc(100% - 17px)', top: p + '%' } : { left: 17, top: p + '%' });
const Mirror = ({ lit, children }) => <div className="mirror"><div aria-hidden="true">{BULBS.map((b, i) => <span className="bulb" key={i} data-on={i < lit} style={spot(b)} />)}</div><div className="glass">{children}</div></div>;
const STEPS = 5;
const Pad = dynamic(() => import('./Pad'), { ssr: false, loading: () => <div className="pad" role="status">Opening…</div> });

export default function Glow() {
  const [room, setRoom] = useState('mirror'), [p, setP] = useState(null), [ready, setReady] = useState(false), [ask, setAsk] = useState(false), [bad, setBad] = useState(false), [now, setNow] = useState('');
  useEffect(() => { setP(load()); setNow(day()); setReady(true); const at = () => setRoom(location.hash === '#organise' ? 'organise' : 'mirror'); at(); addEventListener('hashchange', at); const t = () => setNow(day()); document.addEventListener('visibilitychange', t); return () => { document.removeEventListener('visibilitychange', t); removeEventListener('hashchange', at); }; }, []);
  const keep = (n) => { setP(n); setBad(!save(n)); };
  return <div className="room">
    <header><span>LifePad</span><nav className="rooms" aria-label="Rooms">{[['mirror', 'Mirror'], ['organise', 'Organise']].map(([k, n]) => <button key={k} aria-current={room === k ? 'page' : undefined} onClick={() => { location.hash = k; }}>{n}</button>)}</nav>{bad && <span role="alert" style={{ fontSize: 16 }}>This browser blocks saving</span>}</header>
    <main>{room === 'organise' ? <Pad toMirror={() => { location.hash = 'mirror'; }} /> : !ready || (!p && !ask) ? <Mirror lit={21}><h1>Three small things a day. Each one lights a bulb.</h1><p>Answer five quick questions. You get actions of ten minutes or less for your body, skin, style, mind and voice, and they fit the time you have.</p><p className="soft">It never scores your looks. It only counts what you did. Your tasks, money, habits and notes are next door, in Organise.</p><button className="go" style={{ marginTop: 'auto' }} disabled={!ready} onClick={() => setAsk(true)}>Set up my mirror</button></Mirror>
      : ask ? <Quiz old={p} done={(n) => { keep(n); setAsk(false); }} stop={() => setAsk(false)} />
      : <Plan {...{ p, keep, now }} />}</main>
    <footer>{room === 'mirror' && p && !ask && <><button onClick={() => setAsk(true)}>Change my answers</button><Reset go={() => { keep(null); }} /></>}<Link href="/privacy">Privacy and limits</Link></footer>
  </div>;
}
function Reset({ go }) { const [s, setS] = useState(false); return s ? <button onClick={go}>Yes, remove everything</button> : <button onClick={() => setS(true)}>Start over</button>; }

function Quiz({ old, done, stop }) {
  const [n, setN] = useState(0), [a, setA] = useState({ goals: old?.goals || [], minutes: old?.minutes || 0, event: old?.event || '', date: old?.date || '', name: old?.name || '' });
  const head = useRef(); useEffect(() => { head.current?.focus(); }, [n]);
  const up = (c) => setA({ ...a, ...c }), next = (c) => { const v = { ...a, ...c }; setA(v); if (n < STEPS - 1) setN(n + 1 + (n === 2 && v.event === 'none' ? 1 : 0)); else finish(v); };
  const finish = (v) => done({ start: old?.start || day(), done: old?.done || {}, swaps: old?.swaps || {}, ...v, date: v.event === 'none' ? '' : v.date });
  const Opt = ({ on, name, small, go }) => <button aria-pressed={on} onClick={go}><span>{name}</span>{small && <small>{small}</small>}</button>;
  const ok = [a.goals.length > 0, a.minutes > 0, !!a.event, !!a.date, true][n];
  return <Mirror lit={Math.round((n / STEPS) * 21)}><p className="soft">Question {n + 1} of {STEPS}</p>
    {n === 0 && <><h2 ref={head} tabIndex={-1}>What do you want to work on?</h2><div className="opts">{Object.entries(AREAS).map(([k, v]) => <Opt key={k} on={a.goals.includes(k)} name={v.name} small={v.about} go={() => up({ goals: a.goals.includes(k) ? a.goals.filter((g) => g !== k) : [...a.goals, k] })} />)}</div></>}
    {n === 1 && <><h2 ref={head} tabIndex={-1}>How much time can you give on a busy day?</h2><div className="opts">{[6, 10, 15, 25].map((m) => <Opt key={m} on={a.minutes === m} name={`${m} minutes`} go={() => next({ minutes: m })} />)}</div></>}
    {n === 2 && <><h2 ref={head} tabIndex={-1}>Is something coming up?</h2><div className="opts">{Object.entries(EVENTS).map(([k, v]) => <Opt key={k} on={a.event === k} name={v[0]} go={() => next({ event: k })} />)}</div></>}
    {n === 3 && <><h2 ref={head} tabIndex={-1}>When is it?</h2><label>Date<input type="date" min={day()} value={a.date} onChange={(e) => up({ date: e.target.value })} /></label><p className="soft">Until then, {EVENTS[a.event]?.[1].map((x) => AREAS[x].name.toLowerCase()).join(' and ')} come first.</p></>}
    {n === 4 && <><h2 ref={head} tabIndex={-1}>What should the mirror call you?</h2><label>Name, if you like<input value={a.name} maxLength={24} autoComplete="given-name" onChange={(e) => up({ name: e.target.value })} /></label></>}
    <div className="line" style={{ marginTop: 'auto' }}><button className="go" disabled={!ok} onClick={() => next({})}>{n === 4 ? 'Light it up' : 'Next'}</button><button className="plain" onClick={() => (n ? setN(n - 1 - (n === 4 && a.event === 'none' ? 1 : 0)) : stop())}>Back</button></div></Mirror>;
}

function Plan({ p, keep, now }) {
  const [tool, setTool] = useState(null), n = Math.max(0, gap(p.start, now)), week = Math.floor(n / 7), first = shift(p.start, week * 7);
  const today = actions(p, now), did = p.done[now] || [], days = Array.from({ length: 7 }, (_, i) => shift(first, i));
  const lit = days.reduce((s, d) => s + Math.min(3, (p.done[d] || []).length), 0), all = Object.values(p.done).flat();
  const flip = (id) => keep({ ...p, done: { ...p.done, [now]: did.includes(id) ? did.filter((x) => x !== id) : [...did, id] } });
  const swap = (i) => keep({ ...p, swaps: { ...p.swaps, [now]: { ...p.swaps?.[now], [i]: (p.swaps?.[now]?.[i] || 0) + 1 } } });
  const left = p.date ? gap(now, p.date) : -1, most = Math.max(5, ...Object.keys(AREAS).map((k) => all.filter((x) => x.startsWith(k)).length));
  const full = today.every((a) => did.includes(a.id));
  return <div className="wide"><Mirror lit={lit}><h1 style={{ fontSize: 'clamp(30px,7.4vw,44px)' }}>{full ? `Done for today${p.name ? ', ' + p.name : ''}` : `Three for today${p.name ? ', ' + p.name : ''}`}</h1>
      <p className="soft">{left > 0 ? `${left} day${left === 1 ? '' : 's'} to go. ` : left === 0 ? 'Today is the day. ' : ''}{today.reduce((s, a) => s + a.mins, 0)} minutes in all.</p>
      <ul>{today.map((a, i) => { const on = did.includes(a.id); return <li className="act" key={a.id} data-done={on}><h3>{a.name}</h3><p>{a.how}</p><div className="line" style={{ marginTop: 6 }}><button className="go" aria-pressed={on} style={{ minHeight: 46, fontSize: 18 }} onClick={() => flip(a.id)}>{on ? 'Undo' : 'Did it'}</button>{!on && <><button className="plain" onClick={() => setTool(a)}>{a.tool === 'breath' ? 'Breathe with me' : a.tool === 'read' ? 'Give me a passage' : `Time ${a.mins} min`}</button><button className="plain" aria-label={`Swap ${a.name}`} onClick={() => swap(i)}>Swap</button></>}</div></li>; })}</ul></Mirror>
    <div className="side"><section><h2>{lit === 21 ? 'Every bulb is lit' : `${lit} of 21 bulbs lit`}</h2><p style={{ marginBottom: 14 }}>Week {week + 1}. Missed days never switch a bulb off.</p><div className="days">{days.map((d) => { const c = (p.done[d] || []).length; return <div key={d} style={{ fontWeight: d === now ? 800 : 500 }} aria-label={`${new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}: ${c} done`}>{new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' })}{[0, 1, 2].map((k) => <i key={k} className={k < c ? 'on' : ''} />)}</div>; })}</div></section>
      <section><h2>Since you began</h2>{Object.entries(AREAS).map(([k, v]) => { const c = all.filter((x) => x.startsWith(k)).length; return <div className="meter" key={k}>{v.name}<span><i style={{ width: (c / most) * 100 + '%' }} /></span><b>{c}</b></div>; })}</section></div>
    {tool && <Tool a={tool} close={() => setTool(null)} did={() => { if (!did.includes(tool.id)) flip(tool.id); setTool(null); }} />}</div>;
}

function Tool({ a, close, did }) {
  const box = useRef(), [t0] = useState(() => Date.now()), [, tick] = useState(0), [text] = useState(() => PASSAGES[Math.floor(Math.random() * PASSAGES.length)]);
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); const t = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(t); }, []);
  const sec = Math.floor((Date.now() - t0) / 1000), left = Math.max(0, a.mins * 60 - sec), b = sec % 14, phase = b < 4 ? 'In' : b < 8 ? 'Hold' : 'Out';
  return <dialog className="tool" ref={box} onClose={close} aria-label={a.name}><h2 style={{ fontSize: 30 }}>{a.name}</h2>
    {a.tool === 'breath' ? <div className="air" style={{ '--z': sec < 1 || phase === 'Out' ? 0.55 : 1, '--t': phase === 'Out' ? '6s' : '4s' }}>{phase}</div> : a.tool === 'read' ? <blockquote>{text}</blockquote> : <time role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</time>}
    <p role="status">{left === 0 ? 'Time. Well done.' : a.tool ? `${Math.ceil(left / 60)} min left` : a.how}</p>
    <div className="line" style={{ justifyContent: 'center' }}><button className="go" onClick={did}>Did it</button><button className="plain" onClick={close}>Close</button></div></dialog>;
}
