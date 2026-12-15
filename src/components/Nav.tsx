import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { reduced } from '../lib/smoothScroll'
import { useIntroReady } from '../lib/intro'
import './Nav.css'

const links = [['/', 'Home'], ['/about', 'About'], ['/places', 'Places'], ['/food', 'Food'], ['/heritage', 'Heritage'], ['/history', 'History']]

export default function Nav() {
  const { pathname } = useLocation()
  const ready = useIntroReady()
  const list = useRef<HTMLUListElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => { gsap.set(bar.current, { yPercent: -160, opacity: 0 }) }, [])
  useEffect(() => {
    if (ready) gsap.to(bar.current, { yPercent: 0, opacity: 1, duration: reduced() ? 0 : 1, ease: 'power3.out', delay: 0.5 })
  }, [ready])

  const movePill = (animate = true) => {
    const a = list.current?.querySelector<HTMLElement>('a.active')
    if (!pill.current) return
    if (!a) { gsap.to(pill.current, { opacity: 0, duration: 0.3 }); return }   // e.g. on a province page: no section is "active"
    gsap.to(pill.current, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: animate && !reduced() ? 0.6 : 0, ease: 'power3.out' })
  }
  useLayoutEffect(() => { movePill(true) }, [pathname])
  useEffect(() => { const f = () => movePill(false); window.addEventListener('resize', f); document.fonts.ready.then(f); return () => window.removeEventListener('resize', f) }, [])
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="nav glass" ref={bar}>
      <NavLink to="/" className="nav-mark" aria-label="Calabarzon home">CALABARZON</NavLink>
      <nav aria-label="Primary" className={open ? 'is-open' : ''}>
        <ul ref={list}>
          <span className="nav-pill" ref={pill} aria-hidden />
          {links.map(([to, label]) => <li key={to}><NavLink to={to} end={to === '/'}>{label}</NavLink></li>)}
        </ul>
      </nav>
      <button className="nav-toggle" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(o => !o)}><i /><i /></button>
    </header>
  )
}
