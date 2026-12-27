export const dynamic = 'force-static';
export default function manifest() {
  return { name: 'UPSC Saathi', short_name: 'UPSC Saathi', description: 'The whole UPSC syllabus on one sheet, with CSAT tests, revision and India\'s world rankings.', start_url: process.env.NEXT_PUBLIC_BASE + '/', display: 'standalone', background_color: '#ffffff', theme_color: '#c43d1f', icons: [192, 512].map((n) => ({ src: `${process.env.NEXT_PUBLIC_BASE}/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })) };
}
