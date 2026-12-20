'use client'

import { useEffect, useRef, useState } from 'react'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { navLinks } from '@/lib/menu'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

function heroStillCoversTop(hero: HTMLElement) {
  const rect = hero.getBoundingClientRect()
  if (rect.height < 80) return true
  if (rect.top <= 12 && rect.bottom > window.innerHeight * 0.28) return true
  const scrolled = window.scrollY > Math.min(hero.offsetHeight * 0.45, window.innerHeight * 0.45)
  const cleared = rect.bottom <= Math.max(64, window.innerHeight * 0.2)
  return !(scrolled && cleared)
}

export function Navbar() {
  const { count, openCart } = useOrder()
  const { theme } = useTheme()
  const [tone, setTone] = useState<'light' | 'dark'>(theme.scheme)
  const [pastHero, setPastHero] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const activeRef = useRef('')
  const headerRef = useRef<HTMLElement>(null)
  const onDark = tone === 'dark'

  useEffect(() => {
    let io: IntersectionObserver | null = null
    const bands = new Map<Element, IntersectionObserverEntry>()

    const pick = () => {
      let best: Element | null = null
      let bestArea = Infinity
      for (const [node, entry] of bands) {
        if (!entry.isIntersecting) continue
        const rect = entry.boundingClientRect
        const area = Math.abs(rect.width * rect.height)
        if (area < bestArea) {
          bestArea = area
          best = node
        }
      }
      if (!best) return
      const value = best.getAttribute('data-tone')
      const next = value === 'dark' ? 'dark' : 'light'
      setTone((prev) => (prev === next ? prev : next))
    }

    const observe = () => {
      io?.disconnect()
      bands.clear()
      const bar = Math.round((document.querySelector('header')?.getBoundingClientRect().height ?? 64) + 4)
      const bottomInset = Math.max(0, window.innerHeight - bar - 36)
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) bands.set(entry.target, entry)
          pick()
        },
        { rootMargin: `-${bar}px 0px -${bottomInset}px 0px`, threshold: 0 },
      )
      document.querySelectorAll('[data-tone]').forEach((node) => io?.observe(node))
    }

    observe()
    window.addEventListener('resize', observe)
    return () => {
      io?.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [theme.scheme])

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return

    const update = () => {
      const stillOnHero = heroStillCoversTop(hero)
      document.documentElement.dataset.heroTop = stillOnHero ? '1' : '0'
      setPastHero((prev) => {
        const next = !stillOnHero
        return prev === next ? prev : next
      })
    }

    const io = new IntersectionObserver(update, {
      threshold: [0, 0.04, 0.1, 0.18, 0.35, 0.55, 0.75, 1],
    })
    io.observe(hero)
    document.documentElement.dataset.heroTop = '1'
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      io.disconnect()
      delete document.documentElement.dataset.heroTop
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + Math.min(window.innerHeight * 0.35, 280)
      let next = ''
      let best = -1
      for (const link of navLinks) {
        const section = document.getElementById(link.id)
        if (!section) continue
        const top = section.offsetTop
        if (top <= marker && top >= best) {
          best = top
          next = link.id
        }
      }
      if (next !== activeRef.current) {
        activeRef.current = next
        setActive(next)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!pastHero) setOpen(false)
  }, [pastHero])

  const go = (href: string) => {
    setOpen(false)
    scrollToSelector(href)
  }

  const revealed = pastHero || open

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    if (revealed) header.removeAttribute('inert')
    else header.setAttribute('inert', '')
  }, [revealed])

  return (
    <header
      ref={headerRef}
      aria-hidden={!revealed}
      className={cn(
        'site-header fixed inset-x-0 top-0 z-50 max-w-full transition-[transform,opacity,background-color,color] duration-500 ease-out',
        revealed ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-full opacity-0',
        onDark ? 'text-cream' : 'text-[color:var(--ink)]',
      )}
      style={
        revealed
          ? {
              backgroundColor: onDark
                ? 'rgba(20,14,12,0.94)'
                : 'color-mix(in srgb, var(--bg-light) 94%, transparent)',
            }
          : undefined
      }
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8 lg:px-10 lg:py-3.5">
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault()
            go('#hero')
          }}
          className="shrink-0 whitespace-nowrap text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.22em]"
        >
          PIZZA MANIA
        </a>
        <nav className="hidden flex-nowrap items-center gap-4 lg:flex xl:gap-6" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
              className="whitespace-nowrap text-[13px] font-medium tracking-wide transition-opacity hover:opacity-70"
              style={active === link.id ? { boxShadow: 'inset 0 -1.5px 0 var(--accent)' } : undefined}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={openCart}
            className="btn-accent relative whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium"
            aria-label={count > 0 ? `Order now, ${count} items` : 'Order now'}
          >
            Order Now
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[color:var(--on-accent)] px-1 text-[10px] font-bold text-[color:var(--accent)]">
                {count}
              </span>
            ) : null}
          </button>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={openCart}
            className="btn-accent relative rounded-full px-3 py-2 text-[12px] font-medium"
          >
            Order
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[color:var(--on-accent)] px-1 text-[10px] font-bold text-[color:var(--accent)]">
                {count}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[12px] font-semibold uppercase tracking-[0.14em]',
              onDark ? 'border-cream/35' : 'border-current/25',
            )}
            aria-expanded={open}
            aria-controls={open ? 'site-menu' : undefined}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open ? (
        <nav
          id="site-menu"
          aria-label="Mobile"
          className={cn(
            'max-h-[min(70svh,32rem)] overflow-y-auto border-t px-4 pb-4 lg:hidden',
            onDark ? 'border-cream/15' : 'border-current/10',
          )}
        >
          <div className="grid gap-1 pt-2">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="flex min-h-11 items-center rounded-xl px-3 text-[16px] font-medium"
                onClick={(event) => {
                  event.preventDefault()
                  go(link.href)
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  )
}
