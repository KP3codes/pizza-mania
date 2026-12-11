'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

type MagneticButtonProps = {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  ariaLabel?: string
  disabled?: boolean
}

export function MagneticButton({
  children,
  className,
  onClick,
  type = 'button',
  ariaLabel,
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduce || coarse) return

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      const x = Math.max(-14, Math.min(14, dx * 0.28))
      const y = Math.max(-10, Math.min(10, dy * 0.35))
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    const onLeave = () => {
      el.style.transform = 'translate3d(0, 0, 0)'
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] transition-transform duration-200 ease-out will-change-transform hover:opacity-90 active:opacity-80',
        className,
      )}
    >
      {children}
    </button>
  )
}
