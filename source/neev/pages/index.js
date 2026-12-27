import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import Ask from '../components/Ask'
import SiteNav from '../components/SiteNav'
import SkillWall from '../components/SkillWall'
import { HERO } from '../lib/speak/home'
import { todaySeed } from '../lib/rng'
import { GROUPS, TOTAL_CHAPTERS } from '../lib/curriculum'
import { START, STEPS, answer, begin, chapterFor, checkLength, height, load, makeFive, mean, met, nextCheck, question, save, streak } from '../lib/skills'

const EXAMPLE = { number: 5, parts: 1, money: 3, rates: 4, shape: 5, data: 4, pattern: 6, logic: 5, word: 6 }
const WHY = { back: 'You missed one like this before.', gap: 'From your lowest skills.', reach: 'One step above you.', keep: 'To keep this one standing.' }

export default function Today() {
  const [p, setP] = useState(null)
  const [date, setDate] = useState('')
  const [mode, setMode] = useState('wait') // wait | new | check | missed | home | five | done
  const [asked, setAsked] = useState([])
  const [five, setFive] = useState([])
  const [got, setGot] = useState([])
  const [again, setAgain] = useState(false)

  useEffect(() => {
    const s = load(); setP(s); setDate(todaySeed()); setMode(s?.checked ? 'home' : 'new')
    const wake = () => setDate(todaySeed()); document.addEventListener('visibilitychange', wake)
    return () => document.removeEventListener('visibilitychange', wake)
  }, [])
  const keep = (n) => { setP(n); save(n) }

  /* the check */
  const start = (who) => { keep({ ...begin(who), seed: Math.floor(Math.random() * 1e6), log: p?.log || {}, back: p?.back || [] }); setAsked([]); setMode('check'); setAgain(false); scrollTo(0, 0) }
  const now = mode === 'check' && p ? nextCheck(p, asked) : null
  const nowQ = useMemo(() => (now ? question(now) : null), [asked.length, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  const enough = p ? met(p.who).length : 9
  const closeCheck = (np, list) => { keep({ ...np, checked: true }); setAsked(list); setMode('missed'); scrollTo(0, 0) }
  const checked = (ok, pick) => {
    const list = [...asked, { ...now, ok, pick }], np = answer(p, now, ok, date)
    if (nextCheck(np, list)) { keep(np); setAsked(list) } else closeCheck(np, list)
  }

  /* the five */
  const go = (extra) => { const list = makeFive(p, date, extra); setFive(list); setGot([]); setMode('five'); scrollTo(0, 0) }
  const fiveQ = useMemo(() => (mode === 'five' && five[got.length] ? question(five[got.length]) : null), [five, got.length, mode])
  const didFive = (ok) => {
    const np = answer(p, five[got.length], ok, date), list = [...got, ok]
    if (list.length === 5) np.five = { date, n: (p.five?.date === date ? p.five.n : 0) + 1, ok: list.filter(Boolean).length }
    keep(np); setGot(list); if (list.length === 5) { setMode('done'); scrollTo(0, 0) }
  }

  const skills = p?.checked ? met(p.who).map((s) => ({ s, m: mean(p.w[s.id]), h: height(p.w[s.id]) })).sort((a, b) => a.m - b.m) : []
  const low = skills[0], hole = low && low.m < START[p.who] - 1.4
  const did = p?.five?.date === date ? p.five : null, run = p ? streak(p, date) : 0
  const say = HERO[date ? Number(date.slice(-2)) % HERO.length : 0]
  const who = (id) => GROUPS.find((g) => g.id === id)?.name
  const fix = skills.slice(0, 2).map((x) => ({ ...x, c: chapterFor(x.s.t.find((t) => p.back.some((b) => b.t === t)) || x.s.t[0], Math.max(2, x.m)) }))
  const missed = asked.filter((a) => !a.ok)

  return (
    <>
      <SiteNav active="home" />
      <main className="today">
        {(mode === 'wait' || mode === 'new' || again) && mode !== 'check' && <>
          <section className="hero"><div className="hero-inner">
            <h1 className="hero-title">Find the brick you are missing</h1>
            <p className="hero-sub">When a chapter feels hard, the trouble is often a few classes back. Answer about 18 quick questions and see where your wall is thin. Then five questions a day to fill it.</p>
            <h2 className="who-h">Where are you now?</h2>
            <div className="who">{GROUPS.map((g) => <button key={g.id} onClick={() => start(g.id)}>{g.id === 'nonworking' ? 'Learning again' : g.id === 'working' ? 'Working' : g.name}</button>)}</div>
          </div></section>
          {!again && <SkillWall p={begin('class12')} sample={EXAMPLE} />}
        </>}

        {mode === 'check' && nowQ && <section className="stage"><Ask q={nowQ} n={asked.length + 1} of={checkLength(p)} onDone={checked} onStop={asked.length >= enough ? () => closeCheck(p, asked) : () => { setMode('new') }} stopLabel={asked.length >= enough ? 'Show my wall' : 'Stop'} />
          {!asked.length && <p className="stage-note">Guessing hides a gap, so tap “I'm not sure” when you aren't. You will see the reasons at the end.</p>}</section>}

        {!again && (mode === 'home' || mode === 'missed' || mode === 'done') && p && <>
          <section className="hero"><div className="hero-inner">
            <h1 className="hero-title">{mode === 'done' ? `${got.filter(Boolean).length} of 5 today` : hole ? `Your gap is in ${low.s.name.toLowerCase()}` : `Your wall holds around ${STEPS[Math.max(0, Math.min(7, Math.round(skills.reduce((a, x) => a + x.h, 0) / skills.length) - 1))]}`}</h1>
            <p className="hero-sub">{mode === 'done' ? 'Anything you missed comes back tomorrow with new numbers, then after three days, a week and three weeks.'
              : hole ? `It holds ${low.h ? `up to our ${STEPS[low.h - 1]} questions` : 'below our Class 6 questions'}, and you are at ${who(p.who)}. This is a first look, and every day's answers correct it.` : `No big gap showed up for ${who(p.who)}. Every day's answers keep this up to date.`}</p>
            <div className="acts">
              {mode !== 'done' && !did && <button className="hero-cta gold" onClick={() => go(0)}>Start today's five</button>}
              {(mode === 'done' || did) && <button className="hero-cta gold" onClick={() => go(did?.n || 1)}>Five more</button>}
              <span>{did && mode !== 'done' ? `Today's five: ${did.ok} right. ` : ''}{run > 1 ? `${run} days in a row.` : ''}</span>
            </div>
          </div></section>
          <SkillWall p={p} />
          <section className="section fix">
            <h2>Lay the next brick</h2>
            <div>{fix.map((x) => <Link key={x.s.id} href={x.c.href}><b>{x.c.title}</b><span>{x.s.name}, {x.c.group}. 16 questions, each with the reason.</span></Link>)}
              <a href={`${process.env.NEXT_PUBLIC_BASE}/speak/#${encodeURIComponent(say.word)}`}><b>Say “{say.word}” aloud</b><span>{say.why}</span></a></div>
            {mode === 'missed' && missed.length > 0 && <details open><summary>The {missed.length} you missed, with reasons</summary>{missed.map((a, i) => { const q = question(a); return <div key={i}><b>{q.q}</b><p>{q.o[q.c]}. {q.why}</p></div> })}</details>}
            <p className="redo"><button onClick={() => { setAgain(true); setMode('home'); scrollTo(0, 0) }}>Do the check again, or change class</button></p>
          </section>
        </>}

        {mode === 'five' && fiveQ && <section className="stage"><Ask q={fiveQ} n={got.length + 1} of={5} teach note={WHY[five[got.length].why]} onDone={didFive} onStop={() => setMode('home')} /></section>}

        {mode !== 'check' && mode !== 'five' && <section className="section"><div className="rooms">
          <Link href="/learn"><h3>Learn</h3><p>{TOTAL_CHAPTERS} chapters on numbers, reasoning, money and words, from Class 6 to grown-ups.</p></Link>
          <Link href="/sheets"><h3>Worksheets</h3><p>For teachers. Four different sets of the same test, with answer keys, ready to print or send.</p></Link>
          <a href={`${process.env.NEXT_PUBLIC_BASE}/speak/`}><h3>Speak</h3><p>Say any English word right, with its sounds shown in Devanagari.</p></a>
        </div></section>}
      </main>
      <footer className="site-footer"><div>NEEV (नींव) means foundation. It is free, has no account, and saves everything on this device.</div></footer>
    </>
  )
}
