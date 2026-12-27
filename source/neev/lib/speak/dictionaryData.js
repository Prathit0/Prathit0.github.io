// ─────────────────────────────────────────────────────────────
// THE FULL ENGLISH DICTIONARY (lazy)
//
// Two datasets live in public/ and are fetched on demand:
//
//   wordlist.txt     297,000 words. Membership only — it answers "is this
//                    real English?", which is what stops ordinary words like
//                    "predict" and "imperative" being reported as typos.
//
//   dict/<xx>.json   82,000 words with definitions, examples and synonyms,
//                    sharded on the first two letters so looking a word up
//                    downloads ~25 KB rather than the whole dictionary.
//
// Neither is in the JS bundle, so first paint is unaffected. The word list
// is warmed in the background after mount; shards load per lookup and are
// cached in memory (and by the browser's HTTP cache between visits).
//
// Sources: WordNet 3.0 (Princeton University) for definitions and synonyms;
// an-array-of-english-words (MIT, from SCOWL) for the word list.
// ─────────────────────────────────────────────────────────────

const BASE = `${process.env.NEXT_PUBLIC_BASE}/words`; // where the word lists are served from

// ── Word list: kept as one string + a line index, and binary-searched. ──
// Splitting 297k words into a JS array of strings costs ~12 MB of memory on
// a phone; this keeps it near 4 MB.
let wlText = null;
let wlOffsets = null;
let wlPromise = null;
let wlFailed = false;

function buildOffsets(text) {
  // Count lines first so the typed array is allocated once.
  let n = 1;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  const offs = new Int32Array(n);
  let k = 1;
  offs[0] = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) offs[k++] = i + 1;
  }
  return offs.subarray(0, k);
}

/** Fetch the word list once. Safe to call repeatedly. */
export function ensureWordlist() {
  if (wlPromise) return wlPromise;
  if (typeof fetch === 'undefined') return Promise.resolve(false);

  wlPromise = fetch(`${BASE}/list.txt`)
    .then(r => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
    .then(text => {
      wlText = text;
      wlOffsets = buildOffsets(text);
      return true;
    })
    .catch(() => { wlFailed = true; return false; });

  return wlPromise;
}

export function wordlistReady() { return !!wlOffsets; }
export function wordlistFailed() { return wlFailed; }
export function wordlistSize() { return wlOffsets ? wlOffsets.length : 0; }

function lineAt(i) {
  const start = wlOffsets[i];
  let end = i + 1 < wlOffsets.length ? wlOffsets[i + 1] - 1 : wlText.length;
  // Tolerate CRLF and a trailing newline.
  if (end > start && wlText.charCodeAt(end - 1) === 13) end--;
  return wlText.slice(start, end);
}

/**
 * Is this a real English word?
 * @returns true | false | null — null means "we do not know yet" (the list
 * has not loaded), which callers must NOT treat as "not a word".
 */
export function isRealWord(word) {
  if (!wlOffsets) return null;
  const w = String(word || '').toLowerCase().trim();
  if (!w) return false;

  let lo = 0, hi = wlOffsets.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = lineAt(mid);
    if (v === w) return true;
    if (v < w) lo = mid + 1; else hi = mid - 1;
  }
  return false;
}

// ── Definitions & synonyms ───────────────────────────────────
const shardCache = new Map();     // key → Promise<object>
const MAX_SHARDS = 24;            // keep memory bounded on long sessions

/** Which shard a word lives in. Mirrors scripts/build-dictionary.mjs. */
export function shardKey(word) {
  const w = String(word).toLowerCase();
  const a = /[a-z]/.test(w[0] || '') ? w[0] : '_';
  const b = /[a-z]/.test(w[1] || '') ? w[1] : '_';
  return a + b;
}

function loadShard(key) {
  if (shardCache.has(key)) return shardCache.get(key);
  const p = fetch(`${BASE}/dict/${key}.json`)
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null);
  shardCache.set(key, p);
  // Evict the oldest shard once we hold too many.
  if (shardCache.size > MAX_SHARDS) {
    const oldest = shardCache.keys().next().value;
    if (oldest !== key) shardCache.delete(oldest);
  }
  return p;
}

/**
 * Definitions + synonyms for a word.
 * @returns {Promise<null | Array<{pos, def, example, synonyms}>>}
 */
export async function lookupDefinition(word) {
  const w = String(word || '').toLowerCase().trim();
  if (!/^[a-z][a-z'-]*$/.test(w)) return null;

  const shard = await loadShard(shardKey(w));
  if (!shard) return null;

  let senses = shard[w];

  // Not found directly — try the obvious lemma forms, so "predicted",
  // "predicting" and "predicts" all reach "predict".
  if (!senses) {
    for (const stem of lemmaCandidates(w)) {
      if (shard[stem]) { senses = shard[stem]; break; }
      // A stem may live in a different shard (e.g. "flies" → "fly").
      if (shardKey(stem) !== shardKey(w)) {
        const other = await loadShard(shardKey(stem));
        if (other?.[stem]) { senses = other[stem]; break; }
      }
    }
  }
  if (!senses) return null;

  return senses.map(s => ({
    pos: s.p,
    def: s.d,
    example: s.x || null,
    synonyms: s.s || [],
  }));
}

function lemmaCandidates(w) {
  const out = [];
  const push = (s) => { if (s.length >= 2 && !out.includes(s)) out.push(s); };
  if (w.endsWith('ies') && w.length > 4) push(w.slice(0, -3) + 'y');
  if (w.endsWith('es') && w.length > 3) { push(w.slice(0, -2)); push(w.slice(0, -1)); }
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) push(w.slice(0, -1));
  if (w.endsWith('ing') && w.length > 5) {
    push(w.slice(0, -3)); push(w.slice(0, -3) + 'e');
    if (/([bcdfgklmnprstvz])\1$/.test(w.slice(0, -3))) push(w.slice(0, -4));
  }
  if (w.endsWith('ed') && w.length > 4) {
    push(w.slice(0, -2)); push(w.slice(0, -1));
    if (/([bcdfgklmnprstvz])\1$/.test(w.slice(0, -2))) push(w.slice(0, -3));
    if (w.endsWith('ied')) push(w.slice(0, -3) + 'y');
  }
  if (w.endsWith('er') && w.length > 4) { push(w.slice(0, -2)); push(w.slice(0, -1)); }
  if (w.endsWith('est') && w.length > 5) { push(w.slice(0, -3)); push(w.slice(0, -2)); }
  if (w.endsWith('ly') && w.length > 4) push(w.slice(0, -2));
  return out;
}

/** Synonyms across all senses, de-duplicated, best first. */
export function collectSynonyms(senses, limit = 10) {
  if (!senses) return [];
  const out = [];
  for (const s of senses) {
    for (const syn of s.synonyms || []) {
      if (!out.includes(syn)) out.push(syn);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
