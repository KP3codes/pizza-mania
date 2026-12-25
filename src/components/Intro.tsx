'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
import { pizzas, ingredientSrc } from '@/lib/menu'
import { heroWash, heroWordSize, themeFor } from '@/lib/theme'
import { cn } from '@/lib/cn'

export const INTRO_KEY = 'pizza-mania-intro'

type Props = {
  active: boolean
  onDone: () => void
}

export function Intro({ active, onDone }: Props) {
  const [leaving, setLeaving] = useState(false)
  const finished = useRef(false)
  const doneTimer = useRef<number | null>(null)
  const onDoneRef = useRef(onDone)
  const titleRef = useRef<HTMLParagraphElement>(null)
  const wordRef = useRef<HTMLParagraphElement>(null)
  const pizzaRef = useRef<HTMLDivElement>(null)
  const lockupRef = useRef<HTMLDivElement>(null)
  onDoneRef.current = onDone

  const classic = pizzas[0]
  const theme = themeFor(classic)
  const wordSize = heroWordSize(classic.giant)

  const finish = useCallback((matched = false) => {
    if (finished.current) return
    finished.current = true
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* private mode */
    }
    setLeaving(true)
    doneTimer.current = window.setTimeout(() => onDoneRef.current(), matched ? 220 : 300)
  }, [])

  useEffect(() => {
    return () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish(true)
      return
    }

    const title = titleRef.current
    const word = wordRef.current
    const pizza = pizzaRef.current
    const lockup = lockupRef.current
    if (!title || !word || !pizza || !lockup) {
      finish(true)
      return
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(false)
    }
    window.addEventListener('keydown', onKey)
    const safety = window.setTimeout(() => finish(false), 6400)

    const floats = Array.from(document.querySelectorAll<HTMLElement>('[data-intro-float]'))
    const tl = gsap.timeline({ onComplete: () => finish(true) })
    gsap.set(word, { opacity: 0 })
    gsap.set(title, { opacity: 0, y: 18 })
    gsap.set(pizza, { opacity: 1, rotate: -22 })
    tl.to(pizza, { rotate: 0, duration: 1.15, ease: 'power3.out' }, 0.05)
    tl.to(title, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.18)
    floats.forEach((el, index) => {
      const rot = Number(el.dataset.rot) || 0
      tl.fromTo(
        el,
        { opacity: 0, y: 16, rotation: rot + 12 },
        { opacity: 1, y: 0, rotation: rot, duration: 0.7, ease: 'power3.out' },
        0.35 + index * 0.04,
      )
    })
    tl.to(lockup, { y: -28, opacity: 0, duration: 0.42, ease: 'power3.in' }, 2.15)
    tl.to(word, { opacity: 0.92, duration: 0.5, ease: 'power2.out' }, 2.35)
    tl.to({}, { duration: 0.7 }, 2.9)

    return () => {
      tl.kill()
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(safety)
    }
  }, [active, finish])

  return (
    <div
      role="region"
      aria-label="Opening sequence"
      className={cn('fixed inset-0 z-[60] flex flex-col overflow-hidden', leaving && 'pointer-events-none')}
      style={{
        background: heroWash(theme),
        color: theme.ink,
        opacity: leaving ? 0 : 1,
        transition: leaving ? 'opacity 220ms linear' : undefined,
      }}
    >
      {classic.floats.map((spec, index) => {
        const y = Number.parseFloat(spec.y)
        return (
          <div
            key={`${spec.key}-${index}`}
            className={cn('pointer-events-none absolute', (spec.hideOnMobile || y > 26) && 'hidden lg:block')}
            style={{ left: spec.x, top: spec.y, width: spec.size, height: spec.size }}
          >
            <div data-intro-float data-rot={spec.rot} className="h-full w-full opacity-0" style={{ transform: `rotate(${spec.rot}deg)` }}>
              <Image src={ingredientSrc[spec.key]} alt="" width={spec.size} height={spec.size} unoptimized className="h-full w-full object-contain" />
            </div>
          </div>
        )
      })}

      <div
        aria-hidden
        className="hero-word pointer-events-none select-none"
        style={{
          color: theme.word,
          ['--word-size' as string]: wordSize.sm,
          ['--word-lg' as string]: wordSize.lg,
        }}
      >
        <p
          ref={wordRef}
          className="giant-word whitespace-nowrap leading-[0.78]"
          style={{ letterSpacing: wordSize.track, opacity: 0 }}
        >
          MARGHERITA
        </p>
      </div>
      <div className="hero-stage">
        <div ref={pizzaRef} className="hero-spin relative z-10 h-full w-full">
          <Image
            src={classic.image}
            alt=""
            width={1200}
            height={1200}
            unoptimized
            priority
            className="h-full w-full object-contain drop-shadow-[0_28px_40px_rgba(20,12,10,0.28)]"
          />
        </div>
      </div>

      <div ref={lockupRef} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4">
        <p
          ref={titleRef}
          className="font-display text-[clamp(3.4rem,14vw,9.5rem)] leading-[0.82] tracking-[0.04em]"
          style={{ color: theme.ink, opacity: 0 }}
        >
          PIZZA MANIA
        </p>
      </div>

      <button
        type="button"
        onClick={() => finish(false)}
        className="absolute bottom-[min(54vw,15.5rem)] right-[max(1.25rem,env(safe-area-inset-right))] z-40 min-h-11 rounded-full border border-current/20 bg-white/80 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        Skip intro
      </button>
    </div>
  )
}
