'use client'

import { useEffect, useRef } from 'react'
import { cappedDpr } from '@/lib/motion'

type Kind = 'basil' | 'chili' | 'ember'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vr: number
  kind: Kind
  alpha: number
}

const COUNT = 16

function drawParticle(ctx: CanvasRenderingContext2D, particle: Particle) {
  ctx.save()
  ctx.translate(particle.x, particle.y)
  ctx.rotate(particle.rot)
  ctx.globalAlpha = particle.alpha

  if (particle.kind === 'basil') {
    ctx.fillStyle = '#1c6b3c'
    ctx.beginPath()
    ctx.ellipse(0, 0, particle.size * 0.42, particle.size, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(8, 40, 20, 0.55)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, -particle.size * 0.75)
    ctx.lineTo(0, particle.size * 0.75)
    ctx.stroke()
  } else if (particle.kind === 'chili') {
    ctx.fillStyle = '#6d120c'
    ctx.beginPath()
    ctx.ellipse(0, 0, particle.size * 0.28, particle.size * 0.62, 0.5, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillStyle = '#ffd7a1'
    ctx.beginPath()
    ctx.arc(0, 0, particle.size * 0.28, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

export function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const particles: Particle[] = []
    let frame = 0
    let running = false
    const dpr = cappedDpr()
    const kinds: Kind[] = ['basil', 'basil', 'basil', 'chili', 'ember', 'ember']

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const { width, height } = parent.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const seed = () => {
      particles.length = 0
      const { width, height } = canvas.getBoundingClientRect()
      for (let index = 0; index < COUNT; index += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.12 - Math.random() * 0.28,
          size: 8 + Math.random() * 9,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.008,
          kind: kinds[index % kinds.length],
          alpha: 0.28 + Math.random() * 0.38,
        })
      }
    }

    const tick = () => {
      if (!running) return
      const { width, height } = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, width, height)
      for (const particle of particles) {
        particle.x += particle.vx
        particle.y += particle.vy
        particle.rot += particle.vr
        if (particle.y < -30) particle.y = height + 16
        if (particle.x < -30) particle.x = width + 16
        if (particle.x > width + 30) particle.x = -16
        drawParticle(ctx, particle)
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(tick)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    resize()
    seed()

    const onResize = () => resize()
    window.addEventListener('resize', onResize)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start()
        else stop()
      },
      { threshold: 0.05 },
    )
    observer.observe(canvas)

    const onVisibility = () => {
      if (document.hidden) {
        stop()
        return
      }
      const rect = canvas.getBoundingClientRect()
      const visible = rect.bottom > 0 && rect.top < window.innerHeight
      if (visible) start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
      aria-hidden
    />
  )
}
