'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AddButton } from '@/components/AddButton'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, pizzas } from '@/lib/menu'
import { cn } from '@/lib/cn'

export function MenuShowcase() {
  const { index, pizza, setIndex, theme } = useTheme()
  const [hover, setHover] = useState<number | null>(null)
  const preview = pizzas[index] ?? pizza
  const frame = useRef(0)
  const hoverLock = useRef(false)
  const pinned = useRef<number | null>(null)
  const scheduleRef = useRef<(releasePin?: boolean) => void>(() => {})

  useEffect(() => {
    const pick = () => {
      frame.current = 0
      if (hoverLock.current || pinned.current !== null) return
      const section = document.getElementById('menu')
      if (!section) return
      const bounds = section.getBoundingClientRect()
      if (bounds.bottom < 80 || bounds.top > window.innerHeight - 80) return
      const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-menu-row]'))
      if (!rows.length) return
      const marker = window.innerHeight * 0.42
      let best = Number(rows[0].getAttribute('data-menu-row'))
      let bestDistance = Infinity
      rows.forEach((row) => {
        const rowIndex = Number(row.getAttribute('data-menu-row'))
        if (!Number.isFinite(rowIndex)) return
        const rect = row.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - marker)
        if (distance < bestDistance) {
          bestDistance = distance
          best = rowIndex
        }
      })
      setIndex(best)
    }

    const schedule = (releasePin = false) => {
      if (releasePin) pinned.current = null
      if (frame.current) return
      frame.current = window.requestAnimationFrame(pick)
    }

    scheduleRef.current = schedule
    pick()
    const onScroll = () => schedule(true)
    const onResize = () => schedule(true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      if (frame.current) window.cancelAnimationFrame(frame.current)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [setIndex])

  return (
    <section
      id="menu"
      data-tone={theme.scheme}
      className="theme-surface overflow-x-clip"
      style={{ color: theme.ink, backgroundColor: theme.bgLight }}
    >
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
          <AddButton label="Add to order" className="btn-accent mt-5" item={preview} />
        </div>
        <ul className="min-w-0">
          {pizzas.map((item, itemIndex) => {
            const on = itemIndex === index || itemIndex === hover
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-menu-row={itemIndex}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return
                    pinned.current = null
                    hoverLock.current = true
                    setHover(itemIndex)
                    setIndex(itemIndex)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'mouse') return
                    hoverLock.current = false
                    setHover(null)
                    scheduleRef.current()
                  }}
                  onFocus={() => {
                    if (!window.matchMedia('(pointer: fine)').matches) {
                      setIndex(itemIndex)
                      return
                    }
                    pinned.current = null
                    hoverLock.current = true
                    setHover(itemIndex)
                    setIndex(itemIndex)
                  }}
                  onBlur={(event) => {
                    if (event.currentTarget.matches(':hover')) return
                    hoverLock.current = false
                    setHover(null)
                    scheduleRef.current()
                  }}
                  onClick={() => {
                    pinned.current = itemIndex
                    hoverLock.current = false
                    setHover(null)
                    setIndex(itemIndex)
                  }}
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
