import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { reduced } from '../lib/smoothScroll'
import { transition, type TransitionReq } from '../lib/transition'
import { content } from '../data/provinceContent'
import './TransitionLayer.css'

// Full-screen layer that survives the route change: the province photo opens as a circle from the selected pin,
// the router navigates underneath it, and the layer fades once the province page reports it is ready.
export default function TransitionLayer() {
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const [req, setReq] = useState<TransitionReq | null>(null)
  const [imgIdx, setImgIdx] = useState(0)
  useEffect(() => transition.onStart(r => { setImgIdx(0); setReq(r) }), [])

  useLayoutEffect(() => {
    const el = root.current
    if (!req || !el) return
    const rm = reduced()
    transition.setActive(true)
    const big = Math.hypot(window.innerWidth, window.innerHeight)
    const slide = req.mode === 'slide'
    gsap.set(el, { opacity: 1, clipPath: slide ? 'inset(0% 0% 0% 100%)' : `circle(0px at ${req.x}px ${req.y}px)` })
    const open = gsap.to(el, {
      clipPath: slide ? 'inset(0% 0% 0% 0%)' : `circle(${big}px at ${req.x}px ${req.y}px)`, duration: rm ? 0.01 : slide ? 1.05 : 1.2, ease: 'power3.inOut',
      onComplete: () => navigate(`/province/${req.slug}`),
    })
    let fade: gsap.core.Tween | null = null
    const off = transition.onReady(() => {
      fade = gsap.to(el, { opacity: 0, duration: rm ? 0.01 : 1, delay: 0.2, ease: 'power2.out', onComplete: () => { setReq(null); transition.setActive(false) } })
    })
    const safety = window.setTimeout(() => transition.ready(), 5000)   // never leave the screen covered
    return () => { off(); window.clearTimeout(safety); open.kill(); fade?.kill() }
  }, [req, navigate])

  const c = req ? content[req.slug] : null
  const srcs = c ? [`/images/${c.slug}/hero.jpg`, `/images/provinces/${c.slug}.jpg`] : []
  return (
    <div className="tl-root" ref={root} aria-hidden style={{ display: req ? 'block' : 'none' }}>
      <div className="tl-bg" style={{ background: c ? `linear-gradient(160deg, ${c.theme.a}, ${c.theme.b})` : undefined }} />
      {c && srcs[imgIdx] && <img className="tl-img" src={srcs[imgIdx]} alt="" style={{ objectPosition: c.heroPos }} onError={() => setImgIdx(i => i + 1)} />}
      <div className="tl-veil" />
    </div>
  )
}
