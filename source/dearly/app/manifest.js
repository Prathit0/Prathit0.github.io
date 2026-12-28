export const dynamic = 'force-static';
const b = process.env.NEXT_PUBLIC_BASE;
export default function manifest() { return { name: 'Dearly', short_name: 'Dearly', description: 'Letters that travel inside a link', start_url: b + '/', scope: b + '/', display: 'standalone', background_color: '#dcdfd8', theme_color: '#2a4e9f', icons: [{ src: b + '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }; }
