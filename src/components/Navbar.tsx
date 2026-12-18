'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useOrder } from '@/components/OrderProvider'
import { navLinks } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

export function Navbar() {
  const { count, openCart } = useOrder()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const activeRef = useRef('')

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + Math.min(window.innerHeight * 0.4, 320)
      let next = ''
      let best = -1
      for (const link of navLinks) {
        const section = document.getElementById(link.id)
        if (!section) continue
        const top = section.offsetTop
        if (top <= marker && top >= best) {
          best = top
          next = link.id
        }
      }
      if (next !== activeRef.current) {
        activeRef.current = next
        setActive(next)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    scrollToSelector(href)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-5">
      <div className="pointer-events-auto flex w-full max-w-[920px] items-center gap-2 rounded-full bg-[#140e0c]/90 px-3 py-2 text-white shadow-[0_10px_40px_rgba(0,0,0,0.35)] md:gap-4 md:px-4">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault()
            go('#top')
          }}
          className="shrink-0 font-display text-[1.35rem] leading-none tracking-[0.04em] md:text-2xl"
        >
          PIZZA MANIA
        </a>
        <nav className="hidden flex-1 items-center justify-center gap-5 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
              className={cn(
                'text-[13px] font-medium tracking-wide',
                active === link.id ? 'text-white' : 'text-white/55 hover:text-white',
              )}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 lg:hidden"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-4 flex-col gap-1">
              <span className="h-px bg-white" />
              <span className="h-px bg-white" />
              <span className="h-px w-3/4 bg-white" />
            </span>
          </button>
          <button
            type="button"
            onClick={openCart}
            className="relative rounded-full bg-mania px-3 py-2 text-[12px] font-semibold text-white md:px-4"
            aria-label={count > 0 ? `Order now, ${count} items` : 'Order now'}
          >
            Order now
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-mania">
                {count}
              </span>
            ) : null}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="pointer-events-auto absolute left-3 right-3 top-[4.25rem] rounded-3xl bg-[#140e0c] px-5 py-3 lg:hidden"
            aria-label="Mobile"
          >
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="block py-2.5 font-display text-3xl tracking-wide"
                onClick={(event) => {
                  event.preventDefault()
                  go(link.href)
                }}
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
