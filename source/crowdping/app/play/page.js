import Link from 'next/link';
import House from '../../components/House';
import Rooms from '../../components/Rooms';
export const metadata = { title: 'Party games', description: 'Imposter, dumb charades, truth or dare, antakshari, mafia and more on one phone. It deals, times and keeps score, and works without a network.', alternates: { canonical: '/play/' } };
export default function Page() {
  return <><Rooms at="play" /><main className="home"><div><h1>Twelve games. One phone.</h1><p>Knock on a window. The phone deals the cards, runs the clock and keeps the score.</p><p className="more"><Link href="/play/rules">80 more games, no phone needed</Link><Link href="/play/hacks">Hosting tips</Link></p></div><House /></main></>;
}
