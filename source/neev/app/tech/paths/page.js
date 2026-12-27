import Link from 'next/link';
import { PATHS } from '../../../data/paths';
import { minutes, short, topic } from '../../../lib/tech';
export const metadata = { title: 'Learning paths', description: 'Topics in the order that makes sense, from your first look at electricity to AI.', alternates: { canonical: '/tech/paths' } };
export default function Paths() {
  return (<><div className="phead"><h1>Read them in order</h1><p>Each path starts easy, and every topic uses only what came before it.</p></div>
    <div className="band" style={{ paddingTop: 0 }}>{PATHS.map(p => { const ts = p.topics.map(topic).filter(Boolean); return <section className="way" key={p.id}><h2>{p.title}</h2><p>{p.desc} About {ts.reduce((a, t) => a + minutes(t), 0)} minutes in all.</p><ol>{ts.map(t => <li key={t.id}><Link href={`/tech/topic/${t.id}`} prefetch={false}>{short(t.title)}</Link></li>)}</ol></section>; })}</div></>);
}
