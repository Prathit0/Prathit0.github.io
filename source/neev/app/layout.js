import '@fontsource/rozha-one/latin-400.css';
import '@fontsource-variable/public-sans';
import './tech/tech.css';
import '../styles/nav.css';
import SiteNav from '../components/SiteNav';
import { SITE } from '../lib/tech';

const title = 'How things work', description = '69 technologies explained in plain language, from the fan above you to the satellite above that. Three depths for each one.';
export const metadata = {
  metadataBase: new URL(SITE + '/'), title: { default: title + ' | NEEV', template: '%s | NEEV' }, description,
  openGraph: { type: 'website', siteName: 'NEEV', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' },
  icons: { icon: SITE + '/icon.svg', apple: SITE + '/icon-192.png' }, manifest: SITE + '/manifest.json'
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1c4b9c' };
// Runs before the first paint, so a saved night mode or text size never flashes.
const early = `try{var d=document.documentElement,t=localStorage.getItem('tv_theme')||(localStorage.getItem('neev_theme')==='midnight'?'dark':'');if(t)d.dataset.theme=t;var f=parseInt(localStorage.getItem('tv_fontSize'));if(f)d.style.setProperty('--fs',Math.max(16,f)+'px')}catch(e){}`;
export default function Layout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: early }} /></head>
      <body>
        <a className="skip" href="#main">Skip to the content</a>
        <div className="navwrap"><SiteNav active="tech" colours={false} /></div>
        <main id="main">{children}</main>
        <footer className="foot"><p>Written with the help of AI. If something looks wrong, check it against a second source before you rely on it.</p></footer>
      </body>
    </html>
  );
}
