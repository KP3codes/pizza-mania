'use client'

import { mixHex } from '@/lib/theme'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'

export type WipeOpts = {
  from: string
  to: string
  dir: 1 | -1
  signature: boolean
  onCover: () => void
}

export type WipeHandle = {
  play: (opts: WipeOpts) => Promise<void>
}

function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}

export const LiquidWipe = forwardRef<WipeHandle>(function LiquidWipe(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const [playing, setPlaying] = useState(false)

  useImperativeHandle(ref, () => ({
    play(opts) {
      cancelRef.current?.()
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d', { alpha: true })
      if (!canvas || !ctx) {
        opts.onCover()
        return Promise.resolve()
      }

      setPlaying(true)
      canvas.hidden = false
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w
      canvas.height = h

      return new Promise((resolve) => {
        const start = performance.now()
        const duration = opts.signature ? 1680 : 1380
        let covered = false
        let raf = 0

        const finish = () => {
          cancelAnimationFrame(raf)
          canvas.width = 1
          canvas.height = 1
          canvas.hidden = true
          setPlaying(false)
          resolve()
        }
        const frame = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const time = now / 1000
          try {
            draw(ctx, w, h, t, time, opts)
          } catch {
            finish()
            return
          }
          if (!covered && t >= 0.4) {
            covered = true
            opts.onCover()
          }
          if (t < 1) raf = requestAnimationFrame(frame)
          else finish()
        }

        cancelRef.current = finish
        raf = requestAnimationFrame(frame)
      })
    },
  }))

  return (
    <canvas
      ref={canvasRef}
      hidden={!playing}
      data-liquid-wipe=""
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
      aria-hidden
    />
  )
})

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, time: number, opts: WipeOpts) {
  const amp = opts.signature ? 36 : 18
  const span = Math.max(w, h)
  let back = 0
  let front = 0

  if (t < 0.42) {
    const u = ease(t / 0.42)
    back = -span + u * (span - 24)
    front = -48 + u * (w + 90)
  } else if (t < 0.58) {
    const u = (t - 0.42) / 0.16
    back = -28 - Math.sin(u * Math.PI) * 16
    front = w + 48 + Math.sin(u * Math.PI * 2) * 18
  } else {
    const u = ease((t - 0.58) / 0.42)
    back = -28 + u * (w + span)
    front = w + 48 + u * (span * 0.8)
  }

  const col = mixHex(opts.from, opts.to, opts.signature ? ease(t) : 0.78)

  ctx.clearRect(0, 0, w, h)
  ctx.save()
  if (opts.dir < 0) {
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
  }

  ctx.beginPath()
  for (let y = 0; y <= h; y += 7) {
    const wobble = Math.sin(y * 0.018 + time * 3.1) * amp + Math.sin(y * 0.047 - time * 4.4) * amp * 0.42
    const x = front + wobble
    if (y === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  for (let y = h; y >= 0; y -= 7) {
    const wobble = Math.sin(y * 0.02 - time * 2.6) * amp * 0.85 + Math.sin(y * 0.041 + time * 3) * amp * 0.3
    ctx.lineTo(back + wobble, y)
  }
  ctx.closePath()

  const gradient = ctx.createLinearGradient(Math.min(back, front), 0, Math.max(back, front), 0)
  gradient.addColorStop(0, col)
  gradient.addColorStop(1, mixHex(col, '#ffffff', opts.signature ? 0.14 : 0.2))
  ctx.fillStyle = gradient
  ctx.fill()

  if (t < 0.48 || t > 0.6) {
    ctx.globalAlpha = 0.85
    const drops = opts.signature ? 16 : 9
    for (let i = 0; i < drops; i += 1) {
      const y = ((i + 0.5) / drops) * h
      const wobble = Math.sin(y * 0.03 + time * 6 + i) * 22
      const x = front + 16 + wobble
      const radius = 2.5 + (i % 4) * 1.7
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  ctx.restore()
}
