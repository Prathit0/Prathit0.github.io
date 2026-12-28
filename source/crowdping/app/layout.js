import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-700.css';
import './globals.css';
import Shell from '../components/Shell';

const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: 'CrowdPing', template: '%s | CrowdPing' }, manifest: '/manifest.webmanifest', icons: { icon: '/icon.svg', apple: '/icon-192.png' }, openGraph: { type: 'website', siteName: 'CrowdPing', images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#170c1f' };
export default function Layout({ children }) { return <html lang="en-IN"><body>{children}<Shell /></body></html>; }
