// A relay of four legs: learn, practise, prove, get the work. The weeks are shared out so each leg ends on a date.
const DAY = 864e5, at = (iso) => new Date(`${iso}T12:00:00Z`);
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const add = (iso, n) => new Date(at(iso).getTime() + n * DAY).toISOString().slice(0, 10);
export const gap = (a, b) => Math.round((at(b) - at(a)) / DAY);
export const say = (iso, y) => at(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' });
export const PACE = [['easy', 'Easy', 1.5], ['set', 'Normal', 1], ['fast', 'Fast', 0.75]];
export const weeks = (s, pace) => Math.max(1, Math.round(s.w * (PACE.find((p) => p[0] === pace) || PACE[1])[2]));
export function legs(n) {
  if (n < 4) return [['learn', 0, n]];
  const cut = [0.45, 0.7, 0.9, 1].map((f) => Math.round(n * f)); cut[2] = Math.max(cut[1] + 1, Math.min(n - 1, cut[2])); cut[1] = Math.min(cut[1], cut[2] - 1); cut[0] = Math.max(1, Math.min(cut[0], cut[1] - 1));
  return [['learn', 0, cut[0]], ['do', cut[0], cut[1]], ['prove', cut[1], cut[2]], ['work', cut[2], n]];
}
export const NAMES = { learn: 'Learn it', do: 'Do it for real', prove: 'Make your proof', work: 'Get the work' };
