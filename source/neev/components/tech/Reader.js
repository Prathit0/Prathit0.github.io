'use client';
import { Children, useEffect, useRef, useState } from 'react';

const LANGS = [['hi', 'हिन्दी'], ['mr', 'मराठी'], ['bn', 'বাংলা'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['gu', 'ગુજરાતી'], ['kn', 'ಕನ್ನಡ'], ['ml', 'മലയാളം'], ['pa', 'ਪੰਜਾਬੀ'], ['ur', 'اردو'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português'], ['zh-CN', '中文'], ['ar', 'العربية']];
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const get = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (e) { return f; } };

// Saves progress, reads the page aloud paragraph by paragraph, changes text size, theme and language.
export function Tools({ id }) {
  const [size, setSize] = useState(18), [saved, setSaved] = useState(false), [talk, setTalk] = useState(false), [night, setNight] = useState(false), run = useRef(0);
  useEffect(() => {
    put('tv_progress', JSON.stringify({ ...get('tv_progress', {}), [id]: true }));
    setSaved(get('tv_marks', []).includes(id)); setSize(Math.max(16, get('tv_fontSize', 18)));
    setNight(document.documentElement.dataset.theme === 'dark');
    return () => { run.current++; window.speechSynthesis?.cancel(); };
  }, [id]);
  const resize = d => { const n = Math.min(26, Math.max(16, size + d)); setSize(n); document.documentElement.style.setProperty('--fs', n + 'px'); put('tv_fontSize', String(n)); };
  const save = () => { const m = get('tv_marks', []), n = m.includes(id) ? m.filter(x => x !== id) : [...m, id]; put('tv_marks', JSON.stringify(n)); setSaved(n.includes(id)); };
  const theme = () => { const n = night ? 'light' : 'dark'; document.documentElement.dataset.theme = n; put('tv_theme', n); setNight(!night); };
  const listen = () => {
    const ss = window.speechSynthesis; if (!ss) return;
    ss.cancel(); const me = ++run.current; document.querySelectorAll('.txt .now').forEach(e => e.classList.remove('now'));
    if (talk) { setTalk(false); return; }
    const els = [...document.querySelectorAll('.txt:not([hidden]) > div > *')].filter(e => e.textContent.trim()); setTalk(true);
    const voice = ss.getVoices().find(v => v.lang === 'en-IN') || ss.getVoices().find(v => v.lang.startsWith('en'));
    const say = i => {
      if (me !== run.current) return; els[i - 1]?.classList.remove('now');
      if (i >= els.length) { setTalk(false); return; }
      const e = els[i]; e.classList.add('now'); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      // Chrome stops after about 15 seconds of one utterance, so each sentence is spoken by itself.
      const parts = e.textContent.match(/[^.!?]+[.!?]*/g) || [e.textContent]; let k = 0;
      const next = () => { if (me !== run.current) return; if (k >= parts.length) return say(i + 1); const u = new SpeechSynthesisUtterance(parts[k++]); u.lang = 'en-IN'; u.rate = .95; if (voice) u.voice = voice; u.onend = next; u.onerror = ev => { if (ev.error !== 'interrupted' && ev.error !== 'canceled') next(); }; ss.speak(u); };
      next();
    };
    say(0);
  };
  return (
    <div className="tools" role="toolbar" aria-label="Reading tools">
      <button onClick={listen} aria-pressed={talk}>{talk ? 'Stop reading' : 'Read it to me'}</button>
      <button onClick={save} aria-pressed={saved}>{saved ? 'Saved' : 'Save'}</button>
      <button onClick={() => resize(-2)} disabled={size <= 16} aria-label="Smaller text">A−</button><button onClick={() => resize(2)} disabled={size >= 26} aria-label="Bigger text">A+</button>
      <button onClick={theme}>{night ? 'Day' : 'Night'}</button>
      <select id="lang" aria-label="Read in another language" value="" onChange={e => { if (e.target.value) location.href = `https://translate.google.com/translate?sl=en&tl=${e.target.value}&u=${encodeURIComponent(location.origin + location.pathname)}`; }}><option value="">हिन्दी and 15 more</option>{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
      <button onClick={() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); window.print(); }}>Print or PDF</button>
    </div>
  );
}

// Three depths of the same explanation. All three are in the page, so search engines and Ctrl+F see everything.
export function Depth({ names, children }) {
  const [on, setOn] = useState(0);
  return (<>
    <div className="depth" role="group" aria-label="How deep to go">{names.map((n, i) => <button key={n} aria-pressed={on === i} onClick={() => setOn(i)}>{n}</button>)}</div>
    {Children.map(children, (c, i) => <div className="txt" hidden={on !== i}>{c}</div>)}
  </>);
}

export function Steps({ steps }) {
  const [i, setI] = useState(0), [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const t = setTimeout(() => { if (i < steps.length - 1) setI(i + 1); if (i >= steps.length - 2) setPlay(false); }, 6000); return () => clearTimeout(t); }, [play, i, steps.length]);
  const go = n => { setPlay(false); setI(n); };
  return (
    <div className="step">
      <div className="bars" role="group" aria-label="Steps">{steps.map((s, n) => <button key={n} className={n <= i ? 'on' : ''} aria-label={`Step ${n + 1}: ${s.title}`} aria-current={n === i} onClick={() => go(n)} />)}</div>
      <div className="big" aria-live="polite"><b>{i + 1}</b><h3>{steps[i].title}</h3><p>{steps[i].desc}</p></div>
      <div className="go"><button onClick={() => go(i - 1)} disabled={!i}>Back</button><button onClick={() => go(i + 1)} disabled={i === steps.length - 1}>Next step</button><button onClick={() => { if (i === steps.length - 1) setI(0); setPlay(!play); }}>{play ? 'Pause' : 'Play all'}</button></div>
    </div>
  );
}

export function Quiz({ qs }) {
  const [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0), q = qs[i];
  if (i >= qs.length) return <div className="quiz"><p className="q">You got {score} of {qs.length}.</p><p>{score === qs.length ? 'You could teach this one.' : 'The answers are all in the text above.'}</p><div className="go"><button onClick={() => { setI(0); setPick(null); setScore(0); }}>Try again</button></div></div>;
  return (
    <div className="quiz">
      <p>Question {i + 1} of {qs.length}</p><p className="q">{q.q}</p>
      {q.options.map((o, n) => <button key={n} className={'opt' + (pick !== null && n === q.answer ? ' yes' : pick === n ? ' no' : '')} disabled={pick !== null} onClick={() => { setPick(n); if (n === q.answer) setScore(score + 1); }}>{o}</button>)}
      <div className="go" aria-live="polite">{pick !== null && <button onClick={() => { setI(i + 1); setPick(null); }}>{pick === q.answer ? 'Right. ' : 'Not this time. '}{i < qs.length - 1 ? 'Next question' : 'See my score'}</button>}</div>
    </div>
  );
}
