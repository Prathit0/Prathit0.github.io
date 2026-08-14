"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, Empty, SectionTitle } from './components/ui.js';
import WordCard from './components/WordCard.js';
import PronunciationCheck from './components/PronunciationCheck.js';
import Learn from './components/Learn.js';
import Drills from './components/Drills.js';
import ProgressView from './components/Progress.js';

import { lookupOffline, lookup, findSuggestions, searchPrefix, buildIndex, ensureWordlist } from './lib/lookup.js';
import { CHALLENGE_WORDS } from './lib/drills.js';
import { CRITICAL_RULES } from './lib/rules.js';
import { speak, onVoicesReady } from './lib/tts.js';
import {
  loadSettings, saveSettings, DEFAULT_SETTINGS, addToHistory, getHistory, clearHistory,
  deleteHistoryItem, addFavorite, removeFavorite, getFavorites, isFavorite,
  addAttempt, recordPhonemeOutcomes, getWeakPhonemes, scheduleReview, getDueReviews,
  recordPractice, loadProgress, exportAll, importAll, clearEverything,
} from './lib/storage.js';

// A rotating sample of the "most people say this wrong" set for the home screen.
const MISPRONOUNCED_PICKS = [
  'Porsche', 'Nike', 'Hermès', 'Peugeot', 'Lamborghini', 'Nutella',
  'Nestlé', 'Volkswagen', 'Versace', 'Moët', 'Adobe', 'Nvidia',
];

const TABS = [
  { id: 'word', label: 'Word', icon: Icon.Search },
  { id: 'check', label: 'Check', icon: Icon.Mic },
  { id: 'learn', label: 'Learn', icon: Icon.Book },
  { id: 'practise', label: 'Games', icon: Icon.Game },
  { id: 'progress', label: 'You', icon: Icon.Chart },
];

export default function App() {
  const [tab, setTab] = useState('word');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [typeahead, setTypeahead] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [toast, setToast] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [weakPhonemes, setWeakPhonemes] = useState([]);
  const [dueCount, setDueCount] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const [streak, setStreak] = useState(0);
  const [dictReady, setDictReady] = useState(false);
  const inputRef = useRef(null);
  const searchToken = useRef(0);

  // ── Boot ──────────────────────────────────────────────────
  useEffect(() => {
    setSettings(loadSettings());
    setStreak(loadProgress().streak || 0);
    onVoicesReady(() => {});
    getHistory().then(setHistory).catch(() => {});
    getFavorites().then(setFavorites).catch(() => {});
    getWeakPhonemes().then(w => setWeakPhonemes(w.map(x => x.phoneme))).catch(() => {});
    getDueReviews(99).then(d => setDueCount(d.length)).catch(() => {});

    // Warm the fuzzy-search index while the browser is idle. It runs the G2P
    // engine over ~2,400 words to build the phonetic index, so doing it here
    // keeps the first search instant.
    // Also fetch the 297k-word list in the background. Until it lands the app
    // simply does not claim a word is misspelled — guessing from the small
    // curated corpus is what wrongly flagged "predict" and "imperative".
    const warm = () => {
      try { buildIndex(); } catch {}
      ensureWordlist().then(ok => setDictReady(!!ok)).catch(() => {});
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(warm, { timeout: 2500 });
    else setTimeout(warm, 800);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  // ── Search ────────────────────────────────────────────────
  // When the word list finishes loading, re-evaluate the result on screen:
  // a "did you mean?" shown before it landed may no longer be warranted.
  useEffect(() => {
    if (!dictReady || !result) return;
    const fresh = lookupOffline(result.word);
    if (fresh && fresh.likelyTypo !== result.likelyTypo) {
      setResult(r => (r ? { ...r, likelyTypo: fresh.likelyTypo, suggestedCorrection: fresh.suggestedCorrection } : r));
    }
  }, [dictReady]); // eslint-disable-line react-hooks/exhaustive-deps

  const runSearch = useCallback(async (raw) => {
    const q = String(raw ?? query).trim();
    if (!q) return;

    // Every search gets a token. A slow lookup that resolves after the user
    // has moved on must NOT overwrite the newer result — that race showed one
    // word's "did you mean?" banner on top of a completely different word.
    const token = ++searchToken.current;

    setQuery(q);
    setTypeahead([]);
    setLoading(true);
    setTab('word');

    // Pronunciation is instant and offline — show it immediately.
    const offline = lookupOffline(q);
    if (!offline) { setLoading(false); showToast('Could not read that word'); return; }
    setResult(offline);
    setSuggestions(offline.similar || []);

    isFavorite(q.toLowerCase()).then(setIsFav).catch(() => setIsFav(false));

    if (settings.autoSave) {
      addToHistory({
        word: q, ipa: offline.pron.ipa, devanagari: offline.devanagari,
        type: offline.type, timestamp: Date.now(),
      }).then(() => getHistory().then(setHistory)).catch(() => {});
    }

    // Then enrich with a definition and synonyms — from the bundled offline
    // dictionary first, and only then the network.
    try {
      const full = await lookup(q, { online: true });
      if (full && searchToken.current === token) setResult(full);
    } catch { /* offline is fine */ }

    if (searchToken.current === token) {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [query, settings.autoSave, showToast]);

  const onQueryChange = (v) => {
    setQuery(v);
    setTypeahead(v.trim().length >= 2 ? searchPrefix(v) : []);
  };

  const toggleFav = useCallback(async () => {
    if (!result) return;
    const key = result.key;
    if (isFav) {
      await removeFavorite(key);
      setIsFav(false);
      showToast('Removed from saved');
    } else {
      await addFavorite({
        word: key, displayWord: result.word, ipa: result.pron.ipa,
        devanagari: result.devanagari, type: result.type, savedAt: Date.now(),
      });
      setIsFav(true);
      showToast('Saved');
    }
    getFavorites().then(setFavorites).catch(() => {});
  }, [result, isFav, showToast]);

  // ── Practice results feed progress + spaced repetition ─────
  const handleAttempt = useCallback(async (report, outcomes) => {
    if (!report || !result) return;
    try {
      await addAttempt({
        word: result.word, score: report.score, status: report.status,
        heardText: report.heardText, issueCount: (report.issues?.length || 0) + (report.rhythm?.length || 0),
        timestamp: Date.now(),
      });
      if (outcomes?.length && report.score != null) await recordPhonemeOutcomes(outcomes);
      if (report.score != null) {
        await scheduleReview(result.word, report.score >= 88, { ipa: result.pron.ipa });
      }
      const p = recordPractice();
      setStreak(p.streak || 0);
      getWeakPhonemes().then(w => setWeakPhonemes(w.map(x => x.phoneme))).catch(() => {});
      getDueReviews(99).then(d => setDueCount(d.length)).catch(() => {});
      setProgressKey(k => k + 1);
    } catch { /* storage is best-effort */ }
  }, [result]);

  const updateSetting = (k, v) => {
    const next = { ...settings, [k]: v };
    setSettings(next);
    saveSettings(next);
  };

  const goToWord = useCallback((w) => { runSearch(w); }, [runSearch]);
  const goToCheck = useCallback(() => { setTab('check'); window.scrollTo({ top: 0 }); }, []);

  /** Home = the Word tab with the landing view, not the last search result. */
  const goHome = useCallback(() => {
    setTab('word');
    setResult(null);
    setQuery('');
    setTypeahead([]);
    setSuggestions([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Already home? Then the home button would do nothing — hide it.
  const atHome = tab === 'word' && !result;

  return (
    <>
      {/* dangerouslySetInnerHTML, not {CSS}: as a text child React HTML-escapes
          the quote marks on the server but not on the client, which breaks
          hydration. The string is a static, author-controlled constant. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div style={{ minHeight: '100vh', background: C.bg }}>
        <div style={{ maxWidth: 620, margin: '0 auto', padding: '14px 15px 108px' }}>

          {/* ── Header ───────────────────────────────────── */}
          <header style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            {/* The whole logo block is the home button. */}
            <button className="uh-btn" onClick={goHome} title="Home"
              style={{
                display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0,
                background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                color: 'inherit', textAlign: 'left', fontFamily: 'inherit',
              }}>
              <span style={{
                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                background: `linear-gradient(135deg, ${C.accent}, #9a7cff)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
              }}><Icon.Volume s={17} /></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 16.5, fontWeight: 750, letterSpacing: '-.3px', lineHeight: 1.2, display: 'block' }}>
                  Ucharan Helper
                </span>
                <span style={{ fontSize: 11, color: C.muted, lineHeight: 1.3, display: 'block' }}>
                  English pronunciation trainer
                </span>
              </span>
            </button>

            {streak > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: C.warn }}>
                <Icon.Flame s={14} /> {streak}
              </span>
            )}
            {atHome ? (
              <IconBtn size={34} onClick={() => setShowSettings(true)} title="Settings"><Icon.Gear s={17} /></IconBtn>
            ) : (
              <>
                <IconBtn size={34} onClick={goHome} title="Home"><Icon.HomeIcon s={17} /></IconBtn>
                <IconBtn size={34} onClick={() => setShowSettings(true)} title="Settings"><Icon.Gear s={17} /></IconBtn>
              </>
            )}
          </header>

          {/* ── Search (always visible on the word tab) ───── */}
          {tab === 'word' && (
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <input
                ref={inputRef}
                className="uh-input"
                placeholder="Any word, name or brand…"
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.currentTarget.blur(); runSearch(); } }}
                style={{ padding: '15px 52px 15px 17px', fontSize: 16 }}
                autoComplete="off" autoCorrect="off" spellCheck="false"
              />
              <IconBtn size={40} onClick={() => runSearch()} active
                style={{ position: 'absolute', right: 6, top: 6 }}>
                <Icon.Search s={18} />
              </IconBtn>

              {typeahead.length > 0 && (
                <div className="uh-typeahead">
                  {typeahead.map(t => (
                    <button key={t.word} className="uh-btn uh-ta-item" onClick={() => runSearch(t.word)}>
                      <Icon.Search s={13} />
                      <span style={{ flex: 1, minWidth: 0 }}>{t.word}</span>
                      {t.kind === 'name' && <Tag color={C.accentText}>name</Tag>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Tab content ──────────────────────────────── */}
          {tab === 'word' && (
            <WordTab
              result={result} loading={loading} suggestions={suggestions} settings={settings}
              isFav={isFav} history={history} favorites={favorites} dueCount={dueCount}
              onToggleFav={toggleFav} onSearch={goToWord} onPractise={goToCheck}
              onDeleteHistory={async id => { await deleteHistoryItem(id); setHistory(await getHistory()); }}
              onClearHistory={async () => { await clearHistory(); setHistory([]); showToast('History cleared'); }}
              onGoTab={setTab}
            />
          )}

          {tab === 'check' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 750, letterSpacing: '-.4px' }}>Check your pronunciation</h1>
                <p style={{ fontSize: 13, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>
                  Record yourself and get sound-by-sound feedback: what was right, what was wrong, and exactly how to fix it.
                </p>
              </div>
              <PronunciationCheck
                result={result} settings={settings}
                onResult={handleAttempt} onPickWord={goToWord}
              />
            </div>
          )}

          {tab === 'learn' && <Learn settings={settings} onPickWord={goToWord} />}

          {tab === 'practise' && (
            <Drills settings={settings} weakPhonemes={weakPhonemes} onPickWord={goToWord} />
          )}

          {tab === 'progress' && (
            <ProgressView settings={settings} onPickWord={goToWord} refreshKey={progressKey} />
          )}
        </div>

        {/* ── Bottom nav ─────────────────────────────────── */}
        <nav className="uh-nav">
          <div className="uh-nav-inner">
            {TABS.map(t => {
              const I = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} className={`uh-navitem${active ? ' active' : ''}`}
                  onClick={() => { setTab(t.id); window.scrollTo({ top: 0 }); }}>
                  <span style={{ position: 'relative' }}>
                    <I s={19} />
                    {t.id === 'progress' && dueCount > 0 && (
                      <span style={{
                        position: 'absolute', top: -3, right: -6, minWidth: 15, height: 15,
                        borderRadius: 8, background: C.accent, color: '#fff', fontSize: 9.5,
                        fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '0 3px',
                      }}>{dueCount > 9 ? '9+' : dueCount}</span>
                    )}
                  </span>
                  {t.label}
                </button>
              );
            })}
          </div>
        </nav>

        {showSettings && (
          <SettingsSheet
            settings={settings} onChange={updateSetting} onClose={() => setShowSettings(false)}
            onToast={showToast}
            onReload={() => {
              getHistory().then(setHistory).catch(() => {});
              getFavorites().then(setFavorites).catch(() => {});
              setSettings(loadSettings());
              setStreak(loadProgress().streak || 0);
              setProgressKey(k => k + 1);
            }}
          />
        )}

        {toast && <div className="uh-toast">{toast}</div>}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────

function WordTab({
  result, loading, suggestions, settings, isFav, history, favorites, dueCount,
  onToggleFav, onSearch, onPractise, onDeleteHistory, onClearHistory, onGoTab,
}) {
  const [pane, setPane] = useState('result');   // result | history | saved

  if (result) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading && (
          <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className="uh-spin" style={{ width: 12, height: 12, border: `2px solid ${C.border}`, borderTopColor: C.accent, borderRadius: '50%' }} />
            Looking up the meaning…
          </div>
        )}

        {/* Spelling correction, shown BEFORE the card — the pronunciation of a
            misspelling is real but almost never what the user wanted. */}
        {result.likelyTypo && result.suggestedCorrection && (
          <Card style={{ padding: 16, border: `1px solid ${C.warn}55`, background: C.warnSoft }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 9 }}>
              <span style={{ fontSize: 15 }}>✎</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: C.warn }}>
                Did you mean <strong style={{ color: C.text }}>{result.suggestedCorrection.word}</strong>?
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>
              "{result.word}" is not a word we know — it {result.suggestedCorrection.detail} as
              {' '}"{result.suggestedCorrection.word}". The pronunciation below is what "{result.word}"
              {' '}would sound like if it were a real English word.
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Btn kind="primary" onClick={() => onSearch(result.suggestedCorrection.word)}>
                Go to "{result.suggestedCorrection.word}"
              </Btn>
              {suggestions.slice(1, 4).map(s => (
                <Btn key={s.key} kind="plain" onClick={() => onSearch(s.word)}>{s.word}</Btn>
              ))}
            </div>
          </Card>
        )}

        <WordCard
          result={result} settings={settings} isFav={isFav}
          onToggleFav={onToggleFav} onPractise={onPractise} onSearch={onSearch}
        />

        {history.length > 1 && (
          <Card style={{ padding: 16 }}>
            <SectionTitle>Recently searched</SectionTitle>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {history.filter(h => h.word.toLowerCase() !== result.key).slice(0, 10).map(h => (
                <Btn key={h.id} kind="plain" onClick={() => onSearch(h.word)}>{h.word}</Btn>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // ── Landing ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {dueCount > 0 && (
        <Card hover style={{ padding: 15, cursor: 'pointer', borderColor: C.accentLine }} onClick={() => onGoTab('progress')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.accent }}><Icon.Refresh s={19} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700 }}>{dueCount} word{dueCount > 1 ? 's' : ''} due for review</div>
              <div style={{ fontSize: 12.5, color: C.dim, marginTop: 2 }}>Words you got wrong, scheduled to come back today.</div>
            </div>
            <span style={{ color: C.muted }}><Icon.Chevron /></span>
          </div>
        </Card>
      )}

      <Card style={{ padding: 20, background: `linear-gradient(150deg, ${C.card}, ${C.surface})` }}>
        <h2 style={{ fontSize: 19, fontWeight: 750, letterSpacing: '-.3px', lineHeight: 1.3 }}>
          Say any English word correctly
        </h2>
        <p style={{ fontSize: 13.5, color: C.dim, marginTop: 7, lineHeight: 1.6 }}>
          Search a word to get its real pronunciation — IPA, syllables, stress and Devanagari —
          plus step-by-step instructions for your mouth. Then record yourself and find out exactly
          which sound came out wrong.
        </p>
        <div style={{ display: 'flex', gap: 7, marginTop: 14, flexWrap: 'wrap' }}>
          <Btn kind="primary" onClick={() => onGoTab('learn')}><Icon.Book s={14} /> Learn the rules</Btn>
          <Btn onClick={() => onGoTab('practise')}><Icon.Target s={14} /> Practise sounds</Btn>
        </div>
      </Card>

      <div>
        <SectionTitle
          sub="Brand names almost everyone gets wrong. Tap to hear the real one."
          right={<Btn kind="plain" style={{ fontSize: 12, padding: '6px 11px' }} onClick={() => onGoTab('practise')}>See all</Btn>}
        >
          You&apos;re saying these wrong
        </SectionTitle>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {MISPRONOUNCED_PICKS.map(w => (
            <Btn key={w} kind="plain" onClick={() => onSearch(w)}>{w}</Btn>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle sub="Words that trip up almost everyone. Tap one to start.">Try these</SectionTitle>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CHALLENGE_WORDS.slice(0, 10).map(w => (
            <Btn key={w.word} kind="plain" onClick={() => onSearch(w.word)}>{w.word}</Btn>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle sub="The changes that make the biggest difference for Hindi speakers.">Start here</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {CRITICAL_RULES.slice(0, 4).map(r => (
            <Card key={r.id} hover style={{ padding: 14, cursor: 'pointer' }} onClick={() => onGoTab('learn')}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{r.name}</div>
              <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.5 }}>{r.statement}</div>
            </Card>
          ))}
        </div>
      </div>

      {(history.length > 0 || favorites.length > 0) && (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}` }}>
            {[['history', `History (${history.length})`], ['saved', `Saved (${favorites.length})`]].map(([id, label]) => (
              <button key={id} className="uh-btn" onClick={() => setPane(id)}
                style={{
                  flex: 1, padding: '13px 10px', background: pane === id ? C.cardHi : 'none',
                  border: 'none', color: pane === id ? C.accentText : C.muted,
                  fontSize: 13, fontWeight: 650, cursor: 'pointer', fontFamily: 'inherit',
                }}>{label}</button>
            ))}
          </div>

          <div style={{ padding: 14 }}>
            {pane === 'history' ? (
              history.length === 0
                ? <p style={{ fontSize: 13, color: C.muted, textAlign: 'center', padding: 16 }}>No searches yet.</p>
                : <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {history.slice(0, 20).map(h => (
                      <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <button className="uh-btn" onClick={() => onSearch(h.word)}
                          style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '7px 0' }}>
                          <span style={{ fontSize: 14, fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.word}</span>
                          <span style={{ fontSize: 11.5, color: C.muted, fontFamily: 'ui-monospace, monospace' }}>/{h.ipa}/</span>
                        </button>
                        <button className="uh-btn" onClick={() => onDeleteHistory(h.id)}
                          style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', padding: 6 }}>
                          <Icon.X s={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <Btn kind="danger" full style={{ marginTop: 12 }} onClick={onClearHistory}>
                    <Icon.Trash s={13} /> Clear history
                  </Btn>
                </>
            ) : (
              favorites.length === 0
                ? <p style={{ fontSize: 13, color: C.muted, textAlign: 'center', padding: 16 }}>
                  Tap the star on any word to save it here.
                </p>
                : <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {favorites.map(f => (
                    <Btn key={f.word} kind="plain" onClick={() => onSearch(f.displayWord || f.word)}>
                      <Icon.Star s={11} on /> {f.displayWord || f.word}
                    </Btn>
                  ))}
                </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function SettingsSheet({ settings, onChange, onClose, onToast, onReload }) {
  const doExport = async () => {
    const data = await exportAll(settings);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ucharan-helper-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Data exported');
  };

  const doImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async (e) => {
      try {
        const file = e.target.files?.[0];
        if (!file) return;
        await importAll(JSON.parse(await file.text()));
        onReload();
        onToast('Data imported');
      } catch { onToast('Import failed — check the file'); }
    };
    input.click();
  };

  const doClear = async () => {
    if (!window.confirm('Delete all history, saved words, recordings data and progress? This cannot be undone.')) return;
    await clearEverything();
    onReload();
    onToast('Everything cleared');
  };

  return (
    <div className="uh-sheet-bg" onClick={onClose}>
      <div className="uh-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 19, fontWeight: 750 }}>Settings</h2>
          <IconBtn size={34} onClick={onClose}><Icon.X s={15} /></IconBtn>
        </div>

        <Group title="Model accent" hint="The accent you want to imitate. This is what the Listen buttons play and what the pronunciation check compares against.">
          <Choice value={settings.accent} onChange={v => onChange('accent', v)} options={[
            { v: 'american', label: 'American' },
            { v: 'british', label: 'British' },
            { v: 'australian', label: 'Australian' },
            { v: 'indian', label: 'Indian' },
          ]} />
          {settings.accent === 'indian' && (
            <p style={{ fontSize: 12, color: C.warn, lineHeight: 1.55, marginTop: 9 }}>
              Note: an Indian-English voice reproduces the exact features most learners are trying to change —
              retroflex /t/ and /d/, and no v/w distinction. It is useful for comparison, but not as a model to copy.
            </p>
          )}
        </Group>

        <Group title="Display">
          <Toggle label="Show Devanagari" hint="हिंदी उच्चारण alongside IPA" on={settings.showHindi} onChange={v => onChange('showHindi', v)} />
          <Toggle label="Show IPA" hint="The phonetic alphabet — the precise notation" on={settings.showIPA} onChange={v => onChange('showIPA', v)} />
          <Toggle label="Save search history" on={settings.autoSave} onChange={v => onChange('autoSave', v)} />
        </Group>

        <Group title="Your data" hint="Everything is stored on this device only. Nothing is uploaded to any server.">
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <Btn kind="plain" onClick={doExport}><Icon.Down s={13} /> Export</Btn>
            <Btn kind="plain" onClick={doImport}><Icon.Up s={13} /> Import</Btn>
            <Btn kind="danger" onClick={doClear}><Icon.Trash s={13} /> Clear all</Btn>
          </div>
        </Group>

        <Group title="How pronunciation is worked out">
          <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.65 }}>
            Every word is run through a phonetic engine: a lexicon of several hundred irregular and
            high-frequency words, then context-sensitive letter-to-sound rules, then syllable division,
            stress placement and vowel reduction. The Devanagari is generated from the resulting sounds —
            not from the spelling — so it is consistent and it never produces impossible script.
          </p>
          <p style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.65, marginTop: 9 }}>
            Words tagged <strong style={{ color: C.good }}>verified</strong> come from the lexicon.
            Words tagged <strong style={{ color: C.dim }}>rule-derived</strong> were worked out from spelling —
            accurate for most words, but English spelling is irregular enough that unusual names can be wrong.
          </p>
        </Group>

        <p style={{ fontSize: 11.5, color: C.muted, textAlign: 'center', marginTop: 22, lineHeight: 1.6 }}>
          Built for Indian learners of English 🇮🇳<br />
          Works offline · No account · No tracking
        </p>
      </div>
    </div>
  );
}

function Group({ title, hint, children }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <h3 style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.9px', marginBottom: hint ? 5 : 10 }}>
        {title}
      </h3>
      {hint && <p style={{ fontSize: 12, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>{hint}</p>}
      {children}
    </div>
  );
}

function Choice({ value, onChange, options }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {options.map(o => (
        <Btn key={o.v} kind={value === o.v ? 'primary' : 'plain'} onClick={() => onChange(o.v)}>{o.label}</Btn>
      ))}
    </div>
  );
}

function Toggle({ label, hint, on, onChange }) {
  return (
    <button className="uh-btn" onClick={() => onChange(!on)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '11px 0',
        background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left',
      }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 14, fontWeight: 600, display: 'block' }}>{label}</span>
        {hint && <span style={{ fontSize: 12, color: C.muted, display: 'block', marginTop: 2 }}>{hint}</span>}
      </span>
      <span style={{
        width: 42, height: 25, borderRadius: 13, flexShrink: 0, position: 'relative',
        background: on ? C.accent : C.border, transition: 'background .2s',
      }}>
        <span style={{
          position: 'absolute', top: 3, left: on ? 20 : 3, width: 19, height: 19,
          borderRadius: 10, background: '#fff', transition: 'left .2s',
        }} />
      </span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────

const CSS = `
  *,*::before,*::after { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    background: ${C.bg};
    color: ${C.text};
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  h1,h2,h3,p,ol,ul { margin: 0; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .deva { font-family: 'Noto Sans Devanagari', 'Nirmala UI', 'Mangal', sans-serif; }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }

  @keyframes uh-spin { to { transform: rotate(360deg); } }
  .uh-spin { animation: uh-spin .75s linear infinite; display: inline-block; }
  @keyframes uh-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  @keyframes uh-sheet { from { transform: translateY(100%); } to { transform: none; } }

  .uh-card {
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 16px;
    animation: uh-up .32s cubic-bezier(.2,.8,.2,1);
  }
  .uh-card-hover { transition: border-color .18s, background .18s; }
  .uh-card-hover:hover { border-color: ${C.borderHi}; background: ${C.cardHi}; }

  .uh-btn {
    font-family: inherit;
    -webkit-tap-highlight-color: transparent;
    transition: filter .17s, transform .1s, background .17s, border-color .17s;
  }
  .uh-btn:hover:not(:disabled) { filter: brightness(1.14); }
  .uh-btn:active:not(:disabled) { transform: scale(.975); }

  .uh-input {
    width: 100%;
    background: ${C.card};
    border: 1px solid ${C.border};
    color: ${C.text};
    border-radius: 14px;
    font-family: inherit;
    outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  .uh-input:focus { border-color: ${C.accent}; box-shadow: 0 0 0 3px ${C.accentSoft}; }
  .uh-input::placeholder { color: ${C.muted}; }

  .uh-typeahead {
    position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 40;
    background: ${C.card}; border: 1px solid ${C.border}; border-radius: 13px;
    overflow: hidden; box-shadow: 0 12px 34px rgba(0,0,0,.5);
  }
  .uh-ta-item {
    display: flex; align-items: center; gap: 9; width: 100%;
    padding: 11px 15px; background: none; border: none; cursor: pointer;
    color: ${C.dim}; font-size: 14px; text-align: left;
  }
  .uh-ta-item:hover { background: ${C.cardHi}; color: ${C.text}; }

  .uh-collapse { border-top: 1px solid ${C.border}; }
  .uh-collapse > summary {
    display: flex; align-items: flex-start; gap: 10px; padding: 14px 16px;
    cursor: pointer; list-style: none; -webkit-tap-highlight-color: transparent;
  }
  .uh-collapse > summary::-webkit-details-marker { display: none; }
  .uh-collapse > summary:hover { background: ${C.cardHi}; }
  .uh-collapse .uh-chev { color: ${C.muted}; margin-top: 2px; flex-shrink: 0; }
  .uh-collapse[open] .uh-chev svg { transform: rotate(90deg); }

  .uh-nav {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
    background: linear-gradient(180deg, transparent, ${C.bg} 34%);
    padding: 22px 12px max(11px, env(safe-area-inset-bottom));
    pointer-events: none;
  }
  .uh-nav-inner {
    display: flex; max-width: 520px; margin: 0 auto; pointer-events: auto;
    background: rgba(25,29,43,.93); backdrop-filter: blur(14px);
    border: 1px solid ${C.border}; border-radius: 19px; padding: 5px;
    box-shadow: 0 8px 30px rgba(0,0,0,.42);
  }
  .uh-navitem {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 8px 3px; border: none; background: none; border-radius: 14px;
    color: ${C.muted}; font-size: 10px; font-weight: 600; font-family: inherit;
    cursor: pointer; transition: all .18s; -webkit-tap-highlight-color: transparent;
  }
  .uh-navitem.active { color: ${C.accentText}; background: ${C.accentSoft}; }
  .uh-navitem:active { transform: scale(.94); }

  .uh-toast {
    position: fixed; bottom: 96px; left: 50%; transform: translateX(-50%); z-index: 90;
    background: ${C.cardHi}; border: 1px solid ${C.borderHi}; color: ${C.text};
    padding: 11px 19px; border-radius: 13px; font-size: 13.5px; font-weight: 600;
    box-shadow: 0 8px 28px rgba(0,0,0,.5); animation: uh-up .25s;
    max-width: calc(100vw - 32px); text-align: center;
  }

  .uh-sheet-bg {
    position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,.62);
    backdrop-filter: blur(3px); display: flex; align-items: flex-end; justify-content: center;
    animation: uh-up .2s;
  }
  .uh-sheet {
    background: ${C.card}; border: 1px solid ${C.border}; border-bottom: none;
    border-radius: 22px 22px 0 0; width: 100%; max-width: 620px;
    padding: 22px 20px max(26px, env(safe-area-inset-bottom));
    max-height: 88vh; overflow-y: auto; animation: uh-sheet .3s cubic-bezier(.2,.8,.2,1);
  }

  input[type=range] { -webkit-appearance: none; background: transparent; height: 20px; }
  input[type=range]::-webkit-slider-runnable-track { height: 4px; background: ${C.border}; border-radius: 2px; }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 16px; height: 16px; border-radius: 8px;
    background: ${C.accent}; margin-top: -6px; cursor: pointer;
  }
  input[type=range]::-moz-range-track { height: 4px; background: ${C.border}; border-radius: 2px; }
  input[type=range]::-moz-range-thumb { width: 16px; height: 16px; border: none; border-radius: 8px; background: ${C.accent}; cursor: pointer; }
`;
