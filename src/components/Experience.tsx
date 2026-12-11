'use client'

import { useEffect, useRef } from 'react'
import { BlurText } from '@/components/react-bits/BlurText'
import { ShinyText } from '@/components/react-bits/ShinyText'
import { SplitText } from '@/components/react-bits/SplitText'
import { gsap } from '@/lib/gsap'
import { cappedDpr } from '@/lib/motion'
import type { VantaEffect } from 'vanta/dist/vanta.fog.min'

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null)
  const vantaRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const strandRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let effect: VantaEffect | null = null
    let paused = false
    let cancelled = false
    let loop: (() => void) | null = null
    let resizeObserver: ResizeObserver | null = null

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

    const playVideo = () => {
      if (reduce) return
      video.play().catch(() => undefined)
    }

    const pauseVideo = () => {
      video.pause()
    }

    const visible = () => {
      const rect = section.getBoundingClientRect()
      return rect.bottom > 0 && rect.top < window.innerHeight
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          playVideo()
          resumeVanta()
        } else {
          pauseVideo()
          pauseVanta()
        }
      },
      { threshold: 0.08 },
    )
    observer.observe(section)

    let ctx: ReturnType<typeof gsap.context> | undefined
    if (!reduce && frameRef.current && strandRef.current) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          frameRef.current,
          { y: 42, scale: 0.94 },
          {
            y: -28,
            scale: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
        gsap.fromTo(
          strandRef.current,
          { scaleX: 0.12 },
          {
            scaleX: 1,
            ease: 'none',
            force3D: true,
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: section,
              start: 'top 75%',
              end: 'center 40%',
              scrub: true,
            },
          },
        )
      }, section)
    }

    const host = vantaRef.current
    if (!reduce && host) {
      void (async () => {
        try {
          const THREE = await import('three')
          const mod = await import('vanta/dist/vanta.fog.min')
          if (cancelled) return
          const dpr = cappedDpr()
          const scale = Math.max(1, (window.devicePixelRatio || 1) / dpr)
          effect = mod.default({
            el: host,
            THREE,
            mouseControls: true,
            touchControls: false,
            gyroControls: false,
            minHeight: 200,
            minWidth: 200,
            highlightColor: 0x6e2e24,
            midtoneColor: 0x2a1714,
            lowlightColor: 0x100c0a,
            baseColor: 0x100c0a,
            blurFactor: 0.5,
            speed: 0.35,
            zoom: 0.65,
            scale,
            scaleMobile: Math.max(scale, 1.6),
          })
          effect.renderer?.setPixelRatio(dpr)
          const canvas = effect.renderer?.domElement
          const fillHost = () => {
            if (!canvas) return
            canvas.style.position = 'absolute'
            canvas.style.inset = '0'
            canvas.style.width = '100%'
            canvas.style.height = '100%'
            canvas.style.zIndex = '0'
            canvas.style.pointerEvents = 'none'
          }
          if (cancelled) {
            effect.destroy()
            return
          }
          const syncHost = () => {
            const height = section.offsetHeight
            const width = section.offsetWidth
            host.style.height = `${height}px`
            host.style.width = `${width}px`
            fillHost()
            if (canvas) {
              canvas.style.height = `${height}px`
              canvas.style.width = `${width}px`
            }
          }
          syncHost()
          resizeObserver = new ResizeObserver(syncHost)
          resizeObserver.observe(section)
          const original = effect.animationLoop.bind(effect)
          const wrapped = () => {
            if (paused || cancelled) return
            original()
          }
          effect.animationLoop = wrapped
          loop = wrapped
          if (!visible()) pauseVanta()
        } catch {
          effect = null
        }
      })()
    }

    const onVisibility = () => {
      if (document.hidden) {
        pauseVideo()
        pauseVanta()
        return
      }
      if (visible()) {
        playVideo()
        resumeVanta()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      ctx?.revert()
      pauseVideo()
      if (effect) {
        if (typeof effect.req === 'number') cancelAnimationFrame(effect.req)
        effect.destroy()
      }
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative min-h-[100svh] overflow-hidden bg-[#0b0302] text-white lg:h-[100svh]"
    >
      <div ref={vantaRef} className="absolute inset-0 z-0 h-full w-full" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_70%_45%,rgba(217,30,24,0.16),transparent_58%)]"
      />
      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-page items-center gap-12 px-6 py-28 lg:grid-cols-12 lg:px-16">
        <div className="lg:col-span-6">
          <ShinyText
            text="THE EXPERIENCE"
            className="text-[12px] font-semibold uppercase tracking-[0.32em]"
          />
          <h2 className="mt-4 max-w-xl font-display text-[clamp(3.2rem,6vw,6.4rem)] leading-[0.86]">
            <span className="sr-only">This is what cravings look like.</span>
            <SplitText text="THIS IS WHAT CRAVINGS LOOK LIKE." splitType="words" distressed />
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/75 md:text-lg">
            <BlurText text="Keep scrolling and pull the first slice. Golden mozzarella stretches, thins and finally snaps." />
          </p>
          <div
            ref={strandRef}
            className="mt-10 w-full max-w-xs origin-left scale-x-[0.12] space-y-2 will-change-transform motion-reduce:scale-x-100"
          >
            <span className="block h-px w-full bg-butter" />
            <span className="block h-px w-4/5 bg-butter/75" />
            <span className="block h-px w-3/5 bg-white/70" />
          </div>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/45">
            Scroll to pull
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto w-full max-w-[460px]">
            <div ref={frameRef} className="relative will-change-transform">
              <div className="cheese-mask">
              <video
                ref={videoRef}
                className="aspect-[720/912] w-full object-cover"
                muted
                loop
                playsInline
                poster="/assets/experience-cheese-pull.webp"
                preload="metadata"
                aria-label="A pepperoni slice lifted while mozzarella stretches and snaps"
              >
                <source src="/assets/experience-cheese-pull.mp4" type="video/mp4" />
              </video>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
