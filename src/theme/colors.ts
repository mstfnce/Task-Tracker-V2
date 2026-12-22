export type Colors = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  soft: string;
  accent: string;
  onAccent: string;
  hero: string;
  heroText: string;
  heroAccent: string;
  dial: string;
  onDial: string;
  dialTrack: string;
  lane: string;
  lanePast: string;
  success: string;
  danger: string;
};

export const lightColors: Colors = {
  background: '#FFFDF5',
  surface: '#FFFFFF',
  border: '#EEE6CC',
  text: '#1C1A12',
  muted: '#6D6750',
  soft: '#F7F1DA',
  accent: '#FFD43B',
  onAccent: '#1C1A12',
  hero: '#FFD43B',
  heroText: '#1C1A12',
  heroAccent: '#1C1A12',
  dial: '#1C1A12',
  onDial: '#FFD43B',
  dialTrack: 'rgba(28,26,18,0.16)',
  lane: '#F1E8C6',
  lanePast: '#F8D6D2',
  success: '#1F7A4D',
  danger: '#B8352A',
};

export const darkColors: Colors = {
  background: '#16140E',
  surface: '#242014',
  border: '#322D1D',
  text: '#F4EFDC',
  muted: '#B3AB8D',
  soft: '#242014',
  accent: '#FFD43B',
  onAccent: '#1C1A12',
  hero: '#242014',
  heroText: '#F4EFDC',
  heroAccent: '#FFD43B',
  dial: '#FFD43B',
  onDial: '#1C1A12',
  dialTrack: 'rgba(255,212,59,0.18)',
  lane: '#383220',
  lanePast: '#45231F',
  success: '#6FD3A0',
  danger: '#FF8D82',
};
