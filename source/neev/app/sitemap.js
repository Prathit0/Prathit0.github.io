import { TOPICS } from '../data/topics';
import { SITE } from '../lib/tech';
export const dynamic = 'force-static';
export default function sitemap() { return ['', '/learn', '/speak', '/play', '/sheets', '/tech', '/tech/paths', '/tech/compare', '/tech/words', ...TOPICS.map(t => `/tech/topic/${t.id}`)].map(p => ({ url: SITE + p + '/' })); }
