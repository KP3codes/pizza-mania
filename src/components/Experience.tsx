'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { FloatingIngredients, usePauseOffscreen, type FloatItem } from '@/components/FloatingBits'
import { useOrder } from '@/components/OrderProvider'
import { cappedDpr } from '@/lib/motion'
import type { VantaEffect } from 'vanta/dist/vanta.fog.min'

const FLOATS: FloatItem[] = [
  { src: '/assets/v2/ing-chili.webp', alt: '', className: 'left-[4%] top-[16%] w-12 md:w-16', depth: 10, size: 100, duration: 7, rot: -18 },
  { src: '/assets/v2/ing-chili.webp', alt: '', className: 'right-[5%] bottom-[12%] w-12 md:w-16', depth: 16, size: 90, duration: 7.4, rot: 14, delay: 0.4 },
  { src: '/assets/v2/ing-pepperoni.webp', alt: '', className: 'left-[6%] bottom-[10%] w-14 md:w-20', depth: 8, size: 120, duration: 6.8, rot: 8 },
]

export function Experience() {
  const sectionRef = usePauseOffscreen<HTMLElement>()
  const vantaRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const { openDrawer } = useOrder()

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

    const light = window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches
    if (!reduce && !light) {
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
            lowlightColor: 0x140c0a,
            baseColor: 0x1a100c,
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
    <section ref={sectionRef} id="experience" data-tone="dark" className="theme-night relative min-h-0 scroll-mt-24 overflow-hidden lg:min-h-[100svh]">
      <div ref={vantaRef} className="absolute inset-0 z-0 opacity-70" aria-hidden />
      <div className="hidden lg:block">
        <FloatingIngredients items={FLOATS} />
      </div>
      <div className="relative z-10 mx-auto grid min-h-0 max-w-page items-center gap-6 px-5 py-12 lg:min-h-[100svh] lg:grid-cols-2 lg:gap-10 lg:px-16 lg:py-24">
        <div>
          <p className="eyebrow text-[#F5F0E8]/70">The Experience</p>
          <h2 className="headline mt-4 max-w-xl text-[clamp(2.4rem,6vw,4.5rem)]">This is what cravings look like.</h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#F5F0E8]/75">
            Keep scrolling and pull the first slice. Golden mozzarella stretches, thins, and finally snaps.
          </p>
          <button
            type="button"
            className="btn-accent mt-6 inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium lg:mt-8"
            onClick={() => openDrawer({ view: 'menu' })}
          >
            Order Now
          </button>
        </div>
        <div className="relative mx-auto w-full max-w-[640px]">
          <video
            ref={videoRef}
            className="aspect-[1280/726] w-full rounded-[30px] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.38)]"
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
      <Image
        src="/assets/v2/ing-chili.webp"
        alt=""
        width={80}
        height={80}
        unoptimized
        className="pointer-events-none absolute right-[8%] top-[18%] z-[2] hidden w-12 opacity-80 lg:block"
      />
    </section>
  )
}
