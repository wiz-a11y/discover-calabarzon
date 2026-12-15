import { gsap, ScrollTrigger } from './register'

/**
 * Pinned horizontal scroll for the Food track.
 * Desktop with motion enabled only. Elsewhere the track is a native
 * scroll-snap strip (see components.css), so nothing breaks on touch.
 * Returns the matchMedia instance so the caller can revert it.
 */
export function foodHorizontal(root: HTMLElement) {
  const mm = gsap.matchMedia()

  mm.add('(min-width: 901px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
    const pin = root.querySelector<HTMLElement>('.food__pin')
    const track = root.querySelector<HTMLElement>('.food__track')
    const fill = root.querySelector<HTMLElement>('.food__bar-fill')
    if (!pin || !track || !fill) return

    const huds = gsap.utils.toArray<HTMLElement>('[data-hud]', root)
    const panels = gsap.utils.toArray<HTMLElement>('.fpanel', root)
    const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth)

    const setActive = (progress: number) => {
      const x = progress * distance() + pin.clientWidth * 0.35
      let idx = 0
      panels.forEach((p, i) => {
        if (p.offsetLeft <= x) idx = i
      })
      huds.forEach((h, i) => h.classList.toggle('is-on', i === idx))
    }

    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.set(fill, { scaleX: self.progress })
          setActive(self.progress)
        },
      },
    })
    setActive(0)
  })

  return mm
}

/**
 * History timeline: a progress line that fills with scroll, the focused
 * entry brightens, and the section background shifts between light tones.
 */
export function historyTimeline(root: HTMLElement) {
  const mm = gsap.matchMedia()
  const items = gsap.utils.toArray<HTMLElement>('.tl__item', root)
  const fill = root.querySelector<HTMLElement>('.tl__fill')
  const list = root.querySelector<HTMLElement>('.tl')
  const base = getComputedStyle(root).getPropertyValue('--bg').trim()

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (!list || !fill) return

    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: list, start: 'top 55%', end: 'bottom 55%', scrub: true },
      },
    )

    items.forEach((item) => {
      const tone = item.dataset.tone ?? base
      const toTone = () =>
        gsap.to(root, {
          backgroundColor: tone,
          duration: 0.9,
          ease: 'power2.out',
          overwrite: 'auto',
        })

      ScrollTrigger.create({
        trigger: item,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => item.classList.toggle('is-active', self.isActive),
        onEnter: toTone,
        onEnterBack: toTone,
      })

      gsap.fromTo(
        item.querySelectorAll('.tl__date, .tl__body'),
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 72%', once: true },
        },
      )
    })

    // Return to the base tone when the timeline is scrolled past or back above
    ScrollTrigger.create({
      trigger: list,
      start: 'top bottom',
      end: 'bottom top',
      onLeave: () => gsap.to(root, { backgroundColor: base, duration: 0.8, overwrite: 'auto' }),
      onLeaveBack: () => gsap.to(root, { backgroundColor: base, duration: 0.8, overwrite: 'auto' }),
    })
  })

  mm.add('(prefers-reduced-motion: reduce)', () => {
    items.forEach((i) => i.classList.add('is-active'))
    if (fill) gsap.set(fill, { scaleY: 1 })
  })

  return mm
}
