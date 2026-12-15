import { gsap, prefersReducedMotion } from './register'

/* ---------- Route curtain ---------- */

let curtainEl: HTMLElement | null = null

/** A shared paper overlay bridges routes. */
export function registerCurtain(el: HTMLElement | null) {
  curtainEl = el
}

/** Cover the old route, then navigate. */
export function coverScreen(done: () => void) {
  if (!curtainEl || prefersReducedMotion()) {
    done()
    return
  }
  gsap.killTweensOf(curtainEl)
  gsap.to(curtainEl, { autoAlpha: 1, duration: 0.35, ease: 'power2.in', onComplete: done })
}

/** Also runs on back/forward and first load. */
export function revealScreen() {
  if (!curtainEl) return
  gsap.killTweensOf(curtainEl)
  if (prefersReducedMotion()) {
    gsap.set(curtainEl, { autoAlpha: 0 })
    return
  }
  gsap.fromTo(
    curtainEl,
    { autoAlpha: 1 },
    { autoAlpha: 0, duration: 0.65, ease: 'power2.out' },
  )
}

/* ---------- Shared page hero ---------- */

/** Entrance and scroll depth for PageHero. Call inside gsap.context. */
export function playPageHero(root: HTMLElement) {
  if (prefersReducedMotion()) return
  const q = gsap.utils.selector(root)

  gsap
    .timeline({ defaults: { ease: 'power4.out' } })
    .from(q('.phero__art'), { scale: 1.11, duration: 2.4 }, 0)
    .fromTo(
      q('.phero__line-inner'),
      { yPercent: 110 },
      { yPercent: 0, duration: 1.3, stagger: 0.12 },
      0.2,
    )
    .fromTo(
      q('.phero__fade'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.1 },
      0.48,
    )

  const trigger = { trigger: root, start: 'top top', end: 'bottom top', scrub: true }
  gsap.to(q('.phero__art'), { yPercent: 18, ease: 'none', scrollTrigger: trigger })
  gsap.to(q('.phero__title'), { yPercent: -10, ease: 'none', scrollTrigger: trigger })
}
