import { gsap, prefersReducedMotion } from './register'

export function animateNavbar(header: HTMLElement) {
  // Fade between the two edges without sweeping across the article.
  // A single reversible timeline also handles quick changes of direction.
  const fadeOut = .21
  const travel = gsap.timeline({ paused: true })
    .to(header, { y: 32, opacity: 0, duration: fadeOut, ease: 'power2.in' })
    .set(header, { y: -32 })
    .to(header, { y: 0, opacity: 1, duration: .28, ease: 'power2.out' })
  travel.eventCallback('onUpdate', () => {
    const edge = travel.time() < fadeOut ? 'top' : 'bottom'
    if (header.dataset.dock !== edge) header.dataset.dock = edge
  })

  let bottom = false
  let anchor = window.scrollY

  const onScroll = () => {
    const y = Math.max(0, Math.min(window.scrollY,
      document.documentElement.scrollHeight - document.documentElement.clientHeight))
    if (header.dataset.open === 'true') return

    // Measure from the turning point so small trackpad movements don't flip the bar.
    anchor = bottom ? Math.max(y, anchor) : Math.min(y, anchor)
    const next = bottom ? y > 24 && anchor - y < 24 : y > 96 && y - anchor >= 32
    if (next === bottom) return
    bottom = next
    anchor = y
    if (prefersReducedMotion()) travel.pause().progress(bottom ? 1 : 0)
    else if (bottom) travel.play()
    else travel.reverse()
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    window.removeEventListener('scroll', onScroll)
    travel.revert()
    header.removeAttribute('data-dock')
  }
}
