'use client';
import { useMemo, useState } from 'react';
import { FIVE, VERDICT, read } from '../lib/check';
import { Out } from './Bits';
export default function Check() {
  const [t, setT] = useState(''), r = useMemo(() => read(t), [t]);
  return <><textarea className="msg" rows="6" value={t} onChange={(e) => setT(e.target.value)} placeholder="Paste the whole message here" aria-label="Job message" />
    {r && <div className={`verdict ${r.level}`} role="status"><h2>{VERDICT[r.level][0]}</h2>{VERDICT[r.level][1] && <p>{VERDICT[r.level][1]}</p>}{r.hits.length > 0 && <ul>{r.hits.map((h) => <li key={h.title}><b>{h.title}</b><span>{h.why}</span></li>)}</ul>}{r.level !== 'stop' && <ol className="steps">{FIVE.map((x) => <li key={x}>{x}</li>)}</ol>}{r.level === 'stop' && <p>Already paid or shared something? Call <a href="tel:1930">1930</a> now and report it on <Out href="https://cybercrime.gov.in">cybercrime.gov.in</Out>. The first hours matter most. Tell your bank too.</p>}</div>}
    <p className="end">The message is read on your phone and sent nowhere.</p></>;
}
