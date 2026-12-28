'use client';
import { useEffect, useState } from 'react';
import places from '../data/index.json';
import { MONTHS, cost, lines, needs, nightsFor, rs, span } from '../lib/plan';
import { load, save, you } from '../lib/store';

const base = process.env.NEXT_PUBLIC_BASE;
export default function Cost({ id }) {
  const p = places.find((x) => x.id === id), [s, setS] = useState({ nights: p.n, people: 2, month: 0, been: [] }), [tier, setTier] = useState(0);
  useEffect(() => { const q = load(); setS({ nights: q.days >= needs(p) ? nightsFor(p, q.days) : p.n, people: q.people, month: q.month, been: q.been }); }, []);
  const set = (k) => (e) => { const v = +e.target.value; setS({ ...s, [k]: v }); if (k === 'people') save({ people: v }); };
  const all = lines(p, s.nights, s.people, tier), sum = cost(p, s.nights, s.people, tier, s.month), off = !tier && s.month && p.off?.[0].includes(s.month), here = s.been.includes(id);
  const been = () => { const list = here ? s.been.filter((x) => x !== id) : [...s.been, id]; setS({ ...s, been: list }); save({ been: list }); };
  return <>
    <section aria-live="polite"><h2>What it costs</h2>
      <p className="total">{span(sum)}</p>
      <p className="setup"><select aria-label="Nights" value={s.nights} onChange={set('nights')}>{Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'nights' : 'night'}</option>)}</select><select aria-label="People" value={s.people} onChange={set('people')}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{you(n)}</option>)}</select><select aria-label="Style" value={tier} onChange={(e) => setTier(+e.target.value)}><option value="0">comfortable</option><option value="1">premium</option></select></p>
      <details className="lines"><summary>Line by line</summary><table><tbody>{all.map(([n, v]) => <tr key={n}><th scope="row">{n}</th><td>{v[1] ? span(v) : 'Included'}</td></tr>)}</tbody></table>{s.people !== 2 && <p>Worked out from the price for two: one room for every two people, and a bigger car from four.</p>}</details>
      {off ? <p>{MONTHS[s.month - 1]} is the low season, so rooms and flights cost less.</p> : null}
      {p.lean && <p>Cheaper still: {p.lean[0] === p.lean[1] ? `under ${rs(p.lean[1])}` : span(p.lean)} for two, {p.lean[2]}.</p>}
    </section>
    <section><h2>When to go</h2>
      <ol className="year">{MONTHS.map((m, i) => <li key={m} className={p.mon[i]} aria-current={s.month === i + 1 || undefined}><abbr title={`${m}: ${{ b: 'best', o: 'fine', x: 'avoid' }[p.mon[i]]}`}>{m.slice(0, 3)}</abbr></li>)}</ol>
      <p className="key"><i className="b" />Best <i className="o" />Fine <i className="x" />Avoid</p>
      {p.note && <p>{p.note}</p>}
    </section>
    <div className="dock"><a className="go" href={`${base}/trip/#${id}`}>Plan this trip</a><button aria-pressed={here} onClick={been}>{here ? 'Been there' : 'I’ve been'}</button></div>
  </>;
}
