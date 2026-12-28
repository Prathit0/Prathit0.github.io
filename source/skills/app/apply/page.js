import Check from '../../components/Check';
import { Out } from '../../components/Bits';
import { PLACES } from '../../data/places';
const base = process.env.NEXT_PUBLIC_BASE;
export const metadata = { title: 'Is this job offer real? And where to apply', description: 'Paste a job message and see the signs of fraud. Then find where to apply, get paid while you learn and sell your own work in India.', alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE}/apply/` } };
export default function Page() {
  return <main className="one"><header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a></header>
    <section className="lap run"><h1>Is this job offer real?</h1><p>No honest employer asks you for money.</p></section>
    <article className="paper"><Check />{PLACES.map(([t, L]) => <section key={t}><h2>{t}</h2><dl className="places">{L.map(([n, u, d]) => <div key={n}><dt><Out href={u}>{n}</Out></dt><dd>{d}</dd></div>)}</dl></section>)}<p className="end">Checked in August 2026. This list has no paid entries.</p></article></main>;
}
