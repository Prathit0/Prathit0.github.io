// ─────────────────────────────────────────────────────────────
// PHONEME → DEVANAGARI RENDERER
//
// The old engine mapped LETTERS to Devanagari, which produced broken script
// ("make" → मअकए, "one" → ओनए) because Devanagari consonants carry an
// inherent 'a' that must be cancelled or replaced by a matra.
//
// This renderer works from PHONEMES and assembles each syllable properly:
//   onset consonants joined with halant  →  nucleus as a matra (or as an
//   independent vowel when there is no onset)  →  coda consonants with halant.
//
// Four sounds have no Hindi equivalent and are marked with a nukta so the
// learner can see that a substitution is happening rather than silently
// learning the wrong sound.
// ─────────────────────────────────────────────────────────────

const HALANT = '्';
const NUKTA = '़';

// Consonants. `warn` flags sounds with no true Devanagari equivalent.
const CONS = {
  p: { d: 'प' }, b: { d: 'ब' },
  t: { d: 'ट', warn: 'Devanagari ट is retroflex; English /t/ is made further forward, at the teeth ridge.' },
  d: { d: 'ड', warn: 'Devanagari ड is retroflex; English /d/ is made further forward, at the teeth ridge.' },
  k: { d: 'क' }, 'ɡ': { d: 'ग' },
  'tʃ': { d: 'च' }, 'dʒ': { d: 'ज' },
  f: { d: 'फ़' },
  v: { d: 'व' + NUKTA, warn: 'Written व़ (with a dot) to separate it from /w/. Teeth must touch the lower lip.' },
  'θ': { d: 'थ' + NUKTA, warn: 'No Hindi equivalent. NOT थ — the tongue goes between the teeth and the air keeps flowing.' },
  'ð': { d: 'द' + NUKTA, warn: 'No Hindi equivalent. NOT द — the tongue goes between the teeth and the air keeps flowing.' },
  s: { d: 'स' }, z: { d: 'ज़' }, 'ʃ': { d: 'श' }, 'ʒ': { d: 'झ़' },
  h: { d: 'ह' }, m: { d: 'म' }, n: { d: 'न' },
  'ŋ': { d: 'ंग' },
  l: { d: 'ल' },
  r: { d: 'र', warn: 'English /r/ never taps. Hindi र taps the roof of the mouth — keep the tongue still instead.' },
  j: { d: 'य' },
  w: { d: 'व', warn: 'Written plain व, but the lips must round tightly and the teeth must NOT touch the lip.' },
};

// Vowels: independent form (no onset) and matra form (attached to a consonant).
const VOWELS = {
  i: { ind: 'ई', mat: 'ी' },
  'ɪ': { ind: 'इ', mat: 'ि' },
  'eɪ': { ind: 'ए', mat: 'े' },
  'ɛ': { ind: 'ए', mat: 'े' },
  'æ': { ind: 'ऐ', mat: 'ै' },
  'ɑ': { ind: 'आ', mat: 'ा' },
  'ɔ': { ind: 'ऑ', mat: 'ॉ' },
  'oʊ': { ind: 'ओ', mat: 'ो' },
  'ʊ': { ind: 'उ', mat: 'ु' },
  u: { ind: 'ऊ', mat: 'ू' },
  'ʌ': { ind: 'अ', mat: '' },      // inherent 'a'
  'ə': { ind: 'अ', mat: '' },      // inherent 'a' (ा word-finally)
  'aɪ': { ind: 'आइ', mat: 'ाइ' },
  'aʊ': { ind: 'आउ', mat: 'ाउ' },
  'ɔɪ': { ind: 'ऑय', mat: 'ॉय' },
  'ɝ': { ind: 'अर', mat: '' },     // handled specially: adds र to the coda
};

function joinCluster(phonemes, { bareLast }) {
  // Join consonants with halant. `bareLast` leaves the final consonant
  // without a halant, which is how Hindi writes word-final consonants.
  const parts = phonemes.map(p => (CONS[p] ? CONS[p].d : ''));
  if (!parts.length) return '';
  return parts
    .map((c, i) => (bareLast && i === parts.length - 1 ? c : c + HALANT))
    .join('');
}

/** Render a single syllable object to Devanagari. */
function renderSyllable(syl, { isLast, isFirst }) {
  const { onset, nucleus, coda } = syl;
  let out = '';

  let effectiveCoda = coda.slice();
  let nuc = nucleus;

  // /ɝ/ is an r-coloured vowel: write the r into the coda.
  if (nuc === 'ɝ') effectiveCoda = ['r', ...effectiveCoda];

  const v = VOWELS[nuc] || VOWELS['ə'];

  // A bare word-final schwa attaches to the previous syllable as ा
  // (camera → कैमरा, extra → एक्स्ट्रा) rather than standing alone as अ.
  if (!onset.length && !effectiveCoda.length && (nuc === 'ə' || nuc === 'ʌ') && isLast && !isFirst) {
    return 'ा';
  }

  if (onset.length) {
    // Onset consonants: all but the last carry a halant; the last takes the matra.
    const cs = onset.map(p => (CONS[p] ? CONS[p].d : ''));
    out += cs.slice(0, -1).map(c => c + HALANT).join('');
    out += cs[cs.length - 1];
    // Word-final schwa is written ा in Hindi (सोफ़ा, कैमरा, बनाना).
    if ((nuc === 'ə' || nuc === 'ʌ') && isLast && !effectiveCoda.length) out += 'ा';
    else out += v.mat;
  } else {
    out += v.ind;
  }

  if (effectiveCoda.length) {
    // /ŋ/ before a velar is written as the anusvara: बैंक, थिंक.
    const coda2 = [];
    for (let i = 0; i < effectiveCoda.length; i++) {
      const p = effectiveCoda[i];
      const next = effectiveCoda[i + 1];
      if (p === 'ŋ') {
        if (next === 'k' || next === 'ɡ') { out += 'ं'; continue; }
        coda2.push(p);
      } else coda2.push(p);
    }
    if (coda2.length) {
      if (coda2.length === 1 && coda2[0] === 'ŋ') out += 'ंग';
      // Only a truly word-final consonant is written bare. Mid-word it needs
      // a halant, or the reader supplies an inherent 'a' that is not there:
      // कम्प्यूटर, not कमप्यूटर.
      else out += joinCluster(coda2, { bareLast: isLast });
    }
  }

  return out;
}

/**
 * Render a pronunciation (from g2p) as Devanagari.
 * @returns {{ text, syllables, warnings }}
 */
export function toDevanagari(pron) {
  if (!pron || !pron.syllables?.length) return { text: '', syllables: [], warnings: [] };

  const syllables = pron.syllables.map((s, i) =>
    renderSyllable(s, { isLast: i === pron.syllables.length - 1, isFirst: i === 0 })
  );

  const warnings = [];
  const seen = new Set();
  for (const p of pron.phonemes) {
    if (CONS[p]?.warn && !seen.has(p)) {
      seen.add(p);
      warnings.push({ phoneme: p, deva: CONS[p].d, note: CONS[p].warn });
    }
  }

  return {
    text: syllables.join(''),
    syllables,
    warnings,
    // Syllable-separated form with the stressed syllable marked — this is
    // what a learner should actually read aloud.
    spaced: pron.syllables.map((s, i) => ({ deva: syllables[i], stress: s.stress })),
  };
}

/** Convenience: word → Devanagari string. */
export function devanagariFor(pron) {
  return toDevanagari(pron).text;
}

/** The Devanagari letter used for a single phoneme (for the phoneme chart). */
export function phonemeToDevanagari(p) {
  if (CONS[p]) return CONS[p].d;
  if (VOWELS[p]) return VOWELS[p].ind;
  return '';
}

// A legend for the non-standard letters this renderer uses.
export const DEVANAGARI_LEGEND = [
  { symbol: 'थ़', means: '/θ/ as in think', note: 'NOT Hindi थ. Tongue between the teeth, air flows continuously.' },
  { symbol: 'द़', means: '/ð/ as in this', note: 'NOT Hindi द. Tongue between the teeth, voice on, air flows.' },
  { symbol: 'व़', means: '/v/ as in van', note: 'Upper teeth touch the lower lip. Plain व is /w/.' },
  { symbol: 'व', means: '/w/ as in we', note: 'Lips round tightly. Teeth never touch the lip.' },
  { symbol: 'फ़', means: '/f/ as in fan', note: 'Teeth on lip, continuous friction — not the puff of Hindi फ.' },
  { symbol: 'ज़', means: '/z/ as in zoo', note: 'Buzzing, not the stop of Hindi ज.' },
  { symbol: 'झ़', means: '/ʒ/ as in measure', note: 'The voiced version of श.' },
];
