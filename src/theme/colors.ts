export type Colors = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  soft: string;
  accent: string;
  onAccent: string;
  // Üst kart ve içindeki daire
  hero: string;
  heroText: string;
  heroAccent: string;
  dial: string;
  onDial: string;
  dialTrack: string;
  // Üst kartın dışındaki vurgulu öğeler
  strong: string;
  onStrong: string;
  lane: string;
  lanePast: string;
  success: string;
  danger: string;
};

export const ACCENTS = ['yellow', 'blue', 'green', 'coral', 'teal', 'burgundy'] as const;
export type Accent = (typeof ACCENTS)[number];

const INK = '#1C1A12';
const WHITE = '#FFFFFF';

type Palette = {
  // zemin, yazı, soluk yazı, yumuşak, çizgi
  light: [string, string, string, string, string];
  dark: [string, string, string, string, string];
  color: string; // seçim düğmesi, açık temada üst kart ve vurgu
  onColor: string;
  lightDial: [string, string];
  darkAccent: [string, string];
};

const PALETTES: Record<Accent, Palette> = {
  yellow: {
    light: ['#FFFDF5', INK, '#6D6750', '#F7F1DA', '#EEE6CC'],
    dark: ['#16140E', '#F4EFDC', '#B3AB8D', '#242014', '#322D1D'],
    color: '#FFD43B',
    onColor: INK,
    lightDial: [INK, '#FFD43B'],
    darkAccent: ['#FFD43B', INK],
  },
  blue: {
    light: ['#F6F8FD', '#131A2B', '#56617A', '#E8EDF9', '#DDE4F3'],
    dark: ['#0F131D', '#E9EEFB', '#9CA8C2', '#1A2233', '#28324A'],
    color: '#2357E0',
    onColor: WHITE,
    lightDial: [WHITE, '#1B45B8'],
    darkAccent: ['#7EA2FF', '#0D1428'],
  },
  green: {
    light: ['#F6FAF7', '#12231B', '#53685D', '#E6F0EA', '#DAE8E0'],
    dark: ['#0E1612', '#E6F2EB', '#98B0A3', '#18241D', '#26372D'],
    color: '#1F6B4A',
    onColor: WHITE,
    lightDial: [WHITE, '#17543A'],
    darkAccent: ['#5FD39B', '#08231A'],
  },
  coral: {
    light: ['#FFF8F5', '#2A1610', '#7A5D54', '#FBE9E3', '#F4DDD5'],
    dark: ['#171110', '#F8E9E4', '#BDA29A', '#271B18', '#3A2824'],
    color: '#FF6B4A',
    onColor: '#2A1610',
    lightDial: ['#2A1610', '#FF8A6E'],
    darkAccent: ['#FF8266', '#2A1008'],
  },
  teal: {
    light: ['#F4FAFA', '#0F2426', '#4E6A6D', '#E2F0F1', '#D5E8EA'],
    dark: ['#0C1516', '#E2F4F5', '#93B2B5', '#162426', '#24383A'],
    color: '#0F7C86',
    onColor: WHITE,
    lightDial: [WHITE, '#0B626A'],
    darkAccent: ['#4FD1D9', '#052326'],
  },
  burgundy: {
    light: ['#FCF7F8', '#2A1119', '#745861', '#F4E6EA', '#EDDADE'],
    dark: ['#170F12', '#F6E6EA', '#BB9EA6', '#271A1F', '#3A272E'],
    color: '#8E2445',
    onColor: WHITE,
    lightDial: [WHITE, '#751C38'],
    darkAccent: ['#FF8FAB', '#2C0914'],
  },
};

export const swatchColor = (accent: Accent) => PALETTES[accent].color;

export function getColors(accent: Accent, isDark: boolean): Colors {
  const palette = PALETTES[accent];
  const [background, text, muted, soft, border] = isDark ? palette.dark : palette.light;
  const [main, onMain] = isDark ? palette.darkAccent : [palette.color, palette.onColor];
  const [dial, onDial] = isDark ? palette.darkAccent : palette.lightDial;
  // Açık sarı zeminde sarı okunmaz; orada koyu öğeler siyah kalır.
  const [strong, onStrong] = !isDark && accent === 'yellow' ? palette.lightDial : [main, onMain];
  const hero = isDark ? soft : palette.color;
  const heroText = isDark ? text : palette.onColor;

  return {
    background,
    text,
    muted,
    soft,
    border,
    surface: isDark ? soft : WHITE,
    accent: main,
    onAccent: onMain,
    hero,
    heroText,
    heroAccent: isDark ? main : heroText,
    dial,
    onDial,
    dialTrack: `${dial}2E`, // %18 saydam
    strong,
    onStrong,
    lane: border,
    lanePast: isDark ? '#45231F' : '#F8D6D2',
    success: isDark ? '#6FD3A0' : '#1F7A4D',
    danger: isDark ? '#FF8D82' : '#B8352A',
  };
}
