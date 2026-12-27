// CrowdPing sits at the top of its address, both at prathit0.github.io and on Vercel.
const site = process.env.VERCEL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'prathit0.github.io'}` : 'https://prathit0.github.io';
export default { output: 'export', trailingSlash: true, env: { NEXT_PUBLIC_SITE: site } };
