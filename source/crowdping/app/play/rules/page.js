import Link from 'next/link';
import Rules from '../../../components/Rules';
import { FILTERS, GAMES } from '../../../data/games';
export const metadata = { title: '80 party games and their rules', description: 'Clear rules for 80 house party games. Filter by energy, space, time and number of people.', alternates: { canonical: '/play/rules/' } };
export default function Page() {
  const games = GAMES.map(g => ({ id: g.id, slug: g.slug, t: g.title, c: g.category, s: g.setupInstructions, p: g.panelType, min: g.minPlayers, max: g.maxPlayers, d: g.durationMinutes, tags: g.tags }));
  return <main className="page"><div className="phd"><Link href="/play">Back to the house</Link><h1>The rule book</h1><p>Eighty games that need no phone, or almost nothing.</p></div><div className="bd"><Rules games={games} filters={FILTERS} /></div></main>;
}
