'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BagIcon } from '@/components/OrderDrawer'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { findActiveOrder, orderMayStillBeLive } from '@/lib/order'
import { heroNavLinks, navLinks } from '@/lib/menu'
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
  const { count, openDrawer, history, hydrated } = useOrder()
  const { theme } = useTheme()
  const liveOrder = useLiveOrder(history, hydrated)
  const [tone, setTone] = useState<'light' | 'dark'>(theme.scheme)
  const [pastHero, setPastHero] = useState(false)
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const activeRef = useRef('')
  const headerRef = useRef<HTMLElement>(null)
  const onHero = !pastHero
  const onDark = onHero ? theme.scheme === 'dark' : tone === 'dark'

  useEffect(() => {
    let io: IntersectionObserver | null = null
    const bands = new Map<Element, IntersectionObserverEntry>()

    const pick = () => {
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 64
      const bar = headerBottom + 2
      let best: Element | null = null
      let bestTop = -Infinity
      for (const [node, entry] of bands) {
        if (!entry.isIntersecting) continue
        const rect = node.getBoundingClientRect()
        if (rect.top <= bar + 1 && rect.bottom >= bar - 1 && rect.top >= bestTop) {
          bestTop = rect.top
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
    const media = window.matchMedia('(max-width: 1023px)')
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!pastHero && !compact) setOpen(false)
  }, [pastHero, compact])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.dispatchEvent(new CustomEvent('pm-lenis', { detail: 'stop' }))
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.dispatchEvent(new CustomEvent('pm-lenis', { detail: 'start' }))
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (href: string) => {
    setOpen(false)
    scrollToSelector(href)
  }

  const openOrder = () => {
    setOpen(false)
    openDrawer()
  }

  const revealed = true

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    if (revealed || compact) header.removeAttribute('inert')
    else header.setAttribute('inert', '')
  }, [revealed, compact])

  return (
    <header
      ref={headerRef}
      aria-hidden={!revealed}
      className={cn(
        'site-header fixed inset-x-0 top-0 z-50 max-w-full transition-[transform,opacity,background-color,color] duration-500 ease-out',
        'translate-y-0 opacity-100',
        onDark ? 'text-cream' : 'text-[color:var(--ink)]',
      )}
      style={{
        backgroundColor: onHero ? 'transparent' : onDark ? '#140C0A' : 'var(--bg-light)',
        color: onHero ? theme.ink : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-8 lg:px-10 lg:py-3.5 lg:pt-3.5">
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault()
            go('#hero')
          }}
          className="shrink-0 whitespace-nowrap font-display text-[1.35rem] leading-none tracking-[0.08em] sm:text-[1.55rem]"
        >
          PIZZA MANIA
        </a>
        <nav className="hidden flex-nowrap items-center gap-4 lg:flex xl:gap-6" aria-label="Primary">
          {(onHero ? heroNavLinks : navLinks).map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
              className="whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-70"
              style={active === link.id ? { boxShadow: 'inset 0 -1.5px 0 var(--accent)' } : undefined}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={openOrder}
            className={cn(
              'relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12px] font-semibold uppercase tracking-[0.12em]',
              onHero ? 'bg-white text-[#1A100E]' : 'btn-accent',
            )}
            aria-label={count > 0 ? `Order now, ${count} items` : 'Order now'}
          >
            <BagIcon />
            Order Now
            {count > 0 ? (
              <span
                className={cn(
                  'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                  onHero ? 'bg-[#1A100E] text-white' : 'bg-[color:var(--on-accent)] text-[color:var(--accent)]',
                )}
              >
                {count}
              </span>
            ) : null}
            {liveOrder ? <span className="order-live-dot absolute -right-0.5 -top-0.5" aria-hidden /> : null}
          </button>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={openOrder}
            className={cn(
              'relative inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium',
              onHero ? 'bg-white text-[#1A100E]' : 'btn-accent',
            )}
            aria-label={count > 0 ? `Order, ${count} items` : 'Order'}
          >
            <BagIcon />
            Order
            {count > 0 ? (
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--on-accent)] px-1 text-[10px] font-bold text-[color:var(--accent)]">
                {count}
              </span>
            ) : null}
            {liveOrder ? <span className="order-live-dot absolute -right-0.5 -top-0.5" aria-hidden /> : null}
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
      {open && typeof document !== 'undefined'
        ? createPortal(
            <nav
              id="site-menu"
              aria-label="Mobile"
              className={cn(
                'fixed inset-x-0 bottom-0 top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-[60] flex flex-col overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 lg:hidden',
                onDark ? 'text-cream' : 'text-[color:var(--ink)]',
              )}
              style={{ backgroundColor: onDark ? '#140C0A' : '#F5F0E8' }}
            >
              <div className="grid gap-2">
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="flex min-h-12 items-center font-serif text-[1.85rem] leading-none"
                    onClick={(event) => {
                      event.preventDefault()
                      go(link.href)
                    }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <button
                type="button"
                className="btn-accent mt-auto inline-flex min-h-14 items-center justify-center rounded-full px-6 text-base font-medium"
                onClick={openOrder}
              >
                Order Now
                {count > 0 ? ` · ${count}` : ''}
              </button>
            </nav>,
            document.body,
          )
        : null}
    </header>
  )
}

function useLiveOrder(history: ReturnType<typeof useOrder>['history'], hydrated: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!hydrated || !orderMayStillBeLive(history)) return
    const id = window.setInterval(() => {
      const next = Date.now()
      setNow(next)
      if (!orderMayStillBeLive(history, next)) window.clearInterval(id)
    }, 1000)
    return () => window.clearInterval(id)
  }, [history, hydrated])
  if (!hydrated) return false
  return Boolean(findActiveOrder(history, now))
}
