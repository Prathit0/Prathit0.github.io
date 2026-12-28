'use client';
import { useEffect, useRef, useState } from 'react';
import { INKS, days, ics, mark, read, say, today, unlock } from '../lib/letter';
import { picture, save } from '../lib/picture';
import { Front, Stamp } from './Paper';
import Rub from './Rub';

const base = process.env.NEXT_PUBLIC_BASE, seen = () => { try { return JSON.parse(localStorage.dearly_seen || '{}'); } catch { return {}; } };
// Pull a finger along the dotted line to slit the letter open.
function Slit({ onOpen, onCut }) {
  const [p, setP] = useState(0), go = (v) => { setP(v); onCut(v); if (v >= 0.86) onOpen(); };
  return <div className="slit" style={{ '--p': p }}><span>Slit here <i lang="hi">यहाँ से खोलें</i></span><svg className="cutter" viewBox="0 0 46 40" aria-hidden="true"><circle cx="9" cy="11" r="5.500" /><circle cx="9" cy="29" r="5.500" /><path d="M13.500 14.500L40 29M13.500 25.500L40 11" /></svg><input type="range" min="0" max="100" value={Math.round(p * 100)} aria-label="Slit the letter open" onChange={(e) => go(+e.target.value / 100)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(1); } }} onPointerUp={() => { if (p < 0.86) go(0); }} /></div>;
}
function Sheet({ l, p, when, children }) {
  return <section className={`sheet reading ${l.k}`} style={{ '--ink': INKS[l.i][0] }}><div className="creases" aria-hidden="true" />{p.t && <p className="moment">Open when {p.t}</p>}{l.to && <p className="dear">Dear {l.to},</p>}<div className="words">{p.b}</div>{p.s && <Rub text={p.s} />}{l.from && <p className="signed">{l.from}</p>}{when && <p className="opened">Opened on {when}</p>}{children}</section>;
}
export default function Read() {
  const [l, setL] = useState(undefined), [id, setId] = useState(''), [L, setPages] = useState(null), [cut, setCut] = useState(0), [slit, setSlit] = useState(false), [at, setAt] = useState(null), [w, setW] = useState(''), [bad, setBad] = useState(''), [log, setLog] = useState({}), [busy, setBusy] = useState(false), sheet = useRef(null);
  useEffect(() => { const go = async () => { const h = location.hash.slice(1), x = h ? await read(h) : null; setPages(null); setSlit(false); setCut(0); setAt(null); setW(''); setBad(''); if (x) { const k = await mark(h); setId(k); setLog(seen()[k] || {}); if (x.L) setPages(x.L); } setL(x); }; go(); addEventListener('hashchange', go); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {}); return () => removeEventListener('hashchange', go); }, []);
  const door = <header className="door"><a href={`${base}/`} className="name">Dearly</a></header>;
  if (l === undefined) return <main>{door}<div className="floor" /></main>;
  if (!l) return <main>{door}<div className="floor"><section className="slip"><h2>The letter is torn</h2><p>Part of the link is missing. Ask for it again, and open it by tapping rather than copying.</p><p><a className="btn red" href={`${base}/`}>Write a letter</a></p></section></div></main>;
  const wait = l.d ? days(today(), l.d) : 0, many = (L || l.T || []).length > 1, note = (i) => { const next = { ...log, [i]: log[i] || new Date().toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }) }; setLog(next); try { localStorage.dearly_seen = JSON.stringify({ ...seen(), [id]: next }); } catch {} };
  const show = (i) => { setAt(i); note(i); setTimeout(() => sheet.current?.focus(), 50); }, go = () => { setSlit(true); if (L && L.length === 1) show(0); };
  const tryWord = async (e) => { e.preventDefault(); setBusy(true); const x = await unlock(l, w); setBusy(false); if (x) { setPages(x); setBad(''); setSlit(true); if (x.length === 1) show(0); } else setBad('That isn’t the word. Try again.'); };
  const remind = () => save(new Blob([ics(l, location.href)], { type: 'text/calendar' }), 'letter.ics'), reply = `${base}/#${new URLSearchParams({ to: l.from, from: l.to })}`;
  const p = at !== null && L ? L[at] : null;
  return <main>{door}<div className="floor">
    {!p && <div className={`land${slit ? ' done' : ''}`}>
      <Front l={l} cut={cut}>{wait <= 0 && L && !slit && <Slit onCut={setCut} onOpen={go} />}</Front>
      {wait > 0 ? <section className="slip"><h1>Not before {say(l.d)}</h1><p>{wait === 1 ? 'One more day.' : `${wait} days to go.`} {l.from ? `${l.from} asked you to wait.` : ''}</p><p><button className="btn red" onClick={remind}>Remind me that day</button></p></section>
        : !L ? <form className="slip" onSubmit={tryWord}><h1>What’s the word?</h1>{l.h && <p>{l.h}</p>}<label className="sr" htmlFor="w">The secret word</label><input id="w" value={w} autoComplete="off" autoCapitalize="none" onChange={(e) => { setW(e.target.value); setBad(''); }} /><p><button className="btn red" disabled={!w.trim() || busy}>{busy ? 'Trying…' : 'Open it'}</button></p>{bad && <p role="alert" className="hint">{bad}</p>}</form>
        : slit && many ? <section className="bundle"><h1 className="slip small">{l.from ? `${L.length} letters from ${l.from}` : `${L.length} letters`}. Open each one when its moment comes.</h1><ul>{L.map((x, i) => <li key={i}><button className={`env ${l.k}${log[i] ? ' used' : ''}`} onClick={() => show(i)}><Stamp st={l.st} /><span>Open when {x.t}</span>{log[i] && <small>Opened on {log[i]}</small>}</button></li>)}</ul></section>
        : <p className="sr"><button onClick={go}>Open the letter</button></p>}
    </div>}
    {p && <div tabIndex={-1} ref={sheet} className="open"><Sheet l={l} p={p} when={log[at]} /><div className="acts">{many && <button className="btn thin" onClick={() => setAt(null)}>Back to the letters</button>}<a className="btn red" href={reply}>Write back</a><button className="btn thin" onClick={async () => save(await picture(l, p), `letter${l.from ? `-from-${l.from.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : ''}.png`)}>Keep it as a picture</button><button className="btn thin" onClick={() => print()}>Print</button></div></div>}
  </div></main>;
}
