'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ExtraArt } from '@/components/ExtraArt'
import type { Pairing } from '@/lib/menu'
import { cn } from '@/lib/cn'

type ExtraPhotoItem = {
  image: string
  art: Pairing['art']
  name: string
}

export function ExtraPhoto({
  item,
  alt,
  className,
  decorative = false,
}: {
  item: ExtraPhotoItem
  alt?: string
  className?: string
  decorative?: boolean
}) {
  const [failed, setFailed] = useState(false)

  return (
    <span className={cn('relative block overflow-hidden rounded-2xl bg-[#F5EFE4]', className)}>
      {failed ? (
        <ExtraArt art={item.art} className="h-full w-full" />
      ) : (
        <Image
          src={item.image}
          alt={decorative ? '' : (alt ?? item.name)}
          width={768}
          height={768}
          loading="lazy"
          unoptimized
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </span>
  )
}
