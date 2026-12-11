'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { SplitText } from '@/components/react-bits/SplitText'
import { TiltCard } from '@/components/react-bits/TiltCard'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { storySteps } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { scrollToY } from '@/lib/scroll'
import { cn } from '@/lib/cn'

export function OurStory() {
  const rootRef = useRef<HTMLElement>(null)
  const indexRef = useRef(0)
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const step = storySteps[active]

  useEffect(() => {
    const motionQuery = window.matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)')
    if (motionQuery.matches) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const next = Math.min(
            storySteps.length - 1,
            Math.floor(self.progress * storySteps.length * 0.999),
          )
          if (next !== indexRef.current) {
            indexRef.current = next
            setActive(next)
          }
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  const choose = (index: number) => {
    const narrow = window.matchMedia('(max-width: 1023px)').matches
    if (narrow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      indexRef.current = index
      setActive(index)
      return
    }
    const root = rootRef.current
    if (!root) return
    const start = window.scrollY + root.getBoundingClientRect().top
    const distance = Math.max(root.offsetHeight - window.innerHeight, 0)
    const progress = (index + 0.45) / storySteps.length
    scrollToY(start + distance * progress)
  }

  return (
    <section ref={rootRef} id="our-story" className="story-track relative bg-white text-espresso">
      <div className="story-panel flex items-start lg:items-center">
        <div className="mx-auto grid w-full max-w-page items-center gap-12 px-6 pb-20 pt-28 lg:grid-cols-2 lg:px-16 lg:py-28">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.32em] text-mania">OUR STORY</p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(3.1rem,5.6vw,6rem)] leading-[0.86] text-ink">
              <span className="sr-only">Good pizza takes good things.</span>
              <SplitText text="GOOD PIZZA TAKES GOOD THINGS." splitType="words" distressed />
            </h2>
            <ol className="mt-10 space-y-3">
              {storySteps.map((item, index) => {
                const selected = index === active
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => choose(index)}
                      className={cn(
                        'flex w-full items-baseline gap-4 text-left transition-opacity',
                        selected ? 'opacity-100' : 'opacity-35 hover:opacity-70',
                      )}
                      aria-current={selected ? 'step' : undefined}
                    >
                      <span className="font-sans text-xs font-semibold tracking-[0.18em]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-[clamp(1.8rem,3vw,2.8rem)] leading-none">
                        {item.title}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <AnimatePresence mode="wait">
              <motion.p
                key={step.id}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="mt-8 max-w-md text-base leading-relaxed text-espresso/75"
              >
                {step.copy}
              </motion.p>
            </AnimatePresence>
          </div>

          <TiltCard className="mx-auto w-full max-w-[520px]">
            <div className="relative aspect-square overflow-hidden rounded-full shadow-[0_24px_50px_rgba(30,25,22,0.16)]">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={step.id}
                  className="absolute inset-0"
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <Image
                    src={step.image}
                    alt={step.alt}
                    width={960}
                    height={960}
                    unoptimized
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  )
}
