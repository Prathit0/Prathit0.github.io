import '@fontsource/rozha-one/latin-400.css';
import '@fontsource-variable/public-sans';
import '../styles/nav.css';
import { SITE } from '../lib/tech';

const B = process.env.NEXT_PUBLIC_BASE;

export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: 'NEEV', template: '%s | NEEV' }, icons: { icon: B + '/icon.svg', apple: B + '/icon-192.png' }, manifest: B + '/manifest.json' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1c4b9c' };
// Runs before the first paint, so a saved night mode or text size never flashes.
const early = `try{var d=document.documentElement,t=localStorage.getItem('tv_theme')||(localStorage.getItem('neev_theme')==='midnight'?'dark':'');if(t)d.dataset.theme=t;var f=parseInt(localStorage.getItem('tv_fontSize'));if(f)d.style.setProperty('--fs',Math.max(16,f)+'px')}catch(e){}`;
export default function Layout({ children }) { return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>{children}</body></html>; }
