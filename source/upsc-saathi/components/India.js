'use client';
import { useMemo, useState } from 'react';
import { ALLINDIA, INDEXES, NEAR, STATES, YEARS } from '../data/india';
import { listOptions, makeRng, numericOptions } from '../lib/rng';
import { Bubble } from './Test';

const last = (x) => x.past[x.past.length - 1], plain = (x) => x.full.replace(/ \d{4}$/, '');
const BY_PLACE = [...INDEXES].sort((a, b) => last(a)[1] / a.of - last(b)[1] / b.of);
function Trend({ x }) { // rank 1 is at the top
  const p = x.past, W = 300, H = 90, ys = p.map((v) => v[1]), lo = Math.min(...ys), hi = Math.max(...ys), X = (y) => 14 + ((y - p[0][0]) / (last(x)[0] - p[0][0] || 1)) * (W - 28), Y = (r) => 26 + ((r - lo) / (hi - lo || 1)) * (H - 46), z = [p[0], last(x)];
  return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Rank by edition: ${p.map(([y, r]) => `${y}, ${r}`).join('; ')}`} style={{ width: 'min(100%,420px)', display: 'block' }}><polyline points={p.map(([y, r]) => `${X(y)},${Y(r)}`).join(' ')} fill="none" stroke="var(--p)" strokeWidth="3" />{p.map(([y, r]) => <circle key={y} cx={X(y)} cy={Y(r)} r="4" fill="var(--fill)" />)}{z.map(([y, r], i) => <g key={i} fill="var(--ink)" fontSize="13" fontWeight="700" textAnchor={i ? 'end' : 'start'}><text x={i ? W - 4 : 4} y={Y(r) - 10}>{r}</text><text x={i ? W - 4 : 4} y={H - 3} fontWeight="500">{y}</text></g>)}</svg>;
}
export default function India() {
  const [quiz, setQuiz] = useState(0), [st, setSt] = useState(null), top = Math.max(...STATES.map((x) => x[7])), low = Math.min(...STATES.map((x) => x[7]));
  if (quiz) return <Quiz key={quiz} seed={quiz} back={() => setQuiz(0)} again={() => setQuiz(quiz + 1)} />;
  return <>
    <section><h1 className="big">Where India stands, and who says so</h1><p style={{ margin: '10px 0 16px', maxWidth: '62ch' }}>{INDEXES.length} world rankings with the body that publishes each one, for Prelims facts and Mains examples. Tap one for its history and source. Checked on 26 December 2026.</p><button className="go" onClick={() => setQuiz(Math.floor(Math.random() * 1e6) + 1)}>Quiz me on these</button></section>
    <section><ul>{BY_PLACE.map((x) => <li key={x.id}><details className="ix"><summary className="row"><div>{x.name}<small>{plain(x)}, {x.by}</small></div><b>{last(x)[1]} of {x.of}</b></summary><div className="in"><p>{x.what}</p><Trend x={x} />{x.score && <p>Score: {x.score}.</p>}{x.note && <p>{x.note}</p>}<p className="soft">{x.full}, out {x.out}. <a href={x.src} target="_blank" rel="noopener noreferrer">{x.srcName || 'Source'}</a></p></div></details></li>)}</ul><p className="soft" style={{ marginTop: 10 }}>Each ranking covers a different number of countries, so compare the pair of numbers, not the rank alone.</p></section>
    <section><h2>The states, scored by NITI Aayog</h2><p style={{ margin: '8px 0 14px', maxWidth: '62ch' }}>SDG India Index 2023-24, out of 100. All India scored {ALLINDIA[3]}. Tap a state for its four editions.</p>
      <div className="tiles">{STATES.map((x) => { const v = (x[7] - low) / (top - low); return <button key={x[0]} aria-pressed={st === x} aria-label={`${x[1]}, ${x[7]}`} style={{ gridColumn: x[2] + 1, gridRow: x[3] + 1, '--v': `${Math.round(8 + v * 80)}%`, color: v > 0.45 ? '#fff' : 'var(--ink)' }} onClick={() => setSt(st === x ? null : x)}>{x[0]}<b>{x[7]}</b></button>; })}</div>
      <p aria-live="polite" className="sum" style={{ marginTop: 12, minHeight: 28 }}>{st ? `${st[1]}: ${YEARS.map((y, i) => (st[4 + i] === null ? '' : `${st[4 + i]} in ${y}`)).filter(Boolean).join(', ')}` : ''}</p></section>
    <section><h2 style={{ marginBottom: 10 }}>Next to the neighbours</h2><div className="two">{NEAR.map((n) => <div key={n.name}><h3 style={{ margin: '10px 0 6px' }}>{n.name}</h3><ul>{n.r.map(([c, r]) => <li className="row" key={c} style={{ minHeight: 44, fontWeight: c === 'India' ? 800 : 500 }}><div>{c}</div><b>{r}</b></li>)}</ul></div>)}</div></section>
  </>;
}
// Ten questions made from the table above, so they stay right whenever the table is updated.
function questions(seed) {
  const r = makeRng(`india:${seed}`), out = [], bodies = [...new Set(INDEXES.map((x) => x.by)), 'NITI Aayog'];
  const mk = ({ options, correct }, q, why) => ({ q, o: options, c: correct, why });
  const who = (x) => mk(listOptions(r, x.by, r.shuffle(bodies.filter((b) => b !== x.by && !b.includes(x.by) && !x.by.includes(b)))), `Who publishes the ${plain(x)}?`, `${x.by}. ${x.what}`);
  const where = (x) => mk(numericOptions(r, last(x)[1]), `What is India's rank in the ${x.full}?`, `${last(x)[1]} out of ${x.of} ${x.unit}. ${x.past.length > 1 ? `In the ${x.past[x.past.length - 2][0]} edition it was ${x.past[x.past.length - 2][1]}.` : ''}`);
  const what = (x) => mk(listOptions(r, plain(x), r.shuffle(INDEXES.filter((y) => y !== x).map(plain))), `Which index looks at this? “${x.what}”`, `The ${plain(x)}, from ${x.by}.`);
  const p = r.shuffle([...INDEXES]); p.slice(0, 4).forEach((x) => out.push(who(x))); p.slice(4, 7).forEach((x) => out.push(where(x))); p.slice(7, 9).forEach((x) => out.push(what(x)));
  for (let i = 0; i < 50 && out.length < 10; i++) { const s = r.sample(STATES, 4).sort((a, b) => b[7] - a[7]); if (s[0][7] - s[1][7] >= 3) out.push(mk(listOptions(r, s[0][1], s.slice(1).map((x) => x[1])), 'Which of these scored highest in the SDG India Index 2023-24?', `${s.map((x) => `${x[1]} ${x[7]}`).join(', ')}. NITI Aayog publishes this index.`)); }
  return r.shuffle(out);
}
function Quiz({ seed, back, again }) {
  const qs = useMemo(() => questions(seed), [seed]), [i, setI] = useState(0), [pick, setPick] = useState(-1), [ok, setOk] = useState(0), q = qs[i];
  if (!q) return <section><h1 className="big">{ok} of {qs.length} right</h1><div className="set" style={{ marginTop: 16 }}><button className="go" onClick={again}>Ten more</button><button className="alt" onClick={back}>Back to the rankings</button></div></section>;
  return <section className="run"><div className="head"><b>{i + 1} of {qs.length}</b><button className="alt" onClick={back}>Stop</button></div><p className="q">{q.q}</p>
    <ul>{q.o.map((o, k) => <li key={k} className="row pickrow" data-r={pick < 0 ? undefined : k === q.c ? 'yes' : k === pick ? 'no' : undefined} onClick={() => { if (pick < 0) { setPick(k); if (k === q.c) setOk(ok + 1); } }}><div>{o}</div><Bubble on={pick === k || (pick >= 0 && k === q.c)} mark={'ABCD'[k]} label={`${'ABCD'[k]}: ${o}`} onClick={() => {}} /></li>)}</ul>
    {pick >= 0 && <div role="status" style={{ marginTop: 14 }}><p className="sum">{pick === q.c ? 'Right.' : `It is ${q.o[q.c]}.`}</p><p style={{ margin: '6px 0 14px', maxWidth: '62ch' }}>{q.why}</p><button className="go" autoFocus onClick={() => { setPick(-1); setI(i + 1); }}>{i < qs.length - 1 ? 'Next' : 'Finish'}</button></div>}</section>;
}
