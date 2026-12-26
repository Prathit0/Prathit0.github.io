import '@fontsource-variable/gabarito';
import './globals.css';
const title = 'LifePad: your day on one page', description = 'Three small things a day, each one lighting a bulb on your mirror, next to your tasks, money, habits, notes and reminders. Free, no account, and nothing leaves your phone.';
const SITE = 'https://prathit0.github.io/lifepad';
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | LifePad' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: SITE + '/icon.svg', apple: SITE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b4a45' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
