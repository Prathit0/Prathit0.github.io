// ─────────────────────────────────────────────────────────────
// GAMES
//
// Every question here is GENERATED from the app's own phonetic data rather
// than hand-written, so the game content is as large as the dictionary and
// always agrees with what the word cards teach.
//
// The distractors are the interesting part. In Brand Blitz the wrong answer
// is the documented real-world mispronunciation, not a random string — so
// getting it wrong tells you something. In Odd One Out the two matching
// words share an actual vowel phoneme, not a spelling pattern.
//
// Every generator returns the same shape, so one game shell renders them all:
//   { id, prompt, options:[{label, sub, correct}], explain, speak, mode }
// ─────────────────────────────────────────────────────────────

import { pronounce, isVowel } from './g2p.js';
import { NAMES } from './names.js';
import { LEXICON } from './lexicon.js';
import { DICTIONARY } from './dictionary.js';
import { MINIMAL_PAIRS, CHALLENGE_WORDS } from './drills.js';
import { PHONEMES, getPhoneme, PRIORITY_SOUNDS } from './phonemes.js';
import { syllableSpellings } from './tts.js';

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rnd(arr.length)];
function shuffle(a) {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function sample(arr, n) { return shuffle(arr).slice(0, n); }

// ── Word pools ───────────────────────────────────────────────
let POOLS = null;
function pools() {
  if (POOLS) return POOLS;

  const common = Object.keys(LEXICON).filter(w => /^[a-z]{3,14}$/.test(w));
  const dict = Object.keys(DICTIONARY).filter(w => /^[a-z]{3,14}$/.test(w));
  const all = [...new Set([...common, ...dict])];

  const withPron = [];
  for (const w of all) {
    const p = pronounce(w);
    if (p && !p.multiword) withPron.push({ word: w, pron: p });
  }

  POOLS = {
    all: withPron,
    multi: withPron.filter(x => x.pron.syllables.length >= 2),
    two: withPron.filter(x => x.pron.syllables.length === 2),
    three: withPron.filter(x => x.pron.syllables.length >= 3),
    brands: Object.entries(NAMES).filter(([, v]) => v.error).map(([word, v]) => ({ word, ...v })),
    allBrands: Object.entries(NAMES).map(([word, v]) => ({ word, ...v })),
  };
  return POOLS;
}

/** Rhyme key: everything from the last stressed vowel to the end. */
export function rhymeKey(pron) {
  if (!pron?.phonemes?.length) return '';
  const ph = pron.phonemes;
  // Find the nucleus of the stressed syllable in the flat phoneme array.
  let idx = -1, seen = 0;
  for (const s of pron.syllables) {
    const nucleusPos = seen + s.onset.length;
    if (s.stress === 1) { idx = nucleusPos; break; }
    seen += s.onset.length + 1 + s.coda.length;
  }
  if (idx < 0) idx = ph.findIndex(isVowel);
  if (idx < 0) return '';
  return ph.slice(idx).join('');
}

// ── Silent letters (curated: letter↔sound alignment is not derivable) ──
const SILENT = [
  { word: 'knife', letter: 'k' }, { word: 'know', letter: 'k' }, { word: 'knee', letter: 'k' },
  { word: 'write', letter: 'w' }, { word: 'wrong', letter: 'w' }, { word: 'wrist', letter: 'w' },
  { word: 'thumb', letter: 'b' }, { word: 'climb', letter: 'b' }, { word: 'comb', letter: 'b' },
  { word: 'debt', letter: 'b' }, { word: 'doubt', letter: 'b' },
  { word: 'sign', letter: 'g' }, { word: 'foreign', letter: 'g' },
  { word: 'autumn', letter: 'n' }, { word: 'column', letter: 'n' },
  { word: 'castle', letter: 't' }, { word: 'listen', letter: 't' }, { word: 'whistle', letter: 't' },
  { word: 'walk', letter: 'l' }, { word: 'calm', letter: 'l' }, { word: 'half', letter: 'l' },
  { word: 'salmon', letter: 'l' }, { word: 'talk', letter: 'l' },
  { word: 'hour', letter: 'h' }, { word: 'honest', letter: 'h' }, { word: 'heir', letter: 'h' },
  { word: 'island', letter: 's' }, { word: 'aisle', letter: 's' },
  { word: 'psychology', letter: 'p' }, { word: 'receipt', letter: 'p' },
  { word: 'muscle', letter: 'c' }, { word: 'scissors', letter: 'c' },
  { word: 'light', letter: 'g' }, { word: 'night', letter: 'g' }, { word: 'though', letter: 'g' },
  { word: 'sword', letter: 'w' }, { word: 'answer', letter: 'w' }, { word: 'two', letter: 'w' },
  { word: 'friend', letter: 'i' }, { word: 'business', letter: 'i' },
  { word: 'chocolate', letter: 'o' }, { word: 'vegetable', letter: 'e' },
];

// ═════════════════════════════════════════════════════════════
// GENERATORS
// ═════════════════════════════════════════════════════════════

/** Brand Blitz — the wrong answer is the real-world mistake. */
function brandBlitz() {
  const p = pools();
  const b = pick(p.brands);
  const pron = pronounce(b.word);
  const options = shuffle([
    { label: b.error.common, correct: false },
    { label: sayAs(pron), sub: `/${pron.ipa}/`, correct: true },
  ]);
  return {
    id: 'brand-blitz',
    prompt: { word: title(b.word), sub: `${b.origin} · ${b.gloss}` },
    question: 'Which is correct?',
    options,
    explain: b.error.fix,
    speak: b.word,
    speakAfter: true,
  };
}

/** Stress Detective — which syllable carries the beat? */
function stressDetective() {
  const p = pools();
  let e, tries = 0;
  do { e = pick(p.multi); tries++; } while (tries < 20 && e.pron.syllables.length > 4);
  const syls = e.pron.syllables;
  // Label the options with chunks of the actual SPELLING ("or"/"ange"), which
  // a learner can map onto the written word, rather than raw IPA.
  const spelled = syllableSpellings(e.pron);
  return {
    id: 'stress',
    prompt: { word: e.word, sub: `/${e.pron.ipa}/` },
    question: 'Which syllable is stressed?',
    options: syls.map((s, i) => ({
      label: spelled[i]?.text || (s.onset.join('') + s.nucleus + s.coda.join('')),
      sub: s.onset.join('') + s.nucleus + s.coda.join(''),
      correct: s.stress === 1,
    })),
    explain: `${e.word} is ${syls.map((s, i) => (i === e.pron.stressIndex ? 'DA' : 'da')).join('-')}. `
      + 'The stressed syllable is louder, longer and higher in pitch; every other vowel shrinks toward a lazy "uh".',
    speak: e.word,
    layout: 'row',
  };
}

/** Rhyme Time — computed from the phonemes, not from spelling. */
function rhymeTime() {
  const p = pools();
  for (let attempt = 0; attempt < 40; attempt++) {
    const base = pick(p.all);
    const key = rhymeKey(base.pron);
    if (!key || key.length < 2) continue;

    const rhymes = p.all.filter(x => x.word !== base.word && rhymeKey(x.pron) === key);
    if (!rhymes.length) continue;

    const answer = pick(rhymes);
    const others = p.all.filter(x => {
      const k = rhymeKey(x.pron);
      return k && k !== key && x.word !== base.word && x.word !== answer.word;
    });
    if (others.length < 3) continue;

    const wrong = sample(others, 3);
    return {
      id: 'rhyme',
      prompt: { word: base.word, sub: `/${base.pron.ipa}/` },
      question: 'Which word rhymes with this?',
      options: shuffle([
        { label: answer.word, correct: true },
        ...wrong.map(w => ({ label: w.word, correct: false })),
      ]),
      explain: `"${base.word}" and "${answer.word}" both end in /${key}/. Rhyme is about SOUND, not spelling — `
        + 'which is why "though" and "through" do not rhyme, but "though" and "go" do.',
      speak: base.word,
    };
  }
  return syllableCount();
}

/** Syllable Count — spelling lies about this constantly. */
function syllableCount() {
  const p = pools();
  const e = pick([...p.multi, ...sample(p.all, 40)]);
  const n = e.pron.syllables.length;
  const opts = [...new Set([n, Math.max(1, n - 1), n + 1, Math.max(1, n + 2)])].slice(0, 4);
  return {
    id: 'syllables',
    prompt: { word: e.word, sub: '' },
    question: 'How many syllables?',
    options: shuffle(opts.map(v => ({ label: String(v), correct: v === n }))),
    explain: `${e.word} = ${e.pron.syllables.map(s => s.onset.join('') + s.nucleus + s.coda.join('')).join(' · ')} `
      + `— ${n} syllable${n > 1 ? 's' : ''}. Written vowels often do not survive into speech: "chocolate" has three written `
      + 'vowel groups but only two spoken syllables.',
    speak: e.word,
    layout: 'row',
  };
}

/** Odd One Out — two words share a vowel phoneme, one does not. */
function oddOneOut() {
  const p = pools();
  const vowels = ['i', 'ɪ', 'eɪ', 'ɛ', 'æ', 'ɑ', 'ɔ', 'oʊ', 'ʊ', 'u', 'ʌ', 'aɪ', 'aʊ'];
  for (let attempt = 0; attempt < 30; attempt++) {
    const v = pick(vowels);
    const withV = p.all.filter(x => x.pron.syllables.length === 1 && x.pron.phonemes.includes(v));
    const withoutV = p.all.filter(x => x.pron.syllables.length === 1 && !x.pron.phonemes.includes(v));
    if (withV.length < 2 || withoutV.length < 1) continue;

    const two = sample(withV, 2);
    const odd = pick(withoutV);
    const info = getPhoneme(v);
    return {
      id: 'odd',
      prompt: { word: 'Odd one out', sub: `Two of these share a vowel sound` },
      question: 'Which word has a DIFFERENT vowel sound?',
      options: shuffle([
        { label: two[0].word, correct: false },
        { label: two[1].word, correct: false },
        { label: odd.word, correct: true },
      ]),
      explain: `"${two[0].word}" and "${two[1].word}" both use /${v}/ (${info?.name || v}). `
        + `"${odd.word}" does not.`,
      speakOptions: true,
    };
  }
  return syllableCount();
}

/** Silent Letter Hunt. */
function silentLetter() {
  const e = pick(SILENT);
  const letters = [...new Set(e.word.split(''))];
  const wrong = sample(letters.filter(l => l !== e.letter), 3);
  return {
    id: 'silent',
    prompt: { word: e.word, sub: `/${pronounce(e.word)?.ipa || ''}/` },
    question: 'Which letter is SILENT?',
    options: shuffle([
      { label: e.letter, correct: true },
      ...wrong.map(l => ({ label: l, correct: false })),
    ]),
    explain: `The "${e.letter}" in "${e.word}" is not pronounced at all. English keeps letters it stopped `
      + 'saying centuries ago — the spelling is a fossil.',
    speak: e.word,
    layout: 'row',
  };
}

/** Sound Match — which word contains this sound? */
function soundMatch() {
  const p = pools();
  for (let attempt = 0; attempt < 30; attempt++) {
    const ph = pick(PRIORITY_SOUNDS);
    const info = getPhoneme(ph);
    if (!info) continue;
    const has = p.all.filter(x => x.pron.phonemes.includes(ph));
    const hasnt = p.all.filter(x => !x.pron.phonemes.includes(ph));
    if (has.length < 1 || hasnt.length < 3) continue;

    const answer = pick(has);
    return {
      id: 'sound-match',
      prompt: { word: `/${ph}/`, sub: `${info.name} — as in "${info.key}"`, mono: true },
      question: 'Which word contains this sound?',
      options: shuffle([
        { label: answer.word, correct: true },
        ...sample(hasnt, 3).map(w => ({ label: w.word, correct: false })),
      ]),
      explain: `"${answer.word}" is /${answer.pron.ipaFlat}/ — it contains /${ph}/. ${info.trap?.fix || ''}`,
      speak: info.key,
    };
  }
  return syllableCount();
}

/** Minimal Pair — which of the two did you hear? (listening, not reading) */
function minimalPair() {
  const set = pick(MINIMAL_PAIRS);
  const pair = pick(set.pairs);
  const targetIdx = rnd(2);
  return {
    id: 'minimal-pair',
    prompt: { word: '🔊', sub: `${set.title} — ${set.subtitle}`, mono: true },
    question: 'Which word did you hear?',
    options: [
      { label: pair[0], correct: targetIdx === 0 },
      { label: pair[1], correct: targetIdx === 1 },
    ],
    explain: `These differ by one sound only: ${set.title}. If you cannot hear the difference reliably, `
      + 'you cannot yet produce it reliably either — listening comes first.',
    speak: pair[targetIdx],
    speakOnStart: true,
    layout: 'row',
  };
}

/** Which spelling makes this sound? — reverse IPA. */
function readIPA() {
  const p = pools();
  const e = pick(p.all.filter(x => x.pron.syllables.length <= 3));
  const others = sample(p.all.filter(x => x.word !== e.word), 3);
  return {
    id: 'read-ipa',
    prompt: { word: `/${e.pron.ipa}/`, sub: 'Read the phonetic spelling', mono: true },
    question: 'Which word is this?',
    options: shuffle([
      { label: e.word, correct: true },
      ...others.map(w => ({ label: w.word, correct: false })),
    ]),
    explain: `/${e.pron.ipa}/ is "${e.word}". IPA is unambiguous — one symbol, one sound — which is why `
      + 'dictionaries use it instead of respelling.',
    speak: e.word,
    speakAfter: true,
  };
}

// ═════════════════════════════════════════════════════════════

export const GAMES = [
  {
    id: 'brand-blitz', name: 'Brand Blitz', icon: '🏎️',
    blurb: 'Pick the real pronunciation. The wrong answer is what most people actually say.',
    gen: brandBlitz, rounds: 10,
  },
  {
    id: 'stress', name: 'Stress Detective', icon: '🥁',
    blurb: 'Find the syllable that carries the beat. Get this wrong and the word stops being recognisable.',
    gen: stressDetective, rounds: 10,
  },
  {
    id: 'minimal-pair', name: 'Hear the Difference', icon: '👂',
    blurb: 'Two words, one sound apart. Which one was said?',
    gen: minimalPair, rounds: 10,
  },
  {
    id: 'rhyme', name: 'Rhyme Time', icon: '🎵',
    blurb: 'Rhyme is about sound, not spelling. "Though" does not rhyme with "through".',
    gen: rhymeTime, rounds: 10,
  },
  {
    id: 'syllables', name: 'Count the Beats', icon: '🔢',
    blurb: 'How many syllables? Spelling lies about this constantly.',
    gen: syllableCount, rounds: 10,
  },
  {
    id: 'silent', name: 'Silent Letter Hunt', icon: '🤫',
    blurb: 'Find the letter that is written but never spoken.',
    gen: silentLetter, rounds: 10,
  },
  {
    id: 'sound-match', name: 'Sound Hunter', icon: '🎯',
    blurb: 'Given a sound, find the word that contains it.',
    gen: soundMatch, rounds: 10,
  },
  {
    id: 'odd', name: 'Odd One Out', icon: '🧩',
    blurb: 'Two words share a vowel sound. Spot the one that does not.',
    gen: oddOneOut, rounds: 10,
  },
  {
    id: 'read-ipa', name: 'Crack the Code', icon: '🔤',
    blurb: 'Read the phonetic alphabet and work out the word.',
    gen: readIPA, rounds: 10,
  },
];

export function getGame(id) { return GAMES.find(g => g.id === id) || null; }

/** Build a full round list up front so a run is reproducible while it lasts. */
export function generateRounds(gameId, n) {
  const g = getGame(gameId);
  if (!g) return [];
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < (n || g.rounds) && guard < 300) {
    guard++;
    const q = g.gen();
    if (!q) continue;
    const key = q.prompt.word + '|' + q.options.map(o => o.label).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

// ── Helpers ──────────────────────────────────────────────────
function title(w) { return w.replace(/\b\w/g, c => c.toUpperCase()); }

// Phoneme → plain-English respelling, for people who do not read IPA yet.
// Applied per phoneme in ONE pass: doing it with chained String.replace calls
// lets a later rule rewrite an earlier rule's output (ɝ→"ur" then u→"oo" gave
// "Berlin" as "boor-LIN").
const RESPELL = {
  'tʃ': 'ch', 'dʒ': 'j', 'ʃ': 'sh', 'ʒ': 'zh', 'θ': 'th', 'ð': 'th', 'ŋ': 'ng',
  'eɪ': 'ay', 'aɪ': 'y', 'aʊ': 'ow', 'ɔɪ': 'oy', 'oʊ': 'oh',
  'ɝ': 'ur', 'ə': 'uh', 'i': 'ee', 'ɪ': 'i', 'ɛ': 'e', 'æ': 'a',
  'ɑ': 'ah', 'ɔ': 'aw', 'ʊ': 'uu', 'u': 'oo', 'ʌ': 'u', 'ɡ': 'g',
  'j': 'y', 'r': 'r',
};
const respellPhoneme = (p) => (RESPELL[p] !== undefined ? RESPELL[p] : p);

export function sayAs(pron) {
  if (!pron?.syllables) return '';
  return pron.syllables.map(s => {
    const t = [...s.onset, s.nucleus, ...s.coda].map(respellPhoneme).join('');
    return s.stress === 1 ? t.toUpperCase() : t;
  }).join('-');
}
