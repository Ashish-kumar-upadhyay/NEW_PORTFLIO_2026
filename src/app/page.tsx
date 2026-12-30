'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import AnimatedBackground from '@/components/AnimatedBackground'
import Navbar from '@/components/ui/Navbar'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Skills from '@/components/sections/Skills'
import UiUxShowcase from '@/components/sections/UiUxShowcase'
import PortfolioShowcase from '@/components/sections/PortfolioShowcase'
import Experience from '@/components/sections/Experience'
import SocialMedia from '@/components/sections/SocialMedia'
import ContactSection from '@/components/sections/contact/ContactSection'
import SeoContent from '@/components/sections/SeoContent'
import Footer from '@/components/sections/Footer'
import FooterGame from '@/components/sections/FooterGame'
import WelcomeScreen from '@/components/WelcomeScreen'

import {
  hasPlayedIntro,
  setIntroPlayed,
  consumeReturnToPortfolio,
  peekReturnToPortfolio,
  handleFreshDocumentLoad,
} from '@/lib/introState'

function scrollToPortfolioSection() {
  document.getElementById('portfolio')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

export default function Home() {
  const [showWelcome, setShowWelcome] = useState(false)
  const [showApp, setShowApp] = useState(false)
  const [audioStatus, setAudioStatus] = useState<
    'starting' | 'playing' | 'blocked' | 'error'
  >('starting')
  const introAudioRef = useRef<HTMLAudioElement>(null)
  const welcomeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const finishWelcome = useCallback(() => {
    if (welcomeTimerRef.current) {
      clearTimeout(welcomeTimerRef.current)
      welcomeTimerRef.current = null
    }

    setShowWelcome(false)
    setShowApp(true)
    setIntroPlayed()
  }, [])

  const playWelcomeAudio = useCallback(async () => {
    const audio = introAudioRef.current
    if (!audio) return

    try {
      await audio.play()
      setAudioStatus('playing')
      if (welcomeTimerRef.current) clearTimeout(welcomeTimerRef.current)
      welcomeTimerRef.current = setTimeout(finishWelcome, 8000)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setAudioStatus('blocked')
        return
      }

      console.error('Unable to play the portfolio welcome audio.', error)
      setAudioStatus('error')
    }
  }, [finishWelcome])

  useEffect(() => {
    if (!showWelcome) return

    welcomeTimerRef.current = setTimeout(finishWelcome, 8000)

    const audio = introAudioRef.current
    if (audio) {
      audio.currentTime = 0
      void playWelcomeAudio()
    }

    return () => {
      if (welcomeTimerRef.current) {
        clearTimeout(welcomeTimerRef.current)
        welcomeTimerRef.current = null
      }
      audio?.pause()
      if (audio) audio.currentTime = 0
    }
  }, [showWelcome, finishWelcome, playWelcomeAudio])

  useLayoutEffect(() => {
    const currentHash = window.location.hash
    const pathname = window.location.pathname
    const returningFromProject = peekReturnToPortfolio()

    if (returningFromProject || currentHash === '#portfolio') {
      consumeReturnToPortfolio()
      setShowWelcome(false)
      setShowApp(true)
      setIntroPlayed()

      requestAnimationFrame(() => {
        scrollToPortfolioSection()
        setTimeout(scrollToPortfolioSection, 350)
        setTimeout(scrollToPortfolioSection, 900)
      })
      return
    }

    const isNewDocument = handleFreshDocumentLoad()
    const navEntries = performance.getEntriesByType('navigation')
    const navigationType =
      navEntries.length > 0
        ? (navEntries[0] as PerformanceNavigationTiming).type
        : null

    const isReload = navigationType === 'reload'

    if (isNewDocument && isReload && pathname === '/') {
      sessionStorage.removeItem('introPlayed')
      sessionStorage.removeItem('heroPlayed')

      if (window.location.hash) {
        history.replaceState(null, '', '/')
      }

      window.scrollTo({ top: 0, behavior: 'instant' })
    }

    if (!hasPlayedIntro()) {
      setShowWelcome(true)
      setShowApp(false)
      return
    }

    setShowWelcome(false)
    setShowApp(true)
  }, [])

  return (
    <>
      <main className="relative overflow-hidden">
        <AnimatedBackground />

        <div className="relative z-[2]">
          <Navbar />
          <Hero showApp={showApp} />
          <About />
          <Skills />
          <UiUxShowcase />
          <PortfolioShowcase />
          <Experience />
          <SeoContent />
          <SocialMedia />
          <ContactSection />
        </div>

        <AnimatePresence>
          {showWelcome && (
            <motion.div
              initial={{ y: 0 }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              onAnimationStart={(definition) => {
                if (definition === 'exit') {
                  setShowApp(true)
                }
              }}
              transition={{
                duration: 1.2,
                ease: [0.76, 0, 0.24, 1],
              }}
              className="fixed inset-0 z-[9999]"
            >
              <WelcomeScreen
                audioStatus={audioStatus}
                onPlayAudio={() => void playWelcomeAudio()}
                onSkip={finishWelcome}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <audio
        ref={introAudioRef}
        src="/audio/ashish_portfolio_intro_v2_6sec.mp3"
        preload="auto"
        onEnded={finishWelcome}
        onError={() => {
          console.error('The portfolio welcome audio could not be loaded.')
          setAudioStatus('error')
        }}
      />
      <Footer />
      <FooterGame />
    </>
  )
}
