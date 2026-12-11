'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { OrderLine } from '@/lib/menu'

export type CartItem = OrderLine & { qty: number }

type OrderContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (item: OrderLine) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
}

const OrderContext = createContext<OrderContextValue | null>(null)

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)

  const addItem = useCallback((item: OrderLine) => {
    setItems((prev) => {
      const found = prev.find((entry) => entry.id === item.id)
      if (!found) return [...prev, { ...item, qty: 1 }]
      return prev.map((entry) => (entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry))
    })
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) =>
      prev.flatMap((entry) => {
        if (entry.id !== id) return [entry]
        if (qty <= 0) return []
        return [{ ...entry, qty }]
      }),
    )
  }, [])

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((entry) => entry.id !== id))
  }, [])

  const clear = useCallback(() => setItems([]), [])
  const openCart = useCallback(() => setOpen(true), [])
  const closeCart = useCallback(() => setOpen(false), [])

  const count = items.reduce((total, item) => total + item.qty, 0)
  const subtotal = items.reduce((total, item) => total + item.qty * item.price, 0)

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQty,
      remove,
      clear,
    }),
    [items, count, subtotal, isOpen, openCart, closeCart, addItem, setQty, remove, clear],
  )

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

export function useOrder() {
  const context = useContext(OrderContext)
  if (!context) throw new Error('useOrder must be used within OrderProvider')
  return context
}
