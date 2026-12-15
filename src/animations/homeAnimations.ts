import { gsap } from './register'
import { animateCover } from './heroAnimations'

/** Each composition owns its own scroll range. Nothing waits on a page-wide timer. */
function entry(trigger: Element, end = 'top 35%') {
  return gsap.timeline({
    defaults: { ease: 'power2.out', duration: 1 },
    scrollTrigger: { trigger, start: 'top 94%', end, scrub: .35 },
  })
}

export function animateHome(root: HTMLElement) {
  const media = gsap.matchMedia(root)
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = root.querySelector<HTMLElement>('.hero')
    if (hero) animateCover(hero)

    const opening = root.querySelector('.opening')!
    entry(opening)
      .from('.opening .chapter-label', { opacity: 0, x: -18 }, 0)
      .from('.opening__title', { opacity: 0, y: 56 }, .14)
    entry(opening.querySelector('p')!, 'top 68%')
      .from('.opening p span', { opacity: .42, stagger: .35 })
    entry(opening.querySelector('figure')!, 'top 28%')
      .from('.opening figure .photo', { clipPath: 'inset(8% 18% 8% 18%)', y: 42 }, 0)
      .from('.opening figure', { opacity: .15, duration: .68 }, 0)

    root.querySelectorAll('.panorama').forEach((scene, i) => {
      const q = gsap.utils.selector(scene)
      entry(scene, 'top 24%')
        .from(q('.photo'), { opacity: .48, scale: .87, ease: 'power1.inOut' }, 0)
      gsap.to(q('.panorama__copy'), {
        yPercent: -13, ease: 'none',
        scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom top', scrub: .42 },
      })
      // The copy sits lower on phones. Start its reveal at the label itself.
      entry(q('.panorama__copy')[0], 'top 51%')
        .from(q('.panorama__copy > *'), {
          opacity: 0, x: i % 2 ? 32 : -32, y: 24, stagger: .16,
        }, 0)
        .from(q('.panorama__location'), { opacity: 0 }, .65)
    })

    entry(root.querySelector('.chapters header')!, 'top 65%')
      .from('#chapters-title', { opacity: 0, y: 18 })
    entry(root.querySelector('.doors')!, 'top 48%')
      .from('.doors', { opacity: .12, y: 28 }, 0)
      .from('.door__copy', { opacity: 0, y: 32 }, .26)

    // The extra inset on the media allows translation without uncovering an edge.
    root.querySelectorAll('.opening .photo, .panorama .photo').forEach(photo => {
      gsap.fromTo(photo.querySelector('.photo__media'), { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: photo.parentElement, start: 'top bottom', end: 'bottom top', scrub: .45 },
      })
    })
    gsap.fromTo('.door .photo__media', { yPercent: -5 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: '.doors', start: 'top bottom', end: 'bottom top', scrub: .4 },
    })
  })
  // Reverts inline styles and triggers on preference change or route exit.
  return () => media.revert()
}
