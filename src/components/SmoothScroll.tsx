'use client'

import { useEffect } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { registerLenis } from '@/lib/scroll'
import 'lenis/dist/lenis.css'

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      registerLenis(null)
      return
    }

    let destroyed = false
    let unsubscribe: (() => void) | null = null
    let lenis: {
      raf: (time: number) => void
      destroy: () => void
      on: (event: 'scroll', callback: () => void) => () => void
      scrollTo: (
        target: number | string | HTMLElement,
        options?: { offset?: number; duration?: number },
      ) => void
      stop: () => void
      start: () => void
    } | null = null

    const tick = (time: number) => {
      lenis?.raf(time * 1000)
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
      unsubscribe = instance.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      requestAnimationFrame(() => {
        if (!destroyed) ScrollTrigger.refresh()
      })
      document.fonts?.ready.then(() => {
        if (!destroyed) ScrollTrigger.refresh()
      }).catch(() => undefined)
    }

    void boot()

    return () => {
      destroyed = true
      gsap.ticker.remove(tick)
      unsubscribe?.()
      lenis?.destroy()
      registerLenis(null)
    }
  }, [])

  return <>{children}</>
}
