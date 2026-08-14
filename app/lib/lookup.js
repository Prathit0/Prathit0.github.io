// ─────────────────────────────────────────────────────────────
// WORD LOOKUP
//
// Assembles everything the word card needs: phonology from the engine,
// Devanagari from the phonemes, the coaching notes for each sound in the
// word, and the meaning from the offline dictionary (falling back to the
// free online dictionary API when the device is connected).
//
// Pronunciation NEVER depends on the network. A word the app has never seen
// still gets full IPA, syllables, stress and Devanagari from the rules.
// ─────────────────────────────────────────────────────────────

import { pronounce } from './g2p.js';
import { toDevanagari } from './devanagari.js';
import { DICTIONARY, KNOWN_NAMES } from './dictionary.js';
import { getPhoneme, PRIORITY_SOUNDS } from './phonemes.js';
import { HETERONYMS } from './lexicon.js';

const apiCache = new Map();

/** Levenshtein distance, for "did you mean?" */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  let cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

let allWordsCache = null;
function allWords() {
  if (!allWordsCache) allWordsCache = [...Object.keys(DICTIONARY), ...Object.keys(KNOWN_NAMES)];
  return allWordsCache;
}

export function findSuggestions(query, maxResults = 4) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const maxDist = q.length <= 4 ? 1 : q.length <= 7 ? 2 : 3;
  const scored = [];
  for (const w of allWords()) {
    if (Math.abs(w.length - q.length) > maxDist) continue;
    const d = levenshtein(q, w);
    if (d > 0 && d <= maxDist) scored.push({ w, d });
  }
  return scored.sort((a, b) => a.d - b.d || a.w.length - b.w.length)
    .slice(0, maxResults).map(x => x.w);
}

export function searchPrefix(query, limit = 8) {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];
  const out = [];
  for (const w of allWords()) {
    if (w.startsWith(q) && w !== q) { out.push(w); if (out.length >= limit) break; }
  }
  return out;
}

// ── The coaching layer ───────────────────────────────────────

/**
 * Which sounds in this word are the ones a Hindi speaker is likely to get
 * wrong, and what should they do about each? This is the "how to pronounce
 * it" content, generated per word rather than written per word.
 */
export function coachingFor(pron) {
  if (!pron) return [];
  const seen = new Set();
  const notes = [];
  for (const p of pron.phonemes) {
    if (seen.has(p)) continue;
    seen.add(p);
    if (!PRIORITY_SOUNDS.includes(p)) continue;
    const info = getPhoneme(p);
    if (!info?.trap) continue;
    notes.push({
      phoneme: p,
      name: info.name,
      deva: info.deva,
      difficulty: info.difficulty ?? 3,
      how: info.how,
      feel: info.feel,
      trap: info.trap,
      minimalPairs: info.minimalPairs || [],
      examples: info.examples || [],
    });
  }
  return notes.sort((a, b) => b.difficulty - a.difficulty);
}

/** A short, plain-language "say it like this" instruction. */
export function howToSay(pron, deva) {
  if (!pron) return null;
  const syls = pron.syllables;
  const stressIdx = pron.stressIndex;

  const beat = syls.map((s, i) => (i === stressIdx ? 'DA' : 'da')).join('-');
  const steps = [];

  if (syls.length > 1) {
    steps.push({
      title: 'Break it into beats',
      body: `${syls.length} syllables: ${beat}. The stress goes on beat ${stressIdx + 1}.`,
    });
    steps.push({
      title: 'Hit the stressed beat',
      body: 'Make it louder, longer and slightly higher in pitch than the others. That one syllable carries the word.',
    });
    const weak = syls.filter((s, i) => i !== stressIdx && (s.nucleus === 'ə' || s.reduced));
    if (weak.length) {
      steps.push({
        title: 'Weaken everything else',
        body: `${weak.length === 1 ? 'One syllable is' : `${weak.length} syllables are`} reduced to a lazy "uh" — barely open your mouth. Do not give them their full spelled vowel.`,
      });
    }
  } else {
    steps.push({ title: 'One beat', body: 'A single syllable — say it as one smooth movement, not sound by sound.' });
  }

  steps.push({
    title: 'Then run it together',
    body: `Say the syllables separately first, then join them at normal speed. Never sound the letters one at a time.`,
  });

  return { beat, steps };
}

// ── Online meanings ──────────────────────────────────────────
async function fetchMeaning(word) {
  if (apiCache.has(word)) return apiCache.get(word);
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (!res.ok) { apiCache.set(word, null); return null; }
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) { apiCache.set(word, null); return null; }

    const entry = data[0];
    const defs = [];
    for (const m of entry.meanings || []) {
      for (const d of m.definitions || []) {
        if (defs.length < 4 && d.definition) defs.push({ type: m.partOfSpeech, def: d.definition, example: d.example || null });
      }
    }
    const result = {
      meaning: defs[0]?.def || null,
      allDefinitions: defs,
      type: entry.meanings?.[0]?.partOfSpeech || 'unknown',
      refIPA: entry.phonetic || entry.phonetics?.find(p => p.text)?.text || null,
      audioUrl: entry.phonetics?.find(p => p.audio)?.audio || null,
      source: 'api',
    };
    apiCache.set(word, result);
    return result;
  } catch {
    return null;
  }
}

// ── Main entry point ─────────────────────────────────────────

/**
 * Look a word up. Pronunciation is always available offline; meaning may
 * arrive later from the network.
 *
 * @param {string} query
 * @param {object} opts { online: boolean }
 */
export async function lookup(query, { online = true } = {}) {
  const raw = String(query || '').trim();
  if (!raw) return null;
  const key = raw.toLowerCase();

  const base = lookupOffline(raw);
  if (!base) return null;

  // If we already have a meaning offline, we are done.
  if (base.meaning || !online) return base;

  const api = await fetchMeaning(key);
  if (!api) return base;

  return {
    ...base,
    meaning: api.meaning,
    allDefinitions: api.allDefinitions,
    type: base.type === 'unknown' ? api.type : base.type,
    refIPA: api.refIPA,
    audioUrl: api.audioUrl,
    meaningSource: 'online',
  };
}

/** The synchronous, always-available part of a lookup. */
export function lookupOffline(query) {
  const raw = String(query || '').trim();
  if (!raw) return null;
  const key = raw.toLowerCase();

  const pron = pronounce(raw);
  if (!pron) return null;

  const deva = toDevanagari(pron);
  const dict = DICTIONARY[key] || KNOWN_NAMES[key] || null;

  return {
    word: raw,
    key,
    // ── Pronunciation (always offline, always available) ──
    pron,
    ipa: pron.ipa,
    ipaFlat: pron.ipaFlat,
    syllables: pron.syllables,
    stressIndex: pron.stressIndex,
    phonemes: pron.phonemes,
    devanagari: deva.text,
    devanagariSyllables: deva.spaced,
    devanagariWarnings: deva.warnings,
    // How confident are we in this pronunciation?
    pronConfidence: pron.source === 'lexicon' ? 'verified'
      : pron.source === 'lexicon+rule' ? 'verified'
      : 'derived',
    pronSource: pron.source,
    // ── Coaching ──
    coaching: coachingFor(pron),
    howTo: howToSay(pron, deva),
    heteronyms: HETERONYMS[key] || null,
    // ── Meaning (offline where we have it) ──
    meaning: dict?.meaning || null,
    hindi: dict?.hindi || null,
    type: dict?.type || 'unknown',
    legacyHindiPron: dict?.hindiPron || null,
    meaningSource: dict ? 'offline' : null,
  };
}

/** Word of the day — stable for a given date, drawn from the challenge set. */
export function wordOfTheDay(pool) {
  const words = pool && pool.length ? pool : Object.keys(DICTIONARY);
  const day = Math.floor(Date.now() / 86400000);
  return words[day % words.length];
}
