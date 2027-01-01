'use client'

import Image from 'next/image'
import { useOrder } from '@/components/OrderProvider'
import { ExtraPhoto } from '@/components/ExtraPhoto'
import { pairingById, pairings, pizzas, formatPrice, type DietTag, type Pairing } from '@/lib/menu'
import {
  CRUSTS,
  EXTRAS,
  HEATS,
  PICKUP_SLOTS,
  PAYMENTS,
  SIZES,
  cartCount,
  defaultOptions,
  findActiveOrder,
  formatMoney,
  formatOrderWhen,
  isContact,
  itemHeadline,
  lineTotal,
  optionSummary,
  qtyForPizza,
  suggestedPairing,
  trackSnapshot,
  unitPrice,
  type CartItem,
  type CheckoutDetails,
  type ExtraId,
  type Fulfillment,
  type DietFilter,
  type MenuFilter,
  type OrderView,
  type PaymentMethod,
  type PickupSlot,
  type PizzaOptions,
  type PlacedOrder,
} from '@/lib/order'
import { cn } from '@/lib/cn'
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
const CARD = 'order-card transition-colors duration-300'
const CHIP = 'order-chip transition-colors duration-300'
const CHIP_ON = 'order-chip-on transition-colors duration-300'
const BTN = 'order-btn transition-colors duration-300'
const MUTED = 'order-muted'
const VIEW_RANK: Record<OrderView, number> = {
  menu: 0,
  customize: 1,
  bag: 2,
  checkout: 3,
  confirm: 4,
  orders: 5,
}

export function OrderDrawer() {
  const order = useOrder()
  const { open, closeDrawer, view } = order
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const prevView = useRef<OrderView>(view)
  const titleId = useId()
  const [entered, setEntered] = useState(false)
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const customizePizza = pizzas.find((item) => item.id === order.customizePizzaId) ?? null
  const editingItem = order.items.find((item) => item.id === order.editingItemId) ?? null
  const customizingCustom = order.customizePizzaId === 'custom' || editingItem?.custom === true
  const [customizeOptions, setCustomizeOptions] = useState<PizzaOptions>(() => defaultOptions())
  const [customizeQty, setCustomizeQty] = useState(1)
  const [placing, setPlacing] = useState(false)
  const [footerReady, setFooterReady] = useState(true)
  const [footerView, setFooterView] = useState(view)
  const checkoutFormId = 'order-checkout-form'

  if (footerView !== view) {
    setFooterView(view)
    setFooterReady(false)
  }

  useEffect(() => {
    if (!open) {
      setEntered(false)
      return
    }
    lastFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => setEntered(true))
    const previous = {
      overflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
    }
    document.documentElement.classList.add('order-lock')
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.dataset.orderOpen = '1'
    window.dispatchEvent(new CustomEvent('pm-lenis', { detail: 'stop' }))
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 30)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDrawer()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => !node.hasAttribute('disabled') && node.tabIndex !== -1 && node.offsetParent !== null,
      )
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    const viewport = window.visualViewport
    const panel = panelRef.current
    const syncViewport = () => {
      if (!panel || !viewport) return
      panel.style.height = `${Math.round(viewport.height)}px`
      panel.style.top = `${Math.round(viewport.offsetTop)}px`
      panel.style.bottom = 'auto'
    }
    syncViewport()
    viewport?.addEventListener('resize', syncViewport)
    viewport?.addEventListener('scroll', syncViewport)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
      viewport?.removeEventListener('resize', syncViewport)
      viewport?.removeEventListener('scroll', syncViewport)
      if (panel) {
        panel.style.height = ''
        panel.style.top = ''
        panel.style.bottom = ''
      }
      document.documentElement.classList.remove('order-lock')
      document.documentElement.style.overflow = previous.htmlOverflow
      document.body.style.overflow = previous.overflow
      delete document.body.dataset.orderOpen
      if (document.body.dataset.intro !== 'on') {
        window.dispatchEvent(new CustomEvent('pm-lenis', { detail: 'start' }))
      }
      lastFocus.current?.focus()
    }
  }, [open, closeDrawer])

  useEffect(() => {
    if (!open) return
    setDir(VIEW_RANK[view] >= VIEW_RANK[prevView.current] ? 'fwd' : 'back')
    prevView.current = view
    scrollRef.current?.scrollTo({ top: 0 })
    if (view !== 'checkout') setPlacing(false)
    setFooterReady(false)
    const readyTimer = window.setTimeout(() => setFooterReady(true), 320)
    return () => window.clearTimeout(readyTimer)
  }, [open, view])

  useEffect(() => {
    if (order.view !== 'customize') return
    if (order.editingItemId) {
      const item = order.items.find((entry) => entry.id === order.editingItemId)
      if (!item) return
      setCustomizeOptions({ ...item.options, extras: [...item.options.extras] })
      setCustomizeQty(item.quantity)
      return
    }
    setCustomizeOptions(defaultOptions())
    setCustomizeQty(1)
    // Prefill only when the customize target changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.view, order.editingItemId, order.customizePizzaId])

  const heading =
    order.view === 'orders'
      ? 'Your orders'
      : order.view === 'confirm'
        ? 'Order ticket'
        : order.view === 'checkout'
          ? 'Checkout'
          : order.view === 'bag'
            ? 'Your bag'
            : order.view === 'customize'
              ? order.editingItemId
                ? 'Edit pizza'
                : 'Customize'
              : 'The menu'

  return (
    <>
      <FloatingBag />
      <div
        data-lenis-prevent
        className={cn(
          'fixed inset-0 z-[72] h-[100dvh] max-h-[100dvh] transition-opacity duration-300',
          order.open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden={!order.open}
        inert={!order.open}
      >
        <div className="absolute inset-0 bg-[#140C0A]/50 backdrop-blur-md" onClick={order.closeDrawer} />
        <aside
          ref={panelRef}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={cn(
            'order-drawer absolute inset-y-0 right-0 flex h-[100dvh] max-h-[100dvh] w-full flex-col transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:max-w-md',
            entered && order.open ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="order-chrome shrink-0 border-b px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:px-5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className={cn('text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em]', MUTED)}>Pizza Mania</p>
                <h2 id={titleId} className="mt-1 font-serif text-[1.65rem] leading-none tracking-tight sm:text-[1.85rem]">
                  {heading}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <OrdersNav />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={order.closeDrawer}
                  className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full hover:opacity-90', CHIP)}
                  aria-label="Close order drawer"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            {order.view !== 'confirm' && order.view !== 'orders' ? <StepBar /> : null}
          </div>

          <div
            ref={scrollRef}
            data-lenis-prevent
            className="order-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-8"
            onFocusCapture={(event) => {
              const target = event.target
              if (!(target instanceof HTMLElement) || !target.matches('input, textarea, select')) return
              window.setTimeout(() => target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 280)
            }}
          >
            {order.notice ? (
              <p className={cn('order-notice mb-3 inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium', BTN)} role="status">
                {order.notice}
              </p>
            ) : null}
            <div key={order.view} className={cn('order-view', dir === 'back' ? 'order-view-back' : 'order-view-fwd')}>
              {order.view === 'menu' ? <MenuView /> : null}
              {order.view === 'customize' ? (
                <CustomizeView
                  pizza={customizePizza}
                  customItem={customizingCustom ? editingItem : null}
                  options={customizeOptions}
                  quantity={customizeQty}
                  editing={Boolean(order.editingItemId)}
                  onOptions={setCustomizeOptions}
                  onQuantity={setCustomizeQty}
                />
              ) : null}
              {order.view === 'bag' ? <BagView /> : null}
              {order.view === 'checkout' ? <CheckoutView formId={checkoutFormId} placing={placing} onPlacing={setPlacing} /> : null}
              {order.view === 'confirm' ? <ConfirmView /> : null}
              {order.view === 'orders' ? <OrdersView /> : null}
            </div>
          </div>

          <StickyFooter
            customizePizza={customizePizza}
            customizingCustom={customizingCustom}
            editingItem={editingItem}
            customizeOptions={customizeOptions}
            customizeQty={customizeQty}
            checkoutFormId={checkoutFormId}
            placing={placing}
            footerReady={footerReady}
          />
        </aside>
      </div>
    </>
  )
}

function OrdersNav() {
  const { view, history, setView } = useOrder()
  const watching = history.some((order) => Date.now() - order.placedAt < 110_000)
  const now = useNow(watching)
  const live = Boolean(findActiveOrder(history, now))
  const selected = view === 'orders'

  return (
    <button
      type="button"
      onClick={() => setView('orders')}
      aria-current={selected ? 'page' : undefined}
      className={cn('inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium', selected ? CHIP_ON : CHIP)}
    >
      Orders
      {live ? <span className="order-live-dot shrink-0" aria-hidden /> : null}
      {live ? <span className="sr-only">, live order in progress</span> : null}
    </button>
  )
}

function useNow(enabled: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [enabled])
  return now
}

function StepBar() {
  const { view, count, setView, editingItemId } = useOrder()
  const steps: Array<{ id: 'menu' | 'bag' | 'checkout'; label: string }> = [
    { id: 'menu', label: 'Menu' },
    { id: 'bag', label: count ? `Bag (${count})` : 'Bag' },
    { id: 'checkout', label: 'Checkout' },
  ]
  const active = view === 'customize' ? (editingItemId ? 'bag' : 'menu') : view === 'confirm' ? 'checkout' : view

  return (
    <nav className="mt-4" aria-label="Order steps">
      <ol className="grid grid-cols-3 gap-1.5">
        {steps.map((step, index) => {
          const selected = active === step.id
          const reachable = step.id === 'menu' || count > 0
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!reachable}
                aria-current={selected ? 'step' : undefined}
                onClick={() => {
                  if (step.id !== 'menu' && !count) return
                  setView(step.id)
                }}
                className={cn(
                  'flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-2 text-[12px] font-medium tracking-wide',
                  selected ? CHIP_ON : reachable ? CHIP : cn(CHIP, 'opacity-45'),
                )}
              >
                <span className="tabular-nums opacity-70">{index + 1}</span>
                {step.label}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function StickyFooter({
  customizePizza,
  customizingCustom,
  editingItem,
  customizeOptions,
  customizeQty,
  checkoutFormId,
  placing,
  footerReady,
}: {
  customizePizza: (typeof pizzas)[number] | null
  customizingCustom: boolean
  editingItem: CartItem | null
  customizeOptions: PizzaOptions
  customizeQty: number
  checkoutFormId: string
  placing: boolean
  footerReady: boolean
}) {
  const { view, count, total, setView, addPizza, addCustom, updateItem, editingItemId } = useOrder()
  if (view === 'customize' && (customizePizza || customizingCustom)) {
    const base = customizingCustom ? (editingItem?.basePrice ?? 0) : (customizePizza?.price ?? 0)
    const price = unitPrice({ basePrice: base, options: customizeOptions, pairing: false }) * customizeQty
    const editing = Boolean(editingItemId)
    return (
      <div className="order-footer order-chrome shrink-0 border-t px-5 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!footerReady}
          className={cn('inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', BTN)}
          onClick={() => {
            if (editing && editingItemId) {
              updateItem(editingItemId, { options: customizeOptions, quantity: customizeQty })
              setView('bag')
              return
            }
            if (customizingCustom && editingItem) {
              addCustom(
                {
                  name: editingItem.name,
                  price: editingItem.basePrice,
                  image: editingItem.image ?? '/assets/v2/hero-margherita.webp',
                  summary: editingItem.summary ?? editingItem.name,
                  size: customizeOptions.size,
                },
                customizeQty,
              )
            } else if (customizePizza) {
              addPizza(customizePizza, customizeOptions, customizeQty)
            }
            setView('bag')
          }}
        >
          {editing ? 'Save changes' : 'Add to bag'} · {formatMoney(price)}
        </button>
      </div>
    )
  }
  if (view === 'checkout' && count > 0) {
    return (
      <div className="order-footer order-chrome shrink-0 border-t px-5 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form={checkoutFormId}
          disabled={placing || !footerReady}
          aria-disabled={placing || !footerReady}
          className={cn('inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', BTN)}
        >
          {placing ? 'Confirming…' : `Place Order · ${formatMoney(total)}`}
        </button>
      </div>
    )
  }
  if (view === 'menu' && count > 0) {
    return (
      <div className="order-footer order-chrome shrink-0 border-t px-5 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!footerReady}
          onClick={() => setView('bag')}
          className={cn('flex min-h-12 w-full items-center justify-between rounded-full px-5 text-sm font-medium', BTN)}
        >
          <span>
            View Bag · {count} {count === 1 ? 'item' : 'items'}
          </span>
          <span className="tabular-nums">{formatMoney(total)} →</span>
        </button>
      </div>
    )
  }
  if (view === 'bag' && count > 0) {
    return (
      <div className="order-footer order-chrome shrink-0 border-t px-5 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!footerReady}
          onClick={() => setView('checkout')}
          className={cn('flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', BTN)}
        >
          Continue to Checkout · {formatMoney(total)} →
        </button>
      </div>
    )
  }
  return null
}

function FloatingBag() {
  const { count, total, open, hydrated, openDrawer } = useOrder()
  useEffect(() => {
    document.body.dataset.bag = hydrated && !open && count > 0 ? '1' : '0'
    return () => {
      delete document.body.dataset.bag
    }
  }, [count, hydrated, open])
  if (!hydrated || open || count < 1) return null
  return (
    <button
      type="button"
      data-order-float
      onClick={() => openDrawer({ view: 'bag' })}
      className="order-float fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[58] inline-flex min-h-12 items-center gap-2.5 rounded-full px-4 py-2.5 text-[13px] font-medium backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 xl:right-10"
    >
      <span className={cn('inline-flex min-h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold', BTN)}>{count}</span>
      <span>Bag</span>
      <span className="tabular-nums">{formatMoney(total)}</span>
    </button>
  )
}

function matchesDiet(diet: readonly DietTag[], filter: DietFilter) {
  if (filter === 'veg') return diet.includes('Veg')
  if (filter === 'spicy') return diet.includes('Spicy')
  return true
}

function MenuView() {
  const { items } = useOrder()
  const [filter, setFilter] = useState<MenuFilter>('all')
  const [diet, setDiet] = useState<DietFilter>('all')
  const showPizzas = filter === 'all' || filter === 'classic' || filter === 'bold'
  const visiblePizzas = pizzas.filter((pizza) => (filter === 'all' || pizza.collection === filter) && matchesDiet(pizza.diet, diet))
  const visibleExtras = pairings.filter((item) => (filter === 'all' || item.kind === filter) && matchesDiet(item.diet, diet))

  return (
    <div className="grid gap-4 pb-4">
      <LiveBanner />
      <p className={cn('text-sm leading-relaxed', MUTED)}>
        {items.length === 0 ? 'Choose a pie, side, dip, or drink. Tap a pizza to customize, or add it as it is.' : 'Add another item, then open the bag when you are ready.'}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Menu filter">
        {(
          [
            ['all', 'All'],
            ['classic', 'Classic'],
            ['bold', 'Bold'],
            ['side', 'Sides'],
            ['dip', 'Dips'],
            ['drink', 'Drinks'],
            ['sweet', 'Sweets'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={cn('min-h-11 shrink-0 rounded-full px-4 text-[13px] font-medium', filter === id ? CHIP_ON : CHIP)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dietary filters">
        {(
          [
            ['all', 'All'],
            ['veg', 'Veg'],
            ['spicy', 'Spicy'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={diet === id}
            onClick={() => setDiet(id)}
            className={cn('min-h-11 rounded-full px-4 text-[13px] font-medium', diet === id ? CHIP_ON : CHIP)}
          >
            {label}
          </button>
        ))}
      </div>
      {showPizzas ? (
        <ul className="grid gap-3">
          {visiblePizzas.map((pizza) => (
            <li key={pizza.id}>
              <MenuPizza pizza={pizza} />
            </li>
          ))}
        </ul>
      ) : null}
      {visibleExtras.length ? (
        <ul className="grid gap-3">
          {visibleExtras.map((item) => (
            <li key={item.id}>
              <MenuExtra item={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function MenuExtra({ item }: { item: Pairing }) {
  const { addPairing } = useOrder()
  return (
    <div className={cn('flex items-center gap-3 rounded-[22px] p-2.5', CARD)}>
      <ExtraPhoto item={item} className="h-[4.75rem] w-[4.75rem] shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium leading-tight">{item.name}</p>
          <p className="tabular-nums">{formatPrice(item.price)}</p>
        </div>
        <p className={cn('mt-1 text-[12px] leading-snug', MUTED)}>{item.note}</p>
        <p className={cn('mt-1 text-[11px]', MUTED)}>{item.diet.join(' · ')}</p>
      </div>
      <button
        type="button"
        aria-label={`Add ${item.name}`}
        onClick={() => addPairing(item)}
        className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg', BTN)}
      >
        +
      </button>
    </div>
  )
}

function MenuPizza({ pizza }: { pizza: (typeof pizzas)[number] }) {
  const { items, addPizza, openCustomize } = useOrder()
  const qty = qtyForPizza(items, pizza.id)
  const [flash, setFlash] = useState(false)

  return (
    <div className={cn('flex items-stretch gap-3 rounded-[22px] p-2.5', CARD)}>
      <button type="button" onClick={() => openCustomize(pizza.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <PizzaThumb src={pizza.image} />
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className="font-serif text-[1.2rem] leading-none">{pizza.name}</span>
            <span className="shrink-0 text-sm tabular-nums">{formatPrice(pizza.price)}</span>
          </span>
          <span className={cn('mt-1.5 block text-[12.5px] leading-snug', MUTED)}>{pizza.tagline}</span>
          <span className={cn('mt-1 block text-[11px]', MUTED)}>{pizza.diet.join(' · ')}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => {
          addPizza(pizza)
          setFlash(true)
          window.setTimeout(() => setFlash(false), 900)
        }}
        aria-label={qty ? `${pizza.name}, ${qty} in bag. Add another` : `Add ${pizza.name}`}
        className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full text-sm font-medium', BTN)}
      >
        {flash ? '✓' : qty ? qty : '+'}
      </button>
    </div>
  )
}

function CustomizeView({
  pizza,
  customItem,
  options,
  quantity,
  editing,
  onOptions,
  onQuantity,
}: {
  pizza: (typeof pizzas)[number] | null
  customItem: CartItem | null
  options: PizzaOptions
  quantity: number
  editing: boolean
  onOptions: (options: PizzaOptions) => void
  onQuantity: (quantity: number) => void
}) {
  const { setView } = useOrder()
  const backView = editing ? 'bag' : 'menu'
  const image = customItem?.image ?? pizza?.image
  const name = customItem?.name ?? pizza?.name
  const kicker = customItem ? 'Custom pizza' : pizza?.kicker
  const description = customItem?.summary ?? pizza?.description

  if (!name || !image) return null

  const toggleExtra = (id: ExtraId) => {
    const extras = options.extras.includes(id) ? options.extras.filter((item) => item !== id) : [...options.extras, id]
    onOptions({ ...options, extras })
  }

  return (
    <div className="pb-4">
      <button type="button" onClick={() => setView(backView)} className={cn('mb-4 inline-flex min-h-11 items-center text-[13px] font-medium', MUTED)}>
        {editing ? '← Back to bag' : '← Back to menu'}
      </button>
      <div className={cn('overflow-hidden rounded-[24px] px-4 pb-4 pt-5', CARD)}>
        <div className="relative mx-auto h-44 w-[62%] sm:h-52">
          <Image src={image} alt="" width={640} height={640} unoptimized className="h-full w-full object-contain" />
        </div>
        <p className={cn('mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>{kicker}</p>
        <h3 className="mt-1 text-center font-serif text-3xl leading-none">{name}</h3>
        {description ? <p className={cn('mx-auto mt-3 max-w-sm text-center text-sm leading-relaxed', MUTED)}>{description}</p> : null}
      </div>

      <OptionPills
        label="Size"
        value={options.size}
        options={SIZES.map((item) => ({ id: item.id, label: `${item.label} ${item.hint}` }))}
        onChange={(size) => onOptions({ ...options, size })}
      />
      <OptionPills label="Crust" value={options.crust} options={CRUSTS} onChange={(crust) => onOptions({ ...options, crust })} />
      <OptionPills
        label="Heat / Finish"
        value={options.heat}
        options={HEATS.map((item) => ({ id: item.id, label: item.hint ? `${item.label} ${item.hint}` : item.label }))}
        onChange={(heat) => onOptions({ ...options, heat })}
      />
      <fieldset className="mt-5">
        <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Extra toppings</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXTRAS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={options.extras.includes(item.id)}
              onClick={() => toggleExtra(item.id)}
              className={cn('min-h-11 rounded-full px-3.5 text-[13px] font-medium', options.extras.includes(item.id) ? CHIP_ON : CHIP)}
            >
              {item.label} +{formatMoney(item.delta)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex items-center justify-between">
        <p className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Quantity</p>
        <QtyStepper value={quantity} label={name} onChange={onQuantity} />
      </div>
    </div>
  )
}

function BagView() {
  const { items, setView, setQuantity, removeItem, openEditItem, addPairing, subtotal, tax, total, comboDiscount, promoDiscount, promoCode, makeCombo } = useOrder()
  const suggestion = suggestedPairing(items)
  const comboReady = items.some((item) => !item.pairing)

  if (!items.length) {
    return (
      <div className="py-8 text-center">
        <p className="font-serif text-2xl">Your bag is empty.</p>
        <button type="button" className="mt-4 text-sm underline underline-offset-4" onClick={() => setView('menu')}>
          Browse the menu
        </button>
      </div>
    )
  }

  return (
    <div className="pb-4">
      <ul className="grid gap-3">
        {items.map((item) => (
          <li key={item.id} className={cn('rounded-[22px] p-3', CARD)}>
            <div className="flex gap-3">
              <PizzaThumb src={item.pairing ? pairingById(item.pizzaId)?.image ?? item.image : item.image} pairing={item.pairing ? pairingById(item.pizzaId) : undefined} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium leading-tight">{item.name}</p>
                  <p className="tabular-nums">{formatMoney(lineTotal(item))}</p>
                </div>
                <p className={cn('mt-1 text-[12px] leading-snug', MUTED)}>{item.pairing ? pairingById(item.pizzaId)?.kind ?? 'Extra' : item.summary ?? optionSummary(item.options)}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <QtyStepper value={item.quantity} label={item.name} onChange={(next) => setQuantity(item.id, next)} />
                  {!item.pairing ? (
                    <button type="button" className={cn('inline-flex min-h-11 items-center rounded-full px-3.5 text-[12px] font-medium', CHIP)} onClick={() => openEditItem(item.id)}>
                      Edit
                    </button>
                  ) : null}
                  <button type="button" className={cn('ml-auto inline-flex min-h-11 items-center px-2 text-[12px] font-medium', MUTED)} onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <button type="button" className="mt-4 self-start text-sm underline underline-offset-4" onClick={() => setView('menu')}>
        Add another pizza
      </button>

      {comboReady && comboDiscount === 0 ? (
        <div className={cn('mt-4 rounded-[20px] p-3', CARD)}>
          <p className={cn('text-[11px] font-semibold uppercase tracking-[0.14em]', MUTED)}>Combo deal</p>
          <p className="mt-1 font-serif text-lg leading-tight">Pizza + drink + dip saves $3.</p>
          <button type="button" className={cn('mt-3 inline-flex min-h-11 items-center rounded-full px-4 text-[13px] font-medium', BTN)} onClick={makeCombo}>
            Make it a Combo
          </button>
        </div>
      ) : null}

      {suggestion ? (
        <div className={cn('mt-4 flex items-center gap-3 rounded-[20px] p-2.5', CARD)}>
          <PizzaThumb src={suggestion.image} pairing={suggestion} compact />
          <div className="min-w-0 flex-1">
            <p className={cn('text-[11px] font-semibold uppercase tracking-[0.14em]', MUTED)}>Goes well with</p>
            <p className="font-serif text-lg leading-none">{suggestion.name}</p>
          </div>
          <button type="button" className={cn('inline-flex min-h-11 items-center rounded-full px-3.5 text-[12px] font-medium', BTN)} onClick={() => addPairing(suggestion)}>
            Add · {formatPrice(suggestion.price)}
          </button>
        </div>
      ) : null}

      <PromoBox />

      <dl className="order-chrome mt-6 grid gap-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
        </div>
        {comboDiscount > 0 ? (
          <div className="flex justify-between">
            <dt>Combo deal</dt>
            <dd className="tabular-nums">−{formatMoney(comboDiscount)}</dd>
          </div>
        ) : null}
        {promoDiscount > 0 ? (
          <div className="flex justify-between">
            <dt>Promo {promoCode}</dt>
            <dd className="tabular-nums">−{formatMoney(promoDiscount)}</dd>
          </div>
        ) : null}
        <div className={cn('flex justify-between', MUTED)}>
          <dt>Estimated tax</dt>
          <dd className="tabular-nums">{formatMoney(tax)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoney(total)}</dd>
        </div>
      </dl>
    </div>
  )
}

function PromoBox() {
  const { promoCode, applyPromo, clearPromo } = useOrder()
  const [draft, setDraft] = useState(promoCode ?? '')

  return (
    <div className="mt-5">
      <p className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Promo code</p>
      <div className="mt-2 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="order-input min-h-11 flex-1"
          placeholder="MANIA10"
          aria-label="Promo code"
          autoCapitalize="characters"
        />
        <button
          type="button"
          className={cn('inline-flex min-h-11 items-center rounded-full px-4 text-[13px] font-medium', BTN)}
          onClick={() => {
            if (applyPromo(draft)) setDraft(draft.trim().toUpperCase())
          }}
        >
          Apply
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={cn('inline-flex min-h-11 items-center rounded-full px-3 text-[12px] font-medium', CHIP)} onClick={() => { setDraft('MANIA10'); applyPromo('MANIA10') }}>
          Try MANIA10
        </button>
        {promoCode ? (
          <button type="button" className={cn('inline-flex min-h-11 items-center text-[12px] font-medium', MUTED)} onClick={() => { clearPromo(); setDraft('') }}>
            Remove {promoCode}
          </button>
        ) : null}
      </div>
    </div>
  )
}

function CheckoutView({ formId, placing, onPlacing }: { formId: string; placing: boolean; onPlacing: (placing: boolean) => void }) {
  const { items, setView, placeOrder, subtotal, tax, total, comboDiscount, promoDiscount, promoCode } = useOrder()
  const [fulfillment, setFulfillment] = useState<Fulfillment>('pickup')
  const [pickupSlot, setPickupSlot] = useState<PickupSlot>('asap')
  const [address, setAddress] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [instructions, setInstructions] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('counter')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const nameId = useId()
  const contactId = useId()
  const addressId = useId()

  const payments = useMemo(() => PAYMENTS.filter((item) => (fulfillment === 'delivery' ? item.id !== 'counter' : true)), [fulfillment])

  useEffect(() => {
    if (fulfillment === 'delivery') setPayment((current) => (current === 'counter' ? 'card-pickup' : current))
  }, [fulfillment])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (placing) return
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Please add a name for the ticket.'
    if (!contact.trim()) next.contact = 'Add a phone number or email.'
    else if (!isContact(contact)) next.contact = 'Use a valid phone number or email.'
    if (fulfillment === 'delivery' && !address.trim()) next.address = 'Add a delivery address.'
    setErrors(next)
    if (Object.keys(next).length) return
    const details: CheckoutDetails = {
      fulfillment,
      pickupSlot,
      address: address.trim(),
      deliveryNotes: deliveryNotes.trim(),
      name: name.trim(),
      contact: contact.trim(),
      instructions: instructions.trim(),
      payment,
    }
    onPlacing(true)
    window.setTimeout(() => {
      placeOrder(details)
    }, 350)
  }

  if (!items.length) {
    return (
      <div className="py-8 text-center">
        <p className="font-serif text-2xl">Nothing to check out yet.</p>
        <button type="button" className="mt-4 text-sm underline underline-offset-4" onClick={() => setView('menu')}>
          Browse the menu
        </button>
      </div>
    )
  }

  return (
    <form id={formId} className="grid gap-5 pb-2" onSubmit={submit} noValidate>
      <button type="button" onClick={() => setView('bag')} className={cn('inline-flex min-h-11 items-center self-start text-[13px] font-medium', MUTED)}>
        ← Back to bag
      </button>
      <PromoBox />
      <dl className="order-chrome grid gap-1 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
        </div>
        {comboDiscount > 0 ? (
          <div className="flex justify-between">
            <dt>Combo deal</dt>
            <dd className="tabular-nums">−{formatMoney(comboDiscount)}</dd>
          </div>
        ) : null}
        {promoDiscount > 0 ? (
          <div className="flex justify-between">
            <dt>Promo {promoCode}</dt>
            <dd className="tabular-nums">−{formatMoney(promoDiscount)}</dd>
          </div>
        ) : null}
        <div className={cn('flex justify-between', MUTED)}>
          <dt>Estimated tax</dt>
          <dd className="tabular-nums">{formatMoney(tax)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoney(total)}</dd>
        </div>
      </dl>
      <fieldset>
        <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Fulfillment</legend>
        <div className="order-seg mt-2 grid grid-cols-2 rounded-full p-1">
          <SegButton pressed={fulfillment === 'pickup'} onClick={() => setFulfillment('pickup')}>
            Pickup
          </SegButton>
          <SegButton pressed={fulfillment === 'delivery'} onClick={() => setFulfillment('delivery')}>
            Delivery
          </SegButton>
        </div>
      </fieldset>
      {fulfillment === 'pickup' ? (
        <fieldset>
          <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Pickup time</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PICKUP_SLOTS.map((slot) => (
              <Choice key={slot.id} pressed={pickupSlot === slot.id} onClick={() => setPickupSlot(slot.id)}>
                {slot.label}
              </Choice>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="grid gap-3">
          <Field id={addressId} label="Delivery address" error={errors.address}>
            <input id={addressId} value={address} onChange={(event) => setAddress(event.target.value)} className="order-input" autoComplete="street-address" />
          </Field>
          <Field id="delivery-notes" label="Delivery notes">
            <input id="delivery-notes" value={deliveryNotes} onChange={(event) => setDeliveryNotes(event.target.value)} className="order-input" />
          </Field>
          <fieldset>
            <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Delivery time</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PICKUP_SLOTS.map((slot) => (
                <Choice key={slot.id} pressed={pickupSlot === slot.id} onClick={() => setPickupSlot(slot.id)}>
                  {slot.id === 'asap' ? 'ASAP · 35 min' : slot.label}
                </Choice>
              ))}
            </div>
          </fieldset>
        </div>
      )}
      <Field id={nameId} label="Name" error={errors.name}>
        <input
          id={nameId}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setErrors((prev) => ({ ...prev, name: '' }))
          }}
          className="order-input"
          autoComplete="name"
        />
      </Field>
      <Field id={contactId} label="Phone or email" error={errors.contact}>
        <input
          id={contactId}
          value={contact}
          onChange={(event) => {
            setContact(event.target.value)
            setErrors((prev) => ({ ...prev, contact: '' }))
          }}
          className="order-input"
          autoComplete="email"
        />
      </Field>
      <Field id="special-instructions" label="Special instructions">
        <textarea id="special-instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} rows={2} className="order-input min-h-[4.5rem] py-2.5" />
      </Field>
      <fieldset>
        <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Payment</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {payments.map((item) => (
            <Choice key={item.id} pressed={payment === item.id} onClick={() => setPayment(item.id)}>
              {item.label}
            </Choice>
          ))}
        </div>
        <p className={cn('mt-2 text-[12px]', MUTED)}>{payments.find((item) => item.id === payment)?.hint}</p>
        <p className={cn('mt-1 text-[12px]', MUTED)}>Demo checkout only. No real payment is processed.</p>
      </fieldset>
    </form>
  )
}

function LiveBanner() {
  const { history, openTicket } = useOrder()
  const watching = history.some((order) => Date.now() - order.placedAt < 110_000)
  const now = useNow(watching)
  const active = findActiveOrder(history, now)
  if (!active) return null
  const snap = trackSnapshot(active, now)
  return (
    <button type="button" onClick={() => openTicket(active.number)} className="order-live-banner flex min-h-11 w-full items-center gap-2.5 rounded-full px-3.5 text-left text-[13px] font-medium">
      <span className="order-live-dot shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate">
        Live · {active.number} · {snap.stage.label}
      </span>
      <span aria-hidden>→</span>
    </button>
  )
}

function OrdersView() {
  const { history, setView, openTicket, reorder } = useOrder()
  const watching = history.some((order) => Date.now() - order.placedAt < 110_000)
  const now = useNow(watching)
  const active = findActiveOrder(history, now)
  const past = history.filter((order) => order.number !== active?.number)

  if (!history.length) {
    return (
      <div className="grid justify-items-center gap-3 px-2 py-12 text-center">
        <p className="font-serif text-[1.75rem] leading-none">No pizzas ordered yet</p>
        <p className={cn('max-w-[16rem] text-sm leading-relaxed', MUTED)}>Tickets from checkout land here, ready to track or bake again.</p>
        <button type="button" className={cn('mt-2 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-medium', BTN)} onClick={() => setView('menu')}>
          Browse the menu
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-5 pb-4">
      {active ? <ActiveOrderCard order={active} now={now} onTrack={() => openTicket(active.number)} /> : null}
      {past.length ? (
        <section className="grid gap-3">
          <h3 className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>Past orders</h3>
          <ul className="grid gap-3">
            {past.map((order) => (
              <li key={order.number}>
                <PastOrderCard order={order} now={now} onTrack={() => openTicket(order.number)} onReorder={() => reorder(order.number)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function ActiveOrderCard({ order, now, onTrack }: { order: PlacedOrder; now: number; onTrack: () => void }) {
  const snap = trackSnapshot(order, now)
  return (
    <article className={cn('rounded-[22px] p-4', CARD)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>In progress</p>
          <p className="mt-1 font-display text-[1.65rem] leading-none tracking-wide">{order.number}</p>
        </div>
        <span className={cn('max-w-[9.5rem] rounded-full px-3 py-1.5 text-center text-[11px] font-medium leading-tight', BTN)}>{snap.stage.label}</span>
      </div>
      <p className={cn('mt-3 text-[13px] leading-snug', MUTED)}>{snap.stage.detail}</p>
      <div className="order-progress mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(snap.progress * 100)} aria-label="Order progress">
        <span style={{ width: `${snap.progress * 100}%` }} />
      </div>
      <div className={cn('mt-2 flex items-center justify-between gap-3 text-[12px]', MUTED)}>
        <span>{snap.etaLabel}</span>
        <span>{formatOrderWhen(order.placedAt, now)}</span>
      </div>
      <button type="button" onClick={onTrack} className={cn('mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 text-sm font-medium', BTN)}>
        Track order →
      </button>
    </article>
  )
}

function PastOrderCard({ order, now, onTrack, onReorder }: { order: PlacedOrder; now: number; onTrack: () => void; onReorder: () => void }) {
  const count = cartCount(order.items)
  const extra = Math.max(0, order.items.length - 1)
  const headline = order.items[0] ? itemHeadline(order.items[0]) : 'Pizza'
  return (
    <article className={cn('rounded-[22px] p-4', CARD)}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-xl leading-none tracking-wide">{order.number}</p>
        <p className="shrink-0 text-sm font-medium tabular-nums">{formatMoney(order.total)}</p>
      </div>
      <p className={cn('mt-1.5 text-[12px]', MUTED)}>{formatOrderWhen(order.placedAt, now)}</p>
      <p className="mt-2 text-[13px] leading-snug">
        <span className={MUTED}>
          {count} {count === 1 ? 'item' : 'items'} · {headline}
        </span>
        {extra > 0 ? <span className="font-medium"> +{extra} more</span> : null}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={onTrack} className={cn('inline-flex min-h-11 items-center justify-center rounded-full px-2 text-center text-[12px] font-medium', CHIP)}>
          Track / View Ticket
        </button>
        <button type="button" onClick={onReorder} className={cn('inline-flex min-h-11 items-center justify-center rounded-full px-3 text-[13px] font-medium', BTN)}>
          Reorder
        </button>
      </div>
    </article>
  )
}

function ConfirmView() {
  const { placed, startNewOrder, closeDrawer, reorder, setView } = useOrder()
  const windowSec = placed?.details.fulfillment === 'delivery' ? 110_000 : 100_000
  const watching = Boolean(placed && Date.now() - placed.placedAt < windowSec)
  const now = useNow(watching)

  if (!placed) {
    return (
      <div className="py-8 text-center">
        <p className="font-serif text-2xl">No ticket yet.</p>
      </div>
    )
  }

  const pickup = placed.details.fulfillment === 'pickup'

  return (
    <div className="pb-6">
      <button type="button" onClick={() => setView('orders')} className={cn('mb-3 inline-flex min-h-11 items-center text-[13px] font-medium', MUTED)}>
        ← Orders
      </button>
      <article className="order-ticket overflow-hidden rounded-[24px]">
        <div className="px-5 pb-5 pt-6">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em]">Pizza Mania</p>
          <h3 className="mt-2 text-center font-serif text-3xl">Order Ticket</h3>
          <p className={cn('mx-auto mt-3 w-fit rounded-full px-3.5 py-1 font-display text-2xl tracking-wide', BTN)}>{placed.number}</p>
          <div className="mt-6">
            <TrackTimeline order={placed} now={now} />
          </div>
        </div>
        <div className="order-perforation" aria-hidden />
        <div className="px-5 py-5 text-sm">
          <p className="font-medium">{placed.details.name}</p>
          <p className={cn('mt-1', MUTED)}>{placed.details.contact}</p>
          <p className="mt-3">
            {pickup ? 'Pickup' : 'Delivery'}
            {pickup ? ` · ${PICKUP_SLOTS.find((slot) => slot.id === placed.details.pickupSlot)?.label}` : ` · ${placed.details.address}`}
          </p>
          <p className={cn('mt-1', MUTED)}>{PAYMENTS.find((item) => item.id === placed.details.payment)?.label}</p>
          {placed.details.instructions ? <p className={cn('mt-1', MUTED)}>{placed.details.instructions}</p> : null}
          <ul className="order-chrome mt-5 grid gap-3 border-t pt-4">
            {placed.items.map((item) => {
              const pairing = item.pairing ? pairingById(item.pizzaId) : undefined
              return (
                <li key={item.id} className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {pairing ? <ExtraPhoto item={pairing} className="h-12 w-12 shrink-0" decorative /> : null}
                    <div className="min-w-0">
                      <p>
                        {item.quantity} × {item.name}
                      </p>
                      <p className={cn('text-[12px]', MUTED)}>{item.pairing ? pairing?.name ?? 'Extra' : item.summary ?? optionSummary(item.options)}</p>
                    </div>
                  </div>
                  <p className="tabular-nums">{formatMoney(lineTotal(item))}</p>
                </li>
              )
            })}
          </ul>
          <dl className="order-chrome mt-4 grid gap-1 border-t pt-4">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatMoney(placed.subtotal)}</dd>
            </div>
            {(placed.comboDiscount ?? 0) > 0 ? (
              <div className="flex justify-between">
                <dt>Combo deal</dt>
                <dd className="tabular-nums">−{formatMoney(placed.comboDiscount ?? 0)}</dd>
              </div>
            ) : null}
            {(placed.promoDiscount ?? 0) > 0 ? (
              <div className="flex justify-between">
                <dt>Promo {placed.promoCode}</dt>
                <dd className="tabular-nums">−{formatMoney(placed.promoDiscount ?? 0)}</dd>
              </div>
            ) : null}
            <div className={cn('flex justify-between', MUTED)}>
              <dt>Estimated tax</dt>
              <dd className="tabular-nums">{formatMoney(placed.tax)}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoney(placed.total)}</dd>
            </div>
          </dl>
        </div>
      </article>
      <div className="mt-5 grid gap-2">
        <button type="button" className={cn('inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', BTN)} onClick={() => reorder(placed.number)}>
          Reorder
        </button>
        <button type="button" className={cn('inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', CHIP)} onClick={() => startNewOrder()}>
          Start a new order
        </button>
        <button
          type="button"
          className={cn('inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-medium', CHIP)}
          onClick={() => {
            startNewOrder()
            closeDrawer()
          }}
        >
          Done
        </button>
      </div>
    </div>
  )
}

function TrackTimeline({ order, now }: { order: PlacedOrder; now: number }) {
  const snap = trackSnapshot(order, now)
  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {snap.stage.label}. {snap.stage.detail}
        {snap.complete ? `. ${snap.etaLabel}` : ''}
      </p>
      <ol className="order-track">
        {snap.stages.map((stage, index) => {
          const done = index < snap.index || (snap.complete && index === snap.index)
          const current = index === snap.index && !snap.complete
          const last = index === snap.stages.length - 1
          return (
            <li key={stage.label} className="order-track-step" aria-current={current ? 'step' : undefined}>
              <div className="order-track-rail" aria-hidden>
                <span className={cn('order-track-mark', done && 'is-done', current && 'is-current')}>{done ? '✓' : index + 1}</span>
                {last ? null : <span className={cn('order-track-line', done && 'is-done')} />}
              </div>
              <div className={cn('min-w-0', last ? 'pb-0' : 'pb-4')}>
                <p className={cn('text-sm font-medium leading-tight', !done && !current && MUTED)}>{stage.label}</p>
                <p className={cn('mt-1 text-[12px] leading-snug', current ? '' : MUTED)}>{stage.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="mt-4">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <p className="font-medium">{snap.etaLabel}</p>
          <p className={MUTED}>{Math.round(snap.progress * 100)}%</p>
        </div>
        <div className="order-progress mt-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(snap.progress * 100)} aria-label="Order progress">
          <span style={{ width: `${snap.progress * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

function PizzaThumb({ src, pairing, compact = false }: { src: string | null; pairing?: Pairing; compact?: boolean }) {
  const size = compact ? 'h-14 w-14' : 'h-[4.75rem] w-[4.75rem]'
  if (pairing) {
    return <ExtraPhoto item={{ ...pairing, image: src ?? pairing.image }} className={cn('shrink-0', size)} decorative />
  }
  return (
    <span className={cn('relative block shrink-0 overflow-hidden rounded-2xl bg-[var(--order-thumb)]', size)}>
      {src ? <Image src={src} alt="" width={160} height={160} unoptimized className="h-full w-full object-contain p-1" /> : null}
    </span>
  )
}

function QtyStepper({ value, label, onChange }: { value: number; label: string; onChange: (value: number) => void }) {
  return (
    <div className={cn('inline-flex items-center rounded-full', CHIP)}>
      <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-lg" aria-label={`Decrease ${label}`} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="min-w-6 text-center text-sm tabular-nums">{value}</span>
      <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-lg" aria-label={`Increase ${label}`} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}

function OptionPills<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Array<{ id: T; label: string }>
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="mt-5">
      <legend className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={value === item.id}
            onClick={() => onChange(item.id)}
            className={cn('min-h-11 rounded-full px-3.5 text-[13px] font-medium', value === item.id ? CHIP_ON : CHIP)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5" htmlFor={id}>
      <span className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', MUTED)}>{label}</span>
      {children}
      {error ? (
        <span id={`${id}-error`} className="order-error text-[12px]">
          {error}
        </span>
      ) : null}
    </label>
  )
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={cn('min-h-11 rounded-full px-3.5 text-[13px] font-medium', pressed ? CHIP_ON : CHIP)}>
      {children}
    </button>
  )
}

function SegButton({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={cn('min-h-11 rounded-full text-[13px] font-medium', pressed ? CHIP_ON : 'bg-transparent')}>
      {children}
    </button>
  )
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3.2 3.2 12.8 12.8M12.8 3.2 3.2 12.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function BagIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d="M3.4 5.2h9.2l-.7 7.1a1.4 1.4 0 0 1-1.4 1.2H5.5a1.4 1.4 0 0 1-1.4-1.2L3.4 5.2Z" stroke="currentColor" strokeWidth="1.35" />
      <path d="M5.6 5.2V4.3A2.4 2.4 0 0 1 8 1.9a2.4 2.4 0 0 1 2.4 2.4v.9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  )
}
