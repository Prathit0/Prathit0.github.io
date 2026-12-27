import '@fontsource/martel-sans/400.css';
import '@fontsource/martel-sans/600.css';
import '@fontsource/martel-sans/800.css';
const title = 'Ucharan Helper: say any English word right', description = 'Type any English word and see its sounds in Devanagari, with the loud part drawn bigger. Hear it, then say it into the mic and find out which sound went wrong. Free, made for Hindi speakers.';
export const metadata = {
  metadataBase: new URL('https://prathit0.github.io/ucharan-helper/'), title, description, alternates: { canonical: './' }, manifest: '/ucharan-helper/manifest.json',
  openGraph: { type: 'website', title, description, images: ['/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: '/ucharan-helper/icon.svg', apple: '/ucharan-helper/icon-192.png' }
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1f6b2c' };
export default function RootLayout({ children }) { return <html lang="en-IN"><body>{children}</body></html>; }
