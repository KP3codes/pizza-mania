'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HeroFloats, usePauseOffscreen } from '@/components/FloatingBits'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, pizzas } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { heroPaletteFor, reelWash } from '@/lib/theme'
import { cn } from '@/lib/cn'

export function Hero() {
  const ref = usePauseOffscreen<HTMLElement>()
  const { index, pizza, setIndex } = useTheme()
  const palette = heroPaletteFor(pizza)
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const drag = useRef<{ x: number; active: boolean }>({ x: 0, active: false })
  const idleTimer = useRef<number | null>(null)
  const wordSize =
    pizza.giant.length >= 9
      ? 'clamp(4.6rem, 16.8vw, 15.2rem)'
      : pizza.giant.length >= 7
        ? 'clamp(5.2rem, 19.4vw, 16.8rem)'
        : pizza.giant.length >= 6
          ? 'clamp(5.6rem, 21.5vw, 18rem)'
          : 'clamp(6rem, 23.5vw, 19rem)'
  const wordTrack = pizza.giant.length <= 5 ? '0.14em' : pizza.giant.length <= 6 ? '0.08em' : pizza.giant.length <= 7 ? '0.04em' : '0.01em'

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
      if (document.body.dataset.intro === 'on') return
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
      data-tone={palette.scheme}
      data-hero-palette={pizza.id}
      aria-roledescription="carousel"
      aria-label="The six pizzas"
      className="relative min-h-[100svh] touch-pan-y overflow-hidden"
      style={{ background: reelWash(palette), color: palette.ink, transition: 'background 0.6s ease, color 0.6s ease' }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('[data-float], [data-hero-controls], button, a')) return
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
      <HeroFloats specs={pizza.floats} />

      <div className="pointer-events-none relative z-40 mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col px-5 pb-0 pt-[4.6rem] lg:block lg:h-[100svh] lg:px-0 lg:pt-0">
        <div className="relative z-10 mx-auto mt-2 w-full text-center lg:absolute lg:left-1/2 lg:top-[12.4%] lg:mt-0 lg:w-[96vw] lg:-translate-x-1/2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] lg:text-[12px]" style={{ color: palette.muted }}>
            {pizza.eyebrow}
          </p>
          <h1
            className="giant-word mt-1 select-none whitespace-nowrap leading-[0.78]"
            style={{
              color: palette.word,
              fontSize: wordSize,
              letterSpacing: wordTrack,
            }}
          >
            {pizza.giant}
          </h1>
        </div>

        <div className="hero-pie pointer-events-none absolute bottom-[-16%] left-1/2 z-20 -translate-x-1/2 lg:bottom-[-29%]">
          <OrbitArc index={index} color={palette.arc} reduce={Boolean(reduce)} />
          <div className="relative aspect-square w-full">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={pizza.id}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, rotate: -16, scale: 0.96 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, rotate: 14, scale: 0.97 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <Image
                  src={pizza.image}
                  alt={pizza.alt}
                  width={1200}
                  height={1200}
                  unoptimized
                  priority={index === 0}
                  className="h-full w-full object-contain drop-shadow-[0_28px_40px_rgba(20,12,10,0.28)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div
          data-hero-controls
          className="pointer-events-auto relative z-40 mt-4 flex w-full flex-col gap-3 lg:absolute lg:left-[1.6vw] lg:top-[50%] lg:mt-0 lg:w-[min(176px,13vw)] lg:gap-4"
        >
          <div>
            <p className="font-display text-[3.4rem] leading-none tracking-wide lg:text-[4.4rem]">
              {pizza.index}
              <span className="ml-1 align-top text-[0.95rem] tracking-[0.08em] opacity-70">/ 06</span>
            </p>
            <p className="mt-2 font-display text-[1.55rem] uppercase leading-[0.9] tracking-[0.04em] lg:text-[1.85rem]">{pizza.heroTitle}</p>
            <p className="mt-2 max-w-[32ch] text-[12.5px] leading-[1.4] lg:mt-3 lg:text-[12.5px]" style={{ color: palette.muted }}>
              {pizza.heroCopy.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <button
            type="button"
            aria-label="Previous pizza"
            onClick={() => {
              bumpIdle()
              step(-1)
            }}
            className="grid h-12 w-12 place-items-center rounded-full border border-current/45"
          >
            ←
          </button>
        </div>

        <div
          data-hero-controls
          className="pointer-events-auto relative z-40 mt-3 flex w-full flex-col items-start gap-3 pb-[46vw] lg:absolute lg:right-[1.6vw] lg:top-[46%] lg:mt-0 lg:w-[min(204px,15.5vw)] lg:items-end lg:gap-4 lg:pb-0"
        >
          <div className="flex items-center gap-1.5 lg:gap-1.5">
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
                  'h-8 w-8 overflow-hidden rounded-full ring-2 transition-[box-shadow] duration-300 lg:h-7 lg:w-7',
                  itemIndex === index ? 'ring-current' : 'ring-current/25',
                )}
              >
                <Image src={item.image} alt="" width={80} height={80} unoptimized className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="hidden w-full lg:block lg:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] opacity-70">On top</p>
            <ul className="mt-2 grid gap-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
              {pizza.onTop.map((item) => (
                <li key={item} className="flex items-center gap-2 lg:justify-end">
                  <span className="lg:order-2">{item.toUpperCase()}</span>
                  <span aria-hidden className="opacity-70">
                    •
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Next pizza"
            onClick={() => {
              bumpIdle()
              step(1)
            }}
            className="grid h-12 w-12 place-items-center rounded-full border border-current/45"
          >
            →
          </button>
        </div>
      </div>

      <Image
        src="/assets/v2/ing-basil-1.webp"
        alt=""
        width={280}
        height={280}
        unoptimized
        className="pointer-events-none absolute -bottom-10 -left-12 z-30 hidden w-40 blur-[3px] lg:block lg:w-56"
        style={{ transform: 'rotate(-22deg)' }}
      />

      <p className="sr-only" aria-live="polite">
        {pizza.name}, pizza {index + 1} of 6, {formatPrice(pizza.price)}
      </p>
    </section>
  )
}

function OrbitArc({ index, color, reduce }: { index: number; color: string; reduce: boolean }) {
  const progress = pizzas.length <= 1 ? 0 : index / (pizzas.length - 1)
  const angle = Math.PI * (1 - progress)
  const cx = 50 + Math.cos(angle) * 46
  const cy = 52 - Math.sin(angle) * 46

  return (
    <svg
      aria-hidden
      viewBox="0 0 100 60"
      className="pointer-events-none absolute left-1/2 top-[-7%] z-30 w-[108%] -translate-x-1/2 overflow-visible"
    >
      <path d="M 6 52 A 44 44 0 0 1 94 52" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity="0.28" />
      <path d="M 6 52 A 44 44 0 0 1 94 52" fill="none" stroke={color} strokeWidth="1.35" strokeLinecap="round" opacity="0.98" />
      <circle
        cx={cx}
        cy={cy}
        r="2.35"
        fill={color}
        style={{
          filter: `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 14px ${color})`,
          transition: reduce ? undefined : 'cx 0.6s ease, cy 0.6s ease',
        }}
      />
    </svg>
  )
}
