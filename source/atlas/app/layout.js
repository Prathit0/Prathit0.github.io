import '@fontsource/overpass/400.css';
import '@fontsource/overpass/700.css';
import '@fontsource/overpass/900.css';
import './globals.css';
const title = 'Traveller’s Atlas: where your days and money can take you', description = 'Say how many days you have, which month and how much money. See which of 50 places fit from Mumbai, what each one costs, the visa you need, and a checklist with dates. Free, no login, works offline.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | Traveller’s Atlas' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#bdaeee' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
