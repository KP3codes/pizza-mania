export type OrderLine = {
  id: string
  name: string
  price: number
  image: string
}

export type Pizza = OrderLine & {
  index: string
  kicker: string
  giant: string
  tagline: string
  description: string
  note: string
  tags: string[]
  alt: string
  floats: string[]
}

export const pizzas: Pizza[] = [
  {
    id: 'margherita',
    index: '01',
    name: 'Classic Margherita',
    kicker: 'Classic collection',
    giant: 'MARGHERITA',
    tagline: 'The slice the mania started with.',
    description: 'San Marzano tomato, fresh mozzarella, and basil on a blistered crust.',
    note: 'Bright tomato, milky cheese, basil.',
    tags: ['Tomato', 'Mozzarella', 'Basil'],
    price: 16,
    image: '/assets/v2/hero-margherita.webp',
    alt: 'Classic Margherita pizza',
    floats: ['basil-1', 'tomato', 'basil-2', 'tomato-slice', 'garlic'],
  },
  {
    id: 'four-cheese',
    index: '02',
    name: 'Four Cheese Fantasy',
    kicker: 'Cheese collection',
    giant: 'CHEESE',
    tagline: 'Four cheeses. One golden pull.',
    description: 'Mozzarella, gorgonzola, parmesan, and provolone baked on a crisp crust.',
    note: 'Molten, salty, quietly funky.',
    tags: ['Mozzarella', 'Gorgonzola', 'Parmesan', 'Provolone'],
    price: 19,
    image: '/assets/v2/hero-four-cheese.webp',
    alt: 'Four cheese pizza',
    floats: ['garlic', 'basil-2', 'olive', 'mushroom'],
  },
  {
    id: 'garden',
    index: '03',
    name: 'Garden Pesto',
    kicker: 'Garden collection',
    giant: 'PESTO',
    tagline: 'Green never tasted this good.',
    description: 'Basil pesto, charred zucchini, cherry tomatoes, and red onions.',
    note: 'Herbal, charred, garden-bright.',
    tags: ['Pesto', 'Zucchini', 'Tomato', 'Onion'],
    price: 17,
    image: '/assets/v2/hero-garden-pesto.webp',
    alt: 'Garden pesto pizza',
    floats: ['basil-1', 'basil-2', 'tomato', 'olive', 'garlic'],
  },
  {
    id: 'inferno',
    index: '04',
    name: 'Pepperoni Inferno',
    kicker: 'Inferno collection',
    giant: 'INFERNO',
    tagline: 'A slow burn through the cheese.',
    description: 'Cupped pepperoni, hot honey, and chili oil over molten mozzarella.',
    note: 'Chili honey, cupped pepperoni, heat.',
    tags: ['Pepperoni', 'Hot honey', 'Chili'],
    price: 18,
    image: '/assets/v2/hero-inferno.webp',
    alt: 'Pepperoni Inferno pizza',
    floats: ['pepperoni', 'chili', 'garlic', 'olive'],
  },
  {
    id: 'smoky',
    index: '05',
    name: 'Smoky BBQ Chicken',
    kicker: 'Smoky collection',
    giant: 'SMOKY',
    tagline: 'Wood smoke, then the glaze.',
    description: 'Charred chicken, smoked onion, and a dark glaze from the wood oven.',
    note: 'Charred chicken, smoked onion, glaze.',
    tags: ['Chicken', 'Smoked onion', 'Glaze'],
    price: 20,
    image: '/assets/v2/hero-smoky.webp',
    alt: 'Smoky barbecue chicken pizza',
    floats: ['garlic', 'olive', 'chili', 'mushroom'],
  },
  {
    id: 'luxurious',
    index: '06',
    name: 'Truffle Burrata',
    kicker: 'Luxurious collection',
    giant: 'TRUFFLE',
    tagline: 'A pie that does not hurry.',
    description: 'Black truffle, roasted mushrooms, and a whole burrata at the center.',
    note: 'Truffle, mushroom, torn burrata.',
    tags: ['Truffle', 'Mushroom', 'Burrata'],
    price: 26,
    image: '/assets/v2/hero-luxurious.webp',
    alt: 'Truffle and burrata pizza',
    floats: ['mushroom', 'basil-2', 'garlic', 'olive'],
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

export function formatPrice(price: number) {
  return `$${price}`
}

export function pizzaById(id: string) {
  return pizzas.find((pizza) => pizza.id === id) ?? pizzas[0]
}
