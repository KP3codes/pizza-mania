'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useOrder } from '@/components/OrderProvider'
import { useTheme } from '@/components/ThemeProvider'
import { formatPrice, menuCategories, pizzas, type Pizza } from '@/lib/menu'
import { scrollToSelector } from '@/lib/scroll'

export function MenuShowcase() {
  const { setPizzaId } = useTheme()

  return (
    <section id="menu" data-tone="light" className="menu-canvas scroll-mt-24 overflow-x-clip">
      <div className="mx-auto max-w-[1380px] px-4 py-12 sm:px-8 sm:py-20 lg:px-12 lg:py-28">
        <p className="text-[13px] font-medium tracking-[0.04em] text-[#4A3A34]/80">Choose your craving</p>
        <h2 className="mt-3 font-display text-[clamp(4.4rem,16vw,10.5rem)] leading-[0.8] tracking-[-0.02em] text-[#D94B43]">PIZZA.</h2>

        <div className="mt-8 flex flex-col gap-10 lg:mt-20 lg:gap-20">
          {menuCategories.map((category) => (
            <div key={category.id} id={category.id} className="min-w-0 scroll-mt-[4.5rem]">
              <div className="mb-6 flex flex-col items-start gap-2 border-b border-black/15 pb-4 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6">
                <h3 className="font-display text-2xl uppercase tracking-wide text-[#3A1614] sm:text-3xl lg:text-4xl">{category.title}</h3>
                <p className="max-w-md text-left font-serif text-[13px] italic leading-snug text-[#3A1614]/55 sm:text-right sm:text-sm">{category.blurb}</p>
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {pizzas
                  .filter((item) => item.collection === category.id)
                  .map((item) => (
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
          ))}
        </div>
      </div>
    </section>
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
        <span className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-current/15 px-2.5 py-1 text-[11px] tracking-wide">
              {tag}
            </span>
          ))}
        </span>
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
