'use client'

import {
  cartCount,
  defaultOptions,
  normalizePromo,
  priceCart,
  promoMessage,
  HISTORY_STORAGE_KEY,
  newLineId,
  newOrderNumber,
  optionsMatch,
  ORDER_STORAGE_KEY,
  parseStoredCart,
  parseStoredHistory,
  readyLabelFor,
  rememberOrder,
  type CartItem,
  type CheckoutDetails,
  type OrderView,
  type PizzaOptions,
  type PlacedOrder,
  type PromoCode,
} from '@/lib/order'
import { pairingById, pizzaById, type Pairing, type Pizza } from '@/lib/menu'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type OpenOpts = {
  view?: OrderView
  pizzaId?: string
  notice?: string
}

type CustomPizzaInput = {
  name: string
  price: number
  image: string
  summary: string
  size?: PizzaOptions['size']
}

type OrderContextValue = {
  items: CartItem[]
  hydrated: boolean
  count: number
  subtotal: number
  tax: number
  total: number
  promoCode: PromoCode | null
  promoDiscount: number
  comboDiscount: number
  discount: number
  applyPromo: (code: string) => boolean
  clearPromo: () => void
  makeCombo: () => void
  isOpen: boolean
  open: boolean
  view: OrderView
  customizePizzaId: string | null
  notice: string | null
  placed: PlacedOrder | null
  history: PlacedOrder[]
  editingItemId: string | null
  openCart: () => void
  closeCart: () => void
  openDrawer: (opts?: OpenOpts) => void
  closeDrawer: () => void
  setView: (view: OrderView) => void
  openCustomize: (pizzaId: string) => void
  openEditItem: (id: string) => void
  addPizza: (pizza: Pizza, options?: Partial<PizzaOptions>, quantity?: number) => string
  addPairing: (pairing: Pairing, quantity?: number) => string
  addCustom: (input: CustomPizzaInput, quantity?: number) => string
  addItem: (item: { id: string; name: string; price: number; image: string }) => void
  updateItem: (id: string, patch: { options: PizzaOptions; quantity: number; name?: string; basePrice?: number; summary?: string }) => void
  setQty: (id: string, qty: number) => void
  setQuantity: (id: string, quantity: number) => void
  remove: (id: string) => void
  removeItem: (id: string) => void
  clear: () => void
  placeOrder: (details: CheckoutDetails) => PlacedOrder
  startNewOrder: () => void
  openTicket: (number: string) => void
  reorder: (number: string) => void
}

const OrderContext = createContext<OrderContextValue | null>(null)

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [open, setOpen] = useState(false)
  const [view, setViewState] = useState<OrderView>('menu')
  const [customizePizzaId, setCustomizePizzaId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [placed, setPlaced] = useState<PlacedOrder | null>(null)
  const [history, setHistory] = useState<PlacedOrder[]>([])
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [promoCode, setPromoCode] = useState<PromoCode | null>(null)
  const noticeTimer = useRef<number>(0)
  const itemsRef = useRef(items)
  const historyRef = useRef(history)
  itemsRef.current = items
  historyRef.current = history

  useEffect(() => {
    try {
      setItems(parseStoredCart(window.localStorage.getItem(ORDER_STORAGE_KEY)))
    } catch {
      setItems([])
    }
    try {
      setHistory(parseStoredHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY)))
    } catch {
      setHistory([])
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* private mode or quota */
    }
  }, [items, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
    } catch {
      /* private mode or quota */
    }
  }, [history, hydrated])

  const flashNotice = useCallback((message: string) => {
    setNotice(message)
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2200)
  }, [])

  const addLine = useCallback((draft: Omit<CartItem, 'id' | 'quantity'>, quantity = 1) => {
    const qty = Math.max(1, Math.min(20, quantity))
    let lineId = newLineId()
    setItems((prev) => {
      const match = prev.find(
        (item) =>
          item.pizzaId === draft.pizzaId &&
          item.custom === draft.custom &&
          item.pairing === draft.pairing &&
          optionsMatch(item.options, draft.options) &&
          (item.summary ?? '') === (draft.summary ?? ''),
      )
      if (match) {
        lineId = match.id
        return prev.map((item) => (item.id === match.id ? { ...item, quantity: Math.min(20, item.quantity + qty) } : item))
      }
      return [...prev, { ...draft, id: lineId, quantity: qty }]
    })
    return lineId
  }, [])

  const addPizza = useCallback(
    (pizza: Pizza, options?: Partial<PizzaOptions>, quantity = 1) => {
      const next = { ...defaultOptions(), ...options, extras: options?.extras ?? [] }
      const lineId = addLine(
        {
          pizzaId: pizza.id,
          name: pizza.name,
          image: pizza.image,
          custom: false,
          pairing: false,
          basePrice: pizza.price,
          options: next,
        },
        quantity,
      )
      flashNotice(`Added ${pizza.name}`)
      return lineId
    },
    [addLine, flashNotice],
  )

  const addPairing = useCallback(
    (pairing: Pairing, quantity = 1) => {
      const lineId = addLine(
        {
          pizzaId: pairing.id,
          name: pairing.name,
          image: pairing.image,
          custom: false,
          pairing: true,
          basePrice: pairing.price,
          options: defaultOptions(),
        },
        quantity,
      )
      flashNotice(`Added ${pairing.name}`)
      return lineId
    },
    [addLine, flashNotice],
  )

  const addCustom = useCallback(
    (input: CustomPizzaInput, quantity = 1) => {
      const options = { ...defaultOptions(), size: input.size ?? 'classic' }
      const lineId = addLine(
        {
          pizzaId: 'custom',
          name: input.name,
          image: input.image,
          custom: true,
          pairing: false,
          basePrice: input.price,
          options,
          summary: input.summary,
        },
        quantity,
      )
      flashNotice(`Added ${input.name}`)
      return lineId
    },
    [addLine, flashNotice],
  )

  const addItem = useCallback(
    (item: { id: string; name: string; price: number; image: string }) => {
      const pizza = pizzaById(item.id)
      if (pizza.id === item.id) {
        addPizza(pizza)
        return
      }
      const pairing = pairingById(item.id)
      if (pairing) {
        addPairing(pairing)
        return
      }
      addCustom({ name: item.name, price: item.price, image: item.image, summary: item.name })
    },
    [addCustom, addPairing, addPizza],
  )

  const updateItem = useCallback(
    (id: string, patch: { options: PizzaOptions; quantity: number; name?: string; basePrice?: number; summary?: string }) => {
      setItems((prev) => {
        const current = prev.find((item) => item.id === id)
        if (!current) return prev
        const quantity = Math.max(1, Math.min(20, Math.round(patch.quantity)))
        const next: CartItem = {
          ...current,
          name: patch.name ?? current.name,
          basePrice: patch.basePrice ?? current.basePrice,
          options: { ...patch.options, extras: [...patch.options.extras] },
          quantity,
          summary: patch.summary ?? current.summary,
        }
        const match = prev.find(
          (item) =>
            item.id !== id &&
            item.pizzaId === next.pizzaId &&
            item.custom === next.custom &&
            item.pairing === next.pairing &&
            optionsMatch(item.options, next.options) &&
            (item.summary ?? '') === (next.summary ?? ''),
        )
        if (match) {
          return prev
            .filter((item) => item.id !== id)
            .map((item) => (item.id === match.id ? { ...item, quantity: Math.min(20, item.quantity + next.quantity) } : item))
        }
        return prev.map((item) => (item.id === id ? next : item))
      })
    },
    [],
  )

  const setView = useCallback((next: OrderView) => {
    if (next !== 'customize') {
      setCustomizePizzaId(null)
      setEditingItemId(null)
    }
    setViewState(next)
  }, [])

  const openCustomize = useCallback((pizzaId: string) => {
    setEditingItemId(null)
    setCustomizePizzaId(pizzaId)
    setViewState('customize')
    setOpen(true)
  }, [])

  const openEditItem = useCallback((id: string) => {
    const item = itemsRef.current.find((entry) => entry.id === id)
    if (!item) return
    setEditingItemId(id)
    setCustomizePizzaId(item.custom ? 'custom' : item.pizzaId)
    setViewState('customize')
    setOpen(true)
  }, [])

  const openDrawer = useCallback(
    (opts?: OpenOpts) => {
      if (opts?.notice) flashNotice(opts.notice)
      setOpen(true)
      if (opts?.pizzaId && (opts.view === 'customize' || !opts.view)) {
        setEditingItemId(null)
        setCustomizePizzaId(opts.pizzaId)
        setViewState('customize')
        return
      }
      if (opts?.view) {
        if (opts.view !== 'customize') {
          setCustomizePizzaId(null)
          setEditingItemId(null)
        }
        setViewState(opts.view)
        return
      }
      setCustomizePizzaId(null)
      setEditingItemId(null)
      if (placed && items.length === 0) setViewState('confirm')
      else setViewState(items.length ? 'bag' : 'menu')
    },
    [placed, items.length, flashNotice],
  )

  const closeDrawer = useCallback(() => {
    setOpen(false)
    setCustomizePizzaId(null)
    setEditingItemId(null)
    setNotice(null)
  }, [])

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((item) => item.id !== id)
      return prev.map((item) => (item.id === id ? { ...item, quantity: Math.min(20, quantity) } : item))
    })
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const placeOrder = useCallback(
    (details: CheckoutDetails) => {
      const priced = priceCart(items, promoCode)
      const order: PlacedOrder = {
        number: newOrderNumber(),
        placedAt: Date.now(),
        readyLabel: readyLabelFor(details),
        details,
        items: items.map((item) => ({ ...item, options: { ...item.options, extras: [...item.options.extras] } })),
        subtotal: priced.subtotal,
        tax: priced.tax,
        total: priced.total,
        promoCode,
        promoDiscount: priced.promoDiscount,
        comboDiscount: priced.comboDiscount,
      }
      setPlaced(order)
      setHistory((prev) => rememberOrder(prev, order))
      setItems([])
      setPromoCode(null)
      setViewState('confirm')
      setOpen(true)
      return order
    },
    [items, promoCode],
  )

  const applyPromo = useCallback(
    (code: string) => {
      const next = normalizePromo(code)
      if (!next) {
        flashNotice('That code is not on the demo list.')
        return false
      }
      const priced = priceCart(itemsRef.current, next)
      if (next === 'SLICE15' && priced.promoDiscount === 0) {
        flashNotice(promoMessage(next, priced.subtotal))
        return false
      }
      setPromoCode(next)
      flashNotice(promoMessage(next, priced.subtotal))
      return true
    },
    [flashNotice],
  )

  const clearPromo = useCallback(() => setPromoCode(null), [])

  const makeCombo = useCallback(() => {
    const drink = pairingById('blood-orange-soda')
    const dip = pairingById('hot-honey-dip')
    const current = itemsRef.current
    if (drink && !current.some((item) => item.pizzaId === drink.id)) addPairing(drink)
    if (dip && !current.some((item) => item.pizzaId === dip.id)) addPairing(dip)
    flashNotice('Combo deal added: pizza, drink, and dip.')
  }, [addPairing, flashNotice])

  const openTicket = useCallback((number: string) => {
    const order = historyRef.current.find((entry) => entry.number === number)
    if (!order) return
    setPlaced(order)
    setCustomizePizzaId(null)
    setEditingItemId(null)
    setViewState('confirm')
    setOpen(true)
  }, [])

  const reorder = useCallback(
    (number: string) => {
      const order = historyRef.current.find((entry) => entry.number === number)
      if (!order) return
      for (const item of order.items) {
        addLine(
          {
            pizzaId: item.pizzaId,
            name: item.name,
            image: item.image,
            custom: item.custom,
            pairing: item.pairing,
            basePrice: item.basePrice,
            options: { ...item.options, extras: [...item.options.extras] },
            summary: item.summary,
          },
          item.quantity,
        )
      }
      flashNotice(`Reordered from ${order.number}`)
      setCustomizePizzaId(null)
      setEditingItemId(null)
      setViewState('bag')
      setOpen(true)
    },
    [addLine, flashNotice],
  )

  const startNewOrder = useCallback(() => {
    setPlaced(null)
    setItems([])
    setViewState('menu')
    setCustomizePizzaId(null)
    setEditingItemId(null)
  }, [])

  useEffect(() => {
    if (!open) return
    if (view === 'confirm') return
    if (view === 'bag' && items.length === 0) setViewState('menu')
    if (view === 'checkout' && items.length === 0) setViewState('menu')
    if (view === 'customize' && !customizePizzaId) setViewState('menu')
  }, [open, view, items.length, customizePizzaId])

  useEffect(() => {
    return () => window.clearTimeout(noticeTimer.current)
  }, [])

  const value = useMemo<OrderContextValue>(() => {
    const priced = priceCart(items, promoCode)
    return {
      items,
      hydrated,
      count: cartCount(items),
      subtotal: priced.subtotal,
      tax: priced.tax,
      total: priced.total,
      promoCode,
      promoDiscount: priced.promoDiscount,
      comboDiscount: priced.comboDiscount,
      discount: priced.discount,
      applyPromo,
      clearPromo,
      makeCombo,
      isOpen: open,
      open,
      view,
      customizePizzaId,
      notice,
      placed,
      history,
      editingItemId,
      openCart: () => openDrawer(),
      closeCart: closeDrawer,
      openDrawer,
      closeDrawer,
      setView,
      openCustomize,
      openEditItem,
      addPizza,
      addPairing,
      addCustom,
      addItem,
      updateItem,
      setQty: setQuantity,
      setQuantity,
      remove: removeItem,
      removeItem,
      clear,
      placeOrder,
      startNewOrder,
      openTicket,
      reorder,
    }
  }, [
    items,
    promoCode,
    applyPromo,
    clearPromo,
    makeCombo,
    hydrated,
    open,
    view,
    customizePizzaId,
    notice,
    placed,
    history,
    editingItemId,
    openDrawer,
    closeDrawer,
    setView,
    openCustomize,
    openEditItem,
    addPizza,
    addPairing,
    addCustom,
    addItem,
    updateItem,
    setQuantity,
    removeItem,
    clear,
    placeOrder,
    startNewOrder,
    openTicket,
    reorder,
  ])

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

export function useOrder() {
  const context = useContext(OrderContext)
  if (!context) throw new Error('useOrder must be used within OrderProvider')
  return context
}
