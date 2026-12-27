import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'
import SiteNav from '../components/SiteNav'
import {
  GROUPS, getGroup, buildChapterQuestions, chapterTopicNotes, QUESTIONS_PER_CHAPTER,
} from '../lib/curriculum'
import { loadLearn, saveLearn } from '../lib/store'

export default function LearnPage() {
  const [progress, setProgress] = useState({})
  const [groupId, setGroupId] = useState('class6')
  const [chapterIdx, setChapterIdx] = useState(null) // null = group view
  const [variant, setVariant] = useState(0)
  const [answers, setAnswers] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const p = loadLearn()
    setProgress(p)
    // The address says what is open: #class8 is a path, #class8/3 is its third chapter. So Back works, and a brick can link here.
    const at = () => {
      const [gid, n] = window.location.hash.slice(1).split('/')
      const g = GROUPS.find((x) => x.id === gid) || GROUPS.find((x) => x.id === loadLearn().lastGroup) || GROUPS[0]
      const i = Number(n) - 1
      setGroupId(g.id)
      setVariant(0)
      setAnswers(new Array(QUESTIONS_PER_CHAPTER).fill(null))
      setChapterIdx(Number.isInteger(i) && g.chapters[i] ? i : null)
      window.scrollTo(0, 0)
    }
    at()
    setReady(true)
    window.addEventListener('hashchange', at)
    return () => window.removeEventListener('hashchange', at)
  }, [])

  const group = getGroup(groupId)
  const chapter = chapterIdx !== null ? group.chapters[chapterIdx] : null
  const questions = useMemo(
    () => (chapter ? buildChapterQuestions(groupId, chapterIdx, variant) : []),
    [groupId, chapterIdx, variant, chapter]
  )

  const groupProgress = progress[groupId] || {}
  const doneCount = (gid) => {
    const gp = progress[gid] || {}
    return Object.keys(gp).filter((k) => gp[k] && gp[k].total).length
  }

  const pickGroup = (gid) => {
    window.location.hash = gid
    const next = { ...progress, lastGroup: gid }
    setProgress(next)
    saveLearn(next)
  }

  const openChapter = (idx) => { window.location.hash = `${groupId}/${idx + 1}` }
  const closeChapter = () => { window.location.hash = groupId }

  const answer = (qi, oi) => {
    if (answers[qi] !== null) return
    const next = answers.slice()
    next[qi] = oi
    setAnswers(next)
    if (next.every((a) => a !== null)) {
      const score = questions.reduce((n, q, i) => n + (next[i] === q.c ? 1 : 0), 0)
      const gp = { ...(progress[groupId] || {}) }
      const prev = gp[chapterIdx]
      if (!prev || score > prev.score) gp[chapterIdx] = { score, total: questions.length, at: Date.now() }
      const nextP = { ...progress, [groupId]: gp, lastGroup: groupId }
      setProgress(nextP)
      saveLearn(nextP)
    }
  }

  const practiceAgain = (fresh) => {
    if (fresh) setVariant((v) => v + 1)
    setAnswers(new Array(QUESTIONS_PER_CHAPTER).fill(null))
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
  }

  const answeredCount = answers.filter((a) => a !== null).length
  const allAnswered = questions.length > 0 && answeredCount === questions.length
  const score = allAnswered ? questions.reduce((n, q, i) => n + (answers[i] === q.c ? 1 : 0), 0) : 0

  return (
    <>
      <Head>
        <title key="t">Learn | NEEV</title>
      </Head>
      <SiteNav active="learn" />
      <main>

      {chapterIdx === null ? (
        <>
          <section className="hero">
            <div className="hero-inner compact fade-in">
              <h1 className="hero-title">Pick your class, then a chapter</h1>
              <p className="hero-sub">Each chapter is {QUESTIONS_PER_CHAPTER} questions. Every answer tells you why. There are no marks and no clock, and you can ask for a fresh set as often as you like.</p>
            </div>
          </section>

          <section className="section tight">
            <div className="group-tabs" role="tablist" aria-label="Learning paths">
              {GROUPS.map((g) => (
                <button
                  key={g.id}
                  role="tab"
                  aria-selected={g.id === groupId}
                  className={`group-tab${g.id === groupId ? ' active' : ''}`}
                  onClick={() => pickGroup(g.id)}
                >
                  {g.kind === 'school' ? `Class ${g.short}` : g.name}
                </button>
              ))}
            </div>

            <p className="group-tagline">{group.tagline}</p>
            <div className="section-head" style={{ marginBottom: 18 }}>
              <h2>{group.name}</h2>
              <span className="count">
                {ready ? `${doneCount(groupId)}/${group.chapters.length} chapters done` : `${group.chapters.length} chapters`}
                
              </span>
            </div>

            <div className="track-grid">
              {group.chapters.map((c, i) => {
                const p = groupProgress[i]
                const pct = p ? Math.round((p.score / p.total) * 100) : 0
                return (
                  <button key={i} className="track-card fade-in" onClick={() => openChapter(i)}>
                    <span className="chip" style={{ background: group.color }}>{i + 1}</span>
                    <h3>{c.title}</h3>
                    <p className="tag">{c.blurb}</p>
                    <div className="track-meta">
                      <span className="mini-bar"><i style={{ width: `${pct}%`, background: group.color }} /></span>
                      {p
                        ? <span className="done-badge">✓ {p.score}/{p.total}</span>
                        : <span>Start</span>}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </>
      ) : (
        <div className="lesson-wrap fade-in">
          <button className="back-link" onClick={closeChapter}>All {group.name} chapters</button>
          <div>
            <span className="lesson-track-chip" style={{ background: group.color }}>
              {group.name}, chapter {chapterIdx + 1} of {group.chapters.length}
            </span>
            <h1 className="lesson-title">{chapter.title}</h1>
            <div className="lesson-mins">{QUESTIONS_PER_CHAPTER} questions, at your own pace</div>
          </div>

          <div className="trains">
            <h2>What this chapter trains</h2>
            {chapterTopicNotes(chapter).map((note, i) => <p key={i}>{note}</p>)}
          </div>

          <div className="quiz">
            <div className="quiz-progress">
              <span>{answeredCount}/{questions.length}</span>
              <span className="bar"><i style={{ width: `${(answeredCount / Math.max(1, questions.length)) * 100}%` }} /></span>
              {groupProgress[chapterIdx] && (
                <span style={{ color: 'var(--good)' }}>best {groupProgress[chapterIdx].score}/{groupProgress[chapterIdx].total}</span>
              )}
            </div>

            {questions.map((Q, qi) => {
              const chosen = answers[qi]
              return (
                <div className="q-card" key={`${variant}-${qi}`}>
                  <div className="q-text"><span className="q-num">{qi + 1}.</span>{Q.q}</div>
                  <div className="opts">
                    {Q.o.map((o, oi) => {
                      let cls = 'opt'
                      if (chosen !== null) {
                        if (oi === Q.c) cls += ' correct'
                        else if (oi === chosen) cls += ' wrong'
                        else cls += ' faded'
                      }
                      return (
                        <button key={oi} className={cls} disabled={chosen !== null} onClick={() => answer(qi, oi)}>
                          {o}
                        </button>
                      )
                    })}
                  </div>
                  {chosen !== null && <div className="q-why">{Q.why}</div>}
                </div>
              )
            })}

            {allAnswered && (
              <div className="quiz-result">
                <div>
                  <div className="score">{score} of {questions.length}. That brick is laid.</div>
                  <div className="sub">
                    {score === questions.length ? 'Every answer right.'
                      : score >= Math.ceil(questions.length * 0.7) ? 'Solid. Revisit the marked answers once.'
                      : 'Good attempt. Read the explanations, then try a fresh set.'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="next-btn ghost" onClick={() => practiceAgain(true)}>Fresh set</button>
                  {chapterIdx < group.chapters.length - 1 ? (
                    <button className="next-btn" onClick={() => openChapter(chapterIdx + 1)}>Next chapter</button>
                  ) : (
                    <button className="next-btn" onClick={closeChapter}>Back to {group.name}</button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      </main>
      <footer className="site-footer">
        <div>Ten paths, {GROUPS.reduce((n, g) => n + g.chapters.length, 0)} chapters, and a reason with every answer.</div>
      </footer>
    </>
  )
}
