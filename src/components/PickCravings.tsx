'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AddButton } from '@/components/AddButton'
import { ShinyText } from '@/components/react-bits/ShinyText'
import { SplitText } from '@/components/react-bits/SplitText'
import { StudioPizza } from '@/components/StudioPizza'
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
      <div className="mx-auto grid min-h-[100svh] w-full max-w-page items-center gap-12 px-6 py-28 lg:grid-cols-12 lg:px-16">
        <div className="lg:col-span-6">
          <ShinyText
            text="PICK YOUR CRAVINGS"
            className="text-[12px] font-semibold uppercase tracking-[0.32em]"
          />
          <h2 className="mt-4 max-w-xl font-display text-[clamp(3rem,5.5vw,5.6rem)] leading-[0.88]">
            <span className="sr-only">What are you craving today?</span>
            <SplitText text="WHAT ARE YOU CRAVING TODAY?" splitType="words" distressed />
          </h2>
          <ul className="mt-8">
            {cravings.map((item, index) => {
              const active = index === selected
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    className={cn(
                      'flex w-full items-baseline gap-4 py-1 text-left font-display text-[clamp(2.15rem,4.4vw,3.7rem)] leading-[0.92] transition-transform duration-300',
                      active ? 'translate-x-2 text-white' : 'text-white/40 hover:text-white/75',
                    )}
                    aria-pressed={active}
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
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="mx-auto w-[min(100%,480px)]">
                <StudioPizza src={craving.image} alt={craving.alt} tight />
              </TiltCard>
              <div className="mx-auto mt-6 max-w-md">
                <p className="font-display text-4xl leading-none">{craving.name}</p>
                <p className="mt-3 text-base leading-relaxed text-white/80">{craving.notes}</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <p className="font-display text-4xl leading-none">{formatPrice(craving.price)}</p>
                  <AddButton
                    label="Add to Order"
                    className="bg-white text-mania"
                    item={{
                      id: craving.id,
                      name: craving.name,
                      price: craving.price,
                      image: craving.image,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
