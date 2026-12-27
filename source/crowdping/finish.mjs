// Runs after the build: puts the right address into CrowdPing's own page and tells the offline worker which files to keep.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
const site = process.env.VERCEL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'prathit0.github.io'}` : 'https://prathit0.github.io';
writeFileSync('out/index.html', readFileSync('out/index.html', 'utf8').replaceAll('https://prathit0.github.io/', `${site}/`));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`])).map((f) => f.replace(/^out\//, ''));
const all = walk('out'), pages = all.filter((f) => /^(split|play)(\/[^/]+)?\/index\.html$/.test(f)).map((f) => './' + f.replace('index.html', '')), files = all.filter((f) => /^_next\/static\/.*\.(js|css|woff2)$/.test(f)).map((f) => './' + f);
const rest = [...pages, ...files], id = createHash('sha256').update(rest.join() + readFileSync('out/index.html')).digest('hex').slice(0, 10);
writeFileSync('out/sw.js', readFileSync('out/sw.js', 'utf8').replace('crowdping-BUILD', `crowdping-${id}`).replace('const REST = [];', `const REST = ${JSON.stringify(rest)};`));
console.log(`CrowdPing: ${pages.length} pages and ${files.length} files kept for offline use`);
