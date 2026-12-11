import Image from 'next/image'
import { cn } from '@/lib/cn'


type StudioPizzaProps = {
  src: string
  alt: string
  priority?: boolean
  tight?: boolean
}

export function StudioPizza({ src, alt, priority = false, tight = false }: StudioPizzaProps) {
  return (
    <div className="relative aspect-square w-full">
      <div
        aria-hidden
        className="absolute inset-[22%] rounded-full shadow-[0_18px_28px_rgba(0,0,0,0.2)]"
      />
      <div className={cn('relative z-[1] h-full w-full', tight ? 'pizza-mask-tight' : 'pizza-mask')}>
        <Image
          src={src}
          alt={alt}
          width={960}
          height={960}
          priority={priority}
          unoptimized
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  )
}
