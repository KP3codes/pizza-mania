'use client'

import Image from 'next/image'
import { SplitText } from '@/components/react-bits/SplitText'
import { FloatingIngredients, usePauseOffscreen, type FloatItem } from '@/components/FloatingBits'

const FLOATS: FloatItem[] = [
  { src: '/assets/v2/ing-basil-1.webp', alt: '', className: 'left-[3%] top-[34%] w-12 md:left-[6%] md:top-[18%] md:w-24', depth: 18, size: 140, duration: 7.5 },
  { src: '/assets/v2/ing-basil-2.webp', alt: '', className: 'right-[6%] top-[8%] w-10 md:right-[8%] md:top-[14%] md:w-20', depth: 30, size: 120, duration: 9, blur: true, delay: 0.4 },
  { src: '/assets/v2/ing-tomato.webp', alt: '', className: 'left-[6%] top-[52%] w-12 md:left-[10%] md:top-[46%] md:w-[4.5rem]', depth: 14, size: 120, duration: 8.2, delay: 0.2 },
  { src: '/assets/v2/ing-chili.webp', alt: '', className: 'right-[8%] top-[46%] w-10 md:right-[12%] md:top-[40%] md:w-16', depth: 24, size: 100, duration: 6.8 },
  { src: '/assets/v2/ing-garlic.webp', alt: '', className: 'right-[22%] top-[9%] w-8 md:right-[18%] md:top-[22%] md:w-14', depth: 36, size: 90, duration: 10, blur: true, delay: 0.8 },
  { src: '/assets/v2/ing-mushroom.webp', alt: '', className: 'left-[14%] top-[40%] hidden w-12 md:block md:left-[18%] md:top-[30%] md:w-16', depth: 16, size: 110, duration: 8.8, delay: 0.3 },
  { src: '/assets/v2/ing-tomato-slice.webp', alt: '', className: 'right-[2%] top-[62%] w-12 md:right-[6%] md:top-[58%] md:w-24', depth: 12, size: 140, duration: 7.2, delay: 0.6 },
]

export function Hero() {
  const ref = usePauseOffscreen<HTMLElement>()

  return (
    <section ref={ref} id="top" className="relative h-[100svh] overflow-hidden bg-cocoa text-white">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,rgba(196,78,32,0.38),transparent_58%)]"
      />
      <FloatingIngredients items={FLOATS} />
      <h1 className="pointer-events-none absolute inset-x-0 top-[18%] z-20 px-4 text-center font-display text-[clamp(4.4rem,13vw,11.5rem)] leading-[0.82] tracking-[0.02em] text-white md:top-[16%] md:whitespace-nowrap">
        <span className="sr-only">Pizza Mania</span>
        <SplitText text="PIZZA MANIA" className="block" />
      </h1>
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 w-[148%] max-w-none -translate-x-1/2 translate-y-[34%] md:w-[min(118vw,1080px)] md:translate-y-[30%]">
        <Image
          src="/assets/v2/hero-margherita.webp"
          alt="Top-down Margherita pizza"
          width={1200}
          height={1200}
          priority
          unoptimized
          className="h-auto w-full"
        />
      </div>
    </section>
  )
}
