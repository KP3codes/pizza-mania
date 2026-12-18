'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AddButton } from '@/components/AddButton'
import { formatPrice, pizzas } from '@/lib/menu'
import { scrollToY } from '@/lib/scroll'
import { cn } from '@/lib/cn'
import { EASE } from '@/lib/motion'
import { usePinnedIndex } from '@/lib/usePinnedIndex'

export function MenuShowcase() {
  const { rootRef, active, setActive } = usePinnedIndex(pizzas.length)
  const reduce = useReducedMotion()
  const pizza = pizzas[active]

  const choose = (index: number) => {
    const root = rootRef.current
    const direct = window.matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)').matches
    if (!root || direct) {
      setActive(index)
      return
    }
    const start = window.scrollY + root.getBoundingClientRect().top
    const distance = Math.max(root.offsetHeight - window.innerHeight, 0)
    scrollToY(start + distance * ((index + 0.45) / pizzas.length))
  }

  return (
    <section
      ref={rootRef}
      id="menu"
      className="pin-track relative bg-cream"
      style={{ ['--pin-height' as string]: '600svh' }}
    >
      <div className="pin-panel grid overflow-hidden lg:grid-cols-2">
        <div className="flex flex-col justify-center bg-cream px-6 py-28 text-[#1A100E] md:px-12 lg:px-16">
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-mania">The menu</p>
          <h2 className="mt-3 max-w-xl font-display text-[clamp(3.4rem,7vw,7.2rem)] leading-[0.84] text-mania">
            SIX PIZZAS. ZERO BORING BITES.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#1A100E]/75 md:text-lg">
            Six pies, one oven, and a different mania on every slice. Scroll and the board changes with you.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {pizzas.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choose(index)}
                className={cn(
                  'h-9 min-w-9 rounded-full px-2 text-[12px] font-semibold',
                  index === active ? 'bg-mania text-white' : 'bg-black/5 text-[#1A100E]',
                )}
                aria-label={item.name}
                aria-pressed={index === active}
              >
                {item.index}
              </button>
            ))}
          </div>
          <p className="mt-4 hidden text-[12px] font-semibold uppercase tracking-[0.22em] text-[#1A100E]/50 lg:block">
            Scroll to explore
          </p>
        </div>

        <div
          className="relative flex min-h-[70svh] items-center overflow-hidden px-6 py-16 transition-colors duration-500 md:px-12 lg:min-h-0 lg:px-14"
          style={{ backgroundColor: pizza.color, color: pizza.ink }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={pizza.id}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="relative z-10 max-w-md"
            >
              <p className="font-display text-6xl leading-none md:text-7xl">{pizza.index}</p>
              <h3 className="mt-2 font-display text-[clamp(2.6rem,4.5vw,4.6rem)] leading-[0.86]">
                {pizza.kicker}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-relaxed opacity-80">{pizza.description}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {pizza.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-current/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <p className="rounded-full bg-white px-4 py-2 font-display text-3xl leading-none text-[#1A100E]">
                  {formatPrice(pizza.price)}
                </p>
                <AddButton
                  label="Add"
                  className={pizza.ink === '#FFFFFF' ? 'bg-white text-mania' : 'bg-[#1A100E] text-butter'}
                  item={pizza}
                />
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute -right-[18%] bottom-[-6%] w-[min(78%,460px)] md:-right-[8%] md:w-[min(62%,520px)]">
            <Image
              src={pizza.image}
              alt=""
              width={1200}
              height={1200}
              unoptimized
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
