import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reduced, useLenis } from '../lib/smoothScroll'
import { provinces, type Province } from '../data/provinces'
import './Provinces.css'

// CALABARZON is built from the provinces: CA-LA-BA-R-ZON
const decode: [string, string][] = [['CA', 'cavite'], ['LA', 'laguna'], ['BA', 'batangas'], ['R', 'rizal'], ['ZON', 'quezon']]

function Photo({ p }: { p: Province }) {
  const [ok, setOk] = useState(true)
  return ok
    ? <img className="pv-img" src={p.photo} alt={p.alt} style={{ objectPosition: p.pos }} loading="lazy" decoding="async" onError={() => setOk(false)} />
    : <div className="pv-ph" style={{ background: p.fallback }} role="img" aria-label={p.alt}><span>{p.name}</span></div>
}

export default function Provinces() {
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()

  const go = (slug: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById(slug)
    if (!el) return
    lenis ? lenis.scrollTo(el, { offset: -90, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' })
  }

  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      // the section widens into place as it rises over the hero
      gsap.fromTo(root.current, { clipPath: 'inset(0% 7% 0% 7% round 56px 56px 0 0)' },
        { clipPath: 'inset(0% 0% 0% 0% round 56px 56px 0 0)', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 98%', end: 'top 12%', scrub: true } })

      // introduction: headline and copy rise, the CALABARZON name assembles from its provinces
      const intro = gsap.timeline({ scrollTrigger: { trigger: '.pv-intro-block', start: 'top 82%' } })
      intro.from('.pv-head h2, .pv-head p', { y: 36, opacity: 0, duration: 1.1, stagger: 0.14, ease: 'power3.out', clearProps: 'transform,opacity' })
        .from('.pv-dc-frag span', { yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'power4.out' }, 0.35)
        .from('.pv-dc-name, .pv-dc-line', { opacity: 0, y: 12, duration: 0.8, stagger: 0.09, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.8)

      gsap.utils.toArray<HTMLElement>('.pv-row').forEach(row => {
        const q = gsap.utils.selector(row)
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 74%' } })
        tl.fromTo(q('.pv-fig'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' })
          .fromTo(q('.pv-scale'), { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0)
          .fromTo(q('.pv-name span'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'power4.out' }, 0.3)
          .from(q('.pv-meta > *, .pv-intro, .pv-places li, .pv-link'), { y: 22, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.65)
        // gentle drift of the photo inside its frame (frame is oversized so edges never show)
        gsap.fromTo(q('.pv-img, .pv-ph'), { yPercent: -4 }, { yPercent: 4, ease: 'none',
          scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { window.removeEventListener('load', refresh); ctx.revert() }
  }, [])

  return (
    <section className="provinces" ref={root} aria-labelledby="pv-title">
      <div className="pv-wrap">
        <div className="pv-intro-block">
          <header className="pv-head">
            <h2 id="pv-title">Five provinces, from the bay to the mountains.</h2>
            <p>CALABARZON is Region IV-A, the stretch of Southern Luzon that wraps around Manila’s southern edge. Its name is built from its provinces, and each one has a character of its own: revolution and ridge-top air, lakes and craft towns, volcano and reef, art and limestone, forest and coast.</p>
          </header>
          <nav className="pv-decode" aria-label="Jump to a province">
            <ul className="pv-dc-list">
              {decode.map(([frag, slug]) => (
                <li key={slug}>
                  <a href={`#${slug}`} onClick={go(slug)}>
                    <span className="pv-dc-frag"><span>{frag}</span></span>
                    <i className="pv-dc-line" aria-hidden />
                    <span className="pv-dc-name">{provinces.find(p => p.slug === slug)!.name}</span>
                  </a>
                </li>))}
            </ul>
          </nav>
        </div>

        {provinces.map((p, i) => (
          <article id={p.slug} className={`pv-row${i % 2 ? ' rev' : ''}`} key={p.slug} style={{ ['--tint' as string]: p.tint }}>
            <figure className="pv-fig"><div className="pv-scale"><Photo p={p} /></div><div className="pv-sheen" /></figure>
            <div className="pv-body">
              <h3 className="pv-name"><span>{p.name}</span></h3>
              <div className="pv-meta">
                <p className="pv-id">Capital: {p.capital}</p>
                <p className="pv-tag">{p.tagline}</p>
              </div>
              <p className="pv-intro">{p.intro}</p>
              <ul className="pv-places" aria-label={`Signature places in ${p.name}`}>{p.places.map(pl => <li className="glass" key={pl}>{pl}</li>)}</ul>
              <Link to="/places" className="pv-link"><span>Explore {p.name}</span><i aria-hidden /></Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
