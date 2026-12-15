import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reduced } from '../../lib/smoothScroll'
import { RETURN_KEY, transition } from '../../lib/transition'
import ErrorBoundary from '../ErrorBoundary'
import { provinceIndex } from '../../data/provinceIndex'
import type { Ctrl } from './GlobeScene'
import './GlobeSection.css'

const GlobeScene = lazy(() => import('./GlobeScene'))
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

export default function GlobeSection() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null)
  const ctrl = useRef<Ctrl | null>(null)
  const labelEls = useRef<Record<string, HTMLElement | null>>({})
  const clusterEl = useRef<HTMLButtonElement | null>(null)
  const hoverRef = useRef<string | null>(null), enterRef = useRef<string | null>(null)
  const entrance = useRef({ t: 0 }), scrollSpin = useRef({ v: 0 }), shift = useRef({ x: 0, y: 0 })
  const timer = useRef<number | undefined>(undefined)
  const { pathname } = useLocation()
  const rm = useMemo(() => reduced(), [])
  const gl = useMemo(() => hasWebGL(), [])
  const [mount, setMount] = useState(false), [running, setRunning] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [texWarn, setTexWarn] = useState<string[]>([])

  // load the 3D scene near the viewport; only render frames while the stage is visible
  useEffect(() => {
    const el = stage.current; if (!el) return
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setMount(true) }, { rootMargin: '700px 0px' })
    const vis = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: '80px 0px' })
    near.observe(el); vis.observe(el)
    return () => { near.disconnect(); vis.disconnect() }
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // development aid: say plainly when a texture file could not be loaded (the fallback is deliberately plain)
  useEffect(() => {
    if (!(import.meta as any).env?.DEV) return
    const on = (e: Event) => {
      const { kind, url } = (e as CustomEvent).detail as { kind: 'day' | 'clouds'; url: string | null }
      setTexWarn(w => { const rest = w.filter(x => !x.startsWith(kind)); return url ? rest : [...rest, `${kind === 'day' ? 'Earth' : 'cloud'} texture not found in /textures`] })
    }
    window.addEventListener('globe-texture-status', on)
    const w = (window as any).__globeTex
    if (w) for (const k of ['day', 'clouds']) if (w[k] === 'FALLBACK') setTexWarn(x => [...x.filter(y => !y.startsWith(k)), `${k === 'day' ? 'Earth' : 'cloud'} texture not found in /textures`])
    return () => window.removeEventListener('globe-texture-status', on)
  }, [])

  // The homepage stays mounted while a province page is open (so the WebGL scene and its textures are never rebuilt).
  // When we come back, unlock the globe, show every pin again, and return to the home view.
  useEffect(() => {
    if (pathname !== '/' || !enterRef.current) return
    window.clearTimeout(timer.current)
    enterRef.current = null; hoverRef.current = null
    setActive(null)
    ctrl.current?.release()
  }, [pathname])

  // Selecting a province: focus + zoom to the pin, fade the other pins, then open the province page from the pin's screen position.
  const enter = useCallback((slug: string) => {
    if (enterRef.current) return
    enterRef.current = slug
    void import('../../pages/Province')   // warm the province page chunk while the camera flies in
    setActive(slug)
    ctrl.current?.enter(slug)
    timer.current = window.setTimeout(() => {
      const sp = ctrl.current?.screenPos(slug), r = stage.current?.getBoundingClientRect()
      const x = r && sp ? r.left + sp.x : window.innerWidth / 2, y = r && sp ? r.top + sp.y : window.innerHeight / 2
      sessionStorage.setItem(RETURN_KEY, 'globe')
      transition.start({ slug, x, y })
    }, rm ? 200 : 2000)
  }, [rm])
  const reset = useCallback(() => { if (!enterRef.current) { setActive(null); ctrl.current?.reset() } }, [])

  // scroll choreography: section widens in, header rises, globe spins in once, then drifts with scroll
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (rm) { entrance.current.t = 1; return }
      gsap.fromTo(root.current, { clipPath: 'inset(0% 7% 0% 7% round 56px 56px 0 0)' },
        { clipPath: 'inset(0% 0% 0% 0% round 56px 56px 0 0)', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 98%', end: 'top 12%', scrub: true } })
      gsap.from('.gl-head > *', { y: 36, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.gl-head', start: 'top 82%' } })
      gsap.to(entrance.current, { t: 1, duration: 2.6, ease: 'power3.out', scrollTrigger: { trigger: stage.current, start: 'top 78%', once: true } })
      gsap.fromTo(scrollSpin.current, { v: 0 }, { v: 0.7, ease: 'none', scrollTrigger: { trigger: stage.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.gl-selector, .gl-controls, .gl-hint', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: stage.current, start: 'top 60%' } })
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { window.removeEventListener('load', refresh); ctx.revert() }
  }, [rm])

  return (
    <section className="globe-sec" id="explore" ref={root} aria-labelledby="gl-title">
      <header className="gl-head">
        <h2 id="gl-title">EXPLORE CALABARZON</h2>
        <p className="gl-sub">Five Provinces. One Extraordinary Region.</p>
        <p className="gl-copy">Explore the diverse landscapes, destinations, and cultural identity of CALABARZON through an interactive geographical experience.</p>
      </header>

      <div className="gl-stage" ref={stage}>
        <div className="gl-canvas">
          {gl && mount && (
            <ErrorBoundary label="globe" message="The 3D globe could not start on this device. You can still choose a province below."><Suspense fallback={null}>
              <GlobeScene running={running} active={active} onSelect={s => { if (s) enter(s) }} ctrlRef={ctrl} labelEls={labelEls} hoverRef={hoverRef} enterRef={enterRef}
                clusterEl={clusterEl} entrance={entrance} scrollSpin={scrollSpin} shift={shift} reduced={rm} />
            </Suspense></ErrorBoundary>)}
          {!gl && <p className="gl-nogl">Your browser can’t display the 3D globe. Choose a province below to explore it.</p>}
        </div>

        <div className="gl-labels" aria-hidden={!gl}>
          <button className="gl-cluster" ref={clusterEl} onClick={() => ctrl.current?.focusRegion()} tabIndex={-1} aria-label="Zoom to the CALABARZON region">
            <i className="gl-cl-ring" /><i className="gl-cl-line" />
            <span className="gl-cl-text">CALABARZON<small>Luzon, Philippines</small></span>
          </button>
          {provinceIndex.map(pr => (
            <button key={pr.slug} className={`gl-label glass${active === pr.slug ? ' on' : ''}`}
              ref={el => { labelEls.current[pr.slug] = el }} onClick={() => enter(pr.slug)}
              onPointerEnter={() => { if (!enterRef.current) hoverRef.current = pr.slug }} onPointerLeave={() => { if (hoverRef.current === pr.slug) hoverRef.current = null }} tabIndex={-1}>{pr.name}</button>))}
        </div>

        <aside className="gl-controls" aria-label="Globe controls">
          <button className="glass" onClick={() => ctrl.current?.zoomBy(0.78)} aria-label="Zoom in">+</button>
          <button className="glass" onClick={() => ctrl.current?.zoomBy(1.28)} aria-label="Zoom out">−</button>
          <button className="glass" onClick={reset} aria-label="Reset globe"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg></button>
        </aside>
        {texWarn.length > 0 && <p className="gl-warn" role="status">Dev notice: {texWarn.join(' · ')}. Open the browser console for details.</p>}
        <p className="gl-hint">Drag to rotate · Scroll or pinch to zoom · Select a province to enter it</p>

        <nav className="gl-selector glass" aria-label="Choose a province">
          {provinceIndex.map(pr => <button key={pr.slug} className={active === pr.slug ? 'on' : ''} aria-pressed={active === pr.slug} onClick={() => enter(pr.slug)}>{pr.name}</button>)}
        </nav>
      </div>
    </section>
  )
}
