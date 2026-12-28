// ─────────────────────────────────────────────────────────────
// FUZZY WORD MATCHING — "did you mean?"
//
// A plain edit-distance search only catches typos where the LETTERS are
// close. It misses the more common case for a learner: spelling a word the
// way it SOUNDS. "krwasont" shares no trigram at all with "croissant";
// "shedule" is three edits from "schedule"; "nyke" barely resembles "nike".
//
// So this indexes two things for every word in the corpus:
//   1. its spelling
//   2. its PHONEME STRING, produced by the same engine that drives the app
//
// A query is matched against both. That means "krwasont" finds croissant
// through sound even though the letters do not line up, and it also means we
// can tell the user WHY something matched — "spelled similarly" vs "sounds
// almost the same" — which is far more useful than a bare list.
//
// Candidate generation uses trigram inverted indexes over both keys, so a
// search touches a few hundred candidates rather than the whole corpus.
// ─────────────────────────────────────────────────────────────

import { pronounce, foldWord } from './g2p.js';
import { DICTIONARY, KNOWN_NAMES } from './dictionary.js';
import { NAMES } from './names.js';
import { LEXICON } from './lexicon.js';
import { isRealWord, wordlistReady } from './dictionaryData.js';

// ── QWERTY adjacency, so keyboard slips cost less than real changes ──
const NEIGHBOURS = {
  q: 'wa', w: 'qeas', e: 'wrsd', r: 'etdf', t: 'ryfg', y: 'tugh', u: 'yijh',
  i: 'uokj', o: 'iplk', p: 'ol', a: 'qwsz', s: 'awedxz', d: 'serfcx',
  f: 'drtgvc', g: 'ftyhbv', h: 'gyujnb', j: 'huikmn', k: 'jiolm', l: 'kop',
  z: 'asx', x: 'zsdc', c: 'xdfv', v: 'cfgb', b: 'vghn', n: 'bhjm', m: 'njk',
};
function keySubCost(a, b) {
  if (a === b) return 0;
  if (NEIGHBOURS[a]?.includes(b)) return 0.55;   // likely a finger slip
  // Vowels swapped for vowels is a very common spelling error.
  if ('aeiou'.includes(a) && 'aeiou'.includes(b)) return 0.7;
  return 1;
}

/** Damerau-Levenshtein with a weighted substitution cost. */
function editDistance(a, b, weighted = false) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const d = [];
  for (let i = 0; i <= m; i++) { d[i] = new Float64Array(n + 1); d[i][0] = i; }
  for (let j = 0; j <= n; j++) d[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : (weighted ? keySubCost(a[i - 1], b[j - 1]) : 1);
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      // transposition: "recieve" → "receive", "targert" → "target"
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, d[i - 2][j - 2] + 0.8);
      }
      d[i][j] = v;
    }
  }
  return d[m][n];
}

const sim = (a, b, weighted) => {
  const max = Math.max(a.length, b.length);
  return max ? Math.max(0, 1 - editDistance(a, b, weighted) / max) : 0;
};

function trigrams(s) {
  const p = `  ${s} `;
  const out = [];
  for (let i = 0; i < p.length - 2; i++) out.push(p.slice(i, i + 3));
  return out;
}

function sharedPrefix(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

// ── The corpus ───────────────────────────────────────────────
let CORPUS = null;          // [{ word, kind, phon }]
let SPELL_INDEX = null;     // trigram → [corpus index]
let PHON_INDEX = null;
let BY_WORD = null;

/**
 * Build the searchable corpus. Runs once, lazily. Computing phonemes for
 * every entry is the expensive part (~2,800 G2P runs), so callers should
 * warm this in an idle callback rather than on the first keystroke.
 */
export function buildIndex() {
  if (CORPUS) return CORPUS.length;

  const seen = new Set();
  CORPUS = [];
  const add = (word, kind) => {
    const w = foldWord(word);
    if (!w || seen.has(w)) return;
    seen.add(w);
    const p = pronounce(w);
    CORPUS.push({ word: w, display: word, kind, phon: p ? p.phonemes.join('') : '' });
  };

  // Proper nouns first — they take priority as the "kind" label when a word
  // appears in more than one source.
  for (const k of Object.keys(NAMES)) add(k, 'name');
  for (const k of Object.keys(KNOWN_NAMES)) add(k, 'name');
  for (const k of Object.keys(DICTIONARY)) add(k, 'word');
  for (const k of Object.keys(LEXICON)) add(k, 'word');

  SPELL_INDEX = new Map();
  PHON_INDEX = new Map();
  BY_WORD = new Map();

  CORPUS.forEach((e, i) => {
    BY_WORD.set(e.word, e);
    for (const g of trigrams(e.word)) {
      let a = SPELL_INDEX.get(g);
      if (!a) SPELL_INDEX.set(g, a = []);
      a.push(i);
    }
    if (e.phon) {
      for (const g of trigrams(e.phon)) {
        let a = PHON_INDEX.get(g);
        if (!a) PHON_INDEX.set(g, a = []);
        a.push(i);
      }
    }
  });

  return CORPUS.length;
}

export function indexReady() { return !!CORPUS; }
export function corpusSize() { return CORPUS ? CORPUS.length : 0; }

/**
 * Is this a real word?
 *
 * Two tiers. The curated corpus (~2,400 words) is what drives phonetic
 * suggestions; the 297k word list decides whether something is English at
 * all. Using only the small corpus for this was the bug that reported
 * "predict" and "imperative" as misspellings.
 *
 * @returns true | false | null — null means the word list has not loaded, so
 * we genuinely do not know. Callers must not treat null as "not a word".
 */
export function isKnownWord(w) {
  if (!CORPUS) buildIndex();
  const folded = foldWord(w);
  if (BY_WORD.has(folded)) return true;

  const real = isRealWord(folded);
  if (real === true) return true;

  // Inflections: the big list holds most forms, but check the stem too so
  // "predicting" is recognised even if only "predict" is listed.
  if (real === false) {
    const p = pronounce(folded);
    if (p?.word && p.word !== folded && isRealWord(p.word) === true) return true;
    return false;
  }
  return null;   // list not loaded yet
}

function gather(index, grams, cap = 900) {
  const counts = new Map();
  for (const g of grams) {
    const bucket = index.get(g);
    if (!bucket || bucket.length > cap) continue;   // skip ultra-common grams
    for (const i of bucket) counts.set(i, (counts.get(i) || 0) + 1);
  }
  return counts;
}

/**
 * Find words similar to a query.
 *
 * @returns Array<{ word, kind, score, reason, detail }>
 *   reason: 'identical-sound' | 'sound' | 'spelling' | 'prefix'
 */
export function findSimilar(query, { limit = 6, minScore = 0.5, excludeExact = true } = {}) {
  if (!CORPUS) buildIndex();
  const q = foldWord(query);
  if (!q || q.length < 2) return [];

  const qp = pronounce(q);
  const qphon = qp ? qp.phonemes.join('') : '';

  // Candidates from both indexes, plus anything sharing the first two letters.
  const spellHits = gather(SPELL_INDEX, trigrams(q));
  const phonHits = qphon ? gather(PHON_INDEX, trigrams(qphon)) : new Map();

  const candidates = new Set([...spellHits.keys(), ...phonHits.keys()]);
  if (candidates.size < 40) {
    // Sparse query: widen with a prefix scan so we always offer something.
    const pre = q.slice(0, 2);
    CORPUS.forEach((e, i) => { if (e.word.startsWith(pre)) candidates.add(i); });
  }

  const results = [];
  for (const i of candidates) {
    const e = CORPUS[i];
    if (excludeExact && e.word === q) continue;
    // Cheap rejection on wildly different lengths.
    if (Math.abs(e.word.length - q.length) > Math.max(4, q.length * 0.6)) continue;

    const sSpell = sim(q, e.word, true);
    const sPhon = (qphon && e.phon) ? sim(qphon, e.phon, false) : 0;
    const pre = sharedPrefix(q, e.word);
    const sPre = pre / Math.max(q.length, e.word.length);

    // Homophones are the most interesting result of all — flag them.
    const identical = qphon && e.phon && qphon === e.phon;

    // A typo almost never changes the first sound of a word. Agreement on the
    // opening phoneme is the single best signal for separating a real
    // correction ("krwasont" → croissant, both /k/) from a coincidental
    // trigram overlap ("krwasont" → present, /p/).
    const firstPhonSame = qphon && e.phon && qphon[0] === e.phon[0];
    const firstCharSame = q[0] === e.word[0];
    const anchor = (firstPhonSame ? 0.08 : 0) + (firstCharSame ? 0.05 : 0)
      - (!firstPhonSame && !firstCharSame ? 0.10 : 0);

    const base = 0.34 * sSpell + 0.42 * sPhon + 0.10 * sPre
      + 0.14 * Math.max(sSpell, sPhon);

    const score = identical ? 1 : Math.max(0, Math.min(0.99, base + anchor));

    if (score < minScore) continue;

    let reason, detail;
    if (identical) { reason = 'identical-sound'; detail = 'sounds exactly the same'; }
    else if (sPhon > sSpell + 0.12) { reason = 'sound'; detail = 'sounds almost the same'; }
    else if (pre >= 3 && sPre > 0.55) { reason = 'prefix'; detail = 'starts the same way'; }
    else { reason = 'spelling'; detail = 'spelled almost the same'; }

    results.push({ word: e.display || e.word, key: e.word, kind: e.kind, score, reason, detail, sSpell, sPhon });
  }

  results.sort((a, b) => b.score - a.score || a.word.length - b.word.length);
  return results.slice(0, limit);
}

/**
 * How likely is it that the user misspelled this?
 * Returns a confidence 0..1 that the query is NOT a real word, along with
 * the best correction if there is a convincing one.
 */
export function spellCheck(query, similar) {
  if (!CORPUS) buildIndex();
  const q = foldWord(query);
  if (!q) return { likelyTypo: false, best: null };

  // A word is only a candidate typo if we can positively establish it is NOT
  // English. `null` means the 297k word list has not loaded — in that case we
  // stay silent rather than guess, because guessing here is what told users
  // that "predict" and "imperative" were not words.
  const known = isKnownWord(q);
  if (known === true) return { likelyTypo: false, best: null, known: true };
  if (known === null) return { likelyTypo: false, best: null, known: null, undecided: true };

  const best = similar?.[0];
  if (!best) return { likelyTypo: false, best: null, known: false };

  // A single strong candidate, or one that clearly beats the runner-up, is a
  // convincing correction; a cluster of mediocre ones is not.
  const runnerUp = similar[1]?.score ?? 0;
  const convincing = best.score >= 0.72 || (best.score >= 0.56 && best.score - runnerUp >= 0.08);

  return { likelyTypo: convincing, best: convincing ? best : null, known: false };
}

/** Prefix search for the type-ahead. Proper nouns rank first. */
export function searchPrefix(query, limit = 8) {
  if (!CORPUS) buildIndex();
  const q = foldWord(query);
  if (q.length < 2) return [];
  const starts = [], contains = [];
  for (const e of CORPUS) {
    if (e.word === q) continue;
    if (e.word.startsWith(q)) starts.push(e);
    else if (starts.length + contains.length < limit * 4 && e.word.includes(q)) contains.push(e);
    if (starts.length >= limit * 3) break;
  }
  const rank = (a, b) =>
    (b.kind === 'name') - (a.kind === 'name') || a.word.length - b.word.length;
  return [...starts.sort(rank), ...contains.sort(rank)]
    .slice(0, limit)
    .map(e => ({ word: e.display || e.word, kind: e.kind }));
}

/** Words that sound the same but are spelled differently. */
export function homophonesOf(word) {
  if (!CORPUS) buildIndex();
  const q = foldWord(word);
  const p = pronounce(q);
  if (!p) return [];
  const key = p.phonemes.join('');
  if (!key) return [];
  const out = [];
  for (const e of CORPUS) {
    if (e.word !== q && e.phon === key) out.push({ word: e.display || e.word, kind: e.kind });
    if (out.length >= 6) break;
  }
  return out;
}
