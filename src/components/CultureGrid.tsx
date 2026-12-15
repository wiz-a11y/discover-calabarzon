import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../animations/register'
import { revealOnScroll } from '../animations/scrollAnimations'
import { cultureTopics } from '../data/heritage'

export default function CultureGrid() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => revealOnScroll(el), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="culture" ref={root} aria-labelledby="culture-title">
      <header className="culture__head">
        <span className="label" data-reveal>
          Everyday culture
        </span>
        <h2 id="culture-title" className="sec-title" data-reveal>
          Beyond the <em>festivals.</em>
        </h2>
      </header>

      <ul className="culture__grid">
        {cultureTopics.map((c, i) => (
          <li className="culture__item" key={c.id} data-reveal>
            <span className="label">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="culture__title">{c.title}</h3>
            <p className="culture__text">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
