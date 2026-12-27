'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { navLinks, pizzas } from '@/lib/menu'
import { gsap } from '@/lib/gsap'
import { scrollToSelector } from '@/lib/scroll'

export function Finale() {
  const { index, setIndex } = useTheme()
  const { openDrawer } = useOrder()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(section.querySelectorAll('[data-finale-pie]'), {
          y: 28,
          opacity: 0,
          stagger: 0.05,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 72%' },
        })
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="finale" data-tone="dark" className="relative scroll-mt-24 overflow-hidden bg-[#140C0A] text-[#F5F0E8]">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--accent), transparent 70%)' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-24 h-80 w-80 rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--bg-deep), transparent 70%)' }}
      />
      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-6 pt-14 text-center md:px-10 md:pt-28">
        <p className="eyebrow text-[color:var(--accent)]">Grand Finale</p>
        <h2 className="headline mt-4 text-[clamp(2.4rem,8vw,4.5rem)] md:text-[72px]">
          Different Slice, Different Mania.
        </h2>
        <button
          type="button"
          className="btn-accent mt-8 inline-flex min-h-12 items-center rounded-full px-6 py-3 text-sm font-medium"
          onClick={() => openDrawer({ view: 'menu' })}
        >
          Order Now
        </button>
        <ul className="mt-12 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-6">
          {pizzas.map((pizza, pizzaIndex) => (
            <li key={pizza.id} data-finale-pie>
              <button
                type="button"
                aria-current={pizzaIndex === index ? 'true' : undefined}
                onClick={() => setIndex(pizzaIndex)}
                className="group w-full min-w-0"
              >
                <span
                  className="relative mx-auto block aspect-square w-full max-w-[108px] rounded-[22px] p-1"
                  style={
                    pizzaIndex === index
                      ? { outline: '2px solid var(--accent)', outlineOffset: '4px' }
                      : undefined
                  }
                >
                  <Image
                    src={pizza.image}
                    alt=""
                    width={240}
                    height={240}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </span>
                <span
                  className={
                    pizzaIndex === index
                      ? 'mt-3 block px-0.5 text-[10px] uppercase leading-tight tracking-[0.12em] text-[color:var(--accent)]'
                      : 'mt-3 block px-0.5 text-[10px] uppercase leading-tight tracking-[0.12em] text-[#F5F0E8]/75 group-hover:text-[#F5F0E8]'
                  }
                >
                  {pizza.giant}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <footer className="relative z-10 mt-10 border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 md:flex-row md:items-end md:justify-between md:px-10">
          <div className="text-left">
            <p className="font-serif text-2xl">Pizza Mania</p>
            <p className="mt-2 text-sm text-[#F5F0E8]/70">Different Slice, Different Mania.</p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm" aria-label="Footer">
            {navLinks.map((link) => (
              <a
                key={link.id}
                className="night-link inline-flex min-h-11 items-center"
                href={link.href}
                onClick={(event) => {
                  event.preventDefault()
                  scrollToSelector(link.href)
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="px-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-[11px] tracking-wide text-[#F5F0E8]/50 md:px-10 md:text-left">
          © {new Date().getFullYear()} Pizza Mania. Wood-fired daily.
        </p>
      </footer>
    </section>
  )
}
