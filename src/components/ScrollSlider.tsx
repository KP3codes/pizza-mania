'use client'

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { scrollToY } from '@/lib/scroll'

function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
}

export function ScrollSlider() {
  const { theme } = useTheme()
  const onDark = theme.scheme === 'dark'
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: number; startY: number; startScroll: number } | null>(null)

  useEffect(() => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return
    let raf = 0
    let lastH = -1

    const paint = () => {
      raf = 0
      const max = maxScroll()
      const trackH = track.clientHeight || 1
      const view = window.innerHeight
      const scrollH = Math.max(document.documentElement.scrollHeight, 1)
      const thumbH = Math.max(48, Math.min(trackH * 0.42, trackH * (view / scrollH)))
      if (Math.abs(thumbH - lastH) > 0.5) {
        lastH = thumbH
        thumb.style.height = `${thumbH}px`
      }
      const travel = Math.max(1, trackH - thumbH)
      const y = max <= 0 ? 0 : (window.scrollY / max) * travel
      thumb.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`
      const now = max <= 0 ? 0 : Math.round((window.scrollY / max) * 100)
      if (thumb.getAttribute('aria-valuenow') !== String(now)) thumb.setAttribute('aria-valuenow', String(now))
    }

    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(document.documentElement)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
    }
  }, [])

  const onThumbDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation()
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { id: event.pointerId, startY: event.clientY, startScroll: window.scrollY }
  }

  const onThumbMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!drag || event.pointerId !== drag.id || !track || !thumb) return
    const travel = Math.max(1, track.clientHeight - thumb.offsetHeight)
    const next = drag.startScroll + ((event.clientY - drag.startY) / travel) * maxScroll()
    scrollToY(next, true)
  }

  const onThumbUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null
  }

  const onTrackDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const thumb = thumbRef.current
    const track = trackRef.current
    if (!thumb || !track) return
    if (event.target === thumb || thumb.contains(event.target as Node)) return
    const rect = track.getBoundingClientRect()
    const travel = Math.max(1, rect.height - thumb.offsetHeight)
    const ratio = (event.clientY - rect.top - thumb.offsetHeight / 2) / travel
    scrollToY(Math.max(0, Math.min(1, ratio)) * maxScroll(), false)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const view = window.innerHeight
    const max = maxScroll()
    let next: number | null = null
    if (event.key === 'ArrowDown') next = window.scrollY + view * 0.1
    else if (event.key === 'ArrowUp') next = window.scrollY - view * 0.1
    else if (event.key === 'PageDown') next = window.scrollY + view * 0.85
    else if (event.key === 'PageUp') next = window.scrollY - view * 0.85
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = max
    if (next === null) return
    event.preventDefault()
    scrollToY(next, false)
  }

  return (
    <div
      className="pm-scrollbar fixed z-[46] w-4"
      style={{
        right: 8,
        top: '4.75rem',
        bottom: '1.15rem',
        ['--pm-track' as string]: onDark ? 'rgba(245,240,232,0.28)' : 'rgba(245,240,232,0.84)',
        ['--pm-thumb' as string]: theme.accent,
        ['--pm-line' as string]: onDark ? 'rgba(245,240,232,0.38)' : 'color-mix(in srgb, var(--ink) 20%, transparent)',
      }}
    >
      <div ref={trackRef} className="relative h-full w-full" onPointerDown={onTrackDown}>
        <div
          aria-hidden
          className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 rounded-full transition-colors duration-[600ms]"
          style={{ background: 'var(--pm-track)', boxShadow: '0 0 0 1px var(--pm-line)' }}
        />
        <div
          ref={thumbRef}
          role="scrollbar"
          tabIndex={0}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-label="Page position"
          aria-controls="page"
          onPointerDown={onThumbDown}
          onPointerMove={onThumbMove}
          onPointerUp={onThumbUp}
          onPointerCancel={onThumbUp}
          onKeyDown={onKeyDown}
          className="absolute left-0 top-0 w-4 cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-current active:cursor-grabbing"
          style={{ height: 48, transform: 'translate3d(0,0,0)' }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-full w-[8px] -translate-x-1/2 rounded-full transition-colors duration-[600ms]"
            style={{ background: 'var(--pm-thumb)', boxShadow: '0 0 0 1px var(--pm-line)' }}
          />
        </div>
      </div>
    </div>
  )
}
