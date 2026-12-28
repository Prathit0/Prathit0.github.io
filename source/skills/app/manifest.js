export const dynamic = 'force-static';
const b = process.env.NEXT_PUBLIC_BASE;
export default function manifest() { return { name: 'Skill to Work', short_name: 'Skill to Work', description: 'What you can learn in the time you have', start_url: b + '/', scope: b + '/', display: 'standalone', background_color: '#c23f2b', theme_color: '#c23f2b', icons: [{ src: b + '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: b + '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }; }
