import { extraKind, pairingById, pizzaById, type Pairing, type Pizza } from '@/lib/menu'

export const ORDER_STORAGE_KEY = 'pm-order-v1'
export const HISTORY_STORAGE_KEY = 'pm-order-history-v1'
export const HISTORY_LIMIT = 20
export const TAX_RATE = 0.0825

export type SizeId = 'personal' | 'classic' | 'large'
export type CrustId = 'hand-tossed' | 'thin' | 'sourdough'
export type HeatId = 'none' | 'chili' | 'hot-honey' | 'garlic-oil'
export type ExtraId = 'pepperoni' | 'mushroom' | 'olive' | 'basil' | 'chili' | 'tomato'
export type Fulfillment = 'pickup' | 'delivery'
export type PickupSlot = 'asap' | '30' | '45' | '60'
export type PaymentMethod = 'counter' | 'apple-pay' | 'card-pickup'
export type OrderView = 'menu' | 'customize' | 'bag' | 'checkout' | 'confirm' | 'orders'
export type MenuFilter = 'all' | 'classic' | 'bold' | 'side' | 'dip' | 'drink' | 'sweet'
export type DietFilter = 'all' | 'veg' | 'spicy'
export type PromoCode = 'MANIA10' | 'SLICE15' | 'COMBO5'

export type PizzaOptions = {
  size: SizeId
  crust: CrustId
  heat: HeatId
  extras: ExtraId[]
}

export type CartItem = {
  id: string
  pizzaId: string
  name: string
  image: string | null
  custom: boolean
  pairing: boolean
  basePrice: number
  quantity: number
  options: PizzaOptions
  summary?: string
}

export type CheckoutDetails = {
  fulfillment: Fulfillment
  pickupSlot: PickupSlot
  address: string
  deliveryNotes: string
  name: string
  contact: string
  instructions: string
  payment: PaymentMethod
}

export type PlacedOrder = {
  number: string
  placedAt: number
  readyLabel: string
  details: CheckoutDetails
  items: CartItem[]
  subtotal: number
  tax: number
  total: number
  promoCode?: PromoCode | null
  promoDiscount?: number
  comboDiscount?: number
}

export const SIZES: Array<{ id: SizeId; label: string; hint: string; delta: number }> = [
  { id: 'personal', label: '10" Personal', hint: '-$2', delta: -2 },
  { id: 'classic', label: '12" Classic', hint: '+$0', delta: 0 },
  { id: 'large', label: '16" Large', hint: '+$5', delta: 5 },
]

export const CRUSTS: Array<{ id: CrustId; label: string }> = [
  { id: 'hand-tossed', label: 'Hand-Tossed' },
  { id: 'thin', label: 'Thin & Crispy' },
  { id: 'sourdough', label: 'Sourdough' },
]

export const HEATS: Array<{ id: HeatId; label: string; hint?: string; delta: number }> = [
  { id: 'none', label: 'None', delta: 0 },
  { id: 'chili', label: 'Chili Flakes', delta: 0 },
  { id: 'hot-honey', label: 'Hot Honey', hint: '+$1.50', delta: 1.5 },
  { id: 'garlic-oil', label: 'Garlic Oil', delta: 0 },
]

export const EXTRAS: Array<{ id: ExtraId; label: string; delta: number }> = [
  { id: 'pepperoni', label: 'Pepperoni', delta: 2 },
  { id: 'mushroom', label: 'Mushroom', delta: 1.5 },
  { id: 'olive', label: 'Olive', delta: 1 },
  { id: 'basil', label: 'Basil', delta: 1 },
  { id: 'chili', label: 'Chili', delta: 1 },
  { id: 'tomato', label: 'Tomato', delta: 1 },
]

export const PICKUP_SLOTS: Array<{ id: PickupSlot; label: string; ready: string }> = [
  { id: 'asap', label: 'ASAP · 15 min', ready: 'Ready in about 15 minutes' },
  { id: '30', label: '30 min', ready: 'Ready in 30 minutes' },
  { id: '45', label: '45 min', ready: 'Ready in 45 minutes' },
  { id: '60', label: '60 min', ready: 'Ready in 60 minutes' },
]

export const PAYMENTS: Array<{ id: PaymentMethod; label: string; hint: string }> = [
  { id: 'counter', label: 'Pay at Counter', hint: 'Settle when you collect the pie.' },
  { id: 'apple-pay', label: 'Apple Pay', hint: 'Confirm on your device at handoff.' },
  { id: 'card-pickup', label: 'Card on Pickup', hint: 'Tap or insert when the pizza is ready.' },
]

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

export function formatMoney(value: number) {
  return `$${roundMoney(value).toFixed(2)}`
}

export function defaultOptions(): PizzaOptions {
  return { size: 'classic', crust: 'hand-tossed', heat: 'none', extras: [] }
}

export function optionDelta(options: PizzaOptions) {
  const size = SIZES.find((item) => item.id === options.size)?.delta ?? 0
  const heat = HEATS.find((item) => item.id === options.heat)?.delta ?? 0
  const extras = options.extras.reduce((sum, id) => sum + (EXTRAS.find((item) => item.id === id)?.delta ?? 0), 0)
  return roundMoney(size + heat + extras)
}

export function unitPrice(item: Pick<CartItem, 'basePrice' | 'options' | 'pairing'>) {
  if (item.pairing) return roundMoney(item.basePrice)
  return roundMoney(item.basePrice + optionDelta(item.options))
}

export function lineTotal(item: CartItem) {
  return roundMoney(unitPrice(item) * item.quantity)
}

export function cartSubtotal(items: CartItem[]) {
  return roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0))
}

export function cartTax(subtotal: number) {
  return roundMoney(subtotal * TAX_RATE)
}

export function cartTotal(subtotal: number, tax: number) {
  return roundMoney(subtotal + tax)
}

export const COMBO_SAVING = 3

export function comboDiscount(items: CartItem[]) {
  const hasPizza = items.some((item) => !item.pairing)
  const hasDrink = items.some((item) => extraKind(item.pizzaId) === 'drink')
  const hasDip = items.some((item) => extraKind(item.pizzaId) === 'dip')
  return hasPizza && hasDrink && hasDip ? COMBO_SAVING : 0
}

export function normalizePromo(value: string): PromoCode | null {
  const code = value.trim().toUpperCase()
  if (code === 'MANIA10' || code === 'SLICE15' || code === 'COMBO5') return code
  return null
}

export function promoDiscount(code: PromoCode | null, subtotal: number) {
  if (!code) return 0
  if (code === 'MANIA10') return roundMoney(subtotal * 0.1)
  if (code === 'SLICE15') return subtotal > 30 ? roundMoney(subtotal * 0.15) : 0
  return Math.min(5, subtotal)
}

export function priceCart(items: CartItem[], promo: PromoCode | null) {
  const subtotal = cartSubtotal(items)
  const combo = comboDiscount(items)
  const promoOff = promoDiscount(promo, subtotal)
  const discount = roundMoney(Math.min(subtotal, combo + promoOff))
  const taxable = roundMoney(Math.max(0, subtotal - discount))
  const tax = cartTax(taxable)
  return {
    subtotal,
    comboDiscount: combo,
    promoDiscount: promoOff,
    discount,
    tax,
    total: cartTotal(taxable, tax),
  }
}

export function promoMessage(code: PromoCode | null, subtotal: number) {
  if (!code) return ''
  if (code === 'SLICE15' && subtotal <= 30) return 'SLICE15 needs an order over $30.'
  return `${code} applied.`
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

function labelOf<T extends string>(list: Array<{ id: T; label: string }>, id: T) {
  return list.find((item) => item.id === id)?.label ?? id
}

export function optionPills(options: PizzaOptions) {
  const parts = [labelOf(SIZES, options.size), labelOf(CRUSTS, options.crust)]
  if (options.heat !== 'none') parts.push(labelOf(HEATS, options.heat))
  for (const extra of options.extras) parts.push(`Extra ${labelOf(EXTRAS, extra)}`)
  return parts
}

export function optionSummary(options: PizzaOptions) {
  return optionPills(options).join(' · ')
}

export function qtyForPizza(items: CartItem[], pizzaId: string) {
  return items.reduce((sum, item) => (item.pizzaId === pizzaId && !item.custom && !item.pairing ? sum + item.quantity : sum), 0)
}

export function suggestedPairing(items: CartItem[]): Pairing | null {
  const taken = new Set(items.filter((item) => item.pairing).map((item) => item.pizzaId))
  return pairingById(pairingsSafe(taken)) ?? null
}

function pairingsSafe(taken: Set<string>) {
  const ids = ['garlic-knots', 'hot-honey-dip', 'tiramisu', 'blood-orange-soda']
  return ids.find((id) => !taken.has(id)) ?? ids[0]
}

export function optionsMatch(a: PizzaOptions, b: PizzaOptions) {
  if (a.size !== b.size || a.crust !== b.crust || a.heat !== b.heat) return false
  if (a.extras.length !== b.extras.length) return false
  const left = [...a.extras].sort()
  const right = [...b.extras].sort()
  return left.every((value, index) => value === right[index])
}

export function newLineId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function newOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let token = ''
  for (let i = 0; i < 4; i += 1) token += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `PM-${token}`
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function isPhone(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function isContact(value: string) {
  const trimmed = value.trim()
  return isEmail(trimmed) || isPhone(trimmed)
}

export function readyLabelFor(details: CheckoutDetails) {
  if (details.fulfillment === 'delivery') return 'Out for delivery in about 35–45 minutes'
  return PICKUP_SLOTS.find((slot) => slot.id === details.pickupSlot)?.ready ?? 'Ready shortly'
}

export function paymentLabel(id: PaymentMethod) {
  return PAYMENTS.find((item) => item.id === id)?.label ?? id
}

export type TrackStage = {
  label: string
  detail: string
  startSec: number
  endSec: number | null
}

export type TrackSnapshot = {
  stages: TrackStage[]
  index: number
  stage: TrackStage
  elapsedSec: number
  complete: boolean
  progress: number
  remainingSec: number
  etaLabel: string
}

const PICKUP_DONE_SEC = 90
const DELIVERY_DONE_SEC = 100

export function orderStages(order: Pick<PlacedOrder, 'details'>): TrackStage[] {
  if (order.details.fulfillment === 'delivery') {
    const address = order.details.address.trim()
    return [
      { label: 'Order Received', detail: 'Ticket sent to the brick oven', startSec: 0, endSec: 15 },
      {
        label: 'Stretching & Topping',
        detail: 'Hand-stretching dough and layering fresh ingredients',
        startSec: 15,
        endSec: 45,
      },
      {
        label: 'Wood-Fired Baking',
        detail: 'Blistering at 900°F until golden',
        startSec: 45,
        endSec: 75,
      },
      {
        label: 'Out for Delivery',
        detail: `On the way to ${address || 'your address'}`,
        startSec: 75,
        endSec: DELIVERY_DONE_SEC,
      },
      {
        label: 'Delivered',
        detail: 'Left at the door, still warm',
        startSec: DELIVERY_DONE_SEC,
        endSec: null,
      },
    ]
  }
  return [
    { label: 'Order Received', detail: 'Ticket sent to the brick oven', startSec: 0, endSec: 15 },
    {
      label: 'Stretching & Topping',
      detail: 'Hand-stretching dough and layering fresh ingredients',
      startSec: 15,
      endSec: 45,
    },
    {
      label: 'Wood-Fired Baking',
      detail: 'Blistering at 900°F until golden',
      startSec: 45,
      endSec: PICKUP_DONE_SEC,
    },
    {
      label: 'Boxed & Ready',
      detail: 'Sliced, garnished, and waiting for pickup',
      startSec: PICKUP_DONE_SEC,
      endSec: null,
    },
  ]
}

export function trackSnapshot(order: PlacedOrder, now = Date.now()): TrackSnapshot {
  const stages = orderStages(order)
  const elapsedSec = Math.max(0, (now - order.placedAt) / 1000)
  let index = 0
  for (let i = 0; i < stages.length; i += 1) {
    if (elapsedSec >= stages[i].startSec) index = i
  }
  const stage = stages[index] ?? stages[0]
  const closing = [...stages].reverse().find((entry) => entry.endSec === null)
  const total = closing?.startSec ?? stages[stages.length - 1]?.startSec ?? PICKUP_DONE_SEC
  const complete = stage.endSec === null || elapsedSec >= total
  const progress = complete || total <= 0 ? 1 : Math.min(1, elapsedSec / total)
  const remainingSec = complete ? 0 : Math.max(0, total - elapsedSec)
  return {
    stages,
    index,
    stage,
    elapsedSec,
    complete,
    progress,
    remainingSec,
    etaLabel: formatEta(remainingSec, complete, order.details.fulfillment),
  }
}

export function findActiveOrder(orders: PlacedOrder[], now = Date.now()) {
  return orders.find((order) => !trackSnapshot(order, now).complete) ?? null
}

export function orderMayStillBeLive(orders: PlacedOrder[], now = Date.now()) {
  return orders.some((order) => {
    const doneAt = order.placedAt + (order.details.fulfillment === 'delivery' ? DELIVERY_DONE_SEC : PICKUP_DONE_SEC) * 1000
    return now < doneAt
  })
}

export function itemHeadline(item: CartItem) {
  if (item.pairing) return item.name
  return `${item.name} · ${labelOf(SIZES, item.options.size)}`
}

export function formatOrderWhen(placedAt: number, now = Date.now()) {
  const date = new Date(placedAt)
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  const elapsed = now - placedAt
  if (elapsed < 60_000) return `Just now · ${time}`
  if (elapsed < 3_600_000) {
    const mins = Math.max(1, Math.round(elapsed / 60_000))
    return `${mins} min ago · ${time}`
  }
  const dayStart = (ts: number) => {
    const day = new Date(ts)
    day.setHours(0, 0, 0, 0)
    return day.getTime()
  }
  const dayDiff = Math.round((dayStart(now) - dayStart(placedAt)) / 86_400_000)
  if (dayDiff <= 0) return `Today · ${time}`
  if (dayDiff === 1) return `Yesterday · ${time}`
  const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${day} · ${time}`
}

function formatEta(remainingSec: number, complete: boolean, fulfillment: Fulfillment) {
  if (complete) return fulfillment === 'delivery' ? 'Delivered' : 'Ready now'
  const seconds = Math.max(1, Math.ceil(remainingSec))
  if (seconds < 60) return `${seconds}s left`
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest ? `${minutes}m ${rest}s left` : `${minutes}m left`
}

function isSize(value: unknown): value is SizeId {
  return value === 'personal' || value === 'classic' || value === 'large'
}
function isCrust(value: unknown): value is CrustId {
  return value === 'hand-tossed' || value === 'thin' || value === 'sourdough'
}
function isHeat(value: unknown): value is HeatId {
  return value === 'none' || value === 'chili' || value === 'hot-honey' || value === 'garlic-oil'
}
function isExtra(value: unknown): value is ExtraId {
  return value === 'pepperoni' || value === 'mushroom' || value === 'olive' || value === 'basil' || value === 'chili' || value === 'tomato'
}

function parseOptions(value: unknown): PizzaOptions | null {
  if (!value || typeof value !== 'object') return null
  const options = value as Partial<PizzaOptions>
  if (!isSize(options.size) || !isCrust(options.crust) || !isHeat(options.heat)) return null
  const extras = Array.isArray(options.extras) ? options.extras.filter(isExtra) : []
  return { size: options.size, crust: options.crust, heat: options.heat, extras }
}

function parseCartItem(entry: unknown): CartItem | null {
  if (!entry || typeof entry !== 'object') return null
  const item = entry as Partial<CartItem>
  const options = parseOptions(item.options) ?? defaultOptions()
  if (typeof item.id !== 'string' || typeof item.pizzaId !== 'string' || typeof item.name !== 'string') return null
  if (typeof item.basePrice !== 'number' || typeof item.quantity !== 'number') return null
  const quantity = Math.max(1, Math.min(20, Math.round(item.quantity)))
  return {
    id: item.id,
    pizzaId: item.pizzaId,
    name: item.name,
    image: typeof item.image === 'string' ? item.image : null,
    custom: item.custom === true,
    pairing: item.pairing === true,
    basePrice: roundMoney(item.basePrice),
    quantity,
    options,
    summary: typeof item.summary === 'string' ? item.summary : undefined,
  }
}

function parseCheckoutDetails(entry: unknown): CheckoutDetails | null {
  if (!entry || typeof entry !== 'object') return null
  const details = entry as Partial<CheckoutDetails>
  if (details.fulfillment !== 'pickup' && details.fulfillment !== 'delivery') return null
  if (details.pickupSlot !== 'asap' && details.pickupSlot !== '30' && details.pickupSlot !== '45' && details.pickupSlot !== '60') {
    return null
  }
  if (details.payment !== 'counter' && details.payment !== 'apple-pay' && details.payment !== 'card-pickup') return null
  if (typeof details.name !== 'string' || typeof details.address !== 'string') return null
  return {
    fulfillment: details.fulfillment,
    pickupSlot: details.pickupSlot,
    address: details.address,
    deliveryNotes: typeof details.deliveryNotes === 'string' ? details.deliveryNotes : '',
    name: details.name,
    contact: typeof details.contact === 'string' ? details.contact : '',
    instructions: typeof details.instructions === 'string' ? details.instructions : '',
    payment: details.payment,
  }
}

function parsePlacedOrder(entry: unknown): PlacedOrder | null {
  if (!entry || typeof entry !== 'object') return null
  const order = entry as Partial<PlacedOrder>
  if (typeof order.number !== 'string' || !/^PM-[A-Z0-9]{4}$/.test(order.number)) return null
  if (typeof order.placedAt !== 'number' || !Number.isFinite(order.placedAt)) return null
  const details = parseCheckoutDetails(order.details)
  if (!details) return null
  if (!Array.isArray(order.items) || order.items.length === 0) return null
  const items = order.items.flatMap((item) => {
    const parsed = parseCartItem(item)
    return parsed ? [parsed] : []
  })
  if (items.length !== order.items.length) return null
  if (typeof order.subtotal !== 'number' || typeof order.tax !== 'number' || typeof order.total !== 'number') return null
  const promoCode = typeof order.promoCode === 'string' ? normalizePromo(order.promoCode) : null
  return {
    number: order.number,
    placedAt: order.placedAt,
    readyLabel: typeof order.readyLabel === 'string' ? order.readyLabel : readyLabelFor(details),
    details,
    items,
    subtotal: roundMoney(order.subtotal),
    tax: roundMoney(order.tax),
    total: roundMoney(order.total),
    promoCode,
    promoDiscount: typeof order.promoDiscount === 'number' ? roundMoney(order.promoDiscount) : 0,
    comboDiscount: typeof order.comboDiscount === 'number' ? roundMoney(order.comboDiscount) : 0,
  }
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((entry) => {
      const item = parseCartItem(entry)
      return item ? [item] : []
    })
  } catch {
    return []
  }
}

export function parseStoredHistory(raw: string | null): PlacedOrder[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const orders: PlacedOrder[] = []
    for (const entry of parsed) {
      const order = parsePlacedOrder(entry)
      if (!order || seen.has(order.number)) continue
      seen.add(order.number)
      orders.push(order)
      if (orders.length >= HISTORY_LIMIT) break
    }
    return orders
  } catch {
    return []
  }
}

export function rememberOrder(orders: PlacedOrder[], order: PlacedOrder) {
  return [order, ...orders.filter((entry) => entry.number !== order.number)].slice(0, HISTORY_LIMIT)
}

export function pizzaFromId(id: string): Pizza {
  return pizzaById(id)
}
