'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { SplitText } from '@/components/react-bits/SplitText'
import { FloatingIngredients, usePauseOffscreen, type FloatItem } from '@/components/FloatingBits'
import { cappedDpr } from '@/lib/motion'
import type { VantaEffect } from 'vanta/dist/vanta.fog.min'

const FLOATS: FloatItem[] = [
  { src: '/assets/v2/ing-chili.webp', alt: '', className: 'left-[3%] top-[14%] w-12 md:w-16', depth: 10, size: 100, duration: 7 },
  { src: '/assets/v2/ing-chili.webp', alt: '', className: 'right-[4%] bottom-[10%] w-12 md:w-16', depth: 16, size: 90, duration: 9, delay: 0.5 },
  { src: '/assets/v2/ing-pepperoni.webp', alt: '', className: 'left-[4%] bottom-[8%] w-14 md:w-20', depth: 8, size: 120, duration: 8.4 },
]

export function Experience() {
  const sectionRef = usePauseOffscreen<HTMLElement>()
  const vantaRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    const host = vantaRef.current
    if (!section || !video || !host) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let effect: VantaEffect | null = null
    let paused = true
    let cancelled = false
    let loop: (() => void) | null = null
    let resizeObserver: ResizeObserver | null = null

    const play = () => {
      if (reduce) return
      video.play().catch(() => undefined)
    }
    const pauseVideo = () => video.pause()

    const pauseVanta = () => {
      if (!effect || paused) return
      paused = true
      if (typeof effect.req === 'number') cancelAnimationFrame(effect.req)
    }
    const resumeVanta = () => {
      if (!effect || !paused) return
      paused = false
      loop?.()
    }

    const visible = () => {
      const rect = section.getBoundingClientRect()
      return rect.bottom > 0 && rect.top < window.innerHeight
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          play()
          resumeVanta()
        } else {
          pauseVideo()
          pauseVanta()
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(section)

    if (!reduce) {
      void (async () => {
        try {
          const THREE = await import('three')
          const mod = await import('vanta/dist/vanta.fog.min')
          if (cancelled) return
          const dpr = cappedDpr()
          effect = mod.default({
            el: host,
            THREE,
            mouseControls: true,
            touchControls: false,
            gyroControls: false,
            highlightColor: 0x6a3024,
            midtoneColor: 0x3a2218,
            lowlightColor: 0x1a100c,
            baseColor: 0x2a1a14,
            blurFactor: 0.45,
            speed: 0.3,
            zoom: 0.55,
            scale: Math.max(1, (window.devicePixelRatio || 1) / dpr),
            scaleMobile: 2,
          })
          const canvas = effect.renderer?.domElement
          const fit = () => {
            if (!canvas) return
            canvas.style.position = 'absolute'
            canvas.style.inset = '0'
            canvas.style.width = '100%'
            canvas.style.height = '100%'
            canvas.style.pointerEvents = 'none'
          }
          fit()
          resizeObserver = new ResizeObserver(fit)
          resizeObserver.observe(host)
          const original = effect.animationLoop.bind(effect)
          const wrapped = () => {
            if (paused || cancelled) return
            original()
          }
          effect.animationLoop = wrapped
          loop = wrapped
          paused = false
          if (!visible()) pauseVanta()
        } catch {
          effect = null
        }
      })()
    }

    return () => {
      cancelled = true
      observer.disconnect()
      resizeObserver?.disconnect()
      pauseVideo()
      if (effect) {
        if (typeof effect.req === 'number') cancelAnimationFrame(effect.req)
        effect.destroy()
      }
    }
  }, [sectionRef])

  return (
    <section ref={sectionRef} id="experience" className="relative min-h-[100svh] overflow-hidden bg-cocoa text-white">
      <div ref={vantaRef} className="absolute inset-0 z-0" aria-hidden />
      <FloatingIngredients items={FLOATS} />
      <Image
        src="/assets/v2/hero-margherita.webp"
        alt=""
        width={360}
        height={360}
        unoptimized
        className="pointer-events-none absolute bottom-[4%] left-[-2%] z-[1] hidden w-32 -rotate-12 opacity-90 lg:block"
      />
      <Image
        src="/assets/v2/hero-inferno.webp"
        alt=""
        width={280}
        height={280}
        unoptimized
        className="pointer-events-none absolute right-[3%] top-[18%] z-[1] hidden w-24 rotate-6 opacity-90 xl:block"
      />
      <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-page items-center gap-10 px-6 py-28 lg:grid-cols-2 lg:px-16">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.32em] text-white/70">The Experience</p>
          <h2 className="mt-3 max-w-xl font-display text-[clamp(3.2rem,6vw,6.2rem)] leading-[0.84]">
            <span className="sr-only">This is what cravings look like.</span>
            <SplitText text="THIS IS WHAT CRAVINGS LOOK LIKE." splitType="words" />
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/75">
            Keep scrolling and pull the first slice. Golden mozzarella stretches, thins and finally snaps.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[640px]">
          <video
            ref={videoRef}
            className="aspect-[1280/726] w-full rounded-[1.5rem] object-cover"
            muted
            loop
            playsInline
            poster="/assets/v2/experience-cheese-pull-poster.jpg"
            preload="metadata"
            aria-label="A pepperoni slice lifted while mozzarella stretches"
          >
            <source src="/assets/v2/experience-cheese-pull.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </section>
  )
}
