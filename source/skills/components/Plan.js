'use client';
import { useEffect, useState } from 'react';
import all from '../data/index.json';
import { long, videos } from '../lib/match';
import { NAMES, PACE, add, gap, legs, say, today, weeks } from '../lib/plan';
import { plans, savePlan, tongue } from '../lib/store';
import { Jobs, Out, base } from './Bits';

const Tick = ({ id, p, flip, children }) => <li className={p.done[id] ? 'done' : ''}><label><input type="checkbox" checked={!!p.done[id]} onChange={() => flip(id)} /><span>{children}</span></label></li>;
export default function Plan() {
  const [k, setK] = useState(''), [p, setP] = useState(null), [d, setD] = useState(null), [now, setNow] = useState('');
  const open = (x) => { const old = plans()[x], next = old || { from: today(), pace: 'set', wk: {}, done: {} }; if (!old) savePlan(x, next); setK(x); setP(next); setD(null); fetch(`${base}/s/${x}.json`).then((r) => r.json()).then(setD).catch(() => setD({})); };
  useEffect(() => { const go = () => { setNow(today()); const x = location.hash.slice(1); if (all.some((s) => s.k === x)) open(x); else { const l = Object.keys(plans()).at(-1); if (l) open(l); } }; go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  const s = all.find((x) => x.k === k), head = <header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a><nav>{s && <a href={`${base}/${k}/`}>About this skill</a>}</nav></header>;
  if (!now) return <main className="one">{head}</main>;
  if (!s) return <main className="one">{head}<article className="paper"><h1>No plan yet</h1><p>Choose a skill, then press “Start this”.</p><p><a className="btn" href={`${base}/`}>Find a skill</a></p></article></main>;
  const put = (patch) => { const next = { ...p, ...patch }; setP(next); savePlan(k, next); }, flip = (id) => put({ done: { ...p.done, [id]: !p.done[id] } });
  const n = weeks(s, p.pace), end = add(p.from, n * 7), wk = Math.floor(gap(p.from, now) / 7), ran = Array.from({ length: n }, (_, i) => p.wk[i]).filter(Boolean).length, L = legs(n), here = L.find(([, a, b]) => wk < b) || L.at(-1), others = Object.keys(plans()).filter((x) => x !== k && all.some((y) => y.k === x)), [num, unit] = long(n);
  const body = d && d.how ? {
    learn: <><p>{d.how}</p><ul className="ticks">{d.res.map(([t, u]) => <Tick key={u} id={`r:${t}`} p={p} flip={flip}>Look through <Out href={u}>{t}</Out></Tick>)}<Tick id="v" p={p} flip={flip}>Finish one <Out href={videos(s, d.kw, tongue())}>free video course</Out></Tick><Tick id="try" p={p} flip={flip}>Spend one day with someone who does this work</Tick></ul></>,
    do: <><p>{d.in}</p><ul className="ticks"><Tick id="real" p={p} flip={flip}>Do one small real job for someone you know</Tick><Tick id="fix" p={p} flip={flip}>Ask a working person what is wrong with it, and do it again</Tick></ul></>,
    prove: <><p>{d.pf}</p><ul className="ticks"><Tick id="pf" p={p} flip={flip}>Put it on a <a href={`${base}/proof/#new.${k}`}>proof page</a> you can send</Tick></ul></>,
    work: <><p>{d.jb}</p><Jobs s={s} kw={d.kw} /><ul className="ticks"><Tick id="ap" p={p} flip={flip}>Apply to five places a week, with your proof page</Tick><Tick id="ck" p={p} flip={flip}>Check <a href={`${base}/apply/`}>every offer</a> for fraud</Tick></ul></>
  } : {};
  return <main className="one">{head}
    <section className="lap run"><h1>{s.n}</h1><div className="line" role="img" aria-label={`${ran} of ${n} weeks done`} style={{ '--at': n ? ran / n : 0 }}><i /><b /></div><p>{ran >= n ? 'You have crossed the line.' : now < p.from ? `Starts on ${say(p.from)}.` : `Week ${Math.min(n, wk + 1)} of ${n}. You finish on ${say(end, true)}.`}</p></section>
    <article className="paper">
      <div className="set"><label>Start<input type="date" value={p.from} onChange={(e) => e.target.value && put({ from: e.target.value })} /></label><label>Pace<select value={p.pace} onChange={(e) => put({ pace: e.target.value })}>{PACE.map(([v, t]) => <option key={v} value={v}>{t}: {long(weeks(s, v)).join(' ')}</option>)}</select></label></div>
      <section><h2>Weeks you showed up</h2><p>Tap a week when you have done it. A missed week is fine, just run the next one.</p><div className="weeks">{Array.from({ length: n }, (_, i) => <button key={i} aria-pressed={!!p.wk[i]} aria-current={i === wk || undefined} aria-label={`Week ${i + 1}`} onClick={() => put({ wk: { ...p.wk, [i]: !p.wk[i] } })}>{i + 1}</button>)}</div></section>
      {L.map(([x, a, b], i) => <details key={x} className="leg" open={x === here[0]}><summary><span>{NAMES[x]}</span><small>{b - a === 1 ? `Week ${a + 1}` : `Weeks ${a + 1} to ${b}`}, by {say(add(p.from, b * 7))}</small></summary>{x === 'learn' && L.length === 1 ? <>{body.learn}{body.prove}{body.work}</> : body[x] || <p>{d ? 'Open this once with internet and it stays on your phone.' : 'Loading…'}</p>}</details>)}
      {others.length > 0 && <section><h2>Your other plans</h2><p className="tags">{others.map((x) => <a key={x} href={`#${x}`}>{all.find((y) => y.k === x).n}</a>)}</p></section>}
      <p className="end">The plan stays on this phone. <button className="link" onClick={() => { savePlan(k, null); const l = Object.keys(plans()).at(-1); history.replaceState(null, '', location.pathname); if (l) open(l); else setK(''); }}>Remove this plan</button></p>
    </article>
  </main>;
}
