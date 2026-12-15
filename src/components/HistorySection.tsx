import { useLayoutEffect, useRef } from 'react'
import { images, type ImageSpec } from '../data/images'
import Photo from './Photo'
import { MapPin } from 'lucide-react'
import { gsap } from '../animations/register'
import { historyTimeline } from '../animations/sectionAnimations'
import { history } from '../data/history'
import { provinces } from '../data/provinces'

const siteViews: Record<string, ImageSpec> = {
  'taal-1754': images.provinces.batangas,
  kawit: images.scenes.history,
}

export default function HistorySection() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let mm: ReturnType<typeof historyTimeline> | undefined
    const ctx = gsap.context(() => {
      mm = historyTimeline(el)
    }, root)
    return () => {
      mm?.revert()
      ctx.revert()
    }
  }, [])

  const provinceName = (id: string) => provinces.find((p) => p.id === id)?.name ?? ''

  return (
    <section className="history" ref={root} aria-label="Timeline of Calabarzon history">
      <div className="tl">
        <div className="tl__rail" aria-hidden="true">
          <span className="tl__fill" />
        </div>

        <ol className="tl__list">
          {history.map((h) => (
            <li className="tl__item" key={h.id} data-tone={h.tone}>
              <span className="tl__dot" aria-hidden="true" />

              <div className="tl__date">
                <span className="tl__year">
                  {h.year}
                  {h.suffix && <small>{h.suffix}</small>}
                </span>
                <span className="label">{h.era}</span>
              </div>

              <div className="tl__body">
                <span className="label">{provinceName(h.provinceId)}</span>
                <h3 className="tl__title">{h.title}</h3>
                <p className="tl__text">{h.text}</p>
                <p className="tl__place">
                  <MapPin size={14} aria-hidden="true" /> {h.place}
                </p>
                {siteViews[h.id] && <Photo spec={siteViews[h.id]} className="tl__art" />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
