import '@fontsource/mukta/500.css';
import '@fontsource/mukta/700.css';
import '@fontsource/yatra-one';
import './globals.css';
const title = 'Smart Kirana: दुकान का हिसाब, बोलकर', description = 'किराना दुकान की बिक्री, उधार और गल्ले का हिसाब। "रमेश 250 उधार" बोलो या लिखो, हर बिल का UPI QR बनाओ, WhatsApp पर उधार याद दिलाओ। मुफ़्त, बिना लॉगिन, बिना इंटरनेट। Free shop accounts in Hindi and English.';
const SITE = process.env.NEXT_PUBLIC_SITE;
export const metadata = { metadataBase: new URL(SITE + '/'), title: { default: title, template: '%s | Smart Kirana' }, description, alternates: { canonical: SITE + '/' }, openGraph: { type: 'website', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' }, icons: { icon: process.env.NEXT_PUBLIC_BASE + '/icon.svg', apple: process.env.NEXT_PUBLIC_BASE + '/icon-192.png' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffc72c' };
const early = "try{if(localStorage.kirana_open&&!/\\/(pay|dukaan|privacy)\\//.test(location.pathname))document.documentElement.dataset.open='1'}catch(e){}";
export default function Layout({ children }) { return <html lang="hi" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>{children}</body></html>; }
