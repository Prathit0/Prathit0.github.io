export const dynamic = 'force-static';
const b = process.env.NEXT_PUBLIC_BASE;
export default function manifest() { return { name: 'Traveller’s Atlas', short_name: 'Atlas', description: 'Where your days and money can take you', start_url: b + '/', scope: b + '/', display: 'standalone', background_color: '#c0b2f0', theme_color: '#bdaeee', icons: [{ src: b + '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }; }
