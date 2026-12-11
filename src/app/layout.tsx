import type { Metadata } from 'next'
import { Anton, Plus_Jakarta_Sans } from 'next/font/google'
import { OrderProvider } from '@/components/OrderProvider'
import './globals.css'

const display = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Pizza Mania — Different Slice, Different Mania',
  description:
    'Wood-fired pies with a different mania on every slice. Classic Margherita, Pepperoni Inferno, Four Cheese Fantasy, and Garden Pesto.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-ink font-sans text-white antialiased">
        <OrderProvider>{children}</OrderProvider>
      </body>
    </html>
  )
}
