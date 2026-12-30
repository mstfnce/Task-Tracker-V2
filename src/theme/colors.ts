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
  // Dairenin çevresindeki ilerleme halkası; beyaz olmaz.
  ring: string;
  dialTrack: string;
  // Üst kartın dışındaki vurgulu öğeler
  strong: string;
  onStrong: string;
  lane: string;
  lanePast: string;
  success: string;
  danger: string;
};

export const ACCENTS = ['yellow', 'olive', 'navy', 'chestnut', 'anthracite', 'black'] as const;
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
  olive: {
    light: ['#F8F9F4', '#1C2114', '#5C6350', '#EAEDE0', '#DFE3D2'],
    dark: ['#11130D', '#EDF0E4', '#A7AE97', '#1D2116', '#2D3323'],
    color: '#354024',
    onColor: WHITE,
    lightDial: [WHITE, '#354024'],
    darkAccent: ['#B5C98E', '#1B220E'],
  },
  navy: {
    light: ['#F5F8FB', '#0E1B2A', '#506176', '#E5EDF5', '#D9E3EE'],
    dark: ['#0B1119', '#E6EEF8', '#96A6BA', '#141D2A', '#222F41'],
    color: '#123458',
    onColor: WHITE,
    lightDial: [WHITE, '#123458'],
    darkAccent: ['#8FB8E8', '#081A2E'],
  },
  chestnut: {
    light: ['#FBF7F6', '#260F0F', '#705554', '#F2E6E4', '#EADBD8'],
    dark: ['#150E0E', '#F4E8E6', '#B9A09D', '#241817', '#362523'],
    color: '#4A1414',
    onColor: WHITE,
    lightDial: [WHITE, '#4A1414'],
    darkAccent: ['#F0A29C', '#2E0A0A'],
  },
  anthracite: {
    light: ['#F7F7F6', '#1A1B1D', '#5F6166', '#EBEBEA', '#E0E0DE'],
    dark: ['#0F1011', '#ECECED', '#A3A5AA', '#1C1D20', '#2C2E32'],
    color: '#2F3033',
    onColor: WHITE,
    lightDial: [WHITE, '#2F3033'],
    darkAccent: ['#C5C7CC', '#1B1C1F'],
  },
  black: {
    light: ['#FFFFFF', '#000000', '#5E5E63', '#EFEFF0', '#E2E2E4'],
    dark: ['#000000', '#F2F2F2', '#A1A1A6', '#121212', '#262626'],
    color: '#000000',
    onColor: WHITE,
    lightDial: [WHITE, '#000000'],
    // Siyahın yanındaki soluk buz mavisi; halka ve vurgular bunu kullanır.
    darkAccent: ['#9FB4C7', '#0D1620'],
  },
};

export const swatchColor = (accent: Accent) => PALETTES[accent].color;

export function getColors(accent: Accent, isDark: boolean): Colors {
  const palette = PALETTES[accent];
  const [background, text, muted, soft, border] = isDark ? palette.dark : palette.light;
  const [main, onMain] = isDark ? palette.darkAccent : [palette.color, palette.onColor];
  // Koyu temada daire beyaz; yazı temanın rengi (sarı beyazda okunmadığı için siyah).
  const [dial, onDial] = isDark ? [WHITE, accent === 'yellow' ? INK : palette.color] : palette.lightDial;
  // Açık sarı zeminde sarı okunmaz; orada koyu öğeler siyah kalır.
  const [strong, onStrong] = !isDark && accent === 'yellow' ? palette.lightDial : [main, onMain];
  // Siyah tema açıkken de tek renk kalmasın: seçili öğeler ve üst karttaki vurgu buz mavisi.
  const tint = accent === 'black' ? palette.darkAccent : null;
  const ring = !isDark && accent === 'yellow' ? INK : palette.darkAccent[0];
  const hero = isDark ? soft : palette.color;
  const heroText = isDark ? text : palette.onColor;

  return {
    background,
    text,
    muted,
    soft,
    border,
    surface: isDark ? soft : WHITE,
    accent: tint ? tint[0] : main,
    onAccent: tint ? tint[1] : onMain,
    hero,
    heroText,
    heroAccent: tint ? tint[0] : isDark ? main : heroText,
    dial,
    onDial,
    ring,
    dialTrack: `${ring}40`, // %25 saydam
    strong: tint ? tint[0] : strong,
    onStrong: tint ? tint[1] : onStrong,
    lane: border,
    lanePast: isDark ? '#45231F' : '#F8D6D2',
    success: isDark ? '#6FD3A0' : '#1F7A4D',
    danger: isDark ? '#FF8D82' : '#B8352A',
  };
}
