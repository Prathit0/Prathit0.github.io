import { GAMES } from '../data/games';
import { PLAY } from '../components/House';
export const dynamic = 'force-static';
export default function sitemap() { return ['', '/rules', '/hacks', ...PLAY.map(g => `/play/${g.id}`), ...GAMES.filter(g => g.panelType !== 'adult').map(g => `/rules/${g.slug}`)].map(p => ({ url: 'https://prathit0.github.io/house-party-fun' + p + '/' })); }
