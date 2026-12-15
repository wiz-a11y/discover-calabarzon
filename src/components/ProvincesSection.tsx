import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../animations/register'
import { provinceSequence } from '../animations/cloudAnimations'
import { provinces } from '../data/provinces'

export default function ProvincesSection() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => provinceSequence(el), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="prov" ref={root} aria-label="The five provinces">
      <span className="label prov__head">The five provinces</span>
      <ol className="prov__list">
        {provinces.map((p) => (
          <li className="prov__row" key={p.id}>
            <span className="prov__num">{p.number}</span>
            <h3 className="prov__name">{p.name}</h3>
            <p className="prov__tag">{p.tagline}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
