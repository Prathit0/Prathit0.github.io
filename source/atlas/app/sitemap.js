import places from '../data/index.json';
export const dynamic = 'force-static';
export default function sitemap() { return ['/', ...places.map((p) => `/${p.id}/`)].map((p) => ({ url: process.env.NEXT_PUBLIC_SITE + p })); }
