'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { AddButton } from '@/components/AddButton'
import { useTheme } from '@/components/ThemeProvider'
import { cravings, formatPrice } from '@/lib/menu'
import { cn } from '@/lib/cn'

export function PickCravings() {
  const { theme, setPizzaId } = useTheme()
  const [selected, setSelected] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const craving = cravings[selected]

  const choose = (index: number, focus = false) => {
    setSelected(index)
    setPizzaId(cravings[index].id)
    if (focus) tabRefs.current[index]?.focus()
  }

  return (
    <section
      id="cravings"
      data-tone={theme.scheme}
      className="theme-wash scroll-mt-24 overflow-x-clip"
      style={{ color: theme.ink, backgroundColor: theme.bg }}
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-24 md:px-10">
        <p className="eyebrow text-accent">Pick your cravings</p>
        <h2 className="headline mt-4 max-w-xl text-[clamp(2.15rem,7.2vw,3.75rem)]">
          Tell us the craving. We will name the pie.
        </h2>
        <div
          role="tablist"
          aria-label="Cravings"
          className="mt-8 flex w-full max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-2"
        >
          {cravings.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              aria-selected={index === selected}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => choose(index)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                event.preventDefault()
                const dir = event.key === 'ArrowRight' ? 1 : -1
                choose((selected + dir + cravings.length) % cravings.length, true)
              }}
              className={cn(
                'min-h-11 shrink-0 rounded-full px-4 py-2 text-sm',
                index === selected ? 'btn-accent' : 'border border-current/15 bg-transparent',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          className="mt-8 grid min-w-0 items-center gap-6 rounded-[30px] p-5 shadow-[0_18px_42px_rgba(28,24,18,0.12)] sm:mt-10 sm:gap-8 sm:p-8 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:p-10"
          style={{ background: 'color-mix(in srgb, var(--bg-light) 70%, white)' }}
        >
          <div className="relative mx-auto aspect-square w-40 sm:w-48">
            <Image
              src={craving.image}
              alt={craving.alt}
              width={1200}
              height={1200}
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="eyebrow">{craving.label}</p>
            <h3 className="mt-2 font-serif text-3xl font-normal sm:text-4xl">{craving.name}</h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed opacity-75">{craving.notes}</p>
            <p className="mt-2 text-sm opacity-60">{formatPrice(craving.price)}</p>
            <AddButton label="Add to order" className="btn-accent mt-6" item={craving} />
          </div>
        </div>
      </div>
    </section>
  )
}
