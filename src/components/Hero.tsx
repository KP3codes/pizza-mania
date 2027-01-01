'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { flushSync } from 'react-dom'
import { HeroFloats } from '@/components/FloatingBits'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { pizzas, type Pizza } from '@/lib/menu'
import { heroWash, heroWordSize, themeFor } from '@/lib/theme'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

const SPIN_MS = 740

export function Hero() {
  const { index, pizza, theme, setIndex } = useTheme()
  const { open, openDrawer } = useOrder()
  const heroRef = useRef<HTMLElement>(null)
  const indexRef = useRef(index)
  const lock = useRef(false)
  const queued = useRef<{ next: number; dir: 1 | -1 } | null>(null)
  const holdUntil = useRef(0)
  const openRef = useRef(open)
  const spinGen = useRef(0)
  const spinTimer = useRef(0)
  const spinDone = useRef<(() => void) | null>(null)
  const [outgoing, setOutgoing] = useState<{ pizza: Pizza; dir: 1 | -1; gen: number } | null>(null)
  indexRef.current = index
  openRef.current = open

  const clearSpin = useCallback(() => {
    window.clearTimeout(spinTimer.current)
    spinTimer.current = 0
    const done = spinDone.current
    spinDone.current = null
    setOutgoing(null)
    done?.()
  }, [])

  const go = useCallback(
    async (next: number, dir: 1 | -1, auto = false) => {
      const count = pizzas.length
      const wrapped = ((next % count) + count) % count
      if (lock.current) {
        queued.current = { next: wrapped, dir }
        spinGen.current += 1
        clearSpin()
        return
      }
      if (wrapped === indexRef.current) return
      if (!auto) holdUntil.current = Date.now() + 8000
      lock.current = true
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const gen = ++spinGen.current
      try {
        if (reduce) {
          flushSync(() => setIndex(wrapped))
        } else {
          const from = pizzas[indexRef.current]
          flushSync(() => {
            setOutgoing({ pizza: from, dir, gen })
            setIndex(wrapped)
          })
          await new Promise<void>((resolve) => {
            spinDone.current = resolve
            spinTimer.current = window.setTimeout(() => {
              if (spinGen.current !== gen) return
              spinDone.current = null
              setOutgoing(null)
              resolve()
            }, SPIN_MS)
          })
        }
      } finally {
        const pending = queued.current
        queued.current = null
        lock.current = false
        if (pending && pending.next !== indexRef.current) void go(pending.next, pending.dir)
      }
    },
    [clearSpin, setIndex],
  )

  const step = useCallback(
    (dir: 1 | -1) => {
      void go(indexRef.current + dir, dir)
    },
    [go],
  )

  useEffect(() => {
    return () => {
      window.clearTimeout(spinTimer.current)
    }
  }, [])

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
      void go(indexRef.current + 1, 1, true)
    }, 3500)
    return () => window.clearInterval(timer)
  }, [go])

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
  const spinDir = outgoing?.dir ?? 1

  return (
    <section
      ref={heroRef}
      id="hero"
      data-tone={theme.scheme}
      data-hero-palette={pizza.id}
      data-giant-len={pizza.giant.length >= 9 ? 'long' : 'short'}
      aria-roledescription="carousel"
      aria-label="The six pizzas"
      className="relative flex h-[100svh] flex-col touch-pan-y overflow-hidden"
      style={{
        color: theme.ink,
        background: heroWash(theme),
        transition: 'background 0.65s ease, color 0.65s ease',
      }}
    >
      <span id="top" className="absolute left-0 top-0" />
      {outgoing ? (
        <div key={`floats-out-${outgoing.gen}`} className="hero-copy-out absolute inset-0" aria-hidden>
          <HeroFloats specs={outgoing.pizza.floats} />
        </div>
      ) : null}
      <div key={`floats-in-${pizza.id}`} className={cn('absolute inset-0', outgoing && 'hero-copy-in')}>
        <HeroFloats specs={pizza.floats} />
      </div>

      <div
        aria-hidden
        className="hero-spotlight pointer-events-none absolute left-1/2 top-[23%] z-[1] -translate-x-1/2 -translate-y-1/2 rounded-full max-lg:top-auto max-lg:bottom-[-18%] max-lg:translate-y-0 lg:top-auto lg:bottom-[-32%] lg:translate-y-0"
        style={{
          background: `radial-gradient(circle, ${theme.bgLight} 0%, ${theme.bg} 48%, transparent 72%)`,
        }}
      />

      <div
        aria-hidden
        className="hero-word pointer-events-none select-none"
        style={{
          color: theme.word,
          opacity: onDark ? 0.55 : 0.92,
          ['--word-size' as string]: wordSize.sm,
          ['--word-lg' as string]: wordSize.lg,
        }}
      >
        {outgoing ? (
          <p
            key={`word-out-${outgoing.gen}`}
            className="giant-word hero-word-out whitespace-nowrap leading-[0.78]"
            style={{ letterSpacing: heroWordSize(outgoing.pizza.giant).track }}
          >
            {outgoing.pizza.giant}
          </p>
        ) : null}
        <p
          key={`word-in-${pizza.giant}`}
          className={cn('giant-word whitespace-nowrap leading-[0.78]', outgoing && 'hero-word-in')}
          style={{ letterSpacing: wordSize.track }}
        >
          {pizza.giant}
        </p>
      </div>

      <div className="hero-stage">
        <div data-hero-stage className="relative h-full w-full will-change-transform">
          <div className="idle-float relative h-full w-full">
            {outgoing ? (
              <div
                key={`out-${outgoing.gen}`}
                className={cn('hero-spin absolute inset-0', outgoing.dir === 1 ? 'hero-spin-out-next' : 'hero-spin-out-prev')}
              >
                <Image
                  src={outgoing.pizza.image}
                  alt=""
                  width={1200}
                  height={1200}
                  unoptimized
                  className="h-full w-full object-contain drop-shadow-[0_28px_40px_rgba(20,12,10,0.28)]"
                />
              </div>
            ) : null}
            <div
              key={`in-${pizza.id}-${outgoing?.gen ?? 0}`}
              className={cn(
                'hero-spin absolute inset-0',
                outgoing ? (spinDir === 1 ? 'hero-spin-in-next' : 'hero-spin-in-prev') : undefined,
              )}
            >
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
        </div>
      </div>

      <div className="hero-stack relative z-40 flex min-h-0 flex-1 flex-col px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 lg:block lg:px-0 lg:pb-0 lg:pt-0">
        <div className="relative z-40 flex flex-1 flex-col gap-3 lg:contents">
          <div
            data-hero-copy
            className="relative order-3 w-full max-w-md lg:absolute lg:left-[4.5vw] lg:top-[min(34vh,17.5rem)] lg:order-none lg:w-[min(300px,24vw)] xl:left-[5vw]"
          >
            {outgoing ? (
              <div key={`copy-out-${outgoing.gen}`} className="hero-copy-out absolute inset-0" aria-hidden inert={true}>
                <TastingCopy pizza={outgoing.pizza} muted={themeFor(outgoing.pizza).muted} />
              </div>
            ) : null}
            <div key={`copy-in-${pizza.id}`} className={outgoing ? 'hero-copy-in' : undefined}>
              <TastingCopy
                pizza={pizza}
                muted={theme.muted}
                onExplore={() => scrollToSelector('#menu')}
                onOrder={() => openDrawer({ pizzaId: pizza.id })}
              />
            </div>
          </div>

          <div
            data-hero-controls
            className="order-2 flex w-full max-w-md flex-col items-center gap-2 lg:absolute lg:right-[max(2.4rem,3.2vw)] lg:top-[min(34vh,17.5rem)] lg:order-none lg:mt-0 lg:w-[min(248px,22vw)] lg:gap-3"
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous pizza"
                onClick={() => step(-1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/20"
                style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.55)' }}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next pizza"
                onClick={() => step(1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-current/20"
                style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.55)' }}
              >
                →
              </button>
            </div>
            <p
              className="hero-swipe inline-flex min-h-11 max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-current/20 px-3.5 text-[12px] font-medium tracking-wide"
              style={{ background: onDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)' }}
            >
              <span className="swipe-cue" aria-hidden>
                →
              </span>
              Swipe to explore pizzas
              <span aria-hidden>→</span>
            </p>
            <div className="hidden items-center gap-1.5 lg:flex">
              {pizzas.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  onClick={() => void go(itemIndex, itemIndex >= index ? 1 : -1)}
                  className={cn(
                    'h-9 w-9 overflow-hidden rounded-full ring-2 transition-[box-shadow] duration-300',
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
        {pizza.name}, pizza {index + 1} of 6
      </p>
    </section>
  )
}

function TastingCopy({
  pizza,
  muted,
  onOrder,
  onExplore,
}: {
  pizza: Pizza
  muted: string
  onOrder?: () => void
  onExplore?: () => void
}) {
  const collectionLabel = pizza.collection === 'classic' ? 'Classic & Fresh' : 'Bold & Smoky'
  return (
    <>
      <p className="text-[13px] font-medium opacity-70">{collectionLabel}</p>
      <h1 className="mt-1 font-serif text-[clamp(1.85rem,7vw,3.5rem)] font-medium leading-[0.92] tracking-[-0.03em] lg:mt-2 lg:text-[46px]">
        {pizza.lines[0]}
        <br />
        {pizza.lines[1]}
      </h1>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] lg:mt-2.5">{pizza.eyebrow}</p>
      <p className="hero-desc mt-2 max-w-[36ch] text-[13.5px] leading-[1.5] lg:mt-2.5" style={{ color: muted }}>
        {pizza.description}
      </p>
      <ul className="hero-tags mt-3 flex flex-wrap gap-2 lg:mt-3">
        {pizza.onTop.map((item) => (
          <li key={item} className="rounded-full border border-current/15 px-3 py-1 text-[11px] tracking-wide">
            {item}
          </li>
        ))}
      </ul>
      {onOrder ? (
        <div className="hero-actions mt-3 flex flex-wrap items-center gap-2 lg:mt-4">
          <button
            type="button"
            onClick={onExplore}
            className="btn-accent inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium"
          >
            Explore Menu
          </button>
          <button
            type="button"
            onClick={onOrder}
            className="inline-flex min-h-11 items-center rounded-full border border-current/20 px-5 py-2.5 text-[13px] font-medium"
          >
            Order Now
          </button>
        </div>
      ) : (
        <span className="btn-accent mt-3 inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium lg:mt-6">
          Explore Menu
        </span>
      )}
    </>
  )
}
