'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, pizzas } from '@/lib/menu'
import { cn } from '@/lib/cn'

export function MenuShowcase() {
  const { index, pizza, setIndex, theme } = useTheme()
  const [hover, setHover] = useState<number | null>(null)
  const preview = pizzas[hover ?? index] ?? pizza

  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) return
    const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-menu-row]'))
    if (!rows.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!visible) return
        const next = Number(visible.target.getAttribute('data-menu-row'))
        if (Number.isFinite(next)) setIndex(next)
      },
      { threshold: 0.6, rootMargin: '-20% 0px -35% 0px' },
    )
    rows.forEach((row) => observer.observe(row))
    return () => observer.disconnect()
  }, [setIndex])

  return (
    <section id="menu" data-tone={theme.scheme} className="theme-surface overflow-x-clip" style={{ color: 'var(--ink)' }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:gap-12 sm:py-24 md:px-10 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:py-32">
        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-accent">The menu</p>
          <h2 className="headline mt-4 text-[clamp(2.4rem,8vw,3.75rem)] md:text-[56px]">
            Six pizzas.
            <br />
            Zero boring
            <br />
            bites.
          </h2>
          <div className="relative mx-auto mt-8 aspect-square w-40 sm:w-48">
            <div
              aria-hidden
              className="absolute bottom-[6%] left-1/2 h-3 w-[46%] -translate-x-1/2 rounded-full"
              style={{ background: 'radial-gradient(ellipse at center, rgba(20,16,12,0.28) 0, transparent 72%)' }}
            />
            <Image
              src={preview.image}
              alt={preview.alt}
              width={1200}
              height={1200}
              unoptimized
              className="relative h-full w-full object-contain"
            />
          </div>
          <p className="mt-4 text-sm opacity-70">{preview.note}</p>
        </div>
        <ul className="min-w-0">
          {pizzas.map((item, itemIndex) => {
            const on = itemIndex === index || itemIndex === hover
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-menu-row={itemIndex}
                  onMouseEnter={() => {
                    setHover(itemIndex)
                    setIndex(itemIndex)
                  }}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => {
                    setHover(itemIndex)
                    setIndex(itemIndex)
                  }}
                  onBlur={() => setHover(null)}
                  onClick={() => setIndex(itemIndex)}
                  className={cn(
                    'grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-current/10 py-4 text-left sm:gap-4 sm:py-5',
                    on && 'text-accent',
                  )}
                >
                  <span className="font-display text-2xl tabular-nums opacity-50">{item.index}</span>
                  <span className="min-w-0">
                    <span className="block font-serif text-2xl font-normal leading-none">{item.name}</span>
                    <span className="mt-1 block text-[13px] leading-snug opacity-65">{item.note}</span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums">{formatPrice(item.price)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
