'use client'

import { useEffect, useRef, useState } from 'react'
import { MagneticButton } from '@/components/react-bits/MagneticButton'
import { useOrder } from '@/components/OrderProvider'
import type { OrderLine } from '@/lib/menu'
import { cn } from '@/lib/cn'

type AddButtonProps = {
  item: OrderLine
  label?: string
  className?: string
}

export function AddButton({ item, label = 'Add', className }: AddButtonProps) {
  const { addItem } = useOrder()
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
        addItem(item)
        setAdded(true)
        if (timer.current) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setAdded(false), 1100)
      }}
    >
      {added ? 'Added' : label}
    </MagneticButton>
  )
}
