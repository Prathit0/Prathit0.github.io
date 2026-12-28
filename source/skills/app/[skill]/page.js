import fs from 'fs';
import path from 'path';
import all from '../../data/index.json';
import { AI, LANES, long } from '../../lib/match';
import { Bib, Jobs, Out, Videos } from '../../components/Bits';
import Begin from '../../components/Begin';

const base = process.env.NEXT_PUBLIC_BASE;
const SITE = process.env.NEXT_PUBLIC_SITE, full = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/skills.json'), 'utf8'));
export const dynamicParams = false;
export const generateStaticParams = () => all.map((s) => ({ skill: s.k }));
export async function generateMetadata({ params }) { const { skill } = await params, s = all.find((x) => x.k === skill), t = long(s.w).join(' '); return { title: `${s.n}: ${t} to job-ready`, description: `What the work is, how to learn it in ${t}, what it pays (${s.pay}), what proof employers want and where to apply in India.`, alternates: { canonical: `${SITE}/${s.k}/` } }; }
const near = (s) => all.filter((x) => x.c === s.c && x.k !== s.k).map((x) => [Math.abs(Math.log(x.w / s.w)) + Math.abs(x.eg - s.eg) * 0.4 + x.r.reduce((a, v, i) => a + Math.abs(v - s.r[i]), 0) * 0.12, x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
export default async function Page({ params }) {
  const { skill } = await params, s = all.find((x) => x.k === skill), d = full[skill];
  return <main className="one">
    <header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a><nav><a href={`${base}/`}>All skills</a></nav></header>
    <section className="lap"><div className="bib big"><Bib s={s} big /></div></section>
    <article className="paper">
      <dl className="facts"><div><dt>Time</dt><dd>{s.wl}</dd></div><div><dt>Cost</dt><dd>{s.col}</dd></div><div><dt>Asks for</dt><dd>{s.e[0].toUpperCase() + s.e.slice(1)}</dd></div></dl>
      <section><h2>What the work is</h2><p>{d.wi}</p><p>{d.ap}</p></section>
      <section><h2>{AI[s.ai][0]}</h2><p>{AI[s.ai][1]}</p></section>
      <section><h2>Learn it</h2><p>{d.how}</p>{d.res.length > 0 && <p className="links">{d.res.map(([n, u]) => <Out key={u} href={u}>{n}</Out>)}</p>}<Videos s={s} kw={d.kw} />{s.co >= 2 && <p className="note">Before you pay an institute, look the course up on the <Out href="https://www.nqr.gov.in">National Qualifications Register</Out>. If it isn’t there, the certificate has no national standing.</p>}</section>
      <section><h2>Prove it</h2><p>{d.pf}</p><p><a className="btn thin" href={`${base}/proof/#new.${s.k}`}>Make a proof page</a></p></section>
      <section><h2>Get the work</h2><p>{d.jb}</p><p>{d.in}</p>{d.fl && <><h3>On your own</h3><p>{d.fl}</p></>}<Jobs s={s} kw={d.kw} /></section>
      <section><h2>Know this first</h2><p>{d.nt}</p></section>
      <section><h2>Close to this</h2><ul className="bibs in">{near(s).map((x) => <li key={x.k}><a className="bib" href={`${base}/${x.k}/`}><Bib s={x} /></a></li>)}</ul></section>
      <p className="end">{LANES[s.c]}. Pay, fees and stipends were checked in August 2026. Confirm them on the official site.</p>
    </article>
    <Begin k={s.k} />
  </main>;
}
