'use client'

import { useEffect } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { registerLenis } from '@/lib/scroll'
import 'lenis/dist/lenis.css'

function bindScrollPause() {
  let scrolling = false
  let timer = 0
  const onScroll = () => {
    if (!scrolling) {
      scrolling = true
      document.documentElement.classList.add('is-scrolling')
    }
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      scrolling = false
      document.documentElement.classList.remove('is-scrolling')
    }, 140)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
    document.documentElement.classList.remove('is-scrolling')
  }
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const unpause = bindScrollPause()
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const narrow = window.matchMedia('(max-width: 1023px)').matches
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || coarse || narrow) {
      registerLenis(null)
      return () => unpause()
    }

    let destroyed = false
    let unsubscribe: (() => void) | null = null
    let lenis: {
      raf: (time: number) => void
      destroy: () => void
      on: (event: 'scroll', callback: () => void) => () => void
      scrollTo: (
        target: number | string | HTMLElement,
        options?: { offset?: number; duration?: number; immediate?: boolean; force?: boolean },
      ) => void
      stop: () => void
      start: () => void
    } | null = null

    const tick = (time: number) => {
      lenis?.raf(time * 1000)
    }

    const onLock = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      if (detail === 'stop') lenis?.stop()
      else lenis?.start()
    }

    const boot = async () => {
      const { default: Lenis } = await import('lenis')
      if (destroyed) return

      const instance = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false,
      })
      lenis = instance
      registerLenis(instance)
      unsubscribe = instance.on('scroll', () => {
        ScrollTrigger.update()
      })
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      window.addEventListener('pm-lenis', onLock)
      if (document.body.dataset.intro === 'on') instance.stop()
      requestAnimationFrame(() => {
        if (!destroyed) ScrollTrigger.refresh()
      })
      document.fonts?.ready
        .then(() => {
          if (!destroyed) ScrollTrigger.refresh()
        })
        .catch(() => undefined)
    }

    void boot()

    return () => {
      destroyed = true
      unpause()
      window.removeEventListener('pm-lenis', onLock)
      gsap.ticker.remove(tick)
      unsubscribe?.()
      lenis?.destroy()
      registerLenis(null)
    }
  }, [])

  return <>{children}</>
}
