import dynamic from 'next/dynamic'
import Head from 'next/head'
import { useEffect, useState } from 'react'
import SiteNav from '../components/SiteNav'
import { KINDS, PLAY } from '../lib/playlist'

const Wait = () => <p role="status">Opening…</p>
const GymPlay = dynamic(() => import('../components/Gym'), { ssr: false, loading: Wait })
const GamePlay = dynamic(() => import('../components/Games'), { ssr: false, loading: Wait })
const KEY = 'neev_play_v1'
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {} } catch { return {} } }

export default function Play() {
  const [id, setId] = useState(null), [quick, setQuick] = useState({}), [bests, setBests] = useState({})
  useEffect(() => {
    const at = () => { const x = location.hash.slice(1); setId(PLAY.some((g) => g.id === x) ? x : null); setQuick(read(KEY)); setBests(read('neev_games_v1')); scrollTo(0, 0) }
    at(); addEventListener('hashchange', at); return () => removeEventListener('hashchange', at)
  }, [])
  const g = PLAY.find((x) => x.id === id), exit = () => { location.hash = '' }
  const score = (s) => { const b = { ...read(KEY) }; if (s > (b[id] || 0)) { b[id] = s; try { localStorage.setItem(KEY, JSON.stringify(b)) } catch { /* full */ } } }
  const best = (x) => (x.kind === 'quick' ? (quick[x.id] ? `Best ${quick[x.id]}` : '') : x.best?.(bests) || '')
  return (
    <>
      <Head><title key="t">Play | NEEV</title></Head>
      <SiteNav active="play" />
      <main className="arena"><div className="arena-inner">
        {!g ? <>
          <h1 className="a-title">{PLAY.length} games for a sharper head</h1>
          {KINDS.map(([k, label]) => <section className="shelf" key={k}><h2>{label}</h2><div>{PLAY.filter((x) => x.kind === k).map((x) => <a key={x.id} href={`#${x.id}`}><b>{x.name}</b><span>{x.about}</span>{best(x) && <em>{best(x)}</em>}</a>)}</div></section>)}
        </> : <>
          <div className="play-top"><h1>{g.name}</h1><button className="abtn ghost sm" onClick={exit}>All games</button></div>
          {g.kind === 'quick' ? <GymPlay key={g.id} id={g.id} best={quick[g.id]} onScore={score} onExit={exit} /> : <GamePlay key={g.id} id={g.id} onExit={exit} />}
        </>}
      </div></main>
    </>
  )
}
