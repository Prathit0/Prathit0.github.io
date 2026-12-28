import { useCallback, useEffect, useRef, useState } from 'react'
import { makeRng } from '../lib/rng'
import { generate } from '../lib/generators'
import { LOGIC, WORDS, GEO, GK, SEQS, RIDDLES, LATERALS } from '../lib/brainbank'

/* ─────────────────────── profile store (no login) ─────────────────────── */

const rng = () => makeRng(`live:${Math.random()}:${Date.now()}`)
const shuffle = (arr) => rng().shuffle(arr)

// shuffle an MCQ's options, keeping the answer index correct
const mix = (item) => {
  const order = shuffle(item.o.map((_, i) => i))
  return { q: item.q, o: order.map((i) => item.o[i]), a: order.indexOf(item.a) }
}

function Pop({ val }) {
  if (!val) return null
  return <div className="a-pop" key={val.k}>+{val.v}</div>
}

function Ring({ t, total, size = 64 }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r
  const pct = Math.max(0, t / Math.max(1, total))
  const col = pct > 0.55 ? '#2EC9B0' : pct > 0.28 ? '#FFD060' : '#FF5F8F'
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: '0 0 auto' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="4" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`} style={{ transition: 'stroke-dasharray 1s linear, stroke .4s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: col, fontFamily: 'Public Sans Variable, sans-serif' }}>{t}</div>
    </div>
  )
}

/* ─────────────────────── module sessions ─────────────────────── */

function MathSprint({ onDone }) {
  const TOTAL = 60
  const r = useRef(rng()).current
  const [q, setQ] = useState(() => generate(r.pick(['addsub', 'mult', 'bodmas', 'percent', 'powerroot']), r, r.int(3, 6)))
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [count, setCount] = useState(0)
  const [sel, setSel] = useState(null)
  const [pop, setPop] = useState(null)
  const scoreRef = useRef(0)
  const doneRef = useRef(false)
  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    onDone(scoreRef.current)
  }, [onDone])
  const [t] = useState(TOTAL)
  const [left, setLeft] = useState(TOTAL)
  useEffect(() => {
    const id = setInterval(() => setLeft((x) => {
      if (x <= 1) { clearInterval(id); finish(); return 0 }
      return x - 1
    }), 1000)
    return () => clearInterval(id)
  }, [finish])

  const pick = (oi) => {
    if (sel !== null) return
    setSel(oi)
    const ok = oi === q.c
    if (ok) {
      const bonus = streak >= 5 ? 60 : streak >= 3 ? 40 : streak >= 1 ? 25 : 15
      scoreRef.current += bonus
      setScore(scoreRef.current)
      setStreak(streak + 1)
      setPop({ v: bonus, k: Math.random() })
    } else setStreak(0)
    setCount(count + 1)
    setTimeout(() => {
      setSel(null)
      setQ(generate(r.pick(['addsub', 'mult', 'bodmas', 'percent', 'powerroot']), r, r.int(3, 6)))
    }, ok ? 300 : 800)
  }

  return (
    <div className="acard glow" style={{ '--gc': 'rgba(255,95,143,.2)' }}>
      <Pop val={pop} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div><div className="a-eyebrow">score</div><div style={{ fontFamily: 'Rozha One', fontSize: '1.6rem', color: '#FFD060' }}>{score}</div></div>
        <Ring t={left} total={t} />
        <div style={{ textAlign: 'right' }}><div className="a-eyebrow">solved</div><div style={{ fontFamily: 'Rozha One', fontSize: '1.6rem', color: '#FF5F8F' }}>{count}</div></div>
      </div>
      {streak >= 2 && <div style={{ textAlign: 'center', color: '#FF9F2E', fontWeight: 800, fontSize: '1rem' }}>🔥 {streak}× streak — {streak >= 5 ? 60 : streak >= 3 ? 40 : 25} pts each</div>}
      <div className="a-big-q">{q.q.replace('What is ', '').replace('Solve: ', '').replace(' = ?', '')} = ?</div>
      <div className="a-grid2 keep2">
        {q.o.map((o, oi) => {
          let cls = 'a-opt'
          if (sel !== null) { if (oi === q.c) cls += ' ok'; else if (oi === sel) cls += ' bad'; else cls += ' dim' }
          return <button key={oi} className={cls} disabled={sel !== null} onClick={() => pick(oi)}>{o}</button>
        })}
      </div>
    </div>
  )
}

function McqSession({ bank, n = 8, ptsPer = 55, tag, color, onDone }) {
  const [items] = useState(() => shuffle(bank).slice(0, n).map(mix))
  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [score, setScore] = useState(0)
  const [pop, setPop] = useState(null)
  const item = items[i]

  const pick = (oi) => {
    if (sel !== null) return
    setSel(oi)
    if (oi === item.a) { setScore(score + ptsPer); setPop({ v: ptsPer, k: Math.random() }) }
  }
  const next = () => {
    if (i + 1 >= items.length) onDone(score)
    else { setI(i + 1); setSel(null) }
  }

  return (
    <div className="acard glow" style={{ '--gc': `${color}33` }}>
      <Pop val={pop} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="a-eyebrow" style={{ color }}>{tag} · {i + 1}/{items.length}</span>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>score {score}</span>
      </div>
      <div className="a-big-q txt">{item.q}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {item.o.map((o, oi) => {
          let cls = 'a-opt left'
          if (sel !== null) { if (oi === item.a) cls += ' ok'; else if (oi === sel) cls += ' bad'; else cls += ' dim' }
          return <button key={oi} className={cls} disabled={sel !== null} onClick={() => pick(oi)}>{o}</button>
        })}
      </div>
      {sel !== null && (
        <button className="abtn full" style={{ '--bc': color, marginTop: 14 }} onClick={next}>
          {i + 1 >= items.length ? 'Finish →' : 'Next →'}
        </button>
      )}
    </div>
  )
}

const MEMC = ['#FF5F8F', '#7B5EFF', '#2EC9B0', '#FFD060', '#FF9F2E', '#C77DFF', '#4ECD7A', '#38C6F4']

function MemorySeq({ onDone }) {
  const [len] = useState(6)
  const [seq] = useState(() => Array.from({ length: 6 }, () => MEMC[Math.floor(Math.random() * MEMC.length)]))
  const [phase, setPhase] = useState('cd') // cd | show | recall | done
  const [cd, setCd] = useState(3)
  const [showIdx, setShowIdx] = useState(-1)
  const [flash, setFlash] = useState(null)
  const [guess, setGuess] = useState([])

  useEffect(() => {
    if (phase !== 'cd') return undefined
    if (cd <= 0) { setPhase('show'); setShowIdx(0); return undefined }
    const id = setTimeout(() => setCd(cd - 1), 800)
    return () => clearTimeout(id)
  }, [phase, cd])

  useEffect(() => {
    if (phase !== 'show') return undefined
    if (showIdx >= seq.length) { setFlash(null); setPhase('recall'); return undefined }
    setFlash(seq[showIdx])
    const a = setTimeout(() => {
      setFlash(null)
      const b = setTimeout(() => setShowIdx(showIdx + 1), 200)
      return () => clearTimeout(b)
    }, 550)
    return () => clearTimeout(a)
  }, [phase, showIdx, seq])

  const tap = (c) => {
    if (phase !== 'recall') return
    const g = [...guess, c]
    setGuess(g)
    if (g.length >= seq.length) {
      const right = g.filter((v, i) => v === seq[i]).length
      const pts = right === seq.length ? seq.length * 30 : Math.round((right / seq.length) * seq.length * 18)
      setPhase('done')
      setTimeout(() => onDone(pts), 1400)
    }
  }

  return (
    <div className="acard glow" style={{ '--gc': 'rgba(46,201,176,.2)', textAlign: 'center' }}>
      {phase === 'cd' && (
        <div style={{ padding: '40px 0' }}>
          <div className="a-eyebrow">prepare your mind</div>
          <div style={{ fontFamily: 'Rozha One', fontSize: '5.5rem', color: '#7B5EFF', textShadow: '0 0 60px #7B5EFF66' }}>{cd > 0 ? cd : 'GO'}</div>
          <div className="a-sub">{len} colours are coming</div>
        </div>
      )}
      {phase === 'show' && (
        <div style={{ padding: '16px 0' }}>
          <div className="a-eyebrow" style={{ marginBottom: 16 }}>{Math.min(showIdx + 1, seq.length)} / {seq.length} shown</div>
          <div className="seq-orb" style={flash ? { background: `radial-gradient(circle at 36% 30%, ${flash}, ${flash}88)`, borderColor: flash, boxShadow: `0 0 70px ${flash}aa` } : {}} />
          <div className="a-dots" style={{ marginTop: 18 }}>
            {seq.map((c, i) => <i key={i} style={i < showIdx ? { background: c } : {}} />)}
          </div>
        </div>
      )}
      {phase === 'recall' && (
        <div style={{ padding: '8px 0' }}>
          <div className="a-eyebrow" style={{ marginBottom: 12 }}>reproduce the sequence · {guess.length}/{seq.length}</div>
          <div className="a-dots" style={{ marginBottom: 18 }}>
            {seq.map((_, i) => <i key={i} style={i < guess.length ? { background: guess[i] } : {}} />)}
          </div>
          <div className="color-pad">
            {MEMC.map((c) => <button key={c} style={{ background: c, boxShadow: `0 4px 16px ${c}55` }} onClick={() => tap(c)} aria-label={c} />)}
          </div>
        </div>
      )}
      {phase === 'done' && (
        <div style={{ padding: '26px 0' }}>
          <div style={{ fontSize: '3rem' }}>{guess.every((v, i) => v === seq[i]) ? '🎯' : '💥'}</div>
          <div style={{ fontFamily: 'Rozha One', fontSize: '1.4rem', color: guess.every((v, i) => v === seq[i]) ? '#4ECD7A' : '#FF5F8F' }}>
            {guess.every((v, i) => v === seq[i]) ? 'Perfect recall' : 'Partial match'}
          </div>
          <div className="a-dots" style={{ marginTop: 12 }}>
            {seq.map((c, i) => <i key={i} style={{ background: c, outline: guess[i] !== c ? '2px solid #FF5F8F' : 'none' }} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function DigitVault({ onDone }) {
  const LENS = [4, 5, 6, 7, 8]
  const [round, setRound] = useState(0)
  const [num, setNum] = useState('')
  const [phase, setPhase] = useState('show')
  const [val, setVal] = useState('')
  const [score, setScore] = useState(0)
  const [fb, setFb] = useState(null)

  useEffect(() => {
    const n = Array.from({ length: LENS[round] }, () => Math.floor(Math.random() * 10)).join('')
    setNum(n); setPhase('show'); setVal(''); setFb(null)
    const id = setTimeout(() => setPhase('type'), 1100 + LENS[round] * 260)
    return () => clearTimeout(id)
  }, [round]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const ok = val.trim() === num
    const pts = ok ? LENS[round] * 12 : 0
    setScore(score + pts)
    setFb(ok ? 'ok' : 'bad')
    setTimeout(() => {
      if (round + 1 >= LENS.length) onDone(score + pts)
      else setRound(round + 1)
    }, 1100)
  }

  return (
    <div className="acard glow" style={{ '--gc': 'rgba(56,198,244,.2)', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="a-eyebrow" style={{ color: '#38C6F4' }}>digit vault · round {round + 1}/{LENS.length}</span>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>score {score}</span>
      </div>
      {phase === 'show' ? (
        <div style={{ padding: '30px 0' }}>
          <div className="a-eyebrow" style={{ marginBottom: 10 }}>memorise</div>
          <div style={{ fontFamily: 'Public Sans Variable, sans-serif', fontSize: '2.6rem', fontWeight: 700, letterSpacing: '.4em', color: '#fff' }}>{num}</div>
        </div>
      ) : (
        <div style={{ padding: '14px 0' }}>
          <div className="a-eyebrow" style={{ marginBottom: 12 }}>type the number</div>
          <input
            className="a-input center" inputMode="numeric" autoFocus value={val}
            style={fb === 'ok' ? { borderColor: '#4ECD7A' } : fb === 'bad' ? { borderColor: '#FF5F8F' } : {}}
            onChange={(e) => setVal(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && !fb && submit()}
            disabled={!!fb}
          />
          {fb === 'bad' && <div className="a-feedback bad">it was {num}</div>}
          {fb === 'ok' && <div className="a-feedback good">locked in! +{LENS[round] * 12}</div>}
          {!fb && <button className="abtn" style={{ '--bc': '#38C6F4', marginTop: 14 }} onClick={submit} disabled={!val}>Check ↵</button>}
        </div>
      )}
    </div>
  )
}

function WordForge({ onDone }) {
  const [items] = useState(() => shuffle(WORDS).slice(0, 6).map((w) => {
    let s = w.w
    let guard = 0
    while (s === w.w && guard++ < 20) s = shuffle(w.w.split('')).join('')
    return { ...w, s }
  }))
  const [i, setI] = useState(0)
  const [val, setVal] = useState('')
  const [fb, setFb] = useState(null) // ok | bad | revealed
  const [score, setScore] = useState(0)
  const w = items[i]

  const check = () => {
    if (val.trim().toUpperCase() === w.w) { setFb('ok'); setScore(score + 50) }
    else { setFb('bad'); setTimeout(() => setFb((f) => (f === 'bad' ? null : f)), 600) }
  }
  const next = () => {
    if (i + 1 >= items.length) onDone(score)
    else { setI(i + 1); setVal(''); setFb(null) }
  }

  return (
    <div className="acard glow" style={{ '--gc': 'rgba(255,208,96,.18)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>word forge · {i + 1}/{items.length}</span>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>score {score}</span>
      </div>
      <div style={{ textAlign: 'center' }}>
        <span className="a-chip" style={{ cursor: 'default', color: '#FFD060', borderColor: '#FFD06055' }}>{w.c}</span>
        <div style={{ fontFamily: 'Public Sans Variable, sans-serif', fontSize: '1.6rem', fontWeight: 700, letterSpacing: '.35em', margin: '18px 0 8px', color: '#fff' }}>
          {w.s.split('').join(' ')}
        </div>
        <div className="a-sub" style={{ fontStyle: 'italic', marginBottom: 16 }}>💡 {w.h}</div>
      </div>
      <input
        className="a-input center" placeholder="TYPE THE WORD" value={val} disabled={fb === 'ok' || fb === 'revealed'}
        style={fb === 'ok' ? { borderColor: '#4ECD7A' } : fb === 'bad' ? { borderColor: '#FF5F8F' } : {}}
        onChange={(e) => setVal(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === 'Enter' && fb !== 'ok' && fb !== 'revealed' && check()}
      />
      {(fb === 'ok' || fb === 'revealed') && (
        <div className={`a-feedback ${fb === 'ok' ? 'good' : 'bad'}`}>{fb === 'ok' ? `${w.w} — forged! +50` : `it was ${w.w}`}</div>
      )}
      <div style={{ display: 'flex', gap: 9, marginTop: 14 }}>
        {fb !== 'ok' && fb !== 'revealed' && <button className="abtn" style={{ '--bc': '#FFD060', color: '#12122e', flex: 1 }} onClick={check}>Check ↵</button>}
        {fb !== 'ok' && fb !== 'revealed' && <button className="abtn ghost" onClick={() => setFb('revealed')}>Reveal</button>}
        {(fb === 'ok' || fb === 'revealed') && <button className="abtn full" style={{ '--bc': '#FFD060', color: '#12122e' }} onClick={next}>{i + 1 >= items.length ? 'Finish →' : 'Next word →'}</button>}
      </div>
    </div>
  )
}

function PatternHunt({ onDone }) {
  const r = useRef(rng()).current
  const [items] = useState(() => {
    const out = []
    const seen = new Set()
    let g = 0
    while (out.length < 7 && g++ < 100) {
      const q = generate(r.bool(0.72) ? 'series_number' : 'series_letter', r, r.int(4, 8))
      if (q && !seen.has(q.q)) { seen.add(q.q); out.push(q) }
    }
    return out
  })
  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [score, setScore] = useState(0)
  const item = items[i]
  const pick = (oi) => {
    if (sel !== null) return
    setSel(oi)
    if (oi === item.c) setScore(score + 55)
    setTimeout(() => {
      if (i + 1 >= items.length) onDone(score + (oi === item.c ? 55 : 0))
      else { setI(i + 1); setSel(null) }
    }, oi === item.c ? 550 : 1500)
  }
  return (
    <div className="acard glow" style={{ '--gc': 'rgba(199,125,255,.2)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="a-eyebrow" style={{ color: '#fff' }}>pattern hunt · {i + 1}/{items.length}</span>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>score {score}</span>
      </div>
      <div className="a-big-q" style={{ fontSize: 'clamp(1.2rem,4vw,1.7rem)' }}>{item.q.replace('What comes next: ', '').replace(', … ?', '')} , … ?</div>
      <div className="a-grid2 keep2">
        {item.o.map((o, oi) => {
          let cls = 'a-opt'
          if (sel !== null) { if (oi === item.c) cls += ' ok'; else if (oi === sel) cls += ' bad'; else cls += ' dim' }
          return <button key={oi} className={cls} disabled={sel !== null} onClick={() => pick(oi)}>{o}</button>
        })}
      </div>
      {sel !== null && sel !== item.c && <div className="a-feedback bad">{item.why}</div>}
    </div>
  )
}

const STROOPC = [
  { name: 'RED', hex: '#FF5F5F' }, { name: 'BLUE', hex: '#4D8DFF' },
  { name: 'GREEN', hex: '#4ECD7A' }, { name: 'GOLD', hex: '#FFD060' },
]

function FocusLock({ onDone }) {
  const ROUNDS = 8
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [task, setTask] = useState(null)
  const [locked, setLocked] = useState(false)
  const startRef = useRef(0)

  useEffect(() => {
    if (Math.random() < 0.55) {
      const word = STROOPC[Math.floor(Math.random() * 4)]
      let ink = STROOPC[Math.floor(Math.random() * 4)]
      if (Math.random() < 0.75) while (ink.name === word.name) ink = STROOPC[Math.floor(Math.random() * 4)]
      setTask({ kind: 'stroop', word: word.name, ink })
    } else {
      const idx = Math.floor(Math.random() * 16)
      setTask({ kind: 'odd', idx })
    }
    setLocked(false)
    startRef.current = Date.now()
  }, [round])

  const answer = (ok) => {
    if (locked) return
    setLocked(true)
    const ms = Date.now() - startRef.current
    const pts = ok ? Math.max(10, 60 - Math.floor(ms / 100) * 4) : 0
    const ns = score + pts
    setScore(ns)
    setTimeout(() => {
      if (round + 1 >= ROUNDS) onDone(ns)
      else setRound(round + 1)
    }, ok ? 350 : 800)
  }

  if (!task) return null
  return (
    <div className="acard glow" style={{ '--gc': 'rgba(0,229,196,.18)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="a-eyebrow" style={{ color: '#00E5C4' }}>focus lock · {round + 1}/{ROUNDS}</span>
        <span className="a-eyebrow" style={{ color: '#FFD060' }}>score {score} · faster = more</span>
      </div>
      {task.kind === 'stroop' ? (
        <>
          <div className="a-sub" style={{ textAlign: 'center' }}>Tap the colour of the <b style={{ color: '#fff' }}>INK</b> — not the word.</div>
          <div className="stroop-big" style={{ color: task.ink.hex }}>{task.word}</div>
          <div className="a-grid2 keep2">
            {STROOPC.map((c) => (
              <button key={c.name} className="a-opt" style={{ color: c.hex, borderColor: `${c.hex}66` }} disabled={locked}
                onClick={() => answer(c.name === task.ink.name)}>{c.name}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="a-sub" style={{ textAlign: 'center', marginBottom: 14 }}>Tap the different shape — fast.</div>
          <div className="focus-grid4">
            {Array.from({ length: 16 }, (_, i) => (
              <button key={`${round}-${i}`} className="focus-cell" disabled={locked} onClick={() => answer(i === task.idx)}>
                {i === task.idx ? '◆' : '●'}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function BrainCrusher({ onDone }) {
  const [puz] = useState(() => {
    const roll = Math.random()
    if (roll < 0.4) { const s = SEQS[Math.floor(Math.random() * SEQS.length)]; return { kind: 'seq', ...s } }
    if (roll < 0.75) { const r0 = RIDDLES[Math.floor(Math.random() * RIDDLES.length)]; return { kind: 'riddle', ...mix(r0) } }
    const l = LATERALS[Math.floor(Math.random() * LATERALS.length)]
    return { kind: 'lateral', ...l }
  })
  const TOTAL = 120
  const [left, setLeft] = useState(TOTAL)
  const [hint, setHint] = useState(false)
  const [sel, setSel] = useState(null)
  const [val, setVal] = useState('')
  const [done, setDone] = useState(null) // {pts, msg}
  const leftRef = useRef(TOTAL)
  useEffect(() => {
    const id = setInterval(() => setLeft((x) => {
      leftRef.current = Math.max(0, x - 1)
      if (x <= 1) clearInterval(id)
      return Math.max(0, x - 1)
    }), 1000)
    return () => clearInterval(id)
  }, [])

  const settle = (pts, msg) => setDone({ pts: Math.max(0, pts - (hint ? 20 : 0)), msg })

  const submit = () => {
    if (puz.kind === 'seq') {
      const ok = parseInt(val.trim(), 10) === puz.n
      settle(ok ? Math.max(30, Math.round(leftRef.current * 1.6)) : 0, ok ? 'Cracked it.' : `Answer: ${puz.n} — ${puz.r}`)
    } else if (puz.kind === 'riddle') {
      const ok = sel === puz.a
      settle(ok ? Math.max(30, Math.round(leftRef.current * 1.3)) : 0, ok ? 'Sharp.' : `Answer: ${puz.o[puz.a]}`)
    }
  }

  if (done) {
    return (
      <div className="acard glow" style={{ '--gc': 'rgba(255,107,53,.22)', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }}>{done.pts > 100 ? '🏆' : done.pts > 30 ? '💪' : '😤'}</div>
        <div style={{ fontFamily: 'Rozha One', fontSize: '2rem', color: '#FFD060', margin: '8px 0' }}>+{done.pts} pts</div>
        <div className="a-sub" style={{ maxWidth: '46ch', margin: '0 auto 18px' }}>{done.msg}</div>
        <button className="abtn full" style={{ '--bc': '#FF6B35' }} onClick={() => onDone(done.pts)}>Continue →</button>
      </div>
    )
  }

  return (
    <div className="acard glow" style={{ '--gc': 'rgba(255,107,53,.22)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span className="a-eyebrow" style={{ color: '#FF6B35' }}>🧨 brain crusher</span>
        <Ring t={left} total={TOTAL} />
      </div>
      <div className="a-big-q txt">
        {puz.kind === 'seq' ? <>Find the pattern and the next term:<br /><span style={{ fontFamily: 'Public Sans Variable, sans-serif', fontSize: '1.3rem', color: '#FFD060' }}>{puz.s.join('  →  ')}  →  ???</span></> : puz.q}
      </div>
      {hint
        ? <div className="a-sub" style={{ border: '1px dashed #FF6B3588', borderRadius: 12, padding: '10px 14px', marginBottom: 12, color: '#FF9F2E' }}>💡 {puz.kind === 'seq' ? puz.r : puz.hint || 'Think laterally, not literally.'}</div>
        : <button className="abtn ghost sm" style={{ marginBottom: 12 }} onClick={() => setHint(true)}>💡 Hint (−20 pts)</button>}
      {puz.kind === 'riddle' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {puz.o.map((o, oi) => (
            <button key={oi} className={`a-opt left${sel === oi ? ' ok' : ''}`} onClick={() => setSel(oi)}>{o}</button>
          ))}
        </div>
      )}
      {puz.kind === 'seq' && (
        <input className="a-input center" inputMode="numeric" placeholder="?" value={val}
          onChange={(e) => setVal(e.target.value.replace(/[^\d-]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && submit()} />
      )}
      {puz.kind === 'lateral' && (
        <div className="a-sub" style={{ marginBottom: 6 }}>Think it through out loud (great with a friend), then reveal — and be honest.</div>
      )}
      {puz.kind !== 'lateral'
        ? <button className="abtn full" style={{ '--bc': '#FF6B35', marginTop: 14 }} disabled={puz.kind === 'riddle' ? sel === null : !val} onClick={submit}>Submit solution</button>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 12 }}>
            <div className="a-sub" style={{ border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '10px 14px' }}>
              <b style={{ color: '#fff' }}>Solution:</b> {puz.a}
            </div>
            <div className="a-grid2 keep2">
              <button className="a-opt" onClick={() => settle(Math.max(30, Math.round(leftRef.current * 1.2)), 'Lateral genius — verified by your own conscience.')}>I solved it 🎯</button>
              <button className="a-opt" onClick={() => settle(15, 'The attempt is the workout. Next one falls.')}>Not quite 😅</button>
            </div>
          </div>
        )}
    </div>
  )
}

/* ─────────────────────── main page ─────────────────────── */

const SHOW = {
  math: MathSprint, memory: MemorySeq, recall: DigitVault, word: WordForge, pattern: PatternHunt, focus: FocusLock, crusher: BrainCrusher,
  logic: (p) => <McqSession bank={LOGIC} tag="logic" ptsPer={60} color="#7B5EFF" {...p} />,
  geo: (p) => <McqSession bank={GEO} tag="geography" color="#7EDD62" {...p} />,
  gk: (p) => <McqSession bank={GK} tag="knowledge" color="#FF9F2E" {...p} />,
}
export default function GymPlay({ id, best, onScore, onExit }) {
  const [round, setRound] = useState(0), [score, setScore] = useState(null)
  const One = SHOW[id]
  if (score === null) return <One key={round} onDone={(s) => { setScore({ s, was: best || 0 }); onScore(s) }} />
  return (
    <div className="play-end">
      <p className="play-n">{score.s}</p>
      <p>{score.s > score.was ? (score.was ? `Your best yet. It was ${score.was}.` : 'Your first score here.') : `Your best is ${score.was}.`}</p>
      <div><button className="abtn" onClick={() => { setScore(null); setRound(round + 1) }}>Play again</button><button className="abtn ghost" onClick={onExit}>All games</button></div>
    </div>
  )
}
