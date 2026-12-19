import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import HeroScene, { HERO_CREDIT } from '../components/HeroScene'
import type { VolcanoMask } from '../lib/volcanoMask'
import GlobeSection from '../components/globe/GlobeSection'
import { reduced } from '../lib/smoothScroll'
import { useIntroReady } from '../lib/intro'
import './Home.css'
const Motes = lazy(() => import('../components/Motes'))

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const ready = useIntroReady()
  const tl = useRef<gsap.core.Timeline | null>(null)
  const rm = reduced()
  const heroRef = useRef<HTMLElement>(null)
  const mask = useRef<VolcanoMask | null>(null)

  // --peak = y (px) of the volcano's summit inside the hero, using the same `cover` + 50% 60% placement as the photo
  const placeTitle = useCallback(() => {
    const h = heroRef.current, m = mask.current
    if (!h || !m) return
    const W = h.clientWidth, H = h.clientHeight, s = Math.max(W / m.iw, H / m.ih)
    h.style.setProperty('--peak', `${((H - m.ih * s) * 0.6 + m.peakNy * m.ih * s).toFixed(1)}px`)
  }, [])
  const onMask = useCallback((m: VolcanoMask | null) => { mask.current = m; placeTitle() }, [placeTitle])
  useEffect(() => {
    const h = heroRef.current; if (!h) return
    const ro = new ResizeObserver(placeTitle); ro.observe(h)
    return () => ro.disconnect()
  }, [placeTitle])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (rm) return
      const chars = gsap.utils.toArray<HTMLElement>('.h-char')
      gsap.set(chars, { yPercent: 115, filter: 'blur(10px)' })
      gsap.set('.h-cta, .h-scroll, .h-credit', { opacity: 0, y: 24 })
      gsap.set('.scene', { scale: 1.14 })
      tl.current = gsap.timeline({ paused: true })
        .to('.scene', { scale: 1, duration: 8, ease: 'power2.out' }, 0)           // slow cinematic settle
        .from('.h-title', { letterSpacing: '0.26em', duration: 2.8, ease: 'power3.out' }, 0)                    // the letters draw together as they rise
        .to(chars, { yPercent: 0, filter: 'blur(0px)', clearProps: 'filter', duration: 1.7, stagger: { each: 0.06, from: 'center' }, ease: 'power4.out' }, 0.15)
        .to('.h-cta', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.15)
        .to('.h-scroll, .h-credit', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.8)

      // Scroll story: hero pins for one screen while the camera "dollies in" and haze rises;
      // the next section slides up over it.
      // The hero is CSS-sticky inside .hero-stage, so there is no pin-spacer and no jump when it releases.
      const scrub = { trigger: '.hero-stage', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
      gsap.to('.zoom', { scale: 1.07, yPercent: -3, ease: 'none', scrollTrigger: scrub })
      gsap.utils.toArray<HTMLElement>('.hero [data-zoom]').forEach(el =>
        gsap.to(el, { scale: parseFloat(el.dataset.zoom!), yPercent: parseFloat(el.dataset.ty || '0'), ease: 'none', scrollTrigger: scrub }))
      gsap.utils.toArray<HTMLElement>('.hero [data-speed]').forEach(el =>
        gsap.to(el, { y: parseFloat(el.dataset.speed!) * window.innerHeight * 1.2, ease: 'none', scrollTrigger: scrub }))
      gsap.to('.hz-mid', { opacity: 0.55, ease: 'none', scrollTrigger: scrub })
      gsap.fromTo('.veil', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: scrub })
      gsap.to('.h-title', { yPercent: -22, opacity: 0, ease: 'none', scrollTrigger: { ...scrub, end: '+=70%' } })
      gsap.to('.h-cta, .h-scroll, .h-credit', { y: -50, opacity: 0, ease: 'none', scrollTrigger: { ...scrub, end: '+=45%' } })

      // clouds drift sideways forever
      gsap.utils.toArray<HTMLElement>('.cloud').forEach((c, i) =>
        gsap.to(c, { xPercent: i % 2 ? -16 : 16, duration: 18 + i * 6, ease: 'sine.inOut', repeat: -1, yoyo: true }))
      // Explore button: magnetic pull toward the cursor
      const btn = document.querySelector<HTMLElement>('.h-cta-wrap')
      if (btn) {
        const qx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' })
        btn.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.3) })
        btn.addEventListener('pointerleave', () => { qx(0); qy(0) })
      }
    }, root)
    return () => ctx.revert()
  }, [rm])

  useLayoutEffect(() => { if (ready && !rm) tl.current?.play() }, [ready, rm])

  return (
    <div ref={root}>
      <div className="hero-stage">
      <section className="hero" ref={heroRef}>
        <HeroScene onMask={onMask} />
        {!rm && <Suspense fallback={null}><Motes /></Suspense>}
        <h1 className="h-title" aria-label="CALABARZON">
          <span className="h-mask" aria-hidden>{'CALABARZON'.split('').map((c, i) => <span className="h-char" key={i}>{c}</span>)}</span>
        </h1>
        <div className="h-ui">
          <div className="h-cta-wrap">
            <Link to="/places" className="h-cta glass">
              <span>Explore Calabarzon</span>
              <span className="h-cta-ico" aria-hidden>
                <svg className="ar a1" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
                <svg className="ar a2" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
              </span>
            </Link>
          </div>
        </div>
        {HERO_CREDIT && <p className="h-credit">{HERO_CREDIT}</p>}
        <div className="h-scroll" aria-hidden><span>Scroll to explore</span><em><b /></em></div>
      </section>
      </div>
      <GlobeSection />
    </div>
  )
}
