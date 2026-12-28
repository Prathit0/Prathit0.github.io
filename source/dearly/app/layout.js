import '@fontsource/kalam/400.css';
import '@fontsource/tiro-devanagari-hindi/latin-400.css';
import './globals.css';
const title = 'Dearly: write a letter that travels inside a link', description = 'Write a letter by hand, on inland blue paper. Let it open on a date, with a secret word, or when they miss home. Put your photo on the stamp and hide a line in lemon ink. Free, no login, and no copy is kept.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | Dearly' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title: 'A letter for you', description: 'Slit it open.', siteName: 'Dearly', images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#2a4e9f' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
