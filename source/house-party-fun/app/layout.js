import '@fontsource/shrikhand/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import './globals.css';
import Link from 'next/link';

const SITE = 'https://prathit0.github.io/house-party-fun';
const title = 'House Party Fun: twelve games, one phone', description = 'Imposter, dumb charades, truth or dare, antakshari, mafia and more. The phone deals, times and keeps score. Free, no sign-up, nothing to install.';
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | House Party Fun' }, description, manifest: SITE + '/manifest.webmanifest', openGraph: { type: 'website', siteName: 'House Party Fun', title, description, images: ['/share.png'] }, twitter: { card: 'summary_large_image' }, alternates: { canonical: './' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#ff5a36' };

export default function Layout({ children }) {
  return <html lang="en-IN"><body>{children}<footer className="foot"><nav aria-label="Footer"><Link href="/">The house</Link><Link href="/rules">80 more games</Link><Link href="/hacks">Hosting tips</Link></nav><p>Look after each other. Nobody has to drink, answer or do a dare.</p></footer></body></html>;
}
