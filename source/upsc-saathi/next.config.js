// The same code runs in two places: at prathit0.github.io/upsc-saathi/ and at the top of its own address on Vercel.
const vercel = process.env.VERCEL;
const base = vercel ? '' : '/upsc-saathi';
const site = vercel ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'prathit0.github.io/upsc-saathi'}` : `https://prathit0.github.io${base}`;
export default { output: 'export', basePath: base, trailingSlash: true, env: { NEXT_PUBLIC_BASE: base, NEXT_PUBLIC_SITE: site } };
