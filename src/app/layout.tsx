import type { Metadata, Viewport } from 'next'
import { Bebas_Neue, Fraunces, Outfit } from 'next/font/google'
import { OrderProvider } from '@/components/OrderProvider'
import './globals.css'

const display = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const serif = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-serif',
  display: 'swap',
})

const sans = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Pizza Mania — Different Slice, Different Mania',
  description:
    'Wood-fired pies with a different mania on every slice. Classic Margherita, Four Cheese Fantasy, Garden Pesto, Pepperoni Inferno, Smoky BBQ Chicken, and Truffle Burrata.',
}

export const viewport: Viewport = {
  themeColor: '#E7B4AD',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <OrderProvider>{children}</OrderProvider>
      </body>
    </html>
  )
}
