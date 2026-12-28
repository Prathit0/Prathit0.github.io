import all from '../../data/index.json';
import { LANES, long } from '../../lib/match';
import { base } from '../../components/Bits';
export const metadata = { title: 'All 156 skills', description: 'Every skill in the list, by field, with the time each one takes.', alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE}/all/` } };
export default function Page() { return <main className="one"><header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a></header><section className="lap run"><h1>All 156 skills</h1></section><article className="paper">{Object.entries(LANES).map(([k, t]) => <section key={k}><h2>{t}</h2><ul className="list">{all.filter((s) => s.c === k).sort((a, b) => a.w - b.w).map((s) => <li key={s.k}><a href={`${base}/${s.k}/`}>{s.n}</a><span>{long(s.w).join(' ')}</span></li>)}</ul></section>)}</article></main>; }
