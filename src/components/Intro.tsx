'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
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
  const subRef = useRef<HTMLParagraphElement>(null)
  const pizzaRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLParagraphElement>(null)
  onDoneRef.current = onDone

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* private mode */
    }
    setLeaving(true)
    doneTimer.current = window.setTimeout(() => onDoneRef.current(), 280)
  }, [])

  useEffect(() => {
    return () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }

    const title = titleRef.current
    const sub = subRef.current
    const pizza = pizzaRef.current
    const word = wordRef.current
    if (!title || !sub || !pizza || !word) {
      finish()
      return
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    const safety = window.setTimeout(finish, 5200)

    const tl = gsap.timeline({ onComplete: finish })
    tl.fromTo(title, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.1)
    tl.fromTo(sub, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.28)
    tl.fromTo(pizza, { y: 80, scale: 0.86, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.42)
    tl.fromTo(word, { opacity: 0 }, { opacity: 0.2, duration: 0.6, ease: 'power2.out' }, 0.7)
    tl.to({}, { duration: 1.15 })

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
        background: 'radial-gradient(120% 90% at 50% 42%, #F2C6BE 0%, #E7B4AD 48%, #D94B43 100%)',
        opacity: leaving ? 0 : 1,
        transition: leaving ? 'opacity 280ms linear' : undefined,
      }}
    >
      <p
        ref={wordRef}
        aria-hidden
        className="giant-word pointer-events-none absolute left-1/2 top-[46%] z-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[#C43D38] opacity-0"
        style={{ ['--word-lg' as string]: 'clamp(7.5rem, 16vw, 18rem)' }}
      >
        PIZZA MANIA
      </p>
      <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center text-[#3A1614]">
        <p
          ref={titleRef}
          className="font-display text-[clamp(3.4rem,12vw,8.5rem)] leading-[0.82] tracking-[0.02em]"
        >
          PIZZA MANIA
        </p>
        <p
          ref={subRef}
          className="mt-4 text-[12px] font-semibold uppercase tracking-[0.22em] text-[#3A1614]/75 sm:tracking-[0.28em]"
        >
          Different Slice, Different Mania
        </p>
        <div ref={pizzaRef} className="mt-8 w-[min(62vw,340px)]">
          <Image
            src="/assets/v2/hero-margherita.webp"
            alt=""
            width={1200}
            height={1200}
            unoptimized
            priority
            className="h-auto w-full"
          />
        </div>
      </div>
      {active ? (
        <button
          type="button"
          onClick={finish}
          className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 min-h-11 rounded-full border border-[#3A1614]/20 bg-[#F5F0E8]/95 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#3A1614]"
        >
          Skip intro
        </button>
      ) : null}
    </div>
  )
}
