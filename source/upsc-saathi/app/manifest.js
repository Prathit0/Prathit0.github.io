export const dynamic = 'force-static';
export default function manifest() {
  return { name: 'UPSC Saathi', short_name: 'UPSC Saathi', description: 'The whole UPSC syllabus on one sheet, with your timetable, practice and revision.', start_url: '/upsc-saathi/', display: 'standalone', background_color: '#ffffff', theme_color: '#c43d1f', icons: [192, 512].map((n) => ({ src: `/upsc-saathi/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })) };
}
