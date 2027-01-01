'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { pizzas, type Pizza } from '@/lib/menu'
import { applyTheme, heroWash, themeFor, type PizzaTheme } from '@/lib/theme'

type ThemeContextValue = {
  index: number
  pizza: Pizza
  theme: PizzaTheme
  wash: string
  setIndex: (index: number) => void
  setPizzaId: (id: string) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndexState] = useState(0)
  const pizza = pizzas[index] ?? pizzas[0]
  const theme = themeFor(pizza)
  const wash = heroWash(theme)

  const setIndex = useCallback((next: number) => {
    const wrapped = ((next % pizzas.length) + pizzas.length) % pizzas.length
    setIndexState((current) => (current === wrapped ? current : wrapped))
  }, [])

  const setPizzaId = useCallback(
    (id: string) => {
      const next = pizzas.findIndex((item) => item.id === id)
      if (next >= 0) setIndex(next)
    },
    [setIndex],
  )

  useEffect(() => {
    applyTheme(theme, pizza.id)
  }, [pizza.id, theme])

  const value = useMemo(
    () => ({ index, pizza, theme, wash, setIndex, setPizzaId }),
    [index, pizza, theme, wash, setIndex, setPizzaId],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
