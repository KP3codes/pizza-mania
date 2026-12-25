# Pizza Mania

Different Slice, Different Mania. A static Next.js site for wood-fired pies: an editorial pizza carousel, photo-card menu, build-your-own pie, pinned story, cheese-pull experience, and a three-step order drawer with a live ticket.

## Stack

- Next.js 14 App Router, React 18, TypeScript
- Tailwind CSS
- Bebas Neue, Fraunces, and Outfit
- Lenis smooth scroll, synced to GSAP ScrollTrigger
- Per-pizza tonal themes with 0.6s colour transitions
- Framer Motion for carousel swaps and the order drawer
- Demo ordering persisted in `localStorage` (no real payment)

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

Transparent studio cutouts, build stages, ingredients, and the cheese-pull film live in `public/assets/v2/`.
