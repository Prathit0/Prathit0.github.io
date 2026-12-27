import Link from 'next/link';
import { HACKS } from '../../../data/hacks';
export const metadata = { title: 'Hosting tips', description: 'How to break the ice, keep the energy up and end the night well.', alternates: { canonical: '/play/hacks/' } };
const N = { before: 'Before they arrive', during: 'While it is on', after: 'When it winds down' };
export default function Page() {
  const ph = [...new Set(HACKS.map(h => h.phase))];
  return <main className="page"><div className="phd"><Link href="/play">Back to the house</Link><h1>Host it well</h1><p>{HACKS.length} small things that make a big difference.</p></div><div className="bd">{ph.flatMap(p => [<h2 key={p}>{N[p] || p[0].toUpperCase() + p.slice(1)}</h2>, <div className="tips" key={p + 'l'}>{HACKS.filter(h => h.phase === p).map(h => <section key={h.id}><h3>{h.title}</h3><p>{h.content}</p></section>)}</div>])}</div></main>;
}
