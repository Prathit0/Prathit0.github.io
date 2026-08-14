"use client";

import { useState, useEffect } from 'react';
import { C, Icon, Card, Tag, Btn, Empty, ScoreRing } from './ui.js';
import { getPhonemeStats, getAttempts, getDueReviews, getReviewQueue, loadProgress } from '../lib/storage.js';
import { getPhoneme, PRIORITY_SOUNDS } from '../lib/phonemes.js';
import { speak } from '../lib/tts.js';

export default function Progress({ settings, onPickWord, refreshKey }) {
  const [stats, setStats] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [due, setDue] = useState([]);
  const [queue, setQueue] = useState([]);
  const [prog, setProg] = useState({ streak: 0, days: {}, totalPractised: 0 });

  useEffect(() => {
    getPhonemeStats().then(setStats).catch(() => {});
    getAttempts().then(a => setAttempts(a.slice(0, 40))).catch(() => {});
    getDueReviews(30).then(setDue).catch(() => {});
    getReviewQueue().then(setQueue).catch(() => {});
    setProg(loadProgress());
  }, [refreshKey]);

  const scored = stats
    .filter(s => s.attempts > 0)
    .map(s => ({ ...s, accuracy: s.correct / s.attempts }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const weak = scored.filter(s => s.attempts >= 3 && s.accuracy < 0.75);
  const strong = scored.filter(s => s.attempts >= 3 && s.accuracy >= 0.9);

  const recentScores = attempts.filter(a => typeof a.score === 'number').map(a => a.score);
  const avg = recentScores.length ? Math.round(recentScores.reduce((x, y) => x + y, 0) / recentScores.length) : null;

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
    return { day: d, count: prog.days?.[d] || 0 };
  });
  const maxDay = Math.max(1, ...last14.map(d => d.count));

  if (!attempts.length && !stats.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 750, letterSpacing: '-.4px' }}>Progress</h1>
          <p style={{ fontSize: 13, color: C.dim, marginTop: 4 }}>Your accuracy on every sound, tracked over time.</p>
        </div>
        <Empty
          icon={<Icon.Chart s={38} />}
          title="Nothing recorded yet"
          body="Search a word, tap 'Check my pronunciation' and record yourself. Every attempt is scored sound by sound, and this page builds a map of exactly which sounds you need to work on."
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 750, letterSpacing: '-.4px' }}>Progress</h1>
        <p style={{ fontSize: 13, color: C.dim, marginTop: 4 }}>Everything below is computed from your own recordings, on this device.</p>
      </div>

      {/* Summary */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <ScoreRing score={avg} size={86} label="avg score" />
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', flex: 1 }}>
            <Metric icon={<Icon.Flame s={15} />} value={prog.streak || 0} label="day streak" color={C.warn} />
            <Metric value={attempts.length} label="attempts" />
            <Metric value={prog.totalPractised || 0} label="words practised" />
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 8 }}>
            Last 14 days
          </div>
          <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 44 }}>
            {last14.map((d, i) => (
              <div key={i} title={`${d.day}: ${d.count}`} style={{
                flex: 1, height: `${Math.max(6, (d.count / maxDay) * 100)}%`,
                background: d.count ? C.accent : C.border, borderRadius: 3, minHeight: 3,
                opacity: d.count ? 0.4 + 0.6 * (d.count / maxDay) : 1,
              }} />
            ))}
          </div>
        </div>
      </Card>

      {/* Sound map */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Your sound map</h3>
        <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 14, lineHeight: 1.5 }}>
          Accuracy on every sound you have attempted. Needs at least 3 attempts before a sound is judged.
        </p>

        {scored.length === 0 ? (
          <p style={{ fontSize: 13, color: C.muted }}>No sound data yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {scored.map(s => {
              const info = getPhoneme(s.phoneme);
              const pct = Math.round(s.accuracy * 100);
              const enough = s.attempts >= 3;
              const col = !enough ? C.muted : pct >= 90 ? C.good : pct >= 75 ? C.warn : C.bad;
              return (
                <div key={s.phoneme} style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <code style={{
                    fontSize: 14, fontWeight: 700, color: col, fontFamily: 'ui-monospace, monospace',
                    minWidth: 34, textAlign: 'center', padding: '3px 0',
                  }}>{s.phoneme}</code>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 3 }}>
                      <span style={{ color: C.dim, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {info?.name || s.phoneme}
                      </span>
                      <span style={{ color: col, fontWeight: 650, whiteSpace: 'nowrap', marginLeft: 8 }}>
                        {enough ? `${pct}%` : `${s.attempts}/3`}
                      </span>
                    </div>
                    <div style={{ height: 5, borderRadius: 3, background: C.border, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 3, transition: 'width .5s' }} />
                    </div>
                  </div>
                  <span style={{ fontSize: 10.5, color: C.muted, minWidth: 26, textAlign: 'right' }}>×{s.attempts}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Focus */}
      {weak.length > 0 && (
        <Card style={{ padding: 20, borderLeft: `3px solid ${C.bad}` }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Work on these next</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 13 }}>
            Below 75% accuracy. Fixing the top one first has the biggest effect.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {weak.slice(0, 5).map(s => {
              const info = getPhoneme(s.phoneme);
              if (!info) return null;
              return (
                <div key={s.phoneme} style={{ padding: '12px 14px', borderRadius: 11, background: C.surface, border: `1px solid ${C.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
                    <code style={{ fontSize: 16, fontWeight: 700, color: C.bad, fontFamily: 'ui-monospace, monospace' }}>/{s.phoneme}/</code>
                    <span className="deva" style={{ fontSize: 14, color: C.hindi }}>{info.deva}</span>
                    <span style={{ fontSize: 12.5, color: C.dim }}>{info.name}</span>
                    <Tag color={C.bad}>{Math.round(s.accuracy * 100)}%</Tag>
                  </div>
                  {info.trap && <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55, marginBottom: 9 }}>{info.trap.fix}</p>}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(info.examples || []).slice(0, 4).map(w => (
                      <button key={w} className="uh-btn" onClick={() => onPickWord?.(w)}
                        style={{ padding: '5px 10px', borderRadius: 8, fontSize: 12.5, background: C.cardHi, border: `1px solid ${C.border}`, color: C.dim, cursor: 'pointer' }}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {strong.length > 0 && (
        <Card style={{ padding: 18 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 9 }}>Sounds you have got</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {strong.map(s => (
              <span key={s.phoneme} style={{
                padding: '5px 11px', borderRadius: 8, fontSize: 13, fontWeight: 650,
                background: C.goodSoft, border: `1px solid ${C.good}33`, color: C.good,
                fontFamily: 'ui-monospace, monospace',
              }}>/{s.phoneme}/</span>
            ))}
          </div>
        </Card>
      )}

      {/* Review queue */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Review queue</h3>
          {due.length > 0 && <Tag color={C.accent}>{due.length} due</Tag>}
        </div>
        <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 13, lineHeight: 1.5 }}>
          Words you got wrong come back on a spaced schedule — tomorrow, then 3 days, then a week, and so on
          each time you get them right.
        </p>

        {queue.length === 0 ? (
          <p style={{ fontSize: 13, color: C.muted }}>Nothing queued yet. Words are added automatically when an attempt scores below 88.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(due.length ? due : queue.slice().sort((a, b) => a.due - b.due)).slice(0, 12).map(r => {
              const isDue = r.due <= Date.now();
              return (
                <button key={r.word} className="uh-btn" onClick={() => onPickWord?.(r.word)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 11, padding: '10px 13px', borderRadius: 10,
                    background: isDue ? C.accentSoft : C.surface,
                    border: `1px solid ${isDue ? C.accentLine : C.border}`,
                    cursor: 'pointer', textAlign: 'left', color: 'inherit', width: '100%',
                  }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 14.5, fontWeight: 650, display: 'block' }}>{r.word}</span>
                    <span style={{ fontSize: 11.5, color: C.muted }}>
                      seen {r.timesSeen}× · wrong {r.timesWrong}× · level {r.level}
                    </span>
                  </span>
                  <span style={{ fontSize: 11.5, color: isDue ? C.accentText : C.muted, whiteSpace: 'nowrap' }}>
                    {isDue ? 'due now' : `in ${Math.max(1, Math.ceil((r.due - Date.now()) / 86400000))}d`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Recent attempts */}
      {attempts.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 13 }}>Recent attempts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {attempts.slice(0, 15).map((a, i) => {
              const col = a.score >= 88 ? C.good : a.score >= 65 ? C.warn : C.bad;
              return (
                <div key={a.id ?? i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 12px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
                  <span style={{
                    minWidth: 38, textAlign: 'center', fontSize: 13.5, fontWeight: 700, color: col,
                    padding: '3px 0', borderRadius: 7, background: `${col}18`,
                  }}>{a.score ?? '–'}</span>
                  <button className="uh-btn" onClick={() => onPickWord?.(a.word)}
                    style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', color: 'inherit', textAlign: 'left', cursor: 'pointer', padding: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.word}</span>
                    {a.heardText && a.heardText.toLowerCase() !== a.word.toLowerCase() && (
                      <span style={{ fontSize: 11.5, color: C.muted }}>heard as "{a.heardText}"</span>
                    )}
                  </button>
                  <span style={{ fontSize: 10.5, color: C.muted, whiteSpace: 'nowrap' }}>
                    {new Date(a.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

function Metric({ icon, value, label, color = C.text }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color }}>
        {icon}
        <span style={{ fontSize: 22, fontWeight: 750, lineHeight: 1 }}>{value}</span>
      </div>
      <div style={{ fontSize: 10.5, color: C.muted, textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 600, marginTop: 4 }}>{label}</div>
    </div>
  );
}
