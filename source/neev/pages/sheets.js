import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'
import Ask from '../components/Ask'
import SiteNav from '../components/SiteNav'
import { GROUPS } from '../lib/curriculum'
import { TOPIC, makeSheet, newCode, offered, pack, unpack } from '../lib/sheet'

const SETS = ['A', 'B', 'C', 'D']
const name = (id) => GROUPS.find((g) => g.id === id)?.name || ''
const share = async (text, done) => { try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); done('Copied. Paste it in your class group.') } } catch { /* closed */ } }

export default function Sheets() {
  const [s, setS] = useState(null), [take, setTake] = useState(null), [say, setSay] = useState('')
  useEffect(() => {
    const at = () => {
      const h = location.hash.slice(1)
      if (h.startsWith('take/')) { const [, set, ...rest] = h.split('/'), x = unpack(rest.join('/')); if (x && SETS.includes(set)) { setTake({ ...x, set }); return } }
      setTake(null); const x = unpack(h)
      setS(x ? { sets: 2, ...x } : { who: 'class8', topics: ['fraction', 'percent', 'ratio'], n: 10, sets: 2, title: '', code: newCode() })
    }
    at(); addEventListener('hashchange', at); return () => removeEventListener('hashchange', at)
  }, [])
  if (take) return <Take t={take} />
  const up = (c) => setS({ ...s, ...c })
  const pickClass = (who) => { const ok = offered(who).flatMap((x) => x.list), left = s.topics.filter((t) => ok.includes(t)); up({ who, topics: left.length ? left : [ok[0]] }) }
  const flip = (t) => { const next = s.topics.includes(t) ? s.topics.filter((x) => x !== t) : [...s.topics, t]; if (next.length) up({ topics: next }) }
  const link = (set) => `${location.origin}${location.pathname}#take/${set}/${pack(s)}`
  return (
    <>
      <Head><title key="t">Worksheets | NEEV</title></Head>
      <div className="no-print"><SiteNav active="learn" /></div>
      <main className="sheets">
        <section className="section no-print">
          <h1 className="hero-title">Four different sets of the same test</h1>
          <p className="hero-sub">Pick a class and topics. Every set asks the same kinds of question in the same order with different numbers, so the next desk is no help.</p>
          {s && <form className="mk" onSubmit={(e) => { e.preventDefault(); print() }}>
            <label>Class<select value={s.who} onChange={(e) => pickClass(e.target.value)}>{GROUPS.filter((g) => g.kind !== 'adult').map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
            <label>Questions<select value={s.n} onChange={(e) => up({ n: Number(e.target.value) })}>{[5, 10, 15, 20, 30].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label>Sets<select value={s.sets} onChange={(e) => up({ sets: Number(e.target.value) })}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="w">Heading<input value={s.title} maxLength={80} placeholder="e.g. Unit test 3, KV Colaba" onChange={(e) => up({ title: e.target.value })} /></label>
            <fieldset><legend>Topics</legend>{offered(s.who).map((k) => <div key={k.id}><span>{k.name}</span>{k.list.map((t) => <button type="button" key={t} aria-pressed={s.topics.includes(t)} onClick={() => flip(t)}>{TOPIC[t]}</button>)}</div>)}</fieldset>
            <div className="mk-go"><button className="hero-cta gold">Print, or save as PDF</button><button type="button" className="plain" onClick={() => up({ code: newCode() })}>New questions</button>
              {SETS.slice(0, s.sets).map((x) => <button type="button" className="plain" key={x} onClick={() => share(`${s.title || name(s.who) + ' practice'}, set ${x}: ${link(x)}`, setSay)}>Send set {x} to phones</button>)}</div>
            <p role="status">{say || 'A set sent to phones marks itself and lets the student send you the score. Good for practice; a sharp student can find the answers, so print the ones that count.'}</p>
          </form>}
        </section>
        {s && <div className="papers">{SETS.slice(0, s.sets).map((x) => <Paper key={x} s={s} set={x} />)}<Key s={s} /></div>}
      </main>
    </>
  )
}

function Paper({ s, set }) {
  const qs = useMemo(() => makeSheet(s, set), [s.who, s.topics.join(), s.n, s.code, set]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <article className="paper">
      <header><h2>{s.title || `${name(s.who)} worksheet`}</h2><b>Set {set}</b></header>
      <p className="who-line"><span>Name</span><span>Class and roll</span><span>Date</span><span>Marks &nbsp; / {qs.length}</span></p>
      <ol>{qs.map((q, i) => <li key={i}><p>{q.q}</p><ul className={q.o.some((o) => o.length > 16) ? 'long' : ''}>{q.o.map((o, k) => <li key={k}><i>{'abcd'[k]}</i>{o}</li>)}</ul></li>)}</ol>
    </article>
  )
}
function Key({ s }) {
  const all = useMemo(() => SETS.slice(0, s.sets).map((x) => [x, makeSheet(s, x)]), [s.who, s.topics.join(), s.n, s.code, s.sets]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <article className="paper key">
      <header><h2>Answers, for the teacher</h2><b>Paper {s.code}</b></header>
      <table><thead><tr><th>Set</th>{all[0][1].map((_, i) => <th key={i}>{i + 1}</th>)}</tr></thead><tbody>{all.map(([x, qs]) => <tr key={x}><th>{x}</th>{qs.map((q, i) => <td key={i}>{'abcd'[q.c]}</td>)}</tr>)}</tbody></table>
      {all.map(([x, qs]) => <section key={x}><h3>Set {x}, worked</h3><ol>{qs.map((q, i) => <li key={i}><b>{q.o[q.c]}</b> {q.why}</li>)}</ol></section>)}
    </article>
  )
}

// What a student sees when a teacher sends a set to their phone.
function Take({ t }) {
  const [who, setWho] = useState(''), [on, setOn] = useState(false), [got, setGot] = useState([])
  const qs = useMemo(() => makeSheet(t, t.set), [t])
  const right = got.filter(Boolean).length, wrong = got.map((ok, i) => (ok ? 0 : i + 1)).filter(Boolean), over = got.length === qs.length
  const text = `${who || 'A student'}: ${right} out of ${qs.length}. ${t.title || name(t.who)}, set ${t.set} (${t.code}). ${wrong.length ? `Wrong: ${wrong.join(', ')}.` : 'All right.'}`
  return (
    <>
      <Head><title key="t">{`Set ${t.set} | NEEV`}</title></Head>
      <SiteNav active="learn" />
      <main className="stage">
        {!on ? <form className="mk" onSubmit={(e) => { e.preventDefault(); setOn(true) }}><h1 className="hero-title">{t.title || `${name(t.who)} practice`}</h1><p className="hero-sub">Set {t.set}. {qs.length} questions, with the reason after each one. Your score goes to your teacher only if you send it.</p><label className="w">Your name<input value={who} maxLength={40} onChange={(e) => setWho(e.target.value)} autoComplete="name" /></label><div className="mk-go"><button className="hero-cta gold">Start</button></div></form>
          : !over ? <Ask q={qs[got.length]} n={got.length + 1} of={qs.length} teach onDone={(ok) => setGot([...got, ok])} />
          : <><h1 className="hero-title">{right} out of {qs.length}</h1><p className="hero-sub">{wrong.length ? `Look again at ${wrong.join(', ')}.` : 'Every answer right.'}</p><div className="acts"><a className="hero-cta gold" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Send my score on WhatsApp</a></div></>}
      </main>
    </>
  )
}
