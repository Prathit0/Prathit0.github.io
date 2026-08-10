import { ThemeName } from './types';

export const THEMES: ThemeName[] = ['minimal', 'romantic', 'midnight', 'polaroid'];

export function isTheme(value: unknown): value is ThemeName {
  return typeof value === 'string' && (THEMES as string[]).indexOf(value) !== -1;
}

export function resolveTheme(value: unknown, fallback: ThemeName): ThemeName {
  return isTheme(value) ? value : fallback;
}
