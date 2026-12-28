'use client';
import { useEffect, useMemo, useState } from 'react';
import Sticker from './Sticker';
import places from '../data/index.json';
import { MONTHS, WANTS, find, missing, rs, span } from '../lib/plan';
import { START, load, save, who } from '../lib/store';

const MONEY = [10000, 15000, 20000, 30000, 40000, 50000, 60000, 80000, 100000, 125000, 150000, 200000, 250000, 300000, 400000, 500000, 700000, 1000000, 1500000], base = process.env.NEXT_PUBLIC_BASE;
const Pick = ({ label, value, set, list }) => <span className="pick"><select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>{list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select><b aria-hidden="true">{(list.find(([v]) => String(v) === String(value)) || list[0])[1]}</b></span>;

function Found({ c, q }) {
  const range = c.how === 'lean' ? (c.lean[0] === c.lean[1] ? `Under ${rs(c.lean[1])}` : span(c.lean)) : span(c.range), side = c.spare > 1 && c.p.near.map((id) => places.find((x) => x.id === id)).find((x) => x.ideal[0] <= c.spare + 1);
  return <li><a href={`${base}/${c.p.id}/`}><Sticker p={c.p} /><strong>{c.p.name}</strong><span>{range}</span>{c.how === 'lean' ? <small>{c.p.lean[2][0].toUpperCase() + c.p.lean[2].slice(1)}</small> : side ? <small>{c.spare} days spare: add {side.name}</small> : q.month && c.mon === 'b' ? <small>Best in {MONTHS[q.month - 1]}</small> : c.how === 'ok' && q.money < c.range[0] + (c.range[1] - c.range[0]) * 0.3 ? <small>Tight on money</small> : null}</a></li>;
}
export default function Finder() {
  const [q, setQ] = useState(START), [all, setAll] = useState(false);
  useEffect(() => { setQ(load()); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {}); }, []);
  const set = (k, num) => (v) => { const patch = { [k]: num ? +v : v }; setQ({ ...q, ...patch }); save(patch); setAll(false); };
  const { fits, near } = useMemo(() => find(places, q), [q]), shown = all ? fits : fits.slice(0, 12), been = places.filter((p) => q.been.includes(p.id)), planned = places.filter((p) => q.trips[p.id]?.date);
  return <main>
    <header className="bar"><a className="logo" href={`${base}/`}>Traveller’s Atlas</a>{planned[0] && <a href={`${base}/trip/#${planned[0].id}`}>My trip</a>}</header>
    <section className="ask"><h1>From Mumbai, I have <Pick label="Days" value={q.days} set={set('days', 1)} list={Array.from({ length: 20 }, (_, i) => [i + 2, `${i + 2} days`])} /> in <Pick label="Month" value={q.month} set={set('month', 1)} list={[[0, 'any month'], ...MONTHS.map((m, i) => [i + 1, m])]} /> and <Pick label="Money for everyone" value={q.money} set={set('money', 1)} list={MONEY.map((n) => [n, rs(n)])} /> for <Pick label="People" value={q.people} set={set('people', 1)} list={[1, 2, 3, 4, 5, 6].map((n) => [n, who(n)])} />.</h1>
      <p>Show me <Pick label="Where" value={q.where} set={set('where')} list={[['', 'anywhere'], ['in', 'India'], ['out', 'abroad']]} /> with <Pick label="What you want" value={q.want} set={set('want')} list={WANTS} /></p></section>
    <section className="case" aria-live="polite">
      <h2>{fits.length ? `${fits.length} ${fits.length === 1 ? 'place fits' : 'places fit'}` : 'Nothing fits yet'}</h2>
      {fits.length > 0 && <ul className="wall">{shown.map((c) => <Found key={c.p.id} c={c} q={q} />)}</ul>}
      {fits.length > shown.length && <button className="more" onClick={() => setAll(true)}>Show all {fits.length}</button>}
      {near.length > 0 && <><h2>{fits.length ? 'Just out of reach' : 'These are the closest'}</h2><ul className="wall ghosts">{near.slice(0, 6).map((c) => <li key={c.p.id}><a href={`${base}/${c.p.id}/`}><Sticker p={c.p} ghost /><strong>{c.p.name}</strong><span>{missing(c)}</span></a></li>)}</ul></>}
      {been.length > 0 && <><h2>Been there</h2><ul className="mine">{been.map((p) => <li key={p.id}><a href={`${base}/${p.id}/`} aria-label={p.name}><Sticker p={p} /></a></li>)}</ul></>}
    </section>
    <footer><p>Costs are for the whole group, with flights from Mumbai, and come from the August 2026 guides. Holiday-week flights cost much more, so check the fare before you decide.</p><p><a href="#all">All 50 places</a></p><ul id="all" className="all">{[...places].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <li key={p.id}><a href={`${base}/${p.id}/`}>{p.name}</a></li>)}</ul><p>Your choices stay on this device.</p></footer>
  </main>;
}
