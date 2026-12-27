import { TOPICS } from '../data/topics';
import { CATEGORIES } from '../data/categories';

export const SITE = 'https://prathit0.github.io/neev';

export const short = t => t.replace(/^How (the )?/, '').replace(/ Works?$/, '').replace(/^./, c => c.toUpperCase());
export const minutes = t => parseInt(t.readTime, 10) || 15;
export const topic = id => TOPICS.find(t => t.id === id);
export const category = id => CATEGORIES.find(c => c.id === id);
export const LEVEL = { beginner: 'Easy start', intermediate: 'Some basics help', advanced: 'Deep end' };

// The light list that the home page and the search use. The long text stays on each topic's own page.
export const INDEX = TOPICS.map(t => ({ id: t.id, name: short(t.title), cat: t.category, level: t.difficulty, min: minutes(t), line: t.childSummary.split(/(?<=[.!?])\s/)[0].slice(0, 170), words: t.glossary.map(g => g.term).join(' ').slice(0, 400) }));

// Headings in the text are typed in capitals. This gives them normal letters,
// copying the way each word is written in the body text (so UPI stays UPI and India stays India).
function casing(body) {
  const seen = new Map();
  for (const w of body.match(/[A-Za-z][A-Za-z0-9]*/g) || []) {
    const k = w.toLowerCase(); if (!seen.has(k)) seen.set(k, new Map());
    const m = seen.get(k); m.set(w, (m.get(w) || 0) + 1);
  }
  return w => {
    const m = seen.get(w.toLowerCase()); if (!m) return w.length < 4 && !/[AEIOU]/.test(w) ? w : w.toLowerCase();
    const low = w.toLowerCase(), top = [...m].sort((a, b) => b[1] - a[1])[0];
    // Prefer small letters whenever the text uses them, unless the other spelling is far more common (AI, UPI).
    return m.has(low) && (low.length > 5 || top[1] < 4 * m.get(low)) ? low : top[0] === low.toUpperCase() && low.length > 6 ? low : top[0];
  };
}
const isHead = l => l.length < 110 && /[A-Z]{3}/.test(l) && (l.match(/[a-z]/g) || []).length < (l.match(/[A-Z]/g) || []).length * 0.35;
export function blocks(text) {
  const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const fix = casing(lines.filter(l => !isHead(l)).join(' '));
  return lines.map(l => {
    if (isHead(l)) return { h: l.replace(/[A-Za-z][A-Za-z0-9]*/g, fix).replace(/\s+[—–]\s+/g, ': ').replace(/^./, c => c.toUpperCase()) };
    const m = l.match(/^([A-Z0-9][^.:?!]{2,70}):\s+(.+)$/s);
    return m ? { b: m[1], p: m[2] } : { p: l };
  });
}
