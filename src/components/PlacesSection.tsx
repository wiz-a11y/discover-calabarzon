import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { gsap } from '../animations/register'
import { revealOnScroll } from '../animations/scrollAnimations'
import { provinces, type Province } from '../data/provinces'
import { images } from '../data/images'
import Photo from './Photo'
import ProvinceDialog from './ProvinceDialog'

export default function PlacesSection() {
  const root = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState<Province | null>(null)

  useLayoutEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => revealOnScroll(root.current as HTMLElement), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="places" ref={root} aria-label="Provinces of Calabarzon">
      <div className="places__grid">
        {provinces.map((p) => (
          <article key={p.id} className={`place place--${p.id}`}>
            <button
              className="place__photo"
              onClick={() => setSelected(p)}
              tabIndex={-1}
              aria-hidden="true"
            >
              <Photo spec={images.provinces[p.id]} label={p.name} reveal />
              <span className="place__num">{p.number}</span>
            </button>

            <div className="place__body" data-reveal>
              <h3 className="place__name">{p.name}</h3>
              <p className="place__intro">{p.intro}</p>
              <p className="place__meta">
                <MapPin size={14} aria-hidden="true" /> {p.location}
              </p>
              <ul className="place__tags" aria-label={`Featured attractions in ${p.name}`}>
                {p.destinations.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <button className="link-arrow" onClick={() => setSelected(p)}>
                Explore {p.name} <ArrowUpRight size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      <ProvinceDialog province={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
