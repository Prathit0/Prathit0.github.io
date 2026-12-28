'use client';
import { useEffect, useMemo, useState } from 'react';
import Sticker from './Sticker';
import { B } from './Blocks';
import places from '../data/index.json';
import { MONTHS, cost, lines, needs, nightsFor, rs, span } from '../lib/plan';
import { load, save, you } from '../lib/store';
import { add, code, fares, gap, ics, pack, read, say, tasks, today } from '../lib/trip';

const base = process.env.NEXT_PUBLIC_BASE, ids = places.map((p) => p.id);
const first = (month) => { const now = today(), y = +now.slice(0, 4), m = month || (+now.slice(5, 7) % 12) + 1, iso = (yy) => `${yy}-${String(m).padStart(2, '0')}-15`; return iso(y) > add(now, 7) ? iso(y) : iso(y + 1); };
function Row({ id, on, flip, children, late }) { return <li className={on ? 'done' : late ? 'late' : ''}><label><input type="checkbox" checked={!!on} onChange={() => flip(id)} /><span>{children}</span></label></li>; }

export default function Trip({ docs }) {
  const [id, setId] = useState(''), [t, setT] = useState(null), [now, setNow] = useState(''), [told, setTold] = useState('');
  const open = (k, given) => { const p = places.find((x) => x.id === k), q = load(), old = q.trips[k]; const next = given?.date ? { ...(old || { done: {} }), date: given.date, nights: given.nights, people: given.people } : old || { date: first(q.month), nights: q.days >= needs(p) ? nightsFor(p, q.days) : p.n, people: q.people, done: {} }; setId(k); setT(next); save({ trips: { ...q.trips, [k]: next } }); };
  useEffect(() => { const go = () => { const r = read(location.hash, ids), q = load(); setNow(today()); if (r) open(r.id, r); else if (Object.keys(q.trips)[0]) open(Object.keys(q.trips).at(-1)); }; go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  const p = places.find((x) => x.id === id), doc = p && docs[id];
  const list = useMemo(() => p ? tasks(p, doc) : [], [id]);
  const others = now ? Object.keys(load().trips).filter((k) => k !== id && ids.includes(k)) : [];
  if (!now) return <main className="place"><header className="bar"><a className="logo" href={`${base}/`}>Traveller’s Atlas</a></header></main>;
  if (!p) return <main className="place"><header className="bar"><a className="logo" href={`${base}/`}>Traveller’s Atlas</a></header><article><h1>No trip yet</h1><p>Pick a place first, then press “Plan this trip”.</p><p><a className="go" href={`${base}/`}>Find a place</a></p></article></main>;
  const put = (patch) => { const next = { ...t, ...patch }; setT(next); save({ trips: { ...load().trips, [id]: next } }); };
  const flip = (k) => put({ done: { ...t.done, [k]: !t.done[k] } }), month = +t.date.slice(5, 7), state = p.mon[month - 1], left = gap(now, t.date), back = add(t.date, t.nights + p.air);
  const all = lines(p, t.nights, t.people), fare = +t.fare > 0 ? +t.fare : 0, est = cost(p, t.nights, t.people, 0, month), fl = p.id === 'cappadocia' ? [0, 1] : [0], sum = fare ? all.reduce((s, [, v], i) => fl.includes(i) ? s : [s[0] + v[0], s[1] + v[1]], [fare, fare]) : est;
  const share = async () => { const url = `${location.origin}${base}/trip/${code(id, t)}`; try { if (navigator.share) await navigator.share({ title: p.name, text: `${p.name}, ${say(t.date)} to ${say(back)}`, url }); else { await navigator.clipboard.writeText(url); setTold('Link copied.'); } } catch (e) { if (e.name !== 'AbortError') setTold(url); } };
  const cal = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(p, t, list.filter((x) => add(t.date, -x.d) >= now && !t.done[x.k]))], { type: 'text/calendar' })); a.download = `${id}-trip.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); };
  const drop = () => { const { [id]: gone, ...rest } = load().trips; save({ trips: rest }); history.replaceState(null, '', location.pathname); const k = Object.keys(rest).at(-1); if (k) open(k); else setId(''); };
  const kit = pack(p, month), days = doc.days?.map(([n, x]) => { const [a, b] = n.split('–').map(Number); return [a, b || a, x]; }), shift = p.air, open2 = list.filter((x) => !t.done[x.k]).length;
  return <main className="place trip">
    <header className="bar"><a className="logo" href={`${base}/`}>Traveller’s Atlas</a><a href={`${base}/${id}/`}>The guide</a></header>
    <section className="top"><Sticker p={p} /><div><h1>{p.name}</h1><p>{left > 1 ? `${left} days to go` : left === 1 ? 'You leave tomorrow' : left === 0 ? 'You leave today' : now <= back ? `Day ${1 - left}` : 'You are back'}</p></div></section>
    <article>
      <section className="form"><label>Leave on<input type="date" value={t.date} min={now} onChange={(e) => e.target.value && put({ date: e.target.value })} /></label><label>Nights there<select value={t.nights} onChange={(e) => put({ nights: +e.target.value })}>{Array.from({ length: 30 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label><label>People<select value={t.people} onChange={(e) => put({ people: +e.target.value })}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label></section>
      <p>Back on {say(back, true)}.</p>
      {state === 'x' && <p className="warn">{MONTHS[month - 1]} is a month to avoid here. {p.note}</p>}
      <section><h2>What it costs</h2><p className="total">{span(sum)}</p><p>{fare ? `With your fare of ${rs(fare)}.` : `Estimated ${you(t.people)}, with August 2026 fares.`}</p><div className="fare"><a className="ghostbtn" href={fares(p, t)} target="_blank" rel="noopener noreferrer">See today’s fares</a><label>Fare you found, for everyone<input inputMode="numeric" value={t.fare || ''} placeholder="₹" onChange={(e) => put({ fare: e.target.value.replace(/\D/g, '').slice(0, 8) })} /></label></div></section>
      <section><h2>Before you go</h2><p>{open2 ? `${open2} of ${list.length} left to do.` : 'All done.'}</p><ul className="ticks">{list.map((x) => { const on = add(t.date, -x.d), late = on < now; return <Row key={x.k} id={x.k} on={t.done[x.k]} flip={flip} late={late && left >= 0}><em>{t.done[x.k] ? 'Done' : late ? 'Now' : on === now ? 'Today' : say(on)}</em><span>{x.t}{x.url && <> <a href={x.url} target="_blank" rel="noopener noreferrer">{new URL(x.url).hostname.replace(/^www\./, '')}</a></>}</span></Row>; })}</ul>
        <div className="acts"><button className="go" onClick={cal}>Add the dates to my calendar</button><button className="ghostbtn" onClick={share}>Share this plan</button></div>{told && <p role="status" className="told">{told}</p>}</section>
      {days && <section><h2>Day by day</h2><ol className="days dated">{days.map(([a, b, x]) => { const on = add(t.date, shift + a - 1); return <li key={a} className={a > t.nights + 1 ? 'over' : ''}><span>{say(on)}{b > a ? ` to ${say(add(t.date, shift + b - 1))}` : ''}</span><p><B t={x} /></p></li>; })}</ol>{days.at(-1)[1] > t.nights + 1 && <p>This plan needs {days.at(-1)[1] - 1} nights. The faded days don’t fit in yours.</p>}</section>}
      <section><h2>Pack</h2><ul className="ticks small">{kit.map((x) => <Row key={x} id={`p:${x.slice(0, 24)}`} on={t.done[`p:${x.slice(0, 24)}`]} flip={flip}>{x}</Row>)}</ul></section>
      {others.length > 0 && <section><h2>Your other trips</h2><ul className="pairs">{others.map((k) => { const x = places.find((z) => z.id === k); return <li key={k}><a href={`#${k}`}><Sticker p={x} /><strong>{x.name}</strong></a></li>; })}</ul></section>}
      <p className="end">Your plan stays on this device. The share link holds only the place, date, nights and number of people. <button className="link" onClick={drop}>Remove this trip</button></p>
    </article>
  </main>;
}
