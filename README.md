# Pizza Mania

Different slice, different mania. A static Next.js site for wood-fired pies: scroll-driven menu sections, a cheese-pull experience, and a slide-over order tray.

## Stack

- Next.js 14 App Router, React 18, TypeScript
- Tailwind CSS
- Lenis smooth scroll, synced to GSAP ScrollTrigger
- GSAP ScrollTrigger for type slides, pizza parallax, and the cheese pull
- Vanta.js Fog (with Three.js) in The Experience, paused offscreen
- Framer Motion for the craving selector, story swaps, and the order drawer
- React Bits-style components in `src/components/react-bits/`

## Develop

```bash
npm install
npm run dev
```

## Static build

`npm run build` writes a pure static site to `out/` (`output: 'export'`). Point Cloudflare Pages at that folder:

- Build command: `npm run build`
- Output directory: `out`

## Assets

Studio photos and the cheese-pull film live in `public/assets/`:

- `pizza-margherita.webp`
- `pizza-inferno.webp`
- `pizza-four-cheese.webp`
- `pizza-garden-pesto.webp`
- `pizza-smoky.webp`
- `pizza-luxurious.webp`
- `experience-cheese-pull.webp`
- `experience-cheese-pull.mp4`
- `story-dough.webp`
- `story-toppings.webp`
- `story-oven.webp`
