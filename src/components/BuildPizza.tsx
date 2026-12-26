'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, ingredientSrc } from '@/lib/menu'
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

const SIZE_LOOK: Record<SizeId, { scale: number; tag: string }> = {
  personal: { scale: 0.84, tag: '10"' },
  classic: { scale: 0.94, tag: '12"' },
  large: { scale: 1.04, tag: '16"' },
}

const DOUGH_LOOK: Record<
  Dough,
  { filter: string; shadow: string; bump: number; contact: string; contactWidth: string }
> = {
  thin: {
    filter: 'contrast(1.08) saturate(1.03)',
    shadow: 'drop-shadow(0 4px 5px rgba(20,12,10,0.3))',
    bump: 0.985,
    contact: 'rgba(20,16,12,0.36)',
    contactWidth: '42%',
  },
  classic: {
    filter: 'none',
    shadow: 'drop-shadow(0 16px 18px rgba(20,12,10,0.28))',
    bump: 1,
    contact: 'rgba(20,16,12,0.28)',
    contactWidth: '50%',
  },
  thick: {
    filter: 'sepia(0.14) saturate(1.1) brightness(1.03)',
    shadow: 'drop-shadow(0 26px 28px rgba(20,12,10,0.4))',
    bump: 1.035,
    contact: 'rgba(20,16,12,0.34)',
    contactWidth: '58%',
  },
}

const FINISH_FILTER: Record<Finish, string> = {
  mild: 'brightness(1.04) contrast(0.96)',
  fired: 'contrast(1.05) saturate(1.04)',
  inferno: 'contrast(1.12) saturate(1.08) brightness(0.96)',
}

const TOPPING_LOOK: Record<Topping, { count: number; size: number; srcs: string[] }> = {
  pepperoni: { count: 8, size: 11, srcs: [ingredientSrc.pepperoni] },
  basil: { count: 8, size: 11, srcs: [ingredientSrc['basil-1'], ingredientSrc['basil-2']] },
  chili: { count: 7, size: 8, srcs: [ingredientSrc.chili] },
  mushroom: { count: 8, size: 10, srcs: [ingredientSrc.mushroom] },
  olive: { count: 9, size: 7, srcs: [ingredientSrc.olive] },
  tomato: { count: 7, size: 11, srcs: [ingredientSrc['tomato-slice']] },
}

const CUSTOM_BASES = SAUCES.flatMap((sauce) =>
  CHEESES.map((cheese) => customBase(sauce.id, cheese.id)),
)

function customBase(sauce: Sauce, cheese: Cheese) {
  return `/assets/v2/custom/custom-${sauce}-${cheese}.webp`
}

function hashSeed(input: string) {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function unit(seed: number) {
  const next = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0
  return (next % 10000) / 10000
}

type ScatterPiece = {
  key: string
  src: string
  x: number
  y: number
  rot: number
  size: number
}

function scatterTopping(topping: Topping, cheese: Cheese): ScatterPiece[] {
  const look = TOPPING_LOOK[topping]
  const minR = cheese === 'burrata' ? 23 : 14
  const maxR = cheese === 'burrata' ? 34 : 32
  return Array.from({ length: look.count }, (_, index) => {
    const seed = hashSeed(`${topping}-${index}`)
    const angle = unit(seed) * Math.PI * 2 + index * 0.73
    const radius = minR + unit(seed + 17) * (maxR - minR)
    const sizeJitter = 0.9 + unit(seed + 31) * 0.2
    return {
      key: `${topping}-${index}`,
      src: look.srcs[index % look.srcs.length],
      x: 50 + Math.cos(angle) * radius,
      y: 50 + Math.sin(angle) * radius,
      rot: Math.round(unit(seed + 53) * 360),
      size: look.size * sizeJitter,
    }
  })
}

const INFERNO_FLAKES = Array.from({ length: 18 }, (_, index) => {
  const seed = hashSeed(`inferno-${index}`)
  const angle = unit(seed) * Math.PI * 2
  const radius = 12 + unit(seed + 9) * 20
  return {
    key: `flake-${index}`,
    x: 50 + Math.cos(angle) * radius,
    y: 50 + Math.sin(angle) * radius,
    rot: Math.round(unit(seed + 21) * 180),
    w: 2.1 + unit(seed + 4) * 2.2,
    h: 1.0 + unit(seed + 8) * 1.1,
    oil: index % 3 === 0,
  }
})

export function BuildPizza() {
  const { theme } = useTheme()
  const { addCustom, openDrawer } = useOrder()
  const [size, setSize] = useState<SizeId>('classic')
  const [dough, setDough] = useState<Dough>(DEFAULTS.dough)
  const [sauce, setSauce] = useState<Sauce>(DEFAULTS.sauce)
  const [cheese, setCheese] = useState<Cheese>(DEFAULTS.cheese)
  const [toppings, setToppings] = useState<Topping[]>(DEFAULTS.toppings)
  const [finish, setFinish] = useState<Finish>(DEFAULTS.finish)
  const baseSrc = customBase(sauce, cheese)
  const [baseLayer, setBaseLayer] = useState({
    current: baseSrc,
    outgoing: null as string | null,
    gen: 0,
    dir: 1 as 1 | -1,
  })
  const clearTimer = useRef(0)

  useEffect(() => {
    const urls = [
      ...CUSTOM_BASES,
      ...Object.values(TOPPING_LOOK).flatMap((item) => item.srcs),
    ]
    urls.forEach((src) => {
      const img = new window.Image()
      img.src = src
    })
  }, [])

  useEffect(() => {
    setBaseLayer((prev) => {
      if (prev.current === baseSrc) return prev
      return {
        current: baseSrc,
        outgoing: prev.current,
        gen: prev.gen + 1,
        dir: prev.dir === 1 ? -1 : 1,
      }
    })
  }, [baseSrc])

  useEffect(() => {
    if (!baseLayer.outgoing) return
    const gen = baseLayer.gen
    window.clearTimeout(clearTimer.current)
    clearTimer.current = window.setTimeout(() => {
      setBaseLayer((current) => (current.gen === gen ? { ...current, outgoing: null } : current))
    }, 320)
    return () => window.clearTimeout(clearTimer.current)
  }, [baseLayer.gen, baseLayer.outgoing])

  const sauceMeta = SAUCES.find((item) => item.id === sauce) ?? SAUCES[0]
  const sizeLook = SIZE_LOOK[size]
  const doughLook = DOUGH_LOOK[dough]
  const stageScale = sizeLook.scale * doughLook.bump
  const pizzaFilter = [doughLook.filter, FINISH_FILTER[finish], doughLook.shadow]
    .filter((part) => part && part !== 'none')
    .join(' ')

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
  const pieces = useMemo(
    () => toppings.flatMap((id) => scatterTopping(id, cheese)),
    [cheese, toppings],
  )

  const toggleTopping = (id: Topping) => {
    setToppings((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <section id="build" data-tone={theme.scheme} className="theme-wash" style={{ color: theme.ink, backgroundColor: theme.bg }}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 sm:gap-12 sm:py-24 md:px-10 lg:grid-cols-2 lg:py-28">
        <div className="min-w-0">
          <p className="eyebrow text-accent">Build your own pizza</p>
          <h2 className="headline mt-4 max-w-md text-[clamp(2.35rem,8vw,3.75rem)]">A pie that tells the truth.</h2>
          <div className="relative mx-auto mt-8 aspect-square w-[min(82vw,380px)] overflow-visible">
            <div
              className="build-pizza-stage absolute inset-0"
              style={{ transform: `scale(${stageScale})` }}
            >
              <div
                aria-hidden
                className="absolute bottom-[3%] left-1/2 h-4 -translate-x-1/2 transition-[width,background] duration-300"
                style={{
                  width: doughLook.contactWidth,
                  background: `radial-gradient(ellipse at center, ${doughLook.contact} 0, transparent 72%)`,
                }}
              />
              <div className="build-pizza-bake absolute inset-0" style={{ filter: pizzaFilter }}>
                {baseLayer.outgoing ? (
                  <div
                    key={`out-${baseLayer.gen}`}
                    className={cn('build-base absolute inset-0', baseLayer.dir === 1 ? 'build-base-out-next' : 'build-base-out-prev')}
                  >
                    <Image src={baseLayer.outgoing} alt="" width={900} height={900} unoptimized className="h-full w-full object-contain" />
                  </div>
                ) : null}
                <div
                  key={`in-${baseLayer.current}-${baseLayer.gen}`}
                  className={cn(
                    'build-base absolute inset-0',
                    baseLayer.outgoing ? (baseLayer.dir === 1 ? 'build-base-in-next' : 'build-base-in-prev') : undefined,
                  )}
                >
                  <Image
                    src={baseLayer.current}
                    alt={`${sauce} sauce with ${cheese} cheese`}
                    width={900}
                    height={900}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </div>
                {pieces.map((piece) => (
                  <span
                    key={piece.key}
                    className="build-topping pointer-events-none absolute"
                    style={
                      {
                        left: `${piece.x}%`,
                        top: `${piece.y}%`,
                        width: `${piece.size}%`,
                        height: `${piece.size}%`,
                        '--rot': `${piece.rot}deg`,
                      } as CSSProperties
                    }
                  >
                    <Image
                      src={piece.src}
                      alt=""
                      width={120}
                      height={120}
                      unoptimized
                      className="h-full w-full object-contain"
                    />
                  </span>
                ))}
                {finish === 'inferno' ? (
                  <div className="build-inferno pointer-events-none absolute inset-0" aria-hidden>
                    {INFERNO_FLAKES.map((flake) => (
                      <span
                        key={flake.key}
                        className={flake.oil ? 'build-oil' : 'build-flake'}
                        style={{
                          left: `${flake.x}%`,
                          top: `${flake.y}%`,
                          width: `${flake.w}%`,
                          height: `${flake.h}%`,
                          transform: `translate(-50%, -50%) rotate(${flake.rot}deg)`,
                        }}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
              <span className="build-size-tag">{sizeLook.tag}</span>
            </div>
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
            className="mt-8 rounded-3xl border border-current/10 p-5"
            style={{ background: 'color-mix(in srgb, var(--bg-light) 55%, transparent)' }}
          >
            <p className="eyebrow">Tasting summary</p>
            <p className="mt-3 font-serif text-2xl font-normal leading-snug">{summary.title}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-75">{summary.body}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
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
    <fieldset className="mt-5">
      <legend className="eyebrow mb-2">{label}</legend>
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
        'min-h-11 rounded-full border px-3.5 py-2 text-[13px] sm:px-4 sm:text-sm',
        pressed ? 'btn-accent border-transparent' : 'border-current/20',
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
