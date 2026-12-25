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
    gsap.set(pizza, { opacity: 1, scale: 1 })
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
      className={cn('fixed inset-0 z-[60] overflow-hidden', leaving && 'pointer-events-none')}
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

      <div className="relative flex min-h-[100svh] flex-col px-5 pt-[4.75rem] lg:block lg:h-full lg:px-0 lg:pt-0">
        <div className="hero-stage relative z-20 mx-auto mt-1 lg:absolute lg:left-1/2 lg:top-[46%] lg:mx-0 lg:mt-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
          <p
            ref={wordRef}
            aria-hidden
            className="giant-word pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap leading-[0.78]"
            style={{
              color: theme.word,
              letterSpacing: wordSize.track,
              opacity: 0,
              ['--word-size' as string]: wordSize.sm,
              ['--word-lg' as string]: wordSize.lg,
            }}
          >
            MARGHERITA
          </p>
          <div ref={pizzaRef} className="relative z-10 h-full w-full">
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
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 min-h-11 rounded-full border border-current/20 bg-white/80 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em]"
      >
        Skip intro
      </button>
    </div>
  )
}
