import Link from 'next/link';
import Room from '../../components/tech/Room';
import Finder from '../../components/tech/Finder';
import { CATEGORIES } from '../../data/categories';
import { INDEX } from '../../lib/tech';

export const metadata = { title: 'How things work', description: '69 technologies explained in plain language, from the fan above you to the satellite above that. Three depths for each one.', alternates: { canonical: '/tech/' } };
export default function Home() {
  const cats = CATEGORIES.map(c => ({ id: c.id, name: c.name, n: INDEX.filter(t => t.cat === c.id).length })).filter(c => c.n);
  return (<>
    <section className="hero">
      <div><h1>Tap anything. See how it works.</h1><p>The fan, the fridge, the phone, the satellite outside. {INDEX.length} technologies, explained the way a good teacher would.</p><p className="sub"><Link href="/tech/paths">Read them in order</Link><Link href="/tech/compare">Things people mix up</Link><Link href="/tech/words">All the words</Link></p></div>
      <div className="room" tabIndex={0} aria-label="Room to explore" style={{ padding: 0 }}><Room /></div>
    </section>
    <section className="band" id="topics"><h2>All {INDEX.length} topics</h2><Finder items={INDEX} cats={cats} /></section>
  </>);
}
