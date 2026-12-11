'use client'

import { MagneticButton } from '@/components/react-bits/MagneticButton'
import { navLinks } from '@/lib/menu'
import { scrollToSelector } from '@/lib/scroll'

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-page flex-col gap-12 px-6 py-16 md:flex-row md:items-end md:justify-between lg:px-16">
        <div>
          <p className="font-display text-6xl leading-none tracking-tight md:text-8xl">PIZZA MANIA</p>
          <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.28em] text-white/55">
            Different slice, different mania
          </p>
        </div>
        <nav className="flex flex-col gap-3" aria-label="Footer">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                scrollToSelector(link.href)
              }}
              className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <MagneticButton className="bg-mania text-white" onClick={() => scrollToSelector('#top')}>
          Back to top
        </MagneticButton>
      </div>
      <div className="mx-auto flex max-w-page items-center justify-between border-t border-white/10 px-6 py-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45 lg:px-16">
        <p>© {new Date().getFullYear()} Pizza Mania</p>
        <p>Wood-fired daily</p>
      </div>
    </footer>
  )
}
