'use client'

import { useEffect, useRef } from 'react'
import { AddButton } from '@/components/AddButton'
import { SplitText } from '@/components/react-bits/SplitText'
import { StudioPizza } from '@/components/StudioPizza'
import { gsap } from '@/lib/gsap'
import { formatPrice, menu, type MenuPizza } from '@/lib/menu'

function MenuPanel({ pizza }: { pizza: MenuPizza }) {
  const rootRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLParagraphElement>(null)
  const pieRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = rootRef.current
    const word = wordRef.current
    const pie = pieRef.current
    if (!root || !word || !pie) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        word,
        { xPercent: -7 },
        {
          xPercent: 7,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
      gsap.fromTo(
        pie,
        { y: 32, rotate: -8 },
        {
          y: -26,
          rotate: 9,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      id={pizza.id}
      className="relative flex min-h-[100svh] items-center overflow-hidden"
      style={{ background: pizza.background, color: pizza.foreground }}
    >
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden md:items-center">
        <p
          ref={wordRef}
          data-text={pizza.giant}
          aria-hidden
          className="mega-distress select-none whitespace-nowrap font-display leading-none tracking-tight will-change-transform max-md:translate-y-6"
          style={{ fontSize: 'clamp(6.5rem, 22vw, 20rem)', color: pizza.giantColor }}
        >
          {pizza.giant}
        </p>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-page items-center gap-10 px-6 py-28 lg:grid-cols-2 lg:px-16">
        <div>
          <p className="font-display text-7xl leading-none md:text-8xl">{pizza.index}</p>
          <h2 className="mt-3 max-w-xl font-display text-[clamp(3rem,5vw,5.4rem)] leading-[0.88]">
            <span className="sr-only">{pizza.kicker}</span>
            <SplitText text={pizza.kicker} splitType="words" distressed />
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed md:text-lg" style={{ color: pizza.muted }}>
            {pizza.description}
          </p>
          <div className="mt-8 h-px w-16 bg-current opacity-40" />
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <p className="font-display text-5xl leading-none">{formatPrice(pizza.price)}</p>
            <AddButton
              label="Add"
              className={pizza.buttonClass}
              item={{
                id: pizza.id,
                name: pizza.name,
                price: pizza.price,
                image: pizza.image,
              }}
            />
          </div>
        </div>
        <div className="relative">
          <div ref={pieRef} className="mx-auto w-[min(100%,520px)] will-change-transform">
            <StudioPizza src={pizza.image} alt={pizza.alt} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function MenuShowcase() {
  return (
    <div id="menu">
      {menu.map((pizza) => (
        <MenuPanel key={pizza.id} pizza={pizza} />
      ))}
    </div>
  )
}
