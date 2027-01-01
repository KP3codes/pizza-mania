'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { ExtraPhoto } from '@/components/ExtraPhoto'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import {
  extraCategories,
  formatPrice,
  menuCategories,
  pairings,
  pizzas,
  type DietTag,
  type ExtraKind,
  type Pairing,
  type Pizza,
} from '@/lib/menu'
import { scrollToSelector } from '@/lib/scroll'
import { cn } from '@/lib/cn'

type MenuTab = 'all' | 'pizza' | ExtraKind
type DietFilter = 'all' | 'veg' | 'spicy'

const TABS: Array<{ id: MenuTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pizza', label: 'Pizzas' },
  { id: 'side', label: 'Sides' },
  { id: 'dip', label: 'Dips' },
  { id: 'drink', label: 'Drinks' },
  { id: 'sweet', label: 'Sweets' },
]

const DIETS: Array<{ id: DietFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'spicy', label: 'Spicy' },
]

function matchesDiet(diet: DietTag[], filter: DietFilter) {
  if (filter === 'veg') return diet.includes('Veg')
  if (filter === 'spicy') return diet.includes('Spicy')
  return true
}

export function MenuShowcase() {
  const { setPizzaId } = useTheme()
  const [tab, setTab] = useState<MenuTab>('all')
  const [diet, setDiet] = useState<DietFilter>('all')

  const showPizza = tab === 'all' || tab === 'pizza'
  const extraKinds = extraCategories.filter((category) => tab === 'all' || tab === category.id)

  const visiblePizzas = useMemo(
    () => pizzas.filter((pizza) => matchesDiet(pizza.diet, diet)),
    [diet],
  )

  return (
    <section id="menu" data-tone="light" className="menu-canvas scroll-mt-24 overflow-x-clip">
      <div className="mx-auto max-w-[1380px] px-4 py-12 sm:px-8 sm:py-20 lg:px-12 lg:py-28">
        <p className="text-[13px] font-medium tracking-[0.04em] text-[#4A3A34]/80">Choose your craving</p>
        <h2 className="mt-3 font-display text-[clamp(4.4rem,16vw,10.5rem)] leading-[0.8] tracking-[-0.02em] text-[#D94B43]">PIZZA.</h2>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Menu categories">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  'min-h-11 shrink-0 rounded-full px-4 text-[13px] font-medium',
                  tab === item.id ? 'bg-[#3A1614] text-[#F5F0E8]' : 'border border-[#3A1614]/15 text-[#3A1614]',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dietary filters">
            {DIETS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={diet === item.id}
                onClick={() => setDiet(item.id)}
                className={cn(
                  'min-h-11 rounded-full px-4 text-[13px] font-medium',
                  diet === item.id ? 'bg-[#D94B43] text-white' : 'border border-[#3A1614]/15 text-[#3A1614]',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-10 lg:mt-14 lg:gap-16">
          {showPizza
            ? menuCategories.map((category) => {
                const items = visiblePizzas.filter((pizza) => pizza.collection === category.id)
                if (!items.length) return null
                return (
                  <div key={category.id} id={category.id} className="min-w-0 scroll-mt-[4.5rem]">
                    <div className="mb-6 flex flex-col items-start gap-2 border-b border-black/15 pb-4 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6">
                      <h3 className="font-display text-2xl uppercase tracking-wide text-[#3A1614] sm:text-3xl lg:text-4xl">{category.title}</h3>
                      <p className="max-w-md text-left font-serif text-[13px] italic leading-snug text-[#3A1614]/55 sm:text-right sm:text-sm">{category.blurb}</p>
                    </div>
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                      {items.map((item) => (
                        <li key={item.id} className="min-w-0">
                          <PizzaCard
                            item={item}
                            collection={category.collection}
                            onExplore={() => {
                              setPizzaId(item.id)
                              scrollToSelector('#hero')
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })
            : null}

          {extraKinds.map((category) => {
            const items = pairings.filter((item) => item.kind === category.id && matchesDiet([...item.diet], diet))
            if (!items.length) return null
            return (
              <div key={category.id} id={category.id} className="min-w-0 scroll-mt-[4.5rem]">
                <div className="mb-6 flex flex-col items-start gap-2 border-b border-black/15 pb-4 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6">
                  <h3 className="font-display text-2xl uppercase tracking-wide text-[#3A1614] sm:text-3xl lg:text-4xl">{category.title}</h3>
                  <p className="max-w-md text-left font-serif text-[13px] italic leading-snug text-[#3A1614]/55 sm:text-right sm:text-sm">{category.blurb}</p>
                </div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {items.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <ExtraCard item={item} />
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function DietTags({ diet }: { diet: readonly DietTag[] }) {
  return (
    <span className="mt-3 flex flex-wrap gap-1.5">
      {diet.map((tag) => (
        <span key={tag} className="rounded-full border border-current/15 px-2.5 py-1 text-[11px] tracking-wide">
          {tag}
        </span>
      ))}
    </span>
  )
}

function PizzaCard({ item, collection, onExplore }: { item: Pizza; collection: string; onExplore: () => void }) {
  const { addPizza, openDrawer } = useOrder()
  const [added, setAdded] = useState(false)

  return (
    <article
      className="group relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[20px] bg-[#ECE7E1] p-4 text-left text-[#3A1614] transition-colors duration-300 ease-out hover:bg-[var(--menu-fill)] focus-within:bg-[var(--menu-fill)] min-[390px]:p-5 sm:min-h-[34rem] sm:p-6"
      style={{ ['--menu-fill' as string]: item.fill }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-[-8%] top-[22%] z-0 select-none text-center font-display text-[clamp(3.4rem,11vw,5.6rem)] uppercase leading-none tracking-tight text-[#3A1614] opacity-[0.12] transition-opacity duration-300 group-hover:opacity-[0.18] group-focus-within:opacity-[0.18]"
      >
        {item.giant}
      </span>

      <span className="relative z-10 mx-auto block h-40 w-full sm:h-64">
        <span
          aria-hidden
          className="absolute bottom-[5%] left-1/2 h-3 w-[44%] -translate-x-1/2 rounded-full"
          style={{ background: 'radial-gradient(ellipse at center, rgba(20,16,12,0.28) 0, transparent 72%)' }}
        />
        <span className="relative mx-auto block h-full w-[78%] origin-bottom transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04] group-focus-within:-translate-y-1 group-focus-within:scale-[1.04]">
          <Image src={item.image} alt={item.alt} width={800} height={800} unoptimized className="h-full w-full object-contain object-bottom" />
        </span>
      </span>

      <span className="relative z-10 mt-4 flex flex-1 flex-col">
        <span className="block text-[11px] opacity-65">{collection}</span>
        <span className="mt-1 flex items-baseline justify-between gap-3">
          <span className="font-display text-xl leading-[1.05] tracking-tight sm:text-2xl">
            {item.lines[0]}
            <br />
            {item.lines[1]}
          </span>
          <span className="shrink-0 text-sm tabular-nums">{formatPrice(item.price)}</span>
        </span>
        <span className="mt-2.5 line-clamp-3 block text-[12.5px] leading-relaxed opacity-75 sm:min-h-[3.85rem]">{item.note}</span>
        <DietTags diet={item.diet} />
        <span className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <button
            type="button"
            onClick={onExplore}
            aria-label={`Explore ${item.name}`}
            className="inline-flex min-h-11 items-center rounded-full bg-[#3A1614] px-5 py-2 text-xs font-medium text-[#F5F0E8] transition-colors hover:bg-[#2A100E]"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => {
              addPizza(item)
              setAdded(true)
              window.setTimeout(() => setAdded(false), 1200)
              openDrawer({ view: 'bag' })
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-[#F5F0E8] px-4 py-2 text-xs font-medium text-[#3A1614] shadow-[inset_0_0_0_1px_rgba(58,22,20,0.28)] transition-colors hover:bg-white"
          >
            {added ? 'Added' : '+ Order'}
          </button>
        </span>
      </span>
    </article>
  )
}

function ExtraCard({ item }: { item: Pairing }) {
  const { addPairing } = useOrder()
  const [added, setAdded] = useState(false)

  return (
    <article className="flex h-full min-w-0 flex-col rounded-[20px] bg-[#ECE7E1] p-4 text-[#3A1614]">
      <ExtraPhoto item={item} className="aspect-square w-full rounded-[16px]" />
      <div className="mt-3 flex items-start justify-between gap-3">
        <h4 className="font-serif text-xl leading-tight">{item.name}</h4>
        <p className="shrink-0 text-sm tabular-nums">{formatPrice(item.price)}</p>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed opacity-75">{item.note}</p>
      <DietTags diet={item.diet} />
      <button
        type="button"
        onClick={() => {
          addPairing(item)
          setAdded(true)
          window.setTimeout(() => setAdded(false), 1200)
        }}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#3A1614] px-4 text-xs font-medium text-[#F5F0E8]"
      >
        {added ? 'Added' : '+ Add'}
      </button>
    </article>
  )
}
