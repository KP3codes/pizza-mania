'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'

export function usePinnedIndex(count: number) {
  const rootRef = useRef<HTMLElement>(null)
  const indexRef = useRef(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const skip = window.matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)')
    if (skip.matches) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const next = Math.min(count - 1, Math.floor(self.progress * count * 0.999))
          if (next !== indexRef.current) {
            indexRef.current = next
            setActive(next)
          }
        },
      })
    }, root)

    return () => ctx.revert()
  }, [count])

  return { rootRef, active, setActive }
}
