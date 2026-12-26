export const dynamic = 'force-static';
export default function manifest() {
  return { name: 'LifePad', short_name: 'LifePad', description: 'Three small things a day, next to your tasks, money, habits and notes.', start_url: '/lifepad/', display: 'standalone', background_color: '#0b4a45', theme_color: '#0b4a45', icons: [192, 512].map((n) => ({ src: `/lifepad/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) };
}
