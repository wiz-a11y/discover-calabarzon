import { useLayoutEffect, useRef } from 'react'
import { foodImage } from '../data/images'
import Photo from './Photo'
import { gsap } from '../animations/register'
import { foodHorizontal } from '../animations/sectionAnimations'
import { foods } from '../data/foods'
import { provinces } from '../data/provinces'

export default function FoodSection() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let mm: ReturnType<typeof foodHorizontal> | undefined
    const ctx = gsap.context(() => {
      mm = foodHorizontal(el)
    }, root)
    return () => {
      mm?.revert()
      ctx.revert()
    }
  }, [])

  const groups = provinces.map((p) => ({
    province: p,
    items: foods.filter((f) => f.provinceId === p.id),
  }))

  const ordered = groups.flatMap(group => group.items)

  return (
    <section className="food" ref={root} aria-label="Foods of Calabarzon">
      <div className="food__pin" tabIndex={0} aria-label="Foods of Calabarzon, scrollable">
        <div className="food__hud" aria-hidden="true">
          <ul className="food__hud-list">
            {provinces.map((p, i) => (
              <li key={p.id} data-hud={p.id} className={i === 0 ? 'is-on' : ''}>
                {p.number} {p.name}
              </li>
            ))}
          </ul>
          <span className="food__bar">
            <span className="food__bar-fill" />
          </span>
        </div>

        <div className="food__track">
          {groups.map(({ province, items }) => (
            <div className="food__group" key={province.id}>
              <div className="fpanel">
                <span className="label">
                  {province.number} / {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
                <h3 className="fpanel__name">{province.name}</h3>
                <p className="fpanel__tag">{province.tagline}</p>
              </div>

              {items.map((f) => {
                const n = ordered.indexOf(f) + 1
                return (
                  <article className="fcard" key={f.id}>
                    <div className="fcard__art" aria-hidden="true">
                      <Photo spec={foodImage(f.id, f.name)} />
                      <span className="fcard__num">{String(n).padStart(2, '0')}</span>
                    </div>
                    <div className="fcard__body">
                      <div className="fcard__meta">
                        <span className="label">{province.name}</span>
                        <span className="label">{f.kind}</span>
                      </div>
                      <h4 className="fcard__name">{f.name}</h4>
                      <p className="fcard__desc">{f.description}</p>
                      <div className="fcard__fact">
                        <div>
                          <p>
                            <span className="label">Good to know</span>
                            {f.fact}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
