import '@fontsource-variable/sofia-sans-semi-condensed';
import './globals.css';
const title = 'UPSC Saathi: the whole syllabus on one sheet', description = 'Darken a bubble when you have read a topic, made notes or revised it. With a timetable, MCQ and answer logs, a study timer and revision reminders. Free, no account, works without internet.';
export const metadata = {
  metadataBase: new URL('https://prathit0.github.io/upsc-saathi/'), title, description, alternates: { canonical: './' },
  openGraph: { type: 'website', title, description, images: ['/share.png'] }, twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: 'UPSC Saathi' }, icons: { icon: '/upsc-saathi/icon.svg', apple: '/upsc-saathi/icon-192.png' }
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#c43d1f' };
const early = `try{if(localStorage.getItem('upsc_dark_mode')==='true')document.documentElement.dataset.theme='dark'}catch(e){}`;
export default function Layout({ children }) {
  return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>{children}</body></html>;
}
