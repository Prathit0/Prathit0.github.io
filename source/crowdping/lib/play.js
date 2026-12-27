'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (e) { return f; } };
export const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export function useSaved(key, first) {
  const [v, setV] = useState(first);
  useEffect(() => { setV(load(key, first)); }, []); // eslint-disable-line
  return [v, useCallback(n => setV(o => { const x = typeof n === 'function' ? n(o) : n; store(key, x); return x; }), [key])];
}
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Deals cards without repeating any until the deck runs out.
export function useDeck(cards) {
  const pile = useRef([]), last = useRef(null);
  useEffect(() => { pile.current = []; }, [cards]);
  return useCallback(() => { if (!pile.current.length) { pile.current = shuffle(cards); if (pile.current.length > 1 && pile.current.at(-1) === last.current) pile.current.unshift(pile.current.pop()); } return last.current = pile.current.pop(); }, [cards]);
}
let ac; // small sounds, made on the spot
export function beep(f = 660, ms = 90, type = 'square', vol = .12) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + ms / 1000); } catch (e) {}
}
export const buzz = p => { try { navigator.vibrate?.(p); } catch (e) {} };
export const boom = () => { beep(90, 900, 'sawtooth', .4); beep(55, 1100, 'square', .3); buzz([300, 80, 300]); };
export const win = () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 160, 'triangle', .2), i * 110)); buzz(60); };
export function useAwake() { useEffect(() => { let l; const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then(x => { l = x; }).catch(() => {}); }; on(); document.addEventListener('visibilitychange', on); return () => { document.removeEventListener('visibilitychange', on); l?.release?.(); }; }, []); }
// A clock that is right even if the phone slows the page down.
export function useClock(onEnd) {
  const [left, setLeft] = useState(0), end = useRef(0), cb = useRef(onEnd); cb.current = onEnd; const [on, setOn] = useState(false);
  useEffect(() => { if (!on) return; const id = setInterval(() => { const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000)); setLeft(o => { if (s !== o && s <= 5 && s > 0) beep(880, 60); return s; }); if (!s) { setOn(false); cb.current?.(); } }, 100); return () => clearInterval(id); }, [on]);
  return { left, on, start: s => { end.current = Date.now() + s * 1000; setLeft(s); setOn(true); }, stop: () => setOn(false) };
}
