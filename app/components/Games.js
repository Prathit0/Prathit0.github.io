"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, ScoreRing } from './ui.js';
import { GAMES, getGame, generateRounds } from '../lib/games.js';
import { speak, cancelSpeech } from '../lib/tts.js';

const BEST_KEY = 'ucharan_game_best';

function loadBest() {
  if (typeof localStorage === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; }
}
function saveBest(id, score) {
  const b = loadBest();
  if ((b[id]?.score ?? -1) >= score) return b;
  b[id] = { score, at: Date.now() };
  try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch {}
  return b;
}

export default function Games({ settings, onPickWord }) {
  const [active, setActive] = useState(null);
  const [best, setBest] = useState({});

  useEffect(() => { setBest(loadBest()); }, [active]);

  if (active) {
    return <GameRun game={active} settings={settings} onPickWord={onPickWord}
      onExit={() => { cancelSpeech(); setActive(null); }} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55 }}>
        Nine games, all built from the same phonetic data as the word cards — so the questions never
        run out and never disagree with what the app teaches. In Brand Blitz the wrong answer is the
        mistake people really make.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 9 }}>
        {GAMES.map(g => {
          const b = best[g.id];
          return (
            <Card key={g.id} hover style={{ padding: 15, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
              onClick={() => setActive(g)}>
              <div style={{ fontSize: 26, marginBottom: 7 }}>{g.icon}</div>
              <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>{g.name}</div>
              <div style={{ fontSize: 11.5, color: C.dim, lineHeight: 1.45, flex: 1 }}>{g.blurb}</div>
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }}>{g.rounds} rounds</span>
                {b && <Tag color={C.warn}>best {b.score}</Tag>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function GameRun({ game, settings, onPickWord, onExit }) {
  const [rounds] = useState(() => generateRounds(game.id, game.rounds));
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState([]);
  const spokenFor = useRef(-1);

  const q = rounds[i];

  // Auto-play for listening games, once per round.
  useEffect(() => {
    if (!q || done) return;
    if (q.speakOnStart && q.speak && spokenFor.current !== i) {
      spokenFor.current = i;
      const t = setTimeout(() => speak(q.speak, { accent: settings.accent, rate: 0.8 }), 320);
      return () => clearTimeout(t);
    }
  }, [i, q, done, settings.accent]);

  useEffect(() => () => cancelSpeech(), []);

  const answer = useCallback((idx) => {
    if (chosen !== null || !q) return;
    setChosen(idx);
    const ok = !!q.options[idx].correct;
    if (ok) {
      setScore(s => s + 10 + Math.min(streak, 5) * 2);   // streak bonus
      setStreak(s => { const n = s + 1; setBestStreak(b => Math.max(b, n)); return n; });
    } else {
      setStreak(0);
      setWrong(w => [...w, q]);
    }
    if (q.speakAfter && q.speak) {
      setTimeout(() => speak(q.speak, { accent: settings.accent, rate: 0.75 }), 260);
    }
  }, [chosen, q, streak, settings.accent]);

  const next = useCallback(() => {
    cancelSpeech();
    if (i + 1 >= rounds.length) {
      saveBest(game.id, score);
      setDone(true);
    } else {
      setI(n => n + 1);
      setChosen(null);
    }
  }, [i, rounds.length, game.id, score]);

  if (!rounds.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Btn kind="plain" onClick={onExit} style={{ alignSelf: 'flex-start' }}><Icon.Back s={15} /> Games</Btn>
        <Card style={{ padding: 22 }}>
          <p style={{ fontSize: 13.5, color: C.dim }}>Could not build rounds for this game. Try another one.</p>
        </Card>
      </div>
    );
  }

  if (done) {
    const correct = rounds.length - wrong.length;
    const pct = Math.round((correct / rounds.length) * 100);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Btn kind="plain" onClick={onExit} style={{ alignSelf: 'flex-start' }}><Icon.Back s={15} /> All games</Btn>

        <Card style={{ padding: 26, textAlign: 'center' }}>
          <div style={{ fontSize: 34, marginBottom: 6 }}>{game.icon}</div>
          <ScoreRing score={pct} size={104} label="correct" />
          <h2 style={{ fontSize: 20, fontWeight: 750, marginTop: 14 }}>{score} points</h2>
          <p style={{ fontSize: 13.5, color: C.dim, marginTop: 6 }}>
            {correct} of {rounds.length} right · best streak {bestStreak}
          </p>
          <p style={{ fontSize: 13, color: C.dim, marginTop: 12, lineHeight: 1.6 }}>
            {pct >= 90 ? 'Excellent. Try a harder game, or switch to the microphone check and produce these sounds rather than just recognising them.'
              : pct >= 60 ? 'Solid. The ones you missed are listed below — open any of them for the full breakdown.'
                : 'Worth slowing down. Read the explanations below, then run it again — recognition has to come before production.'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            <Btn kind="primary" onClick={() => { setI(0); setChosen(null); setScore(0); setStreak(0); setWrong([]); setDone(false); spokenFor.current = -1; }}>
              <Icon.Refresh s={14} /> Play again
            </Btn>
            <Btn onClick={onExit}>Other games</Btn>
          </div>
        </Card>

        {wrong.length > 0 && (
          <Card style={{ padding: 18 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 11 }}>What you missed</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {wrong.map((w, k) => (
                <div key={k} style={{ padding: '11px 13px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{w.prompt.word}</span>
                    <span style={{ fontSize: 12.5, color: C.good }}>
                      → {w.options.find(o => o.correct)?.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55 }}>{w.explain}</div>
                  {w.speak && (
                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                      <Btn kind="plain" onClick={() => speak(w.speak, { accent: settings.accent, rate: 0.75 })}>
                        <Icon.Play s={12} /> hear
                      </Btn>
                      <Btn kind="plain" onClick={() => onPickWord?.(w.speak)}>open word</Btn>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  const answered = chosen !== null;
  const isRow = q.layout === 'row';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Btn kind="plain" onClick={onExit}><Icon.Back s={15} /></Btn>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14.5, fontWeight: 700 }}>{game.icon} {game.name}</div>
          <div style={{ fontSize: 11.5, color: C.muted }}>
            Round {i + 1} of {rounds.length}
            {streak >= 2 && <span style={{ color: C.warn, fontWeight: 700 }}> · 🔥 {streak} streak</span>}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 17, fontWeight: 750, color: C.accentText, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: 9.5, color: C.muted, textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 700 }}>points</div>
        </div>
      </div>

      <div style={{ height: 4, borderRadius: 2, background: C.border, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(i / rounds.length) * 100}%`, background: C.accent, transition: 'width .35s' }} />
      </div>

      {/* Question */}
      <Card style={{ padding: 22, textAlign: 'center' }}>
        {q.prompt.sub && !q.prompt.mono && (
          <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 9, lineHeight: 1.4 }}>{q.prompt.sub}</div>
        )}
        <div style={{
          fontSize: q.prompt.mono ? 30 : 28, fontWeight: 750, letterSpacing: '-.4px',
          lineHeight: 1.2, wordBreak: 'break-word',
          fontFamily: q.prompt.mono ? 'ui-monospace, Menlo, monospace' : 'inherit',
          color: q.prompt.mono ? C.ipa : C.text,
        }}>{q.prompt.word}</div>
        {q.prompt.sub && q.prompt.mono && (
          <div style={{ fontSize: 12.5, color: C.dim, marginTop: 7, lineHeight: 1.4 }}>{q.prompt.sub}</div>
        )}

        {q.speak && !q.speakAfter && (
          <IconBtn size={46} active style={{ margin: '15px auto 0' }}
            onClick={() => speak(q.speak, { accent: settings.accent, rate: 0.78 })}>
            <Icon.Play s={19} />
          </IconBtn>
        )}

        <div style={{ fontSize: 13.5, fontWeight: 650, marginTop: 16, color: C.dim }}>{q.question}</div>
      </Card>

      {/* Options */}
      <div style={{
        display: isRow ? 'flex' : 'grid',
        gridTemplateColumns: isRow ? undefined : '1fr',
        flexWrap: isRow ? 'wrap' : undefined,
        gap: 8,
      }}>
        {q.options.map((o, idx) => {
          let bg = C.card, border = C.border, color = C.text;
          if (answered) {
            if (o.correct) { bg = C.goodSoft; border = `${C.good}66`; color = C.good; }
            else if (idx === chosen) { bg = C.badSoft; border = `${C.bad}66`; color = C.bad; }
            else { bg = C.card; border = C.border; color = C.muted; }
          }
          return (
            <button key={idx} className="uh-btn" onClick={() => answer(idx)} disabled={answered}
              style={{
                flex: isRow ? '1 1 90px' : undefined,
                padding: isRow ? '15px 12px' : '15px 17px',
                borderRadius: 13, background: bg, border: `1px solid ${border}`, color,
                cursor: answered ? 'default' : 'pointer', textAlign: isRow ? 'center' : 'left',
                fontFamily: 'inherit', display: 'flex', alignItems: 'center',
                justifyContent: isRow ? 'center' : 'space-between', gap: 10,
              }}>
              <span style={{ minWidth: 0 }}>
                <span style={{ fontSize: isRow ? 17 : 15.5, fontWeight: 650, display: 'block' }}>{o.label}</span>
                {o.sub && <span style={{ fontSize: 11.5, color: C.muted, display: 'block', marginTop: 3, fontFamily: 'ui-monospace, monospace' }}>{o.sub}</span>}
              </span>
              {answered && o.correct && <Icon.Check s={17} />}
              {answered && idx === chosen && !o.correct && <Icon.X s={15} />}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {answered && (
        <Card style={{ padding: 17, borderLeft: `3px solid ${q.options[chosen].correct ? C.good : C.warn}` }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color: q.options[chosen].correct ? C.good : C.warn }}>
            {q.options[chosen].correct ? '✓ Correct' : '✗ Not quite'}
          </div>
          <p style={{ fontSize: 13, color: C.dim, lineHeight: 1.6 }}>{q.explain}</p>
          <div style={{ display: 'flex', gap: 7, marginTop: 12, flexWrap: 'wrap' }}>
            {q.speak && (
              <Btn kind="plain" onClick={() => speak(q.speak, { accent: settings.accent, rate: 0.7 })}>
                <Icon.Play s={12} /> hear it
              </Btn>
            )}
            {q.speak && onPickWord && (
              <Btn kind="plain" onClick={() => onPickWord(q.speak)}>full breakdown</Btn>
            )}
            <Btn kind="primary" style={{ marginLeft: 'auto' }} onClick={next}>
              {i + 1 >= rounds.length ? 'Finish' : 'Next'} →
            </Btn>
          </div>
        </Card>
      )}
    </div>
  );
}
