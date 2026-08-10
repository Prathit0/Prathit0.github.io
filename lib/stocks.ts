export type VibeName = 'sunset' | 'mint' | 'grape' | 'bluerazz';

export type Vibe = {
  bg: string; surface: string; tint: string; ink: string; soft: string;
  accent: string; accent2: string; onAccent: string;
  b1: string; b2: string; b3: string;
  env: string; envFlap: string; envFront: string;
  shade: string; scratch1: string; scratch2: string;
  name: string;
};

export const VIBES: Record<VibeName, Vibe> = {
  sunset: {
    name: 'Sunset', bg: '#FFF3EA', surface: '#FFFFFF', tint: '#FFE4D3', ink: '#2E1A16', soft: '#8A6A5C',
    accent: '#FF4D6D', accent2: '#FF9F1C', onAccent: '#FFFFFF',
    b1: '#FF7A8A', b2: '#FFC24B', b3: '#FF5CA8',
    env: '#FFD9C2', envFlap: '#FFC7A8', envFront: '#FFE2CE',
    shade: 'rgba(120,60,40,.32)', scratch1: '#FF4D6D', scratch2: '#FF9F1C'
  },
  mint: {
    name: 'Mint', bg: '#E9FBF2', surface: '#FFFFFF', tint: '#CFF3E2', ink: '#0E2C22', soft: '#5C8878',
    accent: '#00B87C', accent2: '#28B4E8', onAccent: '#FFFFFF',
    b1: '#4BE0A8', b2: '#39C9F0', b3: '#B7F06A',
    env: '#C6EFDD', envFlap: '#B2E8CE', envFront: '#D3F3E5',
    shade: 'rgba(10,80,60,.30)', scratch1: '#00B87C', scratch2: '#28B4E8'
  },
  grape: {
    name: 'Grape', bg: '#18102E', surface: '#2B1D52', tint: '#3B2A68', ink: '#F6EFFF', soft: '#B3A0DC',
    accent: '#C9A7FF', accent2: '#FF7AC4', onAccent: '#1B0F33',
    b1: '#7C3AED', b2: '#EC4899', b3: '#3B82F6',
    env: '#3A2870', envFlap: '#472F86', envFront: '#33245F',
    shade: 'rgba(0,0,0,.6)', scratch1: '#7C3AED', scratch2: '#EC4899'
  },
  bluerazz: {
    name: 'Blue Razz', bg: '#EAF2FF', surface: '#FFFFFF', tint: '#D3E4FF', ink: '#131C3A', soft: '#5F6E9E',
    accent: '#3D5AFE', accent2: '#00C2FF', onAccent: '#FFFFFF',
    b1: '#5B8CFF', b2: '#00D4E8', b3: '#A78BFA',
    env: '#CFE0FF', envFlap: '#BCD3FF', envFront: '#DCE9FF',
    shade: 'rgba(30,50,120,.30)', scratch1: '#3D5AFE', scratch2: '#00C2FF'
  }
};

export const VIBE_ORDER: VibeName[] = ['sunset', 'mint', 'grape', 'bluerazz'];

export function isVibe(v: unknown): v is VibeName {
  return typeof v === 'string' && (VIBE_ORDER as string[]).indexOf(v) !== -1;
}
