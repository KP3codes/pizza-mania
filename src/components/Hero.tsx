'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HeroFloats, usePauseOffscreen } from '@/components/FloatingBits'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, pizzas } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

export function Hero() {
  const ref = usePauseOffscreen<HTMLElement>()
  const { index, pizza, wash, setIndex, theme } = useTheme()
  const { openDrawer } = useOrder()
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const drag = useRef<{ x: number; active: boolean }>({ x: 0, active: false })
  const idleTimer = useRef<number | null>(null)
  const onDark = theme.scheme === 'dark'
  const wordLg = `clamp(13.75rem, ${Math.min(18, 240 / pizza.giant.length)}vw, 16.25rem)`
  const wordSm =
    pizza.giant.length >= 9
      ? 'clamp(3.7rem, 19.5vw, 5.1rem)'
      : pizza.giant.length >= 7
        ? 'clamp(4.1rem, 22vw, 5.6rem)'
        : 'clamp(4.6rem, 24vw, 6.2rem)'
  const wordTrack = pizza.giant.length <= 5 ? '0.38em' : pizza.giant.length <= 6 ? '0.26em' : pizza.giant.length <= 7 ? '0.14em' : '0.03em'
  const wordTrackSm = pizza.giant.length <= 6 ? '0.04em' : '0.01em'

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
      className="relative min-h-[100svh] touch-pan-y overflow-x-clip lg:h-[100svh] lg:overflow-hidden"
      style={{ background: wash, color: 'var(--ink)' }}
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
      <div
        aria-hidden
        className="hero-spotlight pointer-events-none absolute left-1/2 top-[38%] z-0 -translate-x-1/2 -translate-y-1/2 lg:top-[42%]"
        style={{
          background: `radial-gradient(circle, color-mix(in srgb, ${theme.bgLight} 88%, white) 0%, color-mix(in srgb, ${theme.bg} 40%, transparent) 46%, transparent 72%)`,
        }}
      />
      <HeroFloats specs={pizza.floats} />

      <div className="pointer-events-none relative z-40 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[4.35rem] lg:block lg:h-full lg:px-0 lg:pb-0 lg:pt-0">
        <div className="hero-pie pointer-events-none relative z-20 mx-auto lg:absolute lg:left-1/2 lg:top-[10%] lg:-translate-x-1/2">
          <p
            aria-hidden
            className="giant-word pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap"
            style={{
              color: 'var(--word)',
              opacity: onDark ? 0.55 : 0.92,
              ['--word-lg' as string]: wordLg,
              ['--word-size' as string]: wordSm,
              ['--word-track-lg' as string]: wordTrack,
              ['--word-track-sm' as string]: wordTrackSm,
            }}
          >
            {pizza.giant}
          </p>
          <div className="relative z-10 aspect-square w-full">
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

        <div className="relative z-40 mt-1 flex flex-col gap-2 lg:contents">
          <div className="pointer-events-auto relative z-40 w-full max-w-md lg:absolute lg:bottom-[6vh] lg:left-[4.5vw] lg:w-[min(380px,32vw)] xl:left-[6vw]">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] opacity-70">{pizza.kicker}</p>
            <h1 className="mt-1.5 font-serif text-[clamp(2.2rem,7.4vw,3.5rem)] font-medium leading-[0.92] tracking-[-0.03em] lg:mt-2 lg:text-[3.625rem]">
              <span className="block">{pizza.lines[0]}</span>
              <span className="block">{pizza.lines[1]}</span>
            </h1>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] lg:mt-4">{pizza.tagline}</p>
            <p className="mt-2 line-clamp-2 max-w-[36ch] text-[13.5px] leading-[1.5] lg:mt-3 lg:line-clamp-none" style={{ color: 'var(--muted)' }}>
              {pizza.description}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2 lg:mt-4">
              {pizza.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-current/15 px-3 py-1 text-[11px] tracking-wide">
                  {tag}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-3 lg:mt-6">
              <button
                type="button"
                onClick={() => scrollToSelector('#menu')}
                className="btn-accent inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium"
              >
                Explore Menu
              </button>
              <button
                type="button"
                onClick={() => openDrawer({ view: 'menu' })}
                className="inline-flex min-h-11 items-center rounded-full border border-current/20 px-5 py-2.5 text-[13px] font-medium"
              >
                Order Now
              </button>
            </div>
          </div>

          <div
            data-hero-controls
            className="pointer-events-auto relative z-40 flex w-full max-w-md flex-col items-center gap-1.5 lg:absolute lg:right-[max(1.25rem,3vw)] lg:top-1/2 lg:w-[min(240px,22vw)] lg:-translate-y-1/2 lg:gap-4"
          >
            <div
              className="flex rounded-full p-1"
              style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.45)' }}
            >
              {(
                [
                  ['classic', 'Classic'],
                  ['bold', 'Bold'],
                ] as const
              ).map(([id, label]) => {
                const active = pizza.collection === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (active) return
                      bumpIdle()
                      const next = pizzas.findIndex((item) => item.collection === id)
                      if (next >= 0) setIndex(next)
                    }}
                    className={cn(
                      'min-h-11 rounded-full px-4 text-[13px] font-medium lg:min-h-0 lg:px-3 lg:py-1.5 lg:text-[12px]',
                      active && 'btn-accent',
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <p className="font-sans text-[1.45rem] font-semibold leading-none tracking-tight tabular-nums sm:text-[1.65rem]" aria-hidden>
              {pizza.index}
              <span className="text-[13px] font-medium opacity-50"> / 06</span>
            </p>
            <div className="h-[2px] w-36 overflow-hidden rounded-full bg-current/15 sm:w-44 lg:w-full" aria-hidden>
              <div className="h-full bg-current transition-[width] duration-500" style={{ width: `${((index + 1) / pizzas.length) * 100}%` }} />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous pizza"
                onClick={() => {
                  bumpIdle()
                  step(-1)
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/25"
                style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'color-mix(in srgb, var(--bg-light) 70%, transparent)' }}
              >
                <Chevron dir="left" />
              </button>
              <button
                type="button"
                aria-label="Next pizza"
                onClick={() => {
                  bumpIdle()
                  step(1)
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/25"
                style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'color-mix(in srgb, var(--bg-light) 70%, transparent)' }}
              >
                <Chevron dir="right" />
              </button>
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-current/20 px-4 py-2.5 text-center text-[12.5px] font-medium tracking-wide"
              style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)' }}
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
            <div className="flex items-center gap-2">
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
                    'h-9 w-9 overflow-hidden rounded-full ring-2 transition-[box-shadow] duration-300 lg:h-10 lg:w-10',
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

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d={dir === 'left' ? 'M10 3.2 5.2 8 10 12.8' : 'M6 3.2 10.8 8 6 12.8'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
