import skills from '../data/index.json';
export const dynamic = 'force-static';
export default function sitemap() { return ['/', '/apply/', '/all/', ...skills.map((s) => `/${s.k}/`)].map((p) => ({ url: process.env.NEXT_PUBLIC_SITE + p })); }
