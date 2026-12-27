import { useEffect, useRef, useState } from 'react'

// One question at a time. With `teach`, the reason shows before the next one; without it, the next one comes at once.
export default function Ask({ q, n, of, teach, note, onDone, onStop, stopLabel }) {
  const [pick, setPick] = useState(null)
  const head = useRef(null)
  useEffect(() => { setPick(null); head.current?.focus({ preventScroll: true }) }, [q])
  const choose = (i) => { if (pick !== null) return; if (teach) setPick(i); else onDone(i === q.c, i) }
  const next = () => onDone(pick === q.c, pick)
  useEffect(() => {
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      const i = Number(e.key) - 1
      if (pick === null && i >= 0 && i < q.o.length) { e.preventDefault(); choose(i) }
    }
    addEventListener('keydown', key); return () => removeEventListener('keydown', key)
  })
  return (
    <div className="ask">
      <div className="ask-top"><span>{n} of {of}</span><i><b style={{ width: `${((n - (pick === null ? 1 : 0)) / of) * 100}%` }} /></i>{onStop && <button onClick={onStop}>{stopLabel || 'Stop'}</button>}</div>
      {note && <p className="ask-note">{note}</p>}
      <h2 ref={head} tabIndex={-1} className="ask-q">{q.q}</h2>
      <div className="opts">
        {q.o.map((o, i) => <button key={i} disabled={pick !== null} onClick={() => choose(i)} className={`opt${pick === null ? '' : i === q.c ? ' correct' : i === pick ? ' wrong' : ' faded'}`}>{o}</button>)}
      </div>
      {pick === null
        ? <button className="ask-no" onClick={() => choose(-1)}>I'm not sure</button>
        : <div className="ask-why" role="status"><strong>{pick === q.c ? 'Right.' : pick < 0 ? `It is ${q.o[q.c]}.` : `Not this time. It is ${q.o[q.c]}.`}</strong><p>{q.why}</p><button className="hero-cta gold" autoFocus onClick={next}>{n < of ? 'Next' : 'Finish'}</button></div>}
    </div>
  )
}
