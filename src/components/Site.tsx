'use client'

import { useEffect, useState } from 'react'
import { BuildPizza } from '@/components/BuildPizza'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Experience } from '@/components/Experience'
import { Finale } from '@/components/Finale'
import { Hero } from '@/components/Hero'
import { INTRO_KEY, Intro } from '@/components/Intro'
import { MenuShowcase } from '@/components/MenuShowcase'
import { Navbar } from '@/components/Navbar'
import { OurStory } from '@/components/OurStory'
import { PickCravings } from '@/components/PickCravings'
import { ScrollSlider } from '@/components/ScrollSlider'
import { SmoothScroll } from '@/components/SmoothScroll'
import { ThemeProvider } from '@/components/ThemeProvider'
import { getLenis } from '@/lib/scroll'

export function Site() {
  return (
    <ThemeProvider>
      <ExperienceRoot />
    </ThemeProvider>
  )
}

function ExperienceRoot() {
  const [phase, setPhase] = useState<'boot' | 'intro' | 'site'>('boot')

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === '1'
    } catch {
      seen = false
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPhase(seen || reduced ? 'site' : 'intro')
  }, [])

  useEffect(() => {
    const locked = phase !== 'site'
    document.body.dataset.intro = phase === 'intro' ? 'on' : 'off'
    document.body.style.overflow = locked ? 'hidden' : ''
    const header = document.querySelector('header')
    const main = document.querySelector('main')
    if (phase === 'intro') {
      header?.setAttribute('inert', '')
      main?.setAttribute('inert', '')
    } else {
      header?.removeAttribute('inert')
      main?.removeAttribute('inert')
    }
    window.dispatchEvent(new CustomEvent('pm-lenis', { detail: locked ? 'stop' : 'start' }))
    const lenis = getLenis()
    if (locked) lenis?.stop()
    else lenis?.start()
    return () => {
      document.body.style.overflow = ''
    }
  }, [phase])

  return (
    <SmoothScroll>
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[color:var(--bg-light)] focus:px-4 focus:py-2"
      >
        Skip to menu
      </a>
      <Navbar />
      <main id="page">
        <Hero />
        <MenuShowcase />
        <BuildPizza />
        <OurStory />
        <Experience />
        <PickCravings />
        <Finale />
      </main>
      <ScrollSlider />
      <OrderDrawer />
      {phase !== 'site' ? <Intro active={phase === 'intro'} onDone={() => setPhase('site')} /> : null}
    </SmoothScroll>
  )
}
