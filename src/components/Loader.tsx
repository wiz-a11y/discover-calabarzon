import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { reduced, useLenis } from '../lib/smoothScroll'
import './Loader.css'

export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const lenis = useLenis()
  const [skip] = useState(() => reduced() || sessionStorage.getItem('cbz-intro') === '1')
  const [gone, setGone] = useState(skip)

  useEffect(() => { if (skip) onDone() }, [skip, onDone])

  useEffect(() => {
    if (skip) return
    lenis?.stop()
    const counter = { v: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => { sessionStorage.setItem('cbz-intro', '1'); lenis?.start(); setGone(true) },
      })
      tl.from('.ld-word span', { yPercent: 110, duration: 1, stagger: 0.06, ease: 'power4.out' })
        .to(counter, { v: 100, duration: 1.6, ease: 'power2.inOut',
            onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(2, '0') } }, 0.2)
        .to('.ld-bar', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0.2)
        .add(() => onDone(), '>-0.1')   // hero intro starts as the curtain lifts
        .to('.ld-inner', { opacity: 0, duration: 0.4 }, '>')
        .to(root.current, { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '<0.1')
    }, root)
    return () => ctx.revert()
  }, [skip])  // eslint-disable-line

  if (gone) return null
  return (
    <div className="loader" ref={root} role="status" aria-label="Loading">
      <div className="ld-inner">
        <h2 className="ld-word" aria-hidden>{'CALABARZON'.split('').map((c, i) => <span key={i}>{c}</span>)}</h2>
        <div className="ld-track"><div className="ld-bar" /></div>
        <p className="ld-count"><span ref={num}>00</span></p>
      </div>
    </div>
  )
}
