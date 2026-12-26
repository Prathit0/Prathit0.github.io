import Link from 'next/link';
import House from '../components/House';
export default function Home() {
  return <main className="home"><div><h1>Twelve games. One phone.</h1><p>Knock on a window. The phone deals the cards, runs the clock and keeps the score.</p><p className="more"><Link href="/rules">80 more games, no phone needed</Link><Link href="/hacks">Hosting tips</Link></p></div><House /></main>;
}
