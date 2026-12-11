'use client'

import { useEffect, useRef } from 'react'
import { BlurText } from '@/components/react-bits/BlurText'
import { MagneticButton } from '@/components/react-bits/MagneticButton'
import { ShinyText } from '@/components/react-bits/ShinyText'
import { SplitText } from '@/components/react-bits/SplitText'
import { ParticleCanvas } from '@/components/ParticleCanvas'
import { StudioPizza } from '@/components/StudioPizza'
import { Topography } from '@/components/Topography'
import { gsap } from '@/lib/gsap'
import { scrollToSelector } from '@/lib/scroll'

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const pieRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const section = sectionRef.current
    const pie = pieRef.current
    if (!section || !pie) return

    const ctx = gsap.context(() => {
      gsap.to(pie, {
        yPercent: 10,
        rotate: 8,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative min-h-[100svh] overflow-hidden bg-mania text-white"
    >
      <Topography />
      <ParticleCanvas />
      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1500px] items-center gap-8 px-6 pb-16 pt-28 lg:grid-cols-2 lg:gap-6 lg:px-12">
        <div>
          <ShinyText
            text="WOOD-FIRED DAILY"
            className="text-[11px] font-semibold uppercase tracking-[0.34em]"
          />
          <h1 className="mt-4 font-display text-[clamp(5.4rem,15vw,11.5rem)] leading-[0.82] tracking-[-0.02em]">
            <span className="sr-only">Pizza Mania</span>
            <SplitText text="PIZZA" className="block" distressed />
            <SplitText text="MANIA" className="block" distressed />
          </h1>
          <p className="mt-6 max-w-xl text-[13px] font-semibold uppercase tracking-[0.28em] text-white/90 sm:text-sm">
            <BlurText text="Different slice, different mania" />
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <MagneticButton className="bg-white text-mania" onClick={() => scrollToSelector('#menu')}>
              See the menu
            </MagneticButton>
            <button
              type="button"
              onClick={() => scrollToSelector('#cravings')}
              className="rounded-full border border-white/45 px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.16em]"
            >
              Pick your cravings
            </button>
          </div>
        </div>
        <div className="relative">
          <div ref={pieRef} className="mx-auto w-[min(100%,580px)] will-change-transform">
            <StudioPizza
              src="/assets/pizza-margherita.webp"
              alt="Top-down Margherita pizza with basil and melted mozzarella"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  )
}
