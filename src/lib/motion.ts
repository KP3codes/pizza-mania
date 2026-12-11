export const EASE = [0.22, 1, 0.36, 1] as const

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function cappedDpr() {
  return Math.min(window.devicePixelRatio || 1, 1.5)
}
