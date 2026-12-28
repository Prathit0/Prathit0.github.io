'use client';
import { useEffect, useMemo, useState } from 'react';
import Track from './Track';
import all from '../data/index.json';
import { ROADS } from '../data/roads';
import { EDU, LIKE, MONEY, START, STOPS, WANT, find, why } from '../lib/match';
import { loadQ, plans, saveQ } from '../lib/store';
import { Bib, Chips, base } from './Bits';

const Row = ({ s, note }) => <li><a className="bib" href={`${base}/${s.k}/`}><Bib s={s} note={note} /></a></li>;
export default function Home() {
  const [q, setQ] = useState(START), [more, setMore] = useState(8), [mine, setMine] = useState([]);
  useEffect(() => { setQ(loadQ(START)); setMine(Object.keys(plans())); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {}); }, []);
  const set = (k) => (v) => { const next = { ...q, [k]: v }; setQ(next); saveQ(next); setMore(8); }, like = (i) => set('like')(q.like.includes(i) ? q.like.filter((x) => x !== i) : [...q.like, i].slice(-3));
  const { fits, also, near } = useMemo(() => find(all, q), [q]), ok = useMemo(() => new Set([...fits, ...also].map((s) => s.k)), [fits, also]), time = STOPS.find((s) => s[0] === q.w)[1];
  return <main>
    <header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a><nav>{mine.length > 0 && <a href={`${base}/plan/`}>My plan</a>}<a href={`${base}/apply/`}>Apply</a></nav></header>
    <section className="start"><h1>How long can you give?</h1><p>Pull the tape. Each dot is a skill, standing where you would be ready for work.</p></section>
    <Track w={q.w} set={set('w')} ok={ok} />
    <section className="ask">
      <h2>I’ve passed</h2><Chips label="I’ve passed" list={EDU.map((t, i) => [i, t])} on={q.edu} set={set('edu')} />
      <h2>I can spend</h2><Chips label="I can spend" list={MONEY.map((t, i) => [i, t])} on={q.co} set={set('co')} />
      <h2>I want</h2><Chips label="I want" list={WANT} on={q.want} set={set('want')} />
      <h2>I like <small>pick up to three</small></h2><Chips label="I like" many list={LIKE.map((t, i) => [i, t])} on={q.like} set={like} />
    </section>
    <section className="field" aria-live="polite">
      <div className="head"><h2>{fits.length ? `${fits.length} ${fits.length === 1 ? 'skill' : 'skills'} within ${time}` : `Nothing within ${time} yet`}</h2>{fits.length > 3 && <label>Show <select value={q.sort} onChange={(e) => set('sort')(e.target.value)}><option value="">best for me</option><option value="fast">quickest</option><option value="pay">highest paid</option></select> first</label>}</div>
      <ul className="bibs">{fits.slice(0, more).map((s) => <Row key={s.k} s={s} />)}</ul>
      {fits.length > more && <button className="btn wide" onClick={() => setMore(999)}>Show all {fits.length}</button>}
      {near.length > 0 && <><h2>One step away</h2><ul className="bibs near">{near.slice(0, 4).map(([s, l]) => <Row key={s.k} s={s} note={why(s, l, q)} />)}</ul></>}
      {also.length > 0 && <><h2>Learn one of these alongside</h2><p>Nobody hires for these alone, but they lift the pay in every job above.</p><p className="tags">{also.slice(0, 7).map((s) => <a key={s.k} href={`${base}/${s.k}/`}>{s.n}</a>)}</p></>}
    </section>
    <section className="paper">
      <h2>Not sure where to start?</h2>{ROADS.map((r) => <details key={r.t}><summary>{r.t}</summary><ol className="steps">{r.s.map((x) => <li key={x}>{x}</li>)}</ol><p className="tags">{r.go.map((k) => { const s = all.find((x) => x.k === k); return <a key={k} href={`${base}/${k}/`}>{s.n}</a>; })}</p></details>)}
      <h2>Got a job offer on WhatsApp?</h2><p>Paste it and see the signs of fraud before you reply.</p><p><a className="btn" href={`${base}/apply/`}>Check a message</a></p>
      <p className="end">156 skills. Pay, fees and stipends were checked in August 2026, so confirm them before you pay anyone. Your choices stay on this phone. <a href={`${base}/all/`}>See all skills</a></p>
    </section>
  </main>;
}
