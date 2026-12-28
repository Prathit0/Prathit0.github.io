// This app's home is https://crowdping.vercel.app. A domain you add to it in Vercel takes over by itself.
const own = process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
const site = `https://${own && !own.endsWith('.vercel.app') ? own : 'crowdping.vercel.app'}`;
export default { output: 'export', trailingSlash: true, env: { NEXT_PUBLIC_SITE: site } };
