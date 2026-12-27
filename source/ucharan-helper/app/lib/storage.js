// ─────────────────────────────────────────────────────────────
// LOCAL STORAGE LAYER
//
// Everything stays on the device: history, favourites, per-phoneme accuracy,
// and a spaced-repetition queue built from the words you actually got wrong.
// No account, no server, no upload.
// ─────────────────────────────────────────────────────────────

const DB_NAME = 'UcharanHelperDB';
const DB_VERSION = 2;

const STORES = {
  history: { keyPath: 'id', autoIncrement: true, indexes: [['word', 'word'], ['timestamp', 'timestamp']] },
  favorites: { keyPath: 'word' },
  attempts: { keyPath: 'id', autoIncrement: true, indexes: [['word', 'word'], ['timestamp', 'timestamp']] },
  phonemeStats: { keyPath: 'phoneme' },
  reviewQueue: { keyPath: 'word' },
};

let dbPromise = null;

export function openDB() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('no-indexeddb'));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      for (const [name, cfg] of Object.entries(STORES)) {
        if (db.objectStoreNames.contains(name)) continue;
        const store = db.createObjectStore(name, { keyPath: cfg.keyPath, autoIncrement: !!cfg.autoIncrement });
        for (const [idxName, keyPath] of cfg.indexes || []) {
          store.createIndex(idxName, keyPath, { unique: false });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(store, mode, fn) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.onerror = () => reject(t.error);
    if (req && 'onsuccess' in req) {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } else {
      t.oncomplete = () => resolve();
    }
  }));
}

// ── History ──────────────────────────────────────────────────
export const addToHistory = (entry) => tx('history', 'readwrite', s => s.add(entry));
export const getHistory = () => tx('history', 'readonly', s => s.getAll()).then(r => r.reverse());
export const clearHistory = () => tx('history', 'readwrite', s => s.clear());
export const deleteHistoryItem = (id) => tx('history', 'readwrite', s => s.delete(id));

// ── Favourites ───────────────────────────────────────────────
export const addFavorite = (entry) => tx('favorites', 'readwrite', s => s.put(entry));
export const removeFavorite = (word) => tx('favorites', 'readwrite', s => s.delete(word));
export const getFavorites = () => tx('favorites', 'readonly', s => s.getAll());
export const isFavorite = (word) => tx('favorites', 'readonly', s => s.get(word)).then(r => !!r);
export const clearFavorites = () => tx('favorites', 'readwrite', s => s.clear());

// ── Practice attempts ────────────────────────────────────────
export const addAttempt = (entry) => tx('attempts', 'readwrite', s => s.add(entry));
export const getAttempts = () => tx('attempts', 'readonly', s => s.getAll()).then(r => r.reverse());
export const clearAttempts = () => tx('attempts', 'readwrite', s => s.clear());

// ── Per-phoneme accuracy ─────────────────────────────────────
/**
 * Record the outcome of one attempt against the phonemes it contained.
 * @param {Array<{phoneme, correct}>} outcomes
 */
export async function recordPhonemeOutcomes(outcomes) {
  if (!outcomes?.length) return;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction('phonemeStats', 'readwrite');
    const store = t.objectStore('phonemeStats');
    // Aggregate within this attempt first, so a word with three /t/ sounds
    // counts as three data points, not three separate read-modify-writes.
    const agg = {};
    for (const o of outcomes) {
      (agg[o.phoneme] ||= { attempts: 0, correct: 0 });
      agg[o.phoneme].attempts++;
      if (o.correct) agg[o.phoneme].correct++;
    }
    for (const [phoneme, delta] of Object.entries(agg)) {
      const get = store.get(phoneme);
      get.onsuccess = () => {
        const cur = get.result || { phoneme, attempts: 0, correct: 0 };
        cur.attempts += delta.attempts;
        cur.correct += delta.correct;
        cur.lastSeen = Date.now();
        store.put(cur);
      };
    }
    t.oncomplete = resolve;
    t.onerror = () => reject(t.error);
  });
}

export const getPhonemeStats = () => tx('phonemeStats', 'readonly', s => s.getAll());
export const clearPhonemeStats = () => tx('phonemeStats', 'readwrite', s => s.clear());

/** The phonemes you get wrong most often, worst first. */
export async function getWeakPhonemes(minAttempts = 3, limit = 8) {
  const stats = await getPhonemeStats().catch(() => []);
  return stats
    .filter(s => s.attempts >= minAttempts)
    .map(s => ({ ...s, accuracy: s.correct / s.attempts }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

// ── Spaced repetition ────────────────────────────────────────
// A deliberately simple SM-2 style schedule: get it right and the gap grows,
// get it wrong and it comes back tomorrow.
const INTERVALS = [0, 1, 3, 7, 16, 35, 90];

export async function scheduleReview(word, wasCorrect, meta = {}) {
  const existing = await tx('reviewQueue', 'readonly', s => s.get(word)).catch(() => null);
  const level = wasCorrect ? Math.min((existing?.level ?? 0) + 1, INTERVALS.length - 1) : 0;
  const days = INTERVALS[level];
  const entry = {
    word,
    level,
    due: Date.now() + days * 86400000,
    lastResult: wasCorrect ? 'correct' : 'wrong',
    timesSeen: (existing?.timesSeen ?? 0) + 1,
    timesWrong: (existing?.timesWrong ?? 0) + (wasCorrect ? 0 : 1),
    ...meta,
  };
  await tx('reviewQueue', 'readwrite', s => s.put(entry));
  return entry;
}

export const getReviewQueue = () => tx('reviewQueue', 'readonly', s => s.getAll());
export const removeFromReview = (word) => tx('reviewQueue', 'readwrite', s => s.delete(word));
export const clearReviewQueue = () => tx('reviewQueue', 'readwrite', s => s.clear());

export async function getDueReviews(limit = 20) {
  const all = await getReviewQueue().catch(() => []);
  const now = Date.now();
  return all.filter(r => r.due <= now).sort((a, b) => a.due - b.due).slice(0, limit);
}

// ── Settings & streak ────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  accent: 'american',     // the MODEL accent to imitate — not en-IN by default
  speed: 'normal',
  showHindi: true,
  showIPA: true,
  autoSave: true,
  dailyGoal: 10,
};

export function loadSettings() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('ucharan_settings') || '{}') };
  } catch { return { ...DEFAULT_SETTINGS }; }
}

export function saveSettings(s) {
  try { localStorage.setItem('ucharan_settings', JSON.stringify(s)); } catch {}
}

const dayKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

export function loadProgress() {
  if (typeof localStorage === 'undefined') return { streak: 0, lastDay: null, days: {}, totalPractised: 0 };
  try {
    return { streak: 0, lastDay: null, days: {}, totalPractised: 0, ...JSON.parse(localStorage.getItem('ucharan_progress') || '{}') };
  } catch { return { streak: 0, lastDay: null, days: {}, totalPractised: 0 }; }
}

/** Count one practice event and roll the daily streak forward. */
export function recordPractice() {
  const p = loadProgress();
  const today = dayKey();
  if (p.lastDay !== today) {
    const yesterday = dayKey(Date.now() - 86400000);
    p.streak = p.lastDay === yesterday ? (p.streak || 0) + 1 : 1;
    p.lastDay = today;
  }
  p.days[today] = (p.days[today] || 0) + 1;
  p.totalPractised = (p.totalPractised || 0) + 1;
  try { localStorage.setItem('ucharan_progress', JSON.stringify(p)); } catch {}
  return p;
}

export function resetProgress() {
  try { localStorage.removeItem('ucharan_progress'); } catch {}
}

// ── Export / import ──────────────────────────────────────────
export async function exportAll(settings) {
  const [history, favorites, attempts, phonemeStats, reviewQueue] = await Promise.all([
    getHistory().catch(() => []),
    getFavorites().catch(() => []),
    getAttempts().catch(() => []),
    getPhonemeStats().catch(() => []),
    getReviewQueue().catch(() => []),
  ]);
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    settings,
    progress: loadProgress(),
    history, favorites, attempts, phonemeStats, reviewQueue,
  };
}

export async function importAll(data) {
  if (!data || typeof data !== 'object') throw new Error('bad-file');
  if (Array.isArray(data.history)) {
    await clearHistory();
    for (const h of data.history) { const { id, ...rest } = h; await addToHistory(rest); }
  }
  if (Array.isArray(data.favorites)) for (const f of data.favorites) await addFavorite(f);
  if (Array.isArray(data.attempts)) { for (const a of data.attempts) { const { id, ...rest } = a; await addAttempt(rest); } }
  if (Array.isArray(data.phonemeStats)) {
    for (const s of data.phonemeStats) await tx('phonemeStats', 'readwrite', st => st.put(s));
  }
  if (Array.isArray(data.reviewQueue)) {
    for (const r of data.reviewQueue) await tx('reviewQueue', 'readwrite', st => st.put(r));
  }
  if (data.settings) saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
  if (data.progress) { try { localStorage.setItem('ucharan_progress', JSON.stringify(data.progress)); } catch {} }
  return true;
}

export async function clearEverything() {
  await Promise.all([
    clearHistory().catch(() => {}),
    clearFavorites().catch(() => {}),
    clearAttempts().catch(() => {}),
    clearPhonemeStats().catch(() => {}),
    clearReviewQueue().catch(() => {}),
  ]);
  resetProgress();
  saveSettings(DEFAULT_SETTINGS);
}
