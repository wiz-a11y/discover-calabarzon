import { gsap, prefersReducedMotion } from './register'

/**
 * Reveals elements marked in the markup:
 *   data-reveal        -> fade and rise
 *   data-reveal-photo  -> clip-path wipe with a slow settle zoom
 * Call inside gsap.context so everything is cleaned up on unmount.
 */
export function revealOnScroll(root: HTMLElement) {
  if (prefersReducedMotion()) return

  gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((el) => {
    gsap.fromTo(
      el,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      },
    )
  })

  gsap.utils.toArray<HTMLElement>('[data-reveal-photo]', root).forEach((el) => {
    const trigger = { trigger: el, start: 'top 85%', once: true }
    gsap.fromTo(
      el,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: trigger },
    )
    const media = el.querySelector('.photo__media')
    if (media) {
      gsap.fromTo(
        media,
        { scale: 1.25 },
        { scale: 1, duration: 1.8, ease: 'power3.out', scrollTrigger: trigger },
      )
    }
  })
}
