// ─────────────────────────────────────────────────────────────
// BUILD THE OFFLINE DICTIONARY
//
// Generates two things into public/:
//
//   wordlist.txt   every word the app should recognise as real English.
//                  Used only for membership ("is this a word?"), which is
//                  what stops ordinary words being flagged as misspellings.
//
//   dict/<a-z>.json  definitions, synonyms and examples, sharded by first
//                  letter so a lookup downloads ~1/26th of the data.
//
// Sources
//   WordNet 3.0 — Princeton University (definitions, synonyms, examples)
//   an-array-of-english-words (MIT, derived from SCOWL) — the word list
//
// Run:  node scripts/build-dictionary.mjs
// Both source packages are devDependencies; the generated output is
// committed so the app has no build-time dependency on them.
// ─────────────────────────────────────────────────────────────

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const OUT = path.resolve('public');
const POS = { n: 'noun', v: 'verb', a: 'adjective', s: 'adjective', r: 'adverb' };

const MAX_SENSES = 2;      // senses kept per word
const MAX_SYNS = 6;        // synonyms kept per sense
const MAX_DEF = 150;       // characters

/**
 * Which shard a word lives in. Must stay in sync with the same function in
 * app/lib/dictionaryData.js.
 */
export function shardKey(word) {
  const w = String(word).toLowerCase();
  const a = /[a-z]/.test(w[0]) ? w[0] : '_';
  const b = /[a-z]/.test(w[1] || '') ? w[1] : '_';
  return a + b;
}

function wnDir() {
  try { return require('wordnet-db').path; }
  catch { throw new Error('wordnet-db not installed — run: npm i -D wordnet-db an-array-of-english-words'); }
}

/** Parse a WordNet data.<pos> file into offset → { words, def, ex }. */
function parseData(dir, file) {
  const map = new Map();
  const text = fs.readFileSync(path.join(dir, file), 'latin1');
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('  ')) continue;      // licence header
    const bar = line.indexOf('|');
    if (bar < 0) continue;

    const head = line.slice(0, bar).trim().split(/\s+/);
    const offset = head[0];
    const ssType = head[2];
    const wCnt = parseInt(head[3], 16);
    if (!offset || !wCnt) continue;

    const words = [];
    for (let i = 0; i < wCnt; i++) {
      const raw = head[4 + i * 2];
      if (!raw) break;
      words.push(raw.replace(/\(.*?\)$/, '').replace(/_/g, ' '));
    }

    // The gloss is "definition; \"example\"; \"example\"".
    const gloss = line.slice(bar + 1).trim();
    const parts = gloss.split(/;\s*(?=")/);
    let def = (parts[0] || '').trim();
    if (def.length > MAX_DEF) def = def.slice(0, MAX_DEF - 1).replace(/\s\S*$/, '') + '…';
    const ex = (parts[1] || '').trim().replace(/^"|"$/g, '') || null;

    map.set(offset + ssType, { words, def, ex });
  }
  return map;
}

/** Parse index.<pos> into lemma → [synset keys], in sense order. */
function parseIndex(dir, file, ssTypes) {
  const out = new Map();
  const text = fs.readFileSync(path.join(dir, file), 'latin1');
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('  ')) continue;
    const f = line.trim().split(/\s+/);
    const lemma = f[0];
    const pos = f[1];
    const synsetCnt = parseInt(f[2], 10);
    const pCnt = parseInt(f[3], 10);
    if (!lemma || !synsetCnt) continue;
    // offsets are the last `synsetCnt` fields
    const offsets = f.slice(f.length - synsetCnt);
    const keys = offsets.map(o => ({ o, pos, ssTypes }));
    out.set(lemma, (out.get(lemma) || []).concat(keys));
  }
  return out;
}

function build() {
  const dir = wnDir();
  console.log('WordNet:', dir);

  // ── definitions ──
  const data = new Map();
  for (const [file, types] of [['data.noun', ['n']], ['data.verb', ['v']], ['data.adj', ['a', 's']], ['data.adv', ['r']]]) {
    const m = parseData(dir, file);
    for (const [k, v] of m) data.set(k, v);
    console.log(`  ${file}: ${m.size} synsets`);
  }

  const entries = new Map();   // lemma → [{pos, def, ex, syns}]
  for (const [file, ssTypes] of [['index.noun', ['n']], ['index.verb', ['v']], ['index.adj', ['a', 's']], ['index.adv', ['r']]]) {
    const idx = parseIndex(dir, file, ssTypes);
    for (const [lemma, keys] of idx) {
      const word = lemma.replace(/_/g, ' ').toLowerCase();
      // Single words only. Multi-word noun phrases ("capital of the united
      // states") are most of WordNet's bulk and least of a pronunciation
      // app's value.
      if (!/^[a-z][a-z'-]*$/.test(word) || word.length < 2) continue;
      const list = entries.get(word) || [];
      for (const { o } of keys) {
        if (list.length >= MAX_SENSES) break;
        let syn = null;
        for (const t of ssTypes) { syn = data.get(o + t); if (syn) break; }
        if (!syn) continue;
        const syns = syn.words
          .map(w => w.toLowerCase())
          .filter(w => w !== word && /^[a-z][a-z' -]*$/.test(w))
          .slice(0, MAX_SYNS);
        list.push({
          p: POS[ssTypes[0]] || 'word',
          d: syn.def,
          ...(syn.ex ? { x: syn.ex } : {}),
          ...(syns.length ? { s: syns } : {}),
        });
      }
      if (list.length) entries.set(word, list);
    }
    console.log(`  ${file}: ${idx.size} lemmas`);
  }
  console.log(`entries with definitions: ${entries.size}`);

  // ── shard by first letter ──
  const dictDir = path.join(OUT, 'dict');
  fs.rmSync(dictDir, { recursive: true, force: true });
  fs.mkdirSync(dictDir, { recursive: true });

  // Shard on the first TWO letters. One-letter shards peaked at 1.4 MB, which
  // is far too much to download to define a single word on a phone; two
  // letters gives ~30 KB files, so a lookup fetches almost nothing and the
  // HTTP cache keeps it.
  const shards = new Map();
  for (const [word, senses] of entries) {
    const key = shardKey(word);
    if (!shards.has(key)) shards.set(key, {});
    shards.get(key)[word] = senses;
  }

  let total = 0, biggest = 0, biggestKey = '';
  const manifest = {};
  for (const [key, obj] of [...shards].sort()) {
    const json = JSON.stringify(obj);
    fs.writeFileSync(path.join(dictDir, `${key}.json`), json);
    manifest[key] = Object.keys(obj).length;
    total += json.length;
    if (json.length > biggest) { biggest = json.length; biggestKey = key; }
  }
  fs.writeFileSync(path.join(dictDir, 'manifest.json'), JSON.stringify(manifest));
  console.log(`dictionary: ${(total / 1024 / 1024).toFixed(1)} MB across ${shards.size} shards`);
  console.log(`  average shard ${(total / shards.size / 1024).toFixed(0)} KB, largest ${biggestKey} at ${(biggest / 1024).toFixed(0)} KB`);

  // ── membership word list ──
  let extra = [];
  try { extra = require('an-array-of-english-words'); } catch { console.log('  (an-array-of-english-words missing — using WordNet lemmas only)'); }

  const words = new Set();
  for (const w of entries.keys()) if (!w.includes(' ')) words.add(w);
  for (const w of extra) {
    const s = String(w).toLowerCase();
    if (/^[a-z]{2,}$/.test(s)) words.add(s);
  }
  const sorted = [...words].sort();
  fs.writeFileSync(path.join(OUT, 'wordlist.txt'), sorted.join('\n'));
  console.log(`wordlist.txt: ${sorted.length} words, ${(sorted.join('\n').length / 1024 / 1024).toFixed(1)} MB`);
}

build();
