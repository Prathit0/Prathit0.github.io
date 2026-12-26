"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect, useCallback, useRef } from 'react';
import { C, Icon, Card, Tag, Btn, IconBtn, Empty, SectionTitle, SyllableStrip } from './components/ui.js';
import { HERO, WRONG, TRY, START } from './lib/home.js';
import { speak, onVoicesReady } from './lib/tts.js';
import {
  loadSettings, saveSettings, DEFAULT_SETTINGS, addToHistory, getHistory, clearHistory,
  deleteHistoryItem, addFavorite, removeFavorite, getFavorites, isFavorite,
  addAttempt, recordPhonemeOutcomes, getWeakPhonemes, scheduleReview, getDueReviews,
  recordPractice, loadProgress, exportAll, importAll, clearEverything,
} from './lib/storage.js';

// Each screen, and the pronunciation engine with its word data, arrives only when it is first needed.
const Wait = () => <p role="status" style={{ padding: '24px 0' }}>Opening…</p>;
const WordCard = dynamic(() => import('./components/WordCard.js'), { loading: Wait });
const PronunciationCheck = dynamic(() => import('./components/PronunciationCheck.js'), { loading: Wait });
const Learn = dynamic(() => import('./components/Learn.js'), { loading: Wait });
const Drills = dynamic(() => import('./components/Drills.js'), { loading: Wait });
const ProgressView = dynamic(() => import('./components/Progress.js'), { loading: Wait });
let E = null, coming = null;
const engine = () => (coming ||= import('./lib/lookup.js').then((m) => { E = m; return m; }).catch((e) => { coming = null; throw e; }));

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

  }, []);

  // Called on the first tap or key in the search box. The index makes suggestions instant; the 297k-word list
  // decides whether something is a typo. Until it lands the app never claims a word is misspelled.
  const warm = useCallback(() => {
    engine().then((m) => { try { m.buildIndex(); } catch {} return m.ensureWordlist(); }).then((ok) => setDictReady(!!ok)).catch(() => {});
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
    const fresh = E.lookupOffline(result.word);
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

    // Pronunciation needs no network once the engine is here, so show it at once.
    let m; try { m = await engine(); } catch { setLoading(false); showToast('Could not load the word engine. Check your connection.'); return; }
    if (searchToken.current !== token) return;
    warm();
    const offline = m.lookupOffline(q);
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
      const full = await m.lookup(q, { online: true });
      if (full && searchToken.current === token) setResult(full);
    } catch { /* offline is fine */ }

    if (searchToken.current === token) {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [query, settings.autoSave, showToast, warm]);

  const onQueryChange = (v) => {
    setQuery(v);
    if (v.trim().length < 2) { setTypeahead([]); return; }
    if (E) setTypeahead(E.searchPrefix(v)); else engine().then((m) => { if (inputRef.current?.value === v) setTypeahead(m.searchPrefix(v)); }).catch(() => {});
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
              <span style={{ fontSize: 25, fontWeight: 800, letterSpacing: '-.4px', minHeight: 44, display: 'flex', alignItems: 'center' }}>Ucharan Helper</span>
            </button>

            {streak > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, fontWeight: 800, color: C.warn }}>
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
                onFocus={warm} aria-label="Any word, name or brand" onChange={e => onQueryChange(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.currentTarget.blur(); runSearch(); } }}
                style={{ padding: '15px 52px 15px 17px', fontSize: 18 }}
                autoComplete="off" autoCorrect="off" spellCheck="false"
              />
              <IconBtn size={44} title="Search" onClick={() => runSearch()} active
                style={{ position: 'absolute', right: 8, top: 'calc(50% - 22px)' }}>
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
                <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.4px' }}>Check your pronunciation</h1>
                <p style={{ fontSize: 16, color: C.dim, marginTop: 4, lineHeight: 1.5 }}>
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
                        borderRadius: 8, background: C.bad, color: '#fff', fontSize: 14,
                        fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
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
          <div style={{ fontSize: 16, color: C.muted, display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className="uh-spin" style={{ width: 12, height: 12, border: `2px solid ${C.border}`, borderTopColor: C.accent, borderRadius: '50%' }} />
            Looking up the meaning…
          </div>
        )}

        {/* Spelling correction, shown BEFORE the card — the pronunciation of a
            misspelling is real but almost never what the user wanted. */}
        {result.likelyTypo && result.suggestedCorrection && (
          <Card style={{ padding: 16, border: `1px solid ${C.warn}55`, background: C.warnSoft }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 9 }}>
              
              <span style={{ fontSize: 16, fontWeight: 800, color: C.warn }}>
                Did you mean <strong style={{ color: C.text }}>{result.suggestedCorrection.word}</strong>?
              </span>
            </div>
            <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>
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
              <div style={{ fontSize: 17, fontWeight: 800 }}>{dueCount} word{dueCount > 1 ? 's' : ''} due for review</div>
              <div style={{ fontSize: 16, color: C.dim, marginTop: 2 }}>Words you got wrong, scheduled to come back today.</div>
            </div>
            <span style={{ color: C.muted }}><Icon.Chevron /></span>
          </div>
        </Card>
      )}

      <Hero onSearch={onSearch} settings={settings} onGoTab={onGoTab} />

      <div>
        <SectionTitle
          sub="Brand names almost everyone gets wrong. Tap to hear the real one."
          right={<Btn kind="plain" style={{ fontSize: 16, padding: '6px 11px' }} onClick={() => onGoTab('practise')}>See all</Btn>}
        >
          You&apos;re saying these wrong
        </SectionTitle>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {WRONG.map(w => (
            <Btn key={w} kind="plain" onClick={() => onSearch(w)}>{w}</Btn>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle sub="Words that trip up almost everyone. Tap one to start.">Try these</SectionTitle>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {TRY.map(w => (
            <Btn key={w} kind="plain" onClick={() => onSearch(w)}>{w}</Btn>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle sub="The changes that make the biggest difference for Hindi speakers.">Start here</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {START.map(r => (
            <button key={r.name} className="uh-card uh-card-hover" style={{ padding: '14px 18px', textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' }} onClick={() => onGoTab('learn')}>
              <span style={{ fontSize: 18, fontWeight: 800, display: 'block' }}>{r.name}</span>
              <span style={{ fontSize: 16, color: C.dim }}>{r.statement}</span>
            </button>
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
                  fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
                }}>{label}</button>
            ))}
          </div>

          <div style={{ padding: 14 }}>
            {pane === 'history' ? (
              history.length === 0
                ? <p style={{ fontSize: 16, color: C.muted, textAlign: 'center', padding: 16 }}>No searches yet.</p>
                : <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {history.slice(0, 20).map(h => (
                      <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <button className="uh-btn" onClick={() => onSearch(h.word)}
                          style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '7px 0' }}>
                          <span style={{ fontSize: 17, fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.word}</span>
                          <span style={{ fontSize: 15, color: C.muted, fontFamily: 'ui-monospace, monospace' }}>/{h.ipa}/</span>
                        </button>
                        <button className="uh-btn" aria-label={`Remove ${h.word}`} onClick={() => onDeleteHistory(h.id)}
                          style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', minWidth: 44, minHeight: 44 }}>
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
                ? <p style={{ fontSize: 16, color: C.muted, textAlign: 'center', padding: 16 }}>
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

/** One word at a time, drawn by loudness. Tap it to hear it; the button brings the next. */
function Hero({ onSearch, settings, onGoTab }) {
  const [n, setN] = useState(0); const h = HERO[n];
  return (
    <section style={{ padding: '10px 0 18px' }}>
      <h1 style={{ fontSize: 'clamp(30px, 7.6vw, 46px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-.6px', textWrap: 'balance' }}>Say the big part louder. The rest almost disappears.</h1>
      <div aria-live="polite" style={{ margin: '22px 0 10px' }}>
        <p style={{ fontSize: 21, fontWeight: 600 }}>{h.word}</p>
        <SyllableStrip size="lg" syllables={h.parts.map(([d, stress]) => ({ d, stress }))} render={(x) => <span className="deva">{x.d}</span>} />
        <p style={{ fontSize: 17, color: C.dim, marginTop: 4, maxWidth: '34em' }}>{h.why}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Btn kind="primary" onClick={() => speak(h.word, { accent: settings.accent, rate: 0.8 })}><Icon.Play s={15} /> Hear it</Btn>
        <Btn onClick={() => onSearch(h.word)}>Open this word</Btn>
        <Btn kind="plain" onClick={() => setN((n + 1) % HERO.length)}>Next word</Btn>
      </div>
      <p style={{ fontSize: 17, marginTop: 22, maxWidth: '36em', lineHeight: 1.55 }}>Search any English word to see its sounds in Devanagari, hear it, and learn what your mouth should do. Then <button className="uh-btn" onClick={() => onGoTab('check')} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', fontWeight: 800, color: C.accentText, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>say it into the mic</button> and find out which sound went wrong.</p>
    </section>
  );
}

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
          <h2 style={{ fontSize: 21, fontWeight: 800 }}>Settings</h2>
          <IconBtn size={34} title="Close" onClick={onClose}><Icon.X s={15} /></IconBtn>
        </div>

        <Group title="Model accent" hint="The accent you want to imitate. This is what the Listen buttons play and what the pronunciation check compares against.">
          <Choice value={settings.accent} onChange={v => onChange('accent', v)} options={[
            { v: 'american', label: 'American' },
            { v: 'british', label: 'British' },
            { v: 'australian', label: 'Australian' },
            { v: 'indian', label: 'Indian' },
          ]} />
          {settings.accent === 'indian' && (
            <p style={{ fontSize: 16, color: C.warn, lineHeight: 1.55, marginTop: 9 }}>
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

        <Group title="Your data" hint="Your history, saved words and scores stay on this device. Two things go out: a word our dictionary lacks is looked up at dictionaryapi.dev, and your browser's speech service may turn your voice into text.">
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <Btn kind="plain" onClick={doExport}><Icon.Down s={13} /> Export</Btn>
            <Btn kind="plain" onClick={doImport}><Icon.Up s={13} /> Import</Btn>
            <Btn kind="danger" onClick={doClear}><Icon.Trash s={13} /> Clear all</Btn>
          </div>
        </Group>

        <Group title="How pronunciation is worked out">
          <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.65 }}>
            Every word is run through a phonetic engine: a lexicon of several hundred irregular and
            high-frequency words, then context-sensitive letter-to-sound rules, then syllable division,
            stress placement and vowel reduction. The Devanagari is generated from the resulting sounds —
            not from the spelling — so it is consistent and it never produces impossible script.
          </p>
          <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.65, marginTop: 9 }}>
            Words tagged <strong style={{ color: C.good }}>verified</strong> come from the lexicon.
            Words tagged <strong style={{ color: C.dim }}>rule-derived</strong> were worked out from spelling —
            accurate for most words, but English spelling is irregular enough that unusual names can be wrong.
          </p>
        </Group>

        <p style={{ fontSize: 15, color: C.muted, textAlign: 'center', marginTop: 22, lineHeight: 1.6 }}>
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
      <h3 style={{ fontSize: 15, fontWeight: 800, color: C.muted, textTransform: 'none', letterSpacing: '0', marginBottom: hint ? 5 : 10 }}>
        {title}
      </h3>
      {hint && <p style={{ fontSize: 16, color: C.dim, lineHeight: 1.55, marginBottom: 11 }}>{hint}</p>}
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
    <button className="uh-btn" role="switch" aria-checked={!!on} onClick={() => onChange(!on)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '11px 0',
        background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left',
      }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 17, fontWeight: 600, display: 'block' }}>{label}</span>
        {hint && <span style={{ fontSize: 16, color: C.muted, display: 'block', marginTop: 2 }}>{hint}</span>}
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
    font-family: 'Martel Sans', system-ui, sans-serif;
    font-size: 17px; line-height: 1.5;
    background: ${C.bg};
    color: ${C.text};
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  h1,h2,h3,p,ol,ul { margin: 0; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .deva { font-family: 'Martel Sans', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif; }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }

  @keyframes uh-spin { to { transform: rotate(360deg); } }
  .uh-spin { animation: uh-spin .75s linear infinite; display: inline-block; }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
  @keyframes uh-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  @keyframes uh-sheet { from { transform: translateY(100%); } to { transform: none; } }

  .uh-card {
    background: ${C.card};
    border: 0;
    border-radius: 4px 26px 4px 26px;
  }
  .uh-card-hover { transition: border-color .18s, background .18s; }
  .uh-card-hover:hover { border-color: ${C.borderHi}; background: ${C.cardHi}; }

  .uh-btn {
    font-family: inherit;
    -webkit-tap-highlight-color: transparent;
    transition: filter .17s, transform .1s, background .17s, border-color .17s;
  }
  .uh-btn:hover:not(:disabled) { filter: brightness(.95); }
  button:focus-visible, summary:focus-visible, a:focus-visible { outline: 3px solid ${C.bad}; outline-offset: 2px; }
  .uh-btn:active:not(:disabled) { transform: scale(.975); }

  .uh-input {
    width: 100%;
    background: ${C.card};
    border: 2px solid ${C.accent};
    color: ${C.text};
    border-radius: 4px 20px 4px 20px;
    font-family: inherit;
    outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  .uh-input:focus { border-color: ${C.accent}; box-shadow: 0 0 0 3px ${C.accentLine}; }
  .uh-input::placeholder { color: ${C.muted}; }

  .uh-typeahead {
    position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 40;
    background: ${C.card}; border: 1px solid ${C.border}; border-radius: 4px 20px 4px 20px;
    overflow: hidden; box-shadow: 0 10px 24px rgba(22,36,15,.18);
  }
  .uh-ta-item {
    display: flex; align-items: center; gap: 9px; width: 100%; min-height: 48px;
    padding: 11px 15px; background: none; border: none; cursor: pointer;
    color: ${C.text}; font-size: 18px; text-align: left; font-family: inherit;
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

  .uh-nav { position: fixed; inset: auto 0 0; z-index: 50; background: ${C.accent}; padding-bottom: env(safe-area-inset-bottom); }
  .uh-nav-inner { display: flex; max-width: 620px; margin: 0 auto; }
  .uh-navitem {
    flex: 1; min-height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
    border: 0; background: none; color: #fff; font: 600 15px/1.1 'Martel Sans', system-ui, sans-serif; cursor: pointer;
  }
  .uh-navitem.active { background: ${C.bg}; color: ${C.accentText}; font-weight: 800; }
  .uh-nav button:focus-visible { outline-color: #fff; outline-offset: -4px; }

  .uh-toast {
    position: fixed; bottom: 96px; left: 50%; transform: translateX(-50%); z-index: 90;
    background: ${C.text}; color: #fff;
    padding: 11px 19px; border-radius: 4px 16px 4px 16px; font-size: 17px; font-weight: 600;
    box-shadow: none;
    max-width: calc(100vw - 32px); text-align: center;
  }

  .uh-sheet-bg {
    position: fixed; inset: 0; z-index: 100; background: rgba(22,36,15,.6); display: flex; align-items: flex-end; justify-content: center;
      }
  .uh-sheet {
    background: ${C.card}; border: 1px solid ${C.border}; border-bottom: none;
    border-radius: 22px 22px 0 0; width: 100%; max-width: 620px;
    padding: 22px 20px max(26px, env(safe-area-inset-bottom));
    max-height: 88vh; overflow-y: auto;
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
