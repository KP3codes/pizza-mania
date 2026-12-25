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
    bg: '#241914',
    bgLight: '#3A2A22',
    bgDeep: '#120C09',
    ink: '#F3E6D0',
    muted: '#D8CBBE',
    word: '#E8D3B0',
    accent: '#C4A574',
    onAccent: '#1A120E',
    scheme: 'dark',
  },
}

export function mixHex(from: string, to: string, t: number) {
  const parse = (hex: string) => {
    const value = hex.replace('#', '')
    return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16))
  }
  const [fr, fg, fb] = parse(from)
  const [tr, tg, tb] = parse(to)
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t).toString(16).padStart(2, '0')
  return `#${mix(fr, tr)}${mix(fg, tg)}${mix(fb, tb)}`
}

export function themeFor(pizza: Pizza): PizzaTheme {
  return pizzaThemes[pizza.id] ?? pizzaThemes.margherita
}

export function heroWash(theme: PizzaTheme) {
  return `radial-gradient(120% 90% at 50% 42%, ${theme.bgLight} 0%, ${theme.bg} 48%, ${theme.bgDeep} 100%)`
}

export function heroWordSize(word: string) {
  const length = Math.max(word.length, 1)
  const short = length <= 6
  return {
    sm: short ? 'clamp(3.1rem, 17.5vw, 5.2rem)' : `clamp(2.7rem, ${Math.min(22, 210 / length)}vw, 5.6rem)`,
    lg: short ? 'clamp(7.4rem, 19.5vw, 18.5rem)' : `clamp(6.4rem, ${Math.min(16.4, 148 / length)}vw, 16.8rem)`,
    track: length >= 9 ? '0.01em' : length >= 7 ? '0.03em' : '0.06em',
  }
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
