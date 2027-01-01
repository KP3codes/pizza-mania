'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'

export type PizzaDough = 'classic' | 'thin' | 'thick'
export type PizzaSauce = 'tomato' | 'pesto' | 'bbq' | 'white'
export type PizzaCheese = 'mozzarella' | 'four' | 'burrata'
export type PizzaTopping = 'pepperoni' | 'basil' | 'chili' | 'mushroom' | 'olive' | 'tomato'
export type PizzaFinish = 'mild' | 'fired' | 'inferno'

type Props = {
  dough: PizzaDough
  sauce: PizzaSauce
  cheese: PizzaCheese
  toppings: PizzaTopping[]
  finish: PizzaFinish
}

const DOUGH = {
  thin: { crust: 186, sauce: 172, rim: 14, wobble: 1.6 },
  classic: { crust: 186, sauce: 152, rim: 34, wobble: 2.4 },
  thick: { crust: 190, sauce: 140, rim: 50, wobble: 3.1 },
} as const

const SAUCE = {
  tomato: { fill: '#C23B2A', deep: '#8E241C', gloss: '#E36A52', fleck: '#F0C2A0' },
  pesto: { fill: '#3F7A32', deep: '#245422', gloss: '#6FA34A', fleck: '#D5E48A' },
  bbq: { fill: '#5A2418', deep: '#2C100C', gloss: '#A85A32', fleck: '#C4784A' },
  white: { fill: '#E7D3A4', deep: '#CDB27A', gloss: '#FFF6E4', fleck: '#8A6840' },
} as const

const CRUST = {
  mild: { fill: '#F3D7A4', deep: '#E0B56E', edge: '#C99658', char: '#C49A62', toast: '#E8C48A' },
  fired: { fill: '#D4924E', deep: '#A86434', edge: '#7A4524', char: '#4A2814', toast: '#E0A45C' },
  inferno: { fill: '#8C4328', deep: '#5A2818', edge: '#2A120C', char: '#1A0C08', toast: '#C46A38' },
} as const

const TOPPING_ORDER: PizzaTopping[] = ['pepperoni', 'basil', 'chili', 'mushroom', 'olive', 'tomato']

function piecesPerTopping(selected: number) {
  if (selected <= 1) return 7
  if (selected <= 3) return 5
  return 4
}

function spreadToppings(toppings: PizzaTopping[], sauce: number, cx: number, cy: number) {
  const selected = TOPPING_ORDER.filter((topping) => toppings.includes(topping))
  const each = piecesPerTopping(selected.length)
  const marks = selected.flatMap((topping, toppingIndex) =>
    Array.from({ length: each }, (_, piece) => ({ topping, toppingIndex, piece })),
  )
  const golden = Math.PI * (3 - Math.sqrt(5))
  return marks.map((mark, index) => {
    const ring = mark.piece % 2 === 0 ? 0.42 : 0.76
    const radius = sauce * (ring + ((mark.toppingIndex * 3 + mark.piece) % 5) * 0.016)
    const angle = index * golden + mark.toppingIndex * 0.42 + mark.piece * 0.18
    return {
      topping: mark.topping,
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      rot: (index * 53 + mark.piece * 27 + mark.toppingIndex * 19) % 360,
    }
  })
}

function polar(cx: number, cy: number, radius: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180
  return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius }
}

function softRing(cx: number, cy: number, radius: number, wobble: number) {
  const count = 28
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2
    const reach = radius + Math.sin(index * 1.15) * wobble + Math.cos(index * 1.85) * wobble * 0.42
    return { x: cx + Math.cos(angle) * reach, y: cy + Math.sin(angle) * reach }
  })
  const start = points[0]
  let path = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`
  for (let index = 0; index < count; index += 1) {
    const prev = points[(index - 1 + count) % count]
    const current = points[index]
    const next = points[(index + 1) % count]
    const after = points[(index + 2) % count]
    const c1x = current.x + (next.x - prev.x) / 6
    const c1y = current.y + (next.y - prev.y) / 6
    const c2x = next.x - (after.x - current.x) / 6
    const c2y = next.y - (after.y - current.y) / 6
    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${next.x.toFixed(2)} ${next.y.toFixed(2)}`
  }
  return `${path} Z`
}

export function PizzaArt({ dough, sauce, cheese, toppings, finish }: Props) {
  const uid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const shape = DOUGH[dough]
  const sauceLook = SAUCE[sauce]
  const crustLook = CRUST[finish]
  const cx = 210
  const cy = 202
  const fade = reduce ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const }
  const blisterCount = finish === 'mild' ? 6 : finish === 'fired' ? 9 : 12
  const marks = spreadToppings(toppings, shape.sauce, cx, cy)

  return (
    <svg viewBox="0 0 420 420" className="block h-full w-full" role="img" aria-label={`${sauce} pizza with ${cheese}`}>
      <defs>
        <radialGradient id={`${uid}-crust`} cx="34%" cy="28%" r="76%">
          <stop offset="0" stopColor={crustLook.fill} />
          <stop offset="1" stopColor={crustLook.deep} />
        </radialGradient>
        <radialGradient id={`${uid}-sauce`} cx="38%" cy="32%" r="74%">
          <stop offset="0" stopColor={sauceLook.fill} />
          <stop offset="1" stopColor={sauceLook.deep} />
        </radialGradient>
        <radialGradient id={`${uid}-cheese`} cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F0DDB8" />
        </radialGradient>
        <clipPath id={`${uid}-sauce-clip`}>
          <circle cx={cx} cy={cy} r={shape.sauce + 1} />
        </clipPath>
        <mask id={`${uid}-melt`}>
          <path d={softRing(cx, cy, shape.sauce - 16, 3.2)} fill="#fff" />
          <ellipse cx={cx - shape.sauce * 0.3} cy={cy - shape.sauce * 0.08} rx={shape.sauce * 0.12} ry={shape.sauce * 0.08} fill="#000" />
          <ellipse cx={cx + shape.sauce * 0.32} cy={cy + shape.sauce * 0.12} rx={shape.sauce * 0.1} ry={shape.sauce * 0.07} fill="#000" />
          <ellipse cx={cx - shape.sauce * 0.04} cy={cy + shape.sauce * 0.34} rx={shape.sauce * 0.09} ry={shape.sauce * 0.06} fill="#000" />
        </mask>
        <radialGradient id={`${uid}-mozz`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#FFF8EC" />
          <stop offset="0.55" stopColor="#F0D7A4" />
          <stop offset="1" stopColor="#D4A45A" />
        </radialGradient>
      </defs>

      <ellipse cx={cx} cy={cy + shape.crust - 2} rx={shape.crust * 0.62} ry="12" fill="rgba(28,16,12,0.2)" />

      <motion.path
        d={softRing(cx, cy, shape.crust, shape.wobble)}
        fill={`url(#${uid}-crust)`}
        stroke={crustLook.edge}
        strokeOpacity="0.55"
        strokeWidth="2"
        animate={{ d: softRing(cx, cy, shape.crust, shape.wobble) }}
        transition={fade}
      />
      <circle
        cx={cx}
        cy={cy}
        r={shape.sauce + shape.rim * 0.38}
        fill="none"
        stroke={crustLook.toast}
        strokeOpacity={dough === 'thick' ? 0.55 : 0.28}
        strokeWidth={dough === 'thick' ? 16 : dough === 'classic' ? 8 : 3}
      />

      {Array.from({ length: blisterCount }, (_, index) => {
        const angle = index * (360 / blisterCount) + (index % 2) * 8
        const point = polar(cx, cy, (shape.crust + shape.sauce) / 2, angle)
        const size = finish === 'inferno' ? 8.5 : finish === 'fired' ? 7 : 5
        return (
          <ellipse
            key={`${finish}-${angle}`}
            cx={point.x}
            cy={point.y}
            rx={size + (index % 3)}
            ry={size * 0.58}
            fill={index % 3 === 0 ? crustLook.toast : crustLook.char}
            opacity={finish === 'mild' ? 0.38 : finish === 'fired' ? 0.7 : 0.88}
            transform={`rotate(${angle} ${point.x} ${point.y})`}
          />
        )
      })}

      <motion.circle cx={cx} cy={cy} r={shape.sauce} fill={`url(#${uid}-sauce)`} animate={{ r: shape.sauce }} transition={fade} />

      <g clipPath={`url(#${uid}-sauce-clip)`}>
        <AnimatePresence mode="wait">
          <motion.g key={sauce} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={fade}>
            <SauceTexture sauce={sauce} look={sauceLook} cx={cx} cy={cy} radius={shape.sauce} />
          </motion.g>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.g key={cheese} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={fade}>
            {cheese === 'mozzarella' ? (
              <g mask={`url(#${uid}-melt)`}>
                <circle cx={cx} cy={cy} r={shape.sauce} fill={`url(#${uid}-mozz)`} />
                <ellipse cx={cx - shape.sauce * 0.24} cy={cy - shape.sauce * 0.2} rx={shape.sauce * 0.38} ry={shape.sauce * 0.26} fill="#FFFDF8" opacity="0.98" />
                <ellipse cx={cx + shape.sauce * 0.28} cy={cy - shape.sauce * 0.02} rx={shape.sauce * 0.34} ry={shape.sauce * 0.24} fill="#FFF4DE" opacity="0.96" />
                <ellipse cx={cx - shape.sauce * 0.04} cy={cy + shape.sauce * 0.28} rx={shape.sauce * 0.4} ry={shape.sauce * 0.26} fill="#E8C27A" opacity="0.88" />
                <ellipse cx={cx + shape.sauce * 0.2} cy={cy + shape.sauce * 0.32} rx={shape.sauce * 0.26} ry={shape.sauce * 0.16} fill="#C9924A" opacity="0.55" />
                <ellipse cx={cx - shape.sauce * 0.36} cy={cy + shape.sauce * 0.1} rx={shape.sauce * 0.22} ry={shape.sauce * 0.15} fill="#FFFDF8" opacity="0.94" />
                <ellipse cx={cx + shape.sauce * 0.08} cy={cy - shape.sauce * 0.34} rx={shape.sauce * 0.22} ry={shape.sauce * 0.14} fill="#F7E4B8" opacity="0.9" />
                <ellipse cx={cx - shape.sauce * 0.28} cy={cy - shape.sauce * 0.28} rx={shape.sauce * 0.15} ry={shape.sauce * 0.07} fill="#FFFFFF" opacity="0.92" />
                <ellipse cx={cx + shape.sauce * 0.22} cy={cy - shape.sauce * 0.16} rx={shape.sauce * 0.13} ry={shape.sauce * 0.06} fill="#FFFFFF" opacity="0.82" />
                <ellipse cx={cx + shape.sauce * 0.02} cy={cy + shape.sauce * 0.06} rx={shape.sauce * 0.09} ry={shape.sauce * 0.045} fill="#FFFFFF" opacity="0.62" />
                {[
                  [-0.42, -0.22, 4.2],
                  [0.4, -0.3, 3.6],
                  [-0.18, 0.42, 4.8],
                  [0.36, 0.18, 3.4],
                  [0.02, -0.08, 3.1],
                ].map(([x, y, r]) => (
                  <ellipse key={`${x}-${y}`} cx={cx + x * shape.sauce} cy={cy + y * shape.sauce} rx={r} ry={r * 0.58} fill="#B07A38" opacity="0.42" />
                ))}
                <path
                  d={softRing(cx, cy, shape.sauce - 16, 2.6)}
                  fill="none"
                  stroke="#C4924A"
                  strokeOpacity="0.72"
                  strokeWidth="11"
                />
              </g>
            ) : null}
            {cheese === 'four' ? (
              <g mask={`url(#${uid}-melt)`}>
                <circle cx={cx} cy={cy} r={shape.sauce} fill="#F8E8C8" />
                <ellipse cx={cx - shape.sauce * 0.28} cy={cy - shape.sauce * 0.2} rx={shape.sauce * 0.4} ry={shape.sauce * 0.28} fill="#F4D48A" />
                <ellipse cx={cx + shape.sauce * 0.26} cy={cy - shape.sauce * 0.16} rx={shape.sauce * 0.36} ry={shape.sauce * 0.26} fill="#FFFDF6" />
                <ellipse cx={cx - shape.sauce * 0.18} cy={cy + shape.sauce * 0.26} rx={shape.sauce * 0.36} ry={shape.sauce * 0.26} fill="#FFF4DC" />
                <ellipse cx={cx + shape.sauce * 0.24} cy={cy + shape.sauce * 0.28} rx={shape.sauce * 0.34} ry={shape.sauce * 0.24} fill="#E2B85A" />
                <ellipse cx={cx + shape.sauce * 0.02} cy={cy + shape.sauce * 0.02} rx={shape.sauce * 0.24} ry={shape.sauce * 0.16} fill="#F7E7C0" opacity="0.92" />
                <ellipse cx={cx - shape.sauce * 0.02} cy={cy - shape.sauce * 0.32} rx={shape.sauce * 0.22} ry={shape.sauce * 0.14} fill="#F0D9A0" />
                {[
                  [-0.34, -0.3, 5.5],
                  [0.3, -0.28, 4.5],
                  [-0.08, 0.36, 5],
                  [0.38, 0.08, 4],
                  [-0.4, 0.12, 3.6],
                  [0.12, -0.4, 3.2],
                ].map(([x, y, r]) => (
                  <ellipse key={`${x}-${y}`} cx={cx + x * shape.sauce} cy={cy + y * shape.sauce} rx={r} ry={r * 0.62} fill="#C4924A" opacity="0.55" />
                ))}
                <ellipse cx={cx - shape.sauce * 0.18} cy={cy - shape.sauce * 0.28} rx={shape.sauce * 0.1} ry={shape.sauce * 0.045} fill="#FFFFFF" opacity="0.7" />
              </g>
            ) : null}
            {cheese === 'burrata' ? <Burrata cx={cx} cy={cy} radius={shape.sauce} /> : null}
          </motion.g>
        </AnimatePresence>
      </g>

      <AnimatePresence>
        {TOPPING_ORDER.filter((topping) => toppings.includes(topping)).map((topping) => (
          <motion.g
            key={topping}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={fade}
          >
            {marks
              .filter((mark) => mark.topping === topping)
              .map((mark, index) => (
                <ToppingMark
                  key={`${topping}-${index}`}
                  topping={topping}
                  x={mark.x}
                  y={mark.y}
                  rot={mark.rot}
                  scale={topping === 'basil' ? Math.max(1.05, shape.sauce / 136) : Math.max(1.34, shape.sauce / 108)}
                />
              ))}
          </motion.g>
        ))}
      </AnimatePresence>

      <path
        d="M138 118c24-20 62-26 92-8"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={finish === 'inferno' ? 0.18 : 0.46}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SauceTexture({
  sauce,
  look,
  cx,
  cy,
  radius,
}: {
  sauce: PizzaSauce
  look: (typeof SAUCE)[PizzaSauce]
  cx: number
  cy: number
  radius: number
}) {
  if (sauce === 'tomato') {
    return (
      <g>
        <path
          d={`M ${cx - radius * 0.62} ${cy - radius * 0.1} c ${radius * 0.28} ${-radius * 0.22} ${radius * 0.7} ${-radius * 0.08} ${radius * 0.92} ${radius * 0.12} c ${radius * 0.2} ${radius * 0.16} ${radius * 0.42} ${radius * 0.02} ${radius * 0.5} ${-radius * 0.16}`}
          fill="none"
          stroke={look.deep}
          strokeWidth={radius * 0.08}
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d={`M ${cx - radius * 0.4} ${cy + radius * 0.28} c ${radius * 0.3} ${radius * 0.12} ${radius * 0.55} ${-radius * 0.08} ${radius * 0.78} ${radius * 0.06}`}
          fill="none"
          stroke={look.gloss}
          strokeWidth={radius * 0.045}
          strokeLinecap="round"
          opacity="0.45"
        />
        {[
          [-0.42, -0.36],
          [0.18, -0.48],
          [0.46, -0.08],
          [-0.5, 0.16],
          [0.22, 0.4],
          [-0.12, 0.52],
          [0.48, 0.28],
        ].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={cx + x * radius} cy={cy + y * radius} rx="3.2" ry="1.8" fill={look.fleck} opacity="0.8" />
        ))}
      </g>
    )
  }

  if (sauce === 'pesto') {
    return (
      <g>
        {[
          [-0.4, -0.32, -24],
          [0.12, -0.46, 16],
          [0.42, -0.1, -8],
          [-0.46, 0.12, 22],
          [0.08, 0.18, -18],
          [0.38, 0.36, 10],
          [-0.16, 0.46, 6],
        ].map(([x, y, rot]) => (
          <ellipse
            key={`${x}-${y}`}
            cx={cx + x * radius}
            cy={cy + y * radius}
            rx={radius * 0.09}
            ry={radius * 0.035}
            fill={look.fleck}
            opacity="0.55"
            transform={`rotate(${rot} ${cx + x * radius} ${cy + y * radius})`}
          />
        ))}
        <path
          d={`M ${cx - radius * 0.5} ${cy} c ${radius * 0.3} ${-radius * 0.2} ${radius * 0.6} ${radius * 0.16} ${radius * 0.95} ${-radius * 0.04}`}
          fill="none"
          stroke={look.gloss}
          strokeWidth={radius * 0.05}
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
    )
  }

  if (sauce === 'bbq') {
    return (
      <g>
        <path
          d={`M ${cx - radius * 0.58} ${cy - radius * 0.16} c ${radius * 0.3} ${radius * 0.2} ${radius * 0.55} ${-radius * 0.22} ${radius * 0.9} ${radius * 0.04} c ${radius * 0.16} ${radius * 0.12} ${radius * 0.28} ${-radius * 0.06} ${radius * 0.34} ${radius * 0.08}`}
          fill="none"
          stroke={look.gloss}
          strokeWidth={radius * 0.07}
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d={`M ${cx - radius * 0.42} ${cy + radius * 0.3} c ${radius * 0.28} ${-radius * 0.14} ${radius * 0.5} ${radius * 0.16} ${radius * 0.78} ${-radius * 0.02}`}
          fill="none"
          stroke="#1A0A08"
          strokeWidth={radius * 0.05}
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
    )
  }

  return (
    <g>
      <ellipse cx={cx - radius * 0.22} cy={cy - radius * 0.16} rx={radius * 0.28} ry={radius * 0.16} fill={look.gloss} opacity="0.55" />
      <ellipse cx={cx + radius * 0.26} cy={cy + radius * 0.2} rx={radius * 0.24} ry={radius * 0.14} fill="#F4E4BE" opacity="0.5" />
      {[
        [-0.36, 0.18],
        [0.1, -0.4],
        [0.4, 0.02],
        [-0.08, 0.42],
        [0.28, 0.4],
        [-0.42, -0.28],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={cx + x * radius} cy={cy + y * radius} r="2.4" fill={look.fleck} opacity="0.7" />
      ))}
    </g>
  )
}

function Burrata({ cx, cy, radius }: { cx: number; cy: number; radius: number }) {
  const scale = radius / 150
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <ellipse cx="6" cy="14" rx="74" ry="52" fill="#F0DDB8" opacity="0.95" />
      <path d="M-54 10c-12-32 12-60 46-58 18 1 28 8 36 2 8 14 22 16 30 28 8 14 4 32-8 44-16 16-42 22-64 14-22-8-34-16-40-30Z" fill="#FFFDF8" />
      <path d="M-6-38c16-12 40-6 48 10-4 14 2 24 12 30-18 8-36 4-48-10-8-10-10-20-12-30Z" fill="#FFFFFF" />
      <path d="M16-6c18 0 30 12 26 28-12 8-28 4-36-8 2-8 4-14 10-20Z" fill="#FFF8EE" />
      <path d="M-36 4c-6 10-4 20 6 26" fill="none" stroke="#E7D3B0" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-28 18c18 14 50 14 70-4" fill="none" stroke="#E4D0B0" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-14-16c10-8 24-6 30 4" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.95" />
      <ellipse cx="8" cy="16" rx="18" ry="11" fill="#FFF4E4" />
      <path d="M22 28c10 8 8 18-2 22" fill="none" stroke="#F7EBD4" strokeWidth="6" strokeLinecap="round" />
    </g>
  )
}

function ToppingMark({
  topping,
  x,
  y,
  rot,
  scale,
}: {
  topping: PizzaTopping
  x: number
  y: number
  rot: number
  scale: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {topping === 'pepperoni' ? (
        <>
          <ellipse rx="17" ry="15.5" fill="#C4453A" />
          <ellipse rx="17" ry="15.5" fill="none" stroke="#8A2822" strokeWidth="1.8" />
          <ellipse cx="-5" cy="-4" rx="3.2" ry="2.2" fill="#E7A090" />
          <ellipse cx="5" cy="2" rx="2.6" ry="1.8" fill="#F0C2B4" />
          <ellipse cx="-1" cy="6" rx="2.2" ry="1.5" fill="#E7A090" />
          <path d="M-8-8c4-3 10-3 14 0" fill="none" stroke="#F3C8BA" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </>
      ) : null}
      {topping === 'basil' ? (
        <>
          <path d="M0-24c14 10 19 24 15 40-12-4-21-2-28 6 1-19 3-35 13-46Z" fill="#2F7A3C" />
          <path d="M-1-18c11 8 14 19 12 33-9-3-16-1-21 5 1-15 3-28 9-38Z" fill="#6FB85A" />
          <path d="M0-16c1 12 1 26 0 38" stroke="#1C3B28" strokeWidth="1.3" fill="none" />
          <path d="M0-4c6 1 10 5 12 9M0 8c-6 1-10 5-12 9" stroke="#1C3B28" strokeWidth="0.9" fill="none" opacity="0.55" />
        </>
      ) : null}
      {topping === 'chili' ? (
        <>
          <ellipse rx="13" ry="11" fill="#D23A32" />
          <ellipse rx="7.5" ry="6" fill="#F6D7B0" />
          <circle cx="-2" cy="-1" r="1.3" fill="#F4E2B8" />
          <circle cx="2.2" cy="1.4" r="1.2" fill="#E8C98A" />
          <circle cx="0.2" cy="2.6" r="1" fill="#F4E2B8" />
        </>
      ) : null}
      {topping === 'mushroom' ? (
        <>
          <path d="M-18 2c2-18 34-18 36 2-9 4-27 4-36 0Z" fill="#7A5334" />
          <path d="M-13-2c7-9 22-9 28 0" fill="none" stroke="#C4A07A" strokeWidth="2.2" />
          <path d="M-7 2h14v12c0 2.6-14 2.6-14 0Z" fill="#F3E6D4" />
          <path d="M-12 3c7 2.4 18 2.4 24 0" fill="none" stroke="#5C3C28" strokeWidth="1.3" />
          <path d="M-8 6c5 1.4 12 1.4 16 0" fill="none" stroke="#5C3C28" strokeWidth="1" opacity="0.7" />
        </>
      ) : null}
      {topping === 'olive' ? (
        <>
          <ellipse rx="8" ry="11" fill="#2C2824" />
          <ellipse cx="-2" cy="-3" rx="2.4" ry="3.4" fill="#5A534C" opacity="0.8" />
          <path d="M-1 2c3 1 5 0 6-2" fill="none" stroke="#C4A574" strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : null}
      {topping === 'tomato' ? (
        <>
          <circle r="15" fill="#E24B3A" />
          <circle r="10" fill="#F28A70" opacity="0.45" />
          <circle cx="-4" cy="-2" r="1.5" fill="#F8E7C8" />
          <circle cx="3.5" cy="-1" r="1.4" fill="#F8E7C8" />
          <circle cx="-1" cy="4.5" r="1.3" fill="#F8E7C8" />
          <circle cx="4" cy="4" r="1.2" fill="#F8E7C8" />
          <path d="M-2-14c2-4 6-4 8-1" fill="none" stroke="#3F8C48" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}
    </g>
  )
}
