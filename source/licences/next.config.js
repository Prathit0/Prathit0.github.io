// This app's home is https://licencestack.vercel.app. A domain you add to it in Vercel takes over by itself.
const own = process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
const site = `https://${own && !own.endsWith('.vercel.app') ? own : 'licencestack.vercel.app'}`;
// On Vercel it sits at the top of the address. Anywhere else it expects to be in a folder called licences.
const base = process.env.VERCEL ? '' : '/licences';
export default { output: 'export', basePath: base, trailingSlash: true, env: { NEXT_PUBLIC_BASE: base, NEXT_PUBLIC_SITE: site } };
