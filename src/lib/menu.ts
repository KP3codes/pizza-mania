export type Collection = 'classic' | 'bold'
export type DietTag = 'Veg' | 'Spicy' | 'Dairy' | 'Gluten'
export type ExtraKind = 'side' | 'dip' | 'drink' | 'sweet'
export type ExtraArt = 'knots' | 'fries' | 'focaccia' | 'honey' | 'ranch' | 'marinara' | 'aioli' | 'soda' | 'cola' | 'lemonade' | 'tonic' | 'tiramisu'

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
  diet: DietTag[]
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
    diet: ['Veg', 'Dairy', 'Gluten'],
    price: 16,
    image: '/assets/v2/hero-margherita.webp',
    alt: 'Classic Margherita pizza',
    fill: '#F0C9C0',
    floats: [
      float('basil-1', '3%', '12%', 64, -24, 18),
      float('tomato', '2%', '34%', 40, 16, 26),
      float('basil-2', '5%', '42%', 46, 12, 16, true),
      float('tomato-slice', '84%', '12%', 52, 18, 20),
      float('garlic', '91%', '22%', 42, -12, 14, true),
      float('basil-2', '90%', '84%', 46, 20, 16, true),
    ],
  },
  {
    id: 'four-cheese',
    index: '02',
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
    diet: ['Veg', 'Dairy', 'Gluten'],
    price: 19,
    image: '/assets/v2/hero-four-cheese.webp',
    alt: 'Four cheese pizza',
    fill: '#F3E2B0',
    floats: [
      float('garlic', '3%', '12%', 58, -16, 18),
      float('basil-2', '4%', '30%', 42, 14, 24),
      float('olive', '5%', '42%', 42, -8, 16, true),
      float('mushroom', '84%', '12%', 50, 18, 20),
      float('garlic', '91%', '22%', 40, 12, 14, true),
      float('olive', '90%', '84%', 42, -10, 16, true),
    ],
  },
  {
    id: 'garden',
    index: '03',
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
    diet: ['Veg', 'Dairy', 'Gluten'],
    price: 17,
    image: '/assets/v2/hero-garden-pesto.webp',
    alt: 'Garden pesto pizza',
    fill: '#D5DCC0',
    floats: [
      float('basil-1', '3%', '12%', 62, -22, 18),
      float('basil-2', '4%', '30%', 42, 16, 26),
      float('tomato', '5%', '42%', 42, 8, 16, true),
      float('tomato-slice', '84%', '12%', 50, 18, 20),
      float('garlic', '91%', '22%', 40, -12, 14, true),
      float('olive', '90%', '84%', 42, 18, 16, true),
    ],
  },
  {
    id: 'inferno',
    index: '04',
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
    diet: ['Spicy', 'Dairy', 'Gluten'],
    price: 18,
    image: '/assets/v2/hero-inferno.webp',
    alt: 'Pepperoni Inferno pizza',
    fill: '#E8B2A4',
    floats: [
      float('chili', '3%', '12%', 58, -20, 18),
      float('pepperoni', '4%', '30%', 42, 14, 26),
      float('chili', '5%', '42%', 40, 10, 16, true),
      float('chili', '84%', '12%', 50, 20, 20),
      float('pepperoni', '91%', '22%', 42, -10, 14, true),
      float('chili', '90%', '84%', 42, 16, 16, true),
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
    diet: ['Dairy', 'Gluten'],
    price: 20,
    image: '/assets/v2/hero-smoky.webp',
    alt: 'Smoky barbecue chicken pizza',
    fill: '#E0C4AE',
    floats: [
      float('garlic', '3%', '12%', 56, -18, 18),
      float('olive', '4%', '30%', 42, 12, 24),
      float('chili', '5%', '42%', 40, 8, 16, true),
      float('mushroom', '84%', '12%', 50, 16, 20),
      float('garlic', '91%', '22%', 40, -10, 14, true),
      float('olive', '90%', '84%', 42, 14, 16, true),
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
    diet: ['Veg', 'Dairy', 'Gluten'],
    price: 26,
    image: '/assets/v2/hero-luxurious.webp',
    alt: 'Truffle and burrata pizza',
    fill: '#E8D8C4',
    floats: [
      float('mushroom', '3%', '12%', 58, -16, 18),
      float('basil-2', '4%', '30%', 42, 14, 24),
      float('garlic', '5%', '42%', 40, 10, 16, true),
      float('olive', '84%', '12%', 48, 18, 20),
      float('mushroom', '91%', '22%', 42, -12, 14, true),
      float('basil-1', '90%', '84%', 44, 8, 16, true),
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
    image: '/assets/v2/extras/garlic-knots.webp',
    kind: 'side',
    art: 'knots',
    note: 'Blistered knots with garlic oil.',
    diet: ['Veg', 'Dairy', 'Gluten'],
  },
  {
    id: 'truffle-fries',
    name: 'Truffle Parmesan Fries',
    price: 8,
    image: '/assets/v2/extras/truffle-fries.webp',
    kind: 'side',
    art: 'fries',
    note: 'Crisp fries, truffle salt, and parmesan.',
    diet: ['Veg', 'Dairy'],
  },
  {
    id: 'burrata-focaccia',
    name: 'Wood-Fired Burrata Focaccia',
    price: 9,
    image: '/assets/v2/extras/burrata-focaccia.webp',
    kind: 'side',
    art: 'focaccia',
    note: 'Torn focaccia with a cool burrata center.',
    diet: ['Veg', 'Dairy', 'Gluten'],
  },
  {
    id: 'hot-honey-dip',
    name: 'Hot Honey',
    price: 2.5,
    image: '/assets/v2/extras/hot-honey-dip.webp',
    kind: 'dip',
    art: 'honey',
    note: 'Chili honey for the crust.',
    diet: ['Spicy', 'Veg'],
  },
  {
    id: 'herbed-ranch',
    name: 'Herbed Ranch',
    price: 2,
    image: '/assets/v2/extras/herbed-ranch.webp',
    kind: 'dip',
    art: 'ranch',
    note: 'Buttermilk ranch with garden herbs.',
    diet: ['Veg', 'Dairy'],
  },
  {
    id: 'san-marzano-marinara',
    name: 'San Marzano Marinara',
    price: 2,
    image: '/assets/v2/extras/san-marzano-marinara.webp',
    kind: 'dip',
    art: 'marinara',
    note: 'Warm tomato dip for the crust.',
    diet: ['Veg'],
  },
  {
    id: 'garlic-aioli',
    name: 'Roasted Garlic Aioli',
    price: 2,
    image: '/assets/v2/extras/garlic-aioli.webp',
    kind: 'dip',
    art: 'aioli',
    note: 'Soft garlic and olive oil.',
    diet: ['Veg'],
  },
  {
    id: 'blood-orange-soda',
    name: 'Blood Orange Soda',
    price: 4,
    image: '/assets/v2/extras/blood-orange-soda.webp',
    kind: 'drink',
    art: 'soda',
    note: 'Bright citrus, lightly bitter.',
    diet: ['Veg'],
  },
  {
    id: 'craft-cola',
    name: 'Craft Cola',
    price: 3.5,
    image: '/assets/v2/extras/craft-cola.webp',
    kind: 'drink',
    art: 'cola',
    note: 'Dark cola with a dry finish.',
    diet: ['Veg'],
  },
  {
    id: 'sparkling-lemonade',
    name: 'Sparkling Lemonade',
    price: 4,
    image: '/assets/v2/extras/sparkling-lemonade.webp',
    kind: 'drink',
    art: 'lemonade',
    note: 'Lemon, bubbles, and a little peel.',
    diet: ['Veg'],
  },
  {
    id: 'espresso-tonic',
    name: 'Cold Brew Espresso Tonic',
    price: 5,
    image: '/assets/v2/extras/espresso-tonic.webp',
    kind: 'drink',
    art: 'tonic',
    note: 'Cold brew over tonic and citrus.',
    diet: ['Veg'],
  },
  {
    id: 'tiramisu',
    name: 'Classic Tiramisu',
    price: 8,
    image: '/assets/v2/extras/tiramisu.webp',
    kind: 'sweet',
    art: 'tiramisu',
    note: 'Espresso cream, cocoa, and a slow finish.',
    diet: ['Veg', 'Dairy', 'Gluten'],
  },
] as const satisfies ReadonlyArray<{
  id: string
  name: string
  price: number
  image: string
  kind: ExtraKind
  art: ExtraArt
  note: string
  diet: DietTag[]
}>

export type Pairing = (typeof pairings)[number]

export const extraCategories: Array<{ id: ExtraKind; title: string; blurb: string }> = [
  { id: 'side', title: 'SIDES', blurb: 'Knots, fries, and focaccia from the same oven' },
  { id: 'dip', title: 'DIPS', blurb: 'Small cups for the crust' },
  { id: 'drink', title: 'DRINKS', blurb: 'Cold bottles for the table' },
  { id: 'sweet', title: 'SWEETS', blurb: 'A slow finish after the pie' },
]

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

export function extraKind(id: string): ExtraKind | null {
  return pairingById(id)?.kind ?? null
}
