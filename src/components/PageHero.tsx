import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../animations/register'
import { playPageHero } from '../animations/transitionAnimations'
import { images } from '../data/images'
import Photo from './Photo'

export type HeroVariant = 'places' | 'food' | 'history' | 'heritage' | 'about' | 'notfound'

interface Props {
  variant: HeroVariant
  eyebrow: string
  meta?: string
  /** One entry per headline line. The last line is styled in italic gray. */
  lines: string[]
  lede: string
  children?: ReactNode
}

/** One hero component, five different compositions (see .phero__art--* in CSS). */
export default function PageHero({ variant, eyebrow, meta, lines, lede, children }: Props) {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => playPageHero(el), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="phero" ref={root}>
      <div className={`phero__art phero__art--${variant}`} aria-hidden="true">
        {images.scenes[variant] && <Photo spec={images.scenes[variant]} eager />}
      </div>

      <div className="phero__top phero__fade">
        <span className="label">{eyebrow}</span>
        {meta && <span className="label">{meta}</span>}
      </div>

      <h1 className="phero__title">
        {lines.map((line) => (
          <span className="phero__line" key={line}>
            <span className="phero__line-inner">{line}</span>
          </span>
        ))}
      </h1>

      <div className="phero__foot phero__fade">
        <p className="phero__lede">{lede}</p>
        {children}
      </div>
    </section>
  )
}
