export const dynamic = 'force-static';
export default function sitemap() { return ['/', '/privacy/'].map((p) => ({ url: process.env.NEXT_PUBLIC_SITE + p })); }
