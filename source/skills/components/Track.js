'use client';
import { useMemo, useState } from 'react';
import all from '../data/index.json';
import { LANES, STOPS, pos, stopFor } from '../lib/match';
// The running track. Every skill is a runner standing at its own finish, and the tape is the time you can give.
const ROW = 8, PAD = 5;
function lay() {
  let y = 0; const lanes = [];
  for (const k of Object.keys(LANES)) {
    const ends = [], dots = all.map((s, i) => [s, i]).filter(([s]) => s.c === k).sort((a, b) => a[0].w - b[0].w).map(([s, i]) => { let x = pos(s.w) * 100, r = ends.findIndex((e) => x - e >= 2.4); if (r < 0) { if (ends.length < 7) r = ends.length; else { r = ends.indexOf(Math.min(...ends)); x = ends[r] + 2.4; } } ends[r] = x; return { i, x, r }; });
    // On a phone some runners would stand on the lane's name, so the name goes below them.
    const near = dots.filter((d) => d.x < LANES[k].length * 2.3 + 1), top = near.length ? PAD + (Math.max(...near.map((d) => d.r)) + 1) * ROW : 0, h = Math.max(Math.max(2, ends.length) * ROW + PAD * 2, top ? top + 20 : 0);
    lanes.push({ k, y, h, dots, name: top ? (top + h) / 2 : h / 2 }); y += h;
  }
  return { lanes, h: y };
}
export default function Track({ w, set, ok, runner }) {
  const { lanes, h } = useMemo(lay, []), [drag, setDrag] = useState(null), at = STOPS.findIndex((s) => s[0] === w), p = drag ?? pos(w);
  const go = (i) => set(STOPS[Math.max(0, Math.min(STOPS.length - 1, i))][0]);
  return <div className="track" style={{ '--h': `${h}px`, '--p': p }}>
    <div className="lanes" aria-hidden="true">{lanes.map((l) => <div key={l.k} className="lane" style={{ height: l.h }}><b style={{ top: l.name }}>{LANES[l.k]}</b>{l.dots.map((d) => <i key={d.i} className={ok.has(all[d.i].k) ? 'on' : ''} style={{ left: `${d.x}%`, top: PAD + d.r * ROW }} />)}</div>)}<div className="shade" /></div>
    <div className="tape" aria-hidden="true"><span>{STOPS[stopFor(p)][1]}</span></div>
    <input type="range" min="0" max="1000" value={Math.round(p * 1000)} aria-label="Time you can give" aria-valuetext={STOPS[at]?.[1]} onChange={(e) => { const v = +e.target.value / 1000; setDrag(v); const s = STOPS[stopFor(v)][0]; if (s !== w) set(s); }} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)} onBlur={() => setDrag(null)}
      onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.key]; if (d) { e.preventDefault(); setDrag(null); go(at + d); } if (e.key === 'Home') { e.preventDefault(); go(0); } if (e.key === 'End') { e.preventDefault(); go(99); } }} />
    <ol className="marks" aria-hidden="true">{[[4, '1 month'], [13, '3 months'], [52, '1 year'], [156, '3 years']].map(([n, t]) => <li key={n} style={{ left: `${pos(n) * 100}%` }}>{t}</li>)}</ol>
  </div>;
}
