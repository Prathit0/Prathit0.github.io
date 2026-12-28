import Link from 'next/link';
import { TOPICS } from '../../../../data/topics';
import { LEVEL, blocks, category, minutes, short, topic } from '../../../../lib/tech';
import { Depth, Quiz, Steps, Tools } from '../../../../components/tech/Reader';

export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map(t => ({ id: t.id }));
export async function generateMetadata({ params }) {
  const t = topic((await params).id), description = t.summary.length > 155 ? t.summary.slice(0, 155).replace(/\s\S*$/, '') + '…' : t.summary;
  return { title: t.title, description, alternates: { canonical: `/tech/topic/${t.id}/` }, openGraph: { type: 'article', title: t.title, description, images: [`${process.env.NEXT_PUBLIC_SITE}/share.png`] } };
}

const Text = ({ children }) => blocks(children).map((b, i) => b.h ? <h3 key={i}>{b.h}</h3> : <p key={i}>{b.b && <strong>{b.b}: </strong>}{b.p}</p>);

export default async function Topic({ params }) {
  const t = topic((await params).id), at = TOPICS.indexOf(t), next = TOPICS[(at + 1) % TOPICS.length];
  const related = t.relatedTopics.map(topic).filter(Boolean);
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faqs.slice(0, 8).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.slice(0, 600) } })) };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <div className="th"><h1>{t.title}</h1><p className="kid">{t.childSummary}</p><p className="facts"><span>{category(t.category)?.name}</span><span>{LEVEL[t.difficulty]}</span><span>{minutes(t)} minutes</span></p></div>
    <Tools id={t.id} />
    <article className="art">
      <section><Depth names={['Start simple', 'Go deeper', 'Full detail']}><div><Text>{t.beginnerExplanation}</Text></div><div><Text>{t.standardExplanation}</Text></div><div><Text>{t.advancedExplanation}</Text></div></Depth></section>
      <section><h2>The whole idea</h2><p className="key">{t.corePrinciple}</p></section>
      <section><h2>Step by step</h2><Steps steps={t.steps} /></section>
      <section><h2>What it is like</h2><ul className="parts">{t.analogies.map(a => <li key={a.analogy}><h3>{a.analogy}</h3><p>{a.explanation}</p></li>)}</ul></section>
      <section><h2>The parts inside</h2><ul className="parts">{t.components.map(c => <li key={c.name}><h3>{c.name}</h3><p>{c.desc}</p></li>)}</ul></section>
      <section><h2>What people get wrong</h2><ul className="myth">{t.misconceptions.map(m => <li key={m.myth}><b>{m.myth}</b><p>{m.reality}</p></li>)}</ul></section>
      <section className="quizbox"><h2>Test yourself</h2><Quiz qs={t.quiz} /></section>
      <section><h2>{t.faqs.length} questions people ask</h2>{t.faqs.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</section>
      <section><h2>Where you meet it</h2><p style={{ maxWidth: '72ch', fontSize: 18 }}>{t.applications.join('. ')}.</p></section>
      <section><h2>Words to know</h2><dl className="terms">{t.glossary.map(g => <div key={g.term}><dt>{g.term}</dt><dd>{g.def}</dd></div>)}</dl></section>
      <section className="next"><h2>Read next</h2><div className="go">{related.map(r => <Link key={r.id} href={`/tech/topic/${r.id}`} prefetch={false}>{short(r.title)}</Link>)}{!related.includes(next) && <Link href={`/tech/topic/${next.id}`} prefetch={false}>{short(next.title)}</Link>}</div></section>
    </article>
  </>);
}
