import { gsap } from './register'

/** Entrance and scroll use separate layers so an early scroll cannot fight the intro. */
export function animateCover(hero: HTMLElement) {
  const q = gsap.utils.selector(hero)
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from(q('.hero__view img'), { scale: 1.075, duration: 2.6, ease: 'power2.out' }, 0)
    .from(q('.hero__title span'), {
      yPercent: 88, opacity: 0, rotation: 4, duration: 1.18, stagger: .044,
    }, .2)
    .from(q('.hero__kicker, .hero__foot'), {
      opacity: 0, duration: .95, stagger: .24,
    }, .44)

  gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .4, invalidateOnRefresh: true },
  })
    .to(q('.hero__view'), { yPercent: 22, scale: 1.13, opacity: .66 }, 0)
    .to(q('.hero__mist--high'), { xPercent: 9, yPercent: -12 }, 0)
    .to(q('.hero__mist--low'), { xPercent: -15, yPercent: -46, opacity: 0 }, 0)
    .to(q('.hero__mist--bank'), { xPercent: -6, yPercent: -92, scale: 1.17, opacity: .83, duration: .82 }, 0)
    .to(q('.hero__mast'), { yPercent: -18, scale: .97, opacity: 0, duration: .48 }, 0)
}
