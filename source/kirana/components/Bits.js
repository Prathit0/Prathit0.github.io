'use client';
import { useEffect, useMemo, useRef } from 'react';
import { qr, qrPath } from '../lib/qr';

export const rs = (n) => `${n < 0 ? '−' : ''}₹${Math.abs(+n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export function Code({ text, label }) { const m = useMemo(() => qr(text), [text]); return m ? <svg className="qr" viewBox={`0 0 ${m.length + 8} ${m.length + 8}`} role="img" aria-label={label} shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${m.length + 8}v${m.length + 8}H0z`} /><path fill="#000" d={qrPath(m)} /></svg> : null; }

// The painted board over the shop. The letters shrink to fit a long name.
export function Board({ name, as: H = 'p', children }) {
  const n = [...String(name)].filter((c) => !/[\u093c-\u094f\u0900-\u0903\u200c\u200d]/.test(c)).length;
  return <div className="board"><H className="name" style={{ '--n': Math.max(7, n) }}>{name}</H>{children}</div>;
}
export function Sheet({ title, close, children, wide }) {
  const box = useRef(null);
  useEffect(() => { const el = box.current; if (!el.open) el.showModal(); return () => el.close(); }, []);
  return <dialog ref={box} className={`sheet${wide ? ' wide' : ''}`} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === box.current) close(); }}><div><header><h2>{title}</h2><button className="x" onClick={close} aria-label="Close">×</button></header>{children}</div></dialog>;
}
export const Pick = ({ list, on, set, label }) => <div className="pick" role="group" aria-label={label}>{list.map(([k, n]) => <button key={k} aria-pressed={on === k} onClick={() => set(k)}>{n}</button>)}</div>;
export function send(url) { const w = window.open(url, '_blank', 'noopener'); return w; }
