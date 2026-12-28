// Everything you choose stays in this browser: one small record, no account.
export const START = { days: 5, month: 0, money: 60000, people: 2, where: '', want: '', been: [], trips: {} };
export function load() { try { return { ...START, ...JSON.parse(localStorage.atlas || '{}') }; } catch { return { ...START }; } }
export function save(patch) { const next = { ...load(), ...patch }; try { localStorage.atlas = JSON.stringify(next); } catch {} return next; }
export const who = (n) => ['', 'just me', 'two of us', 'three of us', 'four of us', 'five of us', 'six of us'][n] || `${n} of us`;
export const you = (n) => ['', 'for one', 'for two', 'for three', 'for four', 'for five', 'for six'][n];
