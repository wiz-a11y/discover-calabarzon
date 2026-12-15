import { useLayoutEffect, useRef, useState } from 'react'
import { images } from '../data/images'
import Photo from './Photo'
import { gsap, prefersReducedMotion } from '../animations/register'
import { revealOnScroll } from '../animations/scrollAnimations'
import { festivals } from '../data/heritage'
import { provinces } from '../data/provinces'

export default function FestivalShowcase() {
  const root = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const festival = festivals[active]
  const provinceName = provinces.find((p) => p.id === festival.provinceId)?.name ?? ''

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => revealOnScroll(el), root)
    return () => ctx.revert()
  }, [])

  // Re-run the panel entrance each time another festival is picked
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-swap]'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out' },
      )
    }, panel)
    return () => ctx.revert()
  }, [active])

  return (
    <section className="fest" ref={root} aria-labelledby="fest-title">
      <header className="fest__head">
        <span className="label" data-reveal>
          Festivals
        </span>
        <h2 id="fest-title" className="sec-title" data-reveal>
          Five celebrations, <em>one calendar.</em>
        </h2>
      </header>

      <div className="fest__body">
        <ul className="fest__list" aria-label="Festivals">
          {festivals.map((f, i) => (
            <li key={f.id}>
              <button
                className="fest__tab"
                onClick={() => setActive(i)}
                aria-current={i === active ? 'true' : undefined}
              >
                <span className="fest__tab-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="fest__tab-name">{f.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="fest__panel" ref={panel} aria-live="polite">
          <div className="fest__art" data-swap>
            <Photo key={festival.id} spec={images.festivals[festival.id]} />
          </div>
          <h3 className="fest__name" data-swap>
            {festival.name}
          </h3>
          <div className="fest__meta" data-swap>
            <div>
              <span className="label">Province</span>
              <p>{provinceName}</p>
            </div>
            {festival.town && (
              <div>
                <span className="label">Town</span>
                <p>{festival.town}</p>
              </div>
            )}
            <div>
              <span className="label">When</span>
              <p>{festival.when}</p>
            </div>
          </div>
          <p className="fest__desc" data-swap>
            {festival.description}
          </p>
          <p className="fest__fact" data-swap>
            {festival.fact}
          </p>
        </div>
      </div>
    </section>
  )
}
