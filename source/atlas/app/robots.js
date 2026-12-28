// Search engines may read these pages. Robots that collect text to train AI are asked to stay out. This is a request, not a lock.
export const dynamic = 'force-static';
const AI = ['GPTBot', 'ClaudeBot', 'anthropic-ai', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'Bytespider', 'meta-externalagent', 'FacebookBot', 'Amazonbot', 'cohere-ai', 'cohere-training-data-crawler', 'Diffbot', 'omgili', 'ImagesiftBot', 'Timpibot', 'PerplexityBot'];
export default function robots() { return { rules: [{ userAgent: AI, disallow: '/' }, { userAgent: '*', allow: '/' }], sitemap: `${process.env.NEXT_PUBLIC_SITE}/sitemap.xml` }; }
