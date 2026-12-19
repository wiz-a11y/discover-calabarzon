import { useCallback, useEffect, useRef, useState } from 'react'
import { reduced } from '../../lib/smoothScroll'
import { useDragScroll } from '../../lib/useDragScroll'
import ProvPhoto from '../province/ProvPhoto'
import Viewer, { facts, type Item } from './Viewer'
import { useZoom } from '../lightbox/Lightbox'

// Draggable rail of destination tiles: 3D depth by distance from the centre, mouse tilt and image parallax, a hover preview,
// and a fullscreen experience for the tile you pick. Drag with the mouse, swipe on touch, or use the arrows.
export default function DestinationExplorer({ items, showProvince = false }: { items: Item[]; showProvince?: boolean }) {
  const rail = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const rm = reduced()
  const zoom = useZoom()
  const zItems = items.map(p => ({ srcs: [`/images/${p.slug}/${p.img}.jpg`], alt: `${p.name}, ${p.loc}`, caption: `${p.name}, ${p.loc}` }))

  const depth = useCallback(() => {
    const el = rail.current; if (!el || rm) return
    const c = el.getBoundingClientRect(), mid = c.left + c.width / 2
    el.querySelectorAll<HTMLElement>('.dx-tile').forEach(t => { const r = t.getBoundingClientRect(); t.style.setProperty('--o', String(Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - mid) / (c.width / 2))).toFixed(3))) })
  }, [rm])
  useDragScroll(rail, p => { if (bar.current) bar.current.style.transform = `scaleX(${0.1 + 0.9 * p})`; depth() })
  useEffect(() => { depth(); window.addEventListener('resize', depth); return () => window.removeEventListener('resize', depth) }, [depth, items])

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || rm) return
    const t = e.currentTarget, r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    t.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`); t.style.setProperty('--rx', `${(-y * 9).toFixed(2)}deg`)
    t.style.setProperty('--px', `${(-x * 28).toFixed(1)}px`); t.style.setProperty('--py', `${(-y * 18).toFixed(1)}px`)
  }
  const rest = (e: React.PointerEvent<HTMLElement>) => { const t = e.currentTarget; ['--ry', '--rx', '--px', '--py'].forEach(k => t.style.removeProperty(k)) }
  // the 3D map can open a destination's fullscreen view
  useEffect(() => {
    const on = (e: Event) => { const { slug, i } = (e as CustomEvent).detail as { slug: string; i: number }; if (items[i] && items[i].slug === slug) setOpen(i) }
    window.addEventListener('cbz-open-destination', on); return () => window.removeEventListener('cbz-open-destination', on)
  }, [items])
  const by = (d: number) => rail.current?.scrollBy({ left: d * Math.min(560, (rail.current?.clientWidth ?? 700) * 0.7), behavior: 'smooth' })

  return (
    <div className="dx">
      <div className="dx-rail" ref={rail} role="list" aria-label="Destinations">
        {items.map((p, i) => (
          <div key={p.slug + p.name} role="listitem" className="dx-tile" onPointerMove={tilt} onPointerLeave={rest}>
            <div className="dx-card">
              <span className="dx-img" {...zoom(zItems, i)}><ProvPhoto srcs={[`/images/${p.slug}/${p.img}.jpg`]} alt="" label={p.name} /></span>
              <button className="dx-info" onClick={() => setOpen(i)} aria-label={`Open details for ${p.name}`}><i>{String(i + 1).padStart(2, '0')}</i><strong>{p.name}</strong><em>{showProvince ? `${p.slug[0].toUpperCase()}${p.slug.slice(1)} · ` : ''}{p.loc}</em></button>
              <span className="dx-preview" aria-hidden>{facts(p.desc)[0]}</span>
            </div>
          </div>))}
      </div>
      <div className="dx-ctl">
        <span className="dx-track" aria-hidden><span ref={bar} /></span>
        <span className="dx-btns"><button onClick={() => by(-1)} aria-label="Scroll left">←</button><button onClick={() => by(1)} aria-label="Scroll right">→</button></span>
      </div>
      {open !== null && <Viewer items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} province={showProvince ? items[open].slug[0].toUpperCase() + items[open].slug.slice(1) : undefined} />}
    </div>
  )
}
