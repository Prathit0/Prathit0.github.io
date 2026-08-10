import { StockName } from './stocks';

export type Draft = {
  recipient: string;
  teaser: string;
  title: string;
  subtitle: string;
  message: string;
  caption: string;
  meta: string;
  prompt: string;
  hidden: string;
  photo: string;
  theme: StockName;
};

export const DEFAULT_DRAFT: Draft = {
  recipient: '',
  teaser: 'Someone left a little piece of the internet here for you.',
  title: 'For Someone Special',
  subtitle: "Because ordinary messages weren't enough.",
  message: '',
  caption: '',
  meta: '',
  prompt: 'One last thing',
  hidden: '',
  photo: '',
  theme: 'paper'
};

export function esc(v: unknown): string {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function jsonLit(v: unknown): string {
  return JSON.stringify(v == null ? '' : v).replace(/</g, '\\u003c');
}

export function serialOf(d: Pick<Draft, 'recipient'>): string {
  const n = (d.recipient || 'x')
    .split('')
    .reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  return 'DL-2026-' + String(1000 + (n % 8999));
}

export function slug(v: string): string {
  return String(v || 'someone').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'someone';
}

/** The photo never rides in the link — it is far too large for a URL. */
export function encodeDraft(d: Draft): string {
  const { photo, ...rest } = d;
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(rest))));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeDraft(s: string): Partial<Draft> | null {
  try {
    let b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
}

export function pad(n: number): string {
  return ('0' + n).slice(-2);
}
