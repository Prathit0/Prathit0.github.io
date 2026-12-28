import '@fontsource-variable/jost';
import '@fontsource/limelight/latin-400.css';
import './globals.css';
const title = 'LicenceStack: every paper your Mumbai kitchen needs', description = 'Answer seven questions and see which licences a restaurant, café or cloud kitchen in Mumbai needs. Keep a photo of each on your phone, get a warning before one runs out, and show them all when an inspector comes. Free, no login.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#12392c' };
const early = "try{if(localStorage.licencestack_open)document.documentElement.dataset.open='1'}catch(e){}";
export default function Layout({ children }) { return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>{children}</body></html>; }
