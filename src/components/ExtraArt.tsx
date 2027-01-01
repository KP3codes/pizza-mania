import type { ExtraArt as ExtraArtId } from '@/lib/menu'

const FILL: Record<ExtraArtId, string> = {
  knots: '#F0D2A4',
  fries: '#F3E2B0',
  focaccia: '#E7D3B0',
  honey: '#F6C56A',
  ranch: '#F4F0E4',
  marinara: '#E7B0A4',
  aioli: '#F3E6C8',
  soda: '#F0B7A8',
  cola: '#E0C4AE',
  lemonade: '#F3E7A8',
  tonic: '#D9E4EA',
  tiramisu: '#E8D8C4',
}

export function ExtraArt({ art, className }: { art: ExtraArtId; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect width="120" height="120" rx="28" fill={FILL[art]} />
      {art === 'knots' ? (
        <g fill="none" stroke="#8A4E28" strokeWidth="7" strokeLinecap="round">
          <path d="M34 62c0-16 14-26 26-18 8 6 8 18 0 24-10 8-26 2-26-6Z" />
          <path d="M62 58c8-14 28-12 32 4 3 12-8 22-20 18" />
          <circle cx="48" cy="54" r="3" fill="#C45A32" stroke="none" />
          <circle cx="78" cy="66" r="2.5" fill="#C45A32" stroke="none" />
        </g>
      ) : null}
      {art === 'fries' ? (
        <g>
          <path d="M38 78h44l-6 18H44Z" fill="#C45A32" />
          <path d="M46 34v46M58 28v52M70 36v44M80 42v38" stroke="#E0A24A" strokeWidth="6" strokeLinecap="round" />
          <path d="M50 40v28M66 34v30" stroke="#F6E2B0" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : null}
      {art === 'focaccia' ? (
        <g>
          <ellipse cx="60" cy="64" rx="34" ry="24" fill="#E2B56A" />
          <ellipse cx="60" cy="60" rx="16" ry="12" fill="#FFF8EE" />
          <circle cx="42" cy="58" r="2.2" fill="#8A5A32" />
          <circle cx="76" cy="70" r="2" fill="#8A5A32" />
          <path d="M48 50c8-4 16-4 24 0" fill="none" stroke="#C4924A" strokeWidth="2" />
        </g>
      ) : null}
      {art === 'honey' ? (
        <g>
          <path d="M42 40h36l-4 46H46Z" fill="#F4E2B0" />
          <path d="M46 52h28v28H46Z" fill="#E39A2E" />
          <path d="M54 34h12v10H54Z" fill="#C45A32" />
        </g>
      ) : null}
      {art === 'ranch' ? (
        <g>
          <ellipse cx="60" cy="70" rx="28" ry="16" fill="#FFFDF8" />
          <ellipse cx="60" cy="66" rx="22" ry="12" fill="#F7F1E4" />
          <path d="M48 62c6 4 18 4 24 0" fill="none" stroke="#7A9A62" strokeWidth="2" />
        </g>
      ) : null}
      {art === 'marinara' ? (
        <g>
          <ellipse cx="60" cy="70" rx="28" ry="16" fill="#C4453A" />
          <ellipse cx="60" cy="66" rx="20" ry="10" fill="#E36A52" />
        </g>
      ) : null}
      {art === 'aioli' ? (
        <g>
          <ellipse cx="60" cy="70" rx="28" ry="16" fill="#F7E7C4" />
          <ellipse cx="60" cy="66" rx="18" ry="10" fill="#FFF8EC" />
          <circle cx="52" cy="64" r="2" fill="#E0C48A" />
        </g>
      ) : null}
      {art === 'soda' ? (
        <g>
          <rect x="46" y="30" width="28" height="62" rx="8" fill="#C4453A" />
          <rect x="50" y="42" width="20" height="28" rx="4" fill="#F6D2C4" />
          <rect x="52" y="26" width="16" height="8" rx="2" fill="#8A2822" />
        </g>
      ) : null}
      {art === 'cola' ? (
        <g>
          <rect x="46" y="30" width="28" height="62" rx="8" fill="#3A241C" />
          <rect x="50" y="44" width="20" height="24" rx="4" fill="#C4A07A" />
          <rect x="52" y="26" width="16" height="8" rx="2" fill="#1C100C" />
        </g>
      ) : null}
      {art === 'lemonade' ? (
        <g>
          <rect x="46" y="30" width="28" height="62" rx="8" fill="#E0B84A" />
          <rect x="50" y="42" width="20" height="28" rx="4" fill="#FFF6D2" />
          <circle cx="60" cy="56" r="5" fill="#F0D36A" />
        </g>
      ) : null}
      {art === 'tonic' ? (
        <g>
          <path d="M44 38h32l-4 54H48Z" fill="#F7FBFC" stroke="#8AA0AA" strokeWidth="2" />
          <path d="M48 62h24v24H48Z" fill="#6B4A32" />
          <circle cx="68" cy="50" r="4" fill="#E7C56A" />
        </g>
      ) : null}
      {art === 'tiramisu' ? (
        <g>
          <rect x="34" y="42" width="52" height="40" rx="6" fill="#F7EBD4" />
          <rect x="34" y="42" width="52" height="12" rx="6" fill="#6B4228" />
          <path d="M42 68h36" stroke="#C4A07A" strokeWidth="3" />
        </g>
      ) : null}
    </svg>
  )
}
