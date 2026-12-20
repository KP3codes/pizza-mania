'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FloatingIngredients, usePauseOffscreen, type FloatItem } from '@/components/FloatingBits'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, ingredientSrc, pizzas } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

const FLOAT_LAYOUT: Array<Omit<FloatItem, 'src' | 'alt'> & { key: string }> = [
  { key: 'a', className: 'left-[4%] top-[16%] w-12 md:w-20', depth: 18, size: 120, duration: 6.5, rot: -28 },
  { key: 'b', className: 'left-[16%] top-[32%] w-10 md:w-16', depth: 32, size: 90, duration: 7.5, rot: 18, delay: 80 },
  { key: 'c', className: 'right-[8%] top-[14%] w-12 md:w-[4.5rem]', depth: 16, size: 110, duration: 7.1, rot: 22, delay: 120 },
  { key: 'd', className: 'right-[14%] top-[42%] w-10 md:w-14', depth: 26, size: 90, duration: 6.8, rot: -12, delay: 160 },
  { key: 'e', className: 'left-[8%] bottom-[22%] hidden w-14 lg:block', depth: 14, size: 100, duration: 7.4, rot: 10, delay: 200, hideOnMobile: true },
  { key: 'f', className: 'right-[6%] bottom-[18%] hidden w-16 lg:block', depth: 20, size: 110, duration: 6.6, rot: -16, delay: 240, hideOnMobile: true },
]

export function Hero() {
  const ref = usePauseOffscreen<HTMLElement>()
  const { index, pizza, wash, setIndex, theme } = useTheme()
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const drag = useRef<{ x: number; active: boolean }>({ x: 0, active: false })
  const idleTimer = useRef<number | null>(null)

  const floats = useMemo<FloatItem[]>(() => {
    return FLOAT_LAYOUT.map((slot, slotIndex) => {
      const key = pizza.floats[slotIndex % pizza.floats.length]
      return {
        ...slot,
        src: ingredientSrc[key],
        alt: '',
      }
    })
  }, [pizza])

  const step = useCallback(
    (dir: number) => {
      setIndex(index + dir)
    },
    [index, setIndex],
  )

  const bumpIdle = useCallback(() => {
    setPaused(true)
    if (idleTimer.current) window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setPaused(false), 4200)
  }, [])

  useEffect(() => {
    if (reduce || paused) return
    const timer = window.setInterval(() => {
      if (ref.current?.classList.contains('is-paused')) return
      setIndex(index + 1)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [index, paused, reduce, ref, setIndex])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement) {
        if (event.target.isContentEditable || event.target.closest('input, textarea, select')) return
      }
      const hero = document.getElementById('hero')
      if (!hero) return
      const rect = hero.getBoundingClientRect()
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        bumpIdle()
        step(1)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        bumpIdle()
        step(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bumpIdle, step])

  useEffect(() => {
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current)
    }
  }, [])

  return (
    <section
      ref={ref}
      id="hero"
      data-tone={theme.scheme}
      aria-roledescription="carousel"
      aria-label="The six pizzas"
      className="relative min-h-[100svh] touch-pan-y overflow-x-clip lg:h-[100svh]"
      style={{ background: wash, color: 'var(--ink)' }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('[data-float], button, a')) return
        drag.current = { x: event.clientX, active: true }
        bumpIdle()
      }}
      onPointerUp={(event) => {
        if (!drag.current.active) return
        const delta = event.clientX - drag.current.x
        drag.current.active = false
        if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1)
      }}
      onPointerCancel={() => {
        drag.current.active = false
      }}
    >
      <span id="top" className="absolute left-0 top-0" />
      <FloatingIngredients items={floats} />

      <p
        aria-hidden
        className="giant-word pointer-events-none absolute left-1/2 top-[44%] z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap opacity-80"
        style={{
          color: 'var(--word)',
          ['--word-lg' as string]: 'clamp(6.5rem, 16vw, 18rem)',
          ['--word-size' as string]: 'clamp(3.2rem, 18vw, 6.4rem)',
        }}
      >
        {pizza.giant}
      </p>

      <div className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col justify-end px-5 pb-8 pt-16 lg:block lg:h-full lg:px-0 lg:pb-0 lg:pt-0">
        <div className="pointer-events-none relative z-20 mx-auto w-[min(72vw,380px)] lg:absolute lg:left-1/2 lg:top-[11%] lg:w-[min(38vw,500px)] lg:-translate-x-1/2">
          <div className="relative aspect-square w-full">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={pizza.id}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, rotate: -18, scale: 0.94 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, rotate: 16, scale: 0.96 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <Image
                  src={pizza.image}
                  alt={pizza.alt}
                  width={1200}
                  height={1200}
                  unoptimized
                  priority={index === 0}
                  className="h-full w-full object-contain drop-shadow-[0_28px_40px_rgba(20,12,10,0.22)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="relative z-40 mt-4 flex flex-col gap-5 lg:contents">
          <div className="relative z-40 w-full max-w-md lg:absolute lg:bottom-[6vh] lg:left-[4.5vw] lg:w-[min(330px,30vw)] xl:left-[6vw]">
            <p className="text-[13px] font-medium opacity-70">{pizza.kicker}</p>
            <h1 className="headline mt-1.5 text-[clamp(2.4rem,6vw,3.85rem)] lg:mt-2">{pizza.name}</h1>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] lg:mt-4">{pizza.tagline}</p>
            <p className="mt-2 max-w-[36ch] text-[13.5px] leading-[1.5] lg:mt-3" style={{ color: 'var(--muted)' }}>
              {pizza.description}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2 lg:mt-4">
              {pizza.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-current/15 px-3 py-1 text-[11px] tracking-wide">
                  {tag}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3 lg:mt-6">
              <button
                type="button"
                onClick={() => scrollToSelector('#menu')}
                className="btn-accent inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium"
              >
                Explore Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToSelector('#cravings')}
                className="inline-flex min-h-11 items-center rounded-full border border-current/20 px-5 py-2.5 text-[13px] font-medium"
              >
                Order
              </button>
            </div>
          </div>

          <div className="relative z-40 flex w-full max-w-md flex-col items-center gap-3 lg:absolute lg:right-[max(1.25rem,3vw)] lg:top-1/2 lg:w-[min(220px,20vw)] lg:-translate-y-1/2 lg:gap-4">
            <p className="font-sans text-[1.65rem] font-semibold leading-none tracking-tight tabular-nums" aria-hidden>
              {pizza.index}
              <span className="text-[13px] font-medium opacity-50"> / 06</span>
            </p>
            <div className="h-[2px] w-36 overflow-hidden rounded-full bg-current/15 sm:w-44 lg:w-full" aria-hidden>
              <div
                className="h-full bg-current transition-[width] duration-500"
                style={{ width: `${((index + 1) / pizzas.length) * 100}%` }}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous pizza"
                onClick={() => {
                  bumpIdle()
                  step(-1)
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/20 bg-[color:var(--bg-light)]/70"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next pizza"
                onClick={() => {
                  bumpIdle()
                  step(1)
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/20 bg-[color:var(--bg-light)]/70"
              >
                →
              </button>
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-current/20 px-4 py-2.5 text-center text-[12.5px] font-medium tracking-wide"
              style={{ background: 'color-mix(in srgb, var(--bg-light) 55%, transparent)' }}
              aria-label="Show the next pizza"
              onClick={() => {
                bumpIdle()
                step(1)
              }}
            >
              <span className="swipe-cue" aria-hidden>
                →
              </span>
              Swipe to explore pizzas
              <span aria-hidden>→</span>
            </button>
            <div className="hidden items-center gap-2 lg:flex">
              {pizzas.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  onClick={() => {
                    bumpIdle()
                    setIndex(itemIndex)
                  }}
                  className={cn(
                    'h-10 w-10 overflow-hidden rounded-full ring-2 transition-[box-shadow] duration-300',
                    itemIndex === index ? 'ring-[color:var(--accent)]' : 'ring-current/20',
                  )}
                >
                  <Image src={item.image} alt="" width={80} height={80} unoptimized className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {pizza.name}, pizza {index + 1} of 6, {formatPrice(pizza.price)}
      </p>
    </section>
  )
}
