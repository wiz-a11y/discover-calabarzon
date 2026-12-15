import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { reduced } from '../../lib/smoothScroll'
import { useDragScroll } from '../../lib/useDragScroll'
import type { Era } from '../../data/provinceContent'
import ProvPhoto from '../province/ProvPhoto'

// A draggable timeline. Pick a date (click, arrows, keyboard) and the story changes with a directional transition over
// a layered backdrop (the province photo twice, at different depths, moving against the mouse).
export default function TimelineJourney({ eras, backdrop, name }: { eras: Era[]; backdrop: string[]; name: string }) {
  const [i, setI] = useState(0)
  const track = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null)
  const prev = useRef(0), rm = reduced()
  useDragScroll(track)

  useEffect(() => {
    const dir = i >= prev.current ? 1 : -1; prev.current = i
    const tr = track.current, node = tr?.querySelector<HTMLElement>(`[data-i="${i}"]`)
    if (tr && node) tr.scrollTo({ left: node.offsetLeft - tr.clientWidth / 2 + node.offsetWidth / 2, behavior: rm ? 'auto' : 'smooth' })   // moves the timeline only, never the page
    if (rm || !card.current) return
    gsap.fromTo(card.current, { x: 60 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' })
    gsap.fromTo('.tj-when', { yPercent: 40 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out' })
    gsap.fromTo('.tj-far', { xPercent: -3 * dir }, { xPercent: 0, duration: 1.4, ease: 'power3.out' })
    gsap.fromTo('.tj-near', { xPercent: 6 * dir }, { xPercent: 0, duration: 1.2, ease: 'power3.out' })
  }, [i, rm])

  const move = (e: React.PointerEvent) => {
    if (rm || e.pointerType === 'touch' || !scene.current) return
    const r = scene.current.getBoundingClientRect()
    scene.current.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5).toFixed(3)))
    scene.current.style.setProperty('--my', String(((e.clientY - r.top) / r.height - 0.5).toFixed(3)))
  }
  const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowRight') setI(n => Math.min(eras.length - 1, n + 1)); if (e.key === 'ArrowLeft') setI(n => Math.max(0, n - 1)) }
  const e = eras[i]

  return (
    <div className="tj" onKeyDown={key}>
      <div className="tj-scene" ref={scene} onPointerMove={move}>
        <div className="tj-layer tj-far"><div className="tj-d tj-d1"><ProvPhoto srcs={backdrop} alt="" label={name} /></div></div>
        <div className="tj-layer tj-near"><div className="tj-d tj-d2"><ProvPhoto srcs={backdrop} alt={`${name} landscape`} label={name} /></div></div>
        <div className="tj-card glass" ref={card} aria-live="polite">
          <p className="tj-when">{e.when}</p>
          <h3>{e.title}</h3>
          <p>{e.text}</p>
          <span className="tj-count">{i + 1} / {eras.length}</span>
        </div>
      </div>
      <div className="tj-bar">
        <button onClick={() => setI(n => Math.max(0, n - 1))} aria-label="Earlier" disabled={i === 0}>←</button>
        <div className="tj-track" ref={track} role="tablist" aria-label="Timeline">
          <span className="tj-line" aria-hidden><span style={{ transform: `scaleX(${eras.length > 1 ? i / (eras.length - 1) : 1})` }} /></span>
          {eras.map((x, k) => (
            <button key={x.when + x.title} data-i={k} role="tab" aria-selected={k === i} className={`tj-node${k === i ? ' on' : k < i ? ' past' : ''}`} onClick={() => setI(k)}>
              <i aria-hidden /><span>{x.when}</span></button>))}
        </div>
        <button onClick={() => setI(n => Math.min(eras.length - 1, n + 1))} aria-label="Later" disabled={i === eras.length - 1}>→</button>
      </div>
      <p className="tj-hint">Drag the timeline, pick a date, or use the arrow keys.</p>
    </div>
  )
}
