export const dynamic = 'force-static';
const b = process.env.NEXT_PUBLIC_BASE;
export default function manifest() { return { name: 'LicenceStack', short_name: 'LicenceStack', description: 'Every paper your Mumbai kitchen needs', start_url: b + '/', scope: b + '/', display: 'standalone', background_color: '#bcd8c3', theme_color: '#12392c', icons: [{ src: b + '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }; }
