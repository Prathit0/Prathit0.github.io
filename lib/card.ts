import { VibeName } from './stocks';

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
  sender: string;
  date: string;
  theme: VibeName;
};

export const DEFAULT_DRAFT: Draft = {
  recipient: '',
  teaser: 'ok so I made you something',
  title: 'for my favourite person',
  subtitle: 'because a text felt lazy',
  message: '',
  caption: '',
  meta: '',
  prompt: 'one more thing…',
  hidden: '',
  photo: '',
  sender: '',
  date: '',
  theme: 'sunset'
};

export function today(): string {
  try {
    return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

export function esc(v: unknown): string {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function jsonLit(v: unknown): string {
  return JSON.stringify(v == null ? '' : v).replace(/</g, '\\u003c');
}

export function slug(v: string): string {
  return String(v || 'someone').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'someone';
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
