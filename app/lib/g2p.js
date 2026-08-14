// ─────────────────────────────────────────────────────────────
// GRAPHEME-TO-PHONEME ENGINE
//
// Turns English spelling into a phoneme sequence, then syllabifies it and
// assigns stress, then reduces unstressed vowels to schwa.
//
// Pipeline:
//   word → lexicon lookup (exact)
//        → morphological strip (-s, -ed, -ing, -ly, ...) + lexicon
//        → context-sensitive letter-to-sound rules
//        → syllabification (maximal onset principle)
//        → stress assignment (suffix-driven, then default by shape)
//        → vowel reduction in unstressed syllables
// ─────────────────────────────────────────────────────────────

import { LEXICON, HETERONYMS } from './lexicon.js';
import { NAME_IPA } from './names.js';

/**
 * Fold accents and typographic punctuation so users can type names the easy
 * way: "Hermès" → hermes, "jalapeño" → jalapeno, "Škoda" → skoda,
 * "L'Oréal" → loreal, "Moët" → moet.
 */
export function foldWord(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')   // strip combining accents
    .replace(/[ØøŁł]/g, m => ({ 'Ø': 'O', 'ø': 'o', 'Ł': 'L', 'ł': 'l' }[m]))
    .replace(/[Ææ]/g, 'ae').replace(/[Œœ]/g, 'oe').replace(/[ß]/g, 'ss')
    .toLowerCase()
    .replace(/['’`]/g, '')             // L'Oréal → loreal, McDonald's → mcdonalds
    .replace(/[&]/g, ' ')              // Dolce & Gabbana → dolce gabbana
    .replace(/[._,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Look a whole string up in the curated lexicons, trying spacing variants. */
function lookupCurated(key) {
  const variants = [key, key.replace(/[\s-]+/g, ''), key.replace(/[\s-]+/g, ' '), key.replace(/-/g, ' ')];
  for (const v of variants) {
    if (LEXICON[v]) return { ipa: LEXICON[v], from: 'lexicon' };
    if (NAME_IPA[v]) return { ipa: NAME_IPA[v], from: 'names' };
  }
  return null;
}

// ── IPA parsing ──────────────────────────────────────────────
const MULTI_CHAR = ['tʃ', 'dʒ', 'eɪ', 'aɪ', 'aʊ', 'ɔɪ', 'oʊ', 'ɪə', 'eə', 'ʊə', 'əʊ'];
const VOWEL_SET = new Set(['i', 'ɪ', 'eɪ', 'ɛ', 'æ', 'ɑ', 'ɔ', 'oʊ', 'ʊ', 'u', 'ʌ', 'ə', 'ɝ', 'aɪ', 'aʊ', 'ɔɪ', 'ɚ', 'ɜ', 'ɒ', 'əʊ']);

// Normalise RP/alternative notations onto our GA-based inventory.
const NORMALISE = { 'ɜ': 'ɝ', 'ɚ': 'ɝ', 'ɒ': 'ɑ', 'e': 'ɛ', 'əʊ': 'oʊ', 'ɹ': 'r', 'ɡ': 'ɡ', 'g': 'ɡ' };

export function isVowel(p) {
  return VOWEL_SET.has(p);
}

/** Split an IPA string into individual phoneme tokens. */
export function tokenizeIPA(str) {
  const out = [];
  let i = 0;
  const s = str.replace(/[ːˈˌ.\s\/\[\]]/g, '');
  while (i < s.length) {
    let hit = null;
    for (const m of MULTI_CHAR) {
      if (s.startsWith(m, i)) { hit = m; break; }
    }
    const raw = hit || s[i];
    i += raw.length;
    const p = NORMALISE[raw] !== undefined ? NORMALISE[raw] : raw;
    if (p) out.push(p);
  }
  return out;
}

/**
 * Parse a lexicon IPA string (with . syllable breaks and ˈ ˌ stress marks)
 * into structured syllables.
 */
export function parseLexEntry(ipa) {
  const chunks = ipa.split('.');
  const syllables = [];
  for (const chunk of chunks) {
    let stress = 0;
    let body = chunk;
    if (body.startsWith('ˈ')) { stress = 1; body = body.slice(1); }
    else if (body.startsWith('ˌ')) { stress = 2; body = body.slice(1); }
    const phonemes = tokenizeIPA(body);
    const nucleusIdx = phonemes.findIndex(isVowel);
    if (nucleusIdx === -1) {
      // Syllabic consonant (rare) — attach to previous syllable.
      if (syllables.length) syllables[syllables.length - 1].coda.push(...phonemes);
      continue;
    }
    syllables.push({
      onset: phonemes.slice(0, nucleusIdx),
      nucleus: phonemes[nucleusIdx],
      coda: phonemes.slice(nucleusIdx + 1),
      stress,
    });
  }
  // A single-syllable word is always stressed.
  if (syllables.length === 1) syllables[0].stress = 1;
  else if (syllables.length && !syllables.some(s => s.stress === 1)) syllables[0].stress = 1;
  return syllables;
}

// ── Letter classes for rule contexts ─────────────────────────
const C = '[bcdfghjklmnpqrstvwxz]';
const V = '[aeiouy]';

function rx(src, anchor) {
  if (src === null || src === undefined || src === '') return null;
  const expanded = src.replace(/C/g, C).replace(/V/g, V);
  return new RegExp(anchor === 'left' ? expanded + '$' : '^' + expanded);
}

/**
 * Rules are [grapheme, leftContext, rightContext, phonemes].
 * Left context is matched against the letters already consumed (anchored at
 * the end); right context against the letters still to come (anchored at the
 * start). '$' in a right context means end of word.
 * Longer graphemes and more specific contexts must come first.
 */
const RAW_RULES = [
  // ══ MULTI-LETTER SUFFIX PATTERNS ══
  ['ough', '', '$', ['ʌ', 'f']],              // enough, tough  (overridden by lexicon mostly)
  ['ought', '', '', ['ɔ', 't']],
  ['aught', '', '', ['ɔ', 't']],
  ['eigh', '', 't', ['eɪ']],
  ['eigh', '', '', ['eɪ']],
  ['igh', '', '', ['aɪ']],

  ['tion', '', '$', ['ʃ', 'ə', 'n']],
  ['tions', '', '$', ['ʃ', 'ə', 'n', 'z']],
  ['ssion', '', '$', ['ʃ', 'ə', 'n']],
  ['sion', 'V', '$', ['ʒ', 'ə', 'n']],
  ['sion', '', '$', ['ʃ', 'ə', 'n']],
  ['cian', '', '$', ['ʃ', 'ə', 'n']],
  ['tial', '', '$', ['ʃ', 'ə', 'l']],
  ['cial', '', '$', ['ʃ', 'ə', 'l']],
  ['tious', '', '$', ['ʃ', 'ə', 's']],
  ['cious', '', '$', ['ʃ', 'ə', 's']],
  ['geous', '', '$', ['dʒ', 'ə', 's']],
  ['gious', '', '$', ['dʒ', 'ə', 's']],
  // "-ive" is /ɪv/ as a suffix (active, positive, imperative) but /aɪv/ in the
  // monosyllables (five, drive, hive). Match the suffix shapes explicitly and
  // leave bare "-ive" to the magic-e rule.
  ['ative', '', '$', ['ə', 't', 'ɪ', 'v']],
  ['itive', '', '$', ['ɪ', 't', 'ɪ', 'v']],
  ['sive', '', '$', ['s', 'ɪ', 'v']],
  ['tive', '', '$', ['t', 'ɪ', 'v']],
  ['ture', '', '$', ['tʃ', 'ɝ']],
  ['tures', '', '$', ['tʃ', 'ɝ', 'z']],
  ['sure', 'V', '$', ['ʒ', 'ɝ']],
  ['sure', '', '$', ['ʃ', 'ɝ']],
  ['ciate', '', '$', ['ʃ', 'i', 'eɪ', 't']],
  ['tiate', '', '$', ['ʃ', 'i', 'eɪ', 't']],
  ['cient', '', '$', ['ʃ', 'ə', 'n', 't']],
  ['tient', '', '$', ['ʃ', 'ə', 'n', 't']],
  ['ceous', '', '$', ['ʃ', 'ə', 's']],

  // ══ CONSONANT DIGRAPHS & CLUSTERS ══
  ['tch', '', '', ['tʃ']],
  ['dge', '', '', ['dʒ']],
  ['cch', '', '', ['k']],                     // gnocchi, macchiato, zucchini
  ['sch', '', '^', ['s', 'k']],
  ['sch', '', '', ['ʃ']],
  ['ch', '', '', ['tʃ']],
  ['sh', '', '', ['ʃ']],
  ['ph', '', '', ['f']],
  ['th', '', '', ['θ']],
  ['wh', '', 'o', ['h']],                     // who, whose, whole
  ['wh', '', '', ['w']],
  ['gh', '^', '', ['ɡ']],                     // ghost
  ['gh', 'V', '$', []],                       // through, though (silent)
  ['gh', 'V', 't', []],                       // light, night
  ['gh', '', '', ['ɡ']],
  ['ck', '', '', ['k']],
  ['ng', '', '$', ['ŋ']],
  ['ng', '', 'C', ['ŋ']],
  ['ngu', '', 'V', ['ŋ', 'ɡ', 'w']],          // language, anguish
  ['ng', '', 'e$', ['n', 'dʒ']],              // change, range
  ['ng', '', '', ['ŋ', 'ɡ']],                 // finger, hungry
  ['nk', '', '', ['ŋ', 'k']],
  ['qu', '', '', ['k', 'w']],
  ['kn', '^', '', ['n']],
  ['gn', '^', '', ['n']],
  ['gn', '', '$', ['n']],
  ['pn', '^', '', ['n']],
  ['ps', '^', '', ['s']],
  ['pt', '^', '', ['t']],
  ['wr', '^', '', ['r']],
  ['rh', '^', '', ['r']],
  ['mb', '', '$', ['m']],
  ['mn', '', '$', ['m']],
  ['stle', '', '$', ['s', 'ə', 'l']],         // castle, whistle
  ['sten', '', '$', ['s', 'ə', 'n']],         // listen, fasten
  ['scle', '', '$', ['s', 'ə', 'l']],         // muscle
  ['sc', '', '[eiy]', ['s']],                 // science, scene
  ['sc', '', '', ['s', 'k']],
  ['x', '^', '', ['z']],                      // xylophone
  ['x', '', '', ['k', 's']],
  ['le', 'C', '$', ['ə', 'l']],               // table, little, simple
  ['les', 'C', '$', ['ə', 'l', 'z']],         // tables, bottles

  // ══ DOUBLED CONSONANTS ══ (collapse to a single sound)
  ['bb', '', '', ['b']],
  ['cc', '', '[eiy]', ['k', 's']],            // accept, success
  ['cc', '', '', ['k']],                      // soccer, account
  ['dd', '', '', ['d']],
  ['ff', '', '', ['f']],
  ['gg', '', '[eiy]', ['dʒ']],                // suggest, exaggerate
  ['gg', '', '', ['ɡ']],                      // bigger, egg
  ['ll', '', '', ['l']],
  ['mm', '', '', ['m']],
  ['nn', '', '', ['n']],
  ['pp', '', '', ['p']],
  ['rr', '', '', ['r']],
  ['ss', '', '', ['s']],
  ['tt', '', '', ['t']],
  ['zz', '', '', ['z']],

  // ══ VOWEL DIGRAPHS ══
  ['eau', '', '', ['oʊ']],                    // beau, bureau
  ['ieu', '', '', ['u']],
  ['our', '', '$', ['ɝ']],                    // colour, honour (also "hour" — lexicon)
  ['ough', '', '', ['ʌ', 'f']],

  ['air', '', '', ['ɛ', 'r']],
  ['are', '', '$', ['ɛ', 'r']],
  ['ear', '', '$', ['ɪ', 'r']],
  ['eer', '', '', ['ɪ', 'r']],
  ['ere', '', '$', ['ɪ', 'r']],
  ['ire', '', '$', ['aɪ', 'r']],
  ['ure', '', '$', ['j', 'ʊ', 'r']],
  ['oor', '', '', ['ɔ', 'r']],
  ['oar', '', '', ['ɔ', 'r']],
  ['our', '', '', ['aʊ', 'r']],
  ['oul', '', 'd', ['ʊ']],                    // could, would, should
  ['augh', '', '', ['ɔ']],

  ['ar', 'w', 'C', ['ɔ', 'r']],               // war, warm, ward (not wary/ware)
  ['ar', '', '', ['ɑ', 'r']],
  ['or', 'w', '', ['ɝ']],                     // word, work, world
  ['or', '', '$', ['ɝ']],                     // doctor, actor (reduced later)
  ['or', '', '', ['ɔ', 'r']],
  // "er" before a vowel is /ɛr/, not the r-coloured /ɝ/: imperative, generate,
  // America, period, very. The r belongs to the NEXT syllable there.
  ['er', '', 'V', ['ɛ', 'r']],
  ['er', '', '', ['ɝ']],
  ['ir', '', '', ['ɝ']],
  ['ur', '', '', ['ɝ']],
  ['yr', '', '', ['ɝ']],

  ['ee', '', '', ['i']],
  ['ea', '', 'r', ['ɪ']],                     // hear, near, year
  ['ea', '', '', ['i']],
  ['ie', '', '$', ['i']],                     // movie, cookie
  ['ie', '', 'C', ['i']],                     // field, believe
  ['ei', 'c', '', ['i']],                     // receive, ceiling
  ['ei', '', '', ['eɪ']],                     // vein, eight
  ['ey', '', '$', ['i']],                     // key, money
  ['ey', '', '', ['eɪ']],
  ['ai', '', '', ['eɪ']],
  ['ay', '', '', ['eɪ']],
  ['oa', '', '', ['oʊ']],
  ['oe', '', '$', ['oʊ']],
  ['oo', '', 'k', ['ʊ']],                     // book, look, took
  ['oo', '', 'd$', ['ʊ']],                    // good, wood, stood
  ['oo', '', '', ['u']],
  ['ou', '', '$', ['u']],                     // you, through
  ['ou', '', 'ght', ['ɔ']],
  ['ou', '', '', ['aʊ']],
  ['ow', '', '$', ['oʊ']],                    // know, show, slow
  ['ow', '', 'C', ['aʊ']],                    // down, town, crowd
  ['ow', '', '', ['oʊ']],
  ['oi', '', '', ['ɔɪ']],
  ['oy', '', '', ['ɔɪ']],
  ['au', '', '', ['ɔ']],
  ['aw', '', '', ['ɔ']],
  ['ew', '', '', ['u']],
  ['ue', '', '$', ['u']],
  ['ui', '', '', ['u']],
  ['uy', '', '', ['aɪ']],

  // ══ SINGLE VOWELS ══
  // Open syllable before a Latinate suffix: nation, motion, solution.
  ['a', '', 'tion', ['eɪ']],
  ['a', '', 'tial', ['eɪ']],
  ['a', '', 'sion', ['eɪ']],
  ['o', '', 'tion', ['oʊ']],
  ['u', '', 'tion', ['u']],
  ['u', '', 'sion', ['u']],
  ['e', '', 'tion', ['i']],

  // Magic-e: vowel + one/two consonants + silent e at the end.
  ['a', '', 'nge$', ['eɪ']],
  ['a', '', '[^aeiou]{1,2}e$', ['eɪ']],
  ['a', '', '[^aeiou]{1,2}es$', ['eɪ']],
  ['a', '', '[^aeiou]{1,2}ed$', ['eɪ']],
  ['a', '', 'l[lktf]', ['ɔ']],                // all, talk, salt, half
  ['a', 'w', '[^aeiou]', ['ɑ']],              // want, watch, wash
  ['a', '', 'ss$', ['æ']],
  ['a', '', 'th$', ['æ']],
  ['a', '', '$', ['ə']],                      // sofa, banana, comma
  ['a', '', '', ['æ']],

  ['e', 'C', '$', []],                        // silent final e
  ['e', '', '[^aeiou]{1,2}e$', ['i']],        // these, complete
  ['e', '', '$', ['i']],                      // he, me, be, the
  ['e', '', '', ['ɛ']],

  ['i', '', 'nd$', ['aɪ']],                   // find, kind, mind, behind
  ['i', '', 'ld$', ['aɪ']],                   // mild, child, wild
  ['i', '', 'gn$', ['aɪ']],                   // sign, design
  ['i', '', '[^aeiou]{1,2}e$', ['aɪ']],       // time, life, write
  ['i', '', '[^aeiou]{1,2}es$', ['aɪ']],
  ['i', '', 'on$', ['ɪ']],
  ['i', '', '$', ['aɪ']],                     // hi, ski (rare)
  ['i', '', '', ['ɪ']],

  ['o', '', 'ld$', ['oʊ']],                   // old, cold, gold
  ['o', '', 'st$', ['oʊ']],                   // most, post, host
  ['o', '', 'ng', ['ɔ']],                     // long, song, strong, wrong
  ['o', '', 'ss$', ['ɔ']],                    // loss, boss, across
  ['o', '', 'll', ['oʊ']],                    // roll, poll, follow
  ['o', '', '[^aeiou]{1,2}e$', ['oʊ']],       // note, home, close
  ['o', '', '[^aeiou]{1,2}es$', ['oʊ']],
  ['o', '', '$', ['oʊ']],                     // go, no, so, hello
  ['o', '', 'ther', ['ʌ']],                   // other, mother, brother
  ['o', '', 'n[ey]', ['ʌ']],                  // money, honey, one
  ['o', '', '', ['ɑ']],

  ['u', '', '[^aeiou]{1,2}e$', ['u']],        // rule, June, use
  ['u', '[bcdfgklmnpstv]', 'te$', ['j', 'u']],// cute, mute, minute
  ['u', '', 'sh$', ['ʊ']],                    // push, bush
  ['u', 'p', 'll', ['ʊ']],                    // pull, full
  ['u', 'f', 'll', ['ʊ']],
  ['u', '', 't$', ['ʌ']],                     // but, cut, hut
  ['u', '', '', ['ʌ']],

  ['y', '^', 'V', ['j']],                     // yes, you, yellow
  ['y', '', '$', ['i']],                      // happy, city, only
  ['y', '', '[^aeiou]{1,2}e$', ['aɪ']],       // type, style
  ['y', 'C', 'C', ['ɪ']],                     // system, gym, myth
  ['y', '', '', ['aɪ']],                      // my, try, cycle

  // ══ SINGLE CONSONANTS ══
  ['c', '', '[eiy]', ['s']],
  ['c', '', '', ['k']],
  ['g', '', '[eiy]', ['dʒ']],
  ['g', '', '', ['ɡ']],
  // "s" between a vowel and a silent final e is normally /z/:
  // rose, nose, close, those, please, choose, use, wise, noise, cause.
  // The /s/ exceptions (case, base, house, loose, …) live in the lexicon.
  ['s', 'V', 'e$', ['z']],
  ['s', 'V', 'es$', ['z']],
  // Note: final -s voicing (dogs /z/ vs cats /s/) is handled morphologically
  // in attachSuffix, not here — a bare final "s" is /s/ (bus, gas, this).
  ['s', '', '', ['s']],
  ['b', '', '', ['b']],
  ['d', '', '', ['d']],
  ['f', '', '', ['f']],
  ['h', '', '', ['h']],
  ['j', '', '', ['dʒ']],
  ['k', '', '', ['k']],
  ['l', '', '', ['l']],
  ['m', '', '', ['m']],
  ['n', '', '', ['n']],
  ['p', '', '', ['p']],
  ['q', '', '', ['k']],
  ['r', '', '', ['r']],
  ['t', '', '', ['t']],
  ['v', '', '', ['v']],
  ['w', '', '', ['w']],
  ['z', '', '', ['z']],
];

// Compile: bucket by first letter, preserving order, with contexts precompiled.
const RULES = {};
for (const [g, left, right, ph] of RAW_RULES) {
  const key = g[0];
  (RULES[key] ||= []).push({ g, left: rx(left, 'left'), right: rx(right, 'right'), ph });
}

/** Apply the letter-to-sound rules. Returns a flat phoneme array. */
function applyRules(word) {
  const out = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    const bucket = RULES[ch];
    let matched = false;
    if (bucket) {
      for (const r of bucket) {
        if (!word.startsWith(r.g, i)) continue;
        const before = word.slice(0, i);
        const after = word.slice(i + r.g.length);
        if (r.left && !r.left.test(before)) continue;
        if (r.right && !r.right.test(after)) continue;
        out.push(...r.ph);
        i += r.g.length;
        matched = true;
        break;
      }
    }
    if (!matched) i++; // unknown character (digit, apostrophe): skip silently
  }
  return out;
}

// ── Syllabification ──────────────────────────────────────────
const LEGAL_ONSETS = new Set([
  'pl', 'pr', 'bl', 'br', 'tr', 'dr', 'kl', 'kr', 'ɡl', 'ɡr', 'fl', 'fr',
  'θr', 'ʃr', 'sl', 'sw', 'tw', 'kw', 'dw', 'θw', 'sp', 'st', 'sk', 'sm',
  'sn', 'sf', 'spl', 'spr', 'str', 'skr', 'skw', 'pj', 'bj', 'kj', 'fj',
  'mj', 'vj', 'hj', 'nj', 'lj', 'tj', 'dj', 'sj', 'ʃp', 'ʃt', 'ʃn',
]);

function isLegalOnset(cluster) {
  if (cluster.length <= 1) return cluster[0] !== 'ŋ';
  return LEGAL_ONSETS.has(cluster.join(''));
}

/** Split a flat phoneme array into syllables using the maximal onset principle. */
export function syllabify(phonemes) {
  const nucleiIdx = [];
  phonemes.forEach((p, i) => { if (isVowel(p)) nucleiIdx.push(i); });
  if (nucleiIdx.length === 0) {
    return [{ onset: phonemes.slice(), nucleus: 'ə', coda: [], stress: 1 }];
  }

  const syllables = [];
  for (let n = 0; n < nucleiIdx.length; n++) {
    const nucIdx = nucleiIdx[n];
    const prevNuc = n === 0 ? -1 : nucleiIdx[n - 1];
    const between = phonemes.slice(prevNuc + 1, nucIdx);

    let onset;
    if (n === 0) {
      onset = between; // everything before the first vowel is the onset
    } else {
      // Give the following syllable the longest legal onset it can take;
      // whatever is left over becomes the previous syllable's coda.
      let best = 0;
      for (let take = Math.min(3, between.length); take >= 1; take--) {
        if (isLegalOnset(between.slice(between.length - take))) { best = take; break; }
      }
      const coda = between.slice(0, between.length - best);
      onset = between.slice(between.length - best);
      if (syllables.length) syllables[syllables.length - 1].coda.push(...coda);
    }

    syllables.push({ onset, nucleus: phonemes[nucIdx], coda: [], stress: 0 });
  }

  // Everything after the last vowel is the final coda.
  const lastNuc = nucleiIdx[nucleiIdx.length - 1];
  syllables[syllables.length - 1].coda.push(...phonemes.slice(lastNuc + 1));
  return syllables;
}

// ── Stress assignment ────────────────────────────────────────
// Suffixes that TAKE the stress themselves.
const STRESSED_SUFFIX = ['ee', 'eer', 'ese', 'ette', 'esque', 'oon', 'aire', 'ique'];
// Suffixes where stress falls on the syllable IMMEDIATELY BEFORE the suffix
// (the suffix itself is one syllable).
const PRE_STRESS = ['tion', 'sion', 'cian', 'ic', 'ial', 'ian', 'ious', 'eous', 'ient', 'uous'];
// Two-syllable suffixes that pull stress to the third syllable from the end.
const ANTEPENULT = ['ity', 'ety', 'ical', 'ically', 'ience', 'iency', 'ify', 'ular', 'itous', 'ology', 'ography', 'ometry', 'osophy', 'onomy', 'acy', 'ate', 'ute'];
// Suffixes that are invisible to stress placement — stress is computed on
// the stem, and these ride along unstressed.
const NEUTRAL_SUFFIX = ['ically', 'ness', 'ment', 'ful', 'less', 'able', 'ible', 'ing', 'ary', 'ory', 'est', 'ish', 'hood', 'ship', 'ed', 'es', 'ly', 'er', 's', 'y'];
// Prefixes that are normally unstressed.
const UNSTRESSED_PREFIX = ['a', 'be', 'de', 're', 'in', 'im', 'un', 'con', 'com', 'ex', 'pre', 'pro', 'per', 'sub', 'dis', 'mis', 'en', 'em', 'ad', 'ab', 'ob', 'sur', 'sus', 'pur', 'trans', 'inter', 'super'];

function assignStress(syllables, word) {
  const n = syllables.length;
  if (n === 0) return syllables;
  if (n === 1) { syllables[0].stress = 1; return syllables; }

  let target = -1;

  for (const suf of STRESSED_SUFFIX) {
    if (word.endsWith(suf)) { target = n - 1; break; }
  }

  if (target === -1) {
    for (const suf of PRE_STRESS) {
      if (word.endsWith(suf)) {
        // -tion/-sion contribute one syllable; stress the one before it.
        target = n - 2;
        break;
      }
    }
  }

  if (target === -1) {
    for (const suf of ANTEPENULT) {
      if (word.endsWith(suf) && n >= 3) { target = n - 3; break; }
    }
  }

  if (target === -1) {
    // Strip neutral suffixes, then apply the default rule to the STEM's shape.
    let stem = word;
    for (const suf of NEUTRAL_SUFFIX) {
      if (stem.length - suf.length >= 3 && stem.endsWith(suf)) { stem = stem.slice(0, -suf.length); break; }
    }
    const stemSyl = Math.max(1, Math.min(n, countVowelGroups(stem)));

    if (stemSyl <= 1) {
      target = 0;
    } else if (stemSyl === 2) {
      // Two syllables: stress the first, unless it opens with a common
      // unstressed prefix AND the second syllable is heavy enough to pull the
      // stress (pre-DICT, de-FINE, ob-TAIN, con-CLUDE).
      //
      // The test used to be "is the first vowel already reduced?", which
      // could never fire: reduction happens BECAUSE a syllable is unstressed,
      // so at this point every vowel is still full. That bug stressed the
      // whole pre-/de-/re-/con- verb family on the wrong syllable.
      const prefixed = UNSTRESSED_PREFIX.some(p => stem.startsWith(p) && stem.length > p.length + 1);
      target = (prefixed && isHeavy(syllables[1])) ? 1 : 0;
    } else {
      // Three or more: antepenultimate is the English default.
      target = Math.max(0, stemSyl - 3);
    }
  }

  target = Math.max(0, Math.min(n - 1, target));
  syllables.forEach((s, i) => { s.stress = i === target ? 1 : 0; });

  // Long words take a secondary stress two syllables from the primary,
  // but never on the final syllable.
  if (n >= 4) {
    if (target >= 2) syllables[target - 2].stress = 2;
    else if (target + 2 < n - 1) syllables[target + 2].stress = 2;
  }

  return syllables;
}

// A syllable is "heavy" if its vowel is long or a diphthong, or it closes
// with a consonant cluster. Heavy syllables attract stress in the Latinate
// two-syllable verbs (pre-DICT, con-CLUDE); light ones do not (PRO-fit,
// PROB-lem), which is what separates the two families.
const LONG_NUCLEI = new Set(['i', 'u', 'eɪ', 'aɪ', 'aʊ', 'oʊ', 'ɔɪ', 'ɑ', 'ɔ', 'ɝ']);
function isHeavy(syl) {
  if (!syl) return false;
  return LONG_NUCLEI.has(syl.nucleus) || syl.coda.length >= 2;
}

/** Rough syllable count from spelling: vowel-letter groups, minus silent -e. */
function countVowelGroups(s) {
  let t = s.replace(/e$/, '');
  const m = t.match(/[aeiouy]+/g);
  return m ? m.length : 1;
}

// ── Vowel reduction ──────────────────────────────────────────
const REDUCIBLE = new Set(['æ', 'ɑ', 'ɛ', 'ʌ', 'ɔ', 'ʊ']);

function reduceVowels(syllables) {
  if (syllables.length < 2) return syllables;
  for (const s of syllables) {
    if (s.stress !== 0) continue;
    if (REDUCIBLE.has(s.nucleus)) {
      s.nucleus = 'ə';
      s.reduced = true;
    }
  }
  return syllables;
}

// ── Morphology ───────────────────────────────────────────────
// Voiceless sounds decide whether -s is /s/ and -ed is /t/.
const VOICELESS = new Set(['p', 't', 'k', 'f', 'θ', 's', 'ʃ', 'tʃ']);
const SIBILANT = new Set(['s', 'z', 'ʃ', 'ʒ', 'tʃ', 'dʒ']);

/**
 * English resyllabifies when a vowel-initial suffix is added: "box" + "es"
 * is /ˈbɑk.sɪz/, not /ˈbɑks.ɪz/. Move the last coda consonant into the new
 * syllable's onset when it can legally sit there.
 */
function borrowOnset(prev) {
  if (prev.coda.length && isLegalOnset([prev.coda[prev.coda.length - 1]])) {
    return [prev.coda.pop()];
  }
  return [];
}

function attachSuffix(syllables, suffix) {
  const last = syllables[syllables.length - 1];
  const finalSound = last.coda.length ? last.coda[last.coda.length - 1] : last.nucleus;

  if (suffix === 's') {
    if (SIBILANT.has(finalSound)) {
      const onset = borrowOnset(last);
      syllables.push({ onset, nucleus: 'ɪ', coda: ['z'], stress: 0, reduced: true });
    } else {
      last.coda.push(VOICELESS.has(finalSound) ? 's' : 'z');
    }
  } else if (suffix === 'ed') {
    if (finalSound === 't' || finalSound === 'd') {
      const onset = borrowOnset(last);
      syllables.push({ onset, nucleus: 'ɪ', coda: ['d'], stress: 0, reduced: true });
    } else {
      last.coda.push(VOICELESS.has(finalSound) ? 't' : 'd');
    }
  } else if (suffix === 'ing') {
    syllables.push({ onset: borrowOnset(last), nucleus: 'ɪ', coda: ['ŋ'], stress: 0 });
  } else if (suffix === 'ly') {
    syllables.push({ onset: ['l'], nucleus: 'i', coda: [], stress: 0 });
  } else if (suffix === 'er') {
    syllables.push({ onset: borrowOnset(last), nucleus: 'ɝ', coda: [], stress: 0 });
  }
  return syllables;
}

/**
 * Undo common spelling changes so the stem can be recovered.
 * Ordered most-likely-first: the first entry is what the rule engine falls
 * back to when no candidate is in the lexicon.
 */
function candidateStems(word, suffix) {
  const base = word.slice(0, -suffix.length);
  const out = [];
  const vowelGroups = (base.match(/[aeiouy]+/g) || []).length;
  // Only these suffixes delete a stem-final silent e (make → making).
  // "-s" never does: makes, hopes, dances all keep it.
  const eDropping = suffix === 'ing' || suffix === 'ed' || suffix === 'er' || suffix === 'est';

  // running → run, stopped → stop, bigger → big
  if (/([bcdfghjklmnpqrstvwxz])\1$/.test(base)) out.push(base.slice(0, -1));
  // cities → city, happily → happy, cried → cry
  if (base.endsWith('i')) out.push(base.slice(0, -1) + 'y');
  if (eDropping) {
    // hoped → hope, closed → close, making → make — short stems where the
    // dropped silent e is what made the vowel long.
    if (vowelGroups === 1 && /[aeiou][bcdfgklmnprstvz]$/.test(base)) out.push(base + 'e');
    // danced → dance, charged → charge, moving → move. These endings are
    // implausible for a bare English word, so a dropped e is near-certain.
    // Deliberately excludes "-ng": "singing" → "sing" is far more common than
    // the "-nge" verbs, which live in the lexicon instead.
    if (/(v|[nlr]c|[lr]g|[aeiou]z)$/.test(base)) out.push(base + 'e');
  }

  out.push(base);
  // Last resort for the lexicon lookup only.
  if (eDropping && !out.includes(base + 'e')) out.push(base + 'e');
  return out;
}

/**
 * Is it safe to strip this suffix and pronounce the stem with the rule
 * engine? Over-stripping turns "focus" into "focu" and "speed" into "spe",
 * so each suffix carries its own guard.
 */
function stripIsSafe(word, suffix, stem) {
  if (!/[aeiouy]/.test(stem)) return false;      // "string" → "str": no vowel, reject
  if (stem.length < 2) return false;
  const before = word[word.length - suffix.length - 1];
  switch (suffix) {
    case 's':
      // Reject non-plural endings: focus, gas, this, chaos, crisis.
      return !/[aeiousx]s$/.test(word) && !/ss$/.test(word);
    case 'es':
      return /(s|z|x|ch|sh|i)es$/.test(word);     // boxes, dishes, cities
    case 'ed':
      return !/[aeiou]ed$/.test(word);           // speed, need, agreed → reject
    case 'ing':
      return stem.length >= 2;
    case 'ly':
      return stem.length >= 4;                   // reject reply → "rep"
    case 'er':
    case 'est':
      return stem.length >= 3;
    default:
      return true;
  }
}

// ── Main entry point ─────────────────────────────────────────

/**
 * Convert an English word to its phonology.
 * @returns {{ syllables, phonemes, ipa, source, stressIndex }}
 */
export function pronounce(rawWord) {
  const folded = foldWord(rawWord);
  const word = folded.replace(/[^a-z\- ]/g, '').replace(/\s+/g, ' ').trim();
  if (!word) return null;

  // 1. Whole-string lookup FIRST, before any multi-word splitting — otherwise
  //    "louis vuitton" and "mercedes-benz" would be split and mangled.
  const curated = lookupCurated(word);
  if (curated) {
    return finish(parseLexEntry(curated.ipa), curated.from === 'names' ? 'names' : 'lexicon', word);
  }

  // 2. Multi-word input with no curated entry: pronounce each word and join.
  if (/[\s\-]/.test(word)) {
    const parts = word.split(/[\s\-]+/).filter(Boolean);
    const all = parts.map(p => pronounce(p)).filter(Boolean);
    if (!all.length) return null;
    return {
      word,
      syllables: all.flatMap(r => r.syllables),
      phonemes: all.flatMap(r => r.phonemes),
      ipa: all.map(r => r.ipa).join(' '),
      ipaFlat: all.map(r => r.ipaFlat).join(' '),
      stressIndex: all[0]?.stressIndex ?? 0,
      words: all,
      source: all.every(r => r.source === 'lexicon' || r.source === 'names') ? 'lexicon' : 'mixed',
      multiword: true,
    };
  }

  const clean = word;

  // 2. Strip an inflectional suffix and pronounce the stem.
  //    The lexicon is tried first for every candidate stem; only if none hit
  //    do we fall back to running the rules on the stem.
  const SUFFIXES = ['ing', 'ed', 'es', 'ly', 'est', 'er', 's'];
  for (const suffix of SUFFIXES) {
    if (!clean.endsWith(suffix) || clean.length <= suffix.length + 1) continue;
    const stems = candidateStems(clean, suffix);
    const sfx = suffix === 'es' ? 's' : suffix === 'est' ? null : suffix;
    if (!sfx) continue;

    for (const stem of stems) {
      if (LEXICON[stem]) {
        return finish(attachSuffix(parseLexEntry(LEXICON[stem]), sfx), 'lexicon+rule', clean);
      }
    }
    // No lexicon hit — run the rules on the plain stem, if stripping is safe.
    const stem = stems[0];
    if (stripIsSafe(clean, suffix, stem)) {
      const stemSyl = ruleSyllables(stem);
      if (stemSyl) return finish(attachSuffix(stemSyl, sfx), 'rules', clean);
    }
  }

  // 3. Rule engine on the whole word.
  const syllables = ruleSyllables(clean);
  if (!syllables) return null;
  return finish(syllables, 'rules', clean);
}

/** Run the full rule pipeline on a bare word form. */
function ruleSyllables(word) {
  const phonemes = applyRules(word);
  if (!phonemes.length) return null;
  let syllables = syllabify(phonemes);
  syllables = assignStress(syllables, word);
  syllables = reduceVowels(syllables);
  return syllables;
}

function finish(syllables, source, word) {
  const phonemes = [];
  for (const s of syllables) phonemes.push(...s.onset, s.nucleus, ...s.coda);
  return {
    word,
    syllables,
    phonemes,
    ipa: toIPA(syllables),
    ipaFlat: phonemes.join(''),
    stressIndex: syllables.findIndex(s => s.stress === 1),
    source,
    heteronyms: HETERONYMS[word] || null,
  };
}

/** Render syllables as a display IPA string with stress marks. */
export function toIPA(syllables) {
  return syllables
    .map(s => (s.stress === 1 ? 'ˈ' : s.stress === 2 ? 'ˌ' : '') + s.onset.join('') + s.nucleus + s.coda.join(''))
    .join('.');
}

/** Plain syllable spelling-ish breakdown for display, e.g. "kəm·ˈpjuː·tər". */
export function syllableStrings(syllables) {
  return syllables.map(s => ({
    text: s.onset.join('') + s.nucleus + s.coda.join(''),
    stress: s.stress,
  }));
}

/** Convert an IPA string straight to our phoneme array (for ASR comparison). */
export function ipaToPhonemes(ipa) {
  return tokenizeIPA(ipa);
}
