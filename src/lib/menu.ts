export type Collection = 'classic' | 'bold'

export type FloatSpec = {
  key: string
  x: string
  y: string
  size: number
  rot: number
  depth: number
  hideOnMobile?: boolean
}

export type Pizza = {
  id: string
  index: string
  name: string
  lines: [string, string]
  kicker: string
  collection: Collection
  giant: string
  eyebrow: string
  heroTitle: string
  heroCopy: [string, string, string]
  onTop: string[]
  tagline: string
  description: string
  note: string
  tags: string[]
  price: number
  image: string
  alt: string
  fill: string
  floats: FloatSpec[]
}

const float = (
  key: string,
  x: string,
  y: string,
  size: number,
  rot: number,
  depth: number,
  hideOnMobile?: boolean,
): FloatSpec => ({ key, x, y, size, rot, depth, hideOnMobile })

export const pizzas: Pizza[] = [
  {
    id: 'margherita',
    index: '01',
    name: 'Classic Margherita',
    lines: ['Classic', 'Margherita'],
    kicker: 'Classic collection',
    collection: 'classic',
    giant: 'MARGHERITA',
    eyebrow: 'THE ITALIAN ORIGINAL.',
    heroTitle: 'CLASSIC MARGHERITA',
    heroCopy: ['Bright tomato, soft mozzarella', 'and torn basil on a blistered', 'wood-fired crust. Unbeatable.'],
    onTop: ['Tomato sauce', 'Mozzarella', 'Fresh basil', 'Olive oil'],
    tagline: 'The slice the mania started with.',
    description: 'San Marzano tomato, fresh mozzarella, and basil on a blistered crust.',
    note: 'Bright tomato, milky cheese, basil.',
    tags: ['Tomato', 'Mozzarella', 'Basil'],
    price: 16,
    image: '/assets/v2/hero-margherita.webp',
    alt: 'Classic Margherita pizza',
    fill: '#F0C9C0',
    floats: [
      float('basil-1', '1.2%', '37%', 78, -28, 18, true),
      float('tomato', '7.4%', '8%', 46, 18, 28, true),
      float('basil-2', '2.4%', '8.5%', 52, 12, 20, true),
      float('tomato-slice', '92.4%', '36%', 64, 22, 16, true),
      float('chili', '94%', '8%', 44, -16, 22, true),
      float('garlic', '86%', '8%', 42, 10, 14, true),
      float('tomato', '14%', '8%', 36, -12, 18, true),
    ],
  },
  {
    id: 'inferno',
    index: '02',
    name: 'Pepperoni Inferno',
    lines: ['Pepperoni', 'Inferno'],
    kicker: 'Inferno collection',
    collection: 'bold',
    giant: 'INFERNO',
    eyebrow: 'TURN UP THE HEAT.',
    heroTitle: 'PEPPERONI INFERNO',
    heroCopy: ['Crisp pepperoni cups, red chili', 'and a scatter of chili flakes', 'over molten mozzarella.'],
    onTop: ['Pepperoni', 'Chili', 'Mozzarella', 'Chili flakes'],
    tagline: 'A slow burn through the cheese.',
    description: 'Cupped pepperoni, hot honey, and chili oil over molten mozzarella.',
    note: 'Chili honey, cupped pepperoni, heat.',
    tags: ['Pepperoni', 'Hot honey', 'Chili'],
    price: 18,
    image: '/assets/v2/hero-inferno.webp',
    alt: 'Pepperoni Inferno pizza',
    fill: '#E8B2A4',
    floats: [
      float('chili', '1.2%', '37%', 74, -22, 18, true),
      float('pepperoni', '7.2%', '8%', 50, 16, 28, true),
      float('chili', '2.6%', '8.5%', 48, 10, 20, true),
      float('chili', '92.2%', '36%', 66, 24, 16, true),
      float('pepperoni', '94%', '8%', 46, -12, 22, true),
      float('chili', '86%', '8%', 40, 8, 14, true),
      float('pepperoni', '14%', '8%', 38, -16, 18, true),
    ],
  },
  {
    id: 'four-cheese',
    index: '03',
    name: 'Four Cheese Fantasy',
    lines: ['Four Cheese', 'Fantasy'],
    kicker: 'Cheese collection',
    collection: 'classic',
    giant: 'CHEESY',
    eyebrow: 'FOUR CHEESES. ONE PULL.',
    heroTitle: 'FOUR CHEESE FANTASY',
    heroCopy: ['Mozzarella, gorgonzola, parmesan', 'and provolone baked until the', 'cheese pulls in a golden ribbon.'],
    onTop: ['Mozzarella', 'Gorgonzola', 'Parmesan', 'Provolone'],
    tagline: 'Four cheeses. One golden pull.',
    description: 'Mozzarella, gorgonzola, parmesan, and provolone baked on a crisp crust.',
    note: 'Molten, salty, quietly funky.',
    tags: ['Mozzarella', 'Gorgonzola', 'Parmesan', 'Provolone'],
    price: 19,
    image: '/assets/v2/hero-four-cheese.webp',
    alt: 'Four cheese pizza',
    fill: '#F3E2B0',
    floats: [
      float('garlic', '1.2%', '37%', 72, -18, 18, true),
      float('basil-2', '7.2%', '8%', 46, 16, 26, true),
      float('olive', '2.6%', '8.5%', 48, -8, 20, true),
      float('mushroom', '92.2%', '36%', 62, 20, 16, true),
      float('garlic', '94%', '8%', 42, 14, 22, true),
      float('olive', '86%', '8%', 40, -10, 14, true),
      float('mushroom', '14%', '8%', 36, 12, 18, true),
    ],
  },
  {
    id: 'garden',
    index: '04',
    name: 'Garden Pesto',
    lines: ['Garden', 'Pesto'],
    kicker: 'Garden collection',
    collection: 'classic',
    giant: 'FRESH',
    eyebrow: 'GARDEN BRIGHT.',
    heroTitle: 'GARDEN PESTO',
    heroCopy: ['Basil pesto, charred zucchini,', 'cherry tomatoes, and red onion', 'over a blistered garden crust.'],
    onTop: ['Pesto', 'Zucchini', 'Tomato', 'Red onion'],
    tagline: 'Green never tasted this good.',
    description: 'Basil pesto, charred zucchini, cherry tomatoes, and red onions.',
    note: 'Herbal, charred, garden-bright.',
    tags: ['Pesto', 'Zucchini', 'Tomato', 'Onion'],
    price: 17,
    image: '/assets/v2/hero-garden-pesto.webp',
    alt: 'Garden pesto pizza',
    fill: '#D5DCC0',
    floats: [
      float('basil-1', '1.2%', '37%', 78, -26, 18, true),
      float('basil-2', '7.2%', '8%', 48, 18, 28, true),
      float('tomato', '2.6%', '8.5%', 48, 8, 20, true),
      float('olive', '92.2%', '36%', 60, 22, 16, true),
      float('garlic', '94%', '8%', 44, -14, 22, true),
      float('basil-2', '86%', '8%', 42, 12, 14, true),
      float('tomato-slice', '14%', '8%', 38, -18, 18, true),
    ],
  },
  {
    id: 'smoky',
    index: '05',
    name: 'Smoky BBQ Chicken',
    lines: ['Smoky BBQ', 'Chicken'],
    kicker: 'Smoky collection',
    collection: 'bold',
    giant: 'SMOKY',
    eyebrow: 'WOOD-FIRED SMOKE.',
    heroTitle: 'SMOKY BBQ CHICKEN',
    heroCopy: ['Charred chicken, smoked onion,', 'and a dark glaze pulled from', 'the wood oven until glossy.'],
    onTop: ['Chicken', 'Smoked onion', 'Glaze', 'Mozzarella'],
    tagline: 'Wood smoke, then the glaze.',
    description: 'Charred chicken, smoked onion, and a dark glaze from the wood oven.',
    note: 'Charred chicken, smoked onion, glaze.',
    tags: ['Chicken', 'Smoked onion', 'Glaze'],
    price: 20,
    image: '/assets/v2/hero-smoky.webp',
    alt: 'Smoky barbecue chicken pizza',
    fill: '#E0C4AE',
    floats: [
      float('garlic', '1.2%', '37%', 72, -22, 18, true),
      float('olive', '7.2%', '8%', 46, 14, 26, true),
      float('chili', '2.6%', '8.5%', 46, 8, 20, true),
      float('mushroom', '92.2%', '36%', 62, 18, 16, true),
      float('garlic', '94%', '8%', 42, -10, 22, true),
      float('olive', '86%', '8%', 40, 12, 14, true),
      float('chili', '14%', '8%', 36, -14, 18, true),
    ],
  },
  {
    id: 'luxurious',
    index: '06',
    name: 'Truffle Burrata',
    lines: ['Truffle', 'Burrata'],
    kicker: 'Luxurious collection',
    collection: 'bold',
    giant: 'TRUFFLE',
    eyebrow: 'SLOW LUXURY.',
    heroTitle: 'TRUFFLE BURRATA',
    heroCopy: ['Black truffle, roasted mushrooms,', 'and a whole burrata that waits', 'at the center for the last slice.'],
    onTop: ['Truffle', 'Mushroom', 'Burrata', 'Olive oil'],
    tagline: 'A pie that does not hurry.',
    description: 'Black truffle, roasted mushrooms, and a whole burrata at the center.',
    note: 'Truffle, mushroom, torn burrata.',
    tags: ['Truffle', 'Mushroom', 'Burrata'],
    price: 26,
    image: '/assets/v2/hero-luxurious.webp',
    alt: 'Truffle and burrata pizza',
    fill: '#E8D8C4',
    floats: [
      float('mushroom', '1.2%', '37%', 76, -18, 18, true),
      float('basil-2', '7.2%', '8%', 46, 16, 28, true),
      float('garlic', '2.6%', '8.5%', 46, 10, 20, true),
      float('olive', '92.2%', '36%', 60, 20, 16, true),
      float('mushroom', '94%', '8%', 46, -12, 22, true),
      float('basil-1', '86%', '8%', 42, 8, 14, true),
      float('garlic', '14%', '8%', 36, -16, 18, true),
    ],
  },
]

export const ingredientSrc: Record<string, string> = {
  'basil-1': '/assets/v2/ing-basil-1.webp',
  'basil-2': '/assets/v2/ing-basil-2.webp',
  chili: '/assets/v2/ing-chili.webp',
  garlic: '/assets/v2/ing-garlic.webp',
  mushroom: '/assets/v2/ing-mushroom.webp',
  olive: '/assets/v2/ing-olive.webp',
  pepperoni: '/assets/v2/ing-pepperoni.webp',
  'tomato-slice': '/assets/v2/ing-tomato-slice.webp',
  tomato: '/assets/v2/ing-tomato.webp',
}

export const pairings = [
  {
    id: 'garlic-knots',
    name: 'Wood-Fired Garlic Knots',
    price: 7,
    image: '/assets/v2/ing-garlic.webp',
    note: 'Blistered knots with garlic oil.',
  },
  {
    id: 'hot-honey-dip',
    name: 'Hot Honey Dip',
    price: 2.5,
    image: '/assets/v2/ing-chili.webp',
    note: 'Chili honey for the crust.',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    price: 8,
    image: '/assets/v2/hero-luxurious.webp',
    note: 'Espresso cream, cocoa, and a slow finish.',
  },
  {
    id: 'blood-orange-soda',
    name: 'Sicilian Blood Orange Soda',
    price: 4,
    image: '/assets/v2/ing-tomato.webp',
    note: 'Bright citrus, lightly bitter.',
  },
] as const

export type Pairing = (typeof pairings)[number]

export const cravings = [
  { id: 'margherita', label: 'Classic' },
  { id: 'inferno', label: 'Spicy' },
  { id: 'four-cheese', label: 'Extra Cheesy' },
  { id: 'garden', label: 'Fresh' },
  { id: 'smoky', label: 'Smoky' },
  { id: 'luxurious', label: 'Luxurious' },
].map((item) => {
  const pizza = pizzas.find((entry) => entry.id === item.id)
  if (!pizza) throw new Error(`Missing pizza ${item.id}`)
  return { ...pizza, label: item.label, notes: pizza.description }
})

export const storyStages = [
  {
    id: 'dough',
    index: '01',
    title: 'Flour and dough',
    copy: 'Long-fermented dough, stretched by hand until the rim can hold a blister.',
    image: '/assets/v2/stage-1-dough.webp',
    alt: 'A round of raw pizza dough',
  },
  {
    id: 'sauce',
    index: '02',
    title: 'Sauce',
    copy: 'San Marzano tomato, crushed and spread to the rim.',
    image: '/assets/v2/stage-2-sauce.webp',
    alt: 'Pizza dough spread with tomato sauce',
  },
  {
    id: 'cheese',
    index: '03',
    title: 'Cheese',
    copy: 'Fior di latte torn over the sauce in soft pieces.',
    image: '/assets/v2/stage-3-cheese.webp',
    alt: 'Pizza topped with torn mozzarella',
  },
  {
    id: 'finished',
    index: '04',
    title: 'Finished pizza',
    copy: 'Basil, a blistered crust, and the first pull.',
    image: '/assets/v2/stage-4-finished.webp',
    alt: 'Finished Margherita pizza',
  },
] as const

export const navLinks = [
  { href: '#menu', id: 'menu', label: 'Menu' },
  { href: '#build', id: 'build', label: 'Build' },
  { href: '#our-story', id: 'our-story', label: 'Our Story' },
  { href: '#experience', id: 'experience', label: 'The Experience' },
  { href: '#cravings', id: 'cravings', label: 'Cravings' },
] as const

export const heroNavLinks = [
  { href: '#menu', id: 'menu', label: 'Menu' },
  { href: '#our-story', id: 'our-story', label: 'Our Story' },
  { href: '#experience', id: 'experience', label: 'The Experience' },
  { href: '#build', id: 'build', label: 'Build Your Pizza' },
] as const

export const menuCategories: Array<{
  id: Collection
  title: string
  blurb: string
  collection: string
}> = [
  {
    id: 'classic',
    title: 'CLASSIC & FRESH',
    blurb: 'Tomato, cheese, and garden pies from the wood oven',
    collection: 'Classic collection',
  },
  {
    id: 'bold',
    title: 'BOLD & SMOKY',
    blurb: 'Heat, smoke, and a slower, richer finish',
    collection: 'Bold collection',
  },
]

export function formatPrice(price: number) {
  return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`
}

export function pizzaById(id: string) {
  return pizzas.find((pizza) => pizza.id === id) ?? pizzas[0]
}

export function pairingById(id: string) {
  return pairings.find((item) => item.id === id)
}
