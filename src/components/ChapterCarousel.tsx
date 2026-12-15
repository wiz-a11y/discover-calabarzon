import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { chapters } from '../data/chapters'
import Photo from './Photo'
import TransitionLink from './TransitionLink'
import '../styles/chapters.css'

const count = chapters.length
const wrap = (index: number) => (index + count) % count
type Gesture = { id: number; x: number; y: number; dragging: boolean }

export default function ChapterCarousel() {
  const [active, setActive] = useState(0)
  const gesture = useRef<Gesture | null>(null)
  const suppressClick = useRef(false)
  const step = (by: number) => setActive(current => wrap(current + by))

  function start(e: PointerEvent<HTMLUListElement>) {
    if (!e.isPrimary || e.button !== 0) return
    suppressClick.current = false
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false }
  }

  function move(e: PointerEvent<HTMLUListElement>) {
    const g = gesture.current
    if (!g || g.id !== e.pointerId || !e.buttons) return
    const dx = e.clientX - g.x
    if (!g.dragging) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(e.clientY - g.y)) return
      // Capture only after horizontal intent, keeping taps and page scrolling native.
      g.dragging = true
      suppressClick.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.classList.add('is-dragging')
    }
    e.currentTarget.style.setProperty('--drag', dx + 'px')
  }

  function finish(e: PointerEvent<HTMLUListElement>) {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    gesture.current = null
    if (!g.dragging) return
    e.currentTarget.classList.remove('is-dragging')
    e.currentTarget.style.removeProperty('--drag')
    const dx = e.clientX - g.x
    if (e.type === 'pointerup' && Math.abs(dx) > Math.min(64, e.currentTarget.clientWidth * .12)) {
      step(dx < 0 ? 1 : -1)
    }
  }

  return (
    <nav className="chapters" aria-labelledby="chapters-title" aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        const by = e.key === 'ArrowRight' ? 1 : -1
        if ((e.target as HTMLElement).closest('.door')) {
          e.currentTarget.querySelectorAll<HTMLButtonElement>('.chapter-tabs button')[wrap(active + by)].focus()
        }
        step(by)
      }}
    >
      <header>
        <h2 id="chapters-title">Where to next</h2>
        <div className="chapters__controls">
          <span className="label" aria-hidden="true">0{active + 1} / 0{count}</span>
          <button aria-label="Previous chapter" onClick={() => step(-1)}><ArrowLeft /></button>
          <button aria-label="Next chapter" onClick={() => step(1)}><ArrowRight /></button>
        </div>
      </header>
      <ul className="doors"
        onPointerDown={start} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={e => { if (e.target === e.currentTarget) finish(e) }}
        onDragStart={e => e.preventDefault()}
        onClickCapture={e => {
          if (suppressClick.current && e.detail > 0) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
      >
        {chapters.map((chapter, i) => {
          // The neighboring slides stay in place at the loop boundary.
          const offset = wrap(i - active + 1) - 1
          return (
            <li key={chapter.path} data-slot={offset} style={{ '--slot': offset } as CSSProperties}>
              <div inert={offset !== 0}>
                <TransitionLink to={chapter.path} className="door" aria-label={chapter.name}>
                  <Photo spec={chapter.image} />
                  <div className="door__copy">
                    <div className="door__info">
                      <span className="label chapter-label">Chapter {chapter.num}</span>
                      <h3>{chapter.name}</h3>
                      <p>{chapter.text}</p>
                    </div>
                    <ArrowUpRight className="door__arrow" strokeWidth={1.2} aria-hidden="true" />
                  </div>
                </TransitionLink>
              </div>
              {Math.abs(offset) === 1 && (
                <button className="door__preview" tabIndex={-1} aria-label={`Preview ${chapter.name}`} onClick={() => setActive(i)} />
              )}
            </li>
          )
        })}
      </ul>
      <div className="chapter-tabs">
        {chapters.map((c, i) => (
          <button key={c.name} className="label" aria-pressed={i === active} aria-label={`Show ${c.name}`}
            onClick={() => setActive(i)}>{c.name}</button>
        ))}
      </div>
      <span className="chapter-status" aria-live="polite">
        {chapters[active].name}, {active + 1} of {count}
      </span>
    </nav>
  )
}
