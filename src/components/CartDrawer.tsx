'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { MagneticButton } from '@/components/react-bits/MagneticButton'
import { useOrder } from '@/components/OrderProvider'
import { formatPrice } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { getLenis, scrollToSelector } from '@/lib/scroll'

export function CartDrawer() {
  const { items, isOpen, closeCart, setQty, remove, subtotal, clear, count } = useOrder()
  const [placed, setPlaced] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!isOpen) return
    const lenis = getLenis()
    lenis?.stop()
    const previous = document.body.style.overflow
    if (!lenis) document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [closeCart, isOpen])

  useEffect(() => {
    if (!isOpen) setPlaced(false)
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Close order"
            className="fixed inset-0 z-[60] bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-title"
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-ink text-white shadow-[-24px_0_60px_rgba(0,0,0,0.35)]"
            initial={reduce ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduce ? undefined : { x: '100%' }}
            transition={{ duration: 0.38, ease: EASE }}
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">
                  Your tray
                </p>
                <h2 id="order-title" className="font-display text-4xl leading-none">
                  Order Now
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-sm"
              >
                Close
              </button>
            </div>

            {placed ? (
              <div className="flex flex-1 flex-col justify-between px-6 py-10">
                <div>
                  <p className="font-display text-5xl leading-[0.9]">The oven is lit.</p>
                  <p className="mt-4 max-w-xs text-white/70">
                    We will take it from here. Another slice is always one craving away.
                  </p>
                </div>
                <MagneticButton className="bg-mania text-white" onClick={closeCart}>
                  Keep browsing
                </MagneticButton>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5" data-lenis-prevent>
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col justify-center">
                      <p className="font-display text-4xl leading-none">Your tray is empty.</p>
                      <p className="mt-3 text-white/65">Pick a slice and it lands here.</p>
                      <button
                        type="button"
                        className="mt-8 w-fit text-[12px] font-semibold uppercase tracking-[0.16em] text-butter"
                        onClick={() => {
                          closeCart()
                          scrollToSelector('#menu')
                        }}
                      >
                        Browse the menu
                      </button>
                    </div>
                  ) : (
                    <ul className="space-y-5">
                      {items.map((item) => (
                        <li key={item.id} className="flex gap-4">
                          <Image
                            src={item.image}
                            alt=""
                            width={128}
                            height={128}
                            unoptimized
                            className="h-16 w-16 shrink-0 rounded-full object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <p className="font-semibold leading-tight">{item.name}</p>
                              <p className="font-display text-2xl leading-none">
                                {formatPrice(item.price * item.qty)}
                              </p>
                            </div>
                            <div className="mt-3 flex items-center gap-3">
                              <button
                                type="button"
                                className="grid h-8 w-8 place-items-center rounded-full border border-white/25"
                                aria-label={`Decrease ${item.name}`}
                                onClick={() => setQty(item.id, item.qty - 1)}
                              >
                                −
                              </button>
                              <span className="min-w-4 text-center text-sm">{item.qty}</span>
                              <button
                                type="button"
                                className="grid h-8 w-8 place-items-center rounded-full border border-white/25"
                                aria-label={`Increase ${item.name}`}
                                onClick={() => setQty(item.id, item.qty + 1)}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                className="ml-auto text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50"
                                onClick={() => remove(item.id)}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="border-t border-white/10 px-6 py-5">
                  <div className="mb-4 flex items-end justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                      {count} {count === 1 ? 'pie' : 'pies'}
                    </p>
                    <p className="font-display text-4xl leading-none">{formatPrice(subtotal)}</p>
                  </div>
                  <MagneticButton
                    className="w-full bg-mania text-white disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={items.length === 0}
                    onClick={() => {
                      clear()
                      setPlaced(true)
                    }}
                  >
                    Place order
                  </MagneticButton>
                </div>
              </>
            )}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
