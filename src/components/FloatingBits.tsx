'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
import type { FloatSpec } from '@/lib/menu'
import { ingredientSrc } from '@/lib/menu'

export type FloatItem = {
  src: string
  alt: string
  className: string
  depth: number
  size: number
  duration: number
  rot?: number
  delay?: number
  hideOnMobile?: boolean
}

export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mark = (paused: boolean) => el.classList.toggle('is-paused', paused)
    const observer = new IntersectionObserver(
      ([entry]) => mark(!entry?.isIntersecting || document.hidden),
      { threshold: 0.08 },
    )
    observer.observe(el)
    const onVisibility = () => {
      const rect = el.getBoundingClientRect()
      const visible = rect.bottom > 0 && rect.top < window.innerHeight
      mark(document.hidden || !visible)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return ref
}

export function HeroFloats({ specs }: { specs: FloatSpec[] }) {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches

    const nodes = Array.from(layer.querySelectorAll<HTMLElement>('[data-float]'))
    const state = nodes.map((node) => ({
      node,
      x: 0,
      y: 0,
      dragging: false,
      pointer: 0,
      startX: 0,
      startY: 0,
      originX: 0,
      originY: 0,
    }))

    const paint = (entry: (typeof state)[number], parallaxX = 0, parallaxY = 0) => {
      const rot = Number(entry.node.dataset.rot) || 0
      entry.node.style.transform = `translate3d(${(entry.x + parallaxX).toFixed(1)}px, ${(entry.y + parallaxY).toFixed(1)}px, 0) rotate(${rot}deg)`
    }

    let parallaxX = 0
    let parallaxY = 0

    const onMove = (event: PointerEvent) => {
      if (reduce || coarse) return
      const rect = layer.getBoundingClientRect()
      parallaxX = (event.clientX - rect.left) / rect.width - 0.5
      parallaxY = (event.clientY - rect.top) / rect.height - 0.5
      state.forEach((entry) => {
        if (entry.dragging) return
        const depth = Number(entry.node.dataset.depth) || 0
        paint(entry, parallaxX * depth, parallaxY * depth)
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      const node = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-float]')
      if (!node || reduce) return
      const entry = state.find((item) => item.node === node)
      if (!entry) return
      event.preventDefault()
      event.stopPropagation()
      gsap.killTweensOf(entry)
      node.setPointerCapture(event.pointerId)
      node.classList.add('is-grabbing')
      entry.dragging = true
      entry.pointer = event.pointerId
      entry.startX = event.clientX
      entry.startY = event.clientY
      entry.originX = entry.x
      entry.originY = entry.y
    }

    const onPointerMove = (event: PointerEvent) => {
      const entry = state.find((item) => item.dragging && item.pointer === event.pointerId)
      if (!entry) return
      entry.x = entry.originX + (event.clientX - entry.startX)
      entry.y = entry.originY + (event.clientY - entry.startY)
      paint(entry)
    }

    const release = (event: PointerEvent) => {
      const entry = state.find((item) => item.dragging && item.pointer === event.pointerId)
      if (!entry) return
      entry.dragging = false
      entry.node.classList.remove('is-grabbing')
      const depth = Number(entry.node.dataset.depth) || 0
      const targetX = coarse || reduce ? 0 : parallaxX * depth
      const targetY = coarse || reduce ? 0 : parallaxY * depth
      if (reduce) {
        entry.x = 0
        entry.y = 0
        paint(entry)
        return
      }
      gsap.to(entry, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        onUpdate: () => paint(entry, targetX, targetY),
      })
    }

    layer.addEventListener('pointermove', onMove)
    layer.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      state.forEach((entry) => gsap.killTweensOf(entry))
      layer.removeEventListener('pointermove', onMove)
      layer.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [specs])

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 z-[30]" aria-hidden>
      {specs.map((spec, index) => (
        <div
          key={`${spec.key}-${spec.x}-${spec.y}-${index}`}
          data-float-wrap=""
          className={`hero-float pointer-events-auto absolute max-lg:opacity-80 ${spec.hideOnMobile || Number.parseFloat(spec.y) > 20 ? 'hidden lg:block' : ''}`}
          style={{
            left: spec.x,
            top: spec.y,
            width: spec.size,
            height: spec.size,
            ['--float-y' as string]: spec.y,
          }}
        >
          <div className="rise-in h-full w-full" style={{ animationDelay: `${index * 40}ms` }}>
            <div className="idle-float h-full w-full" style={{ animationDuration: `${6.5 + (index % 4)}s` }}>
              <div
                data-float="true"
                data-depth={spec.depth}
                data-rot={spec.rot}
                className="h-full w-full touch-none will-change-transform max-lg:scale-[0.68]"
                style={{ transform: `rotate(${spec.rot}deg)` }}
              >
                <Image src={ingredientSrc[spec.key]} alt="" width={spec.size} height={spec.size} unoptimized className="h-full w-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function FloatingIngredients({ items }: { items: FloatItem[] }) {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches

    const nodes = Array.from(layer.querySelectorAll<HTMLElement>('[data-float]'))
    const state = nodes.map((node) => ({
      node,
      x: 0,
      y: 0,
      dragging: false,
      pointer: 0,
      startX: 0,
      startY: 0,
      originX: 0,
      originY: 0,
    }))

    const paint = (entry: (typeof state)[number], parallaxX = 0, parallaxY = 0) => {
      const rot = Number(entry.node.dataset.rot) || 0
      entry.node.style.transform = `translate3d(${(entry.x + parallaxX).toFixed(1)}px, ${(entry.y + parallaxY).toFixed(1)}px, 0) rotate(${rot}deg)`
    }

    let parallaxX = 0
    let parallaxY = 0

    const onMove = (event: PointerEvent) => {
      if (reduce || coarse) return
      const rect = layer.getBoundingClientRect()
      parallaxX = (event.clientX - rect.left) / rect.width - 0.5
      parallaxY = (event.clientY - rect.top) / rect.height - 0.5
      state.forEach((entry) => {
        if (entry.dragging) return
        const depth = Number(entry.node.dataset.depth) || 0
        paint(entry, parallaxX * depth, parallaxY * depth)
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      const node = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-float]')
      if (!node || reduce) return
      const entry = state.find((item) => item.node === node)
      if (!entry) return
      event.preventDefault()
      gsap.killTweensOf(entry)
      node.setPointerCapture(event.pointerId)
      node.classList.add('is-grabbing')
      entry.dragging = true
      entry.pointer = event.pointerId
      entry.startX = event.clientX
      entry.startY = event.clientY
      entry.originX = entry.x
      entry.originY = entry.y
    }

    const onPointerMove = (event: PointerEvent) => {
      const entry = state.find((item) => item.dragging && item.pointer === event.pointerId)
      if (!entry) return
      entry.x = entry.originX + (event.clientX - entry.startX)
      entry.y = entry.originY + (event.clientY - entry.startY)
      paint(entry)
    }

    const release = (event: PointerEvent) => {
      const entry = state.find((item) => item.dragging && item.pointer === event.pointerId)
      if (!entry) return
      entry.dragging = false
      entry.node.classList.remove('is-grabbing')
      const depth = Number(entry.node.dataset.depth) || 0
      const targetX = coarse || reduce ? 0 : parallaxX * depth
      const targetY = coarse || reduce ? 0 : parallaxY * depth
      if (reduce) {
        entry.x = 0
        entry.y = 0
        paint(entry)
        return
      }
      gsap.to(entry, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        onUpdate: () => paint(entry, targetX, targetY),
      })
    }

    layer.addEventListener('pointermove', onMove)
    layer.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      state.forEach((entry) => gsap.killTweensOf(entry))
      layer.removeEventListener('pointermove', onMove)
      layer.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [items])

  return (
    <div ref={layerRef} className="absolute inset-0 z-[5]" aria-hidden>
      {items.map((item, index) => (
        <div
          key={`${item.src}-${item.className}-${index}`}
          className={`absolute ${item.hideOnMobile ? 'hidden lg:block' : ''} ${item.className}`}
        >
          <div className="rise-in h-full w-full" style={{ animationDelay: `${item.delay ?? index * 40}ms` }}>
            <div
              className="idle-float h-full w-full"
              style={{ animationDuration: `${item.duration}s`, animationDelay: `${item.delay ?? 0}s` }}
            >
              <div
                data-float="true"
                data-depth={item.depth}
                data-rot={item.rot ?? 0}
                className="h-full w-full touch-none will-change-transform"
                style={{ transform: `rotate(${item.rot ?? 0}deg)` }}
              >
                <Image src={item.src} alt="" width={item.size} height={item.size} unoptimized className="h-auto w-full" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
