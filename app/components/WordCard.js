"use client";

import { useState } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, SyllableStrip, Collapse, SEVERITY } from './ui.js';
import { speak, speakSyllables } from '../lib/tts.js';
import { DEVANAGARI_LEGEND } from '../lib/devanagari.js';

const TYPE_COLORS = {
  noun: '#4a9eff', verb: '#22c98f', adjective: '#f5b544', adverb: '#a77cff',
  brand: '#f4707f', movie: '#ff7ac8', cafe: '#ff9a52', place: '#38d6e0',
  person: '#7c8cff', unknown: '#7d7b93',
  conjunction: '#8b8798', preposition: '#8b8798', pronoun: '#8b8798',
  car: '#f4707f', tech: '#38d6e0', fashion: '#ff7ac8', food: '#ff9a52',
  dish: '#ffb057', sport: '#22c98f', media: '#a77cff',
};

const CAT_LABEL = {
  car: 'car brand', tech: 'tech brand', fashion: 'fashion brand',
  food: 'food brand', dish: 'food & drink', place: 'place',
  person: 'person', sport: 'sport', media: 'film & music',
};

export default function WordCard({ result, settings, isFav, onToggleFav, onPractise, onSearch }) {
  const [copied, setCopied] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  if (!result) return null;

  const { pron, word } = result;
  const accent = settings.accent;
  const typeColor = TYPE_COLORS[result.type] || TYPE_COLORS.unknown;

  const say = (rate = 1) => speak(word, { accent, rate });

  const copy = (text) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }).catch(() => {});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* ── Headline ─────────────────────────────────────── */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 style={{ fontSize: 30, fontWeight: 750, letterSpacing: '-.5px', lineHeight: 1.15, wordBreak: 'break-word' }}>
              {word}
            </h1>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              <Tag color={typeColor}>{CAT_LABEL[result.type] || (result.type === 'unknown' ? 'word' : result.type)}</Tag>
              {result.origin && <Tag color={C.accentText}>🌐 {result.origin}</Tag>}
              {result.pronConfidence === 'verified'
                ? <Tag color={C.good}>✓ verified</Tag>
                : <Tag color={C.dim}>≈ rule-derived</Tag>}
              <Tag color={C.dim}>{pron.syllables.length} syllable{pron.syllables.length > 1 ? 's' : ''}</Tag>
            </div>
          </div>
          <IconBtn onClick={onToggleFav} title={isFav ? 'Remove from saved' : 'Save word'}>
            <Icon.Star on={isFav} />
          </IconBtn>
        </div>

        {/* IPA */}
        {settings.showIPA && (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <code style={{
              fontSize: 19, color: C.ipa, fontFamily: 'ui-monospace, Menlo, monospace',
              background: 'rgba(99,210,255,0.09)', padding: '5px 11px', borderRadius: 9,
              border: '1px solid rgba(99,210,255,0.2)', letterSpacing: '.5px',
            }}>/{pron.ipa}/</code>
            <button className="uh-btn" onClick={() => copy(`/${pron.ipa}/`)} style={{
              background: 'none', border: 'none', color: C.muted, cursor: 'pointer',
              fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4, padding: 4,
            }}>
              <Icon.Copy s={13} /> {copied ? 'copied' : 'copy'}
            </button>
            {result.refIPA && result.refIPA.replace(/[\/\[\]]/g, '') !== pron.ipaFlat && (
              <span style={{ fontSize: 11.5, color: C.muted }}>
                dictionary: <code style={{ color: C.dim }}>{result.refIPA}</code>
              </span>
            )}
          </div>
        )}

        {/* Listen */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <Btn kind="primary" onClick={() => say(1)}><Icon.Play s={15} /> Listen</Btn>
          <Btn onClick={() => say(0.55)}><Icon.Slow s={15} /> Slow</Btn>
          <Btn onClick={() => speakSyllables(pron, { accent })}><Icon.Layers s={15} /> Syllable by syllable</Btn>
          {result.audioUrl && (
            <Btn kind="plain" onClick={() => { const a = new Audio(result.audioUrl); a.play().catch(() => {}); }} title="Recorded human audio">
              <Icon.Volume s={15} /> Human
            </Btn>
          )}
        </div>
        <p style={{ fontSize: 11.5, color: C.muted, marginTop: 9 }}>
          Model accent: <strong style={{ color: C.dim }}>{accent}</strong>. Change it in Settings.
        </p>
      </Card>

      {/* ── Commonly said wrong ──────────────────────────── */}
      {result.commonError && (
        <Card style={{ padding: 0, overflow: 'hidden', border: `1px solid ${C.warn}44` }}>
          <div style={{ padding: '13px 20px', background: C.warnSoft, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: C.warn }}>
              Most people say this wrong
            </span>
          </div>
          <div style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 130px', padding: '11px 13px', borderRadius: 10, background: C.badSoft, border: `1px solid ${C.bad}33` }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: C.bad, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 5 }}>
                  ✗ Common mistake
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>{result.commonError.common}</div>
              </div>
              <div style={{ flex: '1 1 130px', padding: '11px 13px', borderRadius: 10, background: C.goodSoft, border: `1px solid ${C.good}33` }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: C.good, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 5 }}>
                  ✓ Correct
                </div>
                <button className="uh-btn" onClick={() => say(0.7)} style={{
                  background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                  color: C.text, fontSize: 13.5, fontWeight: 650, display: 'flex',
                  alignItems: 'center', gap: 6, fontFamily: 'inherit',
                }}>
                  <Icon.Play s={12} /> {result.howTo.beat.split('-').map((b, i) =>
                    <span key={i} style={{ color: b === 'DA' ? C.good : C.dim }}>{b}{i < pron.syllables.length - 1 ? '-' : ''}</span>
                  )}
                </button>
              </div>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, color: C.dim }}>{result.commonError.fix}</p>
          </div>
        </Card>
      )}

      {/* ── Accepted alternatives ────────────────────────── */}
      {result.alternates?.length > 0 && (
        <Card style={{ padding: 18 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Also accepted</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 11 }}>
            More than one pronunciation is in genuine use.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {result.alternates.map((a, i) => (
              <div key={i} style={{ padding: '10px 12px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
                <code style={{ fontSize: 14.5, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{a.ipa}/</code>
                <div style={{ fontSize: 12.5, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>{a.label}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Say it like this ─────────────────────────────── */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
          <span style={{ color: C.accent }}><Icon.Target s={17} /></span>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>How to say it</h3>
        </div>
        <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 14 }}>
          Tap any syllable to hear it on its own.
        </p>

        <SyllableStrip
          size="lg"
          syllables={pron.syllables}
          render={(s) => s.onset.join('') + s.nucleus + s.coda.join('')}
          onClick={(i) => {
            const s = pron.syllables[i];
            speakSyllables({ ...pron, syllables: [s] }, { accent, rate: 0.7 });
          }}
        />

        <div style={{
          marginTop: 14, padding: '10px 13px', borderRadius: 10,
          background: C.accentSoft, border: `1px solid ${C.accentLine}`,
          fontSize: 14, fontWeight: 650, color: C.accentText, letterSpacing: '1px',
        }}>
          Rhythm: {result.howTo.beat}
        </div>

        <ol style={{ margin: '14px 0 0', paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {result.howTo.steps.map((st, i) => (
            <li key={i} style={{ display: 'flex', gap: 11 }}>
              <span style={{
                width: 21, height: 21, borderRadius: 11, flexShrink: 0,
                background: C.accentSoft, color: C.accentText, fontSize: 11.5,
                fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: 1,
              }}>{i + 1}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 650 }}>{st.title}</div>
                <div style={{ fontSize: 13, color: C.dim, lineHeight: 1.55, marginTop: 2 }}>{st.body}</div>
              </div>
            </li>
          ))}
        </ol>

        {onPractise && (
          <Btn kind="primary" full style={{ marginTop: 16 }} onClick={onPractise}>
            <Icon.Mic s={16} /> Check my pronunciation
          </Btn>
        )}
      </Card>

      {/* ── Hindi script ─────────────────────────────────── */}
      {settings.showHindi && (
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '1px' }}>
              हिंदी उच्चारण
            </h3>
            <button className="uh-btn" onClick={() => copy(result.devanagari)}
              style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon.Copy s={13} /> copy
            </button>
          </div>

          <div className="deva" style={{ fontSize: 34, fontWeight: 500, color: C.hindi, lineHeight: 1.4, marginBottom: 12 }}>
            {result.devanagari}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {result.devanagariSyllables.map((s, i) => (
              <span key={i} className="deva" style={{
                padding: '5px 10px', borderRadius: 8, fontSize: 17,
                background: s.stress === 1 ? C.accentSoft : C.surface,
                border: `1px solid ${s.stress === 1 ? C.accentLine : C.border}`,
                color: s.stress === 1 ? C.hindi : C.dim,
                fontWeight: s.stress === 1 ? 600 : 400,
              }}>{s.deva}</span>
            ))}
          </div>

          {result.devanagariWarnings.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {result.devanagariWarnings.map((w, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, padding: '9px 11px', borderRadius: 9,
                  background: C.warnSoft, border: `1px solid ${C.warn}33`,
                }}>
                  <span className="deva" style={{ fontSize: 20, color: C.warn, fontWeight: 600, lineHeight: 1.1 }}>{w.deva}</span>
                  <span style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.5 }}>{w.note}</span>
                </div>
              ))}
            </div>
          )}

          <button className="uh-btn" onClick={() => setShowLegend(v => !v)}
            style={{ marginTop: 12, background: 'none', border: 'none', color: C.accentText, cursor: 'pointer', fontSize: 12.5, padding: 0, fontWeight: 600 }}>
            {showLegend ? 'Hide' : 'What do the dots mean?'}
          </button>
          {showLegend && (
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {DEVANAGARI_LEGEND.map((l, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                  <span className="deva" style={{ fontSize: 18, color: C.hindi, minWidth: 32 }}>{l.symbol}</span>
                  <span style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.5 }}>
                    <strong style={{ color: C.text }}>{l.means}</strong> — {l.note}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p style={{ fontSize: 11.5, color: C.muted, marginTop: 12, lineHeight: 1.5 }}>
            Devanagari is an approximation. Four English sounds have no Hindi equivalent —
            use it to get close, then use the sound guides below to get it exact.
          </p>
        </Card>
      )}

      {/* ── Sounds to watch ──────────────────────────────── */}
      {result.coaching.length > 0 && (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '18px 20px 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ color: C.warn }}><Icon.Info s={17} /></span>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Sounds to watch in this word</h3>
            </div>
            <p style={{ fontSize: 12.5, color: C.dim, marginTop: 4, marginBottom: 10 }}>
              These are the sounds Hindi speakers most often get wrong here, hardest first.
            </p>
          </div>

          {result.coaching.map((c) => (
            <Collapse
              key={c.phoneme}
              title={<span>/{c.phoneme}/ &nbsp;<span style={{ fontWeight: 400, color: C.dim }}>{c.name}</span></span>}
              subtitle={c.trap.why}
              badge={<Tag color={c.difficulty >= 5 ? C.bad : c.difficulty >= 3 ? C.warn : C.dim}>
                {c.difficulty >= 5 ? 'hard' : c.difficulty >= 3 ? 'tricky' : 'easy'}
              </Tag>}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <Label>How to make it</Label>
                  <ol style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {c.how.map((h, i) => <li key={i} style={{ fontSize: 13, color: C.dim, lineHeight: 1.55 }}>{h}</li>)}
                  </ol>
                </div>

                {c.feel && (
                  <div style={{ padding: '9px 12px', borderRadius: 9, background: C.surface, border: `1px solid ${C.border}` }}>
                    <Label>Self-check</Label>
                    <div style={{ fontSize: 13, color: C.dim, lineHeight: 1.55, marginTop: 3 }}>{c.feel}</div>
                  </div>
                )}

                <div style={{ padding: '9px 12px', borderRadius: 9, background: C.goodSoft, border: `1px solid ${C.good}33` }}>
                  <Label color={C.good}>The fix</Label>
                  <div style={{ fontSize: 13, color: C.text, lineHeight: 1.55, marginTop: 3 }}>{c.trap.fix}</div>
                </div>

                {c.minimalPairs.length > 0 && (
                  <div>
                    <Label>Hear the difference</Label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 7 }}>
                      {c.minimalPairs.map(([a, b], i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 6, padding: '5px 9px',
                          borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`, fontSize: 13,
                        }}>
                          <button className="uh-btn" onClick={() => speak(a, { accent, rate: .8 })}
                            style={{ background: 'none', border: 'none', color: C.text, cursor: 'pointer', fontSize: 13, padding: 0, fontWeight: 600 }}>{a}</button>
                          <span style={{ color: C.muted, fontSize: 11 }}>vs</span>
                          <button className="uh-btn" onClick={() => speak(b, { accent, rate: .8 })}
                            style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 13, padding: 0 }}>{b}</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Collapse>
          ))}
        </Card>
      )}

      {/* ── Heteronyms ───────────────────────────────────── */}
      {result.heteronyms && (
        <Card style={{ padding: 20, borderLeft: `3px solid ${C.warn}` }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Careful — two pronunciations</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 12 }}>
            Same spelling, different sound depending on meaning.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {result.heteronyms.map((h, i) => (
              <div key={i} style={{ padding: '10px 13px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
                <code style={{ fontSize: 15, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{h.ipa}/</code>
                <div style={{ fontSize: 13, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>{h.sense}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Meaning ──────────────────────────────────────── */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '1px' }}>Meaning</h3>
          {result.meaningSource && (
            // "dictionary" is the bundled WordNet data — offline, like the
            // curated entries. Only the API fallback is genuinely online.
            <Tag color={result.meaningSource === 'online' ? C.accent : C.good}>
              {result.meaningSource === 'online' ? 'online' : 'offline'}
            </Tag>
          )}
        </div>

        {result.meaning ? (
          <>
            <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>{result.meaning}</p>
            {result.allDefinitions?.length > 1 && (
              <div style={{ marginTop: 11, paddingTop: 11, borderTop: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {result.allDefinitions.slice(1).map((d, i) => (
                  <div key={i} style={{ fontSize: 13, lineHeight: 1.55, color: C.dim }}>
                    <span style={{ fontSize: 10.5, color: C.muted, fontWeight: 700, textTransform: 'uppercase', marginRight: 6 }}>{d.type}</span>
                    {d.def}
                    {d.example && <em style={{ display: 'block', color: C.muted, marginTop: 3, fontSize: 12.5 }}>"{d.example}"</em>}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.6 }}>
            No definition found — this may be a name, brand or uncommon word.
            The pronunciation above is still computed from English spelling rules.
          </p>
        )}

        {result.hindi && (
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}`, fontSize: 13, color: C.dim }}>
            हिंदी अर्थ: <span className="deva" style={{ color: C.hindi, fontSize: 16, marginLeft: 4 }}>{result.hindi}</span>
          </div>
        )}
      </Card>

      {/* ── Synonyms ─────────────────────────────────────── */}
      {result.synonyms?.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 5 }}>
            Synonyms
          </h3>
          <p style={{ fontSize: 12.5, color: C.muted, marginBottom: 12, lineHeight: 1.5 }}>
            Tap any word to hear it and see its own breakdown.
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {result.synonyms.map(s => (
              <Btn key={s} kind="plain" onClick={() => onSearch?.(s)}>{s}</Btn>
            ))}
          </div>
        </Card>
      )}

      {/* ── Homophones ───────────────────────────────────── */}
      {result.homophones?.length > 0 && (
        <Card style={{ padding: 18, borderLeft: `3px solid ${C.ipa}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Sounds identical to</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 11, lineHeight: 1.5 }}>
            Same sound, different spelling and meaning. Only the sentence tells them apart.
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {result.homophones.map(h => (
              <Btn key={h.word} kind="plain" onClick={() => onSearch?.(h.word)}>{h.word}</Btn>
            ))}
          </div>
        </Card>
      )}

      {/* ── Related words ────────────────────────────────── */}
      {result.related?.length > 0 && (
        <Card style={{ padding: 18 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Words close to this one</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 11, lineHeight: 1.5 }}>
            Practising near-neighbours is the fastest way to sharpen a sound.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {result.related.slice(0, 5).map(s => (
              <button key={s.key} className="uh-btn" onClick={() => onSearch?.(s.word)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                  borderRadius: 9, background: C.surface, border: `1px solid ${C.border}`,
                  cursor: 'pointer', textAlign: 'left', color: 'inherit', width: '100%',
                }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, flex: 1, minWidth: 0 }}>{s.word}</span>
                <Tag color={s.reason === 'identical-sound' ? C.ipa : s.reason === 'sound' ? C.accentText : C.muted}>
                  {s.detail}
                </Tag>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function Label({ children, color = C.muted }) {
  return (
    <span style={{ fontSize: 10.5, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '.8px' }}>
      {children}
    </span>
  );
}
