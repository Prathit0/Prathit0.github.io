// ─────────────────────────────────────────────────────────────
// PHONEME ALIGNMENT & ERROR DIAGNOSIS
//
// Given what the learner was supposed to say and what was actually heard,
// line the two phoneme sequences up (Needleman-Wunsch with a phonetically
// aware cost function) and label every difference.
//
// The substitution cost is deliberately LOW for known Hindi-speaker
// confusions. That is what makes /v/→/w/ line up as "you substituted a
// sound" rather than "you deleted one sound and inserted another" — which
// in turn is what lets us name the specific mistake.
// ─────────────────────────────────────────────────────────────

import { FEATURES, getPhoneme } from './phonemes.js';

// ── The confusion table ──────────────────────────────────────
// Keyed 'target>heard'. Each entry names the error and gives the fix.
export const CONFUSIONS = {
  'w>v': {
    label: 'You said /v/ instead of /w/',
    detail: 'Your teeth touched your lower lip. For /w/ they must not touch at all.',
    fix: 'Round your lips into a tight circle, as if blowing out a candle, and keep the teeth clear.',
    severity: 'high',
  },
  'v>w': {
    label: 'You said /w/ instead of /v/',
    detail: 'Your lips rounded instead of your teeth touching your lip. This changes the word: "vest" became "west".',
    fix: 'Place your upper front teeth ON your lower lip before you start the word, then add voice.',
    severity: 'high',
  },
  'θ>t': {
    label: 'You said /t/ instead of /th/',
    detail: 'The air stopped. English /θ/ never stops the air — it is continuous friction.',
    fix: 'Push the tongue tip out between your teeth and blow. You should feel cool air over the tongue.',
    severity: 'high',
  },
  'θ>s': {
    label: 'You said /s/ instead of /th/',
    detail: 'Your tongue stayed behind the teeth. "Think" became "sink".',
    fix: 'Move the tongue tip forward until it is visibly between the teeth.',
    severity: 'high',
  },
  'θ>f': {
    label: 'You said /f/ instead of /th/',
    detail: 'Teeth on lip instead of tongue between teeth.',
    fix: 'Tongue tip between the teeth, not the lip.',
    severity: 'high',
  },
  'ð>d': {
    label: 'You said /d/ instead of /dh/',
    detail: 'The air stopped. "This" became "dis".',
    fix: 'Tongue tip between the teeth, voice on, and keep the air flowing — you should be able to hold the sound.',
    severity: 'high',
  },
  'ð>z': {
    label: 'You said /z/ instead of /dh/',
    detail: 'Right idea — continuous and voiced — but the tongue is in the wrong place.',
    fix: 'Move the tongue tip forward, between the teeth.',
    severity: 'medium',
  },
  'z>dʒ': {
    label: 'You said /j/ instead of /z/',
    detail: 'Your tongue touched the ridge and stopped the air. /z/ never stops.',
    fix: 'Say a long "sssss", then switch on your voice without moving the tongue: "zzzzz".',
    severity: 'high',
  },
  'z>s': {
    label: 'You said /s/ instead of /z/',
    detail: 'The sound needs voicing. Remember that letter "s" is often /z/: is, was, has, rose, busy.',
    fix: 'Put a hand on your throat — it must buzz.',
    severity: 'medium',
  },
  'ʒ>dʒ': {
    label: 'You said /j/ instead of /zh/',
    detail: '"Measure" became "may-jer". The tongue touched when it should have stayed clear.',
    fix: 'Keep the air flowing continuously — no contact.',
    severity: 'medium',
  },
  'ɪ>i': {
    label: 'You said the long /ee/ instead of the short /i/',
    detail: '"Ship" became "sheep", "bit" became "beat".',
    fix: 'Relax your mouth completely and cut the sound short. Do not smile.',
    severity: 'high',
  },
  'i>ɪ': {
    label: 'You said the short /i/ instead of the long /ee/',
    detail: '"Sheep" became "ship".',
    fix: 'Spread your lips into a wide smile, push the tongue high and forward, and hold it longer.',
    severity: 'high',
  },
  'ʊ>u': {
    label: 'You said the long /oo/ instead of the short /u/',
    detail: '"Full" became "fool", "pull" became "pool".',
    fix: 'Loosen your lips and shorten the sound.',
    severity: 'medium',
  },
  'u>ʊ': {
    label: 'You said the short /u/ instead of the long /oo/',
    detail: '"Fool" became "full".',
    fix: 'Push the lips forward into a tight circle and hold the sound.',
    severity: 'medium',
  },
  'æ>ɛ': {
    label: 'Your /a/ was not open enough',
    detail: '"Cat" drifted toward "ket", "bad" toward "bed".',
    fix: 'Drop the jaw much further and push the tongue forward.',
    severity: 'medium',
  },
  'æ>ɑ': {
    label: 'Your /a/ was too far back',
    detail: '"Cat" became "cot", "hat" became "hot".',
    fix: 'Keep the jaw open but bring the tongue FORWARD.',
    severity: 'medium',
  },
  'ɛ>æ': {
    label: 'Your /e/ was too open',
    detail: '"Bed" became "bad", "men" became "man".',
    fix: 'Close the jaw slightly. /e/ is a smaller mouth opening than /a/.',
    severity: 'medium',
  },
  'ʌ>ɑ': {
    label: 'Your /u/ was too open and too far back',
    detail: '"Cup" became "cop", "luck" became "lock".',
    fix: 'Keep the lips completely unrounded and the sound short and central.',
    severity: 'medium',
  },
  'ʌ>ɔ': {
    label: 'You rounded your lips on /u/',
    detail: '"But" drifted toward "bought".',
    fix: '/ʌ/ has NO lip rounding at all.',
    severity: 'medium',
  },
  'ɔ>oʊ': {
    label: 'You said /oh/ instead of /aw/',
    detail: '"Law" became "low", "caught" became "coat", "ball" became "bowl".',
    fix: '/ɔ/ is one steady open sound. /oʊ/ glides and closes. Keep the mouth open and still.',
    severity: 'medium',
  },
  'oʊ>ɔ': {
    label: 'You said /aw/ instead of /oh/',
    detail: '"Coat" became "caught".',
    fix: 'Let the sound MOVE — start open and finish with the lips tighter.',
    severity: 'medium',
  },
  'ə>æ': { label: 'You gave an unstressed vowel its full value', detail: 'Unstressed syllables in English collapse to a weak "uh".', fix: 'Say the stressed syllable strongly, then make everything else lazy and short.', severity: 'high' },
  'ə>ɑ': { label: 'You gave an unstressed vowel its full value', detail: 'This is what makes speech sound syllable-timed rather than English.', fix: 'Relax completely on unstressed syllables — barely move your mouth.', severity: 'high' },
  'ə>ɛ': { label: 'You gave an unstressed vowel its full value', detail: 'The spelled vowel is not the spoken vowel here.', fix: 'Reduce it to a neutral "uh".', severity: 'high' },
  'ə>oʊ': { label: 'You gave an unstressed vowel its full value', detail: 'Spelling misled you — this "o" is a schwa.', fix: 'Reduce it to a neutral "uh".', severity: 'high' },
  'ŋ>n': { label: 'You said /n/ instead of /ng/', detail: '"Sing" became "sin", "thing" became "thin".', fix: 'Raise the BACK of the tongue to the soft palate and let the sound out through the nose.', severity: 'medium' },
  'l>r': { label: 'You said /r/ instead of /l/', detail: '"Light" became "right".', fix: 'For /l/ the tongue TIP must touch the ridge behind the teeth.', severity: 'high' },
  'r>l': { label: 'You said /l/ instead of /r/', detail: '"Right" became "light".', fix: 'For /r/ the tongue touches nothing at all — it floats.', severity: 'high' },
  'f>p': { label: 'You said /p/ instead of /f/', detail: 'Your two lips touched. /f/ uses teeth on lip.', fix: 'Rest your upper teeth on your lower lip and blow — you should be able to hold "ffff".', severity: 'high' },
  'v>b': { label: 'You said /b/ instead of /v/', detail: 'Your two lips touched and stopped the air.', fix: 'Upper teeth on lower lip, voice on, air keeps flowing.', severity: 'high' },
  's>ʃ': { label: 'You said /sh/ instead of /s/', detail: 'Your tongue was too far back and your lips were rounded.', fix: 'Flatten the lips and move the tongue tip forward.', severity: 'medium' },
  'ʃ>s': { label: 'You said /s/ instead of /sh/', detail: '"She" became "see", "ship" became "sip".', fix: 'Pull the tongue back a little and push the lips forward.', severity: 'medium' },
  'tʃ>ʃ': { label: 'You said /sh/ instead of /ch/', detail: 'The sound needs a stop before the friction.', fix: 'Touch the tongue to the ridge first, then release into "sh".', severity: 'medium' },
  'dʒ>z': { label: 'You said /z/ instead of /j/', detail: 'The tongue never touched the ridge.', fix: 'Stop the air with the tongue first, then release.', severity: 'medium' },
  'eɪ>ɛ': { label: 'Your /ay/ did not glide', detail: '"Late" drifted toward "let", "pain" toward "pen".', fix: '/eɪ/ MOVES — start mid and finish near "ee". Your jaw should close as you say it.', severity: 'medium' },
  'oʊ>ʌ': { label: 'Your /oh/ did not glide', detail: 'The sound stayed flat.', fix: 'Round the lips and let them tighten as the sound finishes.', severity: 'medium' },
  'aɪ>æ': { label: 'Your /igh/ did not glide', detail: 'The sound was cut short.', fix: 'Start with the mouth wide open and travel up toward "ee".', severity: 'medium' },
  'aʊ>ɔ': { label: 'Your /ow/ did not glide', detail: '"House" drifted toward "hoss".', fix: 'Start wide open, then round the lips as you finish.', severity: 'medium' },
  'ɝ>ə': { label: 'Your /er/ lost its colour', detail: 'The r-quality was missing.', fix: 'In American English, curl or bunch the tongue through the whole vowel. In British English it is a long pure "uh" — pick one and be consistent.', severity: 'low' },
};

// A generic fallback when the pair is not in the table.
function genericDiagnosis(target, heard) {
  const t = getPhoneme(target);
  const h = getPhoneme(heard);
  if (!t) return null;
  if (!h) {
    return {
      label: `/${target}/ came out as something else`,
      detail: `The sound that was heard was not a clear /${target}/.`,
      fix: t.how ? t.how[0] : 'Slow down and shape this sound deliberately.',
      severity: 'medium',
    };
  }
  return {
    label: `You said /${heard}/ instead of /${target}/`,
    detail: `${h.name || heard} was heard where ${t.name || target} was needed.`,
    fix: t.how ? t.how[0] : 'Slow down and shape this sound deliberately.',
    severity: 'medium',
  };
}

// ── Cost function ────────────────────────────────────────────
function featureDistance(a, b) {
  const fa = FEATURES[a];
  const fb = FEATURES[b];
  if (!fa || !fb) return 1.0;
  if (fa.type !== fb.type) return 1.0;        // vowel vs consonant: maximally different
  let d = 0;
  if (fa.type === 'C') {
    if (fa.voice !== fb.voice) d += 0.3;
    if (fa.place !== fb.place) d += 0.35;
    if (fa.manner !== fb.manner) d += 0.35;
  } else {
    if (fa.height !== fb.height) d += 0.3;
    if (fa.backness !== fb.backness) d += 0.3;
    if (fa.rounding !== fb.rounding) d += 0.2;
    if (fa.length !== fb.length) d += 0.2;
  }
  return Math.min(1, d);
}

function subCost(target, heard) {
  if (target === heard) return 0;
  // Known L1 confusions get a low cost so they align as substitutions
  // rather than being split into a deletion plus an insertion.
  if (CONFUSIONS[`${target}>${heard}`]) return 0.25;
  return 0.4 + 0.6 * featureDistance(target, heard);
}

const GAP = 0.85;

/**
 * Align two phoneme sequences.
 * @returns array of ops: {type:'match'|'sub'|'del'|'ins', target, heard, index}
 */
export function alignPhonemes(target, heard) {
  const n = target.length;
  const m = heard.length;
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const bt = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));

  for (let i = 1; i <= n; i++) { dp[i][0] = i * GAP; bt[i][0] = 1; }   // 1 = deletion
  for (let j = 1; j <= m; j++) { dp[0][j] = j * GAP; bt[0][j] = 2; }   // 2 = insertion

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const diag = dp[i - 1][j - 1] + subCost(target[i - 1], heard[j - 1]);
      const del = dp[i - 1][j] + GAP;
      const ins = dp[i][j - 1] + GAP;
      if (diag <= del && diag <= ins) { dp[i][j] = diag; bt[i][j] = 0; }
      else if (del <= ins) { dp[i][j] = del; bt[i][j] = 1; }
      else { dp[i][j] = ins; bt[i][j] = 2; }
    }
  }

  const ops = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const move = i === 0 ? 2 : j === 0 ? 1 : bt[i][j];
    if (move === 0) {
      const t = target[i - 1], h = heard[j - 1];
      ops.push({ type: t === h ? 'match' : 'sub', target: t, heard: h, index: i - 1 });
      i--; j--;
    } else if (move === 1) {
      ops.push({ type: 'del', target: target[i - 1], heard: null, index: i - 1 });
      i--;
    } else {
      ops.push({ type: 'ins', target: null, heard: heard[j - 1], index: i });
      j--;
    }
  }
  ops.reverse();
  return { ops, distance: dp[n][m] };
}

/**
 * Turn an alignment into a scored, human-readable report.
 * @param {string[]} target  target phonemes
 * @param {string[]} heard   phonemes as recognised
 * @param {object[]} syllables  syllable structure, for locating errors
 */
export function diagnose(target, heard, syllables = []) {
  const { ops, distance } = alignPhonemes(target, heard);

  // Map each target phoneme index to its syllable.
  const syllOf = [];
  if (syllables.length) {
    syllables.forEach((s, si) => {
      const count = s.onset.length + 1 + s.coda.length;
      for (let k = 0; k < count; k++) syllOf.push(si);
    });
  }

  const issues = [];
  for (const op of ops) {
    if (op.type === 'match') continue;
    let d;
    if (op.type === 'sub') {
      d = CONFUSIONS[`${op.target}>${op.heard}`] || genericDiagnosis(op.target, op.heard);
    } else if (op.type === 'del') {
      const t = getPhoneme(op.target);
      d = {
        label: `You dropped the /${op.target}/`,
        detail: `The ${t?.name || op.target} sound was missing.`,
        fix: t?.how ? t.how[0] : 'Make sure this sound is actually produced.',
        severity: 'high',
      };
    } else {
      d = {
        label: `You added an extra /${op.heard}/`,
        detail: op.heard === 'ɪ' || op.heard === 'ə'
          ? 'A vowel was inserted that should not be there — this usually happens before s-clusters ("school" → "ischool") or between consonants.'
          : 'An extra sound appeared.',
        fix: 'Run the consonants together without letting a vowel slip in between.',
        severity: 'medium',
      };
    }
    if (!d) continue;
    issues.push({
      ...d,
      type: op.type,
      target: op.target,
      heard: op.heard,
      index: op.index,
      syllable: syllOf[op.index] ?? null,
    });
  }

  // Score: proportion of target phonemes produced correctly, weighted so
  // that high-severity errors cost more.
  const weight = { high: 1.0, medium: 0.7, low: 0.4 };
  const penalty = issues.reduce((a, x) => a + (weight[x.severity] ?? 0.7), 0);
  const score = Math.max(0, Math.round(100 * (1 - penalty / Math.max(1, target.length))));

  return { ops, issues, score, distance };
}

/** Which phonemes in the target were produced correctly? (for highlighting) */
export function correctnessMap(ops, targetLength) {
  const map = new Array(targetLength).fill('missing');
  for (const op of ops) {
    if (op.type === 'match') map[op.index] = 'correct';
    else if (op.type === 'sub') map[op.index] = 'wrong';
    else if (op.type === 'del') map[op.index] = 'dropped';
  }
  return map;
}
