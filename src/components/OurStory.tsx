'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useTheme } from '@/components/ThemeProvider'
import { storyStages } from '@/lib/menu'
import { gsap, ScrollTrigger } from '@/lib/gsap'

export function OurStory() {
  const { theme } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const [chapter, setChapter] = useState(0)
  const current = storyStages[chapter]

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const articles = Array.from(section.querySelectorAll<HTMLElement>('[data-chapter]'))
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (lineRef.current) {
          gsap.fromTo(
            lineRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              transformOrigin: 'top center',
              scrollTrigger: { trigger: section, start: 'top 60%', end: 'bottom 40%', scrub: true },
            },
          )
        }
      })
      if (lineRef.current && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(lineRef.current, { scaleY: 1 })
      }
      articles.forEach((article, index) => {
        ScrollTrigger.create({
          trigger: article,
          start: 'top 55%',
          end: 'bottom 45%',
          onToggle: (self) => {
            if (self.isActive) setChapter(index)
          },
        })
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="our-story"
      ref={sectionRef}
      data-tone={theme.scheme}
      className="theme-surface overflow-x-clip"
      style={{ color: theme.ink, backgroundColor: theme.bgLight }}
    >
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-16 md:px-10 lg:grid-cols-2 lg:gap-8 lg:py-0">
        <div className="min-w-0 lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)] lg:items-center">
          <div>
            <p className="eyebrow opacity-70">Our story</p>
            <h2 className="headline mt-4 max-w-md text-[clamp(2.15rem,7vw,3.5rem)] md:text-[56px]">
              Good pizza takes good things.
            </h2>
            <div key={current.id} className="rise-in relative mt-8 aspect-square w-40 sm:w-52">
              <Image
                src={current.image}
                alt={current.alt}
                width={1200}
                height={1200}
                unoptimized
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-4 text-sm uppercase tracking-[0.16em] opacity-80">
              {current.index} / 04
            </p>
          </div>
        </div>
        <div className="relative">
          <div
            ref={lineRef}
            aria-hidden
            className="absolute bottom-8 left-0 top-8 hidden w-px origin-top scale-y-0 bg-current opacity-30 lg:block"
          />
          {storyStages.map((item, index) => (
            <article
              key={item.id}
              data-chapter={index}
              className="flex min-h-[46svh] items-center pl-0 sm:min-h-[58svh] lg:min-h-[70vh] lg:pl-10"
            >
              <div className={index === chapter ? 'min-w-0 opacity-100' : 'min-w-0 opacity-40'}>
                <p className="eyebrow">{item.index}</p>
                <h3 className="mt-3 font-serif text-3xl font-normal sm:text-4xl">{item.title}</h3>
                <p className="mt-4 max-w-md text-base leading-relaxed opacity-80">{item.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
