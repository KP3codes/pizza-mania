'use client'

import Image from 'next/image'
import { storyStages } from '@/lib/menu'
import { scrollToY } from '@/lib/scroll'
import { usePinnedIndex } from '@/lib/usePinnedIndex'
import { cn } from '@/lib/cn'

export function OurStory() {
  const { rootRef, active, setActive } = usePinnedIndex(storyStages.length)
  const stage = storyStages[active]

  const choose = (index: number) => {
    const root = rootRef.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(index)
      return
    }
    const start = window.scrollY + root.getBoundingClientRect().top
    const distance = Math.max(root.offsetHeight - window.innerHeight, 0)
    scrollToY(start + distance * ((index + 0.45) / storyStages.length))
  }

  return (
    <section
      ref={rootRef}
      id="our-story"
      className="pin-track relative bg-cream text-[#1A100E]"
      style={{ ['--pin-height' as string]: '420svh' }}
    >
      <div className="pin-panel mx-auto grid max-w-page items-center gap-8 overflow-hidden px-6 py-28 lg:grid-cols-2 lg:px-16">
        <div>
          <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-none text-mania">
            GOOD PIZZA TAKES GOOD THINGS.
          </p>
          <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-[#1A100E]/50">
            {stage.index} / 04
          </p>
          <h2 className="mt-2 font-display text-[clamp(3.4rem,7vw,6.5rem)] leading-[0.84]">{stage.title}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-[#1A100E]/75">{stage.copy}</p>
          <div className="mt-8 flex max-w-sm gap-2">
            {storyStages.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10"
                aria-label={item.title}
                onClick={() => choose(index)}
              >
                <span
                  className={cn(
                    'block h-full origin-left bg-[#1A100E] transition-transform duration-500',
                    index <= active ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-[min(92vw,520px)]">
          {storyStages.map((item, index) => (
            <Image
              key={item.id}
              src={item.image}
              alt={index === active ? item.alt : ''}
              width={1200}
              height={1200}
              unoptimized
              className={cn(
                'absolute inset-0 h-full w-full object-contain transition-opacity duration-500',
                index === active ? 'opacity-100' : 'opacity-0',
              )}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
