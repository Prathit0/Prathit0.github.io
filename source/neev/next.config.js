/** @type {import('next').NextConfig} */
// The same code runs in two places: at prathit0.github.io/neev/ and at the top of its own address on Vercel.
const vercel = process.env.VERCEL;
const base = vercel ? '' : '/neev';
const site = vercel ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'prathit0.github.io/neev'}` : `https://prathit0.github.io${base}`;
module.exports = { reactStrictMode: true, output: 'export', basePath: base, trailingSlash: true, env: { NEXT_PUBLIC_BASE: base, NEXT_PUBLIC_SITE: site } };
