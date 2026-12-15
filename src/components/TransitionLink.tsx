import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { coverScreen } from '../animations/transitionAnimations'

/**
 * Drop-in replacement for <Link>. Fades the screen out, then navigates.
 * Modified clicks (ctrl/cmd/shift, middle click) keep their normal browser behavior.
 */
export default function TransitionLink({ to, onClick, ...rest }: LinkProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (rest.target && rest.target !== '_self') return

    e.preventDefault()
    const path = typeof to === 'string' ? to : (to.pathname ?? '')
    if (path === pathname) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      return
    }
    coverScreen(() => navigate(to))
  }

  return <Link to={to} {...rest} onClick={handleClick} />
}
