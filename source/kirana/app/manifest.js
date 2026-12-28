export const dynamic = 'force-static';
const b = process.env.NEXT_PUBLIC_BASE;
export default function manifest() { return { name: 'Smart Kirana', short_name: 'Kirana', description: 'दुकान की बिक्री, उधार और गल्ले का हिसाब', start_url: b + '/', scope: b + '/', display: 'standalone', background_color: '#ffffff', theme_color: '#ffc72c', lang: 'hi', icons: [{ src: b + '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }; }
