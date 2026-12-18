'use client'

import { navLinks } from '@/lib/menu'
import { scrollToSelector } from '@/lib/scroll'

export function Footer() {
  return (
    <footer className="bg-[#140e0c] text-white">
      <div className="mx-auto flex max-w-page flex-col gap-10 px-6 py-16 md:flex-row md:items-end md:justify-between lg:px-16">
        <div>
          <p className="font-display text-6xl leading-none md:text-8xl">PIZZA MANIA</p>
          <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.28em] text-white/50">
            Different slice, different mania
          </p>
        </div>
        <nav className="flex flex-col gap-2" aria-label="Footer">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                scrollToSelector(link.href)
              }}
              className="text-sm font-medium text-white/70 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => scrollToSelector('#top')}
          className="w-fit rounded-full bg-mania px-5 py-3 text-[12px] font-semibold"
        >
          Back to top
        </button>
      </div>
      <div className="mx-auto flex max-w-page items-center justify-between border-t border-white/10 px-6 py-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40 lg:px-16">
        <p>© {new Date().getFullYear()} Pizza Mania</p>
        <p>Wood-fired daily</p>
      </div>
    </footer>
  )
}
