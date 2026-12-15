import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../animations/register'
import { regionReveal } from '../animations/cloudAnimations'
import { clouds } from '../data/images'

export default function RegionSection() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => regionReveal(el), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="region" ref={root} aria-labelledby="region-title">
      <div className="region__cloud" aria-hidden="true">
        <img src={clouds.layer1} alt="" loading="lazy" decoding="async" />
      </div>

      <div className="region__inner">
        <span className="label region__label" data-step>
          01 / The region
        </span>
        <div className="region__main">
          <h2 id="region-title" className="region__title" data-step>
            South of the capital, a region of volcanoes, lakes, and long memories.
          </h2>
          <p className="region__text" data-step>
            CALABARZON, officially Region IV-A, lies south and east of Metro Manila. Its five
            provinces gather volcanoes and lakes, revolutionary landmarks, regional dishes, and
            festivals into one compact stretch of Southern Luzon.
          </p>
        </div>
      </div>
    </section>
  )
}
