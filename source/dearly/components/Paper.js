import { useId, useMemo } from 'react';
import { EDGE, PICS, lines } from '../lib/stamp';
import { INKS } from '../lib/letter';
export function Stamp({ st }) {
  const b = st?.b, d = useMemo(() => b ? lines(b) : '', [b]), id = useId(), [ground, ...art] = PICS[st?.p] || PICS.kite;
  return <svg className="stamp" viewBox="0 0 116 134" aria-hidden="true"><path d={EDGE} fill="#fffdf8" /><svg x="9" y="9" width="98" height="116" viewBox="0 0 100 118">{b ? <><path fill="#e9f3f6" d="M0 0h100v118H0z" /><path fill="#17457e" d={d} /></> : <><clipPath id={id}><path d="M0 0h100v118H0z" /></clipPath><g clipPath={`url(#${id})`}><path fill={ground} d="M0 0h100v118H0z" />{art.map(([f, p], i) => <path key={i} fill={f} d={p} />)}</g></>}</svg></svg>;
}
export function Postmark({ m }) {
  const id = useId(), [y, mo, d] = (m || '2027-01-01').split('-'), t = `${+d} ${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+mo - 1]}`;
  return <svg className="mark" viewBox="0 0 220 110" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.600"><circle cx="54" cy="55" r="48" /><circle cx="54" cy="55" r="33" strokeWidth="1.500" /><path strokeWidth="3.200" d="M108 26q14-9 28 0t28 0 28 0 28 0M108 45q14-9 28 0t28 0 28 0 28 0M108 64q14-9 28 0t28 0 28 0 28 0M108 83q14-9 28 0t28 0 28 0 28 0" /></g><path id={id} fill="none" d="M15 55a39 39 0 0 1 78 0" /><g fill="currentColor" fontFamily="'Tiro Devanagari Hindi',serif"><text fontSize="13" letterSpacing="2.500"><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">SENT DEARLY</textPath></text><text x="54" y="55" textAnchor="middle" fontSize="16">{t}</text><text x="54" y="71" textAnchor="middle" fontSize="14">{y}</text></g></svg>;
}
// The side with the address, as it lands on the floor.
export function Front({ l, children, cut = 0 }) {
  return <div className={`front ${l.k}`} style={{ '--ink': INKS[l.i][0], '--cut': cut }}><p className="form" aria-hidden="true">{l.k === 'card' ? 'Post card' : l.k === 'air' ? 'By air mail' : 'अंतर्देशीय पत्र'}</p><Stamp st={l.st} />{l.m && <Postmark m={l.m} />}
    <div className="to"><small>To <span lang="hi">सेवा में</span></small><p>{l.to || '\u00a0'}</p></div>{l.from && <div className="by"><small>From <span lang="hi">प्रेषक</span></small><p>{l.from}</p></div>}{children}</div>;
}
