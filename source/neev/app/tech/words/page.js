import Link from 'next/link';
import { TOPICS } from '../../../data/topics';
import { short } from '../../../lib/tech';
export const metadata = { title: 'Words', description: 'Every technical word used here, with a one-line meaning.', alternates: { canonical: '/tech/words' } };
export default function Words() {
  const seen = new Set(), all = TOPICS.flatMap(t => t.glossary.map(g => ({ ...g, t }))).filter(g => { const k = g.term.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.term.localeCompare(b.term, 'en'));
  const by = {}; for (const g of all) { const c = /[a-z]/i.test(g.term[0]) ? g.term[0].toUpperCase() : '#'; (by[c] = by[c] || []).push(g); }
  const letters = Object.keys(by).sort((a, b) => a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b));
  return (<><div className="phead"><h1>{all.length} words, explained</h1><nav className="az" aria-label="Jump to a letter">{letters.map(l => <a key={l} href={`#w-${l === '#' ? 'num' : l}`}>{l === '#' ? '0–9' : l}</a>)}</nav></div>
    <div className="band" style={{ paddingTop: 8 }}>{letters.map(l => <section key={l} id={`w-${l === '#' ? 'num' : l}`} style={{ paddingTop: 28 }}><h2>{l === '#' ? '0–9' : l}</h2><dl className="terms">{by[l].map(g => <div key={g.term}><dt>{g.term}</dt><dd>{g.def} <Link href={`/tech/topic/${g.t.id}`} prefetch={false}>{short(g.t.title)}</Link></dd></div>)}</dl></section>)}</div></>);
}
