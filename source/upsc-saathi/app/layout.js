import '@fontsource-variable/sofia-sans-semi-condensed';
import './globals.css';
const title = 'UPSC Saathi: the whole syllabus on one sheet', description = 'Darken a bubble when you have read a topic. Take GS and CSAT tests with UPSC marking, find out when your guesses pay, and learn India\'s place in 13 world rankings. Free, no account, works without internet.';
const B = process.env.NEXT_PUBLIC_BASE, SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = {
  metadataBase: new URL(SITE + '/'), title, description, alternates: { canonical: './' },
  openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: 'UPSC Saathi' }, icons: { icon: B + '/icon.svg', apple: B + '/icon-192.png' }
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#c43d1f' };
const early = `try{if(localStorage.getItem('upsc_dark_mode')==='true')document.documentElement.dataset.theme='dark'}catch(e){}`;
export default function Layout({ children }) {
  return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>{children}</body></html>;
}
