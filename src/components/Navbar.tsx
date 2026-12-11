'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MagneticButton } from '@/components/react-bits/MagneticButton'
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
      const marker = window.scrollY + Math.min(window.innerHeight * 0.35, 280)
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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink text-white">
      <div className="relative mx-auto flex h-[72px] max-w-page items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#top"
          className="relative z-10 whitespace-nowrap font-display text-[1.35rem] leading-none tracking-[0.04em] sm:text-[1.65rem]"
          onClick={(event) => {
            event.preventDefault()
            go('#top')
          }}
        >
          PIZZA MANIA
        </a>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex"
          aria-label="Primary"
        >
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
              className={cn(
                'relative py-1 text-[11px] font-semibold tracking-[0.18em] transition-opacity',
                active === link.id ? 'text-white' : 'text-white/55 hover:text-white',
              )}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
              <span
                className={cn(
                  'absolute -bottom-1 left-0 h-px w-full origin-left bg-mania transition-transform duration-300',
                  active === link.id ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </a>
          ))}
        </nav>

        <div className="relative z-10 flex items-center justify-end gap-3">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center lg:hidden"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-5 flex-col gap-1.5">
              <span className="h-px w-full bg-white" />
              <span className="h-px w-full bg-white" />
              <span className="h-px w-3/4 bg-white" />
            </span>
          </button>
          <MagneticButton
            className="relative bg-mania px-4 py-2.5 text-[11px] text-white sm:px-5"
            onClick={openCart}
            ariaLabel={count > 0 ? `Order now, ${count} items` : undefined}
          >
            ORDER NOW
            {count > 0 ? (
              <span
                aria-hidden
                className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold tracking-normal text-mania"
              >
                {count}
              </span>
            ) : null}
          </MagneticButton>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="absolute inset-x-0 top-full border-b border-white/10 bg-ink px-6 py-4 lg:hidden"
            aria-label="Mobile"
          >
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="block py-3 font-display text-3xl tracking-wide"
                    onClick={(event) => {
                      event.preventDefault()
                      go(link.href)
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
