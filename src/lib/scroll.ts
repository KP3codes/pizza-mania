type SmoothScroller = {
  scrollTo: (
    target: number | string | HTMLElement,
    options?: { offset?: number; duration?: number },
  ) => void
  stop: () => void
  start: () => void
  destroy: () => void
  on: (event: 'scroll', callback: () => void) => () => void
  raf: (time: number) => void
}

let current: SmoothScroller | null = null

export function registerLenis(instance: SmoothScroller | null) {
  current = instance
}

export function getLenis() {
  return current
}

export function scrollToSelector(selector: string, offset = 0) {
  const target = document.querySelector(selector)
  if (!(target instanceof HTMLElement)) return
  const narrow = window.matchMedia('(max-width: 1023px)').matches
  const resolved = selector === '#our-story' && narrow ? -80 : offset
  if (current) current.scrollTo(target, { offset: resolved, duration: 1.15 })
  else {
    const top = target.getBoundingClientRect().top + window.scrollY + resolved
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

export function scrollToY(top: number) {
  if (current) current.scrollTo(top, { duration: 1.05 })
  else window.scrollTo({ top, behavior: 'smooth' })
}
