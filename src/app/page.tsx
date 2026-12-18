import { CartDrawer } from '@/components/CartDrawer'
import { Experience } from '@/components/Experience'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { MenuShowcase } from '@/components/MenuShowcase'
import { Navbar } from '@/components/Navbar'
import { OurStory } from '@/components/OurStory'
import { PickCravings } from '@/components/PickCravings'
import { PizzaCarousel } from '@/components/PizzaCarousel'
import { SmoothScroll } from '@/components/SmoothScroll'

export default function HomePage() {
  return (
    <SmoothScroll>
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-espresso"
      >
        Skip to menu
      </a>
      <Navbar />
      <main>
        <Hero />
        <PizzaCarousel />
        <MenuShowcase />
        <Experience />
        <OurStory />
        <PickCravings />
      </main>
      <Footer />
      <CartDrawer />
    </SmoothScroll>
  )
}
