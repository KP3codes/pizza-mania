'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { useOrder } from '@/components/OrderProvider'
import { PizzaArt } from '@/components/PizzaArt'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice } from '@/lib/menu'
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

const SIZE_SCALE: Record<SizeId, { scale: number; tag: string }> = {
  personal: { scale: 0.84, tag: '10"' },
  classic: { scale: 0.94, tag: '12"' },
  large: { scale: 1.04, tag: '16"' },
}

export function BuildPizza() {
  const { theme } = useTheme()
  const { addCustom, openDrawer } = useOrder()
  const [size, setSize] = useState<SizeId>('classic')
  const [dough, setDough] = useState<Dough>(DEFAULTS.dough)
  const [sauce, setSauce] = useState<Sauce>(DEFAULTS.sauce)
  const [cheese, setCheese] = useState<Cheese>(DEFAULTS.cheese)
  const [toppings, setToppings] = useState<Topping[]>(DEFAULTS.toppings)
  const [finish, setFinish] = useState<Finish>(DEFAULTS.finish)

  const sauceMeta = SAUCES.find((item) => item.id === sauce) ?? SAUCES[0]
  const sizeLook = SIZE_SCALE[size]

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

  const toggleTopping = (id: Topping) => {
    setToppings((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <section id="build" data-tone={theme.scheme} className="theme-wash scroll-mt-24" style={{ color: theme.ink, backgroundColor: theme.bg }}>
      <div className="build-layout mx-auto grid max-w-6xl items-center gap-6 px-5 py-12 sm:gap-12 sm:px-6 sm:py-24 md:px-10 lg:grid-cols-2 lg:gap-10 lg:py-28">
        <div className="build-copy min-w-0">
          <p className="eyebrow text-accent">Build your own pizza</p>
          <h2 className="headline mt-3 max-w-md text-[clamp(2.1rem,8vw,3.75rem)] lg:mt-4">A pie that tells the truth.</h2>
        </div>
        <div className="build-studio">
          <div className="build-pizza-frame relative mx-auto aspect-square w-[min(52vw,196px)] lg:mt-8 lg:mb-6 lg:w-[min(86vw,460px)]">
            <div
              className="build-pizza-stage absolute inset-[2%]"
              style={{ transform: `scale(${sizeLook.scale})` }}
            >
              <PizzaArt dough={dough} sauce={sauce} cheese={cheese} toppings={toppings} finish={finish} />
            </div>
            <span className="build-size-readout">{sizeLook.tag}</span>
          </div>
        </div>
        <div className="build-options min-w-0">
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
                    image: `/assets/v2/custom/custom-${sauce}-${cheese}.webp`,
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
            className="mt-4 inline-flex min-h-11 items-center text-sm underline decoration-current/30 underline-offset-4"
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
    <fieldset className="mt-4 first:mt-0 lg:mt-6">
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
