import { gsap, prefersReducedMotion } from './register'

/** Region section: progressive reveal plus a slow cloud drift behind it. */
export function regionReveal(root: HTMLElement) {
  if (prefersReducedMotion()) return
  const q = gsap.utils.selector(root)

  gsap.fromTo(
    q('[data-step]'),
    { y: 36, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 1.2,
      ease: 'power3.out',
      stagger: 0.22,
      scrollTrigger: { trigger: root, start: 'top 65%', once: true },
    },
  )
  gsap.fromTo(
    q('.region__cloud'),
    { yPercent: 20 },
    {
      yPercent: -20,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
}

/**
 * Five provinces appear strictly one after another. A single scrubbed timeline
 * ties each row to its own stretch of scroll, so they can never all show at once.
 */
export function provinceSequence(root: HTMLElement) {
  if (prefersReducedMotion()) return
  const list = root.querySelector<HTMLElement>('.prov__list')
  if (!list) return
  const rows = gsap.utils.toArray<HTMLElement>('.prov__row', root)

  const tl = gsap.timeline({
    scrollTrigger: { trigger: list, start: 'top 80%', end: 'bottom 60%', scrub: 0.6 },
  })
  rows.forEach((row, i) => {
    tl.fromTo(row, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }, i * 0.9)
  })
}

/**
 * Destination scenes. For each scene:
 *  - a cloud bridge (3 layers, different speeds) rises across the seam and fades out
 *  - the photo settles with a gentle parallax
 *  - the text fades in once the clouds have mostly cleared
 * All of it is scrubbed to scroll, so nothing makes the visitor wait.
 * Returns the matchMedia instance so the caller can revert it.
 */
export function destinationScenes(root: HTMLElement) {
  const mm = gsap.matchMedia()

  mm.add(
    { motion: '(prefers-reduced-motion: no-preference)', small: '(max-width: 700px)' },
    (ctx) => {
      const c: Record<string, boolean> = ctx.conditions ?? {}
      if (!c.motion) return
      const small = !!c.small
      const k = small ? 0.6 : 1

      // far -> near: [yPercent from, yPercent to, xPercent drift]
      const layerMotion = [
        { from: 12, to: -18, x: -3 },
        { from: 25, to: -35, x: 3 },
        { from: 40, to: -60, x: -4 },
      ]

      gsap.utils.toArray<HTMLElement>('.scene', root).forEach((scene) => {
        const bridge = scene.querySelector<HTMLElement>('.bridge')
        const media = scene.querySelector<HTMLElement>('.scene__media')
        const content = scene.querySelectorAll('.scene__content > *')

        if (bridge) {
          const seam = () => ({ trigger: scene, start: 'top bottom', end: 'top 15%', scrub: 0.5 })

          gsap.utils.toArray<HTMLElement>('.bridge__layer', bridge).forEach((layer, i) => {
            const m = layerMotion[Math.min(i, layerMotion.length - 1)]
            gsap.fromTo(
              layer,
              { yPercent: m.from * k, xPercent: small ? 0 : m.x },
              { yPercent: m.to * k, xPercent: small ? 0 : -m.x, ease: 'none', scrollTrigger: seam() },
            )
          })

          // Envelope: fade in, hold over the seam, fade out as the photo is revealed
          gsap
            .timeline({ scrollTrigger: seam() })
            .fromTo(bridge, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' })
            .to(bridge, { opacity: 1, duration: 0.3 })
            .to(bridge, { opacity: 0, duration: 0.4, ease: 'none' })
        }

        if (media) {
          gsap.fromTo(
            media,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        }

        if (content.length) {
          gsap.fromTo(
            content,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.1,
              ease: 'power3.out',
              stagger: 0.12,
              scrollTrigger: { trigger: scene, start: 'top 30%', toggleActions: 'play none none reverse' },
            },
          )
        }
      })
    },
  )

  return mm
}
