import '@fontsource/teko/latin-700.css';
import '@fontsource/hind/latin-400.css';
import '@fontsource/hind/latin-600.css';
import './globals.css';
const title = 'Skill to Work: what you can learn in the time you have', description = 'Say how long you can give, what you have passed and what you can spend. See which of 156 skills get you paid in India, follow a weekly plan, make a proof page, and check a job offer for fraud. Free, no login.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | Skill to Work' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#c23f2b' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
