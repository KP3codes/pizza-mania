'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
import { cn } from '@/lib/cn'

export const INTRO_KEY = 'pizza-mania-intro'

const DUST = [
  [8, 18, 2],
  [16, 42, 1.5],
  [22, 12, 2.5],
  [28, 68, 1.5],
  [34, 28, 2],
  [41, 8, 1.5],
  [47, 54, 2],
  [53, 22, 1.5],
  [58, 72, 2.5],
  [64, 16, 1.5],
  [71, 38, 2],
  [76, 62, 1.5],
  [82, 24, 2],
  [88, 48, 1.5],
  [93, 14, 2],
  [12, 78, 1.5],
  [38, 84, 2],
  [69, 80, 1.5],
  [86, 74, 2],
  [51, 36, 1.5],
] as const

const INTRO_FLOATS = [
  { src: '/assets/v2/ing-basil-1.webp', className: 'left-[6%] top-[28%] w-16 md:w-24', rot: -28 },
  { src: '/assets/v2/ing-basil-2.webp', className: 'left-[14%] top-[46%] w-12 md:w-16', rot: 18 },
  { src: '/assets/v2/ing-tomato.webp', className: 'left-[18%] top-[18%] w-10 md:w-14', rot: -12 },
  { src: '/assets/v2/ing-garlic.webp', className: 'right-[16%] top-[22%] w-12 md:w-16', rot: 16 },
  { src: '/assets/v2/ing-tomato-slice.webp', className: 'right-[8%] top-[38%] w-14 md:w-20', rot: 22 },
  { src: '/assets/v2/ing-chili.webp', className: 'right-[8%] top-[62%] w-12 md:right-[12%] md:top-[52%] md:w-16', rot: -18 },
  { src: '/assets/v2/ing-basil-1.webp', className: 'right-[22%] top-[16%] w-10 md:w-14', rot: 32 },
] as const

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
  const pizzaRef = useRef<HTMLDivElement>(null)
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
    doneTimer.current = window.setTimeout(() => onDoneRef.current(), 320)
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
    const pizza = pizzaRef.current
    if (!title || !pizza) {
      finish()
      return
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    const safety = window.setTimeout(finish, 5600)

    const tl = gsap.timeline({ onComplete: finish })
    tl.fromTo(title, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.08)
    tl.fromTo(pizza, { y: 160, opacity: 0.2 }, { y: 0, opacity: 1, duration: 1.05, ease: 'power3.out' }, 0.22)
    tl.to({}, { duration: 2.4 })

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
        background: 'radial-gradient(90% 80% at 50% 42%, #2A1610 0%, #0D0807 100%)',
        opacity: leaving ? 0 : 1,
        transition: leaving ? 'opacity 320ms linear' : undefined,
      }}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {DUST.map(([x, y, size], index) => (
          <span
            key={`${x}-${y}`}
            className="intro-dust absolute rounded-full bg-[#F3E2C4]"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              animationDelay: `${index * 0.18}s`,
            }}
          />
        ))}
      </div>

      {INTRO_FLOATS.map((item) => (
        <Image
          key={item.className}
          src={item.src}
          alt=""
          width={160}
          height={160}
          unoptimized
          className={cn('pointer-events-none absolute z-20 object-contain', item.className)}
          style={{ transform: `rotate(${item.rot}deg)` }}
        />
      ))}

      <p
        ref={titleRef}
        className="absolute left-1/2 top-[11.5%] z-10 w-[94vw] -translate-x-1/2 text-center font-display text-[clamp(4.8rem,16.4vw,12.2rem)] leading-[0.78] tracking-[0.05em] text-white"
      >
        PIZZA MANIA
      </p>

      <div
        ref={pizzaRef}
        className="absolute bottom-[-18%] left-1/2 z-30 w-[min(118vw,520px)] -translate-x-1/2 md:bottom-[-37%] md:w-[min(72vw,1040px)]"
      >
        <Image
          src="/assets/v2/hero-margherita.webp"
          alt=""
          width={1200}
          height={1200}
          unoptimized
          priority
          className="h-auto w-full drop-shadow-[0_30px_50px_rgba(0,0,0,0.45)]"
        />
      </div>

      <Image
        src="/assets/v2/ing-basil-1.webp"
        alt=""
        width={280}
        height={280}
        unoptimized
        className="pointer-events-none absolute -bottom-8 -left-10 z-40 w-36 blur-[3px] md:w-52"
        style={{ transform: 'rotate(-24deg)' }}
      />

      <button
        type="button"
        onClick={finish}
        className="absolute bottom-[46%] right-[max(1.25rem,env(safe-area-inset-right))] z-50 min-h-11 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm md:bottom-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        Skip intro
      </button>
    </div>
  )
}
