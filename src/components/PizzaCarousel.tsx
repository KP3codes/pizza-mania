'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { OrbitField, usePauseOffscreen } from '@/components/FloatingBits'
import { formatPrice, pizzas } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

export function PizzaCarousel() {
  const ref = usePauseOffscreen<HTMLElement>()
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
  const pizza = pizzas[index]
  const inkDark = pizza.ink !== '#FFFFFF'

  const step = (dir: number) => {
    setIndex((current) => (current + dir + pizzas.length) % pizzas.length)
  }

  return (
    <section
      ref={ref}
      className="relative h-[100svh] overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: pizza.color, color: pizza.ink }}
      aria-roledescription="carousel"
      aria-label="Pizza slides"
    >
      <OrbitField />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[78%] h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(255,255,255,0.14),transparent_72%)]"
      />

      <button
        type="button"
        onClick={() => scrollToSelector('#menu')}
        className={cn(
          'absolute right-4 top-24 z-30 rounded-full px-4 py-2 text-[12px] font-semibold md:right-8 md:top-28',
          inkDark ? 'bg-[#1A100E] text-white' : 'bg-white/15 text-white ring-1 ring-white/30',
        )}
      >
        Explore menu
      </button>

      <button
        type="button"
        aria-label="Previous pizza"
        onClick={() => step(-1)}
        className="absolute left-3 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-current/40 bg-black/10 md:left-8 md:h-14 md:w-14"
      >
        <span aria-hidden className="text-xl">
          ←
        </span>
      </button>
      <button
        type="button"
        aria-label="Next pizza"
        onClick={() => step(1)}
        className="absolute right-3 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-current/40 bg-black/10 md:right-24 md:h-14 md:w-14"
      >
        <span aria-hidden className="text-xl">
          →
        </span>
      </button>

      <div className="absolute right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        {pizzas.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.name}
            onClick={() => setIndex(itemIndex)}
            className={cn(
              'h-11 w-11 overflow-hidden rounded-full ring-2',
              itemIndex === index ? 'ring-white' : 'ring-white/25',
            )}
          >
            <Image src={item.image} alt="" width={88} height={88} unoptimized className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 w-[min(88vw,760px)] -translate-x-1/2 translate-y-[22%]">
        <div className="relative aspect-square w-full">
          <AnimatePresence initial={false}>
            <motion.div
              key={pizza.id}
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, rotate: -26, scale: 0.94 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, rotate: 22, scale: 0.96 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <Image
                src={pizza.image}
                alt={pizza.alt}
                width={1200}
                height={1200}
                unoptimized
                priority={index === 0}
                className="h-full w-full object-contain"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <p className="sr-only">
        {pizza.kicker}, {formatPrice(pizza.price)}
      </p>
    </section>
  )
}
