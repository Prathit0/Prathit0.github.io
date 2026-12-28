import '@fontsource-variable/gabarito';
import './globals.css';
const title = 'LifePad: put it down here', description = 'One box for your whole day. Type or say “call the plumber tomorrow 5pm” or “chai 20”, or paste a bank message, and it files itself. See what is safe to spend today. Free, no account.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | LifePad' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b4a45' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
