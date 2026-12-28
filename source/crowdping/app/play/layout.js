import Link from 'next/link';
export default function Layout({ children }) { return <>{children}<footer className="foot"><nav aria-label="Footer"><Link href="/play">All games</Link><Link href="/play/rules">80 more games</Link><Link href="/play/hacks">Hosting tips</Link></nav><p>Look after each other. Nobody has to drink, answer or do a dare.</p></footer></>; }
