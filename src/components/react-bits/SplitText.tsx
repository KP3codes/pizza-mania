'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { cn } from '@/lib/cn'

type SplitTextProps = {
  text: string
  className?: string
  delay?: number
  duration?: number
  splitType?: 'chars' | 'words'
  distressed?: boolean
}

export function SplitText({
  text,
  className,
  delay = 42,
  duration = 0.8,
  splitType = 'chars',
  distressed = false,
}: SplitTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const targets = root.querySelectorAll<HTMLElement>('[data-split]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(targets, { clearProps: 'transform,opacity' })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration,
          ease: 'power3.out',
          stagger: delay / 1000,
          force3D: true,
          scrollTrigger: {
            trigger: root,
            start: 'top 90%',
            once: true,
          },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [delay, duration, text])

  const parts = splitType === 'words' ? text.split(' ') : Array.from(text)

  return (
    <span ref={rootRef} className={className} aria-hidden>
      {parts.map((part, index) => {
        const glyph = part === ' ' ? '\u00A0' : part
        const trail = splitType === 'words' && index < parts.length - 1
        return (
          <span key={`${glyph}-${index}`} className="inline-block">
            <span
              data-split
              data-char={part === ' ' ? '' : part}
              className={cn(
                'inline-block will-change-transform',
                distressed && part !== ' ' && 'glyph-distress',
              )}
            >
              {glyph}
              {trail ? '\u00A0' : null}
            </span>
          </span>
        )
      })}
    </span>
  )
}
