// This app's home is https://neevlearn.vercel.app. A domain you add to it in Vercel takes over by itself.
const own = process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
const site = `https://${own && !own.endsWith('.vercel.app') ? own : 'neevlearn.vercel.app'}`;
// On Vercel it sits at the top of the address. Anywhere else it expects to be in a folder called neev.
const base = process.env.VERCEL ? '' : '/neev';
module.exports = { reactStrictMode: true, output: 'export', basePath: base, trailingSlash: true, env: { NEXT_PUBLIC_BASE: base, NEXT_PUBLIC_SITE: site } };
