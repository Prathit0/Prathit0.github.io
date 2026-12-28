"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, Empty, ScoreRing } from './ui.js';
import { MINIMAL_PAIRS, TONGUE_TWISTERS, RHYTHM_SENTENCES, CHALLENGE_WORDS, drillsForWeaknesses } from '../../lib/speak/drills.js';
import { speak } from '../../lib/speak/tts.js';
import { getPhoneme } from '../../lib/speak/phonemes.js';
import { pronounce } from '../../lib/speak/g2p.js';
import NamesBrowser from './NamesBrowser.js';
import Games from './Games.js';

const MODES = [
  { id: 'games', label: 'Games', icon: '🎮' },
  { id: 'names', label: 'Brands & names', icon: '🏷️' },
  { id: 'pairs', label: 'Minimal pairs', icon: '👂' },
  { id: 'twisters', label: 'Tongue twisters', icon: '🌀' },
  { id: 'rhythm', label: 'Rhythm', icon: '🥁' },
  { id: 'hard', label: 'Hard words', icon: '🔥' },
];

export default function Drills({ settings, weakPhonemes, onPickWord, initialMode }) {
  const [mode, setMode] = useState(initialMode || 'games');
  const [drill, setDrill] = useState(null);

  if (drill) {
    return <EarTrainer drill={drill} settings={settings} onBack={() => setDrill(null)} onPickWord={onPickWord} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.4px' }}>Games &amp; practice</h1>
        <p style={{ fontSize: 16, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>
          Play to build your ear, then drill the sounds you keep getting wrong.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {MODES.map(m => (
          <Btn key={m.id} kind={mode === m.id ? 'primary' : 'plain'} onClick={() => setMode(m.id)}
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            <span>{m.icon}</span> {m.label}
          </Btn>
        ))}
      </div>

      {mode === 'games' && <Games settings={settings} onPickWord={onPickWord} />}
      {mode === 'names' && <NamesBrowser settings={settings} onPickWord={onPickWord} />}
      {mode === 'pairs' && <PairList weakPhonemes={weakPhonemes} settings={settings} onStart={setDrill} />}
      {mode === 'twisters' && <Twisters settings={settings} />}
      {mode === 'rhythm' && <Rhythm settings={settings} />}
      {mode === 'hard' && <HardWords settings={settings} onPickWord={onPickWord} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function PairList({ weakPhonemes, settings, onStart }) {
  const ordered = useMemo(() => drillsForWeaknesses(weakPhonemes), [weakPhonemes]);
  const weakSet = new Set(weakPhonemes);

  return (
    <>
      <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55 }}>
        Two words that differ by exactly one sound. Hearing the difference reliably comes before making it —
        this trains your ear first.
      </p>
      {weakPhonemes.length > 0 && (
        <div style={{ padding: '11px 14px', borderRadius: 11, background: C.accentSoft, border: `1px solid ${C.accentLine}`, fontSize: 16, lineHeight: 1.55 }}>
          Sorted for you — the drills at the top target the sounds you have been getting wrong:
          {' '}<strong style={{ color: C.accentText, fontFamily: 'ui-monospace, monospace' }}>{weakPhonemes.map(p => `/${p}/`).join(' ')}</strong>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {ordered.map(d => {
          const targeted = weakSet.has(d.a) || weakSet.has(d.b);
          return (
            <Card key={d.id} hover style={{ padding: 15, cursor: 'pointer', borderColor: targeted ? C.accentLine : undefined }}
              onClick={() => onStart(d)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                <div style={{
                  padding: '9px 12px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}`,
                  fontFamily: 'ui-monospace, monospace', fontSize: 18, fontWeight: 800, color: C.ipa, flexShrink: 0,
                }}>{d.a}·{d.b}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 17, fontWeight: 800 }}>{d.title}</span>
                    {targeted && <Tag color={C.accent}>your weak spot</Tag>}
                  </div>
                  <div style={{ fontSize: 16, color: C.dim, marginTop: 2 }}>{d.subtitle}</div>
                  <div style={{ fontSize: 15, color: C.muted, marginTop: 3 }}>{d.pairs.length} pairs</div>
                </div>
                <span style={{ color: C.muted }}><Icon.Chevron /></span>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────

/**
 * Ear training: play one word of a pair at random, ask which one it was.
 * Scoring is honest — the app knows which it played.
 */
function EarTrainer({ drill, settings, onBack, onPickWord }) {
  const [round, setRound] = useState(0);
  const [target, setTarget] = useState(null);     // 0 or 1
  const [pairIdx, setPairIdx] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [finished, setFinished] = useState(false);
  const TOTAL = Math.min(8, drill.pairs.length);

  const nextRound = () => {
    if (round >= TOTAL) { setFinished(true); return; }
    const pi = Math.floor(Math.random() * drill.pairs.length);
    const ti = Math.random() < 0.5 ? 0 : 1;
    setPairIdx(pi);
    setTarget(ti);
    setAnswered(null);
    setTimeout(() => speak(drill.pairs[pi][ti], { accent: settings.accent, rate: 0.8 }), 260);
  };

  useEffect(() => { nextRound(); /* eslint-disable-next-line */ }, []);

  const answer = (i) => {
    if (answered !== null) return;
    const ok = i === target;
    setAnswered(i);
    setScore(s => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
  };

  const advance = () => {
    setRound(r => r + 1);
    if (round + 1 >= TOTAL) setFinished(true);
    else nextRound();
  };

  const pair = drill.pairs[pairIdx] || drill.pairs[0];
  const infoA = getPhoneme(drill.a);
  const infoB = getPhoneme(drill.b);

  if (finished) {
    const pct = score.total ? Math.round((score.right / score.total) * 100) : 0;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Btn kind="plain" onClick={onBack} style={{ alignSelf: 'flex-start' }}><Icon.Back s={15} /> All drills</Btn>
        <Card style={{ padding: 26, textAlign: 'center' }}>
          <ScoreRing score={pct} size={110} label="correct" />
          <h2 style={{ fontSize: 21, fontWeight: 800, marginTop: 14 }}>
            {score.right} of {score.total} right
          </h2>
          <p style={{ fontSize: 16, color: C.dim, marginTop: 8, lineHeight: 1.6 }}>
            {pct >= 85
              ? `Your ear separates ${drill.title} reliably. Now practise producing it — search one of these words and use the microphone check.`
              : pct >= 60
                ? `Getting there. Listen to the pairs below a few more times, paying attention to what your mouth would have to do differently.`
                : `This contrast is not yet distinct for you. Read the sound guides below first — knowing what to listen FOR makes the difference audible.`}
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Btn kind="primary" onClick={() => { setRound(0); setScore({ right: 0, total: 0 }); setFinished(false); nextRound(); }}>
              <Icon.Refresh s={14} /> Again
            </Btn>
            <Btn onClick={() => onPickWord?.(pair[0])}><Icon.Mic s={14} /> Practise saying it</Btn>
          </div>
        </Card>
        <PairReference drill={drill} settings={settings} infoA={infoA} infoB={infoB} onPickWord={onPickWord} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Btn kind="plain" onClick={onBack}><Icon.Back s={15} /></Btn>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{drill.title}</div>
          <div style={{ fontSize: 16, color: C.muted }}>Round {Math.min(round + 1, TOTAL)} of {TOTAL} · {score.right}/{score.total} right</div>
        </div>
      </div>

      <div style={{ height: 4, borderRadius: 2, background: C.border, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(round / TOTAL) * 100}%`, background: C.accent, transition: 'width .35s' }} />
      </div>

      <Card style={{ padding: 26, textAlign: 'center' }}>
        <p style={{ fontSize: 16, color: C.dim, marginBottom: 18 }}>Which word did you hear?</p>

        <IconBtn size={64} onClick={() => speak(pair[target], { accent: settings.accent, rate: 0.8 })} active
          style={{ margin: '0 auto 22px' }}>
          <Icon.Play s={26} />
        </IconBtn>

        <div style={{ display: 'flex', gap: 10 }}>
          {[0, 1].map(i => {
            const isTarget = i === target;
            const chosen = answered === i;
            let bg = C.surface, border = C.border, color = C.text;
            if (answered !== null) {
              if (isTarget) { bg = C.goodSoft; border = `${C.good}66`; color = C.good; }
              else if (chosen) { bg = C.badSoft; border = `${C.bad}66`; color = C.bad; }
            }
            return (
              <button key={i} className="uh-btn" onClick={() => answer(i)} disabled={answered !== null}
                style={{
                  flex: 1, padding: '18px 10px', borderRadius: 13, background: bg,
                  border: `1px solid ${border}`, color, cursor: answered === null ? 'pointer' : 'default',
                  fontSize: 21, fontWeight: 800, fontFamily: 'inherit',
                }}>
                {pair[i]}
                {answered !== null && isTarget && <div style={{ fontSize: 15, marginTop: 5, fontWeight: 600 }}>✓ this one</div>}
                {answered !== null && chosen && !isTarget && <div style={{ fontSize: 15, marginTop: 5, fontWeight: 600 }}>you chose this</div>}
              </button>
            );
          })}
        </div>

        {answered !== null && (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
              <Btn kind="plain" onClick={() => speak(pair[0], { accent: settings.accent, rate: .7 })}>
                <Icon.Play s={12} /> {pair[0]}
              </Btn>
              <Btn kind="plain" onClick={() => speak(pair[1], { accent: settings.accent, rate: .7 })}>
                <Icon.Play s={12} /> {pair[1]}
              </Btn>
            </div>
            <Btn kind="primary" full onClick={advance}>
              {round + 1 >= TOTAL ? 'See results' : 'Next'}
            </Btn>
          </div>
        )}
      </Card>

      <PairReference drill={drill} settings={settings} infoA={infoA} infoB={infoB} onPickWord={onPickWord} />
    </div>
  );
}

function PairReference({ drill, settings, infoA, infoB, onPickWord }) {
  return (
    <Card style={{ padding: 18 }}>
      <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 11 }}>What makes them different</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[infoA, infoB].filter(Boolean).map(p => (
          <div key={p.id} style={{ padding: '11px 13px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', gap: 9, alignItems: 'center', marginBottom: 5 }}>
              <code style={{ fontSize: 18, fontWeight: 800, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{p.id}/</code>
              <span className="deva" style={{ fontSize: 17, color: C.hindi }}>{p.deva}</span>
              <span style={{ fontSize: 16, color: C.dim }}>{p.name}</span>
            </div>
            <div style={{ fontSize: 16, color: C.dim, lineHeight: 1.55 }}>{p.how[0]}</div>
            {p.feel && <div style={{ fontSize: 16, color: C.muted, lineHeight: 1.55, marginTop: 5 }}>{p.feel}</div>}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 12 }}>
        {drill.pairs.slice(0, 6).flat().map((w, i) => (
          <button key={i} className="uh-btn" onClick={() => onPickWord?.(w)}
            style={{ padding: '4px 9px', borderRadius: 7, fontSize: 16, background: C.cardHi, border: `1px solid ${C.border}`, color: C.dim, cursor: 'pointer' }}>
            {w}
          </button>
        ))}
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────

function Twisters({ settings }) {
  const [rate, setRate] = useState(0.7);
  return (
    <>
      <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55 }}>
        Repetition under pressure. Start slow and only speed up once you can say it without a single slip —
        speed built on a wrong sound just makes the wrong sound automatic.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 14px', borderRadius: 11, background: C.surface, border: `1px solid ${C.border}` }}>
        <span style={{ fontSize: 16, color: C.dim, whiteSpace: 'nowrap' }}>Speed</span>
        <input type="range" min="0.4" max="1.2" step="0.05" value={rate}
          onChange={e => setRate(parseFloat(e.target.value))} style={{ flex: 1, accentColor: C.accent }} />
        <span style={{ fontSize: 16, color: C.accentText, fontWeight: 800, minWidth: 34, textAlign: 'right' }}>{rate.toFixed(2)}×</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {TONGUE_TWISTERS.map((t, i) => {
          const p = getPhoneme(t.focus);
          const col = t.level === 'hard' ? C.bad : t.level === 'medium' ? C.warn : C.good;
          return (
            <Card key={i} style={{ padding: 15 }}>
              <div style={{ display: 'flex', gap: 7, marginBottom: 9, flexWrap: 'wrap', alignItems: 'center' }}>
                <Tag color={C.ipa}>/{t.focus}/</Tag>
                {p && <span style={{ fontSize: 15, color: C.muted }}>{p.name}</span>}
                <Tag color={col}>{t.level}</Tag>
              </div>
              <p style={{ fontSize: 17, lineHeight: 1.6, marginBottom: 11 }}>{t.text}</p>
              <div style={{ display: 'flex', gap: 7 }}>
                <Btn kind="ghost" onClick={() => speak(t.text, { accent: settings.accent, rate })}>
                  <Icon.Play s={13} /> Play
                </Btn>
                <Btn kind="plain" onClick={() => speak(t.text, { accent: settings.accent, rate: 0.45 })}>
                  <Icon.Slow s={13} /> Very slow
                </Btn>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────

function Rhythm({ settings }) {
  const [beatOn, setBeatOn] = useState(null);
  const timerRef = useRef(null);
  useEffect(() => () => clearInterval(timerRef.current), []);

  const tapBeats = (i, count) => {
    clearInterval(timerRef.current);
    setBeatOn({ i, step: 0 });
    let step = 0;
    timerRef.current = setInterval(() => {
      step++;
      if (step > count) { clearInterval(timerRef.current); setBeatOn(null); return; }
      setBeatOn({ i, step });
    }, 620);
  };

  return (
    <>
      <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55 }}>
        English keeps a roughly equal gap between stressed syllables and squeezes everything in between.
        Tap the beat, then fit the whole sentence to it — the unstressed words have to shrink.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {RHYTHM_SENTENCES.map((s, i) => (
          <Card key={i} style={{ padding: 15 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, marginBottom: 10 }}>{s.text}</p>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
              {s.beats.map((b, k) => (
                <span key={k} style={{
                  padding: '6px 11px', borderRadius: 9, fontSize: 16, fontWeight: 800,
                  background: beatOn?.i === i && beatOn.step === k + 1 ? C.accent : C.accentSoft,
                  color: beatOn?.i === i && beatOn.step === k + 1 ? '#fff' : C.accentText,
                  border: `1px solid ${C.accentLine}`, transition: 'all .12s',
                }}>{b}</span>
              ))}
            </div>
            <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>{s.note}</p>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              <Btn kind="ghost" onClick={() => speak(s.text, { accent: settings.accent, rate: .85 })}>
                <Icon.Play s={13} /> Listen
              </Btn>
              <Btn kind="plain" onClick={() => tapBeats(i, s.beats.length)}>
                🥁 Tap the beat
              </Btn>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────

function HardWords({ settings, onPickWord }) {
  return (
    <>
      <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55 }}>
        Words that trip up almost everyone — usually because the spelling promises more syllables than the
        pronunciation delivers. Tap any word to open it with full guidance and the microphone check.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {CHALLENGE_WORDS.map((w, i) => {
          const p = pronounce(w.word);
          return (
            <Card key={i} hover style={{ padding: 14, cursor: 'pointer' }} onClick={() => onPickWord?.(w.word)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <IconBtn size={36} onClick={(e) => { e.stopPropagation(); speak(w.word, { accent: settings.accent, rate: .75 }); }}>
                  <Icon.Play s={14} />
                </IconBtn>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 9, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 18, fontWeight: 800 }}>{w.word}</span>
                    {p && <code style={{ fontSize: 16, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{p.ipa}/</code>}
                  </div>
                  <div style={{ fontSize: 16, color: C.dim, marginTop: 3, lineHeight: 1.5 }}>{w.why}</div>
                </div>
                <span style={{ color: C.muted }}><Icon.Chevron /></span>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
