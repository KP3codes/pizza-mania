'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

export type FloatItem = {
  src: string
  alt: string
  className: string
  depth: number
  size: number
  duration: number
  blur?: boolean
  delay?: number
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

export function FloatingIngredients({ items }: { items: FloatItem[] }) {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const onMove = (event: PointerEvent) => {
      const rect = layer.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      layer.querySelectorAll<HTMLElement>('[data-depth]').forEach((node) => {
        const depth = Number(node.dataset.depth) || 0
        node.style.transform = `translate3d(${(x * depth).toFixed(1)}px, ${(y * depth).toFixed(1)}px, 0)`
      })
    }

    layer.addEventListener('pointermove', onMove)
    return () => layer.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 z-[5]" aria-hidden>
      {items.map((item) => (
        <div key={item.src + item.className} data-depth={item.depth} className={`absolute ${item.className}`}>
          <div
            className="drift"
            style={{ animationDuration: `${item.duration}s`, animationDelay: `${item.delay ?? 0}s` }}
          >
            <Image
              src={item.src}
              alt=""
              width={item.size}
              height={item.size}
              unoptimized
              className={item.blur ? 'h-auto w-full blur-[1.5px]' : 'h-auto w-full'}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

const RINGS = [340, 520, 700, 900]

export function OrbitField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {RINGS.map((size, index) => (
        <div
          key={size}
          className="orbit-spin absolute left-1/2 top-[86%] rounded-full border border-white/30"
          style={{
            width: size,
            height: size,
            marginLeft: -size / 2,
            marginTop: -size / 2,
            animationDuration: `${26 + index * 8}s`,
            animationDirection: index % 2 === 0 ? 'normal' : 'reverse',
          }}
        >
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.85)]" />
        </div>
      ))}
    </div>
  )
}
