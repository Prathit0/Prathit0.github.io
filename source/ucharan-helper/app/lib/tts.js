// ─────────────────────────────────────────────────────────────
// SPEECH SYNTHESIS
//
// One important change from the old version: the default voice is no longer
// en-IN. An Indian-English TTS voice reproduces the exact accent features a
// learner is trying to move away from — including retroflex /t/ and the
// missing v/w distinction — so using it as the model is self-defeating.
//
// Native-speaker voices (en-US / en-GB) are the default. en-IN stays
// available on purpose, as a comparison reference.
// ─────────────────────────────────────────────────────────────

let cachedVoices = null;

export function ttsSupported() {
  return typeof window !== 'undefined' && !!window.speechSynthesis;
}

export function loadVoices() {
  if (!ttsSupported()) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices || [];
}

export function onVoicesReady(cb) {
  if (!ttsSupported()) return () => {};
  const handler = () => { loadVoices(); cb(loadVoices()); };
  window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  loadVoices();
  if (cachedVoices?.length) cb(cachedVoices);
  return () => window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
}

const ACCENT_PREFS = {
  american: ['en-US', 'en-CA', 'en'],
  british: ['en-GB', 'en-IE', 'en'],
  indian: ['en-IN', 'en-GB', 'en'],
  australian: ['en-AU', 'en-GB', 'en'],
};

// Voices that are noticeably better than the platform default, where present.
const PREFERRED_NAMES = [
  'Google US English', 'Google UK English Female', 'Google UK English Male',
  'Samantha', 'Daniel', 'Karen', 'Microsoft Aria', 'Microsoft Guy',
  'Microsoft Sonia', 'Microsoft Ryan',
];

export function pickVoice(accent = 'american') {
  const voices = loadVoices();
  if (!voices.length) return null;
  const prefs = ACCENT_PREFS[accent] || ACCENT_PREFS.american;

  for (const lang of prefs) {
    const matches = voices.filter(v => v.lang?.replace('_', '-').startsWith(lang));
    if (!matches.length) continue;
    const nice = matches.find(v => PREFERRED_NAMES.some(n => v.name.includes(n)));
    if (nice) return nice;
    const local = matches.find(v => v.localService);
    return local || matches[0];
  }
  return voices.find(v => v.lang?.startsWith('en')) || voices[0];
}

/**
 * Speak text.
 * @param {string} text
 * @param {object} opts { accent, rate, pitch, onEnd, onStart }
 * @returns {boolean} whether speech was started
 */
export function speak(text, { accent = 'american', rate = 1, pitch = 1, onStart, onEnd, onError } = {}) {
  if (!ttsSupported() || !text) return false;
  window.speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(String(text));
  const voice = pickVoice(accent);
  if (voice) { u.voice = voice; u.lang = voice.lang; }
  else u.lang = (ACCENT_PREFS[accent] || ['en-US'])[0];

  u.rate = Math.max(0.1, Math.min(2, rate));
  u.pitch = Math.max(0, Math.min(2, pitch));
  if (onStart) u.onstart = onStart;
  if (onEnd) u.onend = onEnd;
  u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') onError?.(e); onEnd?.(); };

  window.speechSynthesis.speak(u);
  return true;
}

/**
 * Speak a word one syllable at a time, with a gap between each — the single
 * most useful listening aid for a long word.
 */
export function speakSyllables(pron, { accent = 'american', rate = 0.6, gapMs = 320, onEnd } = {}) {
  if (!ttsSupported() || !pron?.syllables?.length) return false;
  window.speechSynthesis.cancel();

  // Speak the spelling-ish rendering of each syllable so the TTS engine has
  // something pronounceable, and stretch the stressed one.
  const parts = syllableSpellings(pron);
  let i = 0;
  const next = () => {
    if (i >= parts.length) { onEnd?.(); return; }
    const { text, stress } = parts[i++];
    speak(text, {
      accent,
      rate: stress === 1 ? rate * 0.9 : rate,
      pitch: stress === 1 ? 1.15 : 0.95,
      onEnd: () => setTimeout(next, gapMs),
    });
  };
  next();
  return true;
}

/**
 * Split the ORIGINAL SPELLING into chunks matching the syllable count, so
 * each chunk is something a TTS engine can actually pronounce. Phonemes and
 * IPA are not speakable by browser TTS.
 */
export function syllableSpellings(pron) {
  const word = pron.word || '';
  const n = pron.syllables.length;
  if (n <= 1) return [{ text: word, stress: 1 }];

  // Split the spelling at vowel-group boundaries, then merge to n chunks.
  const parts = [];
  let cur = '';
  let seenVowel = false;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const isV = 'aeiouy'.includes(ch);
    if (isV && seenVowel && !'aeiouy'.includes(word[i - 1])) {
      // Start a new chunk one consonant back, if there is one to spare.
      if (cur.length > 1) { parts.push(cur.slice(0, -1)); cur = cur.slice(-1); }
      else { parts.push(cur); cur = ''; }
      seenVowel = false;
    }
    cur += ch;
    if (isV) seenVowel = true;
  }
  if (cur) parts.push(cur);

  // Reconcile with the true syllable count.
  while (parts.length > n) {
    parts[parts.length - 2] += parts[parts.length - 1];
    parts.pop();
  }
  while (parts.length < n && parts.length) parts.push('');

  return parts.map((text, i) => ({ text: text || word, stress: pron.syllables[i]?.stress ?? 0 }));
}

export function cancelSpeech() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}
