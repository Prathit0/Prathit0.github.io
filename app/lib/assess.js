// ─────────────────────────────────────────────────────────────
// PRONUNCIATION ASSESSMENT
//
// The pipeline that answers "was that right, and what exactly was wrong?"
//
//   1. Record the learner (audio.js) AND run browser speech recognition
//      at the same time.
//   2. Take every recognition alternative, convert each to phonemes with
//      the same G2P engine used for the target, and align them.
//   3. Keep the best-scoring alignment — that is our best estimate of what
//      was actually said.
//   4. Add rhythm findings from the raw audio (syllables, stress, pace).
//   5. Merge into one report with a score and specific, actionable fixes.
//
// HONEST LIMITATION: browser speech recognition is a word recogniser, not a
// phoneme recogniser. It biases toward real English words, so it will not
// catch every subtle vowel slip, and a perfect transcript does not prove a
// perfect accent. What it does catch reliably is the errors that change the
// word — which are exactly the errors that break intelligibility. The rhythm
// analysis is measured from your actual audio and is independent of this.
// ─────────────────────────────────────────────────────────────

import { pronounce } from './g2p.js';
import { diagnose, correctnessMap } from './align.js';
import { analyseAudio, rhythmFeedback } from './audio.js';

export function speechRecognitionSupported() {
  return typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

const ACCENT_LANG = { indian: 'en-IN', british: 'en-GB', american: 'en-US' };

/**
 * Run one round of speech recognition.
 *
 * Built for LATENCY. Three things matter:
 *  • interimResults is on, so the caller can show words as they are heard
 *    instead of staring at a spinner.
 *  • The moment a FINAL result arrives we resolve — we never wait for the
 *    recogniser's own end-of-session event, which can lag by a second or more.
 *  • If the session ends without a final result we fall back to the best
 *    interim we saw, rather than throwing away a perfectly usable transcript
 *    and reporting "no speech".
 *
 * @param onPartial called with the live transcript as it updates
 * @returns alternatives (best first), or [] if genuinely nothing was heard
 */
export function listenOnce({ accent = 'american', timeoutMs = 7000, onReady, onPartial } = {}) {
  return new Promise((resolve, reject) => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) return reject(new Error('unsupported'));

    const rec = new Ctor();
    rec.lang = ACCENT_LANG[accent] || 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;

    let settled = false;
    let lastInterim = '';

    const finish = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { rec.abort(); } catch {}     // abort, not stop — returns immediately
      resolve(val);
    };

    const timer = setTimeout(() => {
      finish(lastInterim ? [{ transcript: lastInterim, confidence: 0.4 }] : []);
    }, timeoutMs);

    rec.onresult = (e) => {
      // Walk every result; take the first final one, else remember the interim.
      for (let r = 0; r < e.results.length; r++) {
        const res = e.results[r];
        if (res.isFinal) {
          const alts = [];
          for (let i = 0; i < res.length; i++) {
            const t = (res[i].transcript || '').trim();
            if (t) alts.push({ transcript: t, confidence: res[i].confidence ?? 0 });
          }
          if (alts.length) return finish(alts);
        } else {
          const t = (res[0]?.transcript || '').trim();
          if (t) { lastInterim = t; onPartial?.(t); }
        }
      }
    };

    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') {
        return finish(lastInterim ? [{ transcript: lastInterim, confidence: 0.4 }] : []);
      }
      if (!settled) { settled = true; clearTimeout(timer); reject(new Error(e.error || 'recognition-failed')); }
    };

    // Session closed without a final result — use the best interim we have.
    rec.onend = () => finish(lastInterim ? [{ transcript: lastInterim, confidence: 0.5 }] : []);

    try { rec.start(); } catch (err) { clearTimeout(timer); return reject(err); }
    onReady?.({
      stop: () => { try { rec.stop(); } catch {} },       // asks for a final result
      abort: () => { try { rec.abort(); } catch {} },     // gives up immediately
    });
  });
}

/** Normalise a transcript for comparison. */
function norm(s) {
  return String(s || '').toLowerCase().replace(/[^a-z' ]/g, '').trim();
}

/**
 * Build the full report.
 *
 * @param {object} opts
 * @param {string} opts.word          the word the learner was asked to say
 * @param {object} opts.pron          pronounce(word) result
 * @param {Array}  opts.alternatives  ASR alternatives [{transcript, confidence}]
 * @param {Float32Array} opts.samples raw audio (optional)
 * @param {number} opts.sampleRate
 */
export function buildReport({ word, pron, alternatives = [], samples = null, sampleRate = 0 }) {
  const target = pron.phonemes;
  const targetWord = norm(word);

  // ── Rhythm, measured from the audio itself ──
  const analysis = samples ? analyseAudio(samples, sampleRate) : null;
  const rhythm = rhythmFeedback(analysis, pron);

  // ── Nothing heard at all ──
  if (!alternatives.length) {
    if (analysis && !analysis.silent) {
      return {
        status: 'unrecognised',
        score: null,
        word,
        exactMatch: false,
        heardText: null,
        issues: [],
        rhythm,
        analysis,
        map: correctnessMap([], target.length),
        summary: 'We could hear you, but the speech recogniser could not make out a word. That usually means the sounds drifted a long way from any English word — or the microphone picked up background noise.',
      };
    }
    return {
      status: 'no-audio',
      score: null,
      word,
      exactMatch: false,
      heardText: null,
      issues: [],
      rhythm,
      analysis,
      map: correctnessMap([], target.length),
      summary: 'No speech was detected. Check that the microphone is allowed and try again, speaking clearly into it.',
    };
  }

  // ── Score every alternative, keep the best ──
  let best = null;
  for (const alt of alternatives) {
    const heardWord = norm(alt.transcript);
    if (!heardWord) continue;

    const exact = heardWord === targetWord;
    const heardPron = pronounce(heardWord);
    if (!heardPron) continue;

    const d = diagnose(target, heardPron.phonemes, pron.syllables);
    // An exact word match is strong evidence the sounds were right, even if
    // our G2P of the transcript differs slightly from our G2P of the target.
    const effective = exact ? 100 : d.score;

    if (!best || effective > best.effective) {
      best = { alt, heardWord, heardPron, exact, effective, ...d };
    }
  }

  if (!best) {
    return {
      status: 'unrecognised', score: null, word, exactMatch: false, heardText: alternatives[0]?.transcript || null,
      issues: [], rhythm, analysis, map: correctnessMap([], target.length),
      summary: 'The recogniser returned something we could not analyse. Try again in a quieter place.',
    };
  }

  // ── Combine phoneme score with rhythm penalties ──
  const rhythmPenalty = rhythm.reduce((a, r) => a + (r.severity === 'high' ? 12 : r.severity === 'medium' ? 7 : 2), 0);
  const score = Math.max(0, Math.min(100, Math.round(best.effective - rhythmPenalty)));

  const status = score >= 88 ? 'good' : score >= 65 ? 'close' : 'needs-work';

  return {
    status,
    score,
    word,
    exactMatch: best.exact,
    heardText: best.alt.transcript,
    confidence: best.alt.confidence,
    issues: best.exact ? [] : best.issues,
    ops: best.ops,
    map: correctnessMap(best.ops, target.length),
    heardPhonemes: best.heardPron.phonemes,
    rhythm,
    analysis,
    summary: summarise({ status, exact: best.exact, issues: best.exact ? [] : best.issues, rhythm, heard: best.alt.transcript, word }),
  };
}

function summarise({ status, exact, issues, rhythm, heard, word }) {
  if (exact && !rhythm.length) {
    return 'Clear and correct. The recogniser understood exactly the word you meant, and your rhythm matched the target.';
  }
  if (exact && rhythm.length) {
    return `The sounds were right — the word came through clearly. What is holding it back is rhythm: ${rhythm[0].label.toLowerCase()}.`;
  }
  const high = issues.filter(i => i.severity === 'high');
  if (status === 'good') {
    return `Very close. ${issues.length ? issues[0].label + '.' : ''} Almost everything landed.`;
  }
  if (high.length) {
    return `It was heard as "${heard}" rather than "${word}". The main problem: ${high[0].label.toLowerCase()}.`;
  }
  if (issues.length) {
    return `It was heard as "${heard}". ${issues[0].label}.`;
  }
  return `It was heard as "${heard}" rather than "${word}".`;
}

/**
 * Roll a report up into per-phoneme outcomes, for progress tracking.
 * @returns {Array<{phoneme, correct}>}
 */
export function phonemeOutcomes(report, pron) {
  if (!report || !report.map) return [];
  return pron.phonemes.map((p, i) => ({
    phoneme: p,
    correct: report.map[i] === 'correct',
  }));
}
