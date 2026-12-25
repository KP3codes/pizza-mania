'use client'

import { useMemo, useState, type ReactNode } from 'react'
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
  { id: 'tomato', label: 'Tomato', price: 0, pizza: '/assets/v2/stage-2-sauce.webp' },
  { id: 'pesto', label: 'Pesto', price: 1, pizza: '/assets/v2/hero-garden-pesto.webp' },
  { id: 'bbq', label: 'BBQ', price: 1, pizza: '/assets/v2/hero-smoky.webp' },
  { id: 'white', label: 'White', price: 1, pizza: '/assets/v2/hero-four-cheese.webp' },
] as const
const CHEESES = [
  { id: 'mozzarella', label: 'Mozzarella', price: 0 },
  { id: 'four', label: 'Four cheese', price: 3 },
  { id: 'burrata', label: 'Burrata', price: 5 },
] as const
const TOPPINGS = [
  { id: 'pepperoni', label: 'Pepperoni', price: 2, src: ingredientSrc.pepperoni },
  { id: 'basil', label: 'Basil', price: 1, src: ingredientSrc['basil-1'] },
  { id: 'chili', label: 'Chili', price: 1, src: ingredientSrc.chili },
  { id: 'mushroom', label: 'Mushroom', price: 2, src: ingredientSrc.mushroom },
  { id: 'olive', label: 'Olive', price: 1, src: ingredientSrc.olive },
  { id: 'tomato', label: 'Tomato', price: 1, src: ingredientSrc.tomato },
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
  const preview = useMemo(() => {
    if (finish === 'inferno' || toppings.includes('chili') || toppings.includes('pepperoni')) {
      return '/assets/v2/hero-inferno.webp'
    }
    if (cheese === 'mozzarella' && sauce === 'tomato' && toppings.length <= 1) {
      return '/assets/v2/stage-4-finished.webp'
    }
    if (cheese === 'burrata' || toppings.includes('mushroom')) return '/assets/v2/hero-luxurious.webp'
    if (sauce === 'pesto') return '/assets/v2/hero-garden-pesto.webp'
    if (sauce === 'bbq') return '/assets/v2/hero-smoky.webp'
    if (cheese === 'four' || sauce === 'white') return '/assets/v2/hero-four-cheese.webp'
    return '/assets/v2/hero-margherita.webp'
  }, [cheese, finish, sauce, toppings])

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

  const toggleTopping = (id: Topping) => {
    setToppings((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <section id="build" data-tone={theme.scheme} className="theme-wash" style={{ color: theme.ink, backgroundColor: theme.bg }}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 sm:gap-12 sm:py-24 md:px-10 lg:grid-cols-2 lg:py-28">
        <div className="min-w-0">
          <p className="eyebrow text-accent">Build your own pizza</p>
          <h2 className="headline mt-4 max-w-md text-[clamp(2.35rem,8vw,3.75rem)]">A pie that tells the truth.</h2>
          <div className="relative mx-auto mt-8 aspect-square w-[min(78vw,340px)]">
            <div
              aria-hidden
              className="absolute bottom-[4%] left-1/2 h-4 w-[50%] -translate-x-1/2"
              style={{ background: 'radial-gradient(ellipse at center, rgba(20,16,12,0.28) 0, transparent 72%)' }}
            />
            <Image src={preview} alt="" width={1200} height={1200} unoptimized className="relative h-full w-full object-contain" />
            {toppings.map((id, toppingIndex) => {
              const topping = TOPPINGS.find((item) => item.id === id)
              if (!topping) return null
              const angle = (toppingIndex / Math.max(toppings.length, 1)) * Math.PI * 2
              return (
                <Image
                  key={id}
                  src={topping.src}
                  alt=""
                  width={80}
                  height={80}
                  unoptimized
                  className="pointer-events-none absolute h-10 w-10 object-contain sm:h-12 sm:w-12"
                  style={{
                    left: `${50 + Math.cos(angle) * 28}%`,
                    top: `${50 + Math.sin(angle) * 28}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )
            })}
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
                    image: preview,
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
