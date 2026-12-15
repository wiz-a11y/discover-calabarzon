import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap } from '../animations/register'
import { destinationScenes } from '../animations/cloudAnimations'
import { scenes } from '../data/scenes'
import { images } from '../data/images'
import CloudBridge from './CloudBridge'
import Photo from './Photo'
import TransitionLink from './TransitionLink'

export default function DestinationScenes() {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let mm: ReturnType<typeof destinationScenes> | undefined
    const ctx = gsap.context(() => {
      mm = destinationScenes(el)
    }, root)
    return () => {
      mm?.revert()
      ctx.revert()
    }
  }, [])

  return (
    <div className="scenes" ref={root}>
      {scenes.map((s, i) => (
        <section
          key={s.id}
          className={`scene scene--${s.id} ${i % 2 === 1 ? 'scene--right' : ''}`}
          style={{ '--n': i } as CSSProperties}
          aria-labelledby={`scene-${s.id}-title`}
        >
          <CloudBridge flip={i % 2 === 1} />

          <div className="scene__media">
            <Photo spec={images.scenes[s.id]} className="scene__photo" />
          </div>
          <div className="scene__overlay" aria-hidden="true" />

          <div className="scene__content">
            <span className="label">{s.num}</span>
            <h2 id={`scene-${s.id}-title`} className="scene__title">
              {s.title}
            </h2>
            <p className="scene__text">{s.text}</p>
            <TransitionLink to={s.path} className="hero__cta">
              {s.cta} <ArrowRight size={16} />
            </TransitionLink>
          </div>

          <div className="scene__scroll" aria-hidden="true">
            <span className="scene__scroll-line" />
          </div>
        </section>
      ))}
    </div>
  )
}
