import type { Pizza } from '@/lib/menu'

export type PizzaTheme = {
  bg: string
  bgLight: string
  bgDeep: string
  ink: string
  muted: string
  word: string
  accent: string
  onAccent: string
  scheme: 'light' | 'dark'
}

export const pizzaThemes: Record<string, PizzaTheme> = {
  margherita: {
    bg: '#E7B4AD',
    bgLight: '#F2C6BE',
    bgDeep: '#D94B43',
    ink: '#3A1614',
    muted: '#7A3A34',
    word: '#8A2420',
    accent: '#D94B43',
    onAccent: '#FFF6F2',
    scheme: 'light',
  },
  'four-cheese': {
    bg: '#F6E3B4',
    bgLight: '#FBF3DC',
    bgDeep: '#E8C98A',
    ink: '#4E3410',
    muted: '#7A5A28',
    word: '#C4922A',
    accent: '#B8862A',
    onAccent: '#FFF8EA',
    scheme: 'light',
  },
  garden: {
    bg: '#D7DBC8',
    bgLight: '#E8EBDA',
    bgDeep: '#C5C9B4',
    ink: '#1C3B28',
    muted: '#3E5A45',
    word: '#2E5A36',
    accent: '#2E5A36',
    onAccent: '#E7F0D4',
    scheme: 'light',
  },
  inferno: {
    bg: '#4A171A',
    bgLight: '#5C2226',
    bgDeep: '#2A0E10',
    ink: '#F7F1E6',
    muted: '#E4C8BE',
    word: '#F3D2C8',
    accent: '#E23B2F',
    onAccent: '#FFF4EE',
    scheme: 'dark',
  },
  smoky: {
    bg: '#2A1814',
    bgLight: '#3A241E',
    bgDeep: '#140C0A',
    ink: '#F5F0E8',
    muted: '#D8CBBE',
    word: '#E8D3C0',
    accent: '#C4784A',
    onAccent: '#1A100E',
    scheme: 'dark',
  },
  luxurious: {
    bg: '#EFE3D2',
    bgLight: '#F8F2E8',
    bgDeep: '#DCCAB4',
    ink: '#3A2A20',
    muted: '#6B5346',
    word: '#8A6A4A',
    accent: '#6B4A32',
    onAccent: '#F8F2E8',
    scheme: 'light',
  },
}

export type HeroPalette = {
  bg: string
  bgDeep: string
  ink: string
  muted: string
  word: string
  arc: string
  scheme: 'light' | 'dark'
  wash?: string
}

export const heroPalettes: Record<string, HeroPalette> = {
  margherita: {
    bg: '#D7192A',
    bgDeep: '#A80E20',
    ink: '#FFFFFF',
    muted: 'rgba(255,255,255,0.78)',
    word: '#FFFFFF',
    arc: 'rgba(255,255,255,0.82)',
    scheme: 'dark',
  },
  inferno: {
    bg: '#9B3414',
    bgDeep: '#2A110E',
    ink: '#F6E2C4',
    muted: 'rgba(246,226,196,0.78)',
    word: '#E8C48A',
    arc: 'rgba(255,214,160,0.92)',
    scheme: 'dark',
    wash: 'radial-gradient(78% 68% at 50% 78%, #9B3414 0%, #6A2414 34%, #2A110E 100%)',
  },
  'four-cheese': {
    bg: '#E9D18A',
    bgDeep: '#C9A44C',
    ink: '#3A2414',
    muted: 'rgba(58,36,20,0.72)',
    word: '#B8893A',
    arc: 'rgba(90,58,24,0.55)',
    scheme: 'light',
  },
  garden: {
    bg: '#1C5E3E',
    bgDeep: '#0F3A26',
    ink: '#F4F0E4',
    muted: 'rgba(244,240,228,0.78)',
    word: '#F4F0E4',
    arc: 'rgba(244,240,228,0.82)',
    scheme: 'dark',
  },
  smoky: {
    bg: '#2C1418',
    bgDeep: '#14090B',
    ink: '#F3E6C8',
    muted: 'rgba(243,230,200,0.76)',
    word: '#E8D3A0',
    arc: 'rgba(232,211,160,0.8)',
    scheme: 'dark',
  },
  luxurious: {
    bg: '#241914',
    bgDeep: '#120C09',
    ink: '#F3E6D0',
    muted: 'rgba(243,230,208,0.76)',
    word: '#F0E2C4',
    arc: 'rgba(240,226,196,0.8)',
    scheme: 'dark',
  },
}

export function themeFor(pizza: Pizza): PizzaTheme {
  return pizzaThemes[pizza.id] ?? pizzaThemes.margherita
}

export function heroPaletteFor(pizza: Pizza): HeroPalette {
  return heroPalettes[pizza.id] ?? heroPalettes.margherita
}

export function heroWash(theme: PizzaTheme) {
  return `radial-gradient(120% 90% at 50% 42%, ${theme.bgLight} 0%, ${theme.bg} 48%, ${theme.bgDeep} 100%)`
}

export function reelWash(palette: HeroPalette) {
  return palette.wash ?? `radial-gradient(96% 82% at 50% 62%, ${palette.bg} 0%, ${palette.bg} 28%, ${palette.bgDeep} 100%)`
}

export function applyTheme(theme: PizzaTheme, pizzaId: string) {
  const root = document.documentElement
  const vars: Record<string, string> = {
    '--bg': theme.bg,
    '--bg-light': theme.bgLight,
    '--bg-deep': theme.bgDeep,
    '--ink': theme.ink,
    '--muted': theme.muted,
    '--word': theme.word,
    '--accent': theme.accent,
    '--on-accent': theme.onAccent,
  }
  for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value)
  root.dataset.scheme = theme.scheme
  root.dataset.pizza = pizzaId
  root.style.colorScheme = theme.scheme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg)
}
