'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, ingredientSrc } from '@/lib/menu'
import { EASE } from '@/lib/motion'
import { SIZES, type SizeId } from '@/lib/order'
import { cn } from '@/lib/cn'

const DOUGHS = [
  { id: 'classic', label: 'Classic', price: 0 },
  { id: 'thin', label: 'Thin', price: 0 },
  { id: 'thick', label: 'Thick', price: 2 },
] as const
const SAUCES = [
  { id: 'tomato', label: 'Tomato', price: 0 },
  { id: 'pesto', label: 'Pesto', price: 1 },
  { id: 'bbq', label: 'BBQ', price: 1 },
  { id: 'white', label: 'White', price: 1 },
] as const
const CHEESES = [
  { id: 'mozzarella', label: 'Mozzarella', price: 0 },
  { id: 'four', label: 'Four cheese', price: 3 },
  { id: 'burrata', label: 'Burrata', price: 5 },
] as const
const TOPPINGS = [
  { id: 'pepperoni', label: 'Pepperoni', price: 2 },
  { id: 'basil', label: 'Basil', price: 1 },
  { id: 'chili', label: 'Chili', price: 1 },
  { id: 'mushroom', label: 'Mushroom', price: 2 },
  { id: 'olive', label: 'Olive', price: 1 },
  { id: 'tomato', label: 'Tomato', price: 1 },
] as const
const FINISHES = [
  { id: 'mild', label: 'Mild', price: 0 },
  { id: 'fired', label: 'Wood-fired', price: 0 },
  { id: 'inferno', label: 'Inferno', price: 2 },
] as const

type Dough = (typeof DOUGHS)[number]['id']
type Sauce = (typeof SAUCES)[number]['id']
type Cheese = (typeof CHEESES)[number]['id']
type Topping = (typeof TOPPINGS)[number]['id']
type Finish = (typeof FINISHES)[number]['id']

const DEFAULTS = {
  dough: 'classic' as Dough,
  sauce: 'tomato' as Sauce,
  cheese: 'mozzarella' as Cheese,
  toppings: ['basil'] as Topping[],
  finish: 'fired' as Finish,
}

const SIZE_LOOK: Record<SizeId, { scale: number; tag: string; ring: number }> = {
  personal: { scale: 0.84, tag: '10"', ring: 0.98 },
  classic: { scale: 0.94, tag: '12"', ring: 1.05 },
  large: { scale: 1.04, tag: '16"', ring: 1.12 },
}

const DOUGH_LOOK: Record<
  Dough,
  { warmth: string; ambient: string; contact: string; contactWidth: string; bump: number }
> = {
  thin: {
    warmth: 'saturate(1.02) contrast(1.03)',
    ambient: 'drop-shadow(0 8px 10px rgba(28, 16, 12, 0.16))',
    contact: 'rgba(24, 14, 10, 0.28)',
    contactWidth: '46%',
    bump: 0.99,
  },
  classic: {
    warmth: 'saturate(1.03)',
    ambient: 'drop-shadow(0 18px 22px rgba(28, 16, 12, 0.2))',
    contact: 'rgba(24, 14, 10, 0.24)',
    contactWidth: '54%',
    bump: 1,
  },
  thick: {
    warmth: 'sepia(0.06) saturate(1.05) brightness(1.015)',
    ambient: 'drop-shadow(0 26px 28px rgba(28, 16, 12, 0.24))',
    contact: 'rgba(24, 14, 10, 0.26)',
    contactWidth: '60%',
    bump: 1.02,
  },
}

const FINISH_LOOK: Record<Finish, { glow: string; tune: string }> = {
  mild: {
    glow: 'radial-gradient(circle, rgba(232, 186, 112, 0.62) 0%, rgba(232, 186, 112, 0.2) 46%, transparent 72%)',
    tune: 'brightness(1.02) contrast(0.99)',
  },
  fired: {
    glow: 'radial-gradient(circle, rgba(214, 132, 58, 0.66) 0%, rgba(176, 86, 36, 0.22) 48%, transparent 74%)',
    tune: 'contrast(1.03) saturate(1.03)',
  },
  inferno: {
    glow: 'radial-gradient(circle, rgba(168, 52, 32, 0.78) 0%, rgba(122, 36, 24, 0.32) 52%, transparent 78%)',
    tune: 'contrast(1.05) saturate(1.04)',
  },
}

type OrbitPiece = {
  key: string
  src: string
  angle: number
  radius: number
  size: number
  rot: number
}

const ORBIT: Record<Topping, OrbitPiece[]> = {
  pepperoni: [
    { key: 'pepperoni-a', src: ingredientSrc.pepperoni, angle: 8, radius: 48.6, size: 11.5, rot: -14 },
    { key: 'pepperoni-b', src: ingredientSrc.pepperoni, angle: 204, radius: 49.1, size: 10.2, rot: 16 },
  ],
  basil: [
    { key: 'basil-a', src: ingredientSrc['basil-1'], angle: 38, radius: 48.9, size: 12.4, rot: -22 },
    { key: 'basil-b', src: ingredientSrc['basil-2'], angle: 218, radius: 48.4, size: 11.2, rot: 18 },
  ],
  chili: [
    { key: 'chili-a', src: ingredientSrc.chili, angle: 68, radius: 48.8, size: 13.2, rot: 28 },
    { key: 'chili-b', src: ingredientSrc.chili, angle: 248, radius: 49.2, size: 11.6, rot: -32 },
  ],
  mushroom: [
    { key: 'mushroom-a', src: ingredientSrc.mushroom, angle: 98, radius: 48.7, size: 12.6, rot: -8 },
    { key: 'mushroom-b', src: ingredientSrc.mushroom, angle: 278, radius: 49, size: 11.4, rot: 12 },
  ],
  olive: [
    { key: 'olive-a', src: ingredientSrc.olive, angle: 128, radius: 48.3, size: 8.6, rot: 10 },
    { key: 'olive-b', src: ingredientSrc.olive, angle: 308, radius: 49, size: 7.8, rot: -18 },
  ],
  tomato: [
    { key: 'tomato-a', src: ingredientSrc['tomato-slice'], angle: 146, radius: 48.8, size: 11.8, rot: 8 },
    { key: 'tomato-b', src: ingredientSrc['tomato-slice'], angle: 338, radius: 49.2, size: 10.6, rot: -10 },
  ],
}

const CUSTOM_BASES = SAUCES.flatMap((sauce) => CHEESES.map((cheese) => customBase(sauce.id, cheese.id)))
const ORBIT_SRCS = Object.values(ORBIT).flatMap((pieces) => pieces.map((piece) => piece.src))

function customBase(sauce: Sauce, cheese: Cheese) {
  return `/assets/v2/custom/custom-${sauce}-${cheese}.webp`
}

function orbitPoint(angle: number, radius: number) {
  const rad = ((angle - 90) * Math.PI) / 180
  return {
    left: `${50 + Math.cos(rad) * radius}%`,
    top: `${50 + Math.sin(rad) * radius}%`,
  }
}

export function BuildPizza() {
  const { theme } = useTheme()
  const { addCustom, openDrawer } = useOrder()
  const reduce = useReducedMotion()
  const [size, setSize] = useState<SizeId>('classic')
  const [dough, setDough] = useState<Dough>(DEFAULTS.dough)
  const [sauce, setSauce] = useState<Sauce>(DEFAULTS.sauce)
  const [cheese, setCheese] = useState<Cheese>(DEFAULTS.cheese)
  const [toppings, setToppings] = useState<Topping[]>(DEFAULTS.toppings)
  const [finish, setFinish] = useState<Finish>(DEFAULTS.finish)
  const spinDir = useRef<1 | -1>(1)
  const prevBase = useRef(customBase(DEFAULTS.sauce, DEFAULTS.cheese))

  const baseSrc = customBase(sauce, cheese)
  if (prevBase.current !== baseSrc) {
    spinDir.current = spinDir.current === 1 ? -1 : 1
    prevBase.current = baseSrc
  }
  const sauceMeta = SAUCES.find((item) => item.id === sauce) ?? SAUCES[0]
  const sizeLook = SIZE_LOOK[size]
  const doughLook = DOUGH_LOOK[dough]
  const finishLook = FINISH_LOOK[finish]
  const stageScale = sizeLook.scale * doughLook.bump
  const pizzaFilter = `${doughLook.warmth} ${finishLook.tune} ${doughLook.ambient}`

  useEffect(() => {
    ;[...CUSTOM_BASES, ...ORBIT_SRCS].forEach((src) => {
      const img = new window.Image()
      img.src = src
    })
  }, [])

  const price = useMemo(() => {
    const doughPrice = DOUGHS.find((item) => item.id === dough)?.price ?? 0
    const saucePrice = sauceMeta.price
    const cheesePrice = CHEESES.find((item) => item.id === cheese)?.price ?? 0
    const toppingPrice = toppings.reduce((sum, id) => sum + (TOPPINGS.find((item) => item.id === id)?.price ?? 0), 0)
    const finishPrice = FINISHES.find((item) => item.id === finish)?.price ?? 0
    return 14 + doughPrice + saucePrice + cheesePrice + toppingPrice + finishPrice
  }, [cheese, dough, finish, sauceMeta.price, toppings])

  const displayPrice = price + (SIZES.find((item) => item.id === size)?.delta ?? 0)
  const summary = useMemo(() => describe(dough, sauce, cheese, toppings, finish), [cheese, dough, finish, sauce, toppings])
  const recipeLine = useMemo(() => {
    const sizeLabel = SIZES.find((item) => item.id === size)?.label ?? '12" Classic'
    const doughLabel = DOUGHS.find((item) => item.id === dough)?.label ?? 'Classic'
    const cheeseLabel = CHEESES.find((item) => item.id === cheese)?.label ?? 'Mozzarella'
    const finishLabel = FINISHES.find((item) => item.id === finish)?.label ?? 'Wood-fired'
    const toppingLabel = toppings.length
      ? toppings.map((id) => TOPPINGS.find((item) => item.id === id)?.label).join(', ')
      : 'No extra toppings'
    return `${sizeLabel} · ${doughLabel} · ${sauceMeta.label} · ${cheeseLabel} · ${toppingLabel} · ${finishLabel}`
  }, [cheese, dough, finish, sauceMeta.label, size, toppings])

  const floats = useMemo(() => toppings.flatMap((id) => ORBIT[id]), [toppings])

  const toggleTopping = (id: Topping) => {
    setToppings((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <section id="build" data-tone={theme.scheme} className="theme-wash scroll-mt-24" style={{ color: theme.ink, backgroundColor: theme.bg }}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:gap-12 sm:px-6 sm:py-24 md:px-10 lg:grid-cols-2 lg:py-28">
        <div className="min-w-0">
          <p className="eyebrow text-accent">Build your own pizza</p>
          <h2 className="headline mt-4 max-w-md text-[clamp(2.35rem,8vw,3.75rem)]">A pie that tells the truth.</h2>
          <div className="build-studio relative mx-auto mt-8 mb-6 aspect-square w-full max-w-[560px] overflow-visible">
            <div
              aria-hidden
              className="build-glow pointer-events-none absolute left-1/2 top-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: finishLook.glow }}
            />
            <div
              className="build-pizza-stage absolute left-1/2 top-1/2 aspect-square w-[min(68vw,450px)] -translate-x-1/2 -translate-y-1/2 lg:w-[min(84vw,450px)]"
              style={{ transform: `translate(-50%, -50%) scale(${stageScale})` }}
            >
              <div
                aria-hidden
                className="absolute bottom-[2%] left-1/2 h-5 -translate-x-1/2 transition-[width,background] duration-300"
                style={{
                  width: doughLook.contactWidth,
                  background: `radial-gradient(ellipse at center, ${doughLook.contact} 0, transparent 74%)`,
                }}
              />
              <div
                className="build-ring pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                style={{
                  width: `${sizeLook.ring * 100}%`,
                  height: `${sizeLook.ring * 100}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <span className="build-ring-label">{sizeLook.tag}</span>
              </div>
              <div className="absolute inset-0" style={{ filter: pizzaFilter }}>
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={baseSrc}
                    className="absolute inset-0"
                    initial={reduce ? false : { opacity: 0, rotate: spinDir.current * 22 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={reduce ? undefined : { opacity: 0, rotate: spinDir.current * -22 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <Image
                      src={baseSrc}
                      alt={`${sauce} sauce with ${cheese} cheese`}
                      width={900}
                      height={900}
                      unoptimized
                      className="h-full w-full object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <AnimatePresence>
              {floats.map((piece) => {
                const point = orbitPoint(piece.angle, piece.radius)
                return (
                  <motion.div
                    key={piece.key}
                    className="build-float pointer-events-none absolute"
                    style={{
                      left: point.left,
                      top: point.top,
                      width: `${piece.size}%`,
                      height: `${piece.size}%`,
                    }}
                    initial={reduce ? false : { opacity: 0, scale: 0.62, x: '-50%', y: '-42%' }}
                    animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%', rotate: piece.rot }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.7, x: '-50%', y: '-58%' }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 22, mass: 0.7 }}
                  >
                    <Image src={piece.src} alt="" width={140} height={140} unoptimized className="h-full w-full object-contain" />
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>
        <div className="min-w-0">
          <Field label="Size">
            {SIZES.map((item) => (
              <Choice key={item.id} pressed={size === item.id} onClick={() => setSize(item.id)}>
                {item.label} {item.hint}
              </Choice>
            ))}
          </Field>
          <Field label="Dough">
            {DOUGHS.map((item) => (
              <Choice key={item.id} pressed={dough === item.id} onClick={() => setDough(item.id)}>
                {item.label}
              </Choice>
            ))}
          </Field>
          <Field label="Sauce">
            {SAUCES.map((item) => (
              <Choice key={item.id} pressed={sauce === item.id} onClick={() => setSauce(item.id)}>
                {item.label}
              </Choice>
            ))}
          </Field>
          <Field label="Cheese">
            {CHEESES.map((item) => (
              <Choice key={item.id} pressed={cheese === item.id} onClick={() => setCheese(item.id)}>
                {item.label}
              </Choice>
            ))}
          </Field>
          <Field label="Toppings">
            {TOPPINGS.map((item) => (
              <Choice key={item.id} pressed={toppings.includes(item.id)} onClick={() => toggleTopping(item.id)}>
                {item.label}
              </Choice>
            ))}
          </Field>
          <Field label="Finish / Heat">
            {FINISHES.map((item) => (
              <Choice key={item.id} pressed={finish === item.id} onClick={() => setFinish(item.id)}>
                {item.label}
              </Choice>
            ))}
          </Field>
          <div
            className="mt-8 rounded-[1.75rem] border border-current/10 p-5 sm:p-6"
            style={{ background: 'color-mix(in srgb, var(--bg-light) 55%, transparent)' }}
          >
            <p className="eyebrow">Tasting summary</p>
            <p className="mt-3 font-serif text-2xl font-normal leading-snug">{summary.title}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-75">{summary.body}</p>
            <p className="mt-5 text-[13px] leading-relaxed tracking-[0.01em] opacity-80">{recipeLine}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <p className="font-serif text-3xl">{formatPrice(displayPrice)}</p>
              <button
                type="button"
                className="btn-accent inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[13px] font-medium"
                onClick={() => {
                  addCustom({
                    name: 'Custom pizza',
                    price,
                    image: baseSrc,
                    summary: `${summary.title} ${summary.body}`,
                    size,
                  })
                  openDrawer({ view: 'bag' })
                }}
              >
                Add custom pizza to order · {formatPrice(displayPrice)}
              </button>
            </div>
          </div>
          <button
            type="button"
            className="mt-4 text-sm underline decoration-current/30 underline-offset-4"
            onClick={() => {
              setSize('classic')
              setDough(DEFAULTS.dough)
              setSauce(DEFAULTS.sauce)
              setCheese(DEFAULTS.cheese)
              setToppings(DEFAULTS.toppings)
              setFinish(DEFAULTS.finish)
            }}
          >
            Reset pizza
          </button>
        </div>
      </div>
    </section>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mt-6 first:mt-0">
      <legend className="eyebrow mb-2.5">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Choice({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'min-h-11 rounded-full border px-3.5 py-2 text-[13px] transition-[background,border-color,color,transform] duration-200 sm:px-4 sm:text-sm',
        pressed ? 'btn-accent border-transparent' : 'border-current/15 hover:border-current/35',
      )}
    >
      {children}
    </button>
  )
}

function describe(dough: Dough, sauce: Sauce, cheese: Cheese, toppings: Topping[], finish: Finish) {
  const doughLine: Record<Dough, string> = {
    classic: 'A classic crust',
    thin: 'A thin, blistered crust',
    thick: 'A thick, airy crust',
  }
  const sauceLine: Record<Sauce, string> = {
    tomato: 'San Marzano tomato',
    pesto: 'basil pesto',
    bbq: 'a dark barbecue glaze',
    white: 'a white garlic cream',
  }
  const cheeseLine: Record<Cheese, string> = {
    mozzarella: 'fresh mozzarella',
    four: 'four melted cheeses',
    burrata: 'a whole burrata',
  }
  const toppingLine = toppings.length
    ? toppings.map((id) => TOPPINGS.find((item) => item.id === id)?.label.toLowerCase()).join(', ')
    : 'no extra toppings'
  const finishLine: Record<Finish, string> = {
    mild: 'Finished mild, so the dough stays sweet.',
    fired: 'Wood-fired until the rim blisters.',
    inferno: 'Finished hot, with chili oil at the edge.',
  }
  return {
    title: `${doughLine[dough]} with ${sauceLine[sauce]}.`,
    body: `${cheeseLine[cheese][0].toUpperCase()}${cheeseLine[cheese].slice(1)}, ${toppingLine}. ${finishLine[finish]}`,
  }
}
