'use client'

import { useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'
import { flushSync } from 'react-dom'
import { HeroFloats } from '@/components/FloatingBits'
import { LiquidWipe, type WipeHandle } from '@/components/LiquidWipe'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { pizzas } from '@/lib/menu'
import { heroWash, heroWordSize, themeFor } from '@/lib/theme'
import { cn } from '@/lib/cn'

export function Hero() {
  const { index, pizza, theme, setIndex } = useTheme()
  const { open, openDrawer } = useOrder()
  const heroRef = useRef<HTMLElement>(null)
  const wipeRef = useRef<WipeHandle>(null)
  const indexRef = useRef(index)
  const lock = useRef(false)
  const queued = useRef<{ next: number; dir: 1 | -1 } | null>(null)
  const holdUntil = useRef(0)
  const openRef = useRef(open)
  indexRef.current = index
  openRef.current = open

  const go = useCallback(
    async (next: number, dir: 1 | -1) => {
      const count = pizzas.length
      const wrapped = ((next % count) + count) % count
      if (lock.current) {
        queued.current = { next: wrapped, dir }
        return
      }
      if (wrapped === indexRef.current) return
      holdUntil.current = Date.now() + 8000
      lock.current = true
      const from = themeFor(pizzas[indexRef.current])
      const to = themeFor(pizzas[wrapped])
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      try {
        if (reduce || !wipeRef.current) {
          flushSync(() => setIndex(wrapped))
        } else {
          await wipeRef.current.play({
            from: from.bg,
            to: to.bg,
            dir,
            signature: pizzas[indexRef.current].collection !== pizzas[wrapped].collection,
            onCover: () => {
              flushSync(() => setIndex(wrapped))
            },
          })
        }
      } finally {
        const pending = queued.current
        queued.current = null
        lock.current = false
        if (pending && pending.next !== indexRef.current) void go(pending.next, pending.dir)
      }
    },
    [setIndex],
  )

  const step = useCallback(
    (dir: 1 | -1) => {
      void go(indexRef.current + dir, dir)
    },
    [go],
  )

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select')) return
      const rect = hero.getBoundingClientRect()
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)

    let swipe: { id: number; x: number; y: number; axis: 'x' | 'y' | null } | null = null
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a, input, textarea, select, [data-float]')) return
      swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null }
    }
    const onMove = (event: PointerEvent) => {
      if (!swipe || event.pointerId !== swipe.id) return
      const dx = event.clientX - swipe.x
      const dy = event.clientY - swipe.y
      if (!swipe.axis && Math.hypot(dx, dy) >= 10) {
        swipe.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y'
      }
    }
    const onUp = (event: PointerEvent) => {
      if (!swipe || event.pointerId !== swipe.id) return
      const dx = event.clientX - swipe.x
      const dy = event.clientY - swipe.y
      const axis = swipe.axis
      swipe = null
      if (axis !== 'x' || Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return
      step(dx < 0 ? 1 : -1)
    }
    hero.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    return () => {
      window.removeEventListener('keydown', onKey)
      hero.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [step])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const timer = window.setInterval(() => {
      if (document.body.dataset.intro === 'on' || openRef.current || Date.now() < holdUntil.current) return
      if (hero.classList.contains('is-paused')) return
      const rect = hero.getBoundingClientRect()
      if (rect.bottom < window.innerHeight * 0.45) return
      step(1)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [step])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const stage = hero.querySelector<HTMLElement>('[data-hero-stage]')
    if (!stage) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    if (reduce || !fine) return
    const onMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 16
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12
      stage.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
    const onLeave = () => {
      stage.style.transform = 'translate3d(0, 0, 0)'
    }
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  const onDark = theme.scheme === 'dark'
  const wordSize = heroWordSize(pizza.giant)
  const collectionLabel = pizza.collection === 'classic' ? 'Classic & Fresh' : 'Bold & Smoky'

  return (
    <section
      ref={heroRef}
      id="hero"
      data-tone={theme.scheme}
      data-hero-palette={pizza.id}
      aria-roledescription="carousel"
      aria-label="The six pizzas"
      className="relative min-h-[100svh] touch-pan-y overflow-x-clip lg:h-[100svh] lg:overflow-hidden"
      style={{
        color: theme.ink,
        background: heroWash(theme),
        transition: 'background 0.6s ease, color 0.6s ease',
      }}
    >
      <span id="top" className="absolute left-0 top-0" />
      <LiquidWipe ref={wipeRef} />
      <HeroFloats specs={pizza.floats} />

      <div className="relative z-20 flex min-h-[100svh] flex-col px-5 pb-[max(1.15rem,env(safe-area-inset-bottom))] pt-[4.75rem] lg:block lg:h-full lg:px-0 lg:pb-0 lg:pt-0">
        <div className="hero-stage relative z-20 mx-auto mt-1 lg:absolute lg:left-1/2 lg:top-[46%] lg:mx-0 lg:mt-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
          <p
            aria-hidden
            className="giant-word pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap leading-[0.78]"
            style={{
              color: theme.word,
              letterSpacing: wordSize.track,
              opacity: onDark ? 0.55 : 0.92,
              ['--word-size' as string]: wordSize.sm,
              ['--word-lg' as string]: wordSize.lg,
            }}
          >
            {pizza.giant}
          </p>
          <div data-hero-stage className="idle-float relative z-10 h-full w-full will-change-transform">
            <Image
              src={pizza.image}
              alt={pizza.alt}
              width={1200}
              height={1200}
              unoptimized
              priority
              className="h-full w-full object-contain drop-shadow-[0_28px_40px_rgba(20,12,10,0.28)]"
            />
          </div>
        </div>

        <div className="relative z-40 mt-3 flex flex-col gap-4 lg:contents">
          <div className="order-3 w-full max-w-md lg:absolute lg:bottom-[6vh] lg:left-[4.5vw] lg:order-none lg:w-[min(320px,28vw)] xl:left-[6vw] xl:w-[340px]">
            <p className="text-[13px] font-medium opacity-70">{collectionLabel}</p>
            <h1 className="mt-1.5 font-serif text-[clamp(1.85rem,7vw,3.6rem)] font-medium leading-[0.92] tracking-[-0.03em] lg:mt-2">
              {pizza.lines[0]}
              <br />
              {pizza.lines[1]}
            </h1>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] lg:mt-4">{pizza.eyebrow}</p>
            <p className="mt-2 max-w-[36ch] text-[13.5px] leading-[1.5] lg:mt-3" style={{ color: theme.muted }}>
              {pizza.description}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2 lg:mt-4">
              {pizza.onTop.map((item) => (
                <li key={item} className="rounded-full border border-current/15 px-3 py-1 text-[11px] tracking-wide">
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => openDrawer({ pizzaId: pizza.id })}
              className="btn-accent mt-4 inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium lg:mt-6"
            >
              Order Pizza
            </button>
          </div>

          <div
            data-hero-controls
            className="order-2 flex w-full max-w-md flex-col items-center gap-2.5 lg:absolute lg:right-[max(1.25rem,3vw)] lg:top-1/2 lg:order-none lg:w-[min(240px,22vw)] lg:-translate-y-1/2 lg:gap-4"
          >
            <div
              className="flex rounded-full p-1"
              style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.45)' }}
            >
              {(['classic', 'bold'] as const).map((collection) => {
                const active = pizza.collection === collection
                return (
                  <button
                    key={collection}
                    type="button"
                    onClick={() => {
                      if (active) return
                      const next = pizzas.findIndex((item) => item.collection === collection)
                      void go(next, collection === 'bold' ? 1 : -1)
                    }}
                    className={cn(
                      'min-h-11 rounded-full px-4 text-[13px] font-medium capitalize lg:min-h-0 lg:px-3 lg:py-1.5 lg:text-[12px]',
                      active && 'btn-accent',
                    )}
                  >
                    {collection === 'classic' ? 'Classic' : 'Bold'}
                  </button>
                )
              })}
            </div>

            <p className="font-sans text-[1.55rem] font-semibold leading-none tracking-tight tabular-nums" aria-hidden>
              {pizza.index}
              <span className="text-[13px] font-medium opacity-50"> / 06</span>
            </p>
            <div className="h-[2px] w-16 overflow-hidden rounded-full bg-current/25" aria-hidden>
              <div
                className="h-full bg-current transition-[width] duration-500"
                style={{ width: `${((index + 1) / pizzas.length) * 100}%` }}
              />
            </div>
            <div
              className="inline-flex min-h-11 max-w-full items-center overflow-hidden rounded-full border border-current/20 text-[12.5px] font-medium tracking-wide"
              style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)' }}
            >
              <button type="button" className="px-3 py-2" aria-label="Previous pizza" onClick={() => step(-1)}>
                ←
              </button>
              <span className="swipe-cue px-1">Swipe to explore pizzas</span>
              <button type="button" className="px-3 py-2" aria-label="Next pizza" onClick={() => step(1)}>
                →
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {pizza.name}, pizza {index + 1} of 6
      </p>
    </section>
  )
}
