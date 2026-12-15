import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { navItems } from '../data/navigation'
import TransitionLink from './TransitionLink'
import { animateNavbar } from '../animations/navbarAnimations'

export default function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (header.current) return animateNavbar(header.current)
  }, [pathname])

  // Lock page scroll while the mobile menu is open; Esc closes it
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const desktop = window.matchMedia('(min-width: 981px)')
    const closeMenu = () => setOpen(false)
    desktop.addEventListener('change', closeMenu)
    window.addEventListener('popstate', closeMenu)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      desktop.removeEventListener('change', closeMenu)
      window.removeEventListener('popstate', closeMenu)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {open && <div className="nav-scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
      <header ref={header} className="nav" data-open={open}
        onBlur={(e) => {
          if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
      >
        <TransitionLink to="/" className="nav__logo" onClick={() => setOpen(false)}>
          CALABARZON
        </TransitionLink>

        <button
          className="nav__toggle"
          ref={toggle}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>

        <nav aria-label="Primary">
          <ul id="primary-nav" className={`nav__list ${open ? 'nav__list--open' : ''}`}>
            {navItems.map((n) => {
              const active = pathname === n.path
              return (
                <li key={n.path}>
                  <TransitionLink
                    to={n.path}
                    className={`nav__link ${active ? 'nav__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {n.label}
                  </TransitionLink>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>
    </>
  )
}
