// ─────────────────────────────────────────────────────────────
// AUDIO CAPTURE & ACOUSTIC ANALYSIS
//
// Speech recognition tells us WHICH sounds were heard. It tells us nothing
// about rhythm — and rhythm (syllable count, stress placement, pace) is
// where Indian-English speakers lose most of their intelligibility.
//
// So we also record the raw audio and analyse the energy envelope directly:
//   • short-time RMS  →  syllable nuclei  →  syllable count
//   • peak prominence →  which syllable was stressed
//   • total duration  →  pace
//
// All of it runs in the browser. Nothing is uploaded anywhere.
// ─────────────────────────────────────────────────────────────

export function micSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

/**
 * Record from the microphone until stop() is called.
 * @returns {{ stop: () => Promise<{blob, url, samples, sampleRate}> }}
 */
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });

  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
    .find(t => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t));

  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  rec.start(100);

  // Live level metering, so the UI can show the user that the mic is working.
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const src = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  src.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);

  // ── Voice activity detection ──
  // The old flow made you tap to start, speak, then tap again to stop, and
  // capped every attempt at a fixed 9 seconds. That is what made checking
  // feel slow. Instead we learn the room's noise floor for ~250 ms, then
  // watch for speech and end the take shortly after you stop talking.
  let noiseFloor = 0.02;
  let calibFrames = 0;
  let speechStarted = false;
  let quietFrames = 0;
  let loudFrames = 0;

  const rawLevel = () => {
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    return Math.sqrt(sum / buf.length);
  };

  return {
    /** Current input level, 0..1 — for a live meter. */
    level() {
      return Math.min(1, rawLevel() * 4);
    },

    /**
     * Call once per animation frame. Returns the current phase:
     *   'calibrating' | 'waiting' | 'speaking' | 'ended'
     * 'ended' means speech started and has now stopped — time to finish.
     */
    detect() {
      const v = rawLevel();

      // ~250 ms of calibration at 60fps.
      if (calibFrames < 15) {
        calibFrames++;
        noiseFloor = calibFrames === 1 ? v : noiseFloor * 0.7 + v * 0.3;
        return 'calibrating';
      }

      const onThreshold = Math.max(0.012, noiseFloor * 3.2);
      const offThreshold = Math.max(0.008, noiseFloor * 2.0);

      if (!speechStarted) {
        // Require a few consecutive loud frames so a cough or a click does
        // not trigger the take.
        loudFrames = v > onThreshold ? loudFrames + 1 : 0;
        if (loudFrames >= 3) { speechStarted = true; quietFrames = 0; }
        return speechStarted ? 'speaking' : 'waiting';
      }

      // ~450 ms of quiet ends the take. Long enough to survive the pause
      // inside a word like "sixth", short enough to feel instant.
      quietFrames = v < offThreshold ? quietFrames + 1 : 0;
      return quietFrames >= 27 ? 'ended' : 'speaking';
    },

    hasSpeech: () => speechStarted,
    async stop() {
      const done = new Promise(res => { rec.onstop = res; });
      rec.stop();
      await done;
      stream.getTracks().forEach(t => t.stop());

      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      const url = URL.createObjectURL(blob);

      let samples = null, sampleRate = 0;
      try {
        const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
        samples = audio.getChannelData(0);
        sampleRate = audio.sampleRate;
      } catch { /* decoding can fail on some mobile codecs; analysis is optional */ }
      await ctx.close().catch(() => {});

      return { blob, url, samples, sampleRate };
    },
  };
}

// ── Envelope analysis ────────────────────────────────────────

/** Short-time RMS energy envelope. */
function energyEnvelope(samples, sampleRate, frameMs = 25, hopMs = 10) {
  const frame = Math.max(1, Math.round((frameMs / 1000) * sampleRate));
  const hop = Math.max(1, Math.round((hopMs / 1000) * sampleRate));
  const out = [];
  for (let i = 0; i + frame <= samples.length; i += hop) {
    let sum = 0;
    for (let k = 0; k < frame; k++) { const v = samples[i + k]; sum += v * v; }
    out.push(Math.sqrt(sum / frame));
  }
  return out;
}

/** Simple moving-average smoothing. */
function smooth(arr, w = 5) {
  const out = new Array(arr.length).fill(0);
  const half = Math.floor(w / 2);
  for (let i = 0; i < arr.length; i++) {
    let sum = 0, n = 0;
    for (let k = -half; k <= half; k++) {
      const j = i + k;
      if (j >= 0 && j < arr.length) { sum += arr[j]; n++; }
    }
    out[i] = sum / n;
  }
  return out;
}

/**
 * Analyse a recording: how many syllables, which one was loudest, how long.
 * Approximate by nature — an energy envelope is not a phonetic transcription —
 * but reliable enough to catch a missing syllable or misplaced stress.
 */
export function analyseAudio(samples, sampleRate) {
  if (!samples || !sampleRate) return null;

  const hopMs = 10;
  const env = smooth(energyEnvelope(samples, sampleRate, 25, hopMs), 7);
  if (!env.length) return null;

  const peak = Math.max(...env);
  if (peak < 0.005) return { silent: true, syllableCount: 0, durationMs: 0, peaks: [] };

  // Speech region: everything above 12% of the peak.
  const floor = peak * 0.12;
  let first = env.findIndex(v => v > floor);
  let last = env.length - 1;
  while (last > first && env[last] <= floor) last--;
  if (first < 0) return { silent: true, syllableCount: 0, durationMs: 0, peaks: [] };

  const durationMs = (last - first + 1) * hopMs;

  // Syllable nuclei: local maxima that rise clearly above the surrounding
  // valleys. The dip threshold suppresses ripples inside one vowel.
  const nuclei = [];
  const dipRatio = 0.62;
  let i = first;
  while (i <= last) {
    // climb to a local maximum
    let m = i;
    while (m < last && env[m + 1] >= env[m]) m++;
    const height = env[m];
    if (height > peak * 0.22) {
      const prev = nuclei[nuclei.length - 1];
      if (!prev) {
        nuclei.push({ frame: m, height });
      } else {
        // Keep it only if the envelope dipped enough between the two peaks.
        let valley = Infinity;
        for (let k = prev.frame; k <= m; k++) valley = Math.min(valley, env[k]);
        if (valley < Math.min(prev.height, height) * dipRatio) {
          nuclei.push({ frame: m, height });
        } else if (height > prev.height) {
          nuclei[nuclei.length - 1] = { frame: m, height };
        }
      }
    }
    // descend past the maximum
    let d = m;
    while (d < last && env[d + 1] <= env[d]) d++;
    i = Math.max(m + 1, d);
  }

  const loudest = nuclei.reduce((best, p, idx) => (p.height > (nuclei[best]?.height ?? -1) ? idx : best), 0);

  return {
    silent: false,
    durationMs,
    syllableCount: nuclei.length,
    stressedSyllable: nuclei.length ? loudest : null,
    peaks: nuclei.map(p => ({ timeMs: (p.frame - first) * hopMs, level: p.height / peak })),
    // Normalised envelope for drawing a waveform.
    envelope: env.slice(first, last + 1).map(v => v / peak),
  };
}

/**
 * Compare the recorded rhythm against the target word's structure.
 * Returns feedback items about syllable count, stress placement and pace.
 */
export function rhythmFeedback(analysis, pron) {
  const out = [];
  if (!analysis || analysis.silent || !pron) return out;

  const expected = pron.syllables.length;
  const heard = analysis.syllableCount;

  if (heard > 0 && Math.abs(heard - expected) >= 1) {
    if (heard > expected) {
      out.push({
        kind: 'syllables',
        severity: heard - expected >= 2 ? 'high' : 'medium',
        label: `You used about ${heard} beats; this word has ${expected}`,
        detail: 'Extra beats usually mean a vowel was inserted between consonants — "school" said as "is-cool", or "films" as "fil-ums".',
        fix: 'Run the consonants together. Say the cluster as one movement, without letting a vowel slip in.',
      });
    } else {
      out.push({
        kind: 'syllables',
        severity: 'medium',
        label: `You used about ${heard} beats; this word has ${expected}`,
        detail: 'A syllable was swallowed. This often happens when unstressed syllables are dropped entirely rather than just reduced.',
        fix: 'Keep every syllable present — the weak ones stay short, but they still have to be there.',
      });
    }
  }

  // Stress placement — only meaningful when the syllable count roughly matched.
  if (heard === expected && expected > 1 && analysis.stressedSyllable !== null) {
    const want = pron.stressIndex;
    if (want >= 0 && analysis.stressedSyllable !== want) {
      out.push({
        kind: 'stress',
        severity: 'high',
        label: `You stressed syllable ${analysis.stressedSyllable + 1}; the stress belongs on syllable ${want + 1}`,
        detail: 'English is stress-timed. Putting the beat on the wrong syllable makes a word hard to recognise even when every sound is correct.',
        fix: `Say it as ${pron.syllables.map((s, i) => (i === want ? 'DA' : 'da')).join('-')} — louder, longer and higher on the stressed beat.`,
      });
    }
  }

  // Pace — roughly 180-320 ms per syllable is a natural careful-speech range.
  if (heard > 0) {
    const perSyl = analysis.durationMs / heard;
    if (perSyl > 460) {
      out.push({ kind: 'pace', severity: 'low', label: 'Quite slow', detail: 'Good for practice, but try it again at a natural speed once the sounds are right.', fix: 'Aim for a steady conversational pace.' });
    } else if (perSyl < 120) {
      out.push({ kind: 'pace', severity: 'low', label: 'Very fast', detail: 'Rushing tends to blur the vowels and hide the stress.', fix: 'Slow down enough that the stressed syllable clearly stands out.' });
    }
  }

  return out;
}
