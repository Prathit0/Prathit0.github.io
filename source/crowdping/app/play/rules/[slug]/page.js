import Link from 'next/link';
import { GAMES } from '../../../../data/games';
export const dynamicParams = false;
export const generateStaticParams = () => GAMES.map(g => ({ slug: g.slug }));
const find = s => GAMES.find(g => g.slug === s);
export async function generateMetadata({ params }) { const g = find((await params).slug); return { title: `${g.title}: how to play`, description: g.setupInstructions.slice(0, 155), alternates: { canonical: `/play/rules/${g.slug}/` }, robots: g.panelType === 'adult' ? { index: false } : undefined }; }
const PLAYABLE = { 'charades-classic': 'charades', 'mafia-game': 'mafia', 'would-you-rather-family': 'rather', 'hot-potato': 'bomb', 'category-blitz': 'five' };
export default async function Page({ params }) {
  const g = find((await params).slug), like = GAMES.filter(x => x.category === g.category && x !== g && x.panelType === g.panelType).slice(0, 5), p = PLAYABLE[g.slug] || (/never have i/i.test(g.title) ? 'never' : /most likely/i.test(g.title) ? 'likely' : /truth or dare/i.test(g.title) ? 'truth-or-dare' : '');
  return <main className="page"><div className="phd"><Link href="/play/rules">Back to the rule book</Link><h1>{g.title}</h1><p>{g.setupInstructions}</p><p className="facts"><span>{g.minPlayers} to {g.maxPlayers} people</span><span>{g.durationMinutes} minutes</span><span>{g.energyLevel} energy</span>{g.panelType === 'adult' && <span>18+</span>}</p>{p && <p style={{ marginTop: 18 }}><Link className="b" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} href={`/play/${p}`}>Play it on this phone</Link></p>}</div>
    <div className="bd gd"><section><h2>How to play</h2><ol>{g.rules.map(r => <li key={r}>{r}</li>)}</ol>{g.scoringMethod && <p style={{ marginTop: 22 }}><b>Scoring:</b> {g.scoringMethod}</p>}</section>
      <section style={{ display: 'grid', gap: 26, alignContent: 'start' }}>{g.accessories?.length > 0 && <div><h2>You need</h2><p>{g.accessories.join(', ')}</p></div>}{g.safetyNote && <p className="note">{g.safetyNote}</p>}{g.variations?.length > 0 && <div><h2>Change it up</h2><ul className="v">{g.variations.map(v => <li key={v}>{v}</li>)}</ul></div>}{like.length > 0 && <div><h2>Try next</h2><ul className="v">{like.map(x => <li key={x.id}><Link href={`/play/rules/${x.slug}`} prefetch={false}>{x.title}</Link></li>)}</ul></div>}</section></div></main>;
}
