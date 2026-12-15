import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { images } from '../data/images'
import { prefersReducedMotion } from '../animations/register'
import TransitionLink from './TransitionLink'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="cover-title">
      <div className="hero__view">
        <img src={images.cover.src} alt={images.cover.alt} fetchPriority="high" />
      </div>
      <div className="hero__mist hero__mist--high" aria-hidden="true" />
      <div className="hero__mist hero__mist--low" aria-hidden="true" />
      <div className="hero__mist hero__mist--bank" aria-hidden="true" />

      <div className="hero__mast">
        <p className="label hero__kicker">Region IV-A <i /> Southern Luzon, Philippines</p>
        <h1 className="hero__title" id="cover-title" aria-label="CALABARZON">
          {Array.from('CALABARZON', (letter, i) => <span key={i} aria-hidden="true">{letter}</span>)}
        </h1>
      </div>

      <div className="hero__foot">
        <p className="hero__lede">
          Where nature, history, and culture come together.<br />
          Five provinces. Countless stories.
        </p>
        <a className="hero__scroll label" href="#region" onClick={(e) => {
          const region = document.getElementById('region')
          if (!region) return
          e.preventDefault()
          region.focus({ preventScroll: true })
          region.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        }}>
          Scroll <ArrowDown size={26} strokeWidth={1.1} aria-hidden="true" />
        </a>
        <TransitionLink to="/places" className="hero__cta label">
          Explore places <ArrowUpRight size={20} strokeWidth={1.4} aria-hidden="true" />
        </TransitionLink>
      </div>
    </section>
  )
}
