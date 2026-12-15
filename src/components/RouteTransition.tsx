import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger } from '../animations/register'
import { registerCurtain, revealScreen } from '../animations/transitionAnimations'

/**
 * Renders the black curtain and, on every route change, resets scroll to the top
 * and fades the new page in. It MUST sit before <Outlet /> in the Layout: layout
 * effects run in tree order, so the scroll reset happens before the new page
 * creates its ScrollTriggers.
 */
export default function RouteTransition() {
  const { pathname } = useLocation()
  const curtain = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    registerCurtain(curtain.current)
    return () => registerCurtain(null)
  }, [])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    revealScreen()
    // Re-measure pinned/scrubbed sections once the new page has laid out
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [pathname])

  return <div className="curtain" ref={curtain} aria-hidden="true" />
}
