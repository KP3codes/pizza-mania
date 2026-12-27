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
      const syncChapter = () => {
        const line = window.innerWidth < 1024 ? Math.min(280, window.innerHeight * 0.42) : window.innerHeight * 0.55
        let next = 0
        articles.forEach((article, index) => {
          if (article.getBoundingClientRect().top <= line) next = index
        })
        setChapter((prev) => (prev === next ? prev : next))
      }
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: syncChapter,
        onRefresh: syncChapter,
      })
      syncChapter()
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="our-story"
      ref={sectionRef}
      data-tone={theme.scheme}
      className="theme-surface scroll-mt-24 overflow-x-clip"
      style={{ color: theme.ink, backgroundColor: theme.bgLight }}
    >
      <div className="mx-auto grid max-w-6xl gap-4 px-5 py-12 md:px-10 lg:grid-cols-2 lg:gap-8 lg:py-0">
        <div className="sticky top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-10 -mx-5 px-5 py-2 lg:sticky lg:top-16 lg:z-auto lg:mx-0 lg:flex lg:h-[calc(100svh-4rem)] lg:items-center lg:px-0 lg:py-0" style={{ backgroundColor: theme.bgLight }}>
          <div>
            <p className="eyebrow opacity-70">Our story</p>
            <h2 className="headline mt-2 max-w-md text-[clamp(1.7rem,6.2vw,2.35rem)] lg:mt-4 lg:text-[clamp(2.15rem,7vw,3.5rem)] lg:text-[56px]">
              Good pizza takes good things.
            </h2>
            <div className="mt-3 flex items-center gap-3 lg:mt-8 lg:block">
              <div key={current.id} className="rise-in relative aspect-square w-16 shrink-0 lg:w-52">
                <Image
                  src={current.image}
                  alt={current.alt}
                  width={1200}
                  height={1200}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-sm uppercase tracking-[0.16em] opacity-80 lg:mt-4">
                {current.index} / 04
              </p>
            </div>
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
              className="flex min-h-0 items-center py-5 pl-0 sm:py-8 lg:min-h-[70vh] lg:py-0 lg:pl-10"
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
