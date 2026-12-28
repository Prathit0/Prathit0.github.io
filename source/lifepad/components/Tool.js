'use client';
import { useEffect, useRef, useState } from 'react';
import { PASSAGES } from '../data/actions';

// Paces your breathing, hands you a passage to read aloud, or just counts down.
export default function Tool({ a, close, did }) {
  const box = useRef(), [t0] = useState(() => Date.now()), [, tick] = useState(0), [text] = useState(() => PASSAGES[Math.floor(Math.random() * PASSAGES.length)]);
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); const t = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(t); }, []);
  const sec = Math.floor((Date.now() - t0) / 1000), left = Math.max(0, a.mins * 60 - sec), b = sec % 14, phase = b < 4 ? 'In' : b < 8 ? 'Hold' : 'Out';
  return <dialog className="tool" ref={box} onClose={close} aria-label={a.name}><h2 style={{ fontSize: 30 }}>{a.name}</h2>
    {a.tool === 'breath' ? <div className="air" style={{ '--z': sec < 1 || phase === 'Out' ? 0.55 : 1, '--t': phase === 'Out' ? '6s' : '4s' }}>{phase}</div> : a.tool === 'read' ? <blockquote>{text}</blockquote> : <time role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</time>}
    <p role="status">{left === 0 ? 'Time. Well done.' : a.tool ? `${Math.ceil(left / 60)} min left` : a.how}</p>
    <div className="line" style={{ justifyContent: 'center' }}><button className="go" onClick={did}>Done</button><button className="plain" onClick={close}>Close</button></div></dialog>;
}
