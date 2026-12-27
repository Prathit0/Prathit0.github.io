export const dynamic = 'force-static';
const base = process.env.NEXT_PUBLIC_BASE;
export default function manifest() {
  return {
    name: 'LifePad', short_name: 'LifePad', description: 'One box for tasks, money and notes.', id: `${base}/`, start_url: `${base}/`, scope: `${base}/`, display: 'standalone', background_color: '#0b4a45', theme_color: '#0b4a45',
    icons: [192, 512].map((n) => ({ src: `${base}/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
    // Once installed on Android, LifePad shows up in the Share menu of other apps. The offline worker reads the text on the phone, so it never reaches a server.
    share_target: { action: `${base}/share/`, method: 'POST', enctype: 'multipart/form-data', params: { title: 'title', text: 'text', url: 'url' } },
  };
}
