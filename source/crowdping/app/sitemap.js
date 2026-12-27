import { GAMES } from '../data/games';
import { PLAY } from '../components/House';
export const dynamic = 'force-static';
export default function sitemap() { return ['/', '/split/', '/play/', '/play/rules/', '/play/hacks/', ...PLAY.map((g) => `/play/${g.id}/`), ...GAMES.filter((g) => g.panelType !== 'adult').map((g) => `/play/rules/${g.slug}/`)].map((p) => ({ url: process.env.NEXT_PUBLIC_SITE + p })); }
