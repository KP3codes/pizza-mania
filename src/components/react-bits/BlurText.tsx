'use client'

import { useEffect, useRef } from 'react'

type BlurTextProps = {
  text: string
  className?: string
  delay?: number
}

export function BlurText({ text, className, delay = 55 }: BlurTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const words = Array.from(root.querySelectorAll<HTMLElement>('[data-word]'))
    const animations: Animation[] = []

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const play = () => {
      words.forEach((word, index) => {
        const animation = word.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 10px, 0)', filter: 'blur(6px)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)', filter: 'blur(0px)' },
          ],
          {
            duration: 680,
            delay: index * delay,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          },
        )
        animation.onfinish = () => {
          word.style.filter = 'none'
        }
        animations.push(animation)
      })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        play()
      },
      { threshold: 0.35 },
    )
    observer.observe(root)

    return () => {
      observer.disconnect()
      animations.forEach((animation) => animation.cancel())
    }
  }, [delay, text])

  const words = text.split(' ')

  return (
    <span ref={rootRef} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span data-word className="inline-block will-change-transform">
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}
