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

import { pronounce, foldWord } from './g2p.js';
import { toDevanagari } from './devanagari.js';
import { DICTIONARY, KNOWN_NAMES } from './dictionary.js';
import { NAMES } from './names.js';
import { getPhoneme, PRIORITY_SOUNDS } from './phonemes.js';
import { HETERONYMS } from './lexicon.js';
import { findSimilar, spellCheck, homophonesOf, searchPrefix as fuzzyPrefix, buildIndex } from './fuzzy.js';
import { lookupDefinition, collectSynonyms, ensureWordlist } from './dictionaryData.js';

const apiCache = new Map();

export { buildIndex, ensureWordlist };

/** Ranked "did you mean?" candidates, with the reason each one matched. */
export function findSuggestions(query, maxResults = 5) {
  return findSimilar(query, { limit: maxResults });
}

export const searchPrefix = fuzzyPrefix;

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
    // Bound the wait: an unreachable API used to leave this promise pending,
    // which stalled the enrichment step behind it.
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), 4000) : null;
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
      ctl ? { signal: ctl.signal } : undefined,
    ).finally(() => { if (timer) clearTimeout(timer); });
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
    const syn = [];
    for (const m of entry.meanings || []) {
      for (const w of m.synonyms || []) if (!syn.includes(w) && syn.length < 12) syn.push(w);
    }
    const result = {
      meaning: defs[0]?.def || null,
      allDefinitions: defs,
      synonyms: syn,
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
  const key = foldWord(raw);

  const base = lookupOffline(raw);
  if (!base) return null;

  // 1. Curated brand/place gloss or the built-in dictionary — already present.
  //    2. The full offline dictionary (WordNet): 82k words with definitions,
  //    examples and synonyms, fetched as a ~25 KB shard.
  let withDict = base;
  try {
    const senses = await lookupDefinition(key);
    if (senses?.length) {
      const synonyms = collectSynonyms(senses, 12);
      withDict = {
        ...base,
        meaning: base.meaning || senses[0].def,
        allDefinitions: senses.map(s => ({ type: s.pos, def: s.def, example: s.example })),
        synonyms,
        type: base.type === 'unknown' ? senses[0].pos : base.type,
        meaningSource: base.meaningSource || 'dictionary',
        isKnownWord: true,
      };
    }
  } catch { /* offline dictionary is best-effort */ }

  // 3. Only reach for the network if we still have nothing.
  if (withDict.meaning || !online) return withDict;

  const api = await fetchMeaning(key);
  if (!api) return withDict;

  return {
    ...withDict,
    meaning: api.meaning,
    allDefinitions: api.allDefinitions,
    synonyms: withDict.synonyms?.length ? withDict.synonyms : api.synonyms,
    type: withDict.type === 'unknown' ? api.type : withDict.type,
    refIPA: api.refIPA,
    audioUrl: api.audioUrl,
    meaningSource: 'online',
  };
}

/** The synchronous, always-available part of a lookup. */
export function lookupOffline(query) {
  const raw = String(query || '').trim();
  if (!raw) return null;
  const key = foldWord(raw);

  const pron = pronounce(raw);
  if (!pron) return null;

  const deva = toDevanagari(pron);

  // Proper nouns carry origin and common-error data the dictionary does not.
  const nameKey = NAMES[key] ? key : NAMES[key.replace(/\s+/g, '')] ? key.replace(/\s+/g, '') : null;
  const name = nameKey ? NAMES[nameKey] : null;
  const dict = DICTIONARY[key] || KNOWN_NAMES[key] || null;

  // "Did you mean?" — always computed, so a plausible typo is caught even
  // when the rule engine happily produced a pronunciation for the misspelling.
  const similar = findSimilar(raw, { limit: 5 });
  const check = spellCheck(raw, similar);

  return {
    word: raw,
    key,
    // ── Proper-noun data ──
    isName: !!name,
    origin: name?.origin || null,
    category: name?.cat || null,
    commonError: name?.error || null,
    alternates: name?.alt || null,
    // ── Similar words ──
    // `similar` is the full ranked list, used for the "did you mean?" path.
    // `related` is the tighter set worth showing as practice neighbours — a
    // weak match is noise on a word the user spelled correctly.
    similar,
    related: similar.filter(s => s.score >= 0.7 || s.reason === 'identical-sound' || s.reason === 'sound'),
    likelyTypo: check.likelyTypo,
    suggestedCorrection: check.best,
    isKnownWord: !!check.known,
    homophones: homophonesOf(raw),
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
    pronConfidence: ['lexicon', 'names', 'lexicon+rule'].includes(pron.source) ? 'verified' : 'derived',
    pronSource: pron.source,
    // ── Coaching ──
    coaching: coachingFor(pron),
    howTo: howToSay(pron, deva),
    heteronyms: HETERONYMS[key] || null,
    // ── Meaning (offline where we have it) ──
    meaning: name?.gloss || dict?.meaning || null,
    hindi: dict?.hindi || null,
    type: name?.cat || dict?.type || 'unknown',
    legacyHindiPron: dict?.hindiPron || null,
    meaningSource: (name || dict) ? 'offline' : null,
  };
}

/** Word of the day — stable for a given date, drawn from the challenge set. */
export function wordOfTheDay(pool) {
  const words = pool && pool.length ? pool : Object.keys(DICTIONARY);
  const day = Math.floor(Date.now() / 86400000);
  return words[day % words.length];
}
