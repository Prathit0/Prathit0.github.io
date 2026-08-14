"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, ScoreRing, SEVERITY, Empty } from './ui.js';
import { speak, speakSyllables } from '../lib/tts.js';
import { startRecording, micSupported } from '../lib/audio.js';
import { listenOnce, buildReport, speechRecognitionSupported, phonemeOutcomes } from '../lib/assess.js';
import { getPhoneme } from '../lib/phonemes.js';

export default function PronunciationCheck({ result, settings, onResult, onPickWord }) {
  const [state, setState] = useState('idle');   // idle | waiting | speaking | analysing | done | error
  const [report, setReport] = useState(null);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState(null);
  const [playbackUrl, setPlaybackUrl] = useState(null);
  const [partial, setPartial] = useState('');

  const recRef = useRef(null);
  const rafRef = useRef(null);
  const asrRef = useRef(null);
  const urlRef = useRef(null);
  const stoppingRef = useRef(false);

  const asrOK = speechRecognitionSupported();
  const micOK = micSupported();

  // Reset when the target word changes.
  useEffect(() => {
    setReport(null);
    setState('idle');
    setError(null);
  }, [result?.key]);

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const stop = useCallback(async () => {
    if (stoppingRef.current) return;
    stoppingRef.current = true;

    cancelAnimationFrame(rafRef.current);
    setLevel(0);
    setState('analysing');

    // Ask the recogniser to finalise, and stop the recorder, AT THE SAME TIME.
    // Waiting for one before starting the other used to add hundreds of ms.
    try { asrRef.current?.stop?.(); } catch {}
    const audioPromise = recRef.current ? recRef.current.stop().catch(() => null) : Promise.resolve(null);
    const asrPromise = asrRef.current?.promise ?? Promise.resolve([]);

    const [audio, alternatives] = await Promise.all([audioPromise, asrPromise.catch(() => [])]);
    recRef.current = null;

    if (audio?.url) {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = audio.url;
      setPlaybackUrl(audio.url);
    }

    const rep = buildReport({
      word: result.word,
      pron: result.pron,
      alternatives: alternatives || [],
      samples: audio?.samples || null,
      sampleRate: audio?.sampleRate || 0,
    });

    setReport(rep);
    setState('done');
    setPartial('');
    onResult?.(rep, phonemeOutcomes(rep, result.pron));
  }, [result, onResult]);

  const start = useCallback(async () => {
    setError(null);
    setReport(null);
    setPartial('');
    stoppingRef.current = false;

    try {
      const rec = await startRecording();
      recRef.current = rec;

      // Kick off recognition in parallel; keep a handle so we can stop it.
      if (asrOK) {
        const handle = {};
        handle.promise = listenOnce({
          accent: settings.accent,
          timeoutMs: 7000,
          onReady: (r) => { handle.stop = r.stop; handle.abort = r.abort; },
          onPartial: (t) => setPartial(t),
        }).catch(() => []);
        asrRef.current = handle;
      } else {
        asrRef.current = { promise: Promise.resolve([]) };
      }

      setState('waiting');

      // Voice-activity loop: end the take automatically once speech stops,
      // so there is no second tap and no fixed wait.
      const started = Date.now();
      const tick = () => {
        if (!recRef.current) return;
        setLevel(rec.level());
        const phase = rec.detect();

        if (phase === 'speaking') setState('speaking');

        const elapsed = Date.now() - started;
        // Speech finished, or the take has run long, or nobody spoke at all.
        if (phase === 'ended' || elapsed > 7000 || (!rec.hasSpeech() && elapsed > 4500)) {
          stop();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      setError(
        e?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access in your browser settings and try again.'
          : 'Could not start the microphone. Check that no other app is using it.'
      );
      setState('error');
    }
  }, [asrOK, settings.accent, stop]);

  if (!result) {
    return <Empty icon={<Icon.Mic s={40} />} title="Pick a word first"
      body="Search for a word, then come back here to record yourself saying it." />;
  }

  if (!micOK) {
    return (
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Microphone not available</h3>
        <p style={{ fontSize: 13.5, color: C.dim, lineHeight: 1.6 }}>
          This browser does not expose microphone access, or the page is not served over HTTPS.
          Recording requires a secure connection. Everything else in the app still works.
        </p>
      </Card>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* ── Target ───────────────────────────────────────── */}
      <Card style={{ padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: 8 }}>
          Say this word
        </div>
        <div style={{ fontSize: 32, fontWeight: 750, letterSpacing: '-.5px', marginBottom: 6 }}>{result.word}</div>
        <code style={{ fontSize: 15, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{result.pron.ipa}/</code>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
          <Btn onClick={() => speak(result.word, { accent: settings.accent })}><Icon.Play s={14} /> Hear it</Btn>
          <Btn onClick={() => speak(result.word, { accent: settings.accent, rate: 0.55 })}><Icon.Slow s={14} /> Slow</Btn>
          <Btn onClick={() => speakSyllables(result.pron, { accent: settings.accent })}><Icon.Layers s={14} /> Syllables</Btn>
        </div>
      </Card>

      {/* ── Record ───────────────────────────────────────── */}
      <Card style={{ padding: 24, textAlign: 'center' }}>
        {(() => {
          const live = state === 'waiting' || state === 'speaking';
          return (
            <button
              className="uh-btn"
              onClick={live ? stop : start}
              disabled={state === 'analysing'}
              style={{
                width: 92, height: 92, borderRadius: 46, border: 'none',
                cursor: state === 'analysing' ? 'wait' : 'pointer',
                background: state === 'speaking'
                  ? `radial-gradient(circle, ${C.bad}, #c2404f)`
                  : state === 'waiting'
                    ? `radial-gradient(circle, ${C.good}, #14a374)`
                    : `linear-gradient(135deg, ${C.accent}, #9a7cff)`,
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto', position: 'relative',
                boxShadow: live
                  ? `0 0 0 ${8 + level * 26}px ${state === 'speaking' ? 'rgba(244,112,127,' : 'rgba(34,201,143,'}${(0.18 - level * 0.09).toFixed(3)})`
                  : `0 8px 30px rgba(124,108,247,.32)`,
                transition: 'box-shadow .07s linear, background .2s',
              }}
            >
              {live ? <Icon.Stop s={30} />
                : state === 'analysing' ? <span className="uh-spin" style={{ width: 26, height: 26, border: '3px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%' }} />
                  : <Icon.Mic s={34} />}
            </button>
          );
        })()}

        <div style={{ marginTop: 14, fontSize: 14, fontWeight: 650 }}>
          {state === 'waiting' ? 'Listening — go ahead'
            : state === 'speaking' ? 'Hearing you…'
              : state === 'analysing' ? 'Scoring…'
                : report ? 'Tap to try again'
                  : 'Tap and say the word'}
        </div>
        <div style={{ fontSize: 12, color: C.muted, marginTop: 5, lineHeight: 1.5 }}>
          {state === 'waiting' ? 'Say the word once. It stops on its own when you finish.'
            : state === 'speaking' ? 'Stops automatically when you stop talking.'
              : state === 'analysing' ? ''
                : 'Say it once, at a natural volume. No need to tap stop.'}
        </div>

        {/* Live transcript — the single biggest thing that makes the check
            feel responsive rather than like a black box. */}
        {(partial || state === 'analysing') && (
          <div style={{
            marginTop: 13, padding: '10px 14px', borderRadius: 11,
            background: C.surface, border: `1px solid ${C.border}`,
            fontSize: 14, minHeight: 40, display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            {partial ? (
              <>
                <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 700 }}>heard</span>
                <span style={{ fontWeight: 650 }}>{partial}</span>
              </>
            ) : (
              <span style={{ fontSize: 12.5, color: C.muted }}>working it out…</span>
            )}
          </div>
        )}

        {error && (
          <div style={{ marginTop: 14, padding: '10px 13px', borderRadius: 10, background: C.badSoft, border: `1px solid ${C.bad}44`, fontSize: 13, color: C.bad, lineHeight: 1.5 }}>
            {error}
          </div>
        )}

        {!asrOK && (
          <div style={{ marginTop: 14, padding: '10px 13px', borderRadius: 10, background: C.warnSoft, border: `1px solid ${C.warn}33`, fontSize: 12.5, color: C.dim, lineHeight: 1.55, textAlign: 'left' }}>
            <strong style={{ color: C.warn }}>Limited mode.</strong> This browser has no speech recognition,
            so sound-by-sound checking is unavailable. You will still get rhythm feedback — syllable count,
            stress placement and pace — measured from your recording. For full checking, use Chrome or Edge.
          </div>
        )}
      </Card>

      {/* ── Report ───────────────────────────────────────── */}
      {report && <Report report={report} result={result} settings={settings} playbackUrl={playbackUrl} onPickWord={onPickWord} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function Report({ report, result, settings, playbackUrl, onPickWord }) {
  const statusMeta = {
    good: { color: C.good, label: 'Well done', bg: C.goodSoft },
    close: { color: C.warn, label: 'Close', bg: C.warnSoft },
    'needs-work': { color: C.bad, label: 'Needs work', bg: C.badSoft },
    unrecognised: { color: C.dim, label: 'Not recognised', bg: 'rgba(150,148,168,.1)' },
    'no-audio': { color: C.dim, label: 'No speech heard', bg: 'rgba(150,148,168,.1)' },
  }[report.status] || { color: C.dim, label: '', bg: 'transparent' };

  const allIssues = [
    ...report.issues.map(i => ({ ...i, group: 'sound' })),
    ...report.rhythm.map(r => ({ ...r, group: 'rhythm' })),
  ].sort((a, b) => (a.severity === 'high' ? -1 : 1) - (b.severity === 'high' ? -1 : 1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Verdict */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <ScoreRing score={report.score} label="score" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <Tag color={statusMeta.color} bg={statusMeta.bg}>{statusMeta.label}</Tag>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, marginTop: 9, color: C.text }}>{report.summary}</p>
          </div>
        </div>

        {report.heardText && (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}`, fontSize: 12.5, color: C.dim }}>
            Recognised as: <strong style={{ color: report.exactMatch ? C.good : C.warn }}>"{report.heardText}"</strong>
            {report.confidence > 0 && <span style={{ color: C.muted }}> · confidence {Math.round(report.confidence * 100)}%</span>}
          </div>
        )}

        {playbackUrl && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: '.8px', fontWeight: 700, marginBottom: 6 }}>
              Compare
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Btn kind="plain" onClick={() => { const a = new Audio(playbackUrl); a.play().catch(() => {}); }}>
                <Icon.Play s={14} /> Your recording
              </Btn>
              <Btn kind="ghost" onClick={() => speak(result.word, { accent: settings.accent, rate: 0.75 })}>
                <Icon.Volume s={14} /> The target
              </Btn>
            </div>
          </div>
        )}
      </Card>

      {/* Sound-by-sound map */}
      {report.map && report.status !== 'no-audio' && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Sound by sound</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 13 }}>
            Each box is one sound in the target word. Tap any sound to see how to make it.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {result.pron.phonemes.map((p, i) => {
              const st = report.map[i];
              const col = st === 'correct' ? C.good : st === 'wrong' ? C.bad : st === 'dropped' ? C.warn : C.muted;
              const info = getPhoneme(p);
              return (
                <div key={i} title={info?.name || p} style={{
                  padding: '8px 11px', borderRadius: 9, minWidth: 40, textAlign: 'center',
                  background: `${col}18`, border: `1px solid ${col}55`,
                }}>
                  <div style={{ fontSize: 16, fontWeight: 650, color: col, fontFamily: 'ui-monospace, monospace' }}>{p}</div>
                  <div style={{ fontSize: 8.5, color: col, marginTop: 2, textTransform: 'uppercase', letterSpacing: '.4px', opacity: .85 }}>
                    {st === 'correct' ? '✓' : st === 'wrong' ? 'wrong' : st === 'dropped' ? 'missed' : '·'}
                  </div>
                </div>
              );
            })}
          </div>
          {report.heardPhonemes && !report.exactMatch && (
            <div style={{ marginTop: 13, paddingTop: 13, borderTop: `1px solid ${C.border}`, fontSize: 12.5, color: C.dim }}>
              You produced: <code style={{ color: C.warn, fontFamily: 'ui-monospace, monospace' }}>/{report.heardPhonemes.join('')}/</code>
              <br />
              Target: <code style={{ color: C.good, fontFamily: 'ui-monospace, monospace' }}>/{result.pron.ipaFlat}/</code>
            </div>
          )}
        </Card>
      )}

      {/* What to fix */}
      {allIssues.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
            What to fix {allIssues.length > 1 && <span style={{ color: C.muted, fontWeight: 500 }}>({allIssues.length})</span>}
          </h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 13 }}>Most important first.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {allIssues.map((issue, i) => {
              const sev = SEVERITY[issue.severity] || SEVERITY.medium;
              return (
                <div key={i} style={{
                  padding: '13px 15px', borderRadius: 11,
                  background: C.surface, borderLeft: `3px solid ${sev.color}`,
                  border: `1px solid ${C.border}`, borderLeftWidth: 3, borderLeftColor: sev.color,
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 650, lineHeight: 1.4 }}>{issue.label}</span>
                    <Tag color={sev.color} bg={sev.bg}>{issue.group === 'rhythm' ? 'rhythm' : sev.label}</Tag>
                  </div>
                  <p style={{ fontSize: 13, color: C.dim, lineHeight: 1.55, marginBottom: 8 }}>{issue.detail}</p>
                  <div style={{ display: 'flex', gap: 8, padding: '9px 11px', borderRadius: 8, background: C.goodSoft, border: `1px solid ${C.good}30` }}>
                    <span style={{ color: C.good, flexShrink: 0, marginTop: 1 }}><Icon.Check s={14} /></span>
                    <span style={{ fontSize: 13, lineHeight: 1.55 }}>{issue.fix}</span>
                  </div>
                  {issue.target && getPhoneme(issue.target)?.minimalPairs?.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9 }}>
                      {getPhoneme(issue.target).minimalPairs.slice(0, 3).map(([a, b], k) => (
                        <button key={k} className="uh-btn" onClick={() => onPickWord?.(a)}
                          style={{
                            background: C.cardHi, border: `1px solid ${C.border}`, color: C.dim,
                            fontSize: 12, padding: '4px 9px', borderRadius: 7, cursor: 'pointer',
                          }}>
                          practise "{a}" vs "{b}"
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Rhythm trace */}
      {report.analysis && !report.analysis.silent && report.analysis.envelope?.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Your rhythm</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 13 }}>
            Loudness over time, measured from your recording. Each hump is a syllable; the tallest is where you put the stress.
          </p>
          <Waveform analysis={report.analysis} pron={result.pron} />
          <div style={{ display: 'flex', gap: 18, marginTop: 13, flexWrap: 'wrap' }}>
            <Stat label="Beats you made" value={report.analysis.syllableCount} />
            <Stat label="Beats needed" value={result.pron.syllables.length} />
            <Stat label="Duration" value={`${(report.analysis.durationMs / 1000).toFixed(2)}s`} />
          </div>
        </Card>
      )}

      {/* Honesty note */}
      <div style={{ padding: '12px 15px', borderRadius: 11, background: C.surface, border: `1px solid ${C.border}` }}>
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.6 }}>
          <strong style={{ color: C.dim }}>How this check works.</strong> Sound-by-sound feedback comes from your
          browser's speech recogniser: we take what it heard, convert it to sounds, and compare against the target.
          It reliably catches errors that change the word — which are the ones that break understanding — but it
          biases toward real English words, so a perfect score is not proof of a perfect accent. The rhythm analysis
          is measured directly from your audio and is independent of the recogniser. Nothing is uploaded; your voice
          never leaves this device except through your browser's own speech service.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 19, fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: C.muted, textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 600, marginTop: 1 }}>{label}</div>
    </div>
  );
}

function Waveform({ analysis, pron }) {
  const env = analysis.envelope;
  const W = 320, H = 70;
  const step = Math.max(1, Math.floor(env.length / W));
  const pts = [];
  for (let i = 0; i < env.length; i += step) {
    pts.push([(i / env.length) * W, H - env[i] * (H - 6) - 3]);
  }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const wantIdx = pron.stressIndex;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H + 16}`} width="100%" style={{ display: 'block', minWidth: 260 }} preserveAspectRatio="none">
        <path d={`${d} L${W},${H} L0,${H} Z`} fill={C.accentSoft} />
        <path d={d} fill="none" stroke={C.accent} strokeWidth="1.6" strokeLinejoin="round" />
        {analysis.peaks.map((p, i) => {
          const x = (p.timeMs / Math.max(1, analysis.durationMs)) * W;
          const isStress = i === analysis.stressedSyllable;
          const shouldBe = i === wantIdx;
          const col = isStress ? (shouldBe ? C.good : C.bad) : C.muted;
          return (
            <g key={i}>
              <line x1={x} y1={4} x2={x} y2={H} stroke={col} strokeWidth={isStress ? 1.6 : 1} strokeDasharray={isStress ? '' : '3 3'} opacity={isStress ? .9 : .45} />
              <text x={x} y={H + 12} fill={col} fontSize="9" textAnchor="middle" fontWeight={isStress ? 700 : 500}>
                {isStress ? 'DA' : 'da'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
