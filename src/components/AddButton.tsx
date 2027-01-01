'use client'

import { useEffect, useRef, useState } from 'react'
import { MagneticButton } from '@/components/react-bits/MagneticButton'
import { useOrder } from '@/components/OrderProvider'
import { pizzaById } from '@/lib/menu'
import { cn } from '@/lib/cn'

type AddButtonProps = {
  item: { id: string; name: string; price: number; image: string }
  label?: string
  className?: string
}

export function AddButton({ item, label = 'Add', className }: AddButtonProps) {
  const { addPizza, addItem, openDrawer } = useOrder()
  const [added, setAdded] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  return (
    <MagneticButton
      className={cn('min-h-11 min-w-[7.5rem]', className)}
      ariaLabel={added ? `${item.name} added to order` : `Add ${item.name} to order`}
      onClick={() => {
        const pizza = pizzaById(item.id)
        if (pizza.id === item.id) addPizza(pizza)
        else addItem(item)
        openDrawer({ view: 'bag' })
        setAdded(true)
        if (timer.current) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setAdded(false), 1100)
      }}
    >
      {added ? 'Added' : label}
    </MagneticButton>
  )
}
