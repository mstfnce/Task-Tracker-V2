import type { Category } from '../types/task';

export type Colors = {
  background: string;
  surface: string;
  panel: string;
  border: string;
  text: string;
  muted: string;
  track: string;
  segment: string;
  segmentSelected: string;
  chip: string;
  ring: string;
  progress: string;
  success: string;
  danger: string;
  accent: string; // dolu düğme, seçili çip, işaretli kutu
  onAccent: string;
};

export const lightColors: Colors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  panel: '#D9D9D9',
  border: '#D9D9D9',
  text: '#0B0B0B',
  muted: '#6B6B6B',
  track: '#D9D9D9',
  segment: '#D9D9D9',
  segmentSelected: '#FFFFFF',
  chip: '#D9D9D9',
  ring: '#0B0B0B',
  progress: '#0B0B0B',
  success: '#237A27',
  danger: '#C02626',
  accent: '#0B0B0B',
  onAccent: '#FFFFFF',
};

export const darkColors: Colors = {
  background: '#0B0B0B',
  surface: '#1A1A1A',
  panel: '#0B0B0B',
  border: '#333333',
  text: '#FFFFFF',
  muted: '#A6A6A6',
  track: '#333333',
  segment: '#1A1A1A',
  segmentSelected: '#333333',
  chip: '#333333',
  ring: '#FFFFFF',
  progress: '#FFFFFF',
  success: '#81C784',
  danger: '#FF8A80',
  accent: '#FFFFFF',
  onAccent: '#0B0B0B',
};

// Üzerlerindeki yazı beyazdır, iki temada da aynı kalırlar.
export const categoryColors: Record<Category, string> = {
  Personal: '#7763B8',
  Work: '#2F6FB5',
  Health: '#1F7A6C',
  Education: '#A85B1A',
};
export const doneFill = '#237A27';
export const onColor = '#FFFFFF';
