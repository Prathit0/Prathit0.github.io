import { ART, PALETTES } from '../lib/art';
// Six die-cut shapes, each inside a 200 by 200 box: [outline, inner edge, top of the picture, its width, code height, land height]
const SHAPES = {
  round: ['M100 4a96 96 0 1 0 0 192a96 96 0 1 0 0-192z', 'M100 14a86 86 0 1 0 0 172a86 86 0 1 0 0-172z', 42, 112, 148, 170],
  box: ['M22 14h156a16 16 0 0 1 16 16v140a16 16 0 0 1-16 16H22a16 16 0 0 1-16-16V30a16 16 0 0 1 16-16z', 'M26 24h148a10 10 0 0 1 10 10v132a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z', 36, 136, 156, 40],
  shield: ['M100 2l82 20c8 2 12 6 12 14v64c0 52-40 82-94 98C46 182 6 152 6 100V36c0-8 4-12 12-14z', 'M100 13l78 19c4 1 6 3 6 7v61c0 45-34 72-84 87-50-15-84-42-84-87V39c0-4 2-6 6-7z', 35, 112, 140, 162],
  hex: ['M52 10h96a14 14 0 0 1 12 7l36 74a18 18 0 0 1 0 18l-36 74a14 14 0 0 1-12 7H52a14 14 0 0 1-12-7L4 109a18 18 0 0 1 0-18l36-74a14 14 0 0 1 12-7z', 'M55 20h90a8 8 0 0 1 7 4l34 70a12 12 0 0 1 0 12l-34 70a8 8 0 0 1-7 4H55a8 8 0 0 1-7-4L14 106a12 12 0 0 1 0-12l34-70a8 8 0 0 1 7-4z', 34, 122, 148, 170],
  tall: ['M40 4h120a30 30 0 0 1 30 30v132a30 30 0 0 1-30 30H40a30 30 0 0 1-30-30V34A30 30 0 0 1 40 4z', 'M44 14h112a24 24 0 0 1 24 24v124a24 24 0 0 1-24 24H44a24 24 0 0 1-24-24V38a24 24 0 0 1 24-24z', 46, 130, 160, 36],
  oval: ['M100 22c56 0 96 32 96 78s-40 78-96 78S4 146 4 100s40-78 96-78z', 'M100 32c50 0 86 28 86 68s-36 68-86 68-86-28-86-68 36-68 86-68z', 42, 108, 144, 0]
};
const ORDER = Object.keys(SHAPES);
export const shapeOf = (id) => ORDER[[...id].reduce((s, c) => (s * 7 + c.charCodeAt(0)) % 997, 3) % ORDER.length];
export default function Sticker({ p, ghost, label }) {
  const [ground, a, b, c, ink] = PALETTES[p.pal], pick = { a, b, c }, [edge, inner, top, w, code, land] = SHAPES[shapeOf(p.id)], k = w / 100;
  if (ghost) return <svg className="sticker ghost" viewBox="0 0 200 200" aria-hidden="true"><path d={edge} /><text x="100" y={code} textAnchor="middle" fontSize="46" fontWeight="900">{p.code}</text><g transform={`translate(${100 - w / 2} ${top}) scale(${k})`}>{ART[p.art].map(([, d], i) => <path key={i} d={d} />)}</g></svg>;
  return <svg className="sticker" viewBox="0 0 200 200" role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}><path d={edge} fill="#fff" /><clipPath id={`c-${p.id}`}><path d={inner} /></clipPath><g clipPath={`url(#c-${p.id})`}><path fill={ground} d="M0 0h200v200H0z" /><g transform={`translate(${100 - w / 2} ${top}) scale(${k})`}>{ART[p.art].map(([f, d], i) => <path key={i} fill={pick[f]} d={d} />)}</g><text x="100" y={code} textAnchor="middle" fill={ink} fontSize="46" fontWeight="900" letterSpacing="-1">{p.code}</text>{land > 0 && <text x="100" y={land} textAnchor="middle" fill={ink} fontSize="13" fontWeight="700">{p.land}</text>}</g></svg>;
}
