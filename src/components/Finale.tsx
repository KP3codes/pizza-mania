'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { navLinks, pizzas } from '@/lib/menu'
import { gsap } from '@/lib/gsap'
import { scrollToSelector } from '@/lib/scroll'

const HOURS = [
  { days: 'Mon–Thu', time: '11:30–21:30', open: 11 * 60 + 30, close: 21 * 60 + 30 },
  { days: 'Fri–Sat', time: '11:30–23:00', open: 11 * 60 + 30, close: 23 * 60 },
  { days: 'Sun', time: '12:00–21:00', open: 12 * 60, close: 21 * 60 },
] as const

function hoursFor(day: number) {
  if (day === 0) return HOURS[2]
  if (day === 5 || day === 6) return HOURS[1]
  return HOURS[0]
}

function VisitUs() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])

  const minutes = now ? now.getHours() * 60 + now.getMinutes() : null
  const today = now ? hoursFor(now.getDay()) : null
  const open = minutes !== null && today !== null && minutes >= today.open && minutes < today.close

  return (
    <div className="relative z-10 mx-auto mt-12 grid max-w-6xl gap-6 px-5 text-left md:grid-cols-[1.05fr_0.95fr] md:px-10">
      <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="eyebrow text-[color:var(--accent)]">Visit us</p>
          <span className="inline-flex min-h-8 items-center rounded-full border border-white/15 px-3 text-[11px] font-medium tracking-wide">
            {now ? (open ? 'Open now · Wood-fired oven' : 'Closed · Oven rests') : 'Wood-fired oven'}
          </span>
        </div>
        <h3 className="mt-3 font-serif text-3xl leading-none">Store hours and the corner oven.</h3>
        <dl className="mt-5 grid gap-2 text-sm">
          {HOURS.map((row) => (
            <div key={row.days} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-2">
              <dt>{row.days}</dt>
              <dd className="tabular-nums text-[#F5F0E8]/75">{row.time}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm leading-relaxed text-[#F5F0E8]/80">
          184 Mercer Street
          <br />
          Mercer Market, New York
        </p>
        <p className="mt-3 text-sm text-[#F5F0E8]/70">
          <a className="night-link inline-flex min-h-11 items-center" href="tel:+12125550184">
            (212) 555-0184
          </a>
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#F5F0E8]/65">Pickup at the counter. Delivery within the neighborhood until close.</p>
      </div>
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1412]">
        <NeighborhoodMap />
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <p className="text-sm text-[#F5F0E8]/75">Pizza Mania · Mercer Market</p>
          <a
            className="btn-accent inline-flex min-h-11 items-center rounded-full px-4 text-[13px] font-medium"
            href="https://www.google.com/maps/search/?api=1&query=184+Mercer+Street+New+York"
            target="_blank"
            rel="noreferrer"
          >
            Get Directions
          </a>
        </div>
      </div>
    </div>
  )
}

function NeighborhoodMap() {
  return (
    <svg viewBox="0 0 420 260" className="block h-auto w-full" role="img" aria-label="Illustrated map of Pizza Mania on Mercer Street">
      <rect width="420" height="260" fill="#241816" />
      <path d="M0 78h420M0 168h420M92 0v260M214 0v260M328 0v260" stroke="#F5F0E8" strokeOpacity="0.16" strokeWidth="10" />
      <path d="M0 78h420M0 168h420M92 0v260M214 0v260M328 0v260" stroke="#F5F0E8" strokeOpacity="0.28" strokeWidth="1.5" />
      <rect x="112" y="96" width="82" height="54" rx="8" fill="#3A2A24" />
      <rect x="236" y="28" width="72" height="36" rx="8" fill="#3A2A24" />
      <rect x="28" y="186" width="48" height="42" rx="8" fill="#3A2A24" />
      <text x="118" y="70" fill="#F5F0E8" fillOpacity="0.55" fontSize="11">
        Prince
      </text>
      <text x="228" y="148" fill="#F5F0E8" fillOpacity="0.55" fontSize="11">
        Mercer
      </text>
      <text x="336" y="200" fill="#F5F0E8" fillOpacity="0.55" fontSize="11">
        Broadway
      </text>
      <circle cx="214" cy="168" r="16" fill="var(--accent)" />
      <circle cx="214" cy="168" r="6" fill="#140C0A" />
      <text x="236" y="173" fill="#F5F0E8" fontSize="13">
        Pizza Mania
      </text>
    </svg>
  )
}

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
      <VisitUs />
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
