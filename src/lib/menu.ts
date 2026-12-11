export type OrderLine = {
  id: string
  name: string
  price: number
  image: string
}

export type MenuPizza = {
  id: string
  index: string
  kicker: string
  name: string
  giant: string
  description: string
  price: number
  image: string
  alt: string
  background: string
  foreground: string
  muted: string
  giantColor: string
  buttonClass: string
}

export const menu: MenuPizza[] = [
  {
    id: 'margherita',
    index: '01',
    kicker: 'CLASSIC MARGHERITA',
    name: 'Classic Margherita',
    giant: 'MARGHERITA',
    description: 'San Marzano tomato, fresh mozzarella, and basil on a blistered crust.',
    price: 16,
    image: '/assets/pizza-margherita.webp',
    alt: 'Classic Margherita pizza viewed from above on a red studio field',
    background: '#D91E18',
    foreground: '#FFFFFF',
    muted: 'rgba(255,255,255,0.84)',
    giantColor: 'rgba(255,255,255,0.16)',
    buttonClass: 'bg-white text-[#D91E18]',
  },
  {
    id: 'inferno',
    index: '02',
    kicker: 'PEPPERONI INFERNO',
    name: 'Pepperoni Inferno',
    giant: 'INFERNO',
    description: 'Cupped pepperoni, hot honey, and chili oil over molten mozzarella.',
    price: 18,
    image: '/assets/pizza-inferno.webp',
    alt: 'Pepperoni Inferno pizza viewed from above on a charcoal studio field',
    background: '#1E1916',
    foreground: '#FFFFFF',
    muted: 'rgba(255,255,255,0.78)',
    giantColor: 'rgba(255,255,255,0.1)',
    buttonClass: 'bg-[#D91E18] text-white',
  },
  {
    id: 'four-cheese',
    index: '03',
    kicker: 'FOUR CHEESE FANTASY',
    name: 'Four Cheese Fantasy',
    giant: 'CHEESY',
    description: 'Mozzarella, gorgonzola, parmesan, and provolone baked on a crisp crust.',
    price: 19,
    image: '/assets/pizza-four-cheese.webp',
    alt: 'Four Cheese Fantasy pizza viewed from above on a butter-yellow studio field',
    background: '#F5E6A8',
    foreground: '#1E1916',
    muted: 'rgba(30,25,22,0.78)',
    giantColor: 'rgba(30,25,22,0.14)',
    buttonClass: 'bg-[#1E1916] text-[#F5E6A8]',
  },
  {
    id: 'garden',
    index: '04',
    kicker: 'GARDEN PESTO',
    name: 'Garden Pesto',
    giant: 'FRESH',
    description: 'Basil pesto, charred zucchini, cherry tomatoes, and red onions.',
    price: 17,
    image: '/assets/pizza-garden-pesto.webp',
    alt: 'Garden Pesto pizza viewed from above on a deep green studio field',
    background: '#18392B',
    foreground: '#FFFFFF',
    muted: 'rgba(255,255,255,0.82)',
    giantColor: 'rgba(255,255,255,0.14)',
    buttonClass: 'bg-[#F5E6A8] text-[#18392B]',
  },
]

export type Craving = OrderLine & {
  label: string
  notes: string
  alt: string
}

export const cravings: Craving[] = [
  {
    id: 'margherita',
    label: 'CLASSIC',
    name: 'Classic Margherita',
    notes: 'San Marzano tomato, fior di latte, and basil. The slice the mania started with.',
    price: 16,
    image: '/assets/pizza-margherita.webp',
    alt: 'Classic Margherita pizza',
  },
  {
    id: 'inferno',
    label: 'SPICY',
    name: 'Pepperoni Inferno',
    notes: 'Chili honey, cupped pepperoni, and a slow burn through the cheese.',
    price: 18,
    image: '/assets/pizza-inferno.webp',
    alt: 'Spicy pepperoni pizza',
  },
  {
    id: 'four-cheese',
    label: 'EXTRA CHEESY',
    name: 'Four Cheese Fantasy',
    notes: 'Mozzarella, gorgonzola, parmesan, and provolone baked on a crisp crust.',
    price: 19,
    image: '/assets/pizza-four-cheese.webp',
    alt: 'Four cheese pizza',
  },
  {
    id: 'garden',
    label: 'FRESH',
    name: 'Garden Pesto',
    notes: 'Basil pesto, charred zucchini, cherry tomatoes, and red onions.',
    price: 17,
    image: '/assets/pizza-garden-pesto.webp',
    alt: 'Garden pesto pizza',
  },
  {
    id: 'smoky',
    label: 'SMOKY',
    name: 'Smoky BBQ Chicken',
    notes: 'Charred chicken, smoked onion, and a dark glaze from the wood oven.',
    price: 20,
    image: '/assets/pizza-smoky.webp',
    alt: 'Smoky barbecue chicken pizza',
  },
  {
    id: 'luxurious',
    label: 'LUXURIOUS',
    name: 'Truffle Burrata',
    notes: 'Black truffle, roasted mushrooms, and a whole burrata at the center.',
    price: 26,
    image: '/assets/pizza-luxurious.webp',
    alt: 'Truffle and burrata pizza',
  },
]

export const storySteps = [
  {
    id: 'dough',
    title: 'FLOUR & DOUGH',
    copy: 'Long-fermented dough, stretched by hand until the rim can hold a blister.',
    image: '/assets/story-dough.webp',
    alt: 'Flour-dusted hands pressing a round of pizza dough on a wooden board',
  },
  {
    id: 'toppings',
    title: 'HAND-PICKED TOPPINGS',
    copy: 'Tomatoes, basil, and cheese chosen the morning they meet the pie.',
    image: '/assets/story-toppings.webp',
    alt: 'Cherry tomatoes, basil leaves, mozzarella, and olive oil on marble',
  },
  {
    id: 'oven',
    title: 'WOOD-FIRED HEAT',
    copy: 'Ninety seconds in a living fire. Char at the edge, steam in the center.',
    image: '/assets/story-oven.webp',
    alt: 'Margherita pizza on a peel in front of a wood-fired oven',
  },
] as const

export const navLinks = [
  { href: '#menu', id: 'menu', label: 'MENU' },
  { href: '#our-story', id: 'our-story', label: 'OUR STORY' },
  { href: '#experience', id: 'experience', label: 'THE EXPERIENCE' },
  { href: '#cravings', id: 'cravings', label: 'PICK YOUR CRAVINGS' },
] as const

export function formatPrice(price: number) {
  return `$${price}`
}
