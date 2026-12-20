export type OrderLine = {
  id: string
  name: string
  price: number
  image: string
}

export type Pizza = OrderLine & {
  index: string
  kicker: string
  description: string
  tags: string[]
  alt: string
  color: string
  ink: string
}

export const pizzas: Pizza[] = [
  {
    id: 'margherita',
    index: '01',
    name: 'Classic Margherita',
    kicker: 'CLASSIC MARGHERITA',
    description: 'San Marzano tomato, fresh mozzarella, and basil on a blistered crust.',
    tags: ['Tomato', 'Mozzarella', 'Basil'],
    price: 16,
    image: '/assets/v2/hero-margherita.webp',
    alt: 'Classic Margherita pizza',
    color: '#D7193A',
    ink: '#FFFFFF',
  },
  {
    id: 'inferno',
    index: '02',
    name: 'Pepperoni Inferno',
    kicker: 'PEPPERONI INFERNO',
    description: 'Cupped pepperoni, hot honey, and chili oil over molten mozzarella.',
    tags: ['Pepperoni', 'Hot honey', 'Chili'],
    price: 18,
    image: '/assets/v2/hero-inferno.webp',
    alt: 'Pepperoni Inferno pizza',
    color: '#1C1210',
    ink: '#FFFFFF',
  },
  {
    id: 'four-cheese',
    index: '03',
    name: 'Four Cheese Fantasy',
    kicker: 'FOUR CHEESE FANTASY',
    description: 'Mozzarella, gorgonzola, parmesan, and provolone baked on a crisp crust.',
    tags: ['Mozzarella', 'Gorgonzola', 'Parmesan', 'Provolone'],
    price: 19,
    image: '/assets/v2/hero-four-cheese.webp',
    alt: 'Four cheese pizza',
    color: '#F3C94E',
    ink: '#1A100E',
  },
  {
    id: 'garden',
    index: '04',
    name: 'Garden Pesto',
    kicker: 'GARDEN PESTO',
    description: 'Basil pesto, charred zucchini, cherry tomatoes, and red onions.',
    tags: ['Pesto', 'Zucchini', 'Tomato', 'Onion'],
    price: 17,
    image: '/assets/v2/hero-garden-pesto.webp',
    alt: 'Garden pesto pizza',
    color: '#1B9A58',
    ink: '#FFFFFF',
  },
  {
    id: 'smoky',
    index: '05',
    name: 'Smoky BBQ Chicken',
    kicker: 'SMOKY BBQ CHICKEN',
    description: 'Charred chicken, smoked onion, and a dark glaze from the wood oven.',
    tags: ['Chicken', 'Smoked onion', 'Glaze'],
    price: 20,
    image: '/assets/v2/hero-smoky.webp',
    alt: 'Smoky barbecue chicken pizza',
    color: '#C4512A',
    ink: '#FFFFFF',
  },
  {
    id: 'luxurious',
    index: '06',
    name: 'Truffle Burrata',
    kicker: 'TRUFFLE BURRATA',
    description: 'Black truffle, roasted mushrooms, and a whole burrata at the center.',
    tags: ['Truffle', 'Mushroom', 'Burrata'],
    price: 26,
    image: '/assets/v2/hero-luxurious.webp',
    alt: 'Truffle and burrata pizza',
    color: '#7A1838',
    ink: '#FFFFFF',
  },
]

export const cravings = [
  { id: 'margherita', label: 'CLASSIC' },
  { id: 'inferno', label: 'SPICY' },
  { id: 'four-cheese', label: 'EXTRA CHEESY' },
  { id: 'garden', label: 'FRESH' },
  { id: 'smoky', label: 'SMOKY' },
  { id: 'luxurious', label: 'LUXURIOUS' },
].map((item) => {
  const pizza = pizzas.find((entry) => entry.id === item.id)
  if (!pizza) throw new Error(`Missing pizza ${item.id}`)
  return { ...pizza, label: item.label, notes: pizza.description }
})

export const storyStages = [
  {
    id: 'dough',
    index: '01',
    title: 'FLOUR & DOUGH',
    copy: 'Flour, water, salt, and a slow warm ferment.',
    image: '/assets/v2/stage-1-dough.webp',
    alt: 'A round of raw pizza dough',
  },
  {
    id: 'sauce',
    index: '02',
    title: 'SAUCE',
    copy: 'San Marzano tomato, crushed and spread to the rim.',
    image: '/assets/v2/stage-2-sauce.webp',
    alt: 'Pizza dough spread with tomato sauce',
  },
  {
    id: 'cheese',
    index: '03',
    title: 'CHEESE',
    copy: 'Fior di latte torn over the sauce in soft pieces.',
    image: '/assets/v2/stage-3-cheese.webp',
    alt: 'Pizza topped with torn mozzarella',
  },
  {
    id: 'finished',
    index: '04',
    title: 'FINISHED PIZZA',
    copy: 'Basil, a blistered crust, and the first pull.',
    image: '/assets/v2/stage-4-finished.webp',
    alt: 'Finished Margherita pizza',
  },
] as const

export const navLinks = [
  { href: '#menu', id: 'menu', label: 'Menu' },
  { href: '#our-story', id: 'our-story', label: 'Our Story' },
  { href: '#experience', id: 'experience', label: 'The Experience' },
  { href: '#cravings', id: 'cravings', label: 'Build your pizza' },
] as const

export function formatPrice(price: number) {
  return `$${price}`
}
