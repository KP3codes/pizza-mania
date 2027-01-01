type SmoothScroller = {
  scrollTo: (
    target: number | string | HTMLElement,
    options?: { offset?: number; duration?: number; immediate?: boolean; force?: boolean },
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
  const resolved = selector === '#hero' || selector === '#top' ? 0 : offset || -72
  if (current) current.scrollTo(target, { offset: resolved, duration: 1.05 })
  else {
    const top = target.getBoundingClientRect().top + window.scrollY + resolved
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

export function scrollToY(top: number, immediate = false) {
  if (current) current.scrollTo(top, { duration: immediate ? 0 : 1.05, immediate, force: true })
  else window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
}
