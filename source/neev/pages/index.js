import Link from 'next/link'
import { useEffect, useState } from 'react'
import SiteNav from '../components/SiteNav'
import { GROUPS, TOTAL_CHAPTERS, QUESTIONS_PER_CHAPTER } from '../lib/curriculum'
import { loadLearn } from '../lib/store'

// The wall is built from the ground up, so the youngest class is the lowest course.
const COURSES = [...GROUPS].reverse()

export default function HomePage() {
  const [learn, setLearn] = useState({})
  useEffect(() => { setLearn(loadLearn()) }, [])

  const laid = (g, i) => Boolean(learn[g.id]?.[i]?.total)
  const count = GROUPS.reduce((n, g) => n + g.chapters.filter((_, i) => laid(g, i)).length, 0)
  const now = GROUPS.find((g) => g.id === learn.lastGroup) || GROUPS[0]
  const nextAt = Math.max(0, now.chapters.findIndex((_, i) => !laid(now, i)))

  return (
    <>
      <SiteNav active="home" />
      <main>
        <section className="hero">
          <div className="hero-inner">
            <h1 className="hero-title" style={{ maxWidth: '19ch' }}>{count ? `${count} of ${TOTAL_CHAPTERS} bricks laid` : 'Build your foundation, one brick at a time'}</h1>
            <p className="hero-sub">Every brick below is a chapter of {QUESTIONS_PER_CHAPTER} questions on numbers, reasoning, money or words. Finish one and it turns orange. Start with your own class, or go back and fill a gap nobody ever told you about.</p>
            <Link className="hero-cta gold" href={`/learn#${now.id}/${nextAt + 1}`}>{count ? 'Lay the next brick' : 'Lay the first brick'}</Link>
          </div>
        </section>

        <section className="wall" aria-label="All chapters">
          <div className="wall-in">
            {COURSES.map((g) => (
              <div className="course" key={g.id}>
                <Link href={`/learn#${g.id}`} style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>{g.name}</Link>
                <div className="bricks">
                  {g.chapters.map((c, i) => (
                    <Link key={i} href={`/learn#${g.id}/${i + 1}`} title={c.title}
                      className={`bk${laid(g, i) ? ' laid' : ''}${g.id === now.id && i === nextAt ? ' next' : ''}`}
                      aria-label={`${i + 1}, ${g.name}: ${c.title}${laid(g, i) ? ', done' : ''}`}>{i + 1}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="ground" />
        </section>

        <section className="section">
          <div className="rooms">
            <a href="/neev/tech/"><h3>Tech</h3><p>A room where you can tap the fan, the fridge or the satellite outside. 69 technologies, each at three depths.</p></a>
            <Link href="/gym"><h3>Gym</h3><p>Ten quick workouts for memory, focus and mental maths. They change every day.</p></Link>
            <Link href="/games"><h3>Games</h3><p>Nine to play alone, and four for two people or more on one phone.</p></Link>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div>NEEV (नींव) means foundation. It is free, has no account, and saves everything on this device.</div>
      </footer>
    </>
  )
}
