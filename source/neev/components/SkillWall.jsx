import Link from 'next/link'
import { SKILLS, START, STEPS, chapterFor, height, mean, met, topicsAt } from '../lib/skills'

// Nine courses of brick, Class 6 on the left. A short course is a gap; tapping one opens the chapter that lays its next brick.
export default function SkillWall({ p, sample }) {
  const goal = START[p.who] - 1
  return (
    <section className="wall" aria-label={sample ? 'An example wall' : 'Your wall'}>
      <div className="wall-in">
        <div className="sk sk-head" aria-hidden="true"><span>{sample ? 'An example wall' : 'Your wall'}</span><div className="bricks">{STEPS.map((s) => <i key={s}>{s.replace('Class ', '').replace('College', '12+')}</i>)}</div></div>
        {(sample ? SKILLS : met(p.who)).map((s) => {
          const h = sample ? sample[s.id] : height(p.w[s.id])
          const topic = topicsAt(s, mean(p.w[s.id]) + 0.5)[0], to = chapterFor(topic, h + 2)
          const row = <><span>{s.name}</span><div className="bricks">{STEPS.map((x, i) => <i key={x} className={i < h ? 'in' : i < goal ? 'hole' : ''} />)}</div></>
          const say = `${s.name}: ${h ? `holds up to ${STEPS[h - 1]}` : 'below Class 6'}`
          return sample ? <div className="sk" key={s.id} aria-label={say} role="img">{row}</div> : <Link className="sk" key={s.id} href={to.href} aria-label={`${say}. Opens the chapter ${to.title}, ${to.group}`}>{row}</Link>
        })}
      </div>
      <div className="ground" />
    </section>
  )
}
