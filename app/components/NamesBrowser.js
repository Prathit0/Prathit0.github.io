"use client";

import { useState, useMemo } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, Empty } from './ui.js';
import { NAMES, NAME_CATEGORIES, namesByCategory, commonlyMispronounced } from '../lib/names.js';
import { pronounce } from '../lib/g2p.js';
import { toDevanagari } from '../lib/devanagari.js';
import { speak } from '../lib/tts.js';

/**
 * Browse the proper-noun lexicon. Two ways in:
 *   • "Said wrong" — the entries with a documented common mistake, which is
 *     the highest-value list in the app for most people.
 *   • By category — cars, tech, fashion, food, places, people, sport, media.
 */
const PAGE = 25;

export default function NamesBrowser({ settings, onPickWord }) {
  const [cat, setCat] = useState('wrong');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);

  const wrongList = useMemo(() => commonlyMispronounced(200), []);

  const items = useMemo(() => {
    const base = cat === 'wrong' ? wrongList : namesByCategory(cat);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(e =>
      e.word.includes(q) ||
      (e.gloss || '').toLowerCase().includes(q) ||
      (e.origin || '').toLowerCase().includes(q)
    );
  }, [cat, query, wrongList]);

  const counts = useMemo(() => {
    const c = { wrong: wrongList.length };
    for (const g of NAME_CATEGORIES) c[g.id] = namesByCategory(g.id).length;
    return c;
  }, [wrongList]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55 }}>
        {Object.keys(NAMES).length} brands, places and people with their real pronunciation and the
        language they come from. A translator reads these with English spelling rules and gets them
        wrong — "Peugeot" is not "pew-jot".
      </p>

      <input
        className="uh-input" placeholder="Search brands, places, people…"
        value={query} onChange={e => { setQuery(e.target.value); setShown(PAGE); }}
        style={{ padding: '11px 14px', fontSize: 14 }}
      />

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 3 }}>
        <Btn kind={cat === 'wrong' ? 'primary' : 'plain'} onClick={() => { setCat('wrong'); setShown(PAGE); }}
          style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
          ⚠️ Said wrong ({counts.wrong})
        </Btn>
        {NAME_CATEGORIES.map(g => (
          <Btn key={g.id} kind={cat === g.id ? 'primary' : 'plain'} onClick={() => { setCat(g.id); setShown(PAGE); }}
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            {g.icon} {g.label} ({counts[g.id] || 0})
          </Btn>
        ))}
      </div>

      {cat === 'wrong' && !query && (
        <div style={{ padding: '11px 14px', borderRadius: 11, background: C.warnSoft, border: `1px solid ${C.warn}33`, fontSize: 12.5, color: C.dim, lineHeight: 1.55 }}>
          Every name here has a documented mistake that most English speakers make — including native
          speakers. Tap one to see the correct form, why it is that way, and to record yourself.
        </div>
      )}

      {items.length === 0 ? (
        <Empty icon={<Icon.Search s={34} />} title="Nothing matched"
          body="Try a brand, a city, or a language like 'French' or 'Japanese'." />
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.slice(0, shown).map(e => (
              <NameRow key={e.word} entry={e} settings={settings} onPickWord={onPickWord} />
            ))}
          </div>
          {items.length > shown && (
            <Btn kind="plain" full onClick={() => setShown(s => s + PAGE * 2)}>
              Show {Math.min(PAGE * 2, items.length - shown)} more
              <span style={{ color: C.muted }}>({items.length - shown} left)</span>
            </Btn>
          )}
        </>
      )}
    </div>
  );
}

function NameRow({ entry, settings, onPickWord }) {
  const [open, setOpen] = useState(false);
  const pron = useMemo(() => pronounce(entry.word), [entry.word]);
  const deva = useMemo(() => (pron ? toDevanagari(pron).text : ''), [pron]);
  const title = entry.word.replace(/\b\w/g, c => c.toUpperCase());

  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: 14 }}>
        <IconBtn size={38} onClick={() => speak(entry.word, { accent: settings.accent, rate: 0.78 })}>
          <Icon.Play s={15} />
        </IconBtn>

        <button className="uh-btn" onClick={() => setOpen(v => !v)}
          style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', color: 'inherit', textAlign: 'left', cursor: 'pointer', padding: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{title}</span>
            <code style={{ fontSize: 12, color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>
              /{pron?.ipa || entry.ipa}/
            </code>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 3, flexWrap: 'wrap' }}>
            {deva && <span className="deva" style={{ fontSize: 14, color: C.hindi }}>{deva}</span>}
            <span style={{ fontSize: 11.5, color: C.muted }}>{entry.origin}</span>
            {entry.error && <Tag color={C.warn}>often wrong</Tag>}
          </div>
        </button>

        <span style={{ color: C.muted }}><Icon.Chevron open={open} /></span>
      </div>

      {open && (
        <div style={{ padding: '0 14px 14px' }}>
          <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>{entry.gloss}</p>

          {entry.error && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 11 }}>
              <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 120px', padding: '9px 11px', borderRadius: 9, background: C.badSoft, border: `1px solid ${C.bad}30` }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: C.bad, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 4 }}>✗ Usually said</div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>{entry.error.common}</div>
                </div>
                <div style={{ flex: '1 1 120px', padding: '9px 11px', borderRadius: 9, background: C.goodSoft, border: `1px solid ${C.good}30` }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: C.good, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 4 }}>✓ Correct</div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.45, fontFamily: 'ui-monospace, monospace' }}>/{entry.ipa}/</div>
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.6 }}>{entry.error.fix}</div>
            </div>
          )}

          {entry.alt?.length > 0 && (
            <div style={{ marginBottom: 11 }}>
              <div style={{ fontSize: 9.5, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 5 }}>
                Also accepted
              </div>
              {entry.alt.map((a, i) => (
                <div key={i} style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.5 }}>
                  <code style={{ color: C.ipa, fontFamily: 'ui-monospace, monospace' }}>/{a.ipa}/</code> — {a.label}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <Btn kind="plain" onClick={() => speak(entry.word, { accent: settings.accent, rate: 0.5 })}>
              <Icon.Slow s={13} /> Slow
            </Btn>
            <Btn kind="primary" onClick={() => onPickWord?.(entry.word)}>
              <Icon.Mic s={13} /> Open & practise
            </Btn>
          </div>
        </div>
      )}
    </Card>
  );
}
