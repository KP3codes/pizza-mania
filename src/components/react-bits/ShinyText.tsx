import { cn } from '@/lib/cn'

type ShinyTextProps = {
  text: string
  className?: string
  speed?: number
  tone?: 'light' | 'dark'
}

export function ShinyText({ text, className, speed = 5.2, tone = 'light' }: ShinyTextProps) {
  return (
    <span
      className={cn(tone === 'dark' ? 'shiny-text-dark' : 'shiny-text', className)}
      style={{ animationDuration: `${speed}s` }}
    >
      {text}
    </span>
  )
}
