import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SmoothScrollProvider, reduced, useLenis } from './lib/smoothScroll'
import { IntroContext } from './lib/intro'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Home from './pages/Home'
// Every page except the homepage is loaded on demand, so the first visit only downloads the homepage
const Province = lazy(() => import('./pages/Province'))
const Places = lazy(() => import('./pages/Places'))
const About = lazy(() => import('./pages/About'))
const Food = lazy(() => import('./pages/Food'))
const Heritage = lazy(() => import('./pages/Heritage'))
const History = lazy(() => import('./pages/History'))
import TransitionLayer from './components/TransitionLayer'
import Footer from './components/Footer'
import { LightboxProvider } from './components/lightbox/Lightbox'
import { applyMeta, metaFor } from './lib/meta'
import { RETURN_KEY, transition } from './lib/transition'

function Shell() {
  const { pathname } = useLocation()
  const lenis = useLenis()
  const wipe = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const onHome = pathname === '/'
  useEffect(() => { applyMeta(metaFor(pathname)) }, [pathname])   // page title and description follow the route
  const [homeSeen, setHomeSeen] = useState(onHome)
  useEffect(() => { if (onHome) setHomeSeen(true) }, [onHome])
  useLayoutEffect(() => {
    lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0)
    ScrollTrigger.refresh()
    // coming back from a province page (button or browser back): land on the globe
    if (pathname === '/' && sessionStorage.getItem(RETURN_KEY)) {
      sessionStorage.removeItem(RETURN_KEY)
      window.setTimeout(() => {
        const el = document.getElementById('explore')
        if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 8; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y) }
        ScrollTrigger.refresh()
      }, 150)
    }
    if (first.current) { first.current = false; return }
    if (reduced() || transition.isActive()) return        // the globe transition already covers the route change
    gsap.fromTo(wipe.current, { yPercent: 0 }, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' })
    gsap.fromTo('main', { opacity: 0.4, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
  }, [pathname, lenis])
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        {/* Home stays mounted (hidden) while another page is open: the globe, its WebGL context and its textures are never torn down */}
        {(homeSeen || onHome) && <div className="home-keep" style={{ display: onHome ? 'block' : 'none' }} aria-hidden={!onHome}><Home /></div>}
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={null} />
            <Route path="/province/:slug" element={<Province />} />
            <Route path="/about" element={<About />} />
            <Route path="/places" element={<Places />} />
            <Route path="/food" element={<Food />} />
            <Route path="/heritage" element={<Heritage />} />
            <Route path="/history" element={<History />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <TransitionLayer />
      <div ref={wipe} aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 90, pointerEvents: 'none', transform: 'translateY(-100%)',
        background: 'linear-gradient(160deg,#fffaf2,#ffe0cb 50%,#d9ecf9)' }} />
    </>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const done = useCallback(() => setReady(true), [])
  return (
    <SmoothScrollProvider>
      <IntroContext.Provider value={ready}>
        <Loader onDone={done} />
        <LightboxProvider><Shell /></LightboxProvider>
      </IntroContext.Provider>
    </SmoothScrollProvider>
  )
}
