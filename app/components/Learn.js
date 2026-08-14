"use client";

import { useState, useMemo } from 'react';
import { C, Icon, Card, Tag, Btn, Collapse, SectionTitle, Empty } from './ui.js';
import { RULE_SECTIONS, ALL_RULES } from '../lib/rules.js';
import { CONSONANTS, VOWELS, getPhoneme } from '../lib/phonemes.js';
import { speak } from '../lib/tts.js';

export default function Learn({ settings, onPickWord }) {
  const [view, setView] = useState('rules');   // rules | sounds
  const [openSection, setOpenSection] = useState(RULE_SECTIONS[0].id);
  const [query, setQuery] = useState('');
  const [phoneme, setPhoneme] = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return null;
    return ALL_RULES.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.statement.toLowerCase().includes(q) ||
      (r.pattern || '').toLowerCase().includes(q)
    );
  }, [query]);

  if (phoneme) {
    return <PhonemeDetail phoneme={phoneme} settings={settings} onBack={() => setPhoneme(null)} onPickWord={onPickWord} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 750, letterSpacing: '-.4px' }}>Learn</h1>
        <p style={{ fontSize: 13, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>
          The rules that decide how English is pronounced, and every sound in the language with instructions for making it.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        <Btn kind={view === 'rules' ? 'primary' : 'plain'} onClick={() => setView('rules')} style={{ flex: 1 }}>
          <Icon.Book s={15} /> Rules
        </Btn>
        <Btn kind={view === 'sounds' ? 'primary' : 'plain'} onClick={() => setView('sounds')} style={{ flex: 1 }}>
          <Icon.Volume s={15} /> All 40 sounds
        </Btn>
      </div>

      {view === 'rules' ? (
        <>
          <input
            className="uh-input" placeholder="Search the rules…"
            value={query} onChange={e => setQuery(e.target.value)}
            style={{ padding: '11px 14px', fontSize: 14 }}
          />

          {filtered ? (
            filtered.length === 0
              ? <Empty icon={<Icon.Search s={34} />} title="No rules matched" body="Try a different word — for example 'stress', 'silent', 'schwa' or 'ed'." />
              : <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filtered.map(r => <RuleCard key={r.id} rule={r} settings={settings} onPickWord={onPickWord} showSection />)}
              </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {RULE_SECTIONS.map(sec => (
                <Card key={sec.id} style={{ padding: 0, overflow: 'hidden' }}>
                  <button
                    className="uh-btn"
                    onClick={() => setOpenSection(openSection === sec.id ? null : sec.id)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: 18,
                      background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'inherit',
                    }}
                  >
                    <span style={{
                      width: 38, height: 38, borderRadius: 11, background: C.accentSoft,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, flexShrink: 0,
                    }}>{sec.icon}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 15.5, fontWeight: 700, display: 'block' }}>{sec.title}</span>
                      <span style={{ fontSize: 12.5, color: C.dim, display: 'block', marginTop: 2, lineHeight: 1.45 }}>{sec.blurb}</span>
                    </span>
                    <span style={{ color: C.muted }}><Icon.Chevron open={openSection === sec.id} /></span>
                  </button>

                  {openSection === sec.id && (
                    <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {sec.rules.map(r => <RuleCard key={r.id} rule={r} settings={settings} onPickWord={onPickWord} />)}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <SoundChart onSelect={setPhoneme} settings={settings} />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function RuleCard({ rule, settings, onPickWord, showSection }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderRadius: 12, background: C.surface, border: `1px solid ${rule.critical ? C.accentLine : C.border}`, overflow: 'hidden' }}>
      <button className="uh-btn" onClick={() => setOpen(v => !v)}
        style={{ width: '100%', padding: 15, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'inherit', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
            <span style={{ fontSize: 14.5, fontWeight: 700 }}>{rule.name}</span>
            {rule.critical && <Tag color={C.accent}>high impact</Tag>}
            {showSection && <Tag color={C.muted}>{rule.sectionTitle}</Tag>}
          </span>
          <span style={{ fontSize: 13, color: C.dim, lineHeight: 1.55, display: 'block' }}>{rule.statement}</span>
        </span>
        <span style={{ color: C.muted, marginTop: 2 }}><Icon.Chevron open={open} /></span>
      </button>

      {open && (
        <div style={{ padding: '0 15px 15px' }}>
          {rule.pattern && (
            <div style={{
              padding: '8px 12px', borderRadius: 9, background: C.accentSoft,
              border: `1px solid ${C.accentLine}`, fontSize: 13.5, fontWeight: 650,
              color: C.accentText, marginBottom: 12, fontFamily: 'ui-monospace, monospace',
            }}>{rule.pattern}</div>
          )}

          {rule.examples?.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
              {rule.examples.map((ex, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 11px', borderRadius: 9, background: C.card, border: `1px solid ${C.border}` }}>
                  <button className="uh-btn" onClick={() => speak(ex.a.replace(/[·|]/g, ''), { accent: settings.accent, rate: .8 })}
                    style={{ background: 'none', border: 'none', color: C.accentText, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                    <Icon.Play s={13} />
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 650, minWidth: 0 }}>{ex.a}</span>
                  {ex.ipaA && <code style={{ fontSize: 12, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{ex.ipaA}/</code>}
                  {ex.b && <span style={{ fontSize: 12.5, color: C.dim, marginLeft: 'auto', textAlign: 'right', lineHeight: 1.4 }}>{ex.b}</span>}
                  {ex.ipaB && <code style={{ fontSize: 12, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{ex.ipaB}/</code>}
                </div>
              ))}
            </div>
          )}

          {rule.groups?.map((g, i) => (
            <div key={i} style={{ marginBottom: 11 }}>
              <div style={{ fontSize: 12.5, fontWeight: 650, color: C.accentText, marginBottom: 6 }}>{g.pattern}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {g.words.map((w, k) => (
                  <button key={k} className="uh-btn"
                    onClick={() => {
                      const clean = w.replace(/[·]/g, '').split(' ')[0].replace(/[^A-Za-z']/g, '');
                      if (onPickWord && /^[A-Za-z']+$/.test(clean)) onPickWord(clean);
                      else speak(w.replace(/[·]/g, ''), { accent: settings.accent, rate: .8 });
                    }}
                    style={{
                      padding: '5px 10px', borderRadius: 8, fontSize: 12.5,
                      background: C.card, border: `1px solid ${C.border}`, color: C.dim, cursor: 'pointer',
                    }}>{w}</button>
                ))}
              </div>
            </div>
          ))}

          {rule.exceptions?.length > 0 && (
            <div style={{ padding: '10px 12px', borderRadius: 9, background: C.warnSoft, border: `1px solid ${C.warn}30`, marginBottom: 10 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.warn, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 5 }}>
                Exceptions
              </div>
              <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.6 }}>{rule.exceptions.join(' · ')}</div>
            </div>
          )}

          {rule.why && (
            <div style={{ padding: '10px 12px', borderRadius: 9, background: C.card, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 5 }}>
                Why it matters
              </div>
              <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.6 }}>{rule.why}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function SoundChart({ onSelect, settings }) {
  const groups = [
    { title: 'Stops', items: CONSONANTS.filter(c => c.manner === 'stop') },
    { title: 'Fricatives', items: CONSONANTS.filter(c => c.manner === 'fricative') },
    { title: 'Affricates', items: CONSONANTS.filter(c => c.manner === 'affricate') },
    { title: 'Nasals', items: CONSONANTS.filter(c => c.manner === 'nasal') },
    { title: 'Liquids & glides', items: CONSONANTS.filter(c => ['lateral', 'approximant'].includes(c.manner)) },
    { title: 'Short vowels', items: VOWELS.filter(v => v.length === 'short' || v.length === 'reduced') },
    { title: 'Long vowels', items: VOWELS.filter(v => v.length === 'long') },
    { title: 'Diphthongs (moving vowels)', items: VOWELS.filter(v => v.length === 'diphthong') },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55 }}>
        Every sound of English. Colour shows how hard it usually is for a Hindi speaker —
        <span style={{ color: C.bad }}> red is hardest</span>. Tap any sound for full instructions.
      </p>
      {groups.map(g => (
        <div key={g.title}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.9px', marginBottom: 8 }}>
            {g.title}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(74px, 1fr))', gap: 7 }}>
            {g.items.map(p => {
              const col = p.difficulty >= 5 ? C.bad : p.difficulty >= 3 ? C.warn : C.good;
              return (
                <button key={p.id} className="uh-btn" onClick={() => onSelect(p)}
                  style={{
                    padding: '11px 6px', borderRadius: 11, cursor: 'pointer', textAlign: 'center',
                    background: C.card, border: `1px solid ${col}44`, color: 'inherit',
                  }}>
                  <div style={{ fontSize: 19, fontWeight: 700, color: col, fontFamily: 'ui-monospace, monospace' }}>{p.id}</div>
                  <div className="deva" style={{ fontSize: 13, color: C.hindi, marginTop: 2 }}>{p.deva}</div>
                  <div style={{ fontSize: 10.5, color: C.muted, marginTop: 3 }}>{p.key}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function PhonemeDetail({ phoneme: p, settings, onBack, onPickWord }) {
  const col = p.difficulty >= 5 ? C.bad : p.difficulty >= 3 ? C.warn : C.good;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Btn kind="plain" onClick={onBack} style={{ alignSelf: 'flex-start' }}><Icon.Back s={15} /> All sounds</Btn>

      <Card style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 18, background: `${col}18`,
            border: `1px solid ${col}55`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <span style={{ fontSize: 27, fontWeight: 750, color: col, fontFamily: 'ui-monospace, monospace' }}>{p.id}</span>
            <span className="deva" style={{ fontSize: 13, color: C.hindi }}>{p.deva}</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.25 }}>{p.name}</h1>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 7 }}>
              {p.voice && <Tag color={C.dim}>{p.voice}</Tag>}
              {p.place && <Tag color={C.dim}>{p.place}</Tag>}
              {p.manner && <Tag color={C.dim}>{p.manner}</Tag>}
              {p.length && <Tag color={C.dim}>{p.length}</Tag>}
              <Tag color={col}>{p.difficulty >= 5 ? 'hard' : p.difficulty >= 3 ? 'tricky' : 'easy'}</Tag>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 16 }}>
          {p.examples?.map(w => (
            <Btn key={w} kind="ghost" onClick={() => onPickWord ? onPickWord(w) : speak(w, { accent: settings.accent })}>
              <Icon.Play s={12} /> {w}
            </Btn>
          ))}
        </div>
      </Card>

      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 11 }}>How to make this sound</h3>
        <ol style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {p.how.map((h, i) => (
            <li key={i} style={{ display: 'flex', gap: 11 }}>
              <span style={{
                width: 21, height: 21, borderRadius: 11, flexShrink: 0, marginTop: 1,
                background: C.accentSoft, color: C.accentText, fontSize: 11.5, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{i + 1}</span>
              <span style={{ fontSize: 13.5, color: C.dim, lineHeight: 1.6 }}>{h}</span>
            </li>
          ))}
        </ol>

        {p.feel && (
          <div style={{ marginTop: 14, padding: '11px 13px', borderRadius: 10, background: C.surface, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 4 }}>
              Check yourself
            </div>
            <div style={{ fontSize: 13, color: C.dim, lineHeight: 1.6 }}>{p.feel}</div>
          </div>
        )}
        {p.mirror && (
          <div style={{ marginTop: 9, padding: '11px 13px', borderRadius: 10, background: C.accentSoft, border: `1px solid ${C.accentLine}` }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: C.accentText, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 4 }}>
              In a mirror you should see
            </div>
            <div style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{p.mirror}</div>
          </div>
        )}
      </Card>

      {p.trap && (
        <Card style={{ padding: 20, borderLeft: `3px solid ${col}` }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 9 }}>The common mistake</h3>
          <p style={{ fontSize: 13.5, color: C.dim, lineHeight: 1.6, marginBottom: 12 }}>{p.trap.why}</p>
          <div style={{ padding: '11px 13px', borderRadius: 10, background: C.goodSoft, border: `1px solid ${C.good}33` }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: C.good, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 5 }}>
              How to fix it
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>{p.trap.fix}</div>
          </div>
        </Card>
      )}

      {p.allophones && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>It changes depending on position</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 12 }}>
            The same sound is produced differently in different places in a word.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {p.allophones.map((a, i) => (
              <div key={i} style={{ padding: '10px 12px', borderRadius: 9, background: C.surface, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 12.5, fontWeight: 650, color: C.accentText }}>{a.context}</div>
                <div style={{ fontSize: 13, marginTop: 3 }}>{a.realisation}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{a.example}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {p.minimalPairs?.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Minimal pairs</h3>
          <p style={{ fontSize: 12.5, color: C.dim, marginBottom: 12 }}>
            Words that differ by this sound alone. If you cannot hear the difference, you cannot yet make it.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {p.minimalPairs.map(([a, b], i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Btn kind="ghost" style={{ flex: 1 }} onClick={() => speak(a, { accent: settings.accent, rate: .8 })}>
                  <Icon.Play s={12} /> {a}
                </Btn>
                <span style={{ fontSize: 11, color: C.muted }}>vs</span>
                <Btn kind="plain" style={{ flex: 1 }} onClick={() => speak(b, { accent: settings.accent, rate: .8 })}>
                  <Icon.Play s={12} /> {b}
                </Btn>
              </div>
            ))}
          </div>
        </Card>
      )}

      {p.spellings?.length > 0 && (
        <Card style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 9 }}>Spelled as</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {p.spellings.map((s, i) => (
              <span key={i} style={{
                padding: '5px 11px', borderRadius: 8, fontSize: 13, fontFamily: 'ui-monospace, monospace',
                background: C.surface, border: `1px solid ${C.border}`, color: C.dim,
              }}>{s}</span>
            ))}
          </div>
        </Card>
      )}

      {p.note && (
        <div style={{ padding: '12px 15px', borderRadius: 11, background: C.surface, border: `1px solid ${C.border}`, fontSize: 12.5, color: C.dim, lineHeight: 1.6 }}>
          {p.note}
        </div>
      )}
    </div>
  );
}
