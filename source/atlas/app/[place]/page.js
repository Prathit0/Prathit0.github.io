import fs from 'fs';
import path from 'path';
import places from '../../data/index.json';
import Blocks, { B } from '../../components/Blocks';
import Cost from '../../components/Cost';
import Sticker from '../../components/Sticker';

const base = process.env.NEXT_PUBLIC_BASE, SITE = process.env.NEXT_PUBLIC_SITE, get = (id) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/places', `${id}.json`), 'utf8'));
export const dynamicParams = false;
export const generateStaticParams = () => places.map((p) => ({ place: p.id }));
export async function generateMetadata({ params }) { const { place } = await params, p = places.find((x) => x.id === place), title = `${p.name} from Mumbai: cost, best months and ${p.land === 'India' ? 'day plan' : 'visa'}`; return { title, description: `What ${p.name} costs from Mumbai, when to go, ${p.land === 'India' ? 'permits' : 'the visa for Indian passports'}, what to see and eat, and a checklist with dates.`, alternates: { canonical: `${SITE}/${p.id}/` } }; }
const host = (u) => new URL(u).hostname.replace(/^www\./, '');
export default async function Page({ params }) {
  const { place } = await params, p = places.find((x) => x.id === place), d = get(place), near = p.near.map((id) => places.find((x) => x.id === id));
  return <main className="place">
    <header className="bar"><a className="logo" href={`${base}/`}>Traveller’s Atlas</a><a href={`${base}/`}>All places</a></header>
    <section className="top"><Sticker p={p} /><div><h1>{p.name}</h1><p>{p.by}. {p.fare}.</p></div></section>
    <article>
      <Cost id={place} />
      {(d.visa || d.permit) && <section><h2>{d.visa ? 'Visa for an Indian passport' : 'Permits and tickets'}</h2><h3>{(d.visa || d.permit)[0]}</h3><p>{(d.visa || d.permit)[1]}</p>{d.visa && <p><a href={d.visa[2]} rel="noopener noreferrer">{host(d.visa[2])}</a><br /><small>Checked on 29 December 2026. Rules change, so look again before you pay.</small></p>}</section>}
      <section><h2>What it’s like</h2><p>{d.intro}</p></section>
      {d.days && <section><h2>Day by day</h2>{d.pre && <p><B t={d.pre} /></p>}<ol className="days">{d.days.map(([n, t]) => <li key={n}><span>{n}</span><p><B t={t} /></p></li>)}</ol></section>}
      {d.bring && <section><h2>Bring home</h2><dl className="bring">{d.bring.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl></section>}
      <section><h2>The full guide</h2>{d.secs.map(([t, list]) => <details key={t}><summary>{t}</summary><Blocks list={list} /></details>)}</section>
      {near.length > 0 && <section><h2>Goes well with</h2><ul className="pairs">{near.map((x) => <li key={x.id}><a href={`${base}/${x.id}/`}><Sticker p={x} /><strong>{x.name}</strong></a></li>)}</ul></section>}
    </article>
  </main>;
}
