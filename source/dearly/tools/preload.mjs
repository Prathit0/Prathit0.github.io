// After the build: ask the browser for the page's main fonts at once, so the words don't jump when the font arrives.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const want = process.argv.slice(2), out = 'out', media = join(out, '_next/static/media'), files = readdirSync(media);
const fonts = want.map((w) => { const f = files.find((x) => x.startsWith(w) && x.endsWith('.woff2')); if (!f) throw new Error('No font called ' + w); return f; });
let n = 0;
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (e.name !== '_next') walk(p); } else if (e.name.endsWith('.html')) { const t = readFileSync(p, 'utf8'), m = t.match(/<link rel="stylesheet" href="([^"]*?)_next\/static\//); if (!m || t.includes('as="font"')) continue; writeFileSync(p, t.replace(m[0], fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin="" href="${m[1]}_next/static/media/${f}"/>`).join('') + m[0])); n += 1; } } };
walk(out);
console.log(`${fonts.length} fonts asked for early on ${n} pages`);
