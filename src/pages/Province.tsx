import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reduced } from '../lib/smoothScroll'
import { RETURN_KEY, transition } from '../lib/transition'
import { content, order, type Content } from '../data/provinceContent'
import { geo } from '../data/provinceGeo'
import ProvPhoto from '../components/province/ProvPhoto'
import DestinationExplorer from '../components/explore/DestinationExplorer'
import FoodShowcase from '../components/explore/FoodShowcase'
import HeritageMuseum from '../components/explore/HeritageMuseum'
import TimelineJourney from '../components/explore/TimelineJourney'
import GalleryCarousel from '../components/explore/GalleryCarousel'
import type { Item } from '../components/explore/Viewer'
import '../components/explore/explore.css'
const MapSection = lazy(() => import('../components/map/MapSection'))
import './Province.css'

const photo = (slug: string, file: string) => [`/images/${slug}/${file}.jpg`]
const fmt = (n: number) => n.toLocaleString('en-PH')
const goTo = (slug: string) => transition.start({ slug, x: window.innerWidth, y: window.innerHeight / 2, mode: 'slide' })   // landscape wipe between provinces

export default function Province() {
  const { slug } = useParams()
  const c = slug ? content[slug] : undefined
  if (!c) return <Navigate to="/" replace />
  return <View key={c.slug} c={c} />
}

function View({ c }: { c: Content }) {
  const root = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const rm = reduced()
  const g = geo[c.slug]
  const idx = order.indexOf(c.slug as typeof order[number])
  const next = content[order[(idx + 1) % order.length]], prev = content[order[(idx - 1 + order.length) % order.length]]
  const hero = [...photo(c.slug, 'hero'), `/images/provinces/${c.slug}.jpg`]
  const t = c.theme
  const places: Item[] = c.destinations.map(d => ({ slug: c.slug, ...d }))
  const pics = c.gallery.map(x => ({ srcs: x.img === 'hero' ? hero : photo(c.slug, x.img), caption: x.caption }))

  const goExplore = () => { sessionStorage.setItem(RETURN_KEY, 'globe'); navigate('/') }

  // tell the transition layer the page is mounted so it can fade out
  useEffect(() => { const id = window.setTimeout(() => transition.ready(), 350); return () => window.clearTimeout(id) }, [])

  useLayoutEffect(() => {
    let offClear = () => {}, offMove = () => {}
    const ctx = gsap.context(() => {
      if (rm) return
      const chars = gsap.utils.toArray<HTMLElement>('.pv-hero-title .ch')
      gsap.set(chars, { yPercent: 115 })
      gsap.set('.pv-crumbs, .pv-hero-sub, .pv-hero-meta, .pv-hero-scroll', { opacity: 0, y: 22 })
      gsap.set('.pv-hero-bg', { scale: 1.18 })
      const intro = gsap.timeline({ paused: true })
        .to('.pv-hero-bg', { scale: 1, duration: 3, ease: 'power2.out' }, 0)
        .to(chars, { yPercent: 0, duration: 1.4, stagger: 0.05, ease: 'power4.out' }, 0.1)
        .to('.pv-crumbs, .pv-hero-sub', { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, 0.7)
        .to('.pv-hero-meta, .pv-hero-scroll', { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, 1.1)
      offClear = transition.whenClear(() => intro.play())

      // mouse-controlled camera: every photo layer slides by its own depth, the title drifts the other way
      const set = gsap.utils.toArray<HTMLElement>('.pv-hero [data-depth]').map(l => ({ x: gsap.quickTo(l, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(l, 'y', { duration: 1, ease: 'power3' }), d: parseFloat(l.dataset.depth!) }))
      const copyX = gsap.quickTo('.pv-hero-copy', 'x', { duration: 1.2, ease: 'power3' })
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5
        set.forEach(s => { s.x(-nx * s.d * window.innerWidth); s.y(-ny * s.d * window.innerHeight) }); copyX(nx * 16)
      }
      window.addEventListener('pointermove', onMove); offMove = () => window.removeEventListener('pointermove', onMove)

      // camera push-in while the hero stays put, then the next section rises over it
      const hs = { trigger: '.pv-hero-stage', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
      gsap.to('.pv-hero-par', { scale: 1.14, yPercent: -3, ease: 'none', scrollTrigger: hs })
      gsap.to('.pv-hero-copy', { yPercent: -14, opacity: 0, ease: 'none', scrollTrigger: { ...hs, end: '+=60%' } })
      gsap.fromTo('.pv-hero-veil', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: hs })

      gsap.utils.toArray<HTMLElement>('.pv-page [data-r]').forEach(el =>
        gsap.from(el, { y: 34, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%' } }))
      gsap.utils.toArray<HTMLElement>('.pv-title-mask').forEach(el =>
        gsap.from(el.querySelector('span'), { yPercent: 110, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))
      gsap.from('.pv-close-name .ch', { yPercent: 115, duration: 1.4, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: '.pv-close', start: 'top 70%' } })
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { offClear(); offMove(); window.removeEventListener('load', refresh); ctx.revert() }
  }, [rm, c.slug])

  const chars = (s: string) => s.split('').map((ch, i) => <span className="ch" key={i}>{ch}</span>)
  const sectionHead = (title: string, sub: string) => <header className="pv-head"><h2 className="pv-title-mask"><span>{title}</span></h2><p data-r>{sub}</p></header>

  return (
    <div className="pv-page" ref={root} data-prov={c.slug} style={{ ['--ta' as string]: t.a, ['--tb' as string]: t.b, ['--tc' as string]: t.c }}>
      {/* A. HERO: layered, mouse-controlled, then a push-in as the page rises */}
      <div className="pv-hero-stage">
        <section className="pv-hero" aria-label={`${c.name} introduction`}>
          <div className="pv-hero-bg"><div className="pv-hero-par">
            <div className="hl hl-far" data-depth="0.012"><ProvPhoto className="pv-hero-ph" srcs={hero} alt={`${c.name} landscape`} label={c.name} pos={c.heroPos} eager /></div>
            <div className="hl-cloud hc1" data-depth="0.034" /><div className="hl-cloud hc2" data-depth="0.02" />
            <div className="hl hl-mid" data-depth="0.026"><ProvPhoto className="pv-hero-ph" srcs={hero} alt="" pos={c.heroPos} eager /></div>
            <div className="hl hl-near" data-depth="0.05"><ProvPhoto className="pv-hero-ph" srcs={hero} alt="" pos={c.heroPos} eager /></div>
          </div></div>
          <div className="pv-hero-shade" /><div className="pv-hero-veil" />
          <nav className="pv-crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link to="/">Home</Link></li>
              <li><button onClick={goExplore}>Explore CALABARZON</button></li>
              <li aria-current="page">{c.name}</li>
            </ol>
          </nav>
          <div className="pv-hero-copy">
            <h1 className="pv-hero-title" aria-label={c.name}><span className="pv-hero-mask" aria-hidden>{chars(c.name.toUpperCase())}</span></h1>
            <p className="pv-hero-sub">{c.subtitle}</p>
            <div className="pv-hero-meta">
              <button className="pv-btn glass" onClick={goExplore}><i aria-hidden>←</i><span>Back to Explore</span></button>
              <span className="pv-hero-cap">Capital: {c.capital}</span>
            </div>
          </div>
          <div className="pv-hero-scroll" aria-hidden><span>Scroll</span><em><b /></em></div>
        </section>
      </div>

      {/* B. ABOUT */}
      <section className="pv-sec pv-about">
        <div className="pv-wrap pv-about-grid">
          <div>
            <h2 className="pv-title-mask"><span>{`About ${c.name}`}</span></h2>
            {c.about.overview.map((p, i) => <p className="pv-lead" data-r key={i}>{p}</p>)}
            <p className="pv-body" data-r>{c.about.identity}</p>
            <p className="pv-body" data-r>{c.about.significance}</p>
          </div>
          <aside className="pv-facts glass" data-r>
            <dl className="pv-stats">
              <div><dt>Capital</dt><dd>{c.capital}</dd></div>
              <div><dt>Location</dt><dd>{g.lat.toFixed(2)}° N, {g.lon.toFixed(2)}° E</dd></div>
              <div><dt>Area</dt><dd>about {fmt(g.areaKm2)} km²</dd></div>
              <div><dt>Population</dt><dd>{fmt(g.pop2020)} <small>2020{g.note ? `, ${g.note.toLowerCase()}` : ''}</small></dd></div>
            </dl>
            <p className="pv-setting">{g.setting}</p>
            <h3>Good to know</h3>
            <ul>{c.about.facts.map(f => <li key={f}>{f}</li>)}</ul>
          </aside>
        </div>
      </section>

      {/* B2. INTERACTIVE 3D MAP (hidden until the boundary file exists) */}
      <Suspense fallback={null}><MapSection slug={c.slug} name={c.name} items={places} tint={t.a} /></Suspense>

      {/* C. DESTINATIONS: a draggable 3D rail with fullscreen experiences */}
      <section className="pv-sec pv-dest">
        <div className="pv-wrap">{sectionHead('Famous destinations', `Drag through ${c.name}, then step inside a place.`)}</div>
        <DestinationExplorer items={places} />
      </section>

      {/* D. FOOD */}
      <section className="pv-sec pv-food-sec">
        <div className="pv-wrap">{sectionHead(`A taste of ${c.name}`, 'Choose a dish, then explore what goes into it.')}<FoodShowcase slug={c.slug} foods={c.foods} /></div>
      </section>

      {/* E. HERITAGE: a small digital museum */}
      <section className="pv-sec pv-heritage">
        <div className="pv-wrap">{sectionHead('Heritage and culture', 'Walk the exhibits, read the plaques, turn the festival cards.')}<HeritageMuseum slug={c.slug} exhibits={c.heritage} festivals={c.festivals} /></div>
      </section>

      {/* F. HISTORY: draggable timeline */}
      <section className="pv-sec pv-history">
        <div className="pv-wrap">{sectionHead('Stories written through time', `Travel through the history of ${c.name}.`)}<TimelineJourney eras={c.history} backdrop={hero} name={c.name} /></div>
      </section>

      {/* G. GALLERY: 3D carousel */}
      <section className="pv-sec pv-gallery">
        <div className="pv-wrap">{sectionHead('Gallery', `${c.name} in pictures.`)}<GalleryCarousel pics={pics} name={c.name} /></div>
      </section>

      {/* H. CLOSING and province-to-province navigation */}
      <section className="pv-close">
        <div className="pv-close-in">
          <p className="pv-loc">CALABARZON</p>
          <h2 className="pv-close-name" aria-label={c.name}><span className="pv-hero-mask" aria-hidden>{chars(c.name.toUpperCase())}</span></h2>
          <p className="pv-close-txt" data-r>{c.closing}</p>
          <div className="pv-close-btns" data-r>
            <button className="pv-btn pv-btn-solid" onClick={goExplore}><i aria-hidden>←</i><span>Return to the globe</span></button>
            <button className="pv-btn glass" onClick={() => goTo(prev.slug)}><i aria-hidden>←</i><span>{prev.name}</span></button>
            <button className="pv-btn glass" onClick={() => goTo(next.slug)}><span>{next.name}</span><i aria-hidden>→</i></button>
          </div>
          <nav className="pv-switch" aria-label="Provinces" data-r>
            {order.map(s => <button key={s} className={s === c.slug ? 'on' : ''} aria-current={s === c.slug} onClick={() => s !== c.slug && goTo(s)}>{content[s].name}</button>)}
          </nav>
        </div>
      </section>
    </div>
  )
}
