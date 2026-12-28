'use client';
import { useEffect, useState } from 'react';
import { AI, TONGUES, boards, long, videos } from '../lib/match';
import { tongue } from '../lib/store';
export const base = process.env.NEXT_PUBLIC_BASE;
// A race bib: the number is the time it takes.
export function Bib({ s, note, big }) {
  const [n, u] = long(s.w), T = big ? 'h1' : 'strong';
  return <><span className="pins" aria-hidden="true"><i /><i /><i /><i /></span><span className="num"><b>{n}</b><small>{u}</small></span><span className="txt"><T>{s.n}</T><span>{s.pay}</span>{note ? <em>{note}</em> : <span className={`ai ${s.ai}`}>{AI[s.ai][0]}</span>}</span></>;
}
export const Chips = ({ list, on, set, label, many }) => <div className="chips" role="group" aria-label={label}>{list.map(([k, t]) => { const yes = many ? on.includes(k) : on === k; return <button key={k} aria-pressed={yes} onClick={() => set(k)}>{t}</button>; })}</div>;
export const Out = ({ href, children, cls }) => <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
export function Videos({ s, kw }) {
  const [t, setT] = useState('Hindi'); useEffect(() => setT(tongue()), []);
  return <p className="join"><Out cls="btn" href={videos(s, kw, t)}>Watch free lessons</Out> <label>in <select value={t} onChange={(e) => { setT(e.target.value); tongue(e.target.value); }}>{TONGUES.map((x) => <option key={x}>{x}</option>)}</select></label></p>;
}
export function Jobs({ s, kw }) { const L = boards(s, kw); return L.length ? <><p>Search for <b>{kw}</b> on</p><p className="links">{L.map(([n, u]) => <Out key={n} href={u}>{n}</Out>)}</p></> : null; }
