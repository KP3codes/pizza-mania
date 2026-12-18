'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AddButton } from '@/components/AddButton'
import { TiltCard } from '@/components/react-bits/TiltCard'
import { cravings, formatPrice } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/cn'

export function PickCravings() {
  const [selected, setSelected] = useState(0)
  const reduce = useReducedMotion()
  const craving = cravings[selected]

  return (
    <section id="cravings" className="relative min-h-[100svh] overflow-hidden bg-mania text-white">
      <div className="mx-auto grid min-h-[100svh] max-w-page items-center gap-8 px-6 py-28 lg:grid-cols-12 lg:px-16">
        <div className="lg:col-span-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-white/75">Pick your cravings</p>
          <h2 className="mt-3 max-w-xl font-display text-[clamp(2.8rem,5vw,5rem)] leading-[0.86]">
            WHAT ARE YOU CRAVING TODAY?
          </h2>
          <ul className="mt-6">
            {cravings.map((item, index) => {
              const active = index === selected
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-baseline gap-3 py-0.5 text-left font-display text-[clamp(2rem,4vw,3.5rem)] leading-[0.92] transition-transform duration-300',
                      active ? 'translate-x-2 text-white' : 'text-white/40 hover:text-white/75',
                    )}
                  >
                    <span className="font-sans text-[11px] font-semibold tracking-[0.16em]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={craving.id}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="mx-auto w-[min(100%,460px)]">
                <Image
                  src={craving.image}
                  alt={craving.alt}
                  width={1200}
                  height={1200}
                  unoptimized
                  className="h-auto w-full"
                />
              </TiltCard>
              <div className="mx-auto mt-2 max-w-md">
                <p className="font-display text-4xl leading-none">{craving.name}</p>
                <p className="mt-3 text-base leading-relaxed text-white/80">{craving.notes}</p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <p className="font-display text-4xl leading-none">{formatPrice(craving.price)}</p>
                  <AddButton label="Add to Order" className="bg-white text-mania" item={craving} />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
